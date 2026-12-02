import sys,time,base64
sys.path.insert(0,'/downloads/repo/tests')
from cdp import B
b=B(640,360,1)
def shot(n):
    r=b.cmd('Page.captureScreenshot',format='png');open('/downloads/pg/shots/m1/s_%s.png'%n,'wb').write(base64.b64decode(r['data']))
try:
    b.go('file:///downloads/repo/index.html',wait=6)
    b.ev("(()=>{const st=document.querySelector('#start');if(st){st.classList.add('gone');st.style.display='none'}P3.testGame('EGY');S.speed=0;try{P3TUT.skip()}catch(e){}closeModal();return 1})()")
    time.sleep(1);shot('map')
    for n,f in [('gov','openGov()'),('res','openResearch()')]:
        b.ev("closeMain();closeModal();"+f);time.sleep(.8);shot(n)
finally: b.close()
