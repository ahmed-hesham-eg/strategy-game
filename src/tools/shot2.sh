#!/bin/bash
# usage: shot.sh name hash W H
google-chrome --headless=new --no-sandbox --disable-gpu --hide-scrollbars --enable-logging=stderr --v=0 --window-size=$3,$4 --virtual-time-budget=12000 --screenshot=/downloads/pg/shots/$1.png "file:///downloads/pg/game.html#$2" 2>&1 | grep -i -E "CONSOLE|Uncaught" | head -5
