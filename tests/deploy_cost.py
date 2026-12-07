#!/usr/bin/env python3
"""A deployment costs gold, and only gold.

The screen used to print four figures and charge four resources: coins at 1% of the power sent, plus
iron, food and oil deducted after the order was queued. This gate holds the build to the one currency
that is charged and proves the other three are untouched by a real deployment.

What it checks:
  1. the cost line carries exactly one figure, and that figure is the gold the engine charges;
  2. the line names no supply, and nothing in the build reads a supply off the need object;
  3. the Attack button dims for gold and only gold - a build that still walked iron, food and oil
     would mark an attack unaffordable for supplies it no longer takes;
  4. a real deployment, pressed through the real confirmation, leaves iron, food and oil exactly as
     they were and debits gold equal to ceil(0.01 x power), with the power added up here from the
     unit counts and the price list rather than read back from atCost();
  5. the queued order carries no fuel demand, and no native dialog is involved.

Usage: python3 tests/deploy_cost.py [--root DIR]
Exit 0 = PASS, 1 = FAIL.
"""
import argparse, functools, http.server, json, math, os, re, sys, threading, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B

FAILS = []
CHECKS = [0]
def check(n, ok, d=None):
    CHECKS[0] += 1
    print(('  ok   ' if ok else '  FAIL ') + n + ('' if ok else '  <- %r' % (d,)))
    if not ok: FAILS.append(n)

class H(http.server.SimpleHTTPRequestHandler):
    def end_headers(s):
        s.send_header('Cache-Control', 'no-store'); http.server.SimpleHTTPRequestHandler.end_headers(s)
    def log_message(s, *a): pass

def press(b, js_rect, what):
    """Press the element the rect comes from, re-reading the rect immediately before the press."""
    r = b.ev(js_rect)
    if not r or not r.get('w'):
        check('the %s is on screen to press' % what, False, r); return False
    x, y = r['l'] + r['w'] / 2.0, r['t'] + r['h'] / 2.0
    for t in ('mousePressed', 'mouseReleased'):
        b.cmd('Input.dispatchMouseEvent', type=t, x=x, y=y, button='left', clickCount=1)
        time.sleep(.06)
    time.sleep(.45)
    return True

RECT_ATGO = """(function(){var e=document.getElementById('atgo');if(!e)return null;var r=e.getBoundingClientRect();
 return {l:r.left,t:r.top,w:r.width,h:r.height}})()"""

# the confirmation's Attack is found by the caption it shows at press time, not by an id we assume
RECT_MODAL_ATTACK = """(function(){var d=document.querySelector('#f2 .dlg');if(!d)return null;
 var b=[].slice.call(d.querySelectorAll('.btn')).filter(function(x){return (x.textContent||'').trim()==='Attack'})[0];
 if(!b)return null;var r=b.getBoundingClientRect();return {l:r.left,t:r.top,w:r.width,h:r.height}})()"""

STATE = """(function(){
 var c=document.getElementById('atc1'),c2=document.getElementById('atc2');
 var line=(document.querySelector('.atk .cost')||{}).textContent||'';
 return JSON.stringify({
  c1:(c?c.textContent:'').trim(), c2:(c2?c2.textContent:'').trim(), line:line.replace(/\\s+/g,' ').trim(),
  power:atPower(), coins:S.coins, iron:S.res.iron, food:S.res.food, oil:S.res.oil,
  q:S.q.length, cf:window.__cf||0})})()"""

POWER = """(function(){var s=0;UNITS.forEach(function(u){s+=(AT.u[u.id]||0)*u.pw});return s})()"""

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--root', default=os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    ap.add_argument('--port', type=int, default=int(os.environ.get('GATEPORT', '9484')))
    a = ap.parse_args()
    root = os.path.abspath(a.root)

    # 2b. nothing in the build reads a supply off the need object any more
    src = open(os.path.join(root, 'index.html'), encoding='utf-8').read()
    need = re.search(r'function need50w\(\)\{[^\n]*', src)
    check('need50w() is defined', bool(need), bool(need))
    if need:
        body = need.group(0)
        check('need50w() returns power and gold only',
              'coins:cs.coins' in body and not re.search(r'\biron\b|\bfood\b|\boil\b', body), body[:160])
    check('no code reads a supply off the need object', not re.search(r'\bn\.(iron|food|oil)\b', src),
          re.findall(r'\bn\.(?:iron|food|oil)\b', src)[:3])

    srv = http.server.ThreadingHTTPServer(('127.0.0.1', a.port), functools.partial(H, directory=root))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    b = B(1280, 576)
    try:
        b.go('http://127.0.0.1:%d/index.html' % a.port, 6.0)
        b.ev("var s=document.getElementById('start');if(s)s.style.display='none';")
        # a native dialog would hang a headless press; stub it and prove it is never wanted
        b.ev("window.__cf=0;window.confirm=function(){window.__cf++;return true};window.alert=function(){window.__cf++};")
        b.ev("AT.iso='CAN';AT.u={};renderAttack()"); time.sleep(1.0)

        # 100 infantry, and the reason-for-war dialog answered the way a player answers it, so the press
        # runs the real deploy chain rather than stopping at a modal this gate is not about
        b.ev("S.cbok47=1;S.units.inf=Math.max(S.units.inf||0,1000);AT.u={inf:100};atUpd();updHUD();")
        time.sleep(.5)
        d = json.loads(b.ev(STATE) or '{}')
        check('the deployment screen opens with troops picked', d.get('power', 0) > 0, d.get('power'))

        # the expected charge: power added up here from the counts and the price list, then 1% of it
        power = b.ev(POWER)
        exp = int(math.ceil(power * 0.01)) if power else 0
        check('the power adds up to what the screen reports', power == d.get('power'), (power, d.get('power')))
        check('the expected charge is 1% of the power, rounded up', exp == 3, (power, exp))

        # 1. one figure on the line, and it is the charge
        nums = re.findall(r'\d+', d.get('c1', ''))
        check('the cost line prints exactly one figure', len(nums) == 1, d.get('c1'))
        check('that figure is the gold the engine charges', bool(nums) and int(nums[0]) == exp, (d.get('c1'), exp))
        check('the second cost slot is empty', d.get('c2') == '', d.get('c2'))

        # 2. no supply on the line
        low = (d.get('line') or '').lower()
        check('the line names no supply', not any(w in low for w in ('iron', 'food', 'oil')), d.get('line'))

        # 3. the dim is built from gold alone, both ways
        b.ev("window.__c=S.coins;S.coins=0;atUpd();"); time.sleep(.3)
        d0 = b.ev("""(function(){var g=document.getElementById('atgo');return {op:g.style.opacity,tt:g.title}})()""") or {}
        check('short of gold, the Attack button dims', d0.get('op') in ('0.5', '.5'), d0.get('op'))
        check('and its title says gold, not a supply',
              'gold' in (d0.get('tt') or '').lower()
              and not any(w in (d0.get('tt') or '').lower() for w in ('iron', 'food', 'oil')), d0.get('tt'))
        b.ev("S.coins=window.__c;atUpd();"); time.sleep(.3)
        d1 = b.ev("""(function(){var g=document.getElementById('atgo');return {op:g.style.opacity,tt:g.title}})()""") or {}
        check('with the gold in hand the button does not dim', d1.get('op') in ('', None), d1.get('op'))

        # 4. a real deployment through the real confirmation
        before = json.loads(b.ev(STATE) or '{}')
        check('the deployment is affordable before the press', before.get('coins', 0) >= exp, before.get('coins'))
        if press(b, RECT_ATGO, 'Attack button'):
            dlg = b.ev("""(function(){var d=document.querySelector('#f2 .dlg');
              return d?[].slice.call(d.querySelectorAll('.btn')).map(function(x){return (x.textContent||'').trim()}):null})()""")
            check('the Attack button opens the confirmation', bool(dlg), dlg)
            check('the confirmation offers Attack', bool(dlg) and 'Attack' in dlg, dlg)
            if press(b, RECT_MODAL_ATTACK, 'confirmation Attack'):
                after = json.loads(b.ev(STATE) or '{}')
                check('the order was queued', after.get('q', 0) == before.get('q', 0) + 1,
                      (before.get('q'), after.get('q')))
                check('gold is debited by the charge',
                      before.get('coins', 0) - after.get('coins', 0) == exp,
                      (before.get('coins'), after.get('coins'), exp))
                for k in ('iron', 'food', 'oil'):
                    check('%s is untouched by the deployment' % k, before.get(k) == after.get(k),
                          (before.get(k), after.get(k)))
                sup = b.ev("(function(){var it=S.q[S.q.length-1];return it&&it.t==='attack'?it.sup:'x'})()")
                check('the queued order carries no fuel demand', sup == 0, sup)

        # 5. no native dialog anywhere on this path
        cf = json.loads(b.ev(STATE) or '{}').get('cf') or 0
        check('no native dialog was raised', cf == 0, cf)
        try:
            b.shot('deploy-cost')
        except Exception as e:
            print('  note: screenshot not saved (%s)' % e)
    finally:
        b.close()
        srv.shutdown()

    print()
    if FAILS:
        print('FAIL %d of %d: %s' % (len(FAILS), CHECKS[0], '; '.join(FAILS))); return 1
    print('PASS deploy_cost: %d checks' % CHECKS[0]); return 0

if __name__ == '__main__':
    sys.exit(main())
