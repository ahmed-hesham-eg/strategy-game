import sys,time
sys.path.insert(0,'/tmp/strategy-game/tests')
from cdp import B
lang=sys.argv[1]
b=B(1280,720,1); b.go('file:///tmp/strategy-game/index.html?r=1#x',4.5)
def clk(t): b.ev("(()=>{const e=[...document.querySelectorAll('#menu60 *,#intro60 *,#start *')].filter(x=>x.children.length===0||x.tagName==='BUTTON').find(x=>x.textContent.trim().toLowerCase()==='%s');if(e)e.click()})()"%t)
if lang=='ar': b.ev("PREF22.lang='ar';lang22()")
clk('new game'); time.sleep(.8); b.ev("document.querySelector('#nm60').value='T'")
clk('begin'); time.sleep(1.5); clk('skip'); time.sleep(1)
b.ev("beginGame('BRA')"); time.sleep(2); b.ev("closeModal()");time.sleep(1)
b.ev("openSheet('ARG',0)");time.sleep(1)
print(b.ev("JSON.stringify({pg:[...document.querySelectorAll('.pg50 .btn')].map(e=>e.textContent),btns:[...document.querySelectorAll('.sheet .btn,.dlg .btn,.mdl .btn')].map(e=>e.textContent.trim().slice(0,25)),tabs:[...document.querySelectorAll('.tabs *,.stabs *')].map(e=>e.textContent.trim()).slice(0,8),sh:document.querySelector('.sheet')?document.querySelector('.sheet').className:'', war:!!document.querySelector('.war50'),pg:SH.pg})"))
ok=b.ev("!!document.querySelector('.war50')&&document.querySelectorAll('.pg50 .btn').length===3");print('PASS' if ok else 'FAIL',lang);b.shot('SHEET_'+lang)
b.close()
sys.exit(0 if ok else 1)
