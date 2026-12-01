import sys,time,json
sys.path.insert(0,'/tmp/strategy-game/tests')
from cdp import B
b=B(900,720,1); b.go('file:///tmp/strategy-game/index.html?r=9#x',4.5)
def clk(t): b.ev("(()=>{const e=[...document.querySelectorAll('#menu60 *,#intro60 *,#start *')].filter(x=>x.children.length===0||x.tagName==='BUTTON').find(x=>x.textContent.trim().toLowerCase()==='%s');if(e)e.click()})()"%t)
clk('new game'); time.sleep(.8); b.ev("document.querySelector('#nm60').value='T'")
clk('begin'); time.sleep(1.5); clk('skip'); time.sleep(1.5)
b.ev("S.pick&&beginGame('AZE')");time.sleep(2.5);b.ev("closeModal();closeModal();setSpeed(0);S.coins=1e8;for(const k in S.res)S.res[k]=1e6")
b.ev("PREF22.lang='ar';lang22()");time.sleep(.8)
print(b.ev("BUILDINGS.map(x=>x.id+':'+x.use).join(' ')").__str__()[:300])
for id in ['metal','sawmill','lumber','weapons','arms','shell','barrel']:
  ok=b.ev("typeof BYID!=='undefined'&&!!BYID['%s']"%id)
  if not ok: continue
  b.ev("closeModal();openBuildModal('%s')"%id);time.sleep(.8)
  b.ev("document.querySelectorAll('.mdl .btn').forEach(x=>{if(/qty|max|الأقصى|Max/i.test(x.textContent))x.click()})")
  time.sleep(.5)
  print(id,'|',b.ev("[...document.querySelectorAll('.pwarn')].map(e=>e.innerText).join(' // ')"))
  b.shot('pw56_'+id)
b.close()
