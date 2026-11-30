import sys,time
sys.path.insert(0,'/tmp/strategy-game/tests')
from cdp import B
b=B(390,844,1); b.go('file:///tmp/strategy-game/index.html?r=9#x',4.5)
def clk(t): b.ev("(()=>{const e=[...document.querySelectorAll('#menu60 *,#intro60 *,#start *')].filter(x=>x.children.length===0||x.tagName==='BUTTON').find(x=>x.textContent.trim().toLowerCase()==='%s');if(e)e.click()})()"%t)
clk('new game'); time.sleep(.8); b.ev("document.querySelector('#nm60').value='T'")
clk('begin'); time.sleep(1.5); clk('skip'); time.sleep(1.5)
b.ev("S.pick&&beginGame('MNG')");time.sleep(2.5);b.ev("closeModal();setSpeed(0)");time.sleep(2)

b.view(1280,720);b.ev("PREF22.lang='ar';lang22();S.log=[{d:90,t:'Germany imposed sanctions on Belarus after the border incident.',k:'UN'}];openPaper4()");time.sleep(1);print('PAPER',b.ev("document.querySelector('#f2').innerText"));b.shot('sanctions-paper-ar')
b.ev("closeModal();openBuild()");time.sleep(1);print('BUILD',b.ev("document.body.innerText"));b.shot('build-research-ar')
b.ev("(async()=>{closeModal();S.day=7;MY='KAZ';await svSave(false,3);S.day=147;MY='MRT';svSaveSlot(3)})()");time.sleep(1);print('OVERWRITE',b.ev("document.querySelector('#f2').innerText"));b.shot('overwrite-ar')
b.close()
