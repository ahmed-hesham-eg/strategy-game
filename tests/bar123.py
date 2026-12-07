#!/usr/bin/env python3
"""bar123.py - the bottom bar against ref36 (pk123).

Checks, at each viewport, on a real game:
  A  the round row is horizontally centred (within 2px)
  B  on the stacked phone layout the round row does not overlap the 3x2 grid
  C  at 1920 the round row sits 4px off the bottom, the ref's proportion of the 1080 frame
  D  the playback buttons are 0.79 wide and 0.75 tall of a left tile (ref36: 57x54 against a 72px tile)
  E  the date sits on a dark plate with rounded corners (ref36), not bare text
  F  there is no "Paused, press Play" pill while the game is paused (ref36 has nothing there)
  G  the left 3x2 tiles are gold and embossed, not the dark translucent fill of DECISIONS #49
  H  the sixth left tile carries the boot-with-arrow icon (ref36), not the tank

Usage: python3 tests/bar123.py [--w 390 --h 844] [--root DIR] [--out FILE]
"""
import sys, os, json, functools, http.server, threading, time, argparse, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B
HERE = os.path.dirname(os.path.abspath(__file__))
ap = argparse.ArgumentParser()
ap.add_argument('--w', type=int, default=390); ap.add_argument('--h', type=int, default=844)
ap.add_argument('--port', type=int, default=9721); ap.add_argument('--root', default=os.path.dirname(HERE))
ap.add_argument('--out', default=''); a = ap.parse_args()
SIZE = '%dx%d' % (a.w, a.h)
OUT = a.out or os.path.join(HERE, 'bar123_rows_%s.json' % SIZE)
def _git(args, cwd):
    try:
        return subprocess.check_output(['git', '-C', cwd] + args, stderr=subprocess.DEVNULL).decode().strip()
    except Exception:
        return ''
COMMIT = _git(['rev-parse', '--short', 'HEAD'], a.root)
fails, lines = [], []
def say(ok, msg):
    lines.append(('ok   ' if ok else 'FAIL ') + msg)
    if not ok: fails.append(msg)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *x): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', a.port), functools.partial(H, directory=a.root))
threading.Thread(target=srv.serve_forever, daemon=True).start()
os.environ.setdefault('PORT', '9995')
M = """(function(){
 var nav=document.getElementById('nav'), bl=document.getElementById('bl'), br=document.getElementById('br');
 var date=document.getElementById('date'), dd=date.getBoundingClientRect();
 var n=nav.getBoundingClientRect(), g=bl.getBoundingClientRect();
 var tiles=[].slice.call(bl.querySelectorAll('.qb'));
 var t0=tiles.length?tiles[0].getBoundingClientRect():null;
 var btns=[].slice.call(br.querySelectorAll('.qb')).map(function(e){var r=e.getBoundingClientRect();return [r.width,r.height]});
 var six=tiles.length?tiles[tiles.length-1]:null;
 var cs=getComputedStyle(date);
 var overlap = !(n.right<=g.left||n.left>=g.right||n.bottom<=g.top||n.top>=g.bottom);
 return JSON.stringify({vw:innerWidth,vh:innerHeight,
  nav:{x:+n.left.toFixed(1),y:+n.top.toFixed(1),w:+n.width.toFixed(1),h:+n.height.toFixed(1),
       centre:+(n.left+n.width/2).toFixed(1), bottomGap:+(innerHeight-n.bottom).toFixed(1)},
  grid:{x:+g.left.toFixed(1),y:+g.top.toFixed(1),w:+g.width.toFixed(1),h:+g.height.toFixed(1),top:+g.top.toFixed(1)},
  tile:t0?[+t0.width.toFixed(1),+t0.height.toFixed(1)]:null,
  btns:btns,
  date:{bg:cs.backgroundColor,bgi:cs.backgroundImage,radius:cs.borderRadius,pad:cs.padding,
        box:[+dd.left.toFixed(1),+dd.top.toFixed(1),+dd.width.toFixed(1),+dd.height.toFixed(1)]},
  btnRow:(function(){var b=[].slice.call(br.querySelectorAll('.qb')).map(function(e){return e.getBoundingClientRect()});
    if(!b.length)return null;var l=Math.min.apply(null,b.map(function(r){return r.left})),t=Math.min.apply(null,b.map(function(r){return r.top}));
    var rr=Math.max.apply(null,b.map(function(r){return r.right})),bb=Math.max.apply(null,b.map(function(r){return r.bottom}));
    return [+l.toFixed(1),+t.toFixed(1),+rr.toFixed(1),+bb.toFixed(1)]})(),
  tileBg:getComputedStyle(tiles[0]).backgroundImage.slice(0,60),
  tileBorder:getComputedStyle(tiles[0]).borderWidth,
  sixSvg:six?(six.querySelector('svg')||{}).outerHTML?six.querySelector('svg').outerHTML.slice(0,2000):'':'',
  pill:!!document.getElementById('pz33'), speed:(typeof S!=='undefined'&&S?S.speed:null)})})()"""
BOOT = """(function(){location.hash='';return 1})()"""
b = None
try:
    b = B(a.w, a.h, 1)
    b.go('http://127.0.0.1:%d/index.html#z_0.5_30_20' % a.port, 5.0); time.sleep(2.5)
    d = json.loads(b.ev(M))
    rows = {'size': SIZE, 'tree': a.root, 'commit': COMMIT, 'data': d}
    json.dump(rows, open(OUT, 'w'), indent=1)
    say(abs(d['nav']['centre'] - d['vw'] / 2) <= 2,
        'A. the round row is centred: centre %.1f vs %.1f (off by %.1f)' % (d['nav']['centre'], d['vw'] / 2, d['nav']['centre'] - d['vw'] / 2))
    if d['nav']['y'] + d['nav']['h'] > d['grid']['y']:
        say(not (d['nav']['x'] < d['grid']['x'] + d['grid']['w'] and d['nav']['x'] + d['nav']['w'] > d['grid']['x']),
            'B. the round row does not overlap the 3x2 grid (nav %s, grid %s)' % (d['nav'], d['grid']))
    else:
        lines.append('     B. n/a: the round row is not stacked over the grid at this size')
    if d['vw'] >= 900:
        say(abs(d['nav']['bottomGap'] - 4) <= 2, 'C. round row bottom gap %.1f (ref proportion of the 1080 frame: 4)' % d['nav']['bottomGap'])
    else:
        lines.append('     C. n/a: stacked layout, bottom gap %.1f' % d['nav']['bottomGap'])
    if d['tile'] and d['btns']:
        # both dimensions against the tile WIDTH: ref36's tile is square (72x72) and its buttons are 57x54,
        # so 0.79 and 0.75 are fractions of the same 72px. Our tiles are 40x50, not square, and dividing the
        # button height by the tile height would ask for a 37px-tall button on a 50px tile.
        wr = d['btns'][0][0] / d['tile'][0]; hr = d['btns'][0][1] / d['tile'][0]
        say(abs(wr - 0.79) <= 0.04 and abs(hr - 0.75) <= 0.04,
            'D. playback button is %.2f x %.2f of a left tile (ref 0.79 x 0.75)' % (wr, hr))
    # E: ref36's date sits on its own rounded plate. The old rule gave it a flat #433744 fill with the left
    # corners rounded only (radius "6px 0 0 6px"), so a solid fill or an asymmetric radius is the pre-fix state.
    corners = d['date']['radius'].replace('px', '').split()
    same = len(set(corners)) == 1
    rad = max([float(x) for x in corners if x.replace('.', '').isdigit()] or [0])
    say('gradient' in d['date']['bgi'] and same and rad >= 6,
        'E. the date sits on a rounded plate (bg %s, radius %s, all corners equal %s)'
        % (d['date']['bgi'][:40], d['date']['radius'], same))
    say(not d['pill'], 'F. no paused pill in the bar region (pill %s, speed %s)' % (d['pill'], d['speed']))
    # I (G23): ref36 puts the date on its own line above the three playback buttons, its plate's right edge
    # at the frame's right edge and the buttons inset from it. The pre-fix state had the plate on the
    # buttons' own line, to their left, so a plate whose box is not entirely above the row fails here.
    db, bb = d['date']['box'], d['btnRow']
    if bb:
        above = db[1] + db[3] <= bb[1] + 0.5
        gap = bb[1] - (db[1] + db[3])
        over = (db[0] + db[2]) - bb[2]
        say(above, 'I. the date plate is on its own line above the playback buttons (plate bottom %.1f, buttons top %.1f, gap %.1f)'
            % (db[1] + db[3], bb[1], gap))
        say(above and 2 <= gap <= 16, 'I2. the gap between the plate and the buttons is 2-16px (%.1f)' % gap)
        # ref36: the plate's right edge IS the frame's right edge and the buttons sit 45px in from it on a
        # 1600px frame, so the plate overhangs the buttons by 2.8125% of the viewport width
        want = 0.028125 * d['vw']
        say(above and abs(over - want) <= 2.0, 'I3. the plate is right-anchored: its right edge %.1fpx past the buttons right edge (ref36 2.8125%% of %d = %.1fpx)'
            % (over, d['vw'], want))
    say('gradient' in d['tileBg'] and 'rgba(14, 20, 32' not in d['tileBg'],
        'G. the left tiles are gold, not the dark #49 fill (%s)' % d['tileBg'][:44])
    say('#2f7bd6' in d['sixSvg'], 'H. the sixth left tile is the boot with the blue arrow (%s)'
        % ('blue arrow present' if '#2f7bd6' in d['sixSvg'] else 'not found'))
finally:
    try: b.close()
    except Exception: pass
    srv.shutdown()
print('\n'.join(lines))
print('rows', OUT)
print('RESULT', 'PASS' if not fails else 'FAIL (%d)' % len(fails))
sys.exit(1 if fails else 0)
