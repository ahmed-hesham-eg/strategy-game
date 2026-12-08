import sys, os, time, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B, playable
GAME = os.path.abspath(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'index.html'))
MIX = ['Portugal','Turkey','Spain','France','Greece','Italy','Egypt','Saudi Arabia']
b = B(390, 844, 3)
try:
    b.go('file://%s' % GAME, 8); time.sleep(1.4)
    playable(b)
    b.ev("(function(){closeModal();S.speed=0;try{document.querySelectorAll('.modal,.mopen,#wel,.wel').forEach(function(e){e.style.display='none'})}catch(e){}return 1})()"); time.sleep(0.6)
    b.ev("(function(){V.k=0.13;V.x=0;V.y=0;clampV();measure();drawMap();return 1})()"); time.sleep(0.4)
    b.ev("(function(){var N=%s;N.forEach(function(n,i){mapPulse3((i%%2?'News: ':'Trade: ')+n)});return 1})()" % json.dumps(MIX)); time.sleep(0.5)
    print('PHONE chips=%s k=%s' % (b.ev("(window.__CHIPS3||[]).length"), b.ev("V.k")))
    b.shot('chips_phone_390_k013')
finally:
    b.close()
