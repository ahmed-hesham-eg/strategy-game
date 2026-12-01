import sys,time
sys.path.insert(0,'/tmp/strategy-game/tests')
from cdp import B
b=B(1280,720,1); b.go('file:///tmp/strategy-game/index.html?r=9#x',4.5)
def clk(t): b.ev("(()=>{const e=[...document.querySelectorAll('#menu60 *,#intro60 *,#start *')].filter(x=>x.children.length===0||x.tagName==='BUTTON').find(x=>x.textContent.trim().toLowerCase()==='%s');if(e)e.click()})()"%t)
clk('new game'); time.sleep(.8); b.ev("document.querySelector('#nm60').value='T'")
clk('begin'); time.sleep(1.5); clk('skip'); time.sleep(1.5)

b.ev("S.pick&&beginGame('CAF')");time.sleep(2.5);b.ev("closeModal();closeModal();setSpeed(0)");time.sleep(1)
b.ev("S.units.inf=700;S.coins=9e6;openAttack('SDN');AT.u.inf=700;renderAttack()");time.sleep(1.2)
print(b.ev("document.querySelector('#atodds').innerText"));print(b.ev("document.body.innerText.match(/Your force[^\\n]*/g)"))
b.shot('ban54')
b.ev("PREF22.lang='ar';lang22();renderAttack()");time.sleep(1)
time.sleep(.6)
r=b.ev("JSON.stringify(document.getElementById('atf50').getBoundingClientRect())");print(r,b.ev("document.getElementById('atf50').textContent"))
b.shot('foot54')
b.close()
