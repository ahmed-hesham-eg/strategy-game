#!/usr/bin/env python3
"""Click gate: one press and one release must land, on New Game at cold load and on a dialog's Close.

Real input events are dispatched through the browser's input pipeline, not element.click(), because
element.click() fires a click with no press/release pair and cannot show this class of bug at all.

Usage: python3 tests/click_gate.py [--root DIR] [--port N] [--swallow-first]
  --swallow-first  serve a page that deliberately drops the first click, to prove the gate can fail.
Exit 0 = PASS, 1 = FAIL naming the step that needed more than one event.
"""
import argparse, functools, http.server, os, sys, threading, time, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B

SWALLOW = ("(function(){var armed=true;document.addEventListener('click',function(e){"
           "if(!armed)return;armed=false;e.stopPropagation();e.preventDefault()},true)})()")

def serve(root, port):
    class H(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    class Q(http.server.ThreadingHTTPServer):
        allow_reuse_address = True
        def handle_error(self, *a): pass
    httpd = Q(("127.0.0.1", port), functools.partial(H, directory=root))
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd

def press(b, x, y, kind, hold):
    if kind == 'touch':
        b.cmd('Input.dispatchTouchEvent', type='touchStart', touchPoints=[{'x': x, 'y': y, 'id': 1}])
        time.sleep(hold)
        b.cmd('Input.dispatchTouchEvent', type='touchEnd', touchPoints=[])
    else:
        b.cmd('Input.dispatchMouseEvent', type='mousePressed', x=x, y=y, button='left', clickCount=1)
        time.sleep(hold)
        b.cmd('Input.dispatchMouseEvent', type='mouseReleased', x=x, y=y, button='left', clickCount=1)

def centre(b, js):
    return b.ev(js)

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--root', default=os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    ap.add_argument('--port', type=int, default=8796)
    ap.add_argument('--swallow-first', action='store_true')
    a = ap.parse_args()
    root = os.path.abspath(a.root)
    httpd = serve(root, a.port)
    url = 'http://127.0.0.1:%d/index.html' % a.port
    os.environ['PORT'] = str(a.port + 1000)
    b = B(1280, 576, 1)
    errs = []
    try:
        # --- New Game, cold load, one click ---
        b.go(url, 3.5)
        for _ in range(20):
            if b.ev("!!(navigator.serviceWorker&&navigator.serviceWorker.controller)"): break
            time.sleep(0.4)
        if a.swallow_first:
            b.ev(SWALLOW)
        st = centre(b, "(function(){var e=document.getElementById('pbNew');if(!e)return null;var q=e.getBoundingClientRect();"
                       "return {x:Math.round(q.left+q.width/2),y:Math.round(q.top+q.height/2)}})()")
        if not st:
            errs.append('New Game button not found on a cold load')
        else:
            press(b, st['x'], st['y'], 'mouse', 0.08)
            time.sleep(0.6)
            menu = b.ev("(function(){var m=document.getElementById('menu60');return m?m.className:'nom'})()")
            if 'nm' not in (menu or ''):
                errs.append('one click on New Game did not open the name step (menu class "%s")' % menu)

        # --- a dialog's Close, one click ---
        b.ev("P3.testGame('EGY');try{closeModal()}catch(e){};S.hoff=1;S.speed=0;try{P3TUT.never()}catch(e){};"
             "try{closeModal()}catch(e){};var s=document.getElementById('start');if(s)s.style.display='none';")
        time.sleep(0.6)
        st = centre(b, "(function(){try{openPaper4();var d=document.querySelector('.dlg');if(!d)return null;"
                       "var c=[].slice.call(d.querySelectorAll('.btn')).filter(function(x){return /Close/i.test(x.textContent)})[0];"
                       "if(!c)return null;var q=c.getBoundingClientRect();return {x:Math.round(q.left+q.width/2),y:Math.round(q.top+q.height/2)}}catch(e){return null}})()")
        if not st:
            errs.append('the newspaper dialog or its Close button was not found')
        else:
            press(b, st['x'], st['y'], 'mouse', 0.08)
            time.sleep(0.6)
            if b.ev("!!document.querySelector('.dlg')"):
                errs.append('one click on the dialog Close did not close it')
    finally:
        try: b.close()
        except Exception: pass
        httpd.shutdown()
    if errs:
        print('click_gate: FAIL ' + json.dumps(errs))
        return 1
    print('click_gate: PASS one press and release lands on New Game and on a dialog Close')
    return 0

if __name__ == '__main__':
    sys.exit(main())
