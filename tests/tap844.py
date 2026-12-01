import sys,time
sys.path.insert(0,'/tmp/strategy-game/tests')
from cdp import B
b=B(844,390,2); b.go('file:///tmp/strategy-game/index.html?r=9#x',4.5)
def clk(t): b.ev("(()=>{const e=[...document.querySelectorAll('#menu60 *,#intro60 *,#start *')].filter(x=>x.children.length===0||x.tagName==='BUTTON').find(x=>x.textContent.trim().toLowerCase()==='%s');if(e)e.click()})()"%t)
clk('new game'); time.sleep(.8); b.ev("document.querySelector('#nm60').value='T'")
clk('begin'); time.sleep(1.5); clk('skip'); time.sleep(1.5)
b.ev("S.pick&&beginGame('MLI')");time.sleep(2.5);b.ev("closeModal()");b.ev("closeModal();setSpeed(0)");time.sleep(1)
b.ev("PREF22.lang='ar';lang22()");time.sleep(.5)

b.ev("PREF22.lang='ar';lang22()")
b.ev("S.rel.DZA=20;S.rel.MRT=20;openSheet('DZA',0)");time.sleep(1)
print(b.ev("""(()=>{const e=[...document.querySelectorAll('[onclick*=attack]')];return e.map(x=>{const r=x.getBoundingClientRect();const t=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return [x.getAttribute('onclick'),Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height),t===x||x.contains(t)]})})()"""))
b.shot('sheet844')
b.ev("actClick('attack')");time.sleep(1);b.shot('pick844')
print(b.ev("(()=>{const e=[...document.querySelectorAll('*')].filter(x=>x.children.length==0&&/▼/.test(x.textContent));return e.map(x=>x.tagName+'.'+x.className+'#'+x.id+' par='+x.parentNode.className+' pos='+getComputedStyle(x).position)})()"))
b.close()
