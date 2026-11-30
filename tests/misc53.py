import sys,time
sys.path.insert(0,'/tmp/strategy-game/tests')
from cdp import B
b=B(1280,720,1); b.go('file:///tmp/strategy-game/index.html?r=9#x',4.5)
def clk(t): b.ev("(()=>{const e=[...document.querySelectorAll('#menu60 *,#intro60 *,#start *')].filter(x=>x.children.length===0||x.tagName==='BUTTON').find(x=>x.textContent.trim().toLowerCase()==='%s');if(e)e.click()})()"%t)
clk('new game'); time.sleep(.8); b.ev("document.querySelector('#nm60').value='T'")
clk('begin'); time.sleep(1.5); clk('skip'); time.sleep(1.5)
b.ev("S.pick&&beginGame('EGY')");time.sleep(2.5);b.ev("closeModal();setSpeed(0)");time.sleep(1)
b.ev("PREF22.lang='ar';lang22()");time.sleep(.5)
for t in ["The power station is repaired.","Cannot build: your country has no Wood deposit. Buy wood from other countries instead."]:
  print(b.ev("AR4tu(%r)"%t))
b.ev("note('The power station is repaired.')");time.sleep(.6);b.shot('toast53')
b.ev("inbox10({cat:'economy',title:'Treasurer: monthly report',from:'Treasurer',body:'<p class=\"pt\" style=\"font-size:12px\">Treasury: <b>13.8k</b>. Income per day: <b>48</b>.</p><p class=\"pt\" style=\"font-size:12px\">Power: 614 made, 597 used. Mood: 70%. Tax rate: 20.</p>'})");
b.ev("openMail();mailOpen10(0)");time.sleep(1)
print(b.ev("[...document.querySelectorAll('.mdl')].map(x=>x.innerText).join('|').slice(0,300)"));b.shot('inbox53')
b.close()
