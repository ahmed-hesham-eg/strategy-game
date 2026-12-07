#!/usr/bin/env python3
"""tests.py - run the in-page hash gates and say, in words, whether each one passed.

G8 (testinfra, in-page gates with no readable result). This runner is the one the test README tells you to
use, and it was the worst case of the pattern: it printed the hash and then either the raw AUDIT blob or
"NO AUDIT: ..." and exited 0 whatever happened. A hash whose audit reported errors and a hash that passed
were the same outcome to a reader and to any automation, so the runner could not fail.

What it prints now, one line per hash:
  flow: PASS - the in-page audit reported no errors
  flow: FAIL - the in-page audit reported: ["..."]
  flow: FAIL - no AUDIT result after 50s; the page printed: "..."
followed by the raw AUDIT line (kept, so a failure can be read in full) and any console exceptions as a
warning. Console exceptions are printed but do not fail a hash: browser_gate.py has always treated them as
noise and this runner keeps that pass condition, so the two do not disagree about the same page.

Usage: GAME=/path/to/index.html python3 tests/tests.py flow audit countries [--game FILE] [--wait 2]
Exit: 0 = every hash passed, 1 = at least one hash failed or reported no result, 2 = the page could not be
loaded at all.
"""
import sys, os, time, json, argparse, re

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B

ap = argparse.ArgumentParser()
ap.add_argument('hashes', nargs='+', help='hash gates to run, e.g. flow audit t7 svt:EGY sim412 countries')
ap.add_argument('--game', default=os.environ.get('GAME', 'index.html'),
                help='path to the built game (default: $GAME, else ./index.html)')
ap.add_argument('--wait', type=float, default=2.0, help='seconds between reads of the page')
ap.add_argument('--timeout', type=float, default=50.0, help='seconds to wait for an AUDIT result')
ap.add_argument('--w', type=int, default=844)
ap.add_argument('--h', type=int, default=390)
a = ap.parse_args()

GAME = os.path.abspath(a.game)
if not os.path.exists(GAME):
    print('tests.py: FAIL the game file does not exist: %s' % GAME)
    sys.exit(2)

fails = 0


def say(ok, msg):
    global fails
    print(('ok   ' if ok else 'FAIL ') + msg, flush=True)
    if not ok:
        fails += 1


def read_audit(b, timeout):
    """the AUDIT line from the page, from a <pre> or from the console, or '' if none appears in time"""
    t0 = time.time()
    while time.time() - t0 < timeout:
        time.sleep(a.wait)
        r = b.ev('Array.from(document.querySelectorAll("pre")).map(p=>p.textContent).join("\\n")')
        if r and 'AUDIT' in str(r):
            return str(r)
        con = [c for c in b.console if re.match(r'^(AUDIT|[A-Z][A-Z0-9]{3,9}) \{', c)]
        if con:
            return '\n'.join(con)
    return ''



def audit_object(text):
    """the JSON object on the AUDIT line, decoded whole, or (None, why not).

    The old runner matched `AUDIT (\\{.*?\\})`, which stops at the first closing brace: on a nested audit such
    as flow's that is not JSON at all, and it never parsed it, so the truncation never showed. raw_decode
    reads the whole object and stops at the end of it, whatever follows on the line."""
    i = text.find('AUDIT ')
    if i < 0:
        return None, 'no AUDIT result after the wait'
    rest = text[i + len('AUDIT '):]
    try:
        obj, _ = json.JSONDecoder().raw_decode(rest)
    except Exception as e:
        return None, 'the AUDIT line does not parse (%s): %s' % (e, rest[:200])
    if not isinstance(obj, dict):
        return None, 'the AUDIT line is not an object: %s' % rest[:200]
    return obj, ''


for h in a.hashes:
    b = B(a.w, a.h, 1)
    try:
        b.go('file://' + GAME + '#' + h, 2)
        if h == 'countries':
            ref = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),
                                              'ref_countries.json')))
            js = ("(()=>{const ref=%s;const err=[];Object.keys(ref).forEach(i=>{const c=CD[i];"
                  "if(!c){err.push(i+' missing');return}if(c.cap!==ref[i].cap)err.push(i+' cap: '+c.cap+' != '+ref[i].cap);"
                  "if(c.flag!==ref[i].flag)err.push(i+' flag drift')});"
                  "Object.keys(CD).forEach(i=>{if(!ref[i])err.push(i+' not in reference')});"
                  "const gray=Object.keys(CD).filter(i=>flagInner(CD[i].flag).includes('#888'));"
                  "if(gray.length)err.push('unrenderable flags: '+gray.join(','));"
                  "return JSON.stringify({err:err,n:Object.keys(ref).length})})()"
                  % json.dumps(ref, ensure_ascii=False))
            raw = b.ev(js)
            data = json.loads(raw) if isinstance(raw, str) else {'err': ['the page returned %r' % (raw,)]}
            err = data.get('err')
            say(not err, 'countries: %s - %s countries against tests/ref_countries.json%s'
                % ('PASS' if not err else 'FAIL', data.get('n'), '' if not err else ', errors: %s' % json.dumps(err)[:400]))
        else:
            out = read_audit(b, a.timeout)
            obj, why = audit_object(out)
            if obj is None:
                say(False, '%s: FAIL - %s; the page printed: %s'
                    % (h, why, (out or '(nothing)')[:200].replace('\n', ' ')))
            else:
                err = obj.get('err')
                if not err and isinstance(obj.get('ok'), bool) and obj['ok'] is False:
                    err = obj
                say(not err, '%s: %s - the in-page audit reported %s'
                    % (h, 'PASS' if not err else 'FAIL',
                       'no errors' if not err else 'errors: %s' % json.dumps(err)[:400]))
                print('     AUDIT %s' % json.dumps(obj)[:900])
        if b.logs:
            print('     console exceptions (a warning, not a failure): %s' % (b.logs[:2],))
    finally:
        b.close()

print('TESTS %s (%d of %d hash gate(s) failing)' % ('PASS' if not fails else 'FAIL', fails, len(a.hashes)))
sys.exit(0 if not fails else 1)
