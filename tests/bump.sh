#!/bin/sh
# usage: sh tests/bump.sh   (run at repo root) bumps sw.js version and writes the same id into index.html as BUILD50
python3 prem/inject.py --bump
V=$(grep -o 'const VERSION="[0-9]*"' sw.js | grep -o '[0-9]*')
python3 - "$V" <<'PY'
import sys,re
v=sys.argv[1];h=open('index.html').read()
h=re.sub(r"window\.BUILD50=[^;]*;","window.BUILD50='%s';"%v,h,count=1)
open('index.html','w').write(h)
PY
