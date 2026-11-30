import sys,time
sys.path.insert(0,'/tmp/strategy-game/tests')
from cdp import B
b=B(1280,720,1); b.go('file:///tmp/strategy-game/index.html?r=9#x',4.5)
def clk(t): b.ev("(()=>{const e=[...document.querySelectorAll('#menu60 *,#intro60 *,#start *')].filter(x=>x.children.length===0||x.tagName==='BUTTON').find(x=>x.textContent.trim().toLowerCase()==='%s');if(e)e.click()})()"%t)
clk('new game'); time.sleep(.8); b.ev("document.querySelector('#nm60').value='T'")
clk('begin'); time.sleep(1.5); clk('skip'); time.sleep(1.5)
b.ev("S.pick&&beginGame('FIN')");time.sleep(2.5);b.ev("closeModal();setSpeed(0)");time.sleep(2)
print('EN',b.ev("openResearch();[...document.querySelectorAll('.rstrip')].map(e=>e.innerHTML).join(' || ')"))
b.ev("PREF22.lang='ar';lang22();closeModal();openResearch()");time.sleep(1.5)
print('AR',b.ev("[...document.querySelectorAll('.rstrip')].map(e=>e.innerText).join(' || ')"));b.shot('research-dur-ar');b.close()
