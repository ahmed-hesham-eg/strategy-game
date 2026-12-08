import sys, os, time, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B, playable
GAME = os.path.abspath(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'index.html'))
b = B(1600, 720, 1)
try:
    b.go('file://%s' % GAME, 8); time.sleep(1.3)
    playable(b)
    b.ev("(function(){closeModal();S.speed=0;return 1})()"); time.sleep(0.4)
    print('T1', b.ev("(function(){return JSON.stringify({mp:typeof mapPulse3, cv:!!document.getElementById('anim3'), txt:document.querySelectorAll('#map text').length, ovg:document.querySelectorAll('#ov g[data-i]').length, fl:document.querySelectorAll('#ov g[data-i]>svg').length, W:typeof W==='undefined'?null:W, H:typeof H==='undefined'?null:H, k:V.k})})()"))
    b.ev("(function(){V.k=0.13;V.x=0;V.y=0;clampV();measure();drawMap();return 1})()"); time.sleep(0.4)
    print('T2', b.ev("(function(){return JSON.stringify({W:W,H:H,k:V.k,cv:document.getElementById('anim3')?[document.getElementById('anim3').width,document.getElementById('anim3').height]:null})})()"))
    b.ev("(function(){['Portugal','Turkey','Spain','France','Greece','Italy','Egypt','Saudi Arabia'].forEach(function(n,i){mapPulse3((i%2?'News: ':'Trade: ')+n)});return 1})()"); time.sleep(0.6)
    print('T3', b.ev("(function(){return JSON.stringify({pulses:pulses.length, chips:(window.__CHIPS3||[]).length, first:(window.__CHIPS3||[])[0]||null})})()"))
    print('T4', b.ev("(function(){var cv=document.getElementById('anim3');if(!cv)return JSON.stringify({err:'no canvas'});var cr=cv.getBoundingClientRect();return JSON.stringify({rect:[cr.left,cr.top,cr.width,cr.height],names:document.querySelectorAll('#map text').length})})()"))
finally:
    b.close()
