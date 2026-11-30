import sys,time
sys.path.insert(0,'/tmp/strategy-game/tests')
from cdp import B
b=B(1280,720,1); b.go('file:///tmp/strategy-game/index.html?r=9#x',4.5)
def clk(t): b.ev("(()=>{const e=[...document.querySelectorAll('#menu60 *,#intro60 *,#start *')].filter(x=>x.children.length===0||x.tagName==='BUTTON').find(x=>x.textContent.trim().toLowerCase()==='%s');if(e)e.click()})()"%t)
b.ev("PREF22.lang='ar';lang22()")
clk('new game'); time.sleep(.8); b.ev("document.querySelector('#nm60').value='T'")
clk('begin'); time.sleep(1.5); clk('skip'); time.sleep(1.5)
b.ev("PREF22.lang='ar';lang22()");time.sleep(1.5)
print('PAL',b.ev("[...document.querySelectorAll('body *:not(script):not(style)')].filter(e=>!e.children.length&&/Palest|فلسطين/.test(e.textContent)).filter(e=>e.offsetParent).map(e=>e.textContent.slice(0,40)).join(' | ')"))
b.ev("S.pick&&selectStart&&selectStart('PSE')");time.sleep(1.5)
print('PICK',b.ev("document.querySelector('#pickbar')?document.querySelector('#pickbar').innerText.slice(0,80):'nobar'"));b.shot('picker-pal-ar');b.close()
