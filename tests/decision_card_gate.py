#!/usr/bin/env python3
"""decision_card_gate.py - a decision card can only answer the decision it was drawn for.

Tester bug (pk91 and everything before bugs3/c37e2c3): a card that had lapsed stayed on
screen, and its answer buttons answered whatever decision was current. A tap charged a
different decision's cost and recorded nothing the player chose.

Reproduction, entirely through public calls: tick to day 3 so the story raises its first
decision (a1_oath) and open its card, then advance the clock with the card still open until
the next decision becomes current. On the pre-fix tree the oath card is still there with its
three answer buttons while the current decision is something else; tapping one charges the
other decision's cost.

Asserted:
  A. at that moment the stale card offers no answer buttons and the game says the decision passed
  B. if an answer button is on screen anyway, tapping it charges nothing, records nothing,
     and leaves the current decision unanswered
  C. the current decision is still unanswered afterwards

Seen failing on 377c7d0 (pk91) before the fix: A failed (3 buttons, no message), B failed
(coins -25,000, chronicle +1, decision cleared), C failed.

Usage: python3 tests/decision_card_gate.py [--shots]
"""
import sys, os, time, functools, http.server, threading

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = 9312
SHOTS = '--shots' in sys.argv
fails, lines = [], []


def say(ok, msg):
    lines.append(('ok   ' if ok else 'FAIL ') + msg)
    if not ok:
        fails.append(msg)


TOP = """(function(){var d=[].slice.call(document.querySelectorAll('#f1 .dlg,#fl .dlg,#f2 .dlg'))
 .filter(function(x){return !x.classList.contains('ghost60')&&x.getClientRects().length});
 var el=d[d.length-1];if(!el)return {none:1};
 var btns=[].slice.call(el.querySelectorAll('[onclick^="pick9("]'));
 var r=btns.length?btns[0].getBoundingClientRect():null;
 return {title:((el.querySelector('.bn span')||{}).textContent||'').trim(),
         picks:btns.length,
         x:r?r.left+r.width/2:null, y:r?r.top+r.height/2:null,
         text:(el.innerText||'').replace(/\\s+/g,' ').slice(0,160)}})()"""

SNAP = "JSON.stringify({coins:Math.round(S.coins),iron:Math.round(S.res.iron),wood:Math.round(S.res.wood),chron:(S.chron||[]).length,scene:S.scene9?S.scene9.id:null,pending:(P3.st().story||{}).pending||null})"


def main():
    import json

    class H(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass

    srv = http.server.ThreadingHTTPServer(('127.0.0.1', PORT), functools.partial(H, directory=ROOT))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    b = B(390, 844, 1)
    try:
        b.go('http://127.0.0.1:%d/index.html' % PORT, 4.0)
        for _ in range(25):
            if b.ev("!!(navigator.serviceWorker&&navigator.serviceWorker.controller)"):
                break
            time.sleep(0.4)
        b.ev("P3.testGame('EGY');try{closeModal()}catch(e){};S.hoff=1;S.speed=0;"
             "var s=document.getElementById('start');if(s)s.style.display='none';"
             "document.querySelectorAll('.ghost60').forEach(function(e){e.remove()})")
        time.sleep(0.5)
        print('build', b.ev("window.BUILD50"), flush=True)

        # raise the first decision and open its card
        first = b.ev("(function(){for(var i=0;i<6;i++){tickDay();if(S.scene9)return S.scene9.id}return null})()")
        if not first:
            say(False, 'no decision was raised in the first six days')
            for l in lines:
                print(l)
            print('DECISION CARD GATE FAIL (%d)' % len(fails))
            return 1
        b.ev("try{openScene9()}catch(e){}")
        time.sleep(0.8)
        card = b.ev(TOP)
        print('card for', first, ':', card.get('title'), 'picks', card.get('picks'), flush=True)
        say(card.get('picks', 0) >= 2, 'the decision card offers answer buttons (%s)' % card.get('picks'))

        # advance with the card open until a different decision is current
        moved = b.ev("""(function(){for(var i=0;i<30;i++){tickDay();
          if(S.scene9&&S.scene9.id!=='%s')return S.scene9.id}return null})()""" % first)
        time.sleep(0.5)
        now = b.ev(SNAP)
        now = json.loads(now)
        print('current decision after advancing:', moved, '| state', now, flush=True)
        say(bool(moved), 'a second decision became current while the first card was still open')

        # A. the stale card offers no answer buttons and says the decision passed
        st = b.ev(TOP)
        print('top dialog now:', st.get('title'), '| picks', st.get('picks'), '|', st.get('text', '')[:110], flush=True)
        say(st.get('picks', 0) == 0, 'the lapsed card offers no answer buttons (found %s)' % st.get('picks'))
        said = ('passed unanswered' in (st.get('text') or '').lower())
        say(said, 'the game says the decision passed unanswered')

        # B. if a button is there anyway, tapping it must charge and record nothing
        if st.get('x') is not None:
            b.cmd('Input.dispatchMouseEvent', type='mousePressed', x=st['x'], y=st['y'], button='left', clickCount=1)
            b.cmd('Input.dispatchMouseEvent', type='mouseReleased', x=st['x'], y=st['y'], button='left', clickCount=1)
            time.sleep(0.9)
            after = json.loads(b.ev(SNAP))
            print('after tapping the stale card:', after, flush=True)
            say(after['coins'] == now['coins'], 'tapping the stale card charged nothing (coins %s -> %s)' % (now['coins'], after['coins']))
            say(after['iron'] == now['iron'] and after['wood'] == now['wood'], 'no resources moved')
            say(after['chron'] == now['chron'], 'nothing was recorded in the chronicle (%s -> %s)' % (now['chron'], after['chron']))
            say(after['scene'] == moved, 'the current decision is still unanswered (%s)' % after['scene'])
            vis = b.ev("(document.querySelector('#toast')||{}).textContent||''")
            say(bool(vis), 'the player is told what happened (toast: %r)' % vis)
        else:
            lines.append('ok   no answer button on the lapsed card, so there was nothing to tap')

        # C. the current decision is untouched
        end = json.loads(b.ev(SNAP))
        say(end['scene'] == moved, 'the current decision is still open and unanswered (%s)' % end['scene'])
        if SHOTS:
            print('shot', b.shot('decision_card_gate_390x844'), flush=True)

        exc = [l for l in b.logs if l]
        say(not exc, 'no page exceptions (%d)' % len(exc))
        for l in lines:
            print(l)
        print(('DECISION CARD GATE FAIL (%d)' % len(fails)) if fails else 'DECISION CARD GATE PASS')
        return 1 if fails else 0
    finally:
        b.close()
        srv.shutdown()


if __name__ == '__main__':
    sys.exit(main())
