import sys,time,re,json
sys.path.insert(0,'/tmp/strategy-game/tests')
from cdp import B
b=B(1280,720,1); b.go('file:///tmp/strategy-game/index.html?r=9#x',4.5)
def clk(t): b.ev("(()=>{const e=[...document.querySelectorAll('#menu60 *,#intro60 *,#start *')].filter(x=>x.children.length===0||x.tagName==='BUTTON').find(x=>x.textContent.trim().toLowerCase()==='%s');if(e)e.click()})()"%t)
clk('new game'); time.sleep(.8); b.ev("document.querySelector('#nm60').value='T'")
clk('begin'); time.sleep(1.5); clk('skip'); time.sleep(1.5)
b.ev("S.pick&&beginGame('PRT')");time.sleep(2.5);b.ev("closeModal();closeModal();setSpeed(0)")
b.ev("PREF22.lang='ar';lang22()");time.sleep(.8)
T=[("Election won","<p class=\"pt\">You won with a score of 70. Opposition: 30% of seats.</p>"),("Election lost","<p class=\"pt\">Your coalition fell. Every ministry loses one level and approval resets to 45. Rebuild trust.</p>"),("Wildfire","<p class=\"pt\">Forests burned. You lost 10% of your wood.</p>"),("Outbreak","<p class=\"pt\">A new virus spreads. Workers fall ill: labor drops 12% for 20 days. A higher Health level and a vaccine program shorten it.</p>")]
for i,(t,bd) in enumerate(T):
  b.ev("closeModal();infoModal(%s,%s,'doc')"%(json.dumps(t),json.dumps(bd)));time.sleep(1)
  print(b.ev("document.querySelector('.mdl').innerText.replace(/\\n/g,' / ')"))
  if i==0:b.shot('elec55')
b.close()
