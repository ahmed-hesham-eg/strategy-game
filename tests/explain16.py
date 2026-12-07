#!/usr/bin/env python3
"""explain16.py - "Explain a number" is reachable and explains the numbers on screen.

Gap G6: the explain mode exists (M7: tap a top-bar chip or a left stat) but per-number
coverage was never audited, and the Map layers entry point called P3X, which was not
defined in this tree - the button did nothing. The lane5 layer (src/p3/p3_40_explain.js,
b0dcfa5) is restored: 30 rule groups, a "?" button, long press. This gate reads the
in-page audit that layer carries (#p3t40) and checks the entries by hand.

Asserted:
  A. the in-page audit ran and reported no errors
  B. at least 85% of the numbers on the twenty real screens match a rule, the audit measured twenty
     screens, every one of those screens contributes at least one number, and the total clears 250.
     The total is reported, not asserted against a fixed population: pk138 removed on-screen figures
     (the "of N max" figure, the Storage limits block, the cap row) and moved it from 302 to 286-296,
     so a fixed floor fails good trees and passes bad ones. A per-screen floor catches the failure the
     old count was really guarding against, a screen that stops rendering its numbers.

Panels are not cleared between screens by the game, so a number read while an earlier screen's panel is
still open is that panel's number, not the screen's. The lane that widened the coverage found the audit
counting that way and fixed it there; this gate clears the same three panel hosts before it reads or
presses a number, so the gate and the audit measure the same thing.
  C. the "?" button is in the HUD and toggling it turns explain mode on
  D. long press on a number opens an explanation with live values
  E. the Map layers "Explain a number" entry turns explain mode on

Seen failing on 703ff72: A/B/C/D/E (no P3X, no button, no long press).

Usage: python3 tests/explain16.py [--root DIR] [--shots] [--w W] [--h H] [--tag T]
"""
import sys, os, re, time, json, functools, http.server, threading, argparse

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B

ap = argparse.ArgumentParser()
ap.add_argument('--root', default=os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ap.add_argument('--port', type=int, default=9531)
ap.add_argument('--shots', action='store_true')
ap.add_argument('--w', type=int, default=1920)
ap.add_argument('--h', type=int, default=1080)
ap.add_argument('--tag', default='1920')
ap.add_argument('--marker', default='1', help='1 = the tree carries the restored explain layer, 0 = it must not')
a = ap.parse_args()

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
b = B(a.w, a.h, 1)

# the three panel hosts, cleared the way the widened in-page audit clears them between screens
CLEAR = ("['fl','f1','f2'].forEach(function(id){var e=document.getElementById(id);"
         "if(e){e.innerHTML='';e.style.display='none'}})")

BOOT = ("try{P3.testGame('EGY');closeModal();S.hoff=1;S.speed=0;var s=document.getElementById('start');"
        "if(s)s.style.display='none';try{P3TUT.skip()}catch(e){};" + CLEAR + ";openGov()}catch(e){};1")

PRESS = r"""(function(){var d=document.querySelector('.dlg');if(!d)return 'nodlg';
 var el=[].slice.call(d.querySelectorAll('*')).filter(function(e){return e.children.length===0&&/\d/.test(e.textContent||'')&&(e.textContent||'').length<28})[0];
 if(!el)return 'nonum';
 el.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,clientX:20,clientY:20}));return el.textContent.replace(/\s+/g,' ').trim()})()"""

TAP = r"""(function(){var d=document.querySelector('.dlg');if(!d)return 'nodlg';
 var el=[].slice.call(d.querySelectorAll('*')).filter(function(e){return e.children.length===0&&/\d/.test(e.textContent||'')&&(e.textContent||'').length<28})[0];
 if(!el)return 'nonum';
 el.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,clientX:20,clientY:20}));
 el.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,clientX:20,clientY:20}));
 el.dispatchEvent(new MouseEvent('click',{bubbles:true,clientX:20,clientY:20}));return el.textContent.replace(/\s+/g,' ').trim()})()"""

STATE = r"""(function(){return {p3x:typeof window.P3X, rules:(window.P3X&&P3X.rules)?P3X.rules.length:0,
 mode:!!(window.P3X&&P3X.mode), btn:!!document.getElementById('p3xbtn'),
 explained:/You tapped/.test(document.body.innerText), live:/Right now/.test(document.body.innerText)}})()"""

try:
    # ---- A/B: the in-page audit the restored layer carries
    want = 'http://127.0.0.1:%d/index.html' % a.port
    b.go(want + '#p3t40', 4.0)
    href = b.ev('location.href') or ''
    say(href.startswith(want), 'the page under test is the one served from %s (%s)' % (want, href[:80]))
    m = b.ev("(function(){return !!(window.P3X&&P3X.rules&&P3X.rules.some(function(r){return r.key==='corrupt'}))})()")
    say(m == (a.marker == '1'), 'the loaded tree is the one asked for (corruption rule present=%r, expected %r)' % (m, a.marker == '1'))
    rep, raw = None, ''
    for _ in range(30):
        raw = b.ev("(function(){var ps=document.querySelectorAll('pre');for(var i=0;i<ps.length;i++){if((ps[i].textContent||'').indexOf('P3T40 ')>-1)return ps[i].textContent}return ''})()") or ''
        if raw.strip():
            break
        time.sleep(1.0)
    line = [x for x in raw.split('\n') if x.startswith('P3T40 ')]
    if line:
        rep = json.loads(line[0][6:])
        say(True, 'the in-page audit ran (#p3t40)')
        say(rep.get('err') == [], 'the audit reports no errors (%s)' % json.dumps(rep.get('err'))[:300])
        cov = rep.get('coverage')
        say(isinstance(cov, int) and cov >= 85, 'coverage of numbers on the twenty screens is %s%% (needs 85%%)' % cov)
        screens, numbers = rep.get('screens'), rep.get('numbers')
        say(isinstance(screens, int) and screens >= 20,
            'the audit measured %s screens (needs 20; the count was twelve before the coverage was widened)'
            % screens)
        # pk138 moved the population: the "of N max" figure, the Storage limits block and the cap row
        # left the screens this audit walks, 302 -> 286..296, with coverage still 100% of 20 screens.
        # A fixed floor on a moving population fails good trees and passes bad ones, so the guard is
        # per screen: a screen that stops contributing numbers is what the old count was guarding against.
        per = {}
        for k, v in (rep.get('cov') or {}).items():
            m = re.match(r'^\s*(\d+)% of (\d+)\s*$', str(v))
            if m:
                per[k] = int(m.group(2))
        empty = sorted(k for k, t in per.items() if t == 0)
        say(len(per) == (screens or 0) and not empty,
            'every one of the %s screens contributes at least one number (empty: %s)'
            % (screens, ', '.join(empty) if empty else 'none'))
        say(isinstance(numbers, int) and numbers > 250,
            'the audit measured %s numbers on screen, clearing a floor of 250 (the count is reported, '
            'not asserted against a fixed population; it was 302 at the pk131 widening and 286-296 after '
            'pk138 removed on-screen figures)' % numbers)
        say(rep.get('labels') and len(rep.get('miss') or []) == 0,
            'every one of the %s sample labels matched a rule (missed %s)' % (rep.get('labels'), json.dumps(rep.get('miss'))))
    else:
        say(False, 'the in-page audit ran (#p3t40): no readable result, got %r' % raw[:120])

    # ---- C/D/E on a fresh game
    b.go('http://127.0.0.1:%d/index.html' % a.port, 4.0)
    time.sleep(0.8)
    b.ev(BOOT)
    time.sleep(1.6)
    s0 = b.ev(STATE)
    say(s0['p3x'] == 'object' and (s0['rules'] or 0) >= 20, 'window.P3X exists with %s rules' % s0['rules'])
    say(s0['btn'], 'the "?" button is in the HUD (#p3xbtn)')
    if a.shots:
        print('shot', b.shot('exp16-btn-%s' % a.tag))
    tapped = b.ev(PRESS)
    time.sleep(1.0)
    s1 = b.ev(STATE)
    say(s1['explained'] and s1['live'], 'long press on %r opened an explanation with live values' % tapped)
    if a.shots:
        print('shot', b.shot('exp16-longpress-%s' % a.tag))
    b.ev("try{closeModal();" + CLEAR + ";openGov();P3X.swallow=0}catch(e){};1")
    time.sleep(1.6)
    # C: toggle on from the button, then tap a number in the panel
    b.ev("try{P3X.swallow=0;document.getElementById('p3xbtn').click();1}catch(e){}")
    time.sleep(0.5)
    s2 = b.ev(STATE)
    say(s2['mode'], 'the "?" button turns explain mode on')
    if a.shots:
        print('shot', b.shot('exp16-mode-%s' % a.tag))
    b.ev(TAP)
    time.sleep(0.9)
    s3 = b.ev(STATE)
    say(s3['explained'], 'a tap in explain mode opens the explanation')
    say(not s3['mode'], 'explain mode switches itself off after one number')
    b.ev("try{closeModal()}catch(e){};1")
    time.sleep(0.4)
    # E: the Map layers entry point
    err = b.ev("(function(){var e='';window.addEventListener('error',function(x){e=String(x.message)});"
               "try{closeModal();" + CLEAR + ";openLayers1()}catch(x){return 'throw '+x.message}"
               "var b=[].slice.call(document.querySelectorAll('.dlg .btn')).filter(function(x){return /Explain a number/.test(x.textContent||'')})[0];"
               "if(!b)return 'nobtn';b.click();return e?'err '+e:(window.P3X&&P3X.mode)?'on':'off'})()")
    say(err == 'on', 'the Map layers "Explain a number" entry turns explain mode on (%s)' % err)
    # F: a real touch press and release - the panel must survive the release
    b.ev("try{closeModal();" + CLEAR + ";openGov()}catch(e){};1")
    time.sleep(1.2)
    pt = b.ev("(function(){var ds=document.querySelectorAll('.dlg');var d=ds[ds.length-1];if(!d)return null;"
              "var el=[].slice.call(d.querySelectorAll('*')).filter(function(x){return x.children.length===0&&/\\d/.test(x.textContent||'')&&(x.textContent||'').length<28})[0];"
              "if(!el)return null;var r=el.getBoundingClientRect();return {x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2)}})()")
    if not pt:
        say(False, 'a number in the government panel was found for the touch press')
    else:
        b.cmd('Input.dispatchTouchEvent', type='touchStart', touchPoints=[{'x': pt['x'], 'y': pt['y'], 'radiusX': 6, 'radiusY': 6, 'force': 1}])
        time.sleep(0.9)
        held = b.ev(STATE)
        b.cmd('Input.dispatchTouchEvent', type='touchEnd', touchPoints=[])
        time.sleep(0.6)
        rel = b.ev(STATE)
        time.sleep(1.6)
        later = b.ev(STATE)
        say(held['explained'], 'a real touch press opens the explanation while the finger is down')
        say(rel['explained'], 'the explanation is still open 0.6s after the finger lifts')
        say(later['explained'], 'the explanation is still open 2.2s after the finger lifts')
        if a.shots:
            print('shot', b.shot('exp16-touch-%s' % a.tag))
    b.ev("try{P3X.toggle();closeModal()}catch(e){};1")
finally:
    b.close()
    srv.shutdown()

print('\n'.join(lines))
print('EXPLAIN16 %s (%d fail)' % ('PASS' if not fails else 'FAIL', len(fails)))
sys.exit(0 if not fails else 1)
