#!/usr/bin/env python3
"""envelope_gate.py - the HUD envelope must always reach the plain Inbox one-list.

Parking 6b (a5af992) removes the tab strip from the Diplomacy letters screen. That strip was
the only way back to the full list, so the fix also resets the mail tab on every plain
openMail() entry point (HUD envelope, the Inbox footer button, Back).

This gate is written to FAIL on the pre-fix tree (fcffa14 and anything before a5af992):
with S.mtab11='dip' the envelope reopened the Diplomacy screen with its six-tab strip, so a
player could never reach the plain inbox from the envelope. It was seen failing 7 of 9
assertions on fcffa14 at 390x844 before the merge that carries the fix.

What it asserts, at 390x844 and 844x477, on real taps at the element's own coordinates:
  1. envelope, with the mail tab left on Diplomacy -> plain Inbox one-list, no tab strip, mail listed
  2. the Inbox button in the News dialog, same state -> plain Inbox one-list, no tab strip, mail listed
  3. the Diplomacy letters screen itself -> title Diplomacy and no tab strip at all

Usage: python3 tests/envelope_gate.py [--shots]
"""
import sys, os, time, functools, http.server, threading

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = 9311
SHOTS = '--shots' in sys.argv
VIEWPORTS = [(390, 844), (844, 477)]
fails, lines = [], []


def say(ok, msg):
    lines.append(('ok   ' if ok else 'FAIL ') + msg)
    if not ok:
        fails.append(msg)


def tap(b, x, y):
    b.cmd('Input.dispatchMouseEvent', type='mousePressed', x=x, y=y, button='left', clickCount=1)
    b.cmd('Input.dispatchMouseEvent', type='mouseReleased', x=x, y=y, button='left', clickCount=1)
    time.sleep(0.45)


RECT = """(function(){var e=document.querySelector(SEL);if(!e)return null;var r=e.getBoundingClientRect();
 if(!r.width||!r.height)return {x:null};return {x:r.left+r.width/2,y:r.top+r.height/2,w:r.width,h:r.height}})()"""

STATE = """(function(){var d=[].slice.call(document.querySelectorAll('#f1 .dlg,#fl .dlg,#f2 .dlg'))
  .filter(function(x){return !x.classList.contains('ghost60')&&x.getClientRects().length});
 var el=d[d.length-1];if(!el)return {none:1};
 var sp=el.querySelector('.bn span');
 return {title:(sp?sp.textContent:'').trim(),
         tabs:[].slice.call(el.querySelectorAll('[onclick*="S.mtab11="]')).length,
         rows:[].slice.call(el.querySelectorAll('[onclick^="mailPick11("],[onclick^="mailOpen10("]')).length,
         has1:(el.innerText||'').indexOf('Trade offer from Israel')>=0,
         has2:(el.innerText||'').indexOf('Harbour finished')>=0}})()"""

SEED = """(function(){var d=S.day||1;
 S.inbox10=[{title:'Trade offer from Israel',from:'Israel',d:d,cat:'diplomacy',tab:'dip',body:'They offer a trade agreement.'},
            {title:'Harbour finished',from:'Works',d:d,cat:'economy',tab:'home',body:'The harbour is ready.'}];
 S.msel11=undefined;S.mtab11='dip';try{badge10()}catch(e){};return S.inbox10.length})()"""

CLEAN = "try{closeModal()}catch(e){};document.querySelectorAll('.ghost60').forEach(function(e){e.remove()})"


def main():
    class H(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass

    srv = http.server.ThreadingHTTPServer(('127.0.0.1', PORT), functools.partial(H, directory=ROOT))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    b = B(*VIEWPORTS[0], 1)
    try:
        for (w, h) in VIEWPORTS:
            tag = '%dx%d' % (w, h)
            b.view(w, h)
            b.go('http://127.0.0.1:%d/index.html' % PORT, 4.0)
            for _ in range(25):
                if b.ev("!!(navigator.serviceWorker&&navigator.serviceWorker.controller)"):
                    break
                time.sleep(0.4)
            b.ev("P3.testGame('EGY');" + CLEAN + ";S.hoff=1;S.speed=0;"
                 "var s=document.getElementById('start');if(s)s.style.display='none'")
            time.sleep(0.6)
            print(tag, 'build', b.ev("window.BUILD50"), flush=True)

            # 1. the HUD envelope, with the mail tab left on the Diplomacy screen
            b.ev(SEED)
            b.ev(CLEAN)
            r = b.ev(RECT.replace('SEL', "'#hudl [onclick=\"openMail()\"]'"))
            if not r or r.get('x') is None:
                say(False, tag + ' envelope: the HUD envelope button was not found or has no box')
            else:
                tap(b, r['x'], r['y'])
                st = b.ev(STATE)
                say(st.get('title') == 'Inbox', tag + ' envelope opens the Inbox (title %r)' % st.get('title'))
                say(st.get('tabs') == 0, tag + ' envelope inbox has no tab strip (found %s)' % st.get('tabs'))
                say(bool(st.get('has1') and st.get('has2')), tag + ' envelope inbox lists both messages')
                if SHOTS:
                    print('shot', b.shot('envelope_gate_1_%s' % tag), flush=True)

            # 2. the Inbox button in the News dialog, same state
            b.ev(SEED)
            b.ev(CLEAN + ";openNews()")
            time.sleep(0.5)
            b.ev("S.mtab11='dip'")
            r = b.ev(RECT.replace('SEL', "'#f1 .dlg:not(.ghost60) [onclick=\"openMail()\"],#fl .dlg:not(.ghost60) [onclick=\"openMail()\"],#f2 .dlg:not(.ghost60) [onclick=\"openMail()\"]'"))
            if not r or r.get('x') is None:
                say(False, tag + ' footer Inbox button: not found in the News dialog')
            else:
                tap(b, r['x'], r['y'])
                st = b.ev(STATE)
                say(st.get('title') == 'Inbox', tag + ' footer Inbox opens the Inbox (title %r)' % st.get('title'))
                say(st.get('tabs') == 0, tag + ' footer Inbox has no tab strip (found %s)' % st.get('tabs'))
                say(bool(st.get('has1') and st.get('has2')), tag + ' footer Inbox lists both messages')

            # 3. the Diplomacy letters screen itself carries no strip
            b.ev(SEED)
            b.ev(CLEAN + ";S.mtab11='dip';openMail()")
            time.sleep(0.5)
            st = b.ev(STATE)
            say(st.get('title') == 'Diplomacy', tag + ' diplomacy letters screen still opens (title %r)' % st.get('title'))
            say(st.get('tabs') == 0, tag + ' diplomacy letters screen has no tab strip (found %s)' % st.get('tabs'))
            if SHOTS:
                print('shot', b.shot('envelope_gate_3_%s' % tag), flush=True)

        exc = [l for l in b.logs if l]
        say(not exc, 'no page exceptions (%d)' % len(exc))
        for l in lines:
            print(l)
        print(('ENVELOPE GATE FAIL (%d)' % len(fails)) if fails else 'ENVELOPE GATE PASS')
        return 1 if fails else 0
    finally:
        b.close()
        srv.shutdown()


if __name__ == '__main__':
    sys.exit(main())
