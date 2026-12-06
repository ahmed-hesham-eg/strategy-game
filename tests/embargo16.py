#!/usr/bin/env python3
"""embargo16.py - the player can impose and lift an embargo, and the trade paths honour it.

Gap G12: "the player cannot impose an embargo; embargo exists only as a world state on trade
routes". The route kind and its enforcement already exist (blocked15 blocks trade and standing
deals), so this gate checks the player action reuses them rather than inventing a rule.

Asserted:
  A. the trade dialog carries the embargo control for the current partner
  B. imposing writes one {kind:'embargo'} route between MY and that partner, 120 days long
  C. blocked15 then reports the block, and doTrade refuses: coins unchanged, nothing queued
  D. the control flips to Lift; lifting removes the route and doTrade works again

Seen failing on 703ff72: A (no control in the dialog at all).

Usage: python3 tests/embargo16.py [--root DIR] [--shots]
"""
import sys, os, time, json, functools, http.server, threading, argparse

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B

ap = argparse.ArgumentParser()
ap.add_argument('--root', default=os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ap.add_argument('--port', type=int, default=9521)
ap.add_argument('--shots', action='store_true')
ap.add_argument('--w', type=int, default=1920)
ap.add_argument('--h', type=int, default=1080)
ap.add_argument('--tag', default='1920')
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
os.environ.setdefault('PORT', '9995')
b = B(a.w, a.h, 1)

BOOT = ("try{P3.testGame('EGY');closeModal();S.hoff=1;var s=document.getElementById('start');"
        "if(s)s.style.display='none';try{P3TUT.skip()}catch(e){};S.coins=1e7;"
        "TR.res='wood';TR.iso='ISR';TR.q=1;openTrade()}catch(e){};1")

CHECK = r"""(function(){var d=document.querySelector('.dlg');
 var btn=d?[].slice.call(d.querySelectorAll('.btn')).filter(function(x){return /embargo/i.test(x.textContent||'')}):[];
 return {hasDlg:!!d, label:btn.length?btn[0].textContent.replace(/\s+/g,' ').trim():null,
   hasBtn:btn.length>0, blocked:(typeof blocked15==='function')?blocked15('ISR'):null,
   routes:(function(){try{return W().r.filter(function(x){return x.kind==='embargo'&&((x.a===MY&&x.b==='ISR')||(x.b===MY&&x.a==='ISR'))}).map(function(x){return {a:x.a,b:x.b,left:x.left,res:x.res}})}catch(e){return String(e)}})(),
   coins:S.coins, q:(S.q||[]).length}})()"""

try:
    b.go('http://127.0.0.1:%d/index.html' % a.port, 3.5)
    time.sleep(0.9)
    b.ev(BOOT)
    time.sleep(1.0)
    s0 = b.ev(CHECK)
    if not s0 or not s0.get('hasDlg'):
        say(False, 'the trade dialog did not open')
    else:
        say(s0['hasBtn'], 'the trade dialog carries the embargo control (label %r)' % s0['label'])
        if a.shots:
            print('shot', b.shot('emb16-before-%s' % a.tag))
        say(s0['routes'] == [], 'no embargo route exists before the player acts (%s)' % json.dumps(s0['routes']))
        b.ev("try{document.querySelectorAll('.btn').forEach(function(x){if(/Impose embargo/i.test(x.textContent||''))x.click()});1}catch(e){}")
        time.sleep(0.8)
        s1 = b.ev(CHECK)
        say(len(s1['routes']) == 1, 'imposing wrote exactly one embargo route (%s)' % json.dumps(s1['routes']))
        if s1['routes']:
            r = s1['routes'][0]
            say(set([r['a'], r['b']]) == set(['EGY', 'ISR']), 'the route runs between the player and the partner (%s-%s)' % (r['a'], r['b']))
            say(r['left'] == 120, 'the route carries the same 120-day life the world embargo uses (%s)' % r['left'])
        say(bool(s1['blocked']) and 'embargo' in (s1['blocked'] or '').lower(),
            'blocked15 reports the embargo (%r)' % s1['blocked'])
        b.ev("try{doTrade(0);1}catch(e){}")
        time.sleep(0.5)
        s2 = b.ev(CHECK)
        say(s2['coins'] == s1['coins'], 'a contract under embargo charges nothing (coins %s -> %s)' % (s1['coins'], s2['coins']))
        say(s2['q'] == s1['q'], 'a contract under embargo queues nothing (%s -> %s)' % (s1['q'], s2['q']))
        if a.shots:
            print('shot', b.shot('emb16-after-%s' % a.tag))
        say((s2['label'] or '').lower().startswith('lift'), 'the control flips to Lift while the embargo stands (%r)' % s2['label'])
        b.ev("try{document.querySelectorAll('.btn').forEach(function(x){if(/Lift embargo/i.test(x.textContent||''))x.click()});1}catch(e){}")
        time.sleep(0.8)
        s3 = b.ev(CHECK)
        say(s3['routes'] == [], 'lifting removes the route (%s)' % json.dumps(s3['routes']))
        say(not s3['blocked'], 'blocked15 is clear after the lift (%r)' % s3['blocked'])
        b.ev("try{doTrade(0);1}catch(e){}")
        time.sleep(0.5)
        s4 = b.ev("({coins:S.coins,q:(S.q||[]).length})")
        say(s4['coins'] < s3['coins'] or s4['q'] > s3['q'], 'trade works again after the lift (coins %s -> %s, queue %s -> %s)' % (s3['coins'], s4['coins'], s3['q'], s4['q']))
finally:
    b.close()
    srv.shutdown()

print('\n'.join(lines))
print('EMBARGO16 %s (%d fail)' % ('PASS' if not fails else 'FAIL', len(fails)))
sys.exit(0 if not fails else 1)
