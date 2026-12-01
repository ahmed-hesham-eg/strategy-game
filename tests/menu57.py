import sys,time
sys.path.insert(0,'/tmp/strategy-game/tests')
from cdp import B
b=B(900,720,1); b.go('file:///tmp/strategy-game/index.html?r=9#x',4.5)
b.ev("S.name='T';S.pick=false;beginGame('FIN');closeModal();closeModal();setSpeed(0);PREF22.lang='ar';lang22()");time.sleep(1)
b.ev("openMenu()");time.sleep(1.2)
b.shot('menu57')
print(b.ev("[...document.querySelectorAll('.dlg *')].filter(e=>e.children.length==0&&/[A-Za-z]{3,}/.test(e.textContent)).map(e=>e.textContent.trim()).join(' | ')"))
b.ev("P3.hub&&P3.hub()")
b.close()
