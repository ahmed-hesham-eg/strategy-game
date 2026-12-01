import sys,time,json
sys.path.insert(0,'/tmp/strategy-game/tests')
from cdp import B
b=B(900,720,1); b.go('file:///tmp/strategy-game/index.html?r=9#x',4.5)
def clk(t): b.ev("(()=>{const e=[...document.querySelectorAll('#menu60 *,#intro60 *,#start *')].filter(x=>x.children.length===0||x.tagName==='BUTTON').find(x=>x.textContent.trim().toLowerCase()==='%s');if(e)e.click()})()"%t)
clk('new game'); time.sleep(.8); b.ev("document.querySelector('#nm60').value='T'")
clk('begin'); time.sleep(1.5); clk('skip'); time.sleep(1.5)
b.ev("S.pick&&beginGame('AZE')");time.sleep(2.5);b.ev("closeModal();closeModal();setSpeed(0)")
b.ev("PREF22.lang='ar';lang22()");time.sleep(2)
print(b.ev("[...document.querySelectorAll('[title],[aria-label]')].filter(e=>e.offsetParent&&/[A-Za-z]{3}/.test((e.title||'')+(e.getAttribute('aria-label')||''))).map(e=>(e.id||e.className||e.tagName)+'|'+e.title+'|'+(e.getAttribute('aria-label')||'')).join('\\n')"))
print(b.ev("AR4tu('Showing only my routes. Tap to show all.')"));print(b.ev("document.querySelector('#tlbtn,.tlbtn').title"));b.close()
