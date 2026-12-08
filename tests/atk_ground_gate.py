#!/usr/bin/env python3
"""G61 gate: the deployment screen's ground, read off the rendered screen.

Two readings, both at 1600x720, where our .atk is the same size as ref40:

  placement  the band and the strip under it are the shipped asset drawn 1:1, so the ground a player sees
             there is the ground in assets/prem/atkground.webp and not some other part of it. Runs on the
             tree alone, no reference frame needed.
  against    the same rows against ref40 (env REF40=/path/to/ref40.jpg), per region: mean per channel and
    ref40    the share of pixels more than 8 off. This is the reading that says whether the ground is the
             reference's, and the ceilings below are the measured values of the build that shipped it.

Usage: REF40=/downloads/ref40-37a30c70.jpg python3 tests/atk_ground_gate.py
Exit 0 only when every assertion holds.
"""
import os, sys, time

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.environ.get('ROOT', os.path.dirname(HERE))
sys.path.insert(0, HERE)
from cdp import B                                    # noqa: E402

ASSET = os.path.join(ROOT, 'assets/prem/atkground.webp')
REF40 = os.environ.get('REF40', '')
W, H = 1600, 720

SETUP = ("(function(){S.name='T';S.pick=false;beginGame('EGY');closeModal();"
         "var s=document.getElementById('start');if(s)s.style.display='none';"
         "try{P3.st().tut={i:0,done:1}}catch(e){}S.hoff=1;S.speed=0;S.day=150;S.coins=5e6;"
         "AT={iso:'CAN',u:{}};renderAttack();return 1})()")

fails = []


def check(name, ok, detail):
    print('%-4s %-52s %s' % ('PASS' if ok else 'FAIL', name, detail))
    if not ok:
        fails.append(name)


try:
    import numpy as np
    from PIL import Image
except Exception as e:                                # pragma: no cover
    print('CRASH: numpy/PIL unavailable (%s). Not a pass.' % e)
    sys.exit(3)

b = B(W, H, 1)
shot = None
try:
    b.go('file://%s/index.html' % ROOT, 7)
    time.sleep(1.4)
    b.ev(SETUP)
    time.sleep(1.2)
    have = b.ev("(function(){return document.querySelector('.atk')?1:0})()")
    if str(have) != '1':
        print('CRASH: the attack screen did not open, so nothing was measured. Not a pass.')
        sys.exit(3)
    name = b.shot('g61_gate_%d' % int(time.time()))
    shot = np.asarray(Image.open('/downloads/pg/shots/%s.png' % name).convert('RGB')).astype(np.float64)
finally:
    b.close()

if shot.shape[:2] != (H, W):
    print('CRASH: the screenshot came back %s, not %dx%d. Not a pass.' % (shot.shape[:2], W, H))
    sys.exit(3)


def local_std(img, k=5):
    g = img.mean(axis=2)
    p = np.pad(g, k // 2, mode='edge')
    acc = np.zeros_like(g); acc2 = np.zeros_like(g)
    for dy in range(k):
        for dx in range(k):
            v = p[dy:dy + g.shape[0], dx:dx + g.shape[1]]
            acc += v; acc2 += v * v
    return np.sqrt(np.maximum(acc2 / (k * k) - (acc / (k * k)) ** 2, 0))


def dilate(m, n=2):
    out = m.copy()
    for _ in range(n):
        o = out.copy()
        o[1:, :] |= out[:-1, :]; o[:-1, :] |= out[1:, :]
        o[:, 1:] |= out[:, :-1]; o[:, :-1] |= out[:, 1:]
        out = o
    return out


def ink(img, rows):
    R, G = img[:, :, 0], img[:, :, 1]
    lum = 0.3 * R + 0.6 * G + 0.1 * img[:, :, 2]
    m = np.zeros(img.shape[:2], bool)
    m[rows] = (local_std(img[rows]) > 8) | ((R[rows] - G[rows] > 40) & (R[rows] > 100)) | (lum[rows] > 125)
    return dilate(m, 2)


# ---------------- placement: the band and the strip are the asset, 1:1 ----------------
print('placement (band rows 0..125 against assets/prem/atkground.webp, our own ink masked)')
if not os.path.exists(ASSET):
    check('asset present', False, 'missing: %s' % ASSET)
else:
    asset = np.asarray(Image.open(ASSET).convert('RGB')).astype(np.float64)
    if asset.shape[:2] != (H, W):
        check('asset is %dx%d' % (W, H), False, 'got %s' % (asset.shape[:2],))
    else:
        m = np.zeros((126, W), bool)
        m[106:126, :] = True                 # the strip under the band, below the plates' drop shadow
        m[0:102, 0:6] = True                 # the band's three bare slivers, inside their plate borders
        m[0:102, 800:802] = True
        m[0:102, 1595:1600] = True
        m &= (~ink(shot, slice(0, 126)))[0:126]
        d = (shot[0:126] - asset[0:126])[m]
        check('bare ground is the asset, 1:1 (strip + band slivers)', np.abs(d).mean() < 6 and (np.abs(d).max(axis=1) > 8).mean() < 0.25,
              '|mean| %.1f  %%>8 %.1f%%' % (np.abs(d).mean(), (np.abs(d).max(axis=1) > 8).mean() * 100))

# ---------------- against ref40 ----------------
if not REF40 or not os.path.exists(REF40):
    print('against ref40: not run (set REF40=/path/to/ref40.jpg). Not counted as a pass.')
    check('ref40 available', False, 'REF40 unset or missing')
else:
    ref = np.asarray(Image.open(REF40).convert('RGB')).astype(np.float64)
    print('against ref40 %s' % (ref.shape,))
    refink = ink(ref, slice(0, 101))
    myink = ink(shot, slice(0, 101))
    both = (~refink) & (~myink)

    def region(label, mask, rows, xr=(0, W)):
        sl = (slice(rows[0], rows[1]), slice(*xr))
        mm = mask[sl]
        d = (shot[sl] - ref[sl])[mm]
        pct = (np.abs(d).max(axis=1) > 8).mean() * 100
        print('      %-46s n=%-6d mean %s  |mean| %.1f  %%>8 %.1f%%'
              % (label, mm.sum(), np.round(d.mean(axis=0), 1), np.abs(d).mean(), pct))
        return np.abs(d).mean(), pct

    print('  regions (the record; the band and the bare strip are the two that assert)')
    a1, p1 = region('band, plate over plate (rows 16..100)', both, (16, 101))
    region('band, frame bare sky (rows 0..15) - geometry gap', both, (0, 16))
    a2, p2 = region('strip, both bare (rows 116..125)', np.ones((H, W), bool), (116, 126))
    region('strip, frame plated (rows 102..115) - geometry gap', np.ones((H, W), bool), (102, 116))
    gaps = [((222, 229), (218, 225)), ((322, 329), (318, 325)),
            ((422, 429), (418, 425)), ((522, 529), (518, 525))]
    for (y0, y1), (s0, s1) in gaps:
        region('row gap y%d..%d against the frame crop y%d' % (y0, y1 - 1, s0), np.ones((H, W), bool),
               (y0, y1))
    check('band within the shipped ceiling', a1 <= 12.0 and p1 <= 70.0, '|mean| %.1f  %%>8 %.1f%%' % (a1, p1))
    check('bare strip within the shipped ceiling', a2 <= 12.0 and p2 <= 45.0,
          '|mean| %.1f  %%>8 %.1f%%' % (a2, p2))

print()
if fails:
    print('G61 GATE RED: %d failing (%s)' % (len(fails), ', '.join(fails)))
    sys.exit(1)
print('G61 GATE GREEN')
