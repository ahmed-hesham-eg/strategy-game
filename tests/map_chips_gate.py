#!/usr/bin/env python3
"""map_chips_gate.py - the pulse chip obeys the country-name gate. pk141.

The defect (measured on build 20261209100000, DECISIONS <n>): at the widest camera the map draws no
country name at all - ref36, the widest camera in the reference set, carries none either - while up to
8 event chips spelled "<Kind>: <Country>" over the flags, displaced up to 193px from the country they
named, with no leader line. Chip boxes intersected each other in 0 of 22 measured frames; the defect
was distance from the country, not overlap.

The fix: the chip's words take ctryGate, the same camera the country names come on at, instead of a
width of their own. The mark (ring, dot, colour) is untouched at every width and every camera, and the
words stay in the ticker, which carried the sentence that raised the pulse.

Every assertion reads the text the player sees, captured at the fillText call that paints it, not a
preview span or a stored variable (DECISIONS 67).

Usage: python3 tests/map_chips_gate.py [--tag T] [--shots]
"""
import sys, os, time, json, functools, http.server, threading, argparse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B
ap = argparse.ArgumentParser()
ap.add_argument('--root', default=os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ap.add_argument('--port', type=int, default=9571)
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

# paint recorder: the two calls that put a chip and a ring on the player's screen
PATCH = r"""(function(){
  if(window.__FTP)return 1; window.__FTP=1;
  var ft=CanvasRenderingContext2D.prototype.fillText, ar=CanvasRenderingContext2D.prototype.arc;
  window.__FT=[]; window.__AR=[];
  CanvasRenderingContext2D.prototype.fillText=function(t,x,y){try{window.__FT.push([String(t),Math.round(x),Math.round(y)])}catch(e){} return ft.apply(this,arguments)};
  CanvasRenderingContext2D.prototype.arc=function(x,y,r,a0,a1){try{if(r>=6&&r<=32)window.__AR.push(r)}catch(e){} return ar.apply(this,arguments)};
  return 1})()"""

# one draw at a camera, then report what was painted
MEASURE = r"""(function(){var kfit=Math.min(MW/7200,MH/3400),gate=(typeof ctryGate==='function')?ctryGate():0;
  centerOn('EGY',kfit*%s); window.__FT=[]; window.__AR=[]; paintMap();
  var CN={}; for(var i in CD) CN[(CD[i].name||'').toUpperCase()]=1;
  var nm=[].slice.call(document.querySelectorAll('#map text')).map(function(e){return e.textContent.trim()}).filter(function(t){return CN[t.toUpperCase()]});
  var labs={}; (window.__FT||[]).forEach(function(c){if(/^(War|Sanction|Disaster|Diplomacy|Trade|Unrest|News): /.test(c[0]))labs[c[0]]=1});
  return JSON.stringify({k:Math.round(V.k*1000)/1000,kfit:Math.round(kfit*1000)/1000,gate:Math.round(gate*1000)/1000,
    pulses:(window.map3?map3().pulses:-1),chips:Object.keys(labs).length,labels:Object.keys(labs),names:nm.length,
    rings:(window.__AR||[]).length,err:window.ERR3||null})})()"""

FIRE = r"""(function(){['Portugal','Turkey','Spain','France','Greece','Italy','Egypt','Saudi Arabia']
  .forEach(function(n,i){mapPulse3((i%2?'News: ':'Trade: ')+n)});return (window.map3?map3().pulses:-1)})()"""

b = B(1600, 720, 1)
try:
    b.go('http://127.0.0.1:%d/index.html' % (a.port + 700), 5.0); time.sleep(2.0)
    boot = b.ev("""(function(){try{S.name='T';S.pick=false;beginGame('USA');closeModal();S.hoff=1;S.speed=0;
      var s=document.getElementById('start');if(s)s.style.display='none';try{P3TUT.skip()}catch(e){}
      return JSON.stringify({ok:1,ctry:(typeof ctryGate==='function')?ctryGate():null,
        kfit:Math.round(Math.min(MW/7200,MH/3400)*1000)/1000})}catch(e){return JSON.stringify({err:''+e})}})()""")
    ck('boot', '"ok":1' in str(boot), boot)
    print('BOOT', boot, flush=True)

    # liveness: the page plays a turn (DECISIONS 67 - a gate built on absence must prove the page runs)
    d0 = b.ev("S.day")
    b.ev("(function(){tickDay();return 1})()")
    time.sleep(0.2)
    d1 = b.ev("S.day")
    ck('page plays a turn', d1 != d0, '%s -> %s' % (d0, d1))
    b.ev(PATCH)

    # widest camera the app allows, 1600x720: this is the reported frame
    n = b.ev(FIRE); time.sleep(0.35)
    wid = json.loads(b.ev(MEASURE % '0.65'))
    ck('8 pulses are live at the widest camera', wid['pulses'] == 8, wid)
    ck('widest camera: no chip text painted', wid['chips'] == 0, wid['labels'])
    ck('widest camera: the mark still draws (rings)', wid['rings'] > 0, wid['rings'])
    ck('widest camera: no country name on the map (ref36 carries none)', wid['names'] == 0, wid['names'])
    if a.shots: b.shot('chipsgate-%s-world' % a.tag)

    # the gate opens exactly where the country names open
    lo = json.loads(b.ev(MEASURE % '3.5')); time.sleep(0.15)
    b.ev(FIRE); time.sleep(0.3)
    lo2 = json.loads(b.ev(MEASURE % '3.5'))
    # at the ref04 camera the camera is on Egypt, so only the pulses near it are on screen: fire four
    b.ev("(function(){['Egypt','Saudi Arabia','Turkey','Greece'].forEach(function(n,i){mapPulse3((i%2?'News: ':'Trade: ')+n)});return 1})()")
    time.sleep(0.3)
    hi = json.loads(b.ev(MEASURE % '5.7'))
    ck('below ctryGate (3.5x kfit): no chip', lo2['chips'] == 0 and lo2['k'] < lo2['gate'], lo2)
    ck('below ctryGate: no name either', lo2['names'] == 0, lo2['names'])
    ck('above ctryGate (5.7x kfit): every on-screen pulse paints its chip', hi['chips'] == 4, hi['labels'])
    ck('above ctryGate: names are on, so the chip is in company', hi['names'] > 0, hi['names'])
    if a.shots: b.shot('chipsgate-%s-ref04cam' % a.tag)

    # the gate is the camera, not one lucky step either side of it
    b.ev(FIRE); time.sleep(0.3)
    sweep = []
    for mult in ('0.65', '1.0', '1.8', '3.0', '3.4', '3.9', '5.7', '9.0'):
        m = json.loads(b.ev(MEASURE % mult)); time.sleep(0.12)
        sweep.append((m['k'], m['gate'], m['chips']))
    bad = [s for s in sweep if (s[2] > 0) != (s[0] >= s[1])]
    ck('chip text painted iff k >= ctryGate()', not bad, sweep)

    # other sizes
    b.view(1280, 720, 1); time.sleep(0.6)
    b.ev(FIRE); time.sleep(0.35)
    m1280 = json.loads(b.ev(MEASURE % '0.65'))
    ck('1280x720 widest camera: no chip text', m1280['chips'] == 0 and m1280['rings'] > 0, m1280)

    b.view(390, 844, 3); time.sleep(0.6)
    b.ev(FIRE); time.sleep(0.35)
    m390 = json.loads(b.ev(MEASURE % '5.7'))
    ck('390x844 zoomed in: still no chip text (width rule kept)', m390['chips'] == 0 and m390['rings'] > 0, m390)

    print('\n%d checks, %d failed' % (12, len(fails)), flush=True)
    for f in fails: print('FAILED: ' + f)
finally:
    b.close()
    srv.shutdown()
