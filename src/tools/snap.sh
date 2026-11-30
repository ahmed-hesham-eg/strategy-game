#!/bin/bash
# snap.sh name hash W H [budget]  -> real viewport WxH (headless adds 87px chrome; crop)
H2=$(( $4 + 87 ))
google-chrome --headless=new --no-sandbox --disable-gpu --hide-scrollbars --enable-logging=stderr --v=0 --window-size=$3,$H2 --virtual-time-budget=${5:-9000} --screenshot=/tmp/_raw.png "file:///downloads/pg/game_t.html#$2" 2>&1 | grep -i -E "Uncaught" | head -5
python3 -c "
from PIL import Image
im=Image.open('/tmp/_raw.png'); print(im.size); im.crop((0,0,$3,$4)).save('/downloads/pg/shots/$1.png')"
