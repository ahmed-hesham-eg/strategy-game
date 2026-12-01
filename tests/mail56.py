import sys,time,json
sys.path.insert(0,'/tmp/strategy-game/tests')
from cdp import B
b=B(900,720,1); b.go('file:///tmp/strategy-game/index.html?r=9#x',4.5)
def clk(t): b.ev("(()=>{const e=[...document.querySelectorAll('#menu60 *,#intro60 *,#start *')].filter(x=>x.children.length===0||x.tagName==='BUTTON').find(x=>x.textContent.trim().toLowerCase()==='%s');if(e)e.click()})()"%t)
clk('new game'); time.sleep(.8); b.ev("document.querySelector('#nm60').value='T'")
clk('begin'); time.sleep(1.5); clk('skip'); time.sleep(1.5)
b.ev("S.pick&&beginGame('ETH')");time.sleep(2.5);b.ev("closeModal();closeModal();setSpeed(0)")
b.ev("PREF22.lang='ar';lang22()");time.sleep(.8)
b.ev("document.head.insertAdjacentHTML('beforeend','<style>.l4mom{display:none!important}</style>')")
for k,front in [('trib',45),('rep',65),('land',100),('cease',20)]:
  b.ev("closeModal();(function(){const w=w47();w.wars=[];w.wars.push({e:'SOM',role:'att',front:%d,occ:0,d0:S.day-30,k:'war'});war47of('SOM').front=%d;CD.SOM.coins=100000;S.cap&&delete S.cap.SOM;peace47('SOM','%s')})()"%(front,front,k));time.sleep(.5)
  b.ev("closeModal();openMail()");time.sleep(1)
  print(k,b.ev("(function(){const r=[...document.querySelectorAll('.dlg *,.mdl *')].filter(e=>e.children.length==0&&/الشروط|Terms|وقف إطلاق|Trade/.test(e.textContent)).map(e=>e.textContent.trim());return [...new Set(r)].slice(0,4).join(' || ')})()"))
  if k=='trib': b.shot('mail56')
b.close()
