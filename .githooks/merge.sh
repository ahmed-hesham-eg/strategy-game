#!/bin/bash
# merge.sh TIP - merge a lane tip, resolve index.html/sw.js to theirs, rebuild, gate-check markers
set -e; cd /downloads/repo; T=$1
git merge --no-ff --no-commit "$T" || true
if git ls-files -u | grep -q .; then git checkout --theirs index.html sw.js 2>/dev/null || true; git add index.html sw.js; fi
if grep -nE "^(<<<<<<<|>>>>>>>)$" index.html sw.js | head -1 | grep -q .; then echo "MARKERS STILL PRESENT - abort"; exit 2; fi
python3 src/lane4/inject.py; python3 src/p3/inject.py index.html; python3 prem/inject.py --bump; bash tests/bump.sh
git add index.html sw.js; grep -c "const UF=(function" index.html; grep -c "<script id=\"p3\"" index.html
echo READY-TO-COMMIT
