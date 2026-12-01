import sys,time
sys.path.insert(0,'/tmp/strategy-game/tests')
from cdp import B
b=B(1280,720,1); b.go('file:///tmp/strategy-game/index.html?r=9#x',4.5)
def clk(t): b.ev("(()=>{const e=[...document.querySelectorAll('#menu60 *,#intro60 *,#start *')].filter(x=>x.children.length===0||x.tagName==='BUTTON').find(x=>x.textContent.trim().toLowerCase()==='%s');if(e)e.click()})()"%t)
clk('new game'); time.sleep(.8); b.ev("document.querySelector('#nm60').value='T'")
clk('begin'); time.sleep(1.5); clk('skip'); time.sleep(1.5)

b.ev("S.pick&&beginGame('PRY')");time.sleep(2.5);b.ev("closeModal()");b.ev("closeModal();setSpeed(0)");time.sleep(1)
print('trade label',b.ev("[...document.querySelectorAll('body *')].filter(e=>!e.children.length&&/تجارة|Trade:/.test(e.textContent)&&e.getBoundingClientRect().width>0).map(e=>e.className+'#'+e.id+':'+e.textContent+'@'+Math.round(e.getBoundingClientRect().x)+','+Math.round(e.getBoundingClientRect().y)).join(' ; ')"))
b.ev("PREF22.lang='ar';lang22();S.units.inf=30000;S.coins=9e6;openAttack('BOL');AT.u.inf=20000;renderAttack()");time.sleep(1.2)
print('trade label2',b.ev("[...document.querySelectorAll('body *')].filter(e=>!e.children.length&&/تجارة/.test(e.textContent)&&e.getBoundingClientRect().width>0).map(e=>e.className+'#'+e.id+':'+e.textContent+'@'+Math.round(e.getBoundingClientRect().x)+','+Math.round(e.getBoundingClientRect().y)).join(' ; ')"))
b.shot('dep54')
print(b.ev("[...document.querySelectorAll('.dlg *')].filter(e=>!e.children.length&&/:|القوة|الصيانة/.test(e.textContent)).map(e=>e.textContent.trim()).slice(0,20).join(' ¦ ')"))
b.close()
