import sys,time,re
sys.path.insert(0,'/tmp/strategy-game/tests')
from cdp import B
b=B(1280,720,1); b.go('file:///tmp/strategy-game/index.html?r=9#x',4.5)
def clk(t): b.ev("(()=>{const e=[...document.querySelectorAll('#menu60 *,#intro60 *,#start *')].filter(x=>x.children.length===0||x.tagName==='BUTTON').find(x=>x.textContent.trim().toLowerCase()==='%s');if(e)e.click()})()"%t)
clk('new game'); time.sleep(.8); b.ev("document.querySelector('#nm60').value='T'")
clk('begin'); time.sleep(1.5); clk('skip'); time.sleep(1.5)


import json
L=json.load(open('/tmp/lits.json'));keys=list(L)
b.ev("S.pick&&beginGame('SAU')");time.sleep(2.5);b.ev("closeModal();closeModal();setSpeed(0)")
b.ev("PREF22.lang='ar';lang22()");time.sleep(.8)


b.ev("""(()=>{const e=EV410[0];inbox10({cat:'politics',title:e.t,from:'Interior Minister',body:'<p class="pt" style="font-size:12px">'+e.b+' Choose in 10 days or the answer is to wait.</p><div style="display:grid;gap:6px">'+e.o.map(o=>'<div class="btn gold" onclick="evAct410(\\''+o[1]+'\\')">'+o[0]+'</div>').join('')+'</div>'});S.mtab11='all';S.msel11=0;openMail(0)})()""");time.sleep(1.2)
print(b.ev("document.querySelector('.mdl').innerText.replace(/\\n+/g,' / ')"))
b.shot('strike54')
b.ev("closeModal();tradeWith50('IRN')") 
b.ev("W().r.push({kind:'embargo',a:MY,b:'IRN'});tradeWith50('IRN')");time.sleep(.6)
print(b.ev("document.querySelector('#newsbar span').textContent"))
b.ev("toast('Time is paused while a window is open. Close it to resume.')");time.sleep(.5)
print(b.ev("document.querySelector('#newsbar span').textContent"))
b.close()
