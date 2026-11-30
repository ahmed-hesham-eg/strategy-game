import sys,time
sys.path.insert(0,'/tmp/strategy-game/tests')
from cdp import B
b=B(844,390,1); b.go('file:///tmp/strategy-game/index.html?r=1#x',4.5)
def clk(t): b.ev("(()=>{const e=[...document.querySelectorAll('#menu60 *,#intro60 *,#start *')].filter(x=>x.children.length===0||x.tagName==='BUTTON').find(x=>x.textContent.trim().toLowerCase()==='%s');if(e)e.click()})()"%t)
clk('new game'); time.sleep(.8); b.ev("document.querySelector('#nm60').value='T'")
clk('begin'); time.sleep(1.5); clk('skip'); time.sleep(1)
b.ev("beginGame('EGY')"); time.sleep(2); b.ev("closeModal()")
# find a screen point over a foreign country
pt=b.ev("(()=>{const p=mproj(78,22);return JSON.stringify([p[0]*V.k+V.x,p[1]*V.k+V.y])})()")
print(pt)
b.ev("G4=window.moment4;moment4('war','War declared on Test','Armies move.')");time.sleep(1)
import json;x,y=400,200
for typ,bt in (('mousePressed','left'),('mouseReleased','left')):
    b.cmd('Input.dispatchMouseEvent',type=typ,x=x,y=y,button=bt,clickCount=1)
time.sleep(1.6)
print(b.ev("JSON.stringify([!!document.querySelector('.sheet'),!!document.getElementById('l4mom'),document.body.className])"))
b.close()
