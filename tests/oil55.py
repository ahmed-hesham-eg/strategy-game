import sys,time
sys.path.insert(0,'/tmp/strategy-game/tests')
from cdp import B
w,h=int(sys.argv[1]),int(sys.argv[2]);n=sys.argv[3]
b=B(w,h,1); b.go('file:///tmp/strategy-game/index.html?r=9#x',4.5)
def clk(t): b.ev("(()=>{const e=[...document.querySelectorAll('#menu60 *,#intro60 *,#start *')].filter(x=>x.children.length===0||x.tagName==='BUTTON').find(x=>x.textContent.trim().toLowerCase()==='%s');if(e)e.click()})()"%t)
clk('new game'); time.sleep(.8); b.ev("document.querySelector('#nm60').value='T'")
clk('begin'); time.sleep(1.5); clk('skip'); time.sleep(1.5)
b.ev("S.pick&&beginGame('JPN')");time.sleep(2.5);b.ev("closeModal();closeModal();setSpeed(0)")
b.ev("S.res.oil=0;PREF22.lang='ar';lang22()");time.sleep(.8)
b.ev("S._atpass47=1;S.cbok47=1;openAttack('KOR')");time.sleep(1.5)
b.ev("document.querySelectorAll('#atgo ~ *, .upbtn').forEach(()=>{});(document.querySelector('.upbtn')||{click(){}}).click();(document.querySelector('.upbtn')||{click(){}}).click()");time.sleep(.8)
print(b.ev("(()=>{const g=document.querySelector('#atgo');if(!g)return 'noatgo';const r=g.getBoundingClientRect();return g.innerText.replace(/\\n/g,' / ')+' '+Math.round(r.width)+'x'+Math.round(r.height)+' sh'+g.scrollHeight+' title:'+g.title})()"))
b.shot(n); b.close()
