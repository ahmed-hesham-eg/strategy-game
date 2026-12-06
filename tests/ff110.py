#!/usr/bin/env python3
"""ff110.py - a decision holds the clock in fast-forward, and answering releases it.

Bug (pk110, S48 report): a decision raised while time was running never stopped the loop. The
player watched the map while a pending decision sat in the Inbox and, once it had been read,
lapsed 21 days later with the loop still running. DECISIONS #108: a pending decision holds time,
seen or unseen; only the explicit 'Never pause' setting lets the loop run on.

Driven with the real loop: setSpeed(2), DAY_SECONDS shortened to 1 so a day is 345ms. Story
chapters are answered automatically to walk past them, and the run stops at the first library
decision (story=false) because that is the kind that carries a 21-day deadline.

Asserted:
  A. the clock stops within 1s of the decision arriving, with pause reason 'decision'
  B. the day counter does not advance while it is pending
  C. the deadline of an unseen decision stays disarmed (d0 tracks S.day) - deadlineGuard50 is
     deliberately untouched by #108
  D. answering resumes at the saved speed and the day counter advances again

Seen failing on 8ce8412: A (speed stayed 2) and B (day 26 -> 175 with the decision pending).

Usage: python3 tests/ff110.py [--root DIR] [--shots]
Exit 0 = the loop pauses on a pending decision and resumes on the answer.
"""
import sys, os, time, json, functools, http.server, threading, argparse

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B

ap = argparse.ArgumentParser()
ap.add_argument('--root', default=os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ap.add_argument('--port', type=int, default=9367)
ap.add_argument('--shots', action='store_true')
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
os.environ.setdefault('PORT', '9641')
b = B(390, 844, 1)
STATE = r"""(function(){var it=S.scene9;var ch=(S.chron9&&S.chron9.length)?(S.chron9[S.chron9.length-1].t||''):null;
 return {d:S.day,sp:S.speed,id:it?it.id:null,seen:it?(it.seen?1:0):null,d0:it?it.d0:null,
  story:it?(window.isStory9?isStory9():null):null,rs50:S.rs50||0,apr:window.__apr50||'',
  lapse:(it&&window.scene9Lapse22)?scene9Lapse22():null,chron:ch}})()"""
try:
    b.go('http://127.0.0.1:%d/index.html' % a.port, 3.5)
    time.sleep(1.0)
    b.ev("try{P3.testGame('EGY');closeModal();S.hoff=1;var s=document.getElementById('start');if(s)s.style.display='none';"
         "F1.innerHTML='';F1.style.display='none';FL.innerHTML='';FL.style.display='none';F2.innerHTML='';"
         "try{P3TUT.skip()}catch(e){};DAY_SECONDS=1}catch(e){};1")
    time.sleep(0.8)
    b.ev("setSpeed(2);1")
    log, t0, lib, answered = [], time.time(), None, set()
    while time.time() - t0 < 40:
        time.sleep(0.2)
        r = b.ev(STATE)
        log.append(r)
        if lib is None and r.get('id') and not r.get('story'):
            lib = r
        elif r.get('id') and lib is None and r['id'] not in answered:
            answered.add(r['id'])
            b.ev("try{pick9(0)}catch(e){};1")
        if lib and r.get('id') == lib['id'] and r['sp'] == 0:
            break
    print('run log: ' + ' | '.join('%s:%s/%s' % (x['d'], x['sp'], x['id']) for x in log[::5])[:600])
    if not lib:
        say(False, 'no library decision was raised in 40s of fast-forward (log tail %s)' % json.dumps(log[-1]))
    else:
        print('library decision %s raised at day %s with speed %s, seen %s, lapse %s' % (lib['id'], lib['d'], lib['sp'], lib['seen'], lib['lapse']))
        say(lib['sp'] == 2, 'the decision arrived while the loop was running (speed %s)' % lib['sp'])
        # A: clock stops, reason 'decision'
        after = b.ev(STATE)
        t1 = time.time()
        while time.time() - t1 < 1.2 and after.get('sp') != 0:
            time.sleep(0.1)
            after = b.ev(STATE)
        say(after.get('sp') == 0, 'the loop halted on the pending decision (speed %s)' % after.get('sp'))
        say(after.get('apr') == 'decision', 'the pause reason is "decision" (got %r)' % after.get('apr'))
        say(after.get('rs50') == 2, 'the running speed 2 was saved for the resume (rs50 %s)' % after.get('rs50'))
        # B: day counter frozen
        dA = after.get('d')
        time.sleep(1.6)
        after2 = b.ev(STATE)
        say(after2.get('d') == dA, 'the day counter did not advance while pending (%s -> %s)' % (dA, after2.get('d')))
        # C: unseen deadline still disarmed
        say(after2.get('seen') == 0 and after2.get('d0') == after2.get('d'),
            'the unseen deadline stays disarmed (seen %s, d0 %s, day %s)' % (after2.get('seen'), after2.get('d0'), after2.get('d')))
        if a.shots:
            try:
                print('shot', b.shot('ff110-paused-390'))
            except Exception as e:
                print('shot failed', e)
        # D: answering resumes at the saved speed
        b.ev("try{pick9(0)}catch(e){};1")
        t2 = time.time()
        r3 = b.ev(STATE)
        while time.time() - t2 < 2.0 and r3.get('sp') != 2:
            time.sleep(0.15)
            r3 = b.ev(STATE)
        say(r3.get('sp') == 2, 'answering resumed the loop at the saved speed (speed %s)' % r3.get('sp'))
        dR = r3.get('d')
        time.sleep(1.2)
        r4 = b.ev(STATE)
        say(r4.get('d') > dR, 'the day counter advances again after the answer (%s -> %s)' % (dR, r4.get('d')))
finally:
    b.close()
    srv.shutdown()

print('\n'.join(lines))
print('FF110 %s (%d fail)' % ('PASS' if not fails else 'FAIL', len(fails)))
sys.exit(0 if not fails else 1)
