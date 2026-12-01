#!/bin/bash
# usage: run.sh HASH [W H] [shotname] -> prints AUDIT/P3 lines (console or DOM pre); optional screenshot /tmp/p3shots/NAME.png
F=${F:-$HOME/w/strategy-game/index.html}
W=${2:-844}; H=${3:-390}; mkdir -p /tmp/p3shots
B="--headless=new --no-sandbox --disable-gpu --hide-scrollbars --window-size=$W,$((H+87)) --virtual-time-budget=${BUDGET:-12000}"
if [ -n "$4" ]; then google-chrome $B --screenshot=/tmp/p3shots/raw_$4.png "file://$F#$1" >/dev/null 2>&1; python3 -c "
from PIL import Image
im=Image.open('/tmp/p3shots/raw_$4.png'); im.crop((0,0,$W,$H)).save('/tmp/p3shots/$4.png')"; fi
google-chrome $B --enable-logging=stderr --v=0 --dump-dom "file://$F#$1" 2>/tmp/p3err.txt | grep -E "^(AUDIT|WAR|P3T)" | cut -c1-1800
grep -E "CONSOLE.*(AUDIT|P3T)|Uncaught" /tmp/p3err.txt | sed 's/.*CONSOLE[^"]*"//' | cut -c1-1800
