#!/usr/bin/env python3
"""pick23.py - a settled picker tap resolves against the frame it was aimed at even when the map's box
moves under the click (G22 at 1280x800).

The verifier measured, at 1280x800 on a point over the USA: 2 of 12 reps selected CAN on both the base and
the pk124 head, with the aim conversion reporting kDown 0.2, kPaint 0.2, moved false while the geometry the
hit test was using had already moved on. That is the failure this gate reproduces on demand: #world's
transform attribute is written by paintMap in its own rAF, so between pointerdown and the click the painted
transform can lag the geometry - the map's viewBox is written synchronously by measure() on a resize, and any
CSS transform above the svg moves the geometry at once too. The gate makes that gap deterministic: it taps a
settled picker, changes the map's box between touchStart and touchEnd (--shift css scales #mapw, --shift vb
rewrites the viewBox, the way measure() does on a resize), and requires the country under the finger when it
went down.

A rep counts as evidence only when the shift actually put a different country (or none) under the finger;
otherwise it is reported as 'same' and does not prove anything either way.

Usage: python3 tests/pick23.py --w 1280 --h 800 --x 208 --y 328 --reps 12 [--shift css|vb]
"""
import sys, os, time, json, functools, http.server, threading, argparse, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B
HERE = os.path.dirname(os.path.abspath(__file__))
ap = argparse.ArgumentParser()
ap.add_argument('--root', default=os.path.dirname(HERE))
ap.add_argument('--port', type=int, default=9583)
ap.add_argument('--w', type=int, default=1280)
ap.add_argument('--h', type=int, default=800)
ap.add_argument('--reps', type=int, default=12)
ap.add_argument('--x', type=int, default=208)
ap.add_argument('--y', type=int, default=328)
ap.add_argument('--want', default='USA')
ap.add_argument('--shift', default='css', choices=['css', 'vb'])
ap.add_argument('--out', default='')
ap.add_argument('--quiet', action='store_true')
a = ap.parse_args()
SIZE = '%dx%d' % (a.w, a.h)


def _git(args, cwd):
    try:
        return subprocess.check_output(['git', '-C', cwd] + args, stderr=subprocess.DEVNULL).decode().strip()
    except Exception:
        return ''


COMMIT = _git(['rev-parse', '--short', 'HEAD'], a.root)
OUT = a.out or os.path.join(HERE, 'pick23_rows_%s_%s.json' % (SIZE, a.shift))

BOOT = r"""(function(){
 var e=[].slice.call(document.querySelectorAll('div')).filter(function(x){return x.children.length===0&&(x.textContent||'').trim()==='New Game'})[0];
 if(!e) return 'no New Game'; e.click();
 var v=document.getElementById('nm'); if(v) v.value='';
 var g=document.getElementById('nmgo'); if(!g) return 'no Begin'; g.click();
 return 'ok'; })()"""

RESET = "(function(){try{enterPick()}catch(e){};try{P3TUT.skip()}catch(e){};return 1})()"

# the shift: the geometry moves, #world's transform attribute is not touched, no frame is painted in between.
# The gate first finds a shift that puts a different country under the finger, so a rep always discriminates.
PICK_DY = """JSON.stringify((function(){
 var mw=document.getElementById('mapw'),out=null;
 function under(){var st=(document.elementsFromPoint(%d,%d)||[]);
  return st.map(function(e){return e&&e.dataset&&e.dataset.i||null}).filter(Boolean)[0]||null}
 var pre=under();
 for(var dy=40;dy<=420;dy+=20){
  mw.style.transform='translate(0,'+dy+'px)';
  var a=under();
  mw.style.transform='';
  if(a&&a!==pre){out={dy:dy,pre:pre,after:a};break}
 }
 return out})())""" % (a.x, a.y)
SHIFT_CSS = """(function(dy){
 var mw=document.getElementById('mapw');
 mw.style.transform='translate(0,'+dy+'px)';
 return 1})(%d)"""
SHIFT_VB = """(function(){
 var m=document.getElementById('map');
 var vb=(m.getAttribute('viewBox')||'0 0 %d %d').split(/\\s+/).map(Number);
 m.setAttribute('viewBox','0 0 '+(vb[2]*1.16).toFixed(2)+' '+(vb[3]*1.16).toFixed(2));
 return 1})()""" % (a.w, a.h)
UNSHIFT = """(function(){
 var mw=document.getElementById('mapw');mw.style.transform='';mw.style.transformOrigin='';
 try{measure()}catch(e){}
 try{drawMap()}catch(e){}
 return 1})()"""

ARM = r"""(function(){
 window.P23={down:null,click:null,sel:[]};
 function snap(ev){
  var st=(document.elementsFromPoint(ev.clientX,ev.clientY)||[]);
  var cps=st.map(function(e){return e&&e.dataset&&e.dataset.i||null}).filter(Boolean);
  var w=document.getElementById('world'),m=document.getElementById('map'),r=m.getBoundingClientRect();
  return {x:ev.clientX,y:ev.clientY,k:+(V.k).toFixed(5),cps:cps,
   attr:w.getAttribute('transform'),vb:m.getAttribute('viewBox'),
   rect:[+r.width.toFixed(1),+r.height.toFixed(1)]};
 }
 addEventListener('pointerdown',function(ev){window.P23.down=snap(ev)},true);
 addEventListener('click',function(ev){window.P23.click=snap(ev);
   window.P23.aim=window.FIX58AIM||null},true);
 if(!window.__p23oc){window.__p23oc=1;var _oc=onCountry;onCountry=function(iso){
   try{window.P23.sel.push(iso)}catch(e){}return _oc.apply(this,arguments)}}
 return 1})()"""

DISARM = r"""(function(){
 try{window.P23.sel=[]}catch(e){}
 return 1})()"""

STAB = "JSON.stringify({k:+V.k.toFixed(4),x:Math.round(V.x),y:Math.round(V.y),set:(window.PKSET===undefined?null:!!window.PKSET)})"
SEL = "JSON.stringify({sel:S.sel,pick:!!S.pick})"
UNDER = "JSON.stringify((function(){var st=(document.elementsFromPoint(%d,%d)||[]);return st.map(function(e){return e&&e.dataset&&e.dataset.i||null}).filter(Boolean)})())" % (a.x, a.y)


class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *x):
        pass


srv = http.server.ThreadingHTTPServer(('127.0.0.1', a.port), functools.partial(H, directory=a.root))
threading.Thread(target=srv.serve_forever, daemon=True).start()
os.environ.setdefault('PORT', '9997')

rows, fails, lines, inconclusive = [], [], [], 0
b = None
try:
    b = B(a.w, a.h, 1)
    b.go('http://127.0.0.1:%d/index.html' % a.port, 4.5)
    time.sleep(1.0)
    boot = b.ev(BOOT)
    ok_boot = boot == 'ok'
    lines.append(('ok   ' if ok_boot else 'FAIL ') + 'A0. the real start path reaches the picker [%s]' % boot)
    if not ok_boot:
        fails.append('boot')
    time.sleep(0.3)
    b.ev(ARM)
    time.sleep(0.1)
    for i in range(1, a.reps + 1):
        b.ev(UNSHIFT)
        b.ev(RESET)
        time.sleep(0.08)
        last = None
        for _ in range(40):
            st = json.loads(b.ev(STAB))
            if last and st == last and st['set'] is not False:
                break
            last = st
            time.sleep(0.05)
        pre = json.loads(b.ev(UNDER))
        dy = None
        if a.shift == 'css':
            pick = json.loads(b.ev(PICK_DY))
            if not pick:
                inconclusive += 1
                lines.append('skip #%-3d no shift on this frame puts another country under the finger' % i)
                continue
            dy = pick['dy']
        b.ev("(function(){window.P23={down:null,click:null,sel:[]};window.FIX58AIM=null;return 1})()")
        b.cmd('Input.dispatchTouchEvent', type='touchStart', touchPoints=[{'x': a.x, 'y': a.y}])
        time.sleep(0.05)
        b.ev(SHIFT_CSS % dy if a.shift == 'css' else SHIFT_VB)
        under_after = json.loads(b.ev(UNDER))
        b.cmd('Input.dispatchTouchEvent', type='touchEnd', touchPoints=[])
        time.sleep(0.55)
        got = json.loads(b.ev(SEL))
        log = json.loads(b.ev("JSON.stringify(window.P23)"))
        want = pre[0] if pre else a.want
        ok = got['sel'] == want
        same = (under_after[:1] == pre[:1])
        if same and ok:
            inconclusive += 1
        if not ok:
            fails.append('rep %d: %s' % (i, got['sel']))
        rows.append({'rep': i, 'x': a.x, 'y': a.y, 'shift': a.shift, 'dy': dy, 'want': want, 'got': got['sel'],
                     'under_before': pre, 'under_after': under_after, 'ok': ok, 'inconclusive': same,
                     'down': log.get('down'), 'click': log.get('click'), 'aim': log.get('aim')})
        lines.append(('ok   ' if ok else 'FAIL ') +
                     '#%-3d want %-4s got %-4s | under finger before %s after the shift %s | down k %-6s click k %-6s | attr %s -> %s | aim %s'
                     % (i, want, got['sel'], pre, under_after,
                        (log.get('down') or {}).get('k'), (log.get('click') or {}).get('k'),
                        (log.get('down') or {}).get('attr'), (log.get('click') or {}).get('attr'),
                        ('%s->%s k %s->%s moved %s' % (log['aim']['clickX'], log['aim']['aimX'], log['aim']['kDown'],
                                                       log['aim']['kPaint'], log['aim']['moved'])) if log.get('aim') else 'none'))
        if not a.quiet and i % 4 == 0:
            print('\n'.join(lines[-4:]))
    json.dump({'size': SIZE, 'tree': a.root, 'commit': COMMIT, 'reps': a.reps, 'point': [a.x, a.y],
               'shift': a.shift, 'want': a.want, 'rows': rows, 'fails': fails,
               'inconclusive': inconclusive}, open(OUT, 'w'), indent=1)
finally:
    try:
        b.ev(DISARM)
    except Exception:
        pass
    try:
        b.close()
    except Exception:
        pass
    srv.shutdown()
print('\n'.join(lines[-a.reps:] if a.quiet else lines))
print('rows', OUT)
print('inconclusive reps (shift did not change the country under the finger): %d of %d' % (inconclusive, a.reps))
print('RESULT', 'PASS' if not fails else 'FAIL (%d of %d)' % (len(fails), a.reps))
sys.exit(1 if fails else 0)
