import sys,time
sys.path.insert(0,'/tmp/strategy-game/tests')
from cdp import B
b=B(390,844,1); b.go('file:///tmp/strategy-game/index.html?r=9#x',4.5)
def clk(t): b.ev("(()=>{const e=[...document.querySelectorAll('#menu60 *,#intro60 *,#start *')].filter(x=>x.children.length===0||x.tagName==='BUTTON').find(x=>x.textContent.trim().toLowerCase()==='%s');if(e)e.click()})()"%t)
clk('new game'); time.sleep(.8); b.ev("document.querySelector('#nm60').value='T'")
clk('begin'); time.sleep(1.5); clk('skip'); time.sleep(1.5)
b.ev("S.pick&&beginGame('MNG')");time.sleep(2.5);b.ev("closeModal();setSpeed(0)");time.sleep(2)

b.view(1280,720);b.ev("PREF22.lang='ar';lang22();S.log=[{d:46,t:'United States sends you a request. See the War room.',k:'War'},{d:45,t:'Power shortage: grid at 93%, factories run at that rate.',k:'Other'}];openPaper4()");time.sleep(1)
print('PAPER',b.ev("document.querySelector('#f2').innerText"));b.shot('request-paper-ar')
b.ev("closeModal();S.day=46;confirmNew50()");time.sleep(.7);b.shot('newgame-single-ar')
print(b.ev("JSON.stringify([...document.querySelectorAll('#f2 [onclick]')].map(e=>[e.textContent,e.getAttribute('onclick')]))"));b.ev("[...document.querySelectorAll('#f2 [onclick]')].find(e=>/enterPick/.test(e.getAttribute('onclick'))).click()");time.sleep(1)
print('CONFIRM',b.ev("JSON.stringify({picking:S.pick,modal:document.querySelector('#f2').innerText})"));b.shot('newgame-picker-ar')
b.close()
