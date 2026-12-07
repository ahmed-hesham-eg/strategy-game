#!/bin/sh
# usage: sh tests/bump.sh [build-id]
#
# No argument restamps to the wall clock; an argument restamps to that exact id, which is the sequence
# main uses (20261207680000, 20261207690000, 20261207700000, ...).
#
# The count guard is the point of this script: a restamp that drops a ?v= token leaves a page whose
# scripts are fetched from the previous build's cache, so the build half-loads. prem/inject.py refuses to
# write when its own rewrite would change the count; this checks the finished file too, because the
# BUILD50 step below rewrites index.html a second time.
set -e
BEFORE=$(grep -o '?v=' index.html | wc -l | tr -d ' ')
if [ -n "$1" ]; then
  python3 prem/inject.py --set "$1"
else
  python3 prem/inject.py --bump
fi
V=$(grep -o 'const VERSION="[0-9]*"' sw.js | grep -o '[0-9]*')
python3 - "$V" <<'PY'
import sys,re
v=sys.argv[1];h=open('index.html').read()
h=re.sub(r"window\.BUILD50=[^;]*;","window.BUILD50='%s';"%v,h,count=1)
open('index.html','w').write(h)
PY
# Every shipped script that carries a /*bld*/ marker must report the same build. index.html and sw.js are
# not enough: sw_gate fails the whole tree when one marker lags, and a lagging marker is also what made a
# hand-merged stamped bundle conflict in twenty-two files. This pass rewrites the markers and then proves
# no file was left behind.
python3 - "$V" <<'PY'
import sys, os, re
v = sys.argv[1]
MARK = re.compile(r'@(\d{14})')

def core_scripts():
    t = open('sw.js', encoding='utf-8').read()
    m = re.search(r'CORE\s*=\s*\[([\s\S]*?)\]', t)
    if not m:
        sys.stderr.write('bump.sh: sw.js has no CORE list to check markers against\n')
        sys.exit(1)
    names = re.findall(r'"([^"]+)"', m.group(1))
    return [n for n in names if n.endswith('.js')]

touched, bad, missing = [], [], []
for root, dirs, files in os.walk('.'):
    dirs[:] = [d for d in dirs if d not in ('.git', 'node_modules')]
    for f in files:
        if not f.endswith(('.js', '.css')):
            continue
        p = os.path.join(root, f)
        try:
            t = open(p, encoding='utf-8').read()
        except Exception as e:
            bad.append('%s unreadable (%s)' % (p, e))
            continue
        if '/*bld*/' not in t:
            continue
        out, hit = [], False
        for line in t.split('\n'):
            if '/*bld*/' in line:
                if not MARK.search(line):
                    bad.append('%s has a bld marker with no build string' % p)
                    continue
                nl = MARK.sub('@' + v, line)
                if nl != line:
                    hit = True
                line = nl
            out.append(line)
        new = '\n'.join(out)
        if hit:
            open(p, 'w', encoding='utf-8').write(new)
            touched.append(p)
        for m in MARK.finditer(new):
            if m.group(1) != v:
                bad.append('%s still says @%s' % (p, m.group(1)))

# every script the worker pre-caches must carry a marker at all (stylesheets cannot push to __B): a shipped file with no
# marker is the silent skip that let twenty scripts lag behind three restamps in a row.
for rel in core_scripts():
    p = './' + rel
    if not os.path.exists(p):
        continue
    if '/*bld*/' not in open(p, encoding='utf-8').read():
        missing.append(rel)

print('bld markers: rewrote %d files' % len(touched))
if missing:
    sys.stderr.write('bump.sh: shipped files with no bld marker: %s\n' % ', '.join(missing))
if bad:
    sys.stderr.write('bump.sh: markers not rewritten: %s\n' % ', '.join(bad))
if missing or bad:
    sys.exit(1)
PY
# a conflicted git apply can leave markers in a shipped file; never finish a restamp over one
if grep -rl -e '<<<<<<<' -e '>>>>>>>' --include='*.js' --include='*.css' --include='*.html' --include='*.md' . 2>/dev/null | grep -v '^./.git/' | head -5 | grep -q .; then
  echo "bump.sh: conflict markers in the tree, refusing to restamp:" >&2
  grep -rl -e '<<<<<<<' -e '>>>>>>>' --include='*.js' --include='*.css' --include='*.html' --include='*.md' . 2>/dev/null | grep -v '^./.git/' | head -5 >&2
  exit 1
fi
AFTER=$(grep -o '?v=' index.html | wc -l | tr -d ' ')
if [ "$AFTER" -lt "$BEFORE" ]; then
  echo "bump.sh: ?v= token count dropped $BEFORE -> $AFTER in index.html" >&2
  exit 1
fi
if [ "$(grep -o "?v=$V" index.html | wc -l | tr -d ' ')" -lt 1 ]; then
  echo "bump.sh: no ?v=$V token in index.html after the bump" >&2
  exit 1
fi
echo "bumped to $V, ?v= tokens $BEFORE -> $AFTER"
