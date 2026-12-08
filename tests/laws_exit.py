"""Gate: the Laws screen can be entered and backed out of, with no reload.

The trap this covers: opening Government -> Laws -> a law card put a full-screen dialog backdrop
(.mbd, z-index 3) over the panel. Escape then fell through to the game's own handler, which closed the
Government window underneath and left the law list and its backdrop standing, with the law cards and the
panel's close button both under the backdrop. The player had no way back.

Every step is a real mouse press or a real Escape key event on a plain load. No helper is called.

Run: python3 tests/laws_exit.py                              (this tree)
     ROOT=/path/to/tree python3 tests/laws_exit.py           (another tree, for the before/after check)
"""
import os, sys, json, time, functools, http.server, threading
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B, playable

ROOT = os.environ.get('ROOT') or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = int(os.environ.get('HPORT', '10497'))  # the served port; PORT stays for chrome's debug socket
fails, passes = [], []

BOOT = ("(function(){S.name='T';S.pick=false;beginGame('USA');closeModal();"
        "var s=document.getElementById('start');if(s)s.style.display='none';"
        "var m=document.getElementById('menu60');if(m)m.style.display='none';"
        "P3.st().tut={i:0,done:1};S.hoff=1;S.speed=0;S.day=150;S.coins=500000;return 1})()")

GOV = '[onclick="openGov()"].rb22'
LAWS = ".mbq [onclick*='openLaws']"
CARD = '.mbl'
XB = '#mbb'
NEWS = '#hudr [onclick="openNews()"]'


def check(name, ok, extra=None):
    (passes if ok else fails).append(name)
    print(('  ok   ' if ok else '  FAIL ') + name + ('' if ok or extra is None else '  <- ' + str(extra)[:400]))


def main():
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', PORT), h)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    # Liveness on its own load, before anything is measured: playable() starts a game and presses a turn, and
    # this gate measures a plain load with real presses. Without it, "the Laws panel opens with no dialog on it"
    # passes on a page whose script died before the Laws panel could ever open.
    _b0 = B(1600, 993, 1)
    try:
        _b0.go('http://127.0.0.1:%d/index.html' % PORT, 7); time.sleep(1.5)
        playable(_b0)
    finally:
        _b0.close()

    b = B(1600, 993, 1)

    def hit(sel):
        """centre of the element, and what is actually on top there"""
        return json.loads(b.ev(
            "(function(){var e=document.querySelector(%s);if(!e)return JSON.stringify({miss:1});"
            "var r=e.getBoundingClientRect(),x=Math.round((r.left+r.right)/2),y=Math.round((r.top+r.bottom)/2);"
            "var t=document.elementFromPoint(x,y);"
            "return JSON.stringify({x:x,y:y,rect:[Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height)],"
            "top:t?t.tagName.toLowerCase()+(t.className&&typeof t.className==='string'?'.'+t.className.trim().split(/\\s+/).join('.'):''):'none',"
            "self:t?e.contains(t)||t.contains(e):false})})()" % json.dumps(sel)))

    def press(sel, wait=.7):
        i = hit(sel)
        if i.get('miss'):
            return i
        for t in ('mouseMoved', 'mousePressed', 'mouseReleased'):
            b.cmd('Input.dispatchMouseEvent', type=t, x=i['x'], y=i['y'],
                  button='left' if t != 'mouseMoved' else 'none', clickCount=1)
        time.sleep(wait)
        return i

    def esc(wait=.6):
        for t in ('keyDown', 'keyUp'):
            b.cmd('Input.dispatchKeyEvent', type=t, key='Escape', code='Escape',
                  windowsVirtualKeyCode=27, nativeVirtualKeyCode=27)
        time.sleep(wait)

    def state():
        return json.loads(b.ev(
            "(function(){var r=document.getElementById('mb3');var out={logs:%s.slice(-3)};"
            "out.panel=r?r.classList.contains('on'):false;"
            "out.mbd=r?r.querySelectorAll('.mbd').length:0;"
            "out.cards=r?r.querySelectorAll('.mbl').length:0;"
            "out.dlgs=document.querySelectorAll('.dlg').length;"
            "out.ovs=document.querySelectorAll('.ov').length;"
            "return JSON.stringify(out)})()" % json.dumps(b.logs)))

    try:
        b.go('http://127.0.0.1:%d/index.html' % PORT, 7)
        time.sleep(1.5)
        b.ev(BOOT)
        time.sleep(1.2)

        # ---- enter: Government -> Laws ----
        press(GOV)
        st = state()
        check('the Government window opens from the ribbon', st['dlgs'] > 0, st)
        check('the Government window carries the Laws strip button', not hit(LAWS).get('miss'), hit(LAWS))
        press(LAWS)
        st = state()
        check('the Laws panel opens', st['panel'], st)
        check('the Laws panel shows the law cards', st['cards'] >= 10, st)
        check('the Laws panel opens with no dialog on it', st['mbd'] == 0, st)
        i = hit(CARD)
        check('the first law card is the topmost thing at its own centre', i.get('self'), i)

        # ---- a law card opens its dialog, and the close button stays reachable ----
        press(CARD)
        st = state()
        check('pressing a law card opens its dialog', st['mbd'] == 1, st)
        i = hit(XB)
        check('the panel close button is not covered by the dialog backdrop', i.get('self'), i)
        check('the panel close button sits in the top right corner of the panel', i['rect'][0] > 1400, i)

        # ---- Escape backs out one level, not two ----
        esc()
        st = state()
        check('Escape closes the law dialog', st['mbd'] == 0, st)
        check('Escape leaves the Laws panel standing (one level back)', st['panel'], st)
        check('Escape did not fall through to the Government window behind it', st['dlgs'] == 1, st)
        i = hit(CARD)
        check('after Escape the law cards are pressable again', i.get('self'), i)

        esc()
        st = state()
        check('a second Escape closes the Laws panel', not st['panel'], st)

        # ---- back out to the game and prove the HUD is alive, no reload ----
        esc()
        st = state()
        check('the Government window closes and leaves no backdrop over the HUD',
              st['ovs'] == 0 and st['dlgs'] == 0, st)
        i = hit(NEWS)
        check('the HUD news button is the topmost thing at its own centre', i.get('self'), i)
        press(NEWS)
        st = state()
        check('the HUD news button still opens the newspaper', st['dlgs'] > 0 or st['ovs'] > 0, st)
        esc()
        esc()

        # ---- the same trip again, leaving by the close button ----
        press(GOV)
        press(LAWS)
        press(CARD)
        st = state()
        check('re-entered: the law dialog opens again', st['mbd'] == 1, st)
        press(XB)
        st = state()
        check('the close button dismisses the law dialog', st['mbd'] == 0, st)
        check('the close button leaves the panel up while a dialog was open', st['panel'], st)
        press(XB)
        st = state()
        check('the close button then closes the panel', not st['panel'], st)
        esc()
        st = state()
        check('leaving by the close button also leaves no backdrop over the HUD',
              st['ovs'] == 0 and st['dlgs'] == 0, st)
        i = hit(NEWS)
        check('and the HUD is pressable after leaving by the close button', i.get('self'), i)

        bad = [x for x in b.logs if 'Error' in str(x)]
        check('no page exceptions', not bad, bad[:2])
    finally:
        b.close()
        srv.shutdown()
    print('\n%d passed, %d failed' % (len(passes), len(fails)))
    if fails:
        print('FAILED: ' + '; '.join(fails))
        return 1
    print('PASS laws_exit')
    return 0


if __name__ == '__main__':
    sys.exit(main())
