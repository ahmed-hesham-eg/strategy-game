import sys,time
sys.path.insert(0,'/tmp/strategy-game/tests')
from cdp import B
b=B(1280,720,1); b.go('file:///tmp/strategy-game/index.html?r=9#x',4.5)
def clk(t): b.ev("(()=>{const e=[...document.querySelectorAll('#menu60 *,#intro60 *,#start *')].filter(x=>x.children.length===0||x.tagName==='BUTTON').find(x=>x.textContent.trim().toLowerCase()==='%s');if(e)e.click()})()"%t)
clk('new game'); time.sleep(.8); b.ev("document.querySelector('#nm60').value='T'")
clk('begin'); time.sleep(1.5); clk('skip'); time.sleep(1.5)
b.ev("S.pick&&beginGame('HRV')");time.sleep(2.5);b.ev("closeModal()");b.ev("closeModal();setSpeed(0)");time.sleep(1)
b.ev("PREF22.lang='ar';lang22()");time.sleep(.5)

b.ev("PREF22.lang='ar';lang22()")
print(b.ev("(()=>{const m=S.inbox10;S.scene9={id:'x',d0:S.day};const ev=EVENTS&&EVENTS[0];inbox10({cat:'economy',title:'Test event',from:'Advisor',ev:ev&&ev.id,body:'<p class=pt>x</p>'});S.scene9={id:ev&&ev.id,d0:S.day};return openMail()||1})()"))
time.sleep(1);b.shot('reply53')
print(b.ev("[...document.querySelectorAll('.mdl *')].filter(e=>/Reply|يلزم/.test(e.textContent)&&!e.children.length).map(e=>e.textContent).join(' | ')"))
b.close()
