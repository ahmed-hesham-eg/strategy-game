#!/usr/bin/env python3
"""tile_probe.py - what the lazy-tile change actually fetches and what stays on screen.

Measures, on one tree, at 390x844:
  A  the default pick-screen camera (k 0.2): how many assets/map/lt_*.jpg the page has fetched and their bytes
  B  after a zoom to a close camera: the same counts, plus whether the low-res base is still displayed under
     the tiles and whether the tile layer is showing
  C  a fast zoom to a closer camera: a screenshot taken on the first frame after the zoom, saved to disk,
     for the eye to check nothing is missing

Usage: python3 tests/tile_probe.py --root DIR --out FILE [--shot FILE]
"""
import sys, os, time, json, base64, functools, http.server, threading, argparse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B
HERE = os.path.dirname(os.path.abspath(__file__))
ap = argparse.ArgumentParser()
ap.add_argument('--root', default=os.path.dirname(HERE))
ap.add_argument('--port', type=int, default=9631)
ap.add_argument('--w', type=int, default=390)
ap.add_argument('--h', type=int, default=844)
ap.add_argument('--out', default='/tmp/tile_probe.json')
ap.add_argument('--shot', default='')
a = ap.parse_args()

BOOT = r"""(function(){
 var e=[].slice.call(document.querySelectorAll('div')).filter(function(x){return x.children.length===0&&(x.textContent||'').trim()==='New Game'})[0];
 if(!e) return 'no New Game'; e.click();
 var v=document.getElementById('nm'); if(v) v.value='';
 var g=document.getElementById('nmgo'); if(!g) return 'no Begin'; g.click();
 return 'ok'; })()"""

# what has been fetched and what is on screen, in one round trip
M = r"""JSON.stringify((function(){
 var e=performance.getEntriesByType('resource').filter(function(r){return /assets\/map\/lt_/.test(r.name)});
 var b=0,enc=0; e.forEach(function(r){b+=(r.transferSize||0);enc+=(r.encodedBodySize||0)});
 var hi=document.getElementById('landhi'), lo=document.getElementById('landlo'), lay=document.querySelector('#landlay image');
 return {k:(typeof V!=='undefined'?+V.k.toFixed(3):null),
   tiles:e.length, tileBytes:b, tileEncoded:enc,
   hiKids:hi?hi.childNodes.length:null, hiDisplay:hi?(''+hi.style.display):null,
   loDisplay:lo?(''+lo.style.display):null,
   base:lay?(''+lay.style.display):null, baseOpacity:lay?(''+lay.style.opacity):null,
   baseHref:lay?(lay.getAttribute('href')||lay.getAttributeNS('http://www.w3.org/1999/xlink','href')||'').slice(-28):null};})())"""

ZOOM = "(function(){try{zoomAt(%d,%d,%s);return 1}catch(e){return ''+e}})()"


def boot(b, tries=60):
    last = None
    for _ in range(tries):
        last = b.ev(BOOT)
        if last == 'ok':
            return 'ok'
        time.sleep(0.2)
    return last


class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *x):
        pass


srv = http.server.ThreadingHTTPServer(('127.0.0.1', a.port), functools.partial(H, directory=a.root))
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = 'http://127.0.0.1:%d/index.html' % a.port
out = {'tree': a.root, 'size': '%dx%d' % (a.w, a.h)}
b = None
try:
    b = B(a.w, a.h, 1)
    b.go(URL, 4.5)
    time.sleep(0.8)
    out['boot'] = boot(b)
    time.sleep(1.2)
    out['A_default'] = json.loads(b.ev(M))
    print('A default view  ', json.dumps(out['A_default']), flush=True)

    cx, cy = a.w // 2, a.h // 2
    b.ev(ZOOM % (cx, cy, 3.0))
    time.sleep(1.6)
    out['B_zoomed'] = json.loads(b.ev(M))
    print('B zoomed camera ', json.dumps(out['B_zoomed']), flush=True)

    # a fast zoom: several steps in one call, then read the very next frame
    b.ev(ZOOM % (cx, cy, 0.5))
    b.ev(ZOOM % (cx - 40, cy + 30, 1.6))
    time.sleep(0.12)
    out['C_fast'] = json.loads(b.ev(M))
    shot = b.cmd('Page.captureScreenshot', format='png')
    if a.shot and shot.get('data'):
        open(a.shot, 'wb').write(base64.b64decode(shot['data']))
        out['shot'] = a.shot
    print('C first frame   ', json.dumps(out['C_fast']), flush=True)
finally:
    json.dump(out, open(a.out, 'w'), indent=1)
    try:
        b.close()
    except Exception:
        pass
    srv.shutdown()
print('rows', a.out)
