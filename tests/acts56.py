import sys,time,json
sys.path.insert(0,'/tmp/strategy-game/tests')
from cdp import B
b=B(1280,720,1); b.go('file:///tmp/strategy-game/index.html?r=9#x',4.5)
def clk(t): b.ev("(()=>{const e=[...document.querySelectorAll('#menu60 *,#intro60 *,#start *')].filter(x=>x.children.length===0||x.tagName==='BUTTON').find(x=>x.textContent.trim().toLowerCase()==='%s');if(e)e.click()})()"%t)
clk('new game'); time.sleep(.8); b.ev("document.querySelector('#nm60').value='T'")
clk('begin'); time.sleep(1.5); clk('skip'); time.sleep(1.5)
b.ev("S.pick&&beginGame('NGA')");time.sleep(2.5);b.ev("closeModal();closeModal();setSpeed(0)")
b.ev("PREF22.lang='ar';lang22()");time.sleep(.8)
print(b.ev("""(function(){const out=[];const seen={};const add=(w,t)=>{if(!t||typeof t!=='string')return;const q=AR4tu(t);if(!q||/[A-Za-z]{3,}/.test(q.replace(/[\\u2066-\\u2069]/g,''))&&q===t)out.push(w+': '+t)};
for(const iso of ['GHA','DEU','USA','CHN','RUS','EGY','TUR']){const c=CD[iso];if(!c)continue;for(const A of ACTS){add(A.k+'.n',A.n);add(A.k+'.info',A.info);try{const r=A.need(c);add(A.k+'.need['+iso+']',r)}catch(e){}}}
return out.join('\\n')})()"""))
b.close()
