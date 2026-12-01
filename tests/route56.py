import sys,time,json
sys.path.insert(0,'/tmp/strategy-game/tests')
from cdp import B
b=B(1280,720,1); b.go('file:///tmp/strategy-game/index.html?r=9#x',4.5)
def clk(t): b.ev("(()=>{const e=[...document.querySelectorAll('#menu60 *,#intro60 *,#start *')].filter(x=>x.children.length===0||x.tagName==='BUTTON').find(x=>x.textContent.trim().toLowerCase()==='%s');if(e)e.click()})()"%t)
clk('new game'); time.sleep(.8); b.ev("document.querySelector('#nm60').value='T'")
clk('begin'); time.sleep(1.5); clk('skip'); time.sleep(1.5)
b.ev("S.pick&&beginGame('MEX')");time.sleep(2.5);b.ev("closeModal();closeModal();setSpeed(0)")
b.ev("PREF22.lang='ar';lang22()");time.sleep(.8)
b.ev("RT.length=0;RT.push({a:'MEX',b:'VGB',kind:'trade',res:'wood',deal:{since:5,until:S.day+160,qty:120,price:9,why:'British Virgin Is. lacks Wood.'}});routeInfo(0)");time.sleep(1.2)
print(b.ev("document.querySelector('.mdl,.dlg').innerText.replace(/\\n/g,' / ')"));b.shot('route56')
b.close()
