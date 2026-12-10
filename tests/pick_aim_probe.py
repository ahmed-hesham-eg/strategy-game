#!/usr/bin/env python3
"""pick_aim_probe.py - does a tap on the pick screen select the country that is drawn under the finger?

The report: on 20261211200000 the pick screen selects a different country from the one aimed at, the error
up and to the left of the tap, growing with latitude, near zero at the equator.

Three answers are recorded per point, so the fault can be placed rather than described:
  dom   the country the browser's own hit test finds at the point (document.elementsFromPoint) - what the
        app's pick handler uses to resolve the tap
  drawn the country whose rendered bounding box contains the point, smallest box wins - where the map is
        actually painted, read from the browser's layout of the rendered paths
  sel   the country the app actually selected after a real CDP touch at the point

Usage: python3 tests/pick_aim_probe.py [--root DIR] [--w 1280 --h 720] [--n 24] [--out FILE]
"""
import sys, os, time, json, functools, http.server, threading, argparse, base64
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B
HERE = os.path.dirname(os.path.abspath(__file__))
ap = argparse.ArgumentParser()
ap.add_argument('--root', default=os.path.dirname(HERE))
ap.add_argument('--port', type=int, default=9651)
ap.add_argument('--w', type=int, default=1280)
ap.add_argument('--h', type=int, default=720)
ap.add_argument('--n', type=int, default=24)
ap.add_argument('--out', default='/tmp/pick_aim.json')
ap.add_argument('--shot', default='')
ap.add_argument('--url', default='')
a = ap.parse_args()

BOOT = r"""(function(){
 var e=[].slice.call(document.querySelectorAll('div')).filter(function(x){return x.children.length===0&&(x.textContent||'').trim()==='New Game'})[0];
 if(!e) return 'no New Game'; e.click();
 var v=document.getElementById('nm'); if(v) v.value='';
 var g=document.getElementById('nmgo'); if(!g) return 'no Begin'; g.click();
 return 'ok'; })()"""

RESET = "(function(){try{enterPick()}catch(e){return 'enterPick: '+e};try{P3TUT.skip()}catch(e){};return 'ok'})()"

# the drawn map: every country path with its rendered box, plus the camera
MAPINFO = r"""JSON.stringify((function(){
 var ps=[].slice.call(document.querySelectorAll('#world path.cp[data-i]'));
 return {k:+V.k.toFixed(4), vx:+V.x.toFixed(2), vy:+V.y.toFixed(2),
   svg:(function(){var s=document.querySelector('#world');var r=s.getBoundingClientRect();return [r.left,r.top,r.width,r.height]})(),
   paths:ps.map(function(p){var r=p.getBoundingClientRect();
     return {i:p.getAttribute('data-i'), x:r.left, y:r.top, w:r.width, h:r.height};})};})())"""

PROBE = r"""JSON.stringify((function(x,y){
 var st=(document.elementsFromPoint(x,y)||[]);
 var el=st.map(function(e){return e.closest&&e.closest('[data-i]')}).find(function(e){return e});
 var ps=[].slice.call(document.querySelectorAll('#world path.cp[data-i]')), best=null;
 for(var i=0;i<ps.length;i++){var r=ps[i].getBoundingClientRect();
  if(x<r.left||x>r.right||y<r.top||y>r.bottom) continue;
  var ar=r.width*r.height; if(!best||ar<best.ar) best={i:ps[i].getAttribute('data-i'),ar:ar};}
 return {dom:el?el.getAttribute('data-i'):null, drawn:best?best.i:null};})("""

SETTLE = "JSON.stringify({k:+V.k.toFixed(4),x:Math.round(V.x),y:Math.round(V.y)})"
STATE = "JSON.stringify({sel:(typeof S!=='undefined'&&S)?S.sel:null,pick:!!(typeof S!=='undefined'&&S&&S.pick)})"
PANEL = r"""JSON.stringify((function(){var b=document.querySelector('#pickbar');if(!b)return {name:null};
 var n=b.querySelector('.pkname');return {name:n?(''+n.textContent).trim().slice(0,40):null};})())"""


def settle(b, tries=60):
    last = None
    for _ in range(tries):
        st = json.loads(b.ev(SETTLE))
        if last and st == last:
            return st
        last = st
        time.sleep(0.08)
    return last


def boot(b, tries=60):
    last = None
    for _ in range(tries):
        last = b.ev(BOOT)
        if last == 'ok':
            return 'ok'
        time.sleep(0.2)
    return last


def tap(b, x, y, hold=0.05):
    b.cmd('Input.dispatchTouchEvent', type='touchStart', touchPoints=[{'x': x, 'y': y}])
    time.sleep(hold)
    b.cmd('Input.dispatchTouchEvent', type='touchEnd', touchPoints=[])


class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *x):
        pass


srv = None
if not a.url:
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', a.port), functools.partial(H, directory=a.root))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    URL = 'http://127.0.0.1:%d/index.html' % a.port
else:
    URL = a.url

rows, fails = [], []
out = {'url': URL, 'size': '%dx%d' % (a.w, a.h)}
b = None
try:
    b = B(a.w, a.h, 1)
    b.go(URL, 5.0)
    time.sleep(1.0)
    out['boot'] = boot(b)
    time.sleep(0.6)
    b.ev(RESET)
    time.sleep(0.4)
    info = json.loads(b.ev(MAPINFO))
    out['map'] = {k: info[k] for k in ('k', 'vx', 'vy', 'svg')}
    paths = info['paths']
    # a grid over the drawn map, kept to points that land on some country's rendered box
    x0, y0, w, h = 0, 0, a.w, a.h   # sample the window: the drawn SVG is far larger than the viewport
    cand = []
    for j in range(8):
        for i in range(6):
            x = int(x0 + w * (0.08 + 0.84 * i / 5.0))
            y = int(y0 + h * (0.06 + 0.88 * j / 7.0))
            cand.append((x, y))
    # keep a spread of latitudes: sort by y and take every other until n
    cand.sort(key=lambda p: p[1])
    step = max(1, len(cand) // a.n)
    pts = cand[::step][:a.n]
    if a.shot:
        s = b.cmd('Page.captureScreenshot', format='png')
        open(a.shot, 'wb').write(base64.b64decode(s['data']))
    for (x, y) in pts:
        b.ev(RESET)
        settle(b)
        pr = json.loads(b.ev(PROBE + '%d,%d))' % (x, y)))
        tap(b, x, y)
        time.sleep(0.45)
        st = json.loads(b.ev(STATE))
        post = json.loads(b.ev(PROBE + '%d,%d))' % (x, y)))
        pn = json.loads(b.ev(PANEL))
        row = {'x': x, 'y': y, 'dom': pr.get('dom'), 'drawn': pr.get('drawn'),
               'sel': st.get('sel'), 'panel': pn.get('name'), 'post': post}
        row['ok'] = (row['sel'] is not None and row['sel'] == row['dom'])
        rows.append(row)
        if not row['ok']:
            fails.append(row)
        print('%-4d %-4d dom %-4s post %-4s drawn %-4s sel %-4s panel %-16s %s'
              % (x, y, row['dom'], (post or {}).get('dom'), row['drawn'], row['sel'], row['panel'], '' if row['ok'] else 'MISMATCH'), flush=True)
    out['rows'] = rows
finally:
    json.dump(out, open(a.out, 'w'), indent=1)
    try:
        b.close()
    except Exception:
        pass
    if srv:
        srv.shutdown()
print('size %s  points %d  mismatches %d' % (out['size'], len(rows), len(fails)))
print('rows', a.out)
