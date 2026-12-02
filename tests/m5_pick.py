import sys,time,base64
sys.path.insert(0,'/downloads/repo/tests')
from cdp import B
b=B(844,390,1)
try:
    b.go('file:///downloads/repo/index.html',wait=6)
    print(b.ev("(()=>{const st=document.querySelector('#start');if(st){st.classList.add('gone');st.style.display='none'}P3.testGame('CAN');return [!!document.querySelector('.char'),document.querySelector('.char')&&document.querySelector('.char').outerHTML.slice(0,300)]})()"))
    time.sleep(1.5)
    r=b.cmd('Page.captureScreenshot',format='png');open('/downloads/pg/shots/m1/m5_pick.png','wb').write(base64.b64decode(r['data']))
    print(b.ev("(()=>{const c=document.querySelector('.char');if(!c)return 'none:'+document.querySelectorAll('.mdl').length;const s=getComputedStyle(c);const r=c.getBoundingClientRect();return [s.display,s.visibility,s.opacity,r.left,r.top,r.width,r.height,c.parentNode.className]})()"))
finally: b.close()
