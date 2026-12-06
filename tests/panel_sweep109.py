#!/usr/bin/env python3
"""panel_sweep109.py - geometry of every dialog in the clip-gate sweep, for a before/after diff.

Prints one JSON object: {screen: {dlg:[l,t,r,b], xb:[l,t,r,b]|null, cls:str, vw:int}}.
Two trees are compared by running this on each and diffing the JSON, which is how
"no other panel moved" is proved rather than asserted.

Usage: python3 tests/panel_sweep109.py [--width 390] [--height 844] [--game index.html] [--out FILE]
"""
import argparse, functools, http.server, json, os, sys, threading, time
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from cdp import B

src = open(os.path.join(HERE, 'clip_gate.py')).read()
ns = {}
exec(src[src.index('SCREENS = ['):src.index('# containers that are meant')], ns)
SCREENS = ns['SCREENS']

JS = r"""(function(){
 var ds=[].slice.call(document.querySelectorAll('.dlg')).filter(function(x){return x.getBoundingClientRect().width>4});
 if(!ds.length)return {none:1};
 var d=ds[ds.length-1], dr=d.getBoundingClientRect(), xb=d.querySelector('.xb'), xr=xb?xb.getBoundingClientRect():null;
 var R=function(r){return [Math.round(r.left),Math.round(r.top),Math.round(r.right),Math.round(r.bottom)]};
 return {cls:d.className, dlg:R(dr), xb:xr?R(xr):null, vw:window.innerWidth}})()"""


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--game', default=os.path.join(os.path.dirname(HERE), 'index.html'))
    ap.add_argument('--width', type=int, default=390)
    ap.add_argument('--height', type=int, default=844)
    ap.add_argument('--out')
    a = ap.parse_args()
    root = os.path.dirname(os.path.abspath(a.game))
    class H(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *x): pass
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 8979), functools.partial(H, directory=root))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    os.environ['PORT'] = '9989'
    b = B(a.width, a.height, 1)
    out = {}
    try:
        b.go('http://127.0.0.1:8979/index.html', 3.5)
        for _ in range(25):
            if b.ev("!!(navigator.serviceWorker&&navigator.serviceWorker.controller)"): break
            time.sleep(0.3)
        b.ev("P3.testGame('EGY');try{closeModal()}catch(e){};S.hoff=1;S.speed=0;"
             "var s=document.getElementById('start');if(s)s.style.display='none';")
        time.sleep(0.6)
        for lab, op in SCREENS:
            b.ev("try{closeModal()}catch(e){};try{closeMain()}catch(e){};1"); time.sleep(0.2)
            b.ev("(function(){try{%s}catch(e){return 'ERR '+e.message}})()" % op); time.sleep(0.75)
            out[lab] = b.ev(JS)
    finally:
        b.close(); srv.shutdown()
    txt = json.dumps(out, indent=1, sort_keys=True)
    if a.out:
        open(a.out, 'w').write(txt)
    print(txt)
    return 0


if __name__ == '__main__':
    sys.exit(main())
