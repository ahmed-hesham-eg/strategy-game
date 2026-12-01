import sys,time
sys.path.insert(0,'/tmp/strategy-game/tests')
from cdp import B
for w,h,n in((1280,720,'set55_d'),(390,844,'set55_m')):
    b=B(w,h,1); b.go('file:///tmp/strategy-game/index.html?r=9#x',4.5)
    def clk(t): b.ev("(()=>{const e=[...document.querySelectorAll('#menu60 *,#intro60 *,#start *')].filter(x=>x.children.length===0||x.tagName==='BUTTON').find(x=>x.textContent.trim().toLowerCase()==='%s');if(e)e.click()})()"%t)
    clk('new game'); time.sleep(.8); b.ev("document.querySelector('#nm60').value='T'")
    clk('begin'); time.sleep(1.5); clk('skip'); time.sleep(1.5)
    b.ev("S.pick&&beginGame('EGY')");time.sleep(2.5);b.ev("closeModal();setSpeed(0)");time.sleep(1)
    b.ev("PREF22.lang='ar';lang22();openSet22()");time.sleep(1.5)
    print(b.ev("(()=>{const s=document.querySelector('#setsc'),c=getComputedStyle(s);const p=s.parentNode,pc=getComputedStyle(p);return pc.maxHeight+' '+pc.height+' '+p.scrollHeight+' '+p.clientHeight+' | '+c.maxHeight+' '+c.overflowY+' '+c.height+' '+s.clientHeight+' '+s.scrollHeight+' '+s.offsetHeight+' '+s.getBoundingClientRect().height+' '+s.parentNode.className+' '+getComputedStyle(s.parentNode).overflow})()"));print(n,b.ev("(()=>{const s=document.querySelector('#setsc'),f=document.querySelector('.mdl .mfoot,.mfoot');const hp=document.querySelector('.l4hap');return JSON.stringify({sc:s.scrollHeight,ch:s.clientHeight,sb:Math.round(s.getBoundingClientRect().bottom),foot:f&&Math.round(f.getBoundingClientRect().top),hap:hp&&[hp.parentNode.id,Math.round(hp.getBoundingClientRect().bottom)]})})()"))
    b.shot(n)
    b.ev("document.querySelector('#setsc').parentNode.scrollTop=9999");time.sleep(.4);b.shot(n+'b'); b.close()
