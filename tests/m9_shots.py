import sys,time,base64
sys.path.insert(0,'/downloads/repo/tests')
from cdp import B
W=int(sys.argv[1]) if len(sys.argv)>1 else 844;H=int(sys.argv[2]) if len(sys.argv)>2 else 390
css=open(sys.argv[3]).read() if len(sys.argv)>3 else ''
b=B(W,H,1)
def shot(n):
    open('/downloads/pg/shots/m1/m9_%s_%d.png'%(n,W),'wb').write(base64.b64decode(b.cmd('Page.captureScreenshot',format='png')['data']))
try:
    b.go('file:///downloads/repo/index.html',wait=6)
    b.ev("(()=>{const st=document.querySelector('#start');if(st){st.classList.add('gone');st.style.display='none'}P3.testGame('USA');try{P3TUT.skip()}catch(e){}closeModal();setSpeed(1);return 1})()")
    if css:b.ev("(()=>{const s=document.createElement('style');s.textContent=%r;document.head.appendChild(s)})()"%css)
    if len(sys.argv)>4:b.ev(open(sys.argv[4]).read())
    for k,z in (('USA',2.2),('EGY',2.4),('CHN',1.2)):
        b.ev("centerOn('%s',%s)"%(k,z));time.sleep(2.5);shot(k)
finally:b.close()
