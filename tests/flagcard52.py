import sys,time
sys.path.insert(0,'/tmp/strategy-game/tests')
from cdp import B
b=B(1280,720,1); b.go('file:///tmp/strategy-game/index.html?r=9#x',4.5)
def clk(t): b.ev("(()=>{const e=[...document.querySelectorAll('#menu60 *,#intro60 *,#start *')].filter(x=>x.children.length===0||x.tagName==='BUTTON').find(x=>x.textContent.trim().toLowerCase()==='%s');if(e)e.click()})()"%t)
clk('new game'); time.sleep(.8); b.ev("document.querySelector('#nm60').value='T'")
clk('begin'); time.sleep(1.5); clk('skip'); time.sleep(1.5)
b.ev("S.pick&&beginGame('JPN')");time.sleep(2.5);b.ev("closeModal();setSpeed(0)");time.sleep(2)
b.ev("PREF22.lang='ar';lang22();cmInfo('PRK')");time.sleep(1.5)
print('CARD',b.ev("document.querySelector('#f2').innerText"));b.shot('flagcard-ar')
b.ev("closeModal();cmInfo('PSE')");time.sleep(1)
print('PSE',b.ev("document.querySelector('#f2').innerText.slice(0,60)"));b.shot('flagcard-pse-ar');b.close()
