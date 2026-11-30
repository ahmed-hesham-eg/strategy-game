import sys,time
sys.path.insert(0,'/tmp/strategy-game/tests')
from cdp import B
b=B(390,844,1); b.go('file:///tmp/strategy-game/index.html?r=9#x',4.5)
def clk(t): b.ev("(()=>{const e=[...document.querySelectorAll('#menu60 *,#intro60 *,#start *')].filter(x=>x.children.length===0||x.tagName==='BUTTON').find(x=>x.textContent.trim().toLowerCase()==='%s');if(e)e.click()})()"%t)
clk('new game'); time.sleep(.8); b.ev("document.querySelector('#nm60').value='T'")
clk('begin'); time.sleep(1.5); clk('skip'); time.sleep(1.5)
b.ev("S.pick&&beginGame('MNG')");time.sleep(2.5);b.ev("closeModal();setSpeed(0)");time.sleep(2)

b.ev("inbox10({cat:'diplomacy',title:'Message from Israel',body:'<p class=pt>Attitude: <b>Friendly</b>. Open their country to answer.</p>'});PREF22.lang='ar';lang22();S.mtab11='dip';openMail(0)");time.sleep(2)
print('MAIL',b.ev("document.querySelector('#f2').innerText"));b.shot('israel-mail-ar')
b.ev("closeModal();PREF22.lang='en';lang22();newWar47('CHN','att','');document.querySelectorAll('#l4mom').forEach(e=>e.remove());PREF22.lang='ar';lang22();openPeace47('CHN');peace47('CHN','cease')");time.sleep(.5)
print('REFUSAL',b.ev("document.querySelector('#toast').innerText"));b.shot('refusal-ar')
b.close()
