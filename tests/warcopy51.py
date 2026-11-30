import sys,time
sys.path.insert(0,'/tmp/strategy-game/tests')
from cdp import B
b=B(390,844,1); b.go('file:///tmp/strategy-game/index.html?r=9#x',4.5)
def clk(t): b.ev("(()=>{const e=[...document.querySelectorAll('#menu60 *,#intro60 *,#start *')].filter(x=>x.children.length===0||x.tagName==='BUTTON').find(x=>x.textContent.trim().toLowerCase()==='%s');if(e)e.click()})()"%t)
clk('new game'); time.sleep(.8); b.ev("document.querySelector('#nm60').value='T'")
clk('begin'); time.sleep(1.5); clk('skip'); time.sleep(1.5)
b.ev("S.pick&&beginGame('MNG')");time.sleep(2.5);b.ev("closeModal();setSpeed(0)");time.sleep(2)

b.view(1280,720);b.ev("PREF22.lang='ar';lang22();openSheet('LAO',1);openAttack('LAO')");time.sleep(1)
print('CONFIRM',b.ev("document.body.innerText"));b.shot('war-confirm-ar')
b.ev("closeModal();S._atpass47=1;S.cbok47=1;openAttack('LAO');atSet('inf',10000)");time.sleep(1)
print('PROBE',b.ev("JSON.stringify([AR4tu(document.querySelector('#atodds').textContent),document.querySelector('#atodds').innerHTML])"));print('UNITS',b.ev("document.body.innerText"));b.shot('war-units-ar')
b.ev("closeModal();newWar47('LAO','att','');document.querySelectorAll('#l4mom').forEach(e=>e.remove());openSheet('LAO',1)");time.sleep(1)
print('SHEET',b.ev("document.body.innerText"));b.shot('war-sheet-ar')
b.ev("closeModal();S.log=[{d:11,t:'Peace with Afghanistan (truce).',k:'Other'},{d:11,t:'Kenya raises defense spending because of tension with India.',k:'War'},{d:11,t:'Achievement: First Battle (+3 Prestige).',k:'Other'}];openPaper4()");time.sleep(1)
print('PAPER',b.ev("document.body.innerText"));b.shot('war-paper-ar')
b.close()
