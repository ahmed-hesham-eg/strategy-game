import sys,time
sys.path.insert(0,'/tmp/strategy-game/tests')
from cdp import B
b=B(1280,720,1); b.go('file:///tmp/strategy-game/index.html?r=9#x',4.5)
def clk(t): b.ev("(()=>{const e=[...document.querySelectorAll('#menu60 *,#intro60 *,#start *')].filter(x=>x.children.length===0||x.tagName==='BUTTON').find(x=>x.textContent.trim().toLowerCase()==='%s');if(e)e.click()})()"%t)
clk('new game'); time.sleep(.8); b.ev("document.querySelector('#nm60').value='T'")
clk('begin'); time.sleep(1.5); clk('skip'); time.sleep(1.5)
b.ev("S.pick&&beginGame('EGY')");time.sleep(2.5);b.ev("closeModal()");b.ev("setSpeed(1)");time.sleep(1)
b.ev("PREF22.lang='ar';lang22()");time.sleep(.5)
b.ev("openMail()");time.sleep(2);b.ev('document.getElementById("pz50").style.display="block"')
print(b.ev("[...document.querySelectorAll('body *')].filter(e=>/^Paused/.test(e.textContent.trim())&&!e.children.length).map(e=>e.id+'|'+e.textContent+'|'+getComputedStyle(e).left+getComputedStyle(e).bottom).join(' ;; ')"))
b.shot('pz53');print(b.ev("getComputedStyle(document.getElementById('pz50'),':after').content"));b.close()
