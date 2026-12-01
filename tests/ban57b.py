import sys,time
sys.path.insert(0,'/tmp/strategy-game/tests')
from cdp import B
b=B(390,844,1); b.go('file:///tmp/strategy-game/index.html?r=9#x',4.5)
b.ev("S.name='T';S.pick=false;beginGame('DEU');closeModal();closeModal();setSpeed(0);document.querySelectorAll('#menu60,#intro60,#start,.p3card,#p3tut,.l4mom').forEach(e=>e.style.display='none');PREF22.lang='ar';lang22()");time.sleep(1)
b.ev("for(let i=0;i<6;i++){tickDay()}");time.sleep(2.5)
print(repr(b.ev("(document.getElementById('ten27')||{}).textContent")))
b.shot('ban57c')
b.ev("S.scene9.id='x';S.scene9.tk=S.scene9.tk||{}");
b.close()
