import sys,time,json
sys.path.insert(0,'/tmp/strategy-game/tests')
from cdp import B
b=B(1280,720,1); b.go('file:///tmp/strategy-game/index.html?r=9#x',4.5)
def clk(t): b.ev("(()=>{const e=[...document.querySelectorAll('#menu60 *,#intro60 *,#start *')].filter(x=>x.children.length===0||x.tagName==='BUTTON').find(x=>x.textContent.trim().toLowerCase()==='%s');if(e)e.click()})()"%t)
b.ev("PREF22&&(PREF22.lang='ar');typeof lang22==='function'&&lang22()");time.sleep(.5)
print('setup',b.ev("[...document.querySelectorAll('input')].map(i=>i.id+'='+i.value+'|'+i.placeholder).join(' ; ')"))
clk('new game'); time.sleep(.8)
print('setup2',b.ev("[...document.querySelectorAll('input')].map(i=>i.id+'='+i.value+'|'+i.placeholder).join(' ; ')"))
b.ev("document.querySelector('#nm60').value='T'")
clk('begin'); time.sleep(1.5); clk('skip'); time.sleep(1.5)
b.ev("S.pick&&beginGame('MEX')");time.sleep(2.5);b.ev("closeModal();closeModal();setSpeed(0)")
b.ev("PREF22.lang='ar';lang22()");time.sleep(.8)
for s in ["Strike.","Shortage: Food","Shortage: Food, Iron","Power deficit","Shortage: Wood. Power deficit"]:
  print(s,'=>',b.ev("AR4tu(%s)"%json.dumps(s)))
print(b.ev("typeof ctx10==='function'&&JSON.stringify(Object.keys(RNAME))"))
b.ev("S.res.food=0;S.food=0;updHUD&&updHUD()");time.sleep(1.5)
print('banner',b.ev("[...document.querySelectorAll('[data-k=short]')].map(e=>e.textContent).join('|')"))
b.shot('ban56')
# find لأخشاب in mexico card
for iso in ['MEX','GHA','USA']:
  b.ev("closeModal();openForeign3('%s')"%iso);time.sleep(1.5)
  print(iso,b.ev("document.body.innerText.split('\\n').filter(l=>/لأخشاب|أخشاب|خشب/.test(l)).join(' | ')"))
b.close()
