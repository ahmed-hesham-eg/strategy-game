import sys,time
sys.path.insert(0,'/tmp/strategy-game/tests')
from cdp import B
b=B(844,390,1); b.go('file:///tmp/strategy-game/index.html?r=1#x',4.5)
def clk(t): b.ev("(()=>{const e=[...document.querySelectorAll('#menu60 *,#intro60 *,#start *')].filter(x=>x.children.length===0||x.tagName==='BUTTON').find(x=>x.textContent.trim().toLowerCase()==='%s');if(e)e.click()})()"%t)
clk('new game'); time.sleep(.8); b.ev("document.querySelector('#nm60').value='T'")
clk('begin'); time.sleep(1.5); clk('skip'); time.sleep(1)
b.ev("beginGame('PAK')"); time.sleep(2); b.ev("closeModal()")
b.ev("S.day=0;openSheet('IRQ',0)");time.sleep(.5)
print('before',b.ev("document.querySelector('.stats').innerText"))
b.ev("S.coins=900000;SH={iso:'IRQ',pg:1};runAct('spy',0,1)");time.sleep(.8)
b.ev("openSheet('IRQ',0)");time.sleep(.5)
print('after',b.ev("document.querySelector('.stats').innerText"))
b.shot('SPY51');b.close()
