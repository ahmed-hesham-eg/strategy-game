import sys,time
sys.path.insert(0,'/tmp/strategy-game/tests')
from cdp import B
b=B(900,720,1); b.go('file:///tmp/strategy-game/index.html?r=9#x',4.5)
b.ev("S.name='T';S.pick=false;beginGame('DEU');closeModal();closeModal();setSpeed(0);document.querySelectorAll('.l4mom').forEach(e=>e.style.display='none');PREF22.lang='ar';lang22()");time.sleep(1)
b.ev("document.querySelectorAll('#menu60,#intro60,#start,.dlg,#p3tut,.p3card').forEach(e=>e.style.display='none')");b.ev("S.t27={iso:'RUS',d0:S.day-10,dl:15,st:2}");b.ev("try{tick27&&tick27()}catch(e){}")
time.sleep(2)
print(b.ev("(document.getElementById('ten27')||{}).textContent"))
b.shot('ban57')
b.ev("S.t27={iso:'PRK',d0:S.day-10,dl:20,st:1}");time.sleep(2.5)
print(b.ev("(document.getElementById('ten27')||{}).textContent"))
b.shot('ban57b')
b.close()
