import sys,time,json
sys.path.insert(0,'/tmp/strategy-game/tests')
from cdp import B
b=B(900,720,1); b.go('file:///tmp/strategy-game/index.html?r=9#x',4.5)
b.ev("S.name='T';S.pick=false;beginGame('DEU');closeModal();closeModal();setSpeed(0)")
b.ev("window.__w=[];const o=wnews;wnews=function(t){__w.push(t);return o(t)}")
b.ev("for(let i=0;i<70;i++){try{tickDay()}catch(e){__w.push('ERR '+e)}}")
b.ev("PREF22.lang='ar';lang22()")
print(b.ev("[...new Set(__w.map(t=>t.replace(/[0-9]+/g,'N')))].map(t=>AR4tu(t)||'<NULL> '+t).filter(x=>/<NULL>|[A-Za-z]{4,}/.test(x)).join('\\n')"))
print(b.ev("[...new Set(__w.map(t=>t.replace(/[0-9]+/g,'N')))].slice(0,6).map(t=>AR4tu(t)).join('\\n')"))
b.close()
