import sys,time
sys.path.insert(0,'/tmp/strategy-game/tests')
from cdp import B
b=B(390,844,2); b.go('file:///tmp/strategy-game/index.html?r=9#x',4.5)
def clk(t): b.ev("(()=>{const e=[...document.querySelectorAll('#menu60 *,#intro60 *,#start *')].filter(x=>x.children.length===0||x.tagName==='BUTTON').find(x=>x.textContent.trim().toLowerCase()==='%s');if(e)e.click()})()"%t)
clk('new game'); time.sleep(.8); b.ev("document.querySelector('#nm60').value='T'")
clk('begin'); time.sleep(1.5); clk('skip'); time.sleep(1.5)


b.ev("S.pick&&selectStart('BRA')");time.sleep(1.5)
print('S.pick',b.ev("String(S.pick)+' '+String(S.sel)"),'| dos:',b.ev("document.getElementById('dos60').innerText.slice(0,100)"))
b.ev("PREF22.lang='ar';lang22()");time.sleep(1.5)
print(b.ev("document.getElementById('dos60').innerText"));b.shot('pick390fix')
b.close()
