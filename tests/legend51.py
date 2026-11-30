import sys,time
sys.path.insert(0,'/tmp/strategy-game/tests')
from cdp import B
b=B(390,844,1); b.go('file:///tmp/strategy-game/index.html?r=9#x',4.5)
def clk(t): b.ev("(()=>{const e=[...document.querySelectorAll('#menu60 *,#intro60 *,#start *')].filter(x=>x.children.length===0||x.tagName==='BUTTON').find(x=>x.textContent.trim().toLowerCase()==='%s');if(e)e.click()})()"%t)
clk('new game'); time.sleep(.8); b.ev("document.querySelector('#nm60').value='T'")
clk('begin'); time.sleep(1.5); clk('skip'); time.sleep(1.5)
b.ev("S.pick&&beginGame('MNG')");time.sleep(2.5);b.ev("closeModal();setSpeed(0)");time.sleep(2)

b.view(844,390);b.ev("PREF22.lang='ar';lang22();toggleCm()");time.sleep(1);print('LEGEND',b.ev("document.querySelector('#rlegend').innerText"));b.shot('legend-844-ar');b.close()
