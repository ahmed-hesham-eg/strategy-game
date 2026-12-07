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
