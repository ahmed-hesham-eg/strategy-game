#!/usr/bin/env python3
"""pick_tap_sweep.py - six map interactions, before and after the pick-tap fix, same harness and camera.

The point is not to prove the fix fixes anything (one harness cannot see the lost tap): it is to prove the
fix breaks nothing. Each interaction is recorded with the numbers behind it so two trees can be compared.

  1 tap a country on the default view   -> the sheet opens for the country under the finger
  2 tap a flag marker                   -> that country resolves
  3 tap the map once the game is running-> no country is selected (the pick handler must not fire outside pick)
  4 tap empty ocean                     -> nothing is selected
  5 drag across two countries           -> nothing selected, camera unchanged
  6 two taps ~200ms apart on two countries -> the second one is what you end up with

Usage: python3 tests/pick_tap_sweep.py --root DIR [--out FILE] [--gap-ms 200]
"""
import sys, os, time, json, functools, http.server, threading, argparse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B
HERE = os.path.dirname(os.path.abspath(__file__))
ap = argparse.ArgumentParser()
ap.add_argument('--root', default=os.path.dirname(HERE))
ap.add_argument('--port', type=int, default=9611)
ap.add_argument('--w', type=int, default=390)
ap.add_argument('--h', type=int, default=844)
ap.add_argument('--cpu', type=int, default=4)
ap.add_argument('--gap-ms', type=int, default=200)
ap.add_argument('--out', default='/tmp/pick_tap_sweep.json')
a = ap.parse_args()

BOOT = r"""(function(){
 var e=[].slice.call(document.querySelectorAll('div')).filter(function(x){return x.children.length===0&&(x.textContent||'').trim()==='New Game'})[0];
 if(!e) return 'no New Game'; e.click();
 var v=document.getElementById('nm'); if(v) v.value='';
 var g=document.getElementById('nmgo'); if(!g) return 'no Begin'; g.click();
 return 'ok'; })()"""

RESET = "(function(){try{enterPick()}catch(e){return 'enterPick: '+e};try{P3TUT.skip()}catch(e){};return 'ok'})()"

STATE = r"""JSON.stringify((function(){
 try{var s=(typeof S!=='undefined'&&S)?S:{},v=(typeof V!=='undefined'&&V)?V:{};
  return {pick:!!s.pick,sel:(s.sel===undefined?null:s.sel),k:(typeof v.k==='number'?+v.k.toFixed(4):null)};}catch(e){return {err:''+e}}})())"""

ARM = r"""(function(){
 window.__PT={down:null,calls:[],clicks:0};
 window.__ptdn=function(e){
   var st=document.elementsFromPoint(e.clientX,e.clientY)||[];
   var el=st.map(function(x){return x.closest&&x.closest('[data-i]')}).find(function(x){return x});
   window.__PT.down={x:e.clientX,y:e.clientY,iso:el?el.getAttribute('data-i'):null};};
 window.__ptck=function(e){window.__PT.clicks++};
 addEventListener('pointerdown',window.__ptdn,true);
 addEventListener('click',window.__ptck,true);
 if(!window.__ptwrap){window.__ptwrap=1;var _ss=selectStart;selectStart=function(i){
   try{window.__PT.calls.push(i)}catch(e){}return _ss.apply(this,arguments)};}
 return 1})()"""

RESETPT = "(function(){window.__PT={down:null,calls:[],clicks:0};return 1})()"
GETPT = "JSON.stringify(window.__PT)"

FIND = r"""JSON.stringify((function(){
 var m=document.getElementById('map'); if(!m) return {err:'no #map'};
 var r=m.getBoundingClientRect();
 function isoFast(x,y){var e=document.elementFromPoint(x,y);var el=e&&e.closest?e.closest('[data-i]'):null;return el?el.getAttribute('data-i'):null}
 function isoAt(x,y){var st=document.elementsFromPoint(x,y)||[];
   var el=st.map(function(e){return e.closest&&e.closest('[data-i]')}).find(function(e){return e});return el?el.getAttribute('data-i'):null}
 var seen={},pts=[];
 for(var y=Math.ceil(r.top+8);y<r.bottom-8;y+=9){
  for(var x=Math.ceil(r.left+8);x<r.right-8;x+=9){
   var iso=isoFast(x,y);
   if(!iso){ pts.push([x,y]); continue; }
   if(!seen[iso]) seen[iso]=[]; seen[iso].push([x,y]);}}
 var ocean=null,od=-1;
 var land=[]; Object.keys(seen).forEach(function(k){land=land.concat(seen[k])});
 pts.forEach(function(p){ var m=1e9; land.forEach(function(q){var d=Math.hypot(p[0]-q[0],p[1]-q[1]); if(d<m)m=d;});
   if(m>od){od=m;ocean={x:p[0],y:p[1],clear:+m.toFixed(1)}}});
 var keys=Object.keys(seen); if(!keys.length) return {err:'no country on #map'};
 var best=keys[0]; keys.forEach(function(k){if(seen[k].length>seen[best].length) best=k;});
 var pts=seen[best], A=pts[Math.floor(pts.length/2)];
 var Bp=null,bd=1e9;
 keys.forEach(function(k){ if(k===best) return; seen[k].forEach(function(p){
   var d=Math.hypot(p[0]-A[0],p[1]-A[1]); if(d>25&&d<110&&d<bd){bd=d;Bp={x:p[0],y:p[1],iso:k}}});});
 var fl=null;
 [].slice.call(document.querySelectorAll('g[data-i]')).forEach(function(g){
   if(g.closest('#world')) return;
   var b=g.getBoundingClientRect(); if(!fl&&b.width>2&&b.height>2&&b.top>0&&b.left>0&&b.bottom<innerHeight&&b.right<innerWidth)
     fl={x:Math.round(b.left+b.width/2),y:Math.round(b.top+b.height/2),iso:g.getAttribute('data-i')};});
 return {A:{x:A[0],y:A[1],iso:isoAt(A[0],A[1])||best},B:Bp?{x:Bp.x,y:Bp.y,iso:isoAt(Bp.x,Bp.y)||Bp.iso}:null,
   ocean:ocean,flag:fl,countries:keys.length,k:null};
})())"""


FIND2 = r"""JSON.stringify((function(){
 var m=document.getElementById('map'); if(!m) return {err:'no #map'};
 var r=m.getBoundingClientRect(), out=null;
 for(var y=Math.ceil(r.top+8);y<r.bottom-8&&!out;y+=7){
  for(var x=Math.ceil(r.left+8);x<r.right-8;x+=7){
   var top=document.elementFromPoint(x,y);
   var el=top&&top.closest?top.closest('[data-i]'):null;
   if(!el) continue;
   var iso=el.getAttribute('data-i');
   if(iso&&iso!=='%s'){ out={x:x,y:y,iso:iso}; break; }
  }}
 return out||{err:'no country is on top of the map after the first tap - the sheet covers it'};
})())"""


def tap(b, x, y, hold=0.05):
    b.cmd('Input.dispatchTouchEvent', type='touchStart', touchPoints=[{'x': x, 'y': y}])
    time.sleep(hold)
    b.cmd('Input.dispatchTouchEvent', type='touchEnd', touchPoints=[])


def drag(b, A, Bp, steps=4, hold=0.02):
    b.cmd('Input.dispatchTouchEvent', type='touchStart', touchPoints=[{'x': A[0], 'y': A[1]}])
    for i in range(1, steps + 1):
        b.cmd('Input.dispatchTouchEvent', type='touchMove',
              touchPoints=[{'x': A[0] + (Bp[0] - A[0]) * i / steps, 'y': A[1] + (Bp[1] - A[1]) * i / steps}])
        time.sleep(hold)
    b.cmd('Input.dispatchTouchEvent', type='touchEnd', touchPoints=[])


def boot(b, tries=60):
    last = None
    for _ in range(tries):
        last = b.ev(BOOT)
        if last == 'ok':
            return 'ok'
        time.sleep(0.2)
    return last


def st(b):
    return json.loads(b.ev(STATE))


def pt(b):
    return json.loads(b.ev(GETPT))


def fresh(b):
    b.ev(RESET)
    time.sleep(0.2)
    b.ev(RESETPT)
    return st(b)


class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *x):
        pass


srv = http.server.ThreadingHTTPServer(('127.0.0.1', a.port), functools.partial(H, directory=a.root))
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = 'http://127.0.0.1:%d/index.html' % a.port
out = {'tree': a.root, 'size': '%dx%d' % (a.w, a.h), 'cpu': a.cpu, 'gap_ms': a.gap_ms, 'steps': []}
b = None
try:
    b = B(a.w, a.h, 1)
    b.go(URL, 4.0)
    time.sleep(0.6)
    bt = boot(b)
    time.sleep(0.4)
    b.ev(ARM)
    P = json.loads(b.ev(FIND))
    out['points'] = P
    print('points', json.dumps(P), flush=True)
    A = (P['A']['x'], P['A']['y']) if P.get('A') else None
    Bp = (P['B']['x'], P['B']['y']) if P.get('B') else None
    if a.cpu:
        b.cmd('Emulation.setCPUThrottlingRate', rate=a.cpu)

    def rec(name, ok, detail):
        out['steps'].append({'step': name, 'ok': bool(ok), 'detail': detail})
        print(('ok   ' if ok else 'FAIL ') + name + ' | ' + detail, flush=True)

    # 1 tap a country on the default view
    s0 = fresh(b)
    tap(b, *A)
    time.sleep(0.5)
    s1 = st(b)
    p = pt(b)
    want = (p.get('down') or {}).get('iso')
    rec('1 tap a country', s1.get('sel') and s1.get('sel') == want and len(p.get('calls') or []) == 1,
        'under the finger %s -> selected %s, selectStart %d, clicks %s' % (want, s1.get('sel'), len(p.get('calls') or []), p.get('clicks')))

    # 4 tap empty ocean
    if P.get('ocean'):
        s0 = fresh(b)
        tap(b, P['ocean']['x'], P['ocean']['y'])
        time.sleep(0.5)
        s1 = st(b)
        p = pt(b)
        rec('4 tap empty ocean', not (p.get('calls') or []) and s1.get('sel') in (None, ''),
            'selected %s, selectStart %d, clicks %s' % (s1.get('sel'), len(p.get('calls') or []), p.get('clicks')))
    else:
        rec('4 tap empty ocean', False, 'no ocean point found on #map')

    # 5 drag across two countries
    if Bp:
        s0 = fresh(b)
        k0 = s0.get('k')
        drag(b, A, Bp)
        time.sleep(0.5)
        s1 = st(b)
        p = pt(b)
        rec('5 drag across two countries', s1.get('sel') in (None, '') and s1.get('k') == k0 and not (p.get('calls') or []),
            'k %s -> %s, selected %s, selectStart %d' % (k0, s1.get('k'), s1.get('sel'), len(p.get('calls') or [])))
    else:
        rec('5 drag across two countries', False, 'no second country point found')

    # 6 two taps ~gap ms apart on two countries: the second is what you end up with. The second point is
    # taken from what the map still exposes at that moment - after the first tap a sheet covers part of it.
    if Bp:
        s0 = fresh(b)
        t0 = time.time()
        tap(b, *A)
        time.sleep(0.10)
        B2 = json.loads(b.ev(FIND2 % P['A']['iso']))
        rest = a.gap_ms / 1000.0 - (time.time() - t0)
        if rest > 0:
            time.sleep(rest)
        cover = json.dumps(B2)
        b.ev(RESETPT)
        if B2.get('x') is None:
            rec('6 two taps %dms apart' % a.gap_ms, False, 'no second country reachable after the first tap: %s' % cover)
            raise SystemExit
        Bp = (B2['x'], B2['y'])
        tap(b, *Bp)
        time.sleep(0.5)
        s1 = st(b)
        p = pt(b)
        second = (p.get('down') or {}).get('iso')
        rec('6 two taps %dms apart' % a.gap_ms,
            bool(s1.get('sel')) and s1.get('sel') == second and len(p.get('calls') or []) == 1,
            'first %s, second under the finger %s -> ended on %s, selectStart after the second tap %d, at the second point: %s'
            % (P['A']['iso'], second, s1.get('sel'), len(p.get('calls') or []), cover))
    else:
        rec('6 two taps', False, 'no second country point found')

    # 2 tap a flag marker
    if P.get('flag'):
        s0 = fresh(b)
        tap(b, P['flag']['x'], P['flag']['y'])
        time.sleep(0.5)
        s1 = st(b)
        p = pt(b)
        rec('2 tap a flag marker', s1.get('sel') == P['flag']['iso'] and len(p.get('calls') or []) == 1,
            'marker %s at (%d,%d) -> selected %s, selectStart %d' % (P['flag']['iso'], P['flag']['x'], P['flag']['y'], s1.get('sel'), len(p.get('calls') or [])))
    else:
        rec('2 tap a flag marker', False, 'no visible #flagw g[data-i] marker on the pick screen')

    # 3 tap the map once the game is running
    s0 = fresh(b)
    tap(b, *A)
    time.sleep(0.5)
    go = b.ev("(function(){var g=document.querySelector('.pkgo');if(!g)return 'no .pkgo';g.click();return 'ok'})()")
    time.sleep(1.2)
    b.ev(RESETPT)
    s_pre = st(b)
    tap(b, *A)
    time.sleep(0.6)
    s1 = st(b)
    p = pt(b)
    rec('3 tap the map once the game runs',
        go == 'ok' and not s_pre.get('pick') and not (p.get('calls') or []),
        'started the game [%s], pick %s -> %s, selected %s, selectStart %d' % (go, s_pre.get('pick'), s1.get('pick'), s1.get('sel'), len(p.get('calls') or [])))
finally:
    json.dump(out, open(a.out, 'w'), indent=1)
    try:
        b.close()
    except Exception:
        pass
    srv.shutdown()

ok = sum(1 for x in out['steps'] if x['ok'])
print('tree %s: %d of %d interactions match the expectation' % (a.root, ok, len(out['steps'])))
print('RESULT', 'PASS' if ok == len(out['steps']) else 'FAIL')
sys.exit(0 if ok == len(out['steps']) else 1)
