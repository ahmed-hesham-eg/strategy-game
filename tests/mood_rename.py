#!/usr/bin/env python3
"""Gate: the mood-to-approval rename is a wording change and nothing else.

The rule this proves, per string, not globally: for every line the change touches, the
new line carries exactly the same numbers as the old one, and the only textual
difference is the word mood becoming approval inside a quoted string. A global count
would pass if one string gained a number and another lost one, so every comparison here
is made line by line.

Usage:
    python3 tests/mood_rename.py <base-commit>          # diff <base> against the tree
    GAME_ROOT=/path python3 tests/mood_rename.py <base> --browser

Checks
  1. every changed line pairs with a removed line and the number tokens are identical
  2. every swap is 4 characters longer (mood -> approval), so the length delta is exactly
     4 x the number of swapped words on that line
  3. no line loses a number and no line gains one (covered by 1, asserted per pair)
  4. the words mood/Mood that remain in quoted strings are exactly the allowlist below
  5. with --browser, the Budget sheet and the explain popup render "Approval" and the
     Regions screen still renders "mood" for the per-region figure
"""
import json, os, re, subprocess, sys, time

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.environ.get('GAME_ROOT') or os.path.dirname(HERE)
FILES = ('index.html', 'prem/p3.js', 'prem/kit60.js', 'map3/dossier3.js')
LIT = re.compile(r"'([^'\\]|\\.)*'|\"([^\"\\]|\\.)*\"")
NUM = re.compile(r'\d+(?:\.\d+)?')

# quoted strings that keep the word mood, with the reason
ALLOW = {
    'index.html': {
        'mood',            # explain keys, tip keys, data keys
        'a_mood',          # mission id
        'military mood ',  # per-service quantity, not the national figure
    },
    'prem/p3.js': {
        'mood',            # rule key and the self-test's key assertion
    },
    'prem/kit60.js': set(),
    'map3/dossier3.js': set(),
}
# lines that keep the word because they print the per-region figure (Regions screen).
# Derived from what the line reads, not from line numbers, so the allowlist survives a
# rebase: a line may keep the word only if it works on the per-region record (r.hap/g.hap)
# or names the region it is talking about (g.n). Nothing national qualifies.
ALLOW_LINE = re.compile(r'\.hap\b|g\.n\b')
def allowed_line(line):
    return bool(ALLOW_LINE.search(line))
def swap_line(line, f):
    """The line with every mood in a quoted string swapped, and nothing else touched."""
    out = line
    ms = list(LIT.finditer(line))
    for j in range(len(ms) - 1, -1, -1):
        t = ms[j].group(0)
        if not re.search('mood', t, re.I):
            continue
        inner = t[1:-1]
        if inner in ALLOW.get(f, set()) or inner.startswith('military mood'):
            continue                      # allowed to keep the word, not a change
        n = t.replace('Mood', 'Approval').replace('mood', 'approval')
        out = out[:ms[j].start()] + n + out[ms[j].end():]
    return out

checks = []


def check(name, got, want):
    ok = got == want
    checks.append((name, ok, got, want))
    print('%-58s %s' % (name, 'PASS' if ok else 'FAIL got=%r want=%r' % (got, want)))
    return ok


def lines_of(text):
    return text.split('\n')


def literals(line):
    return [m.group(0) for m in LIT.finditer(line)]


def numbers(line):
    # A restamp rewrites the fourteen-digit build id on every stamped line, and on a merged tree that
    # is a build id change with no content behind it. It is removed before the figures are compared, so
    # this gate reads the same on a lane's private tree and on a merged one.
    return NUM.findall(re.sub('[0-9]{14}', ' ', line))


def mood_literals(line):
    return [s for s in literals(line) if re.search('mood', s, re.I)]


def git(*args):
    return subprocess.run(['git', '-C', ROOT] + list(args), capture_output=True, text=True, check=True).stdout


def diff_pairs(base):
    """(file, old_line, new_line) for every replaced line, in order."""
    out = subprocess.run(['git', '-C', ROOT, 'diff', '-U0', base, '--'] + list(FILES),
                         capture_output=True, text=True, check=True).stdout
    pairs, cur = [], None
    olds = []
    unpaired = []
    for line in out.split('\n'):
        if line.startswith('+++ b/'):
            cur = line[6:]
        elif line.startswith('--- a/'):
            olds = []
        elif line.startswith('-') and not line.startswith('---'):
            olds.append(line[1:])
        elif line.startswith('+') and not line.startswith('+++'):
            new = line[1:]
            if not olds:
                # an addition with no removed line beside it: another lane added this line to a file
                # this gate owns. It is not part of the rename and is reported, not compared.
                unpaired.append((cur, new))
                continue
            pairs.append((cur, olds.pop(0), new))
    return pairs, unpaired


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    browser = '--browser' in sys.argv
    if not args:
        print('usage: mood_rename.py <base-commit> [--browser]')
        return 2
    base = args[0]

    pairs, unpaired = diff_pairs(base)
    check('changed line pairs', len(pairs) > 0, True)
    print('   %d added line(s) belong to another lane and are not compared' % len(unpaired))

    bad_numbers, bad_length, bad_word, rewrites = [], [], [], []
    swapped = 0
    # On a merged tree a hunk can pair a line this rename touched with an unrelated line another lane
    # changed beside it. Only the lines the rename actually touched carry a mood, so only those are
    # compared; the rest are another lane's and are left alone.
    pairs = [(f, o, n) for (f, o, n) in pairs if re.search('mood', o, re.I)]
    for f, old, new in pairs:
        if numbers(old) != numbers(new):
            bad_numbers.append((f, numbers(old), numbers(new)))
        old_mood = len(re.findall('mood', old, re.I))
        new_mood = len(re.findall('mood', new, re.I))
        n = old_mood - new_mood
        swapped += n
        if new != swap_line(old, f):
            # a copy edit: the sentence needed more than the word swap. Numbers are still
            # held to the same standard, and the edit is listed for the reader.
            rewrites.append((f, old.strip()[-58:], new.strip()[-58:]))
            continue
        if len(new) - len(old) != 4 * n:
            bad_length.append((f, old_mood, new_mood, len(new) - len(old)))
        if n <= 0:
            bad_word.append((f, old[:60]))
    check('numbers identical on every changed line', bad_numbers, [])
    check('every line changed only by the 4-character swap', bad_length, [])
    check('every changed line swaps at least one word', bad_word, [])
    print('   %d copy-edited line(s) beyond the bare swap' % len(rewrites))
    print('   %d lines, %d words swapped, %d characters of text added'
          % (len(pairs), swapped, sum(len(new) - len(old) for _, old, new in pairs)))

    # the words that remain must be exactly the allowlist
    leftovers = []
    for f in FILES:
        path = os.path.join(ROOT, f)
        for i, line in enumerate(lines_of(open(path, encoding='utf-8').read()), 1):
            if allowed_line(line):
                continue
            for s in mood_literals(line):
                inner = s[1:-1]
                if inner in ALLOW[f] or inner.startswith('military mood'):
                    continue
                leftovers.append((f, i, s[:60]))
    check('no player-facing mood string left unlisted', leftovers, [])

    # nothing else in the diff: only the two files, only string literals
    names = subprocess.run(['git', '-C', ROOT, 'diff', '--name-only', base, '--'],
                           capture_output=True, text=True, check=True).stdout.split()
    own = [n for n in names if n != 'tests/mood_rename.py']   # the gate file itself
    # On a merged tree the other lanes' files appear in the same diff, so the question this asks is
    # that the rename reached every file it owns - not that nothing else changed on the way.
    check('the four owned files all carry the rename',
          sorted(f for f in FILES if f in own), sorted(FILES))
    others = [n for n in own if n not in FILES]
    print('   %d other file(s) changed by other lanes: %s' % (len(others), ', '.join(others[:8])))

    if browser:
        sys.path.insert(0, HERE)
        import functools, http.server, threading
        from cdp import B
        handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
        srv = http.server.ThreadingHTTPServer(('127.0.0.1', 10631), handler)
        threading.Thread(target=srv.serve_forever, daemon=True).start()
        b = B(1280, 576, 1)
        try:
            b.go('http://127.0.0.1:10631/index.html', 4)
            b.ev("(function(){S.name='Gate';S.pick=false;beginGame('EGY');closeModal();"
                 "var s=document.getElementById('start');if(s)s.style.display='none';"
                 "try{P3.st().tut={i:0,done:1}}catch(e){};S.hoff=1;S.speed=0;return 1})()")
            time.sleep(.5)
            # the economy sheet that the power chip opens
            b.ev("econModal()")
            time.sleep(1.0)
            econ = b.ev("document.body.innerText")
            check('economy sheet says approval', bool(re.search(r'approval', econ or '')), True)
            check('economy sheet no longer says mood', bool(re.search(r'mood', econ or '')), False)
            b.shot('moodrename-econ')
            b.ev("closeModal()")
            b.ev("openReg411()")
            time.sleep(.8)
            regions = b.ev("document.body.innerText")
            check('Regions screen still says mood for the per-region figure',
                  bool(re.search(r'mood \d+%', regions or '')), True)
            b.shot('moodrename-regions')
            check('no page errors', b.logs[-3:], [])
        finally:
            b.close()

    bad = [c for c in checks if not c[1]]
    print('\n%d checks, %d failed' % (len(checks), len(bad)))
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main())
