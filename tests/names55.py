import sys,time,json
sys.path.insert(0,'/tmp/strategy-game/tests')
from cdp import B
b=B(1280,720,1); b.go('file:///tmp/strategy-game/index.html?r=9#x',4.5)
def clk(t): b.ev("(()=>{const e=[...document.querySelectorAll('#menu60 *,#intro60 *,#start *')].filter(x=>x.children.length===0||x.tagName==='BUTTON').find(x=>x.textContent.trim().toLowerCase()==='%s');if(e)e.click()})()"%t)
clk('new game'); time.sleep(.8); b.ev("document.querySelector('#nm60').value='T'")
clk('begin'); time.sleep(1.5); clk('skip'); time.sleep(1.5)
b.ev("S.pick&&beginGame('NGA')");time.sleep(2.5);b.ev("closeModal();closeModal();setSpeed(0)")
b.ev("PREF22.lang='ar';lang22()");time.sleep(.8)
r=json.loads(b.ev("JSON.stringify(Object.values(CD).map(c=>[c.iso,c.name,AR4tu(c.name),AR4tu('Trade with '+c.name),AR4tu(c.name+': warning, 5 days')]).filter(x=>/[A-Za-z]{3,}/.test((x[2]||'').replace(/[\\u2066-\\u2069]/g,''))||!x[2]||/[A-Za-z]{3,}/.test((x[4]||''))))"))
print(len(r));[print(x) for x in r[:80]]
b.close()
