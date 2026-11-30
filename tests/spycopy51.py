import sys,time
sys.path.insert(0,'/tmp/strategy-game/tests')
from cdp import B
b=B(390,844,1); b.go('file:///tmp/strategy-game/index.html?r=9#x',4.5)
def clk(t): b.ev("(()=>{const e=[...document.querySelectorAll('#menu60 *,#intro60 *,#start *')].filter(x=>x.children.length===0||x.tagName==='BUTTON').find(x=>x.textContent.trim().toLowerCase()==='%s');if(e)e.click()})()"%t)
clk('new game'); time.sleep(.8); b.ev("document.querySelector('#nm60').value='T'")
clk('begin'); time.sleep(1.5); clk('skip'); time.sleep(1.5)
b.ev("S.pick&&beginGame('CAN')");time.sleep(2.5);b.ev("closeModal();setSpeed(0)");time.sleep(2)

b.view(390,844);b.ev("PREF22.lang='ar';lang22();openSheet('DZA',1);openActModal(ACTS.find(x=>x.k==='spy'),CD.DZA,0)");time.sleep(1);print('DIALOG',b.ev("document.querySelector('#f2').innerText"));b.shot('spy-description-ar');b.ev("closeModal();runAct('spy',0,0);renderSheet()");time.sleep(1);print('CARD',b.ev("document.body.innerText"));b.shot('spy-progress-ar');print('RULES',b.ev("['Embassy under way: 6 days','In progress, 3 d left','3 d left'].map(x=>AR4tu(x))"));b.ev("runAct('embassy',0,0)");time.sleep(.3);b.shot('embassy-underway-ar');print('EMBASSY',b.ev("document.querySelector('#toast').innerText"));b.close()
