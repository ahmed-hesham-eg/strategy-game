#!/usr/bin/env python3
"""g56_metrics.py - the G56 numbers, on the definitions docs/sea-pattern-wip.md states.

  med, p95      of the crop, on luminance 0.2126R + 0.7152G + 0.0722B
  structure     median standard deviation over 24x24 windows
  fine          standard deviation of the crop after subtracting a 3px gaussian

Usage:
  python3 tests/g56_metrics.py IMG x0,y0,x1,y1 [x0,y0,x1,y1 ...] [--profile X0,X1]
"""
import sys
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter


def lum(path):
    im = Image.open(path).convert('RGB')
    a = np.asarray(im).astype(np.float64)
    return 0.2126 * a[:, :, 0] + 0.7152 * a[:, :, 1] + 0.0722 * a[:, :, 2]


def metrics(c):
    h, w = c.shape
    win = 24
    stds = []
    for y in range(0, h - win + 1, win):
        for x in range(0, w - win + 1, win):
            stds.append(c[y:y + win, x:x + win].std())
    structure = float(np.median(stds)) if stds else float('nan')
    fine = float((c - gaussian_filter(c, 3.0)).std())
    return dict(med=round(float(np.median(c)), 1), p95=round(float(np.percentile(c, 95)), 1),
                structure=round(structure, 1), fine=round(fine, 1))


def main():
    path = sys.argv[1]
    rects = []
    profile = None
    args = sys.argv[2:]
    i = 0
    while i < len(args):
        if args[i] == '--profile':
            profile = [int(v) for v in args[i + 1].split(',')]
            i += 2
        else:
            rects.append([int(v) for v in args[i].split(',')])
            i += 1
    L = lum(path)
    print('img', path, 'shape', L.shape)
    for r in rects:
        x0, y0, x1, y1 = r
        c = L[y0:y1, x0:x1]
        m = metrics(c)
        print('crop %d,%d %dx%d' % (x0, y0, x1 - x0, y1 - y0), m)
    if profile:
        x0, x1 = profile
        prof = L[:, x0:x1].mean(axis=0)
        d = np.abs(np.diff(prof))
        top = sorted([(round(float(d[k]), 1), x0 + k) for k in range(len(d))], reverse=True)[:8]
        print('biggest column steps in %d..%d: %s' % (x0, x1, top))
        step = max(1, (x1 - x0) // 30)
        print('col profile:', [round(float(prof[x]), 0) for x in range(0, x1 - x0, step)])


main()
