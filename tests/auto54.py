import sys,time
sys.path.insert(0,'/tmp/strategy-game/tests')
from cdp import B
b=B(1280,720,1); b.go('file:///tmp/strategy-game/index.html?r=9#x',4.5)
def clk(t): b.ev("(()=>{const e=[...document.querySelectorAll('#menu60 *,#intro60 *,#start *')].filter(x=>x.children.length===0||x.tagName==='BUTTON').find(x=>x.textContent.trim().toLowerCase()==='%s');if(e)e.click()})()"%t)
clk('new game'); time.sleep(.8); b.ev("document.querySelector('#nm60').value='T'")
clk('begin'); time.sleep(1.5); clk('skip'); time.sleep(1.5)

b.ev("S.pick&&beginGame('PRY')");time.sleep(2.5);b.ev("closeModal()");b.ev("closeModal();setSpeed(0)");time.sleep(1)

b.ev("S.day=5;window.__t=[];const _t=toast;toast=function(t){__t.push(t);return _t.apply(this,arguments)}")
# panel open: sheet
b.ev("openSheet('BOL',0)");time.sleep(.5)
b.ev("window.__n=__t.length")
time.sleep(16)
print('with panel',b.ev("__t.slice(__n||0).filter(x=>/Autosaved/.test(x)).length"))
b.ev("closeModal();try{closeF1&&closeF1()}catch(e){}");b.ev("document.querySelectorAll('.dlg,.mdl').forEach(e=>e.remove());F1.style.display='none';F1.innerHTML='';FL.style.display='none';FL.innerHTML=''")
b.ev("window.__n=__t.length");time.sleep(16)
print('no panel',b.ev("__t.slice(__n).filter(x=>/Autosaved/.test(x)).length"))
b.close()
