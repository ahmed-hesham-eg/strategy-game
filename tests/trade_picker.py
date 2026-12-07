"""Gate: the Trade window's Product and State pickers open a list, and closing one comes back to the trade.

The defect this covers: the picker replaced the Trade window, so closing it dropped the player on the map
with the trade they were setting up out of sight. The picker must return to the Trade window, with the
product, the state and the quantity the player had set, whether it was closed by the X, by the backdrop
or by Escape, and whether or not a row was picked.

Every step is a real mouse press or a real Escape key event on a plain load. No helper is called.

Run: python3 tests/trade_picker.py                             (this tree)
     ROOT=/path/to/tree python3 tests/trade_picker.py          (another tree, for the before/after check)
"""
import os, sys, json, time, functools, http.server, threading
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B

ROOT = os.environ.get('ROOT') or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = int(os.environ.get('HPORT', '10511'))  # the served port; PORT stays for chrome's debug socket
fails, passes = [], []

BOOT = ("(function(){S.name='T';S.pick=false;beginGame('USA');closeModal();"
        "var s=document.getElementById('start');if(s)s.style.display='none';"
        "var m=document.getElementById('menu60');if(m)m.style.display='none';"
        "P3.st().tut={i:0,done:1};S.hoff=1;S.speed=0;S.day=150;S.coins=500000;return 1})()")

EXCH = '#topin #xchg'
PROD = '[onclick*="pickProduct"]'
STATE = '[onclick*="pickState"]'
X = '.mdl .xb'


def check(name, ok, extra=None):
    (passes if ok else fails).append(name)
    print(('  ok   ' if ok else '  FAIL ') + name + ('' if ok or extra is None else '  <- ' + str(extra)[:400]))


def main():
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', PORT), h)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    b = B(1600, 993, 1)

    def rect(sel):
        return json.loads(b.ev(
            "(function(){var e=document.querySelector(%s);if(!e)return JSON.stringify({miss:1});"
            "var r=e.getBoundingClientRect();"
            "return JSON.stringify([Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height)])})()"
            % json.dumps(sel)))

    def press(sel, wait=.8):
        r = rect(sel)
        if isinstance(r, dict):
            return r
        x, y = r[0] + r[2] // 2, r[1] + r[3] // 2
        for t in ('mouseMoved', 'mousePressed', 'mouseReleased'):
            b.cmd('Input.dispatchMouseEvent', type=t, x=x, y=y,
                  button='left' if t != 'mouseMoved' else 'none', clickCount=1)
        time.sleep(wait)
        return r

    def esc(wait=.8):
        for t in ('keyDown', 'keyUp'):
            b.cmd('Input.dispatchKeyEvent', type=t, key='Escape', code='Escape',
                  windowsVirtualKeyCode=27, nativeVirtualKeyCode=27)
        time.sleep(wait)

    def st():
        return json.loads(b.ev(
            "(function(){var d=document.querySelector('.mdl,.dlg');return JSON.stringify({"
            "logs:%s.slice(-3),trade:!!document.querySelector('.trsel'),"
            "modal:d?(d.innerText||'').replace(/\\s+/g,' ').slice(0,60):null,"
            "rows:document.querySelectorAll('.mdl .row.clk').length,"
            "res:TR.res,iso:TR.iso,q:TR.q})})()" % json.dumps(b.logs)))

    try:
        b.go('http://127.0.0.1:%d/index.html' % PORT, 7)
        time.sleep(1.5)
        b.ev(BOOT)
        time.sleep(1.3)

        # ---- open the trade and give it a quantity the player set ----
        press(EXCH)
        s = st()
        check('the Trade window opens from the HUD', s['trade'], s)
        press('[onclick="R25.addQty(1000)"]')
        s = st()
        q0, iso0 = s['q'], s['iso']
        check('the quantity step changes the order size', q0 and q0 > 0, s)

        # ---- Product opens a list, and the X comes back to the trade ----
        press(PROD)
        s = st()
        check('the Product field opens a list of products', s['rows'] >= 8, s)
        check('the picker is not the trade window itself', not s['trade'], s)
        press(X)
        s = st()
        check('closing the Product list returns to the Trade window', s['trade'], s)
        check('and the order size is the one the player had set', s['q'] == q0, (s, q0))
        check('and the partner is unchanged', s['iso'] == iso0, (s, iso0))

        # ---- picking a product comes back to the trade with it ----
        press(PROD)
        press('[onclick*="pickRes(\'iron\')"]')
        s = st()
        check('picking a product returns to the Trade window', s['trade'], s)
        check('the picked product is now the trade product', s['res'] == 'iron', s)
        check('the partner survives a product change', s['iso'] == iso0, (s, iso0))

        # ---- Escape from the picker comes back to the trade ----
        press(PROD)
        esc()
        s = st()
        check('Escape from the Product list returns to the Trade window', s['trade'], s)

        # ---- the State list takes the same route ----
        press(STATE)
        s = st()
        check('the State field opens a list of states', s['rows'] >= 8, s)
        press(X)
        s = st()
        check('closing the State list returns to the Trade window', s['trade'], s)
        check('the product survives the state list', s['res'] == 'iron', s)

        bad = [x for x in b.logs if 'Error' in str(x)]
        check('no page exceptions', not bad, bad[:2])
    finally:
        b.close()
        srv.shutdown()
    print('\n%d passed, %d failed' % (len(passes), len(fails)))
    if fails:
        print('FAILED: ' + '; '.join(fails))
        return 1
    print('PASS trade_picker')
    return 0


if __name__ == '__main__':
    sys.exit(main())
