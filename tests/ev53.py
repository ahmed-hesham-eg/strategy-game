import sys,time
sys.path.insert(0,'/tmp/strategy-game/tests')
from cdp import B
b=B(1280,720,1); b.go('file:///tmp/strategy-game/index.html?r=9#x',4.5)
def clk(t): b.ev("(()=>{const e=[...document.querySelectorAll('#menu60 *,#intro60 *,#start *')].filter(x=>x.children.length===0||x.tagName==='BUTTON').find(x=>x.textContent.trim().toLowerCase()==='%s');if(e)e.click()})()"%t)
clk('new game'); time.sleep(.8); b.ev("document.querySelector('#nm60').value='T'")
clk('begin'); time.sleep(1.5); clk('skip'); time.sleep(1.5)


b.ev("S.pick&&beginGame('EGY')");time.sleep(2.5);b.ev("closeModal();setSpeed(0)")
b.ev("PREF22.lang='ar';lang22()");time.sleep(.5)
for t in ["Oil shock hits the world","Oil shock hits the world: all countries are affected.","Oil prices jump. Budgets shrink everywhere. AI countries are hit too, and many change plans for about 60 days.","A new disease spreads. Hospitals are full. AI countries are hit too, and many change plans for about 60 days.","Your losses: 20.1k units (strength 45.2k). Enemy losses: strength 91.2k."]:
  print(b.ev("AR4tu(%r)"%t))
b.close()
