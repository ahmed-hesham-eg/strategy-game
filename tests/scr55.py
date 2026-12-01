import sys,time,json
sys.path.insert(0,'/tmp/strategy-game/tests')
from cdp import B
b=B(1280,720,1); b.go('file:///tmp/strategy-game/index.html?r=9#x',4.5)
def clk(t): b.ev("(()=>{const e=[...document.querySelectorAll('#menu60 *,#intro60 *,#start *')].filter(x=>x.children.length===0||x.tagName==='BUTTON').find(x=>x.textContent.trim().toLowerCase()==='%s');if(e)e.click()})()"%t)
clk('new game'); time.sleep(.8); b.ev("document.querySelector('#nm60').value='T'")
clk('begin'); time.sleep(1.5); clk('skip'); time.sleep(1.5)
b.ev("S.pick&&beginGame('NGA')");time.sleep(2.5);b.ev("closeModal();closeModal();setSpeed(0)")
b.ev("PREF22.lang='ar';lang22()");time.sleep(.8)
LAT="""(()=>{const m=document.querySelector('.mdl')||document.body;const w=document.createTreeWalker(m,NodeFilter.SHOW_TEXT);const o=[];let n;while(n=w.nextNode()){const t=n.textContent.replace(/[\\u2066-\\u2069]/g,'').trim();if(/[A-Za-z]{3,}/.test(t)&&!/^(Georgia|px)/.test(t)&&n.parentNode.tagName!=='STYLE'&&n.parentNode.tagName!=='SCRIPT')o.append?0:o.push(t.slice(0,90))}return JSON.stringify(o)})()"""
def scr(name,js,wait=1.5):
    wait=3.5 if name=='war55' else wait
    b.ev("closeModal();closeModal()");b.ev(js);time.sleep(wait)
    r=json.loads(b.ev(LAT) or '[]');print('==',name,len(r));[print('  ',x) for x in r[:60]];b.shot(name)
scr('dos55',"openForeign3('GHA')")
scr('route55',"RT.length=0;RT.push({a:'NGA',b:'GHA',kind:'trade',res:'food',deal:{since:5,until:S.day+160,qty:120,price:9,why:'Ghana lacks Food.'}});routeInfo(0)")
scr('war55',"newWar47('GHA','att','');setTimeout(()=>{[...document.querySelectorAll('body *')].filter(e=>/اضغط للمتابعة/.test(e.textContent)&&e.children.length===0).forEach(e=>{let n=e;for(let i=0;i<4&&n;i++){n.click&&n.click();n=n.parentNode}});setTimeout(()=>{closeModal();openWar47()},500)},800)")
scr('bld55',"openBuildModal('thermal')")
scr('bld55b',"openBuildModal('metal')")

b.ev("closeModal()")


b.close()
