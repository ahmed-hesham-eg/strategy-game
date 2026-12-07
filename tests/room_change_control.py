#!/usr/bin/env python3
"""The army room's Change control: dead at game start, and honest about why.

At the start of a game the capital is the only gathering point, so chDep() had nothing to do but
toast an excuse behind a live, teal, pressable button. depBar50 already had the right form for this
(aria-disabled + grayscale + the reason); the room kept its own markup and never got it. This gate
presses the room's Change control for real and asserts it is inert, then gives the game a second
deployment point and asserts the same control is live again - so the fix disables the excuse and
does not disable the feature.

Usage: python3 tests/room_change_control.py [--root DIR] [--port N]
Exit 0 = PASS, 1 = FAIL.
"""
import argparse, functools, http.server, json, os, sys, threading, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B

FAILS = []
def check(name, ok, detail=None):
    print(('  ok   ' if ok else '  FAIL ') + name + ('' if ok else '  <- %r' % (detail,)))
    if not ok:
        FAILS.append(name)

class H(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store, must-revalidate')
        self.send_header('Pragma', 'no-cache')
        http.server.SimpleHTTPRequestHandler.end_headers(self)
    def log_message(self, *a):
        pass

QUERY = """(function(){
  var d=document.querySelector('.dlg.wroom .dep');
  if(!d) return JSON.stringify({room:false});
  var c=[].slice.call(d.querySelectorAll('.btn')).filter(function(x){return /Change/.test(x.textContent)})[0];
  if(!c) return JSON.stringify({room:true,found:false});
  var r=c.getBoundingClientRect();
  return JSON.stringify({room:true,found:true,dis:c.getAttribute('aria-disabled'),cls:c.className,
    title:c.getAttribute('title')||'',onclick:(c.getAttribute('onclick')||''),dep:S.dep,
    bar:(d.innerText||'').replace(/\\s+/g,' ').trim(),
    x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2)})})()"""

def press(b, x, y):
    for t in ('mousePressed', 'mouseReleased'):
        b.cmd('Input.dispatchMouseEvent', type=t, x=x, y=y, button='left', clickCount=1)

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--root', default=os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    # NOT os.environ['PORT']: tests/cdp.py reads PORT for chrome's DevTools port, and two listeners
    # on one number is how this gate first failed - the page server won the bind and chrome lost it.
    ap.add_argument('--port', type=int, default=int(os.environ.get('GATEPORT', '9481')))
    a = ap.parse_args()
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', a.port),
          functools.partial(H, directory=os.path.abspath(a.root)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    b = B(1280, 576)
    try:
        b.go('http://127.0.0.1:%d/index.html' % a.port, 4.0)
        ok = b.ev("(function(){for(var i=0;i<60;i++){if(typeof S!=='undefined'&&S&&S.day!==undefined)return true;}return false})()")
        check('the game boots', bool(ok))
        b.ev("openWar18()"); time.sleep(.6)
        q = json.loads(b.ev(QUERY) or '{}')
        check('the room opens', q.get('room') is True, q)
        check('the room has a Change control', q.get('found') is True, q)
        check('at game start the Change control is aria-disabled',
              q.get('dis') == 'true', q.get('dis'))
        check('at game start it wears the disabled pill, not a live teal button',
              'depdis' in (q.get('cls') or '') and 'chDep' not in (q.get('onclick') or ''),
              {'cls': q.get('cls'), 'onclick': q.get('onclick')})
        check('the reason it is dead is in its tooltip',
              'gathering point' in (q.get('title') or ''), q.get('title'))
        check('the bar stays one line, as ref02 draws it',
              '\n' not in (q.get('bar') or '') and (q.get('bar') or '').count('Troop deployment point') == 1,
              q.get('bar'))
        dep0 = q.get('dep')
        if q.get('found'):
            press(b, q['x'], q['y']); time.sleep(.4)
            after = json.loads(b.ev(QUERY) or '{}')
            check('pressing the disabled Change control changes nothing',
                  after.get('dep') == dep0, {'before': dep0, 'after': after.get('dep')})
            check('and leaves the room open', after.get('room') is True, after)
        # the feature itself must still be there: give the game a second gathering point
        b.ev("window.__dl=window.depList50;window.depList50=function(){return ['Cairo','Luxor']};closeModal();")
        time.sleep(.3)
        b.ev("openWar18()"); time.sleep(.6)
        q2 = json.loads(b.ev(QUERY) or '{}')
        check('with a second deployment point the Change control is live again',
              q2.get('dis') is None and 'depdis' not in (q2.get('cls') or '')
              and 'chDep' in (q2.get('onclick') or ''),
              {'dis': q2.get('dis'), 'cls': q2.get('cls'), 'onclick': q2.get('onclick')})
        if q2.get('found') and q2.get('dis') is None:
            d0 = q2.get('dep')
            press(b, q2['x'], q2['y']); time.sleep(.5)
            d1 = b.ev("JSON.stringify(S.dep)")
            check('and pressing it really moves the deployment point', d1 != d0 and d1,
                  {'before': d0, 'after': d1})
    finally:
        b.close(); srv.shutdown()
    print(('%d passed, %d failed' % (len(FAILS) and 0 or 0, len(FAILS))) if False else
          ('FAIL: %d check(s) failed' % len(FAILS) if FAILS else 'PASS: the Change control is dead only when it has nothing to do'))
    return 1 if FAILS else 0

if __name__ == '__main__':
    sys.exit(main())
