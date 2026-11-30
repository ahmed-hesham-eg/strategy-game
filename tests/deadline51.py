import sys,time
sys.path.insert(0,'/tmp/strategy-game/tests')
from cdp import B
b=B(390,844,1); b.go('file:///tmp/strategy-game/index.html?r=9#x',4.5)
def clk(t): b.ev("(()=>{const e=[...document.querySelectorAll('#menu60 *,#intro60 *,#start *')].filter(x=>x.children.length===0||x.tagName==='BUTTON').find(x=>x.textContent.trim().toLowerCase()==='%s');if(e)e.click()})()"%t)
clk('new game'); time.sleep(.8); b.ev("document.querySelector('#nm60').value='T'")
clk('begin'); time.sleep(1.5); clk('skip'); time.sleep(1.5)
b.ev("S.pick&&beginGame('CAN')");time.sleep(2.5);b.ev("closeModal();setSpeed(0)");time.sleep(2)

b.view(1280,720);b.ev("PREF22.lang='ar';lang22();S.scene9={id:'e2_veterans',d0:S.day,tk:{patron:'USA'}};inbox10({cat:'military',title:'Veterans ask for pensions',ev:'e2_veterans'});S.mtab11='all';openMail(0)");time.sleep(1);print('MAIL',b.ev("document.querySelector('#f2').innerText"));b.shot('deadline-mail-ar');b.ev("PREF22.lang='en';lang22()");time.sleep(1);print('ENCHIP',b.ev("document.querySelector('#ten27').innerText"));b.ev("PREF22.lang='ar';lang22()");b.ev("closeModal();S.log=[{d:51,k:'Other',t:'Deadline passed. Relations with Belarus fell.'},{d:17,k:'Deals',t:'United Arab Emirates buys Food from Thailand to cover a shortage.'}];openPaper4()");time.sleep(1);print('PAPER',b.ev("document.querySelector('#f2').innerText"));b.shot('deadline-trade-paper-ar');b.ev("closeModal();S.cbok47=1;S._atpass47=1;openAttack('DZA');S.res.oil=0;atSet('inf',10000)");time.sleep(1);print('COST',b.ev("document.querySelector('#atc2').innerText"));b.shot('attack-cost-ar');b.ev("closeModal();CD.DZA.army=1000000000;resolveAttack({iso:'DZA',u:{inf:10000},call:0});document.querySelectorAll('#l4mom').forEach(e=>e.remove())");time.sleep(1);print('BATTLE',b.ev("document.querySelector('#f2').innerText"));b.shot('battle-occupied-ar');b.close()
