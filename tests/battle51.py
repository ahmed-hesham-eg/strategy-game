import sys,time
sys.path.insert(0,'/tmp/strategy-game/tests')
from cdp import B
b=B(390,844,1); b.go('file:///tmp/strategy-game/index.html?r=9#x',4.5)
def clk(t): b.ev("(()=>{const e=[...document.querySelectorAll('#menu60 *,#intro60 *,#start *')].filter(x=>x.children.length===0||x.tagName==='BUTTON').find(x=>x.textContent.trim().toLowerCase()==='%s');if(e)e.click()})()"%t)
clk('new game'); time.sleep(.8); b.ev("document.querySelector('#nm60').value='T'")
clk('begin'); time.sleep(1.5); clk('skip'); time.sleep(1.5)
b.ev("S.pick&&beginGame('MNG')");time.sleep(2.5);b.ev("closeModal();setSpeed(0)");time.sleep(2)

for win in [False,True]:
 b.ev("closeModal();CD.CHN.army="+('1' if win else '1000000000')+";resolveAttack({iso:'CHN',u:{inf:10000},call:0});closeModal();S.mtab11='mil';openMail(S.inbox10.findIndex(m=>/^Battle /.test(m.title)))")
 time.sleep(3.5)
 b.ev("document.querySelectorAll('#l4mom').forEach(e=>e.remove());document.querySelector('#toast').style.display='none'")
 print('WIN',win,b.ev("JSON.stringify({last:S.war.last,mail:S.inbox10.find(m=>/^Battle /.test(m.title))})"))
 b.shot('battle-'+str(win)+'-en')
 b.ev("PREF22.lang='ar';lang22();openMail(S.msel11)");time.sleep(1.5)
 print('AR',b.ev("document.querySelector('#f2').innerText"))
 b.shot('battle-'+str(win)+'-ar')
 b.ev("PREF22.lang='en';lang22();closeModal()")
b.close()
