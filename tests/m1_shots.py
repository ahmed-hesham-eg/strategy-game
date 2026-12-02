import sys,time,base64,json
sys.path.insert(0,'/downloads/repo/tests')
from cdp import B
b=B(844,390,1)
def shot(n):
    r=b.cmd('Page.captureScreenshot',format='png');open('/downloads/pg/shots/m1/%s.png'%n,'wb').write(base64.b64decode(r['data']))
try:
    b.go('file:///downloads/repo/index.html',wait=6)
    b.ev("(()=>{const st=document.querySelector('#start');if(st){st.classList.add('gone');st.style.display='none'}return 1})()")
    b.ev("(()=>{P3.testGame('EGY');S.speed=0;try{P3TUT.skip()}catch(e){}try{closeModal()}catch(e){}return 1})()")
    time.sleep(1.5)
    JS="""(()=>{const out=[];const seen=new Set();document.querySelectorAll('#app [onclick], #app .fb, #app .qb, #app .rb22').forEach(e=>{const r=e.getBoundingClientRect();const cs=getComputedStyle(e);if(r.width<4||r.height<4||cs.visibility==='hidden'||cs.display==='none'||r.right<0||r.left>844||r.bottom<0||r.top>390)return;if(e.closest('.mdl,.dlg'))return;const k=Math.round(r.left)+','+Math.round(r.top);if(seen.has(k))return;seen.add(k);out.push([e.id||'',(e.getAttribute('onclick')||'').slice(0,28),Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height)])});return out})()"""
    for x in b.ev(JS):print(x)
    shot('map')
    b.ev("openMenu()");time.sleep(.5);shot('menu')
    b.ev("closeModal();openLayers1()");time.sleep(.5);shot('layers')
    for n,f in [('gov','openGov()'),('army','openArmy()'),('mil','openMil()'),('build','openBuild()'),('research','openResearch()'),('trade','openTrade()'),('nation','openNation()'),('treasury','openTreasury()')]:
        b.ev('closeMain();closeModal();'+f);time.sleep(.7);shot(n)
    print('errs',b.logs[:5])
finally: b.close()
