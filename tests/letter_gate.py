#!/usr/bin/env python3
"""letter_gate.py - the monthly State of the nation letter must never print "a further 0".

The letter compares the month's coin change with what the per-day income predicted.  The unseen
remainder (the part of the bend the ledger cannot explain) must only be named when there is one.

Three cases, driven through the real tickDay path at day 30:
  1. a ledger-only one-off payment that explains the bend  -> no "further" clause
  2. a ledgered payment plus an unledgered remainder       -> "a further 7.3k ... does not itemise"
  3. no ledger entry at all                                -> "Most of that came from trade ..."

Exit 0 = all three cases correct, 1 = a case is wrong.
"""
import sys, os, re, time, json, functools, http.server, threading, argparse

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from cdp import B

FN = r"""function(delta,one){
 P3.testGame('EGY');try{closeModal()}catch(e){};S.hoff=1;S.speed=0;
 var s=document.getElementById('start');if(s)s.style.display='none';
 S.day=29; S.sn22={day:1,coins:2000000,pop:S.pop,appr:S.appr};
 S.coins=2000000+delta;
 window.__oo22=one>0?[{d:25,amt:one}]:[];
 var n0=(S.inbox10||[]).length; try{tickDay()}catch(e){return {err:String(e&&e.message||e)}}
 var m=(S.inbox10||[]).slice(n0).find(function(x){return /State of the nation/.test(x.title||'')});
 if(!m)return {err:'no letter'};
 var d=document.createElement('div');d.innerHTML=m.body||'';
 return {text:d.textContent.replace(/\s+/g,' ').trim()}}"""

MULT = {'': 1, 'k': 1e3, 'M': 1e6, 'B': 1e9}


def num(x):
    if not x: return None
    m = re.match(r'([+-]?)([\d.]+)([kMB]?)', x)
    v = float(m.group(2))
    return (-v if m.group(1) == '-' else v) * MULT[m.group(3)]


def parse(t):
    pd = re.search(r'net income is ([+-]?[\d.]+[kMB]?) a day', t)
    dC = re.search(r'\(([+-][\d.]+[kMB]?) this month\)', t)
    return num(pd.group(1) if pd else None), num(dC.group(1) if dC else None)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--game', default=os.path.join(os.path.dirname(HERE), 'index.html'))
    a = ap.parse_args()
    root = os.path.dirname(os.path.abspath(a.game))

    class H(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *x): pass
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 8972), functools.partial(H, directory=root))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    os.environ['PORT'] = '9972'
    b = B(1280, 576, 1)
    fails = []

    def run(delta, one):
        r = b.ev("(function(){try{return (%s)(%d,%d)}catch(e){return {err:String(e&&e.message||e)}}})()"
                 % (FN, delta, one))
        if not isinstance(r, dict) or 'text' not in r:
            return None, None, r
        pd, dC = parse(r['text'])
        if pd is None or dC is None:
            return None, None, r
        return r['text'], dC - pd * 29, r

    def solve(target, one):
        d1, d2 = 0, -2000
        t, g1, _ = run(d1, one)
        if g1 is None: return None, None
        t, g2, _ = run(d2, one)
        if g2 is None: return None, None
        for _ in range(5):
            if abs(g2 - g1) < 1e-9: break
            slope = (g2 - g1) / (d2 - d1)
            d3 = int(round(d1 + (target - g1) / slope))
            t, g3, _ = run(d3, one)
            if g3 is None: return None, None
            if abs(g3 - target) < 0.5: return t, g3
            d1, g1, d2, g2 = d2, g2, d3, g3
        return t, g2

    try:
        b.go('http://127.0.0.1:8972/index.html', 3.5)
        for _ in range(25):
            if b.ev("!!(navigator.serviceWorker&&navigator.serviceWorker.controller)"): break
            time.sleep(0.4)

        CASES = [
            ('ledger-only 700 explains the bend', -700, 700,
             [('no further clause', lambda t: 'further' not in t),
              ('names the payment', lambda t: 'One-off payments of 700 this month pulled it the other way.' in t)]),
            ('ledgered 700 plus 7.3k unledgered', -8000, 700,
             [('names the further amount',
               lambda t: 'and a further 7.3k came from trade and other outflows this letter does not itemise.' in t)]),
            ('nothing in the ledger', -8000, 0,
             [('names trade only',
               lambda t: 'Most of that came from trade and other outflows this letter does not itemise.' in t)]),
        ]
        for name, target, one, checks in CASES:
            t, gap = solve(target, one)
            if t is None:
                fails.append('%s: the letter could not be produced' % name)
                print('%-38s FAIL no letter' % name); continue
            unexp = abs(gap) - one
            print('%-38s gap=%.2f unexp=%.2f' % (name, gap, unexp))
            print('   %s' % t[:230])
            if 'a further 0 ' in t or 'a further 0.' in t or 'a further 0 came' in t:
                fails.append('%s: the letter still prints "a further 0"' % name)
            for label, ok in checks:
                if not ok(t):
                    fails.append('%s: %s' % (name, label))
                    print('   -> FAIL %s' % label)
    finally:
        b.close(); srv.shutdown()

    print()
    if fails:
        print('LETTER GATE FAIL (%d)' % len(fails))
        for f in fails: print(' -', f)
        return 1
    print('LETTER GATE PASS (3 cases)')
    return 0


if __name__ == '__main__':
    sys.exit(main())
