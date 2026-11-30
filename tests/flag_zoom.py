# regression: flags never move while zooming across label orientation flips
import sys,time,json
sys.path.insert(0,'/tmp/strategy-game/tests')
from cdp import B
b=B(1280,720,1); b.go('file:///tmp/strategy-game/index.html?r=1#x',4.5)
def clk(t): b.ev("(()=>{const e=[...document.querySelectorAll('#menu60 *,#intro60 *,#start *')].filter(x=>x.children.length===0||x.tagName==='BUTTON').find(x=>x.textContent.trim().toLowerCase()==='%s');if(e)e.click()})()"%t)
clk('new game'); time.sleep(.8); b.ev("document.querySelector('#nm60').value='T'")
clk('begin'); time.sleep(1.5); clk('skip'); time.sleep(1)
b.ev("beginGame('CHL')"); time.sleep(2.5); b.ev("closeModal()")
# flag centre in world coordinates (svg x/y are in map space, independent of zoom)
js0="JSON.stringify([...document.querySelectorAll('#map g[data-i] svg')].map(s=>[s.parentNode.dataset.i,+s.getAttribute('x')+ +s.getAttribute('width')/2,+s.getAttribute('y')+ +s.getAttribute('height')/2]))"
js="JSON.stringify([...document.querySelectorAll('#map g[data-i] svg')].map(s=>{const i=s.parentNode.dataset.i,m=CD[i].m;return [i,+s.getAttribute('x')+ +s.getAttribute('width')/2-(m.cx*V.k+V.x),+s.getAttribute('y')+ +s.getAttribute('height')/2-(m.cy*V.k+V.y)]}))"
bad=[];n=0
for k in [.35,.45,.55,.7,.9,1.2,1.6,2.2,3,2.2,1.2,.7,.45]:
    b.ev("V.k=%s;clampV();drawMap()"%k);time.sleep(.35)
    cur=json.loads(b.ev(js));n=len(cur)
    for i,dx,dy in cur:
        if i!='CAN' and (abs(dx)>.6 or abs(dy)>.6): bad.append((k,i,round(dx,1),round(dy,1)))
print('flags',n,'off-anchor',len(bad),bad[:8])
b.shot('FLAGZOOM');b.close()
