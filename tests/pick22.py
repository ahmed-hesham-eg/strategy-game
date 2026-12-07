#!/usr/bin/env python3
"""pick22.py - a settled picker tap must resolve against the frame it was aimed at (G22).

pk123 reported: at the 390x844 seed (196,285) - inside Denmark, 6.41px from Sweden - a settled tap
returned Sweden on 2 of 14 reps while the pre-tap read was identical every rep (k 0.2, PKSET true,
Denmark under the finger). In the failing reps the click arrived with no country path under the finger
and Denmark's bounding box already redrawn at 275.9x219.2 instead of 28.2x22.4, i.e. the camera had
moved between pointerdown and click.

This test repeats ONE settled tap N times and records, per rep:
  pre   - V, PKSET, the country under the finger, Denmark's bbox, the element stack
  down  - V at pointerdown, Denmark's bbox at pointerdown, the country under the finger at pointerdown
  click - V at click, Denmark's bbox at click, the country path under the finger at click
  got   - S.sel after the tap
A rep passes when got is the country under the finger at pointerdown. The test is a repro gate: it FAILS
on a tree where any rep resolves to another country, and it prints which frame changed and when.

Usage: python3 tests/pick22.py --w 390 --h 844 --reps 24 [--x 196 --y 285] [--want DNK] [--out FILE]
"""
import sys, os, time, json, functools, http.server, threading, argparse, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B
HERE = os.path.dirname(os.path.abspath(__file__))
ap = argparse.ArgumentParser()
ap.add_argument('--root', default=os.path.dirname(HERE))
ap.add_argument('--port', type=int, default=9581)
ap.add_argument('--w', type=int, default=390)
ap.add_argument('--h', type=int, default=844)
ap.add_argument('--reps', type=int, default=24)
ap.add_argument('--x', type=int, default=196)
ap.add_argument('--y', type=int, default=285)
ap.add_argument('--want', default='DNK')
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
OUT = a.out or os.path.join(HERE, 'pick22_rows_%s.json' % SIZE)

BOOT = r"""(function(){
 var e=[].slice.call(document.querySelectorAll('div')).filter(function(x){return x.children.length===0&&(x.textContent||'').trim()==='New Game'})[0];
 if(!e) return 'no New Game'; e.click();
 var v=document.getElementById('nm'); if(v) v.value='';
 var g=document.getElementById('nmgo'); if(!g) return 'no Begin'; g.click();
 return 'ok'; })()"""

RESET = "(function(){try{enterPick()}catch(e){};try{P3TUT.skip()}catch(e){};return 1})()"

# per-rep instrumentation: records V and the map's own geometry at pointerdown and at click, and wraps
# onCountry so the iso the game actually selected is recorded with the frame it was selected in.
ARM = r"""(function(){
 window.P22={down:null,click:null,sel:[]};
 window.__p22dn=function(ev){
   var p=document.querySelector('#world path.cp[data-i="%s"]'), r=p?p.getBoundingClientRect():null;
   var st=(document.elementsFromPoint(ev.clientX,ev.clientY)||[]);
   var cps=st.map(function(e){return e&&e.dataset&&e.dataset.i||null}).filter(Boolean);
   window.P22.down={x:ev.clientX,y:ev.clientY,k:+V.k.toFixed(5),vx:+V.x.toFixed(2),vy:+V.y.toFixed(2),
     t:performance.now(),cps:cps,rect:r?[+r.width.toFixed(1),+r.height.toFixed(1)]:null,
     pkset:(window.PKSET===undefined?null:!!window.PKSET),
     world:document.getElementById('world').getAttribute('transform')};
 };
 window.__p22ck=function(ev){
   var p=document.querySelector('#world path.cp[data-i="%s"]'), r=p?p.getBoundingClientRect():null;
   var st=(document.elementsFromPoint(ev.clientX,ev.clientY)||[]);
   var cps=st.map(function(e){return e&&e.dataset&&e.dataset.i||null}).filter(Boolean);
   window.P22.click={x:ev.clientX,y:ev.clientY,k:+V.k.toFixed(5),vx:+V.x.toFixed(2),vy:+V.y.toFixed(2),
     t:performance.now(),cps:cps,rect:r?[+r.width.toFixed(1),+r.height.toFixed(1)]:null,
     pkset:(window.PKSET===undefined?null:!!window.PKSET),
     world:document.getElementById('world').getAttribute('transform')};
 };
 addEventListener('pointerdown',window.__p22dn,true);
 addEventListener('click',window.__p22ck,true);
 if(!window.__p22oc){window.__p22oc=1;var _oc=onCountry;onCountry=function(iso){
   try{window.P22.sel.push({iso:iso,k:+V.k.toFixed(5),vx:+V.x.toFixed(2),vy:+V.y.toFixed(2)})}catch(e){}
   return _oc.apply(this,arguments)}}
 return 1})()""" % (a.want, a.want)

DISARM = r"""(function(){
 try{removeEventListener('pointerdown',window.__p22dn,true);removeEventListener('click',window.__p22ck,true)}catch(e){}
 return 1})()"""

PRE = r"""JSON.stringify((function(){
 var p=document.querySelector('#world path.cp[data-i="%s"]'), r=p?p.getBoundingClientRect():null;
 var st=(document.elementsFromPoint(%d,%d)||[]);
 var cps=st.map(function(e){return e&&e.dataset&&e.dataset.i||null}).filter(Boolean);
 return {k:+V.k.toFixed(5),vx:+V.x.toFixed(2),vy:+V.y.toFixed(2),pick:!!(S&&S.pick),
  pkset:(window.PKSET===undefined?null:!!window.PKSET),
  cps:cps,rect:r?[+r.width.toFixed(1),+r.height.toFixed(1)]:null,
  world:document.getElementById('world').getAttribute('transform'),
  sel:S?S.sel:null};})())""" % (a.want, a.x, a.y)

SEL = "JSON.stringify({sel:S.sel,pick:!!S.pick})"
STAB = "JSON.stringify({k:+V.k.toFixed(4),x:Math.round(V.x),y:Math.round(V.y),set:(window.PKSET===undefined?null:!!window.PKSET)})"


def settle(b, tries=40):
    last = None
    for _ in range(tries):
        st = json.loads(b.ev(STAB))
        if last and st['k'] == last['k'] and st['x'] == last['x'] and st['y'] == last['y'] and st['set'] is not False:
            return st
        last = st
        time.sleep(0.05)
    return last


def tap(b, x, y):
    b.cmd('Input.dispatchTouchEvent', type='touchStart', touchPoints=[{'x': x, 'y': y}])
    time.sleep(0.05)
    b.cmd('Input.dispatchTouchEvent', type='touchEnd', touchPoints=[])


class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *x):
        pass


srv = http.server.ThreadingHTTPServer(('127.0.0.1', a.port), functools.partial(H, directory=a.root))
threading.Thread(target=srv.serve_forever, daemon=True).start()
os.environ.setdefault('PORT', '9997')

rows, fails, lines = [], [], []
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
        b.ev(RESET)
        time.sleep(0.08)
        settle(b)
        pre = json.loads(b.ev(PRE))
        b.ev("(function(){window.P22.down=null;window.P22.click=null;window.P22.sel=[];return 1})()")
        tap(b, a.x, a.y)
        time.sleep(0.55)
        got = json.loads(b.ev(SEL))
        log = json.loads(b.ev("JSON.stringify(window.P22)"))
        aimv = json.loads(b.ev("JSON.stringify(window.FIX58AIM||null)"))
        # a tap over a country must select it; a tap in open water must select the nearest one by
        # distance within the 22px cap, which is what --want names for those points
        want = (pre.get('cps') or [a.want])[0]
        ok = got['sel'] == want
        rows.append({'rep': i, 'x': a.x, 'y': a.y, 'want': want, 'got': got['sel'], 'ok': ok,
                     'pre': pre, 'down': log.get('down'), 'click': log.get('click'),
                     'sel_calls': log.get('sel'), 'aim': aimv})
        if not ok:
            fails.append('rep %d: %s' % (i, got['sel']))
        lines.append(('ok   ' if ok else 'FAIL ') +
                     '#%-3d want %-3s got %-4s | pre k %-7s down k %-7s click k %-7s | DNK box pre %s down %s click %s | click under %s | aim %s'
                     % (i, want, got['sel'], pre['k'],
                        (log.get('down') or {}).get('k'), (log.get('click') or {}).get('k'),
                        pre['rect'], (log.get('down') or {}).get('rect'), (log.get('click') or {}).get('rect'),
                        (log.get('click') or {}).get('cps'),
                        ('%s->%s k %s->%s' % (aimv['clickX'], aimv['aimX'], aimv['kDown'], aimv['kPaint'])) if aimv else 'none'))
        if not a.quiet and i % 4 == 0:
            print('\n'.join(lines[-4:]))
    json.dump({'size': SIZE, 'tree': a.root, 'commit': COMMIT, 'reps': a.reps, 'point': [a.x, a.y],
               'want': a.want, 'rows': rows, 'fails': fails}, open(OUT, 'w'), indent=1)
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
print('RESULT', 'PASS' if not fails else 'FAIL (%d of %d)' % (len(fails), a.reps))
sys.exit(1 if fails else 0)
