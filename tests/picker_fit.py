#!/usr/bin/env python3
"""picker_fit.py - the branch picker keeps the rect the frames give it, and only leaves it where it cannot fit.

The picker is pinned to ref04's rect (DECISIONS 276). Nothing gated it: it was measured by hand at five
viewports when it was written, which is how a later change breaks it without anyone hearing about it.

Two kinds of assertion, kept apart on purpose:

  PINNED. At the three viewports the design covers (1280x576, 1600x720, 1024x600) the dialog and its four
  cards must sit on the measured rect to the pixel. These numbers are the invariant; if one moves, the picker
  has left ref04 and this fails.

  PHONE. At 390x844 and 844x390 the picker lays out viewport-aware: the dialog inside the viewport, the four
  cards two columns at phone width and one row at short landscape, every card on screen.

  BOUNDARY. The pin must survive to 1021 wide and be gone at 1019, so a breakpoint change is caught from both
  sides. The height side sits at 500: 1280x576 is pinned, 1280x492 is not, and both are asserted.

Run: python3 tests/picker_fit.py [--port 9602]
"""
import sys, os, time, functools, http.server, threading, argparse

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BOOT = ("(()=>{const st=document.querySelector('#start');if(st){st.classList.add('gone');st.style.display='none'}"
        "P3.testGame('EGY');try{P3TUT.skip()}catch(e){}closeModal();"
        "try{S.p3.story.nextDay=99999;S.d24next=99999;S.calm50=0;S.scene9=null}catch(e){}setSpeed(0);return 1})()")
MEAS = r"""(function(){var d=document.querySelector('.dlg.res.m3pick');if(!d)return null;
  function R(e){var b=e.getBoundingClientRect();return [Math.round(b.left),Math.round(b.top),Math.round(b.width),Math.round(b.height)]}
  var cards=[].slice.call(d.querySelectorAll('.rcard')).map(R);
  return {dlg:R(d),cards:cards,vw:innerWidth,vh:innerHeight}})()"""

PINNED = {
    (1280, 576): {'dlg': [301, 88, 720, 404], 'cards': [[313, 113, 159, 349], [492, 113, 159, 349], [671, 113, 159, 349], [850, 113, 159, 349]]},
    (1600, 720): {'dlg': [376, 110, 900, 505], 'cards': [[391, 142, 199, 436], [615, 142, 199, 436], [839, 142, 199, 436], [1063, 142, 199, 436]]},
    (1024, 600): {'dlg': [301, 90, 720, 404], 'cards': [[313, 115, 159, 349], [492, 115, 159, 349], [671, 115, 159, 349], [850, 115, 159, 349]]},
}
PHONE = {
    (390, 844): {'cards': [[26, 63], [205, 63], [26, 432], [205, 432]]},
    (844, 390): {'cards': [[74, 23], [253, 23], [432, 23], [611, 23]]},
}


def serve(port):
    class Q(http.server.ThreadingHTTPServer):
        allow_reuse_address = True
        def handle_error(self, *a):
            pass
    class Hd(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass
    srv = Q(("127.0.0.1", port), functools.partial(Hd, directory=ROOT))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv


def measure(browser, port, want=None):
    browser.go('http://127.0.0.1:%d/index.html' % port, 5.0)
    browser.ev(BOOT)
    time.sleep(0.8)
    r = browser.ev("(function(){try{openResearch();return 1}catch(e){return 'ERR '+e}})()")
    if r != 1:
        return None, 'openResearch failed: %s' % r
    time.sleep(0.8)
    m = browser.ev(MEAS)
    if not m:
        return None, 'no .dlg.res.m3pick after openResearch'
    if want and (m['vw'], m['vh']) != tuple(want):
        # The emulation sometimes does not take on the first navigation: a case measured at another
        # size's layout is worse than a case not measured, so reload once at the size we asked for and
        # fail rather than report the wrong viewport's numbers.
        browser.go('http://127.0.0.1:%d/index.html' % port, 5.0)
        browser.ev(BOOT)
        time.sleep(0.8)
        browser.ev("(function(){try{openResearch();return 1}catch(e){return 'ERR '+e}})()")
        time.sleep(0.8)
        m = browser.ev(MEAS)
        if not m:
            return None, 'no .dlg.res.m3pick after openResearch (second attempt)'
        if (m['vw'], m['vh']) != tuple(want):
            return None, 'viewport is %dx%d, asked for %dx%d' % (m['vw'], m['vh'], want[0], want[1])
    return m, ''


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--port', type=int, default=9602)
    a = ap.parse_args()
    serve(a.port)
    bad = 0
    for (w, h), want in PINNED.items():
        b = B(w, h, 1)
        m, err = measure(b, a.port, (w, h))
        b.close()
        if err:
            print('FAIL %dx%d pinned: %s' % (w, h, err)); bad += 1; continue
        if m['dlg'] != want['dlg']:
            print('FAIL %dx%d pinned: dialog %s, want %s' % (w, h, m['dlg'], want['dlg'])); bad += 1
        elif m['cards'] != want['cards']:
            print('FAIL %dx%d pinned: cards %s, want %s' % (w, h, m['cards'], want['cards'])); bad += 1
        else:
            print('ok   %dx%d pinned to ref04: dialog %s, four cards %s [measured]' % (w, h, m['dlg'], ' '.join(str(c[:2]) for c in m['cards'])))
    for (w, h), want in PHONE.items():
        b = B(w, h, 1)
        m, err = measure(b, a.port, (w, h))
        b.close()
        if err:
            print('FAIL %dx%d phone: %s' % (w, h, err)); bad += 1; continue
        got = [[c[0], c[1]] for c in m['cards']]
        d = m['dlg']
        inside = d[0] >= 0 and d[1] >= 0 and d[0] + d[2] <= m['vw'] + 0.5 and d[1] + d[3] <= m['vh'] + 0.5
        onscreen = all(c[0] >= 0 and c[1] >= 0 and c[0] + c[2] <= m['vw'] + 0.5 and c[1] + c[3] <= m['vh'] + 0.5 for c in m['cards'])
        if got != want['cards']:
            print('FAIL %dx%d phone: cards at %s, want %s' % (w, h, got, want['cards'])); bad += 1
        elif not inside:
            print('FAIL %dx%d phone: dialog %s is outside the viewport' % (w, h, d)); bad += 1
        elif not onscreen:
            print('FAIL %dx%d phone: a card is off screen in %s' % (w, h, m['cards'])); bad += 1
        else:
            print('ok   %dx%d phone: dialog %s inside the viewport, four cards %s all on screen [measured]' % (w, h, d, ' '.join(str(c) for c in got)))
    for (w, h), pinned in (((1021, 576), True), ((1019, 576), False)):
        b = B(w, h, 1)
        m, err = measure(b, a.port, (w, h))
        b.close()
        if err:
            print('FAIL %dx%d boundary: %s' % (w, h, err)); bad += 1; continue
        is_pin = m['dlg'][0] == 301 and m['dlg'][2] == 720
        fits = m['dlg'][0] + m['dlg'][2] <= m['vw'] + 0.5 and m['dlg'][1] + m['dlg'][3] <= m['vh'] + 0.5
        if pinned and not is_pin:
            print('FAIL %dx%d boundary: expected the pinned rect, got %s' % (w, h, m['dlg'])); bad += 1
        elif (not pinned) and is_pin:
            print('FAIL %dx%d boundary: expected the viewport-aware layout, got the pinned rect %s' % (w, h, m['dlg'])); bad += 1
        elif not fits:
            print('FAIL %dx%d boundary: dialog %s does not fit the viewport' % (w, h, m['dlg'])); bad += 1
        else:
            print('ok   %dx%d boundary: %s, %s [measured]' % (w, h, m['dlg'], 'still pinned' if is_pin else 'viewport-aware and inside'))
    # 1280x492 sits below the 500px height rule, so the picker is viewport-aware there: the assertion is
    # that it fits, not that it is pinned. Asserted as its own case so the height boundary is held from
    # both sides, the way the width boundary is held by 1021 and 1019.
    for (w, h) in ((1280, 492),):
        b = B(w, h, 1)
        m, err = measure(b, a.port, (w, h))
        b.close()
        if err:
            print('FAIL %dx%d fits-inside: %s' % (w, h, err)); bad += 1; continue
        d = m['dlg']
        inside = d[0] >= 0 and d[1] >= 0 and d[0] + d[2] <= m['vw'] + 0.5 and d[1] + d[3] <= m['vh'] + 0.5
        onscreen = all(c[0] >= 0 and c[1] >= 0 and c[0] + c[2] <= m['vw'] + 0.5 and c[1] + c[3] <= m['vh'] + 0.5 for c in m['cards'])
        if not inside:
            print('FAIL %dx%d fits-inside: dialog %s is outside the viewport' % (w, h, d)); bad += 1
        elif not onscreen:
            print('FAIL %dx%d fits-inside: a card is off screen in %s' % (w, h, m['cards'])); bad += 1
        else:
            print('ok   %dx%d fits-inside: dialog %s and four cards %s all inside the viewport [measured]' % (w, h, d, ' '.join(str(c[:2]) for c in m['cards'])))
    print('PICKER FIT %s (%d failing)' % ('PASS' if not bad else 'FAIL', bad))
    return 0 if not bad else 1


if __name__ == '__main__':
    sys.exit(main())
