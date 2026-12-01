#!/usr/bin/env python3
# Browser gate: open file://GAME#<hash> for each hash, read the in-page AUDIT result.
# Usage: python3 tests/browser_gate.py --game /downloads/repo/index.html --hashes pf12 chain9 ...
import sys, os, time, json, argparse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B

ap = argparse.ArgumentParser()
ap.add_argument('--game', required=True)
ap.add_argument('--hashes', nargs='+', required=True)
ap.add_argument('--wait', type=float, default=8)
args = ap.parse_args()

os.makedirs('/downloads/pg/shots', exist_ok=True)
fails = 0
for h in args.hashes:
    b = B(844, 390, 1)
    try:
        b.go('file://%s#%s' % (args.game, h), wait=2)
        out = None
        t0 = time.time()
        while time.time() - t0 < args.wait + 20:
            con=[c for c in b.console if __import__('re').match(r'^[A-Z][A-Z0-9]{3,9} \{', c)]
            if con: out = con[-1]
            else: out = None
            if out is None: out = b.ev("(()=>{const p=[...document.querySelectorAll('pre')].find(e=>/^(AUDIT|[A-Z][A-Z0-9]{3,9}) \\{/.test((e.textContent||'').trim()));return p?p.textContent:null})()")
            if out: break
            time.sleep(1)
        if out is None:
            print('%s: NO AUDIT RESULT (timeout)' % h)
            fails += 1
        else:
            try:
                first = out.split('\n')[0]
                data = json.loads(first[first.index(' {') + 1:])
                err = data.get('err')
                if not err and isinstance(data.get('ok'), bool):
                    err = None if data['ok'] else data
            except Exception:
                err = out
            if err:
                print('%s: FAIL %s' % (h, err if isinstance(err, str) else json.dumps(err)))
                fails += 1
            else:
                print('%s: PASS' % h)
        if b.logs:
            print('  console exceptions:', b.logs[:3])
    finally:
        b.close()
sys.exit(1 if fails else 0)
