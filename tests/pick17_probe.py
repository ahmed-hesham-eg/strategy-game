#!/usr/bin/env python3
"""pick17_probe.py - what is actually on top at each asserted tap point (diagnosis for the G15 fix)."""
import sys, os, json, functools, http.server, threading, time, argparse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B
HERE = os.path.dirname(os.path.abspath(__file__))
ap = argparse.ArgumentParser(); ap.add_argument('--w', type=int, default=390); ap.add_argument('--h', type=int, default=844)
ap.add_argument('--port', type=int, default=9581); ap.add_argument('--root', default=os.path.dirname(HERE)); a = ap.parse_args()
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *x): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', a.port), functools.partial(H, directory=a.root))
threading.Thread(target=srv.serve_forever, daemon=True).start()
os.environ.setdefault('PORT', '9997')
PTS = json.load(open(os.path.join(HERE, 'pick17_points.json')))
SIZE = '%dx%d' % (a.w, a.h)
GROUP = [s for s in PTS if s['size'] == SIZE][0]
BOOT = r"""(function(){
 var e=[].slice.call(document.querySelectorAll('div')).filter(function(x){return x.children.length===0&&(x.textContent||'').trim()==='New Game'})[0];
 if(!e) return 'no New Game'; e.click();
 var v=document.getElementById('nm'); if(v) v.value='';
 var g=document.getElementById('nmgo'); if(!g) return 'no Begin'; g.click(); return 'ok'; })()"""
STACK = """(function(x,y){var es=document.elementsFromPoint(x,y)||[];return JSON.stringify(es.slice(0,8).map(function(e){
 var t=e.tagName.toLowerCase(); var c=(e.getAttribute&&e.getAttribute('class'))||''; var i=(e.dataset&&e.dataset.i)||'';
 return t+(c?'.'+c.replace(/ /g,'.'):'')+(i?'[i='+i+']':'');}))})"""
b = B(a.w, a.h, 1)
try:
    b.go('http://127.0.0.1:%d/index.html' % a.port, 4.2); time.sleep(1.0)
    print('boot', b.ev(BOOT)); time.sleep(1.8)
    for i, t in enumerate(GROUP['trials'], 1):
        print('#%d (%d,%d) integrator selected %s' % (i, t['x'], t['y'], t['selected']))
        print('   stack:', b.ev('%s(%d,%d)' % (STACK, t['x'], t['y'])))
finally:
    try: b.cmd('Browser.close')
    except Exception: pass
