#!/usr/bin/env python3
"""Pixel diff against a reference, with the number that gates.

Ahmed's standard (DECISIONS 158, DEPLOYMENT "The verdict on a screen is a pixel diff"):
a screen's verdict is the differing pixel count, the share of the compared area, and a
heatmap. Two rules keep it honest - compare the panel rather than the whole frame, and
where game state touches a figure, pin it with a fixture or exclude that region and say
which.

This tool's job is to make those numbers reproducible between two people:

  * the RGB delta threshold is printed in every result, so two runs are comparable and a
    number without its threshold is not a number;
  * --gate fails on differing pixels ABOVE ZERO, not on a share, because a share lets a
    large panel hide a small wrong glyph. The share is for the human reading the report.

Usage:
  diff.py REFERENCE CANDIDATE [--rect x,y,w,h] [--threshold N] [--heatmap OUT.png] [--json]
          [--exclude x,y,w,h ...] [--gate]

  --rect      crop both images to this rectangle before comparing. If the two sides do not
              agree on the rect, the numbers are not comparable - state the rect with the
              number every time.
  --exclude   regions inside the compared area that are not compared, for figures the game
              state drives. Every excluded region is listed in the output.
  --threshold per-channel absolute RGB difference at or below which a pixel counts as
              equal. Default 0: every differing pixel counts. A number above 0 must be
              named in the report, since it changes what "differing" means.
  --gate      exit 1 when differing pixels > 0, exit 0 when 0.

Exit codes: 0 clean (or reported without --gate), 1 differing pixels under --gate,
2 the comparison could not be made (size mismatch, rect outside the image, missing file).
"""
import argparse
import json
import sys

try:
    from PIL import Image
    import numpy as np
except ImportError as exc:  # pragma: no cover - the workspace box has both
    sys.exit('diff.py needs Pillow and numpy: %s' % exc)


def die(msg):
    sys.stderr.write('diff.py: %s\n' % msg)
    raise SystemExit(2)


def parse_rect(text, what):
    try:
        x, y, w, h = [int(v) for v in text.split(',')]
    except Exception:
        die('--%s wants x,y,w,h of integers, got %r' % (what, text))
    if w <= 0 or h <= 0:
        die('--%s has an empty rectangle %r' % (what, text))
    return (x, y, w, h)


def load(path):
    try:
        return Image.open(path).convert('RGB')
    except FileNotFoundError:
        die('no such file: %s' % path)
    except Exception as exc:
        die('cannot read %s: %s' % (path, exc))


def main(argv=None):
    ap = argparse.ArgumentParser(add_help=True)
    ap.add_argument('reference')
    ap.add_argument('candidate')
    ap.add_argument('--rect', help='x,y,w,h compared in both images')
    ap.add_argument('--exclude', action='append', default=[],
                    help='x,y,w,h inside the compared area that is not compared (repeatable)')
    ap.add_argument('--threshold', type=int, default=0,
                    help='per-channel RGB delta at or below which a pixel counts as equal (default 0)')
    ap.add_argument('--heatmap', help='write a heatmap PNG here')
    ap.add_argument('--json', action='store_true', help='machine-readable result on stdout')
    ap.add_argument('--gate', action='store_true', help='exit 1 when any pixel differs')
    a = ap.parse_args(argv)

    if a.threshold < 0 or a.threshold > 255:
        die('--threshold must be 0..255')

    ref, cand = load(a.reference), load(a.candidate)
    rect = parse_rect(a.rect, 'rect') if a.rect else None

    if rect:
        x, y, w, h = rect
        for name, img in (('reference', ref), ('candidate', cand)):
            if x < 0 or y < 0 or x + w > img.width or y + h > img.height:
                die('--rect %s does not fit inside the %s (%dx%d)'
            % (a.rect, name, img.width, img.height))
        ref, cand = ref.crop((x, y, x + w, y + h)), cand.crop((x, y, x + w, y + h))
    elif ref.size != cand.size:
        die('sizes differ, %dx%d against %dx%d - give --rect, or compare like with like'
            % (ref.width, ref.height, cand.width, cand.height))

    r = np.asarray(ref, dtype=np.int16)
    c = np.asarray(cand, dtype=np.int16)
    delta = np.abs(r - c).max(axis=2)

    mask = delta > a.threshold
    excluded = []
    for e in a.exclude:
        ex, ey, ew, eh = parse_rect(e, 'exclude')
        if rect:
            ex, ey = ex - rect[0], ey - rect[1]
        ex0, ey0 = max(0, ex), max(0, ey)
        ex1, ey1 = min(mask.shape[1], ex + ew), min(mask.shape[0], ey + eh)
        if ex1 > ex0 and ey1 > ey0:
            mask[ey0:ey1, ex0:ex1] = False
        excluded.append([ex, ey, ew, eh])

    compared = int(mask.size) - sum(max(0, min(mask.shape[1], e[0] + e[2]) - max(0, e[0]))
                                    * max(0, min(mask.shape[0], e[1] + e[3]) - max(0, e[1]))
                                    for e in excluded)
    differing = int(mask.sum())
    share = (differing / compared) if compared else 0.0

    result = {
        'reference': a.reference,
        'candidate': a.candidate,
        'rect': list(rect) if rect else None,
        'compared_px': compared,
        'differing_px': differing,
        'differing_share': round(share, 6),
        'threshold': a.threshold,
        'max_delta': int(delta.max()) if delta.size else 0,
        'excluded': excluded,
    }

    if a.heatmap:
        heat = np.zeros((mask.shape[0], mask.shape[1], 3), dtype=np.uint8)
        heat[..., 0] = np.where(mask, 255, 0)
        heat[..., 1] = np.where(mask, 0, 0)
        heat[..., 2] = np.where(mask, 0, 0)
        base = np.asarray(cand, dtype=np.uint8) // 3
        Image.fromarray(np.clip(base + heat, 0, 255)).save(a.heatmap)
        result['heatmap'] = a.heatmap

    if a.json:
        print(json.dumps(result, indent=2))
    else:
        print('rect        %s' % (a.rect or 'whole image'))
        print('compared    %d px' % compared)
        print('differing   %d px  (%.4f%% of the compared area)'
              % (differing, share * 100.0))
        print('threshold   per-channel RGB delta <= %d counts as equal%s'
              % (a.threshold, '' if a.threshold else ' (only exact matches count)'))
        print('max delta   %d' % result['max_delta'])
        if excluded:
            print('excluded    %s' % ', '.join('%d,%d,%d,%d' % tuple(e) for e in excluded))
        if a.heatmap:
            print('heatmap     %s' % a.heatmap)
        print('verdict     %s' % ('MATCH' if differing == 0 else 'DIFFERS'))

    if a.gate and differing:
        return 1
    return 0


if __name__ == '__main__':
    sys.exit(main())
