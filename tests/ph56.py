import sys,time,json
sys.path.insert(0,'/tmp/strategy-game/tests')
from cdp import B
b=B(1280,720,1); b.go('file:///tmp/strategy-game/index.html?r=9#x',2)
b.ev("localStorage.setItem('ws_pref',JSON.stringify({lang:'ar'}))")
b.go('file:///tmp/strategy-game/index.html?r=9#y',0.3)
js="[...document.querySelectorAll('input')].map(i=>i.id+'|'+i.placeholder).join(' ; ')+' ar='+document.documentElement.classList.contains('ar')"
for i in range(8):
  print(round(i*.25,2),b.ev(js));time.sleep(.25)
print('pref',b.ev('JSON.stringify(PREF22)+localStorage.getItem("ws_pref")'))
r=b.ev("(()=>{const e=[...document.querySelectorAll('#menu60 *,#intro60 *,#start *')].filter(x=>x.children.length===0||x.tagName==='BUTTON');return e.map(x=>x.textContent.trim()).slice(0,8).join('|')})()");print(r)
b.ev("localStorage.removeItem('ws_pref')")
b.close()
