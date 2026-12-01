#!/bin/bash
# regression: the fixer's test hashes, run in parallel. usage: F=/tmp/idx.html ./regress.sh [hash...]
F=${F:-$HOME/w/strategy-game/index.html}
HS=${@:-flow audit t7 svt:EGY sim412 war47 dec24 tens27 reg411 sc9:EGY:300:auto}
n=0
for h in $HS; do n=$((n+1))
 ( r=$(google-chrome --headless=new --no-sandbox --disable-gpu --user-data-dir=/tmp/rg$n --window-size=844,477 --virtual-time-budget=${BUDGET:-40000} --enable-logging=stderr --v=0 --dump-dom "file://$F#$h" 2>&1 | grep -o 'AUDIT {"err":\[[^]]*\]' | head -1); echo "$h => ${r:-NO AUDIT LINE}" | cut -c1-200 ) &
done; wait
