#!/usr/bin/env python3
"""map_flags_gate.py - the flag and pin layer obeys the country-name camera gate. pk141.

The chip gate raised the same question for the flags and the measurement said it was a separate gap: at
1600x720 the served build drew 132 visible flag icons at the world camera k 0.13 and 67 at ref36's camera
k 0.659, where the reference frame carries not one. ref04 at k 1.146 carries flags, pins and names
together. So the mark layer takes ctryGate, the gate that already exists, rather than a second threshold.

Every assertion counts elements the player can see in the map viewport, and the liveness check runs first
so an absence is never read off a page that failed to boot (DECISIONS 67).

Usage: python3 tests/map_flags_gate.py [--tag T] [--shots]
"""
import sys, os, time, json, functools, http.server, threading, argparse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B
ap = argparse.ArgumentParser()
ap.add_argument('--root', default=os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ap.add_argument('--port', type=int, default=9581)
ap.add_argument('--tag', default='1600')
ap.add_argument('--shots', action='store_true')
a = ap.parse_args()
os.environ['PORT'] = str(a.port)
class _Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *x): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', a.port + 700), functools.partial(_Q, directory=a.root))
threading.Thread(target=srv.serve_forever, daemon=True).start()
fails = []
def ck(name, cond, detail=''):
    if not cond: fails.append(name + (' :: ' + str(detail) if detail else ''))
    print(('PASS ' if cond else 'FAIL ') + name + ((' :: ' + str(detail)) if detail else ''), flush=True)

MEASURE = r"""(function(){var mr=document.getElementById('map').getBoundingClientRect();
 var CN={};for(var i in CD)CN[(CD[i].name||'').toUpperCase()]=1;
 function vis(e){var r=e.getBoundingClientRect();return r.width>0.5&&r.height>0.5&&r.right>mr.left&&r.left<mr.right&&r.bottom>mr.top&&r.top<mr.bottom}
 var fl=[].slice.call(document.querySelectorAll('#ov g[data-i]>svg')).filter(vis);
 var pins=[].slice.call(document.querySelectorAll('#ov g[data-i]>path')).filter(vis);
 var nm=[].slice.call(document.querySelectorAll('#map text')).map(function(e){return e.textContent.trim()}).filter(function(t){return CN[t.toUpperCase()]});
 var cps=document.querySelectorAll('#map .cp[data-i]');
 var my=document.querySelectorAll('#map .cp[data-i="'+(MY||'')+'"]');
 return JSON.stringify({k:Math.round(V.k*1000)/1000,gate:Math.round(ctryGate()*1000)/1000,flags:fl.length,pins:pins.length,names:nm.length,cps:cps.length,myPoly:my.length})})()"""

def cam(mult):
    b.ev("(function(){centerOn('EGY',Math.min(MW/7200,MH/3400)*%s);paintMap();return 1})()" % mult)
    time.sleep(0.35)
    return json.loads(b.ev(MEASURE))

b = B(1600, 720, 1)
try:
    b.go('http://127.0.0.1:%d/index.html' % (a.port + 700), 5.0); time.sleep(2.0)
    boot = b.ev("""(function(){try{S.name='T';S.pick=false;beginGame('USA');closeModal();S.hoff=1;S.speed=0;
      var s=document.getElementById('start');if(s)s.style.display='none';try{P3TUT.skip()}catch(e){}
      return JSON.stringify({ok:1,gate:Math.round(ctryGate()*1000)/1000,kfit:Math.round(Math.min(MW/7200,MH/3400)*1000)/1000})}catch(e){return JSON.stringify({err:''+e})}})()""")
    ck('boot', '"ok":1' in str(boot), boot)
    d0 = b.ev("S.day"); b.ev("(function(){tickDay();return 1})()"); time.sleep(0.2)
    ck('page plays a turn', b.ev("S.day") != d0)

    w = cam('0.65')
    ck('1600x720 world: no flag icon', w['flags'] == 0 and w['k'] < w['gate'], w)
    ck('1600x720 world: no pin either', w['pins'] == 0, w['pins'])
    ck('1600x720 world: every country keeps its click target', w['cps'] > 200, w['cps'])
    ck("1600x720 world: the player's own country is still selectable", w['myPoly'] == 1, w['myPoly'])
    if a.shots: b.shot('flagsgate-%s-world' % a.tag)

    r36 = cam('3.28')
    ck('1600x720 ref36 camera (3.28x kfit): no flag, no name', r36['flags'] == 0 and r36['names'] == 0, r36)
    r04 = cam('5.7')
    ck('1600x720 ref04 camera (5.7x kfit): flags and names together', r04['flags'] > 0 and r04['names'] > 0, r04)

    b.view(1280, 720, 1); time.sleep(0.7)
    w2 = cam('0.65'); r36b = cam('3.28'); r04b = cam('5.7')
    ck('1280x720 world: no flag icon', w2['flags'] == 0, w2)
    ck('1280x720 ref36 camera: no flag icon', r36b['flags'] == 0, r36b)
    ck('1280x720 ref04 camera: flags and names together', r04b['flags'] > 0 and r04b['names'] > 0, r04b)

    print('\n10 checks, %d failed' % len(fails), flush=True)
    for f in fails: print('FAILED: ' + f)
finally:
    b.close(); srv.shutdown()
