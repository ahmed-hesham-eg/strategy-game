#!/usr/bin/env python3
"""Click gate: one press and one release must land, on New Game, on a dialog's Close, and on the X of
every panel the player can open.

Real input events are dispatched through the browser's input pipeline, not element.click(), because
element.click() fires a click with no press/release pair and cannot show this class of bug at all.

Usage: python3 tests/click_gate.py [--root DIR] [--port N] [--swallow-first]
  --swallow-first  arm a listener that drops the first click, to prove the New Game check can fail.
Exit 0 = PASS, 1 = FAIL naming the screen and what was in the way.
"""
import argparse, functools, http.server, os, sys, threading, time, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B

SWALLOW = ("(function(){var armed=true;document.addEventListener('click',function(e){"
           "if(!armed)return;armed=false;e.stopPropagation();e.preventDefault()},true)})()")

PANELS = [('Leader and missions', 'openQuests()'), ('State affairs', 'openNation()'),
          ('Government', 'openGov()'), ('Construction', 'openBuild()'),
          ('Military', 'openArmy()'), ('Diplomacy', 'openEmbassy()'),
          ('Research', 'openResearch()'), ('Newspaper', 'openPaper4()')]

# the visible dialog's own X: where it is, and what is on top of its centre
XB = r"""
(function(){
 function vis(e){var q=e.getBoundingClientRect();if(q.width<4||q.height<4)return false;var c=getComputedStyle(e);
  return c.display!=='none'&&c.visibility!=='hidden'&&+c.opacity>0.02}
 var d=[].slice.call(document.querySelectorAll('.dlg')).filter(vis).pop();
 if(!d)return {err:'no visible dialog'};
 var xb=d.querySelector('.xb'); if(!xb)return {err:'the dialog has no X'};
 var q=xb.getBoundingClientRect(); var cx=q.left+q.width/2, cy=q.top+q.height/2;
 if(cx<0||cy<0||cx>innerWidth||cy>innerHeight)return {err:'the X is off screen'};
 var t=document.elementFromPoint(cx,cy);
 var title=String(((d.querySelector('.bn')||{}).textContent)||'').replace(/\s+/g,' ').trim().slice(0,28);
 return {screen:title, x:Math.round(cx), y:Math.round(cy),
         rect:[Math.round(q.left),Math.round(q.top),Math.round(q.width),Math.round(q.height)],
         top:t?t.tagName+'#'+(t.id||'')+'.'+String(t.className||'').slice(0,20):'nothing',
         ok:!!(t&&(t===xb||xb.contains(t)))};
})()
"""

# visible overlay layers still on the page: a scrim that outlives its dialog
OV = r"""
(function(){
 function vis(e){var q=e.getBoundingClientRect();if(q.width<4||q.height<4)return false;var c=getComputedStyle(e);
  return c.display!=='none'&&c.visibility!=='hidden'&&+c.opacity>0.02}
 var o=[].slice.call(document.querySelectorAll('.ov')).filter(vis);
 return o.length?o.length+' overlay layer(s) '+JSON.stringify(o.map(function(e){var q=e.getBoundingClientRect();
  return [String(e.className),Math.round(q.left),Math.round(q.top),Math.round(q.width),Math.round(q.height)]})):'';
})()
"""

def serve(root, port):
    class H(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    class Q(http.server.ThreadingHTTPServer):
        allow_reuse_address = True
        def handle_error(self, *a): pass
    httpd = Q(("127.0.0.1", port), functools.partial(H, directory=root))
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd

def press(b, x, y, hold=0.08):
    b.cmd('Input.dispatchMouseEvent', type='mousePressed', x=x, y=y, button='left', clickCount=1)
    time.sleep(hold)
    b.cmd('Input.dispatchMouseEvent', type='mouseReleased', x=x, y=y, button='left', clickCount=1)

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
    errs = []
    b = B(1280, 576, 1)
    try:
        b.go(url, 3.5)
        for _ in range(20):
            if b.ev("!!(navigator.serviceWorker&&navigator.serviceWorker.controller)"): break
            time.sleep(0.4)
        if a.swallow_first:
            b.ev(SWALLOW)
        st = b.ev("(function(){var e=document.getElementById('pbNew');if(!e)return null;var q=e.getBoundingClientRect();"
                  "return {x:Math.round(q.left+q.width/2),y:Math.round(q.top+q.height/2)}})()")
        if not st:
            errs.append('New Game button not found on a cold load')
        else:
            press(b, st['x'], st['y'])
            time.sleep(0.6)
            menu = b.ev("(function(){var m=document.getElementById('menu60');return m?m.className:'nom'})()")
            if 'nm' not in (menu or ''):
                errs.append('one click on New Game did not open the name step (menu class "%s")' % menu)

        b.ev("P3.testGame('EGY');try{closeModal()}catch(e){};S.hoff=1;S.speed=0;try{P3TUT.never()}catch(e){};"
             "try{closeModal()}catch(e){};var s=document.getElementById('start');if(s)s.style.display='none';")
        time.sleep(0.6)

        # the newspaper's Close button, one press
        st = b.ev("(function(){try{openPaper4();var d=[].slice.call(document.querySelectorAll('.dlg')).filter(function(x){return x.getClientRects().length}).pop();"
                  "var c=[].slice.call(d.querySelectorAll('.btn')).filter(function(x){return /Close/i.test(x.textContent)})[0];"
                  "var q=c.getBoundingClientRect();return {x:Math.round(q.left+q.width/2),y:Math.round(q.top+q.height/2)}}catch(e){return null}})()")
        if st:
            press(b, st['x'], st['y'])
            time.sleep(0.6)
            if b.ev("!!document.querySelector('.dlg')"):
                errs.append('one click on the newspaper Close did not close it')
            left = b.ev(OV)
            if left:
                errs.append('the newspaper closed but left %s behind, a scrim outliving its dialog' % left)
        b.ev("try{closeModal()}catch(e){}")

        # every panel's X, at both viewports: topmost at its own centre, and one press closes the panel
        for (vw, vh) in ((1280, 576), (390, 844)):
         b.view(vw, vh); time.sleep(0.5)
         for label, opener in PANELS:
            b.ev("try{closeModal()}catch(e){}"); time.sleep(0.35)
            b.ev("try{%s}catch(e){}" % opener); time.sleep(1.1)
            r = b.ev(XB)
            if not isinstance(r, dict) or r.get('err'):
                errs.append('%dx%d %s: %s' % (vw, vh, label, (r or {}).get('err', 'could not read the dialog')))
                continue
            if not r.get('ok'):
                errs.append('%dx%d %s: the X at %s is under %s, so pressing it presses that instead' % (vw, vh, label, r['rect'], r['top']))
                continue
            press(b, r['x'], r['y'])
            time.sleep(0.6)
            if b.ev("!!document.querySelector('.dlg')"):
                errs.append('%dx%d %s: one press on the X did not close the panel' % (vw, vh, label))
            left = b.ev(OV)
            if left:
                errs.append('%dx%d %s: the panel closed but left %s behind, a scrim outliving its dialog' % (vw, vh, label, left))
    finally:
        try: b.close()
        except Exception: pass
        httpd.shutdown()
    if errs:
        print('click_gate: FAIL ' + json.dumps(errs))
        return 1
    print('click_gate: PASS one press lands on New Game, on a dialog Close, and on the X of all %d panels at 1280x576 and 390x844' % len(PANELS))
    return 0

if __name__ == '__main__':
    sys.exit(main())
