import sys,time
sys.path.insert(0,'/tmp/strategy-game/tests')
from cdp import B
b=B(1280,720,1); b.go('file:///tmp/strategy-game/index.html?r=9#x',4.5)
def clk(t): b.ev("(()=>{const e=[...document.querySelectorAll('#menu60 *,#intro60 *,#start *')].filter(x=>x.children.length===0||x.tagName==='BUTTON').find(x=>x.textContent.trim().toLowerCase()==='%s');if(e)e.click()})()"%t)
clk('new game'); time.sleep(.8); b.ev("document.querySelector('#nm60').value='T'")
clk('begin'); time.sleep(1.5); clk('skip'); time.sleep(1.5)

b.ev("S.pick&&beginGame('PRY')");time.sleep(2.5);b.ev("closeModal()");b.ev("closeModal();setSpeed(0)");time.sleep(1)

b.ev("PREF22.lang='ar';lang22()");time.sleep(2)
print(b.ev("[...document.querySelectorAll('body *')].filter(e=>/غانا|Ghana/.test(e.textContent)&&!e.children.length).map(e=>e.tagName+'#'+e.id+'.'+e.className+':'+e.textContent.slice(0,40)+'@'+Math.round(e.getBoundingClientRect().x)+','+Math.round(e.getBoundingClientRect().y)).join(' ; ')"))
print(b.ev("JSON.stringify((S.deals||S.trade||[]).slice?(S.deals||S.trade||[]).slice(0,3):0)"))
b.shot('pry54')
b.close()
