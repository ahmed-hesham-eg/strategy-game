"""Gate: the country sheet's five page pentagons sit where the reference frames put them.

The gap this closes (G62): the frames put the row's pentagons centred at x649.5 on a 1280 screen, with the
screen's centre at 640 and the panel's own centre at 661, so the row matches neither and nothing in the frames
is centred at 649.5. Ours was centred on the screen by the bottom bar's own rule, so it measured 9.5 app px
left of the frames at 1280 (14.25 device px at 1920).

What this gate holds:
  - the sheet is open and carries five pentagon page buttons (the world exists before its geometry is believed);
  - the row's centre is 649.5 at 1280x576, within 1px;
  - the offset scales with the window: 974.25 at 1920x1080, within 1.5px;
  - closing the sheet puts the plain bottom bar back on the viewport centre, so the offset is scoped to the
    sheet's own row and no other screen inherits it.
playable() runs first: a gate that passes on a page whose script died proves nothing.

Run:  python3 tests/pent_row_gate.py
      ROOT=/path/to/pre-fix/tree python3 tests/pent_row_gate.py     (the red run)
"""
import os, sys, json, time, functools, http.server, threading
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B, playable

ROOT = os.environ.get('ROOT') or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRV = int(os.environ.get('SRVPORT', '10695'))

BOOT = ("(function(){S.name='T';S.pick=false;beginGame('EGY');closeModal();"
        "var s=document.getElementById('start');if(s)s.style.display='none';"
        "try{P3.st().tut={i:0,done:1}}catch(e){}S.hoff=1;S.speed=0;S.day=150;return 1})()")

MEASURE = r"""
(function(){try{
 var n=document.getElementById('nav'); if(!n)return JSON.stringify({err:'no nav'});
 var dl=document.querySelectorAll('.dlg.sheet'), d=dl[dl.length-1];
 var r=n.getBoundingClientRect();
 var sheet=d?d.getBoundingClientRect():null;
 return JSON.stringify({iw:innerWidth, centre:+((r.left+r.right)/2).toFixed(2),
  pent:n.querySelectorAll('.hex.pent').length, kids:n.children.length,
  sheetOpen:!!d, sheetCentre:sheet?+(((sheet.left+sheet.right)/2).toFixed(2)):null});
}catch(e){return JSON.stringify({err:String(e)})}})()"""

CASES = [(1280, 576, 649.5, 1.0), (1920, 1080, 974.25, 1.5)]

fails, passes = [], 0


def check(tag, got, want, tol):
    global passes
    if abs(got - want) <= tol:
        passes += 1
        print('PASS %s: row centre %.2f, target %.2f (tol %.2f)' % (tag, got, want, tol))
    else:
        fails.append('%s: row centre %.2f, target %.2f, off by %.2f (tol %.2f)'
                     % (tag, got, want, got - want, tol))


def run():
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
    httpd = http.server.ThreadingHTTPServer(('127.0.0.1', SRV), handler)
    httpd.RequestHandlerClass.log_message = lambda *a, **k: None
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    url = 'http://127.0.0.1:%d/index.html' % SRV
    try:
        for (W, H, want, tol) in CASES:
            b = B(W, H, 1)
            try:
                b.go(url, 7)
                time.sleep(1.4)
                if not playable(b):
                    fails.append('%dx%d: the page is not playable, so nothing here is measured' % (W, H))
                    continue
                b.ev(BOOT)
                time.sleep(.8)
                b.ev("(function(){openSheet('SAU',1);return 1})()")
                time.sleep(1.4)
                r = json.loads(b.ev(MEASURE))
                tag = '%dx%d' % (W, H)
                if r.get('err'):
                    fails.append('%s: %s' % (tag, r['err']))
                    continue
                if not r.get('sheetOpen'):
                    fails.append('%s: the sheet did not open, so there is no page row to measure' % tag)
                    continue
                if r.get('pent', 0) < 5:
                    fails.append('%s: the row carries %d pentagon buttons, not the sheet\'s five - the thing '
                                 'this gate measures is not on screen' % (tag, r.get('pent', 0)))
                    continue
                check(tag + ' sheet open', r['centre'], want, tol)
                print('     sheet centre %.2f, screen centre %d' % (r['sheetCentre'] or 0, r['iw'] // 2))
                b.ev("(function(){closeModal();return 1})()")
                time.sleep(1.0)
                r2 = json.loads(b.ev(MEASURE))
                check(tag + ' sheet closed', r2['centre'], W / 2.0, 1.0)
            finally:
                b.close()
    finally:
        httpd.shutdown()


run()
print()
if fails:
    for f in fails:
        print('FAIL ' + f)
    print('%d passed, %d failed' % (passes, len(fails)))
    sys.exit(1)
print('%d checks, %d passed, 0 failed' % (passes, passes))
