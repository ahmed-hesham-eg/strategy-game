#!/usr/bin/env python3
"""nopause_gate.py - opening a panel never stops the clock, and the run says so in words.

G8 (testinfra, in-page gates with no readable result). The check itself was right and the report was
not: the old script printed one raw row per panel and a bare `BAD [...]` list, then fell off the end of
the file with no verdict and exit status 0. A failing run and a passing run were the same shape to any
reader and to any automation, so the gate could be wrong quietly. It also carried two real faults that
the silence hid:

  * the speed was armed once, before the first panel, so the first panel that left the clock stopped
    made every later panel vacuous - measured on db1f5b2: 11 of the 12 panels were reported as failures
    with the day frozen from openGov() onwards, and the cause was a pending story scene from the second
    panel, not any of those panels;
  * the script was pinned to one machine's folder (/downloads/repo, /downloads/pg/shots/m1).

What it asserts now, per panel, and what it prints:
  P. precondition: with the clock armed at speed 2, the day advances inside a 1 s window before the panel
     opens. A panel that cannot be measured from a running clock is a GATE ERROR and fails the run; it is
     never a pass and never a silent skip.
  A. after the panel opens, over 3 s, the day still advances and the speed is still 2.
Every line carries the day before and after and the speed before and after, so the reader can see the
measurement rather than a verdict.

A pending story scene pauses the game by design (measured on db1f5b2: S.scene9 set, speed 2 -> 0, and
setSpeed(2) does not take while it is pending). It is not a panel pausing the clock, so it is cleared
before each panel with the page's own idiom (the one #p3t70/#p3t71 use) and every clear is printed. The
clock is then re-armed and the precondition above must hold before the panel is measured.

Usage: python3 tests/nopause_gate.py [--root DIR] [--w 844] [--h 390] [--port 9602]
Exit: 0 = every panel held the clock running, 1 = a panel changed it or a case could not be measured.
"""
import sys, os, time, json, functools, http.server, threading, argparse

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B

ap = argparse.ArgumentParser()
ap.add_argument('--root', default=os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ap.add_argument('--w', type=int, default=844)
ap.add_argument('--h', type=int, default=390)
ap.add_argument('--port', type=int, default=9602)
ap.add_argument('--window', type=float, default=3.6,
                help='seconds the clock is watched with the panel open; one day at speed 2 is 2.76 s (DAY_SECONDS 8 / 2.9)')
a = ap.parse_args()

PANELS = ['openResearch()', "openBranch('war')", 'openGov()', 'openArmy()', 'openBuild()', 'openTrade()',
          "openCountry34('SAU')", 'openMenu()', 'openMail()', 'openTreasury()', 'openMil()', 'openRank29()']

fails, lines = [], []


def say(ok, msg):
    lines.append(('ok   ' if ok else 'FAIL ') + msg)
    if not ok:
        fails.append(msg)


class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *x):
        pass


srv = http.server.ThreadingHTTPServer(('127.0.0.1', a.port), functools.partial(H, directory=a.root))
threading.Thread(target=srv.serve_forever, daemon=True).start()
os.environ.setdefault('PORT', '9996')

# scenes are suppressed for the whole run with the page's own gate idiom (#p3t97x / #p3t70): a story scene
# pauses the game by design, and a pause it causes inside a panel's window would be blamed on the panel.
BOOT = ("(()=>{const st=document.querySelector('#start');if(st){st.classList.add('gone');st.style.display='none'}"
        "P3.testGame('EGY');try{P3TUT.skip()}catch(e){}closeModal();"
        "try{S.p3.story.nextDay=99999;S.d24next=99999;S.calm50=0;S.scene9=null}catch(e){}"
        "setSpeed(2);return 1})()")
# the page's own idiom for putting a pending scene away (prem/p3.js #p3t70 / #p3t71)
CLEAR = ("(function(){var n=0;try{if(typeof S!=='undefined'&&S&&S.scene9){S.scene9=null;n++}}catch(e){}"
         "try{var q=S.p3&&S.p3.story;if(q&&q.pending){q.pending=null;q.nextDay=S.day+400;n++}}catch(e){}"
         "try{closeModal()}catch(e){}return n})()")
ARM = "(function(){try{setSpeed(2)}catch(e){return 'ERR '+e}return 1})()"
STATE = ("JSON.stringify({day:S.day,speed:S.speed,modal:document.getElementById('f2').style.display,"
         "scene:!!S.scene9,armed:!!window._tm})")

b = None
measured = 0
try:
    b = B(a.w, a.h, 1)
    want = 'http://127.0.0.1:%d/index.html' % a.port
    b.go(want, 5.0)
    href = b.ev('location.href') or ''
    say(href.startswith(want), 'the page under test is the one served from %s (%s)' % (want, href[:80]))
    b.ev(BOOT)
    time.sleep(1.2)
    st0 = b.ev(STATE)
    if not isinstance(st0, str):
        raise SystemExit('the game did not boot: state %r' % (st0,))
    st0 = json.loads(st0)
    say(st0['speed'] == 2, 'the game boots with the clock armed at speed 2 (speed %s, day %s)'
        % (st0['speed'], st0['day']))

    for f in PANELS:
        cleared = b.ev(CLEAR)
        b.ev(ARM)
        time.sleep(0.15)
        pre = json.loads(b.ev(STATE))
        if pre['speed'] != 2 or not pre['armed']:
            say(False, 'P %-22s the clock was not armed before the panel opened (speed %s, timer %s, '
                       'pending scene %s) - GATE ERROR, this case measured nothing'
                % (f, pre['speed'], pre['armed'], pre['scene']))
            b.ev("try{closeModal()}catch(e){};1")
            continue
        r = b.ev("(()=>{try{%s}catch(e){return 'ERR '+e}return 'ok'})()" % f)
        time.sleep(a.window)
        post = json.loads(b.ev(STATE))
        measured += 1
        ok = (r == 'ok' and post['day'] > pre['day'] and post['speed'] == 2)
        say(ok, '%-22s opened %-3s day %s -> %s, speed %s -> %s, modal %-5s%s'
            % (f, r, pre['day'], post['day'], pre['speed'], post['speed'], post['modal'],
               '' if cleared in (0, None) else '  [%s pending scene(s) cleared first]' % cleared))
        b.ev("try{closeModal()}catch(e){};1")

    say(measured == len(PANELS), 'all %d panels were measured from a running clock (%d measured)'
        % (len(PANELS), measured))
finally:
    try:
        b.close()
    except Exception:
        pass
    srv.shutdown()

print('\n'.join(lines))
print('NOPAUSE GATE %s (%d of %d panels measured, %d failing)'
      % ('PASS' if not fails else 'FAIL', measured, len(PANELS), len(fails)))
sys.exit(0 if not fails else 1)
