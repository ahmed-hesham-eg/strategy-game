import sys,time
sys.path.insert(0,'/tmp/strategy-game/tests')
from cdp import B
b=B(1280,720,1); b.go('file:///tmp/strategy-game/index.html?r=9#x',4.5)
def clk(t): b.ev("(()=>{const e=[...document.querySelectorAll('#menu60 *,#intro60 *,#start *')].filter(x=>x.children.length===0||x.tagName==='BUTTON').find(x=>x.textContent.trim().toLowerCase()==='%s');if(e)e.click()})()"%t)
clk('new game'); time.sleep(.8); b.ev("document.querySelector('#nm60').value='T'")
clk('begin'); time.sleep(1.5); clk('skip'); time.sleep(1.5)
b.ev("S.pick&&beginGame('HRV')");time.sleep(2.5);b.ev("closeModal()");b.ev("closeModal();setSpeed(0)");time.sleep(1)
b.ev("PREF22.lang='ar';lang22()");time.sleep(.5)
b.ev("openCountry34('id')");time.sleep(1.2)
print(b.ev("document.querySelector('.mdl').innerText.slice(0,500)"));b.shot('ctry53')
b.ev("closeModal();S.rel.USA=60;S.rel.ISR=60;");
b.ev("cmInfo('BIH')");time.sleep(1);print(b.ev("document.querySelector('#f2').innerText.slice(0,200)"))
b.ev("closeModal();openLeader26('USA')");time.sleep(1);print(b.ev("document.querySelector('#f2').innerText.slice(0,400)"))
b.close()
