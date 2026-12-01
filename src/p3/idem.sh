#!/bin/bash
# inject twice (and on a copy of the live page): output must be byte-identical and the page must boot (flow test, err:[])
set -e
cd "$(dirname "$0")/../.."
cp index.html /tmp/idem1.html; python3 src/p3/inject.py /tmp/idem1.html >/dev/null
cp /tmp/idem1.html /tmp/idem2.html; python3 src/p3/inject.py /tmp/idem2.html >/dev/null
python3 src/p3/inject.py /tmp/idem2.html >/dev/null
cmp /tmp/idem1.html /tmp/idem2.html && echo "IDEMPOTENT byte-identical"
[ "$(grep -c 'const UF=(function' /tmp/idem2.html)" = "1" ] && echo "UF once"
F=/tmp/idem2.html ./src/p3/run.sh p3t30 2>&1 | grep -o '"err":\[[^]]*\]' | head -1
