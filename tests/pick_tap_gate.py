#!/usr/bin/env python3
"""pick_tap_gate.py - the first tap at the pick screen must select the country under the finger (G69).

The defect: tapping a country the instant the pick screen appears loses the tap about three times in
ten. The browser delivers pointerdown and pointerup on the same country path and then never delivers a
click, so the map's click handler - the only thing that called onCountry - never ran. The fix resolves
the pick from the pointerup and makes the click handler ignore a tap the pointerup handler just handled.

This gate asserts, on the surface a player uses (a cold load, a real touch at 390x844 with the CPU at
4x, tapping as soon as S.pick goes true):
  A  10 first taps: each selects a country, and it is the country under the finger at pointerdown,
     read with document.elementsFromPoint - never a hardcoded name.
  B  one tap selects one country: exactly one selectStart call per tap. A tap that fires twice would
     be worse than one that is lost.
  C  10 drags across two countries: no country selected, the pick screen still up, k still 0.25.

Usage: python3 tests/pick_tap_gate.py [--root DIR] [--reps 10] [--drag-reps 10] [--out FILE] [--quiet]
Exit 0 only when every assertion passes.
"""
import sys, os, time, json, functools, http.server, threading, argparse, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B
HERE = os.path.dirname(os.path.abspath(__file__))
ap = argparse.ArgumentParser()
ap.add_argument('--root', default=os.path.dirname(HERE))
ap.add_argument('--port', type=int, default=9603)
ap.add_argument('--w', type=int, default=390)
ap.add_argument('--h', type=int, default=844)
ap.add_argument('--reps', type=int, default=10)
ap.add_argument('--drag-reps', type=int, default=10)
ap.add_argument('--cpu', type=int, default=4)
ap.add_argument('--holds', default='30', help='comma-separated finger-down durations in ms, cycled across reps')
ap.add_argument('--sweep', default='0', help='comma-separated delays in ms from the pick screen appearing to the tap, cycled across reps')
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
OUT = a.out or os.path.join(HERE, 'pick_tap_gate_rows_%s.json' % SIZE)

BOOT = r"""(function(){
 var e=[].slice.call(document.querySelectorAll('div')).filter(function(x){return x.children.length===0&&(x.textContent||'').trim()==='New Game'})[0];
 if(!e) return 'no New Game'; e.click();
 var v=document.getElementById('nm'); if(v) v.value='';
 var g=document.getElementById('nmgo'); if(!g) return 'no Begin'; g.click();
 return 'ok'; })()"""

RESET = "(function(){try{enterPick()}catch(e){return 'enterPick: '+e};try{P3TUT.skip()}catch(e){};return 'ok'})()"

# what the pick screen is doing right now, in one round trip
STATE = r"""JSON.stringify((function(){
 try{
  var s=(typeof S!=='undefined'&&S)?S:{};
  var v=(typeof V!=='undefined'&&V)?V:{};
  return {pick:!!s.pick,sel:(s.sel===undefined?null:s.sel),world:!!document.getElementById('world'),
          k:(typeof v.k==='number'?+v.k.toFixed(4):null),
          app:(''+(document.getElementById('app')||{}).className||'')};
 }catch(e){return {err:''+e}}})())"""

# instruments: what is under the finger at pointerdown, and every selectStart the tap causes
ARM = r"""(function(){
 window.__PT={down:null,calls:[],clicks:0};
 window.__ptdn=function(e){
   var st=document.elementsFromPoint(e.clientX,e.clientY)||[];
   var el=st.map(function(x){return x.closest&&x.closest('[data-i]')}).find(function(x){return x});
   window.__PT.down={x:e.clientX,y:e.clientY,iso:el?el.getAttribute('data-i'):null,t:+(performance.now().toFixed(1))};
 };
 window.__ptck=function(e){window.__PT.clicks++};
 addEventListener('pointerdown',window.__ptdn,true);
 addEventListener('click',window.__ptck,true);
 if(!window.__ptwrap){window.__ptwrap=1;var _ss=selectStart;selectStart=function(i){
   try{window.__PT.calls.push({iso:i,t:+(performance.now().toFixed(1))})}catch(e){}
   return _ss.apply(this,arguments)};}
 return 1})()"""

DISARM = r"""(function(){
 try{removeEventListener('pointerdown',window.__ptdn,true);removeEventListener('click',window.__ptck,true)}catch(e){}
 return 1})()"""

RESETPT = "(function(){window.__PT={down:null,calls:[],clicks:0};return 1})()"
GETPT = "JSON.stringify(window.__PT)"

# find, on a settled pick screen, a point well inside a country (A) and a second point inside a
# different country within a drag's reach (B). Both are read from the page, never assumed.
FIND = r"""JSON.stringify((function(){
 var m=document.getElementById('map'); if(!m) return {err:'no #map'};
 var r=m.getBoundingClientRect();
 function isoAt(x,y){
   var st=document.elementsFromPoint(x,y)||[];
   var el=st.map(function(e){return e.closest&&e.closest('[data-i]')}).find(function(e){return e});
   return el?el.getAttribute('data-i'):null}
 function isoFast(x,y){
   var e=document.elementFromPoint(x,y);
   var el=e&&e.closest?e.closest('[data-i]'):null;
   return el?el.getAttribute('data-i'):null}
 var seen={},best=null;
 for(var y=Math.ceil(r.top+8);y<r.bottom-8;y+=9){
  for(var x=Math.ceil(r.left+8);x<r.right-8;x+=9){
   var iso=isoFast(x,y); if(!iso) continue;
   if(!seen[iso]) seen[iso]=[];
   seen[iso].push([x,y]);
  }}
 var keys=Object.keys(seen);
 if(!keys.length) return {err:'no country under any point of #map',rect:[r.left,r.top,r.width,r.height]};
 keys.forEach(function(k){ if(!best||seen[k].length>seen[best].length) best=k; });
 var pts=seen[best], A=pts[Math.floor(pts.length/2)];
 var Bp=null,bestd=1e9;
 keys.forEach(function(k){
   if(k===best) return;
   seen[k].forEach(function(p){
     var d=Math.hypot(p[0]-A[0],p[1]-A[1]);
     if(d>25&&d<110&&d<bestd){bestd=d;Bp={x:p[0],y:p[1],iso:k,d:+d.toFixed(1)}}});
 });
 var okA=isoAt(A[0],A[1]), okB=Bp?isoAt(Bp.x,Bp.y):null;
 return {A:{x:A[0],y:A[1],iso:okA||best,n:pts.length},B:Bp?{x:Bp.x,y:Bp.y,iso:okB||Bp.iso,d:Bp.d}:null,
   rect:[+r.left.toFixed(0),+r.top.toFixed(0),+r.width.toFixed(0),+r.height.toFixed(0)],countries:keys.length};
})())"""


def boot(b, tries=60):
    """click New Game then Begin, polling until the page is ready for it (a cold load under throttle is slow)"""
    last = None
    for _ in range(tries):
        last = b.ev(BOOT)
        if last == 'ok':
            return 'ok'
        time.sleep(0.2)
    return last


def tap(b, x, y, hold=0.03):
    b.cmd('Input.dispatchTouchEvent', type='touchStart', touchPoints=[{'x': x, 'y': y}])
    time.sleep(hold)
    b.cmd('Input.dispatchTouchEvent', type='touchEnd', touchPoints=[])


def drag(b, A, Bp, steps=4, hold=0.02):
    b.cmd('Input.dispatchTouchEvent', type='touchStart', touchPoints=[{'x': A[0], 'y': A[1]}])
    for i in range(1, steps + 1):
        x = A[0] + (Bp[0] - A[0]) * i / steps
        y = A[1] + (Bp[1] - A[1]) * i / steps
        b.cmd('Input.dispatchTouchEvent', type='touchMove', touchPoints=[{'x': x, 'y': y}])
        time.sleep(hold)
    b.cmd('Input.dispatchTouchEvent', type='touchEnd', touchPoints=[])


def wait_pick(b, tries=400):
    """poll until the pick screen is up, then return at once - the tap goes out on the next call"""
    for _ in range(tries):
        st = json.loads(b.ev(STATE))
        if st['pick'] and st['world']:
            return st
    return None


def settle(b, tries=40):
    last = None
    for _ in range(tries):
        st = json.loads(b.ev(STATE))
        if last and st['k'] == last['k'] and st['pick'] == last['pick']:
            return st
        last = st
        time.sleep(0.05)
    return last


class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *x):
        pass


srv = http.server.ThreadingHTTPServer(('127.0.0.1', a.port), functools.partial(H, directory=a.root))
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = 'http://127.0.0.1:%d/index.html' % a.port

rows, fails, lines = [], [], []
b = None
try:
    b = B(a.w, a.h, 1)

    # one warm load to find the probe points on a settled pick screen
    b.go(URL, 4.5)
    time.sleep(0.8)
    boot0 = b.ev(BOOT)
    ok_boot = boot0 == 'ok'
    lines.append(('ok   ' if ok_boot else 'FAIL ') + 'A0. the real start path reaches the picker [%s]' % boot0)
    if not ok_boot:
        fails.append('boot')
    wait_pick(b)
    time.sleep(0.4)
    b.ev(ARM)
    P = json.loads(b.ev(FIND))
    lines.append('     probe points: A %s B %s (%s countries on #map)' % (P.get('A'), P.get('B'), P.get('countries')))
    if not P.get('A') or not P.get('B'):
        lines.append('FAIL no probe points - the pick map has no country to aim at')
        fails.append('points')
    A = (P['A']['x'], P['A']['y']) if P.get('A') else None
    Bp = (P['B']['x'], P['B']['y']) if P.get('B') else None

    if a.cpu:
        b.cmd('Emulation.setCPUThrottlingRate', rate=a.cpu)
        lines.append('     CPU throttled to %dx for the tap and drag trials' % a.cpu)

    # A. cold first tap, reps times
    SWEEP = [int(x) for x in a.sweep.split(',') if x.strip() != '']
    HOLDS = [int(x) for x in a.holds.split(',') if x.strip() != '']
    if A:
        for i in range(1, a.reps + 1):
            dl = SWEEP[(i - 1) % len(SWEEP)]
            hd = HOLDS[(i - 1) % len(HOLDS)]
            b.go(URL, 2.5)
            bt = boot(b)
            b.ev(ARM)
            b.ev(RESETPT)
            if dl:
                time.sleep(dl / 1000.0)
            tap(b, A[0], A[1], hold=hd / 1000.0)
            time.sleep(0.6)
            got = json.loads(b.ev(STATE))
            pt = json.loads(b.ev(GETPT))
            down = pt.get('down') or {}
            want = down.get('iso')
            calls = pt.get('calls') or []
            sel = got.get('sel')
            ok_sel = bool(sel) and sel == want
            ok_one = len(calls) == 1
            ok = ok_sel and ok_one and want is not None
            rows.append({'kind': 'firsttap', 'rep': i, 'boot': bt, 'delay_ms': dl, 'hold_ms': hd,
                         'want': want, 'got': sel, 'calls': calls, 'clicks': pt.get('clicks'),
                         'ok': ok})
            if not ok:
                fails.append('first tap %d (+%dms hold %dms): want %s got %s calls %d' % (i, dl, hd, want, sel, len(calls)))
            open(OUT + '.jsonl', 'a').write(json.dumps(rows[-1]) + '\n')
            print(('ok   ' if ok else 'FAIL ') +
                         '#%-3d first tap (+%3dms, hold %3dms) | under the finger %-4s -> selected %-5s | selectStart calls %d | clicks seen %s'
                         % (i, dl, hd, want, sel, len(calls), pt.get('clicks')), flush=True)

    # C. drags across two countries on a settled pick screen
    if A and Bp:
        for i in range(1, a.drag_reps + 1):
            r = b.ev(RESET)
            time.sleep(0.15)
            settle(b)
            b.ev(RESETPT)
            st0 = json.loads(b.ev(STATE))
            drag(b, A, Bp)
            time.sleep(0.5)
            st1 = json.loads(b.ev(STATE))
            pt = json.loads(b.ev(GETPT))
            ok = (st1.get('sel') in (None, '')) and st1.get('pick') and st0.get('k') is not None and st1.get('k') == st0.get('k') and not (pt.get('calls') or [])
            rows.append({'kind': 'drag', 'rep': i, 'k0': st0.get('k'), 'k1': st1.get('k'), 'sel': st1.get('sel'),
                         'pick': st1.get('pick'), 'calls': pt.get('calls'), 'ok': ok})
            if not ok:
                fails.append('drag %d: sel %s k %s pick %s calls %s' % (i, st1.get('sel'), st1.get('k'), st1.get('pick'), pt.get('calls')))
            open(OUT + '.jsonl', 'a').write(json.dumps(rows[-1]) + '\n')
            print(('ok   ' if ok else 'FAIL ') +
                         '#%-3d drag %s -> %s | k %s -> %s | selected %s | pick screen up %s'
                         % (i, P['A']['iso'], P['B']['iso'], st0.get('k'), st1.get('k'), st1.get('sel'), st1.get('pick')), flush=True)
    json.dump({'size': SIZE, 'tree': a.root, 'commit': COMMIT, 'cpu': a.cpu, 'points': P,
               'reps': a.reps, 'drag_reps': a.drag_reps, 'rows': rows, 'fails': fails}, open(OUT, 'w'), indent=1)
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

n_tap = sum(1 for r in rows if r['kind'] == 'firsttap')
n_tap_ok = sum(1 for r in rows if r['kind'] == 'firsttap' and r['ok'])
n_drag = sum(1 for r in rows if r['kind'] == 'drag')
n_drag_ok = sum(1 for r in rows if r['kind'] == 'drag' and r['ok'])
print('\n'.join(lines[-12:]))
print('first taps selected: %d of %d' % (n_tap_ok, n_tap))
print('drags clean:        %d of %d' % (n_drag_ok, n_drag))
print('rows', OUT)
print('RESULT', 'PASS' if not fails else 'FAIL (%d)' % len(fails))
sys.exit(1 if fails else 0)
