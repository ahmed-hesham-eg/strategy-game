import sys,time
sys.path.insert(0,'/tmp/strategy-game/tests')
from cdp import B
b=B(1280,720,1); b.go('file:///tmp/strategy-game/index.html?r=9#x',4.5)
def clk(t): b.ev("(()=>{const e=[...document.querySelectorAll('#menu60 *,#intro60 *,#start *')].filter(x=>x.children.length===0||x.tagName==='BUTTON').find(x=>x.textContent.trim().toLowerCase()==='%s');if(e)e.click()})()"%t)
clk('new game'); time.sleep(.8); b.ev("document.querySelector('#nm60').value='T'")
clk('begin'); time.sleep(1.5); clk('skip'); time.sleep(1.5)
b.ev("S.pick&&beginGame('LBY')");time.sleep(2.5);b.ev("closeModal();setSpeed(0)");time.sleep(2)

b.ev("PREF22.lang='ar';lang22()");time.sleep(.5)
b.ev("S.units.inf=60000;S.coins=9e6;openAttack('EGY');AT.u.inf=40000;renderAttack()");time.sleep(1.2)
print('A',b.ev("document.querySelector('#atodds').innerText"));b.shot('atk53')
b.ev("closeModal()");time.sleep(.5)
b.ev("document.querySelector('[onclick*=\"openArmy\"],[onclick*=\"Army\"]')&&0")
b.ev("openTrain&&0");
print('FN',b.ev("typeof openArmy+typeof openMil"))
b.ev("(typeof openArmy=='function'?openArmy:openMil)()");time.sleep(1.2)
print('DEP',b.ev("document.querySelector('.dep span').innerText"));b.shot('dep53')
print('TU',b.ev("AR4tu('Abuja')+'|'+AR4tu('Sent force 131.4k vs defending force 4.5M (each swings 15% by luck)')"))
b.close()
