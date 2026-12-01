import sys,time,json
sys.path.insert(0,'/tmp/strategy-game/tests')
from cdp import B
b=B(900,720,1); b.go('file:///tmp/strategy-game/index.html?r=9#x',4.5)
def clk(t): b.ev("(()=>{const e=[...document.querySelectorAll('#menu60 *,#intro60 *,#start *')].filter(x=>x.children.length===0||x.tagName==='BUTTON').find(x=>x.textContent.trim().toLowerCase()==='%s');if(e)e.click()})()"%t)
clk('new game'); time.sleep(.8); b.ev("document.querySelector('#nm60').value='T'")
clk('begin'); time.sleep(1.5); clk('skip'); time.sleep(1.5)
b.ev("S.pick&&beginGame('DEU')");time.sleep(2.5);b.ev("closeModal();closeModal();setSpeed(0);S.day=7")
b.ev("PREF22.lang='ar';lang22()");time.sleep(.8)
L=["Mali and Russia formed a defensive alliance because of tension with France.","Mali and Russia formed a defensive alliance because of tension with you.","Japan raises defense spending because of tension with China.","Japan raises defense spending because of its goal: win regional influence.","Mali and Russia formed a defensive alliance.","Allied with Russia for protection against China.","Japan buys oil from Iran to cover a shortage.","Boycott against Peru by Chile, Brazil. Reason: too many wars.","Peru imposed sanctions on Chile after the border incident.","Peru declared war on Chile after an ultimatum.","Peru and Chile formed an alliance. Peru and Chile both distrust Brazil and agreed to defend each other.","Peru and Chile formed an alliance. Trade between them grew, so they made it a defence pact."]
for t in L:
  b.ev("wnews(%s)"%json.dumps(t));time.sleep(.4);print(b.ev("document.querySelector('#newsbar span').textContent"))
  if t==L[0]: b.shot('tick56')
b.close()
