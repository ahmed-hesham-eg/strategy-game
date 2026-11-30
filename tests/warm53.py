import sys,time
sys.path.insert(0,'/tmp/strategy-game/tests')
from cdp import B
b=B(1280,720,1); b.go('file:///tmp/strategy-game/index.html?r=9#x',4.5)
def clk(t): b.ev("(()=>{const e=[...document.querySelectorAll('#menu60 *,#intro60 *,#start *')].filter(x=>x.children.length===0||x.tagName==='BUTTON').find(x=>x.textContent.trim().toLowerCase()==='%s');if(e)e.click()})()"%t)
clk('new game'); time.sleep(.8); b.ev("document.querySelector('#nm60').value='T'")
clk('begin'); time.sleep(1.5); clk('skip'); time.sleep(1.5)
b.ev("S.pick&&beginGame('HRV')");time.sleep(2.5);b.ev("closeModal()");b.ev("closeModal();setSpeed(0)");time.sleep(1)
b.ev("PREF22.lang='ar';lang22()");time.sleep(.5)

b.ev("inbox10({cat:'diplomacy',title:'Message from United States',from:'Leader',iso:'USA',body:'<p class=pt>We hear good things.</p><p class=pt>Attitude: <b>Warm</b>. Open their country to answer.</p>'});openMail();mailOpen10(0)");time.sleep(1.2)
print(b.ev("document.querySelector('.mdl').innerText.slice(0,600)"));b.shot('warm53')
b.close()
