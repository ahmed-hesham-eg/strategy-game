import sys,time,re,json
sys.path.insert(0,'/tmp/strategy-game/tests')
from cdp import B
b=B(1280,720,1); b.go('file:///tmp/strategy-game/index.html?r=9#x',4.5)
def clk(t): b.ev("(()=>{const e=[...document.querySelectorAll('#menu60 *,#intro60 *,#start *')].filter(x=>x.children.length===0||x.tagName==='BUTTON').find(x=>x.textContent.trim().toLowerCase()==='%s');if(e)e.click()})()"%t)
clk('new game'); time.sleep(.8); b.ev("document.querySelector('#nm60').value='T'")
clk('begin'); time.sleep(1.5); clk('skip'); time.sleep(1.5)
b.ev("S.pick&&beginGame('PRT')");time.sleep(2.5);b.ev("closeModal();closeModal();setSpeed(0)")
b.ev("PREF22.lang='ar';lang22()");time.sleep(.8)
b.ev("document.head.insertAdjacentHTML('beforeend','<style>.l4mom{display:none!important}</style>')")
nb="document.querySelector('#newsbar span').textContent"
def war(front,occ=0):
  b.ev("closeModal();(function(){const w=w47();w.wars=[];w.wars.push({e:'ESP',role:'att',front:0,occ:0,d0:S.day,k:'war'});const r=war47of('ESP');r.front=%d;r.occ=%d;r.d0=S.day})()"%(front,occ));time.sleep(.5);b.ev("document.querySelectorAll('.l4mom').forEach(e=>e.click());document.querySelectorAll('.l4mom').forEach(e=>e.remove())");
def do(k,name):
  b.ev("peace47('ESP','%s')"%k);time.sleep(.2);print(name,'|',b.ev("document.querySelector('#toast').textContent+' ## '+document.querySelector('#newsbar span').textContent"));b.shot(name)
war(5); do('cease','ref56')
war(5); b.ev("S.day+=30;war47of('ESP').d0=S.day-30");do('cease','cease56')
war(45); do('trib','trib56')
war(65); do('rep','rep56')
war(100); do('land','land56')

b.ev("closeModal();document.getElementById('toast')&&0");
for t in ["Power shortage: grid at 80%, factories run at that rate.","Tap me"]:
  b.ev("note(%s)"%json.dumps(t));time.sleep(.5);print('toast|',b.ev(nb))
b.shot('pow56')
b.ev("wnews('Power shortage. Tap this bar or open the Inbox.')");time.sleep(.5);print('tick|',b.ev(nb));b.shot('tick56')
b.ev("viceLog('Repaired the damaged grid.')");time.sleep(.5);print('dep|',b.ev(nb))
for s in ["Deputy: Ordered a power plant. Spare power was 3.","You let the matter of \"Border dispute\" pass.","Peace with Spain (truce).","Decision expired: Border dispute"]:
  print(s,'=>',b.ev("AR4tu(%s)"%json.dumps(s)))
b.close()
