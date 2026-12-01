import sys,time,json
sys.path.insert(0,'/tmp/strategy-game/tests')
from cdp import B
b=B(900,720,1); b.go('file:///tmp/strategy-game/index.html?r=9#x',4.5)
def clk(t): b.ev("(()=>{const e=[...document.querySelectorAll('#menu60 *,#intro60 *,#start *')].filter(x=>x.children.length===0||x.tagName==='BUTTON').find(x=>x.textContent.trim().toLowerCase()==='%s');if(e)e.click()})()"%t)
clk('new game'); time.sleep(.8); b.ev("document.querySelector('#nm60').value='T'")
clk('begin'); time.sleep(1.5); clk('skip'); time.sleep(1.5)
b.ev("S.pick&&beginGame('DEU')");time.sleep(2.5);b.ev("closeModal();closeModal();setSpeed(0);S.day=7")
b.ev("PREF22.lang='ar';lang22()");time.sleep(.8)
L=["Day 0: Trade route opened with Egypt. Cotton prices rise across the region this week.","Trade route opened with Egypt.","Cotton prices rise across the region this week.","Oil prices fall across the region this week.","Trade route closed with Egypt."]
for t in L:
  b.ev("wnews(%s)"%json.dumps(t));time.sleep(.4);print(b.ev("document.querySelector('#newsbar span').textContent"))
  if t==L[2]: b.shot('wn56')
b.close()
