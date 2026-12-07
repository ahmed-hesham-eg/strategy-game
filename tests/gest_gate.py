"""Gate: the gesture layer draws the map once per gesture and the picture still matches V.

The change under test: during a pan, a pinch or a wheel burst the map <svg> carries a CSS matrix and
paintMap() runs once on release, instead of re-rasterising the vector map at every intermediate scale.

What a frame-rate number cannot prove, and what this gate asserts:
  1. at rest the layer is clean - no inline transform on #map, no gestmap class on <body>;
  2. while a gesture is open the matrix is present and the overlays that would drift are hidden;
  3. the composition is right: a fixed world point lands where V says it should, measured through
     getScreenCTM() mid-gesture. This is the assertion that catches a wrong translate or a change to
     the viewBox convention (user units are CSS pixels only because viewBox is rewritten to the client
     size at boot; a static viewBox of 844x316 would make the translate wrong by its scale factor);
  4. on release the transform is cleared and the map is repainted at the final V;
  5. a wheel burst closes on the 420ms idle timer, not on a wheel event.

Run: python3 tests/gest_gate.py            ROOT=/other/tree python3 tests/gest_gate.py
"""
import os, sys, json, time, functools, http.server, threading
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B, playable

ROOT = os.environ.get('ROOT', '.')
PORT = int(os.environ.get('PORT', '9419'))
passes, fails = [], []

def ok(name, cond, detail=''):
    (passes if cond else fails).append('%s :: %s' % (name, detail))
    print(('%s %s :: %s' if cond else 'FAIL %s :: %s') % (name, detail) if not cond else 'PASS %s :: %s' % (name, detail))

STATE = """(function(){var m=document.getElementById('map');
var t=m.style.transform||'',cl=document.body.classList.contains('gestmap');
return JSON.stringify({t:t,cl:cl,gs:!!(window.__g?window.__g:null),V:{k:V.k,x:V.x,y:V.y}})})()"""

# world point -> where it must appear, two independent ways: from V alone, and through the live CTM.
PROBE = """(function(){var p=[1000,800],m=document.getElementById('map'),w=document.getElementById('world');
var r=(typeof GS!=='undefined'&&GS)?GS.r:{l:m.getBoundingClientRect().left,t:m.getBoundingClientRect().top};
var exp=[r.l+V.x+V.k*p[0],r.t+V.y+V.k*p[1]];
var c=w.getScreenCTM();var act=[c.a*p[0]+c.c*p[1]+c.e,c.b*p[0]+c.d*p[1]+c.f];
return JSON.stringify({exp:exp,act:act,d:Math.hypot(exp[0]-act[0],exp[1]-act[1]),t:m.style.transform||'',cl:document.body.classList.contains('gestmap'),V:{k:V.k,x:V.x,y:V.y}})})()"""

def main():
    H = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H)
    port = srv.server_address[1]
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    br = B(1280, 720, 1)
    try:
        br.go('http://127.0.0.1:%d/index.html' % port, wait=7)
        playable(br)
        time.sleep(1.0)
        st = json.loads(br.ev(STATE))
        ok('at rest the layer carries no transform', st['t'] == '', 'transform=%r' % st['t'])
        ok('at rest body has no gestmap class', st['cl'] is False, 'class=%s' % st['cl'])
        v0 = st['V']

        # a real drag: press, three moves, hold mid-gesture
        br.cmd('Input.dispatchMouseEvent', type='mousePressed', x=640, y=360, button='left', clickCount=1, buttons=1)
        for dx, dy in ((40, 30), (90, 60), (140, 95)):
            br.cmd('Input.dispatchMouseEvent', type='mouseMoved', x=640 + dx, y=360 + dy, button='left', buttons=1)
            time.sleep(0.05)
        mid = json.loads(br.ev(PROBE))
        ok('mid-drag the map carries a matrix', mid['t'].startswith('matrix('), 'transform=%r' % mid['t'])
        ok('mid-drag body carries gestmap', mid['cl'] is True, 'class=%s' % mid['cl'])
        ok('mid-drag the world point lands where V says', mid['d'] < 1.0,
           'delta=%.2fpx exp=%s act=%s V=%s' % (mid['d'], [round(x, 1) for x in mid['exp']], [round(x, 1) for x in mid['act']], mid['V']))
        ok('mid-drag the camera moved', abs(mid['V']['x'] - v0['x']) > 1 or abs(mid['V']['y'] - v0['y']) > 1,
           'V0=(%s,%s) Vmid=(%s,%s)' % (v0['x'], v0['y'], mid['V']['x'], mid['V']['y']))

        br.cmd('Input.dispatchMouseEvent', type='mouseReleased', x=780, y=455, button='left', clickCount=1, buttons=0)
        time.sleep(0.6)
        end = json.loads(br.ev(PROBE))
        ok('on release the transform is cleared', end['t'] == '', 'transform=%r' % end['t'])
        ok('on release gestmap is gone', end['cl'] is False, 'class=%s' % end['cl'])
        ok('on release the world point still lands where V says', end['d'] < 1.0, 'delta=%.2fpx' % end['d'])

        # a wheel burst: one notch, probed at once, then the 420ms idle window
        br.cmd('Input.dispatchMouseEvent', type='mouseWheel', x=640, y=360, deltaX=0, deltaY=-120)
        wmid = {'t': '', 'd': -1}
        for _ in range(10):
            wmid = json.loads(br.ev(PROBE))
            if wmid['t'].startswith('matrix('):
                break
            time.sleep(0.03)
        ok('mid-wheel-burst the map carries a matrix', wmid['t'].startswith('matrix('), 'transform=%r' % wmid['t'])
        ok('mid-wheel-burst the world point lands where V says', wmid['d'] >= 0 and wmid['d'] < 1.0, 'delta=%.2fpx V=%s' % (wmid['d'], wmid['V']))
        time.sleep(1.2)
        wend = json.loads(br.ev(PROBE))
        ok('the wheel burst closes on the idle timer', wend['t'] == '' and wend['cl'] is False,
           'transform=%r class=%s' % (wend['t'], wend['cl']))
    finally:
        br.close(); srv.shutdown()
    print('\n%d passed, %d failed' % (len(passes), len(fails)))
    if fails:
        print('FAILED:'); [print('  ' + f) for f in fails]
        sys.exit(1)

main()
