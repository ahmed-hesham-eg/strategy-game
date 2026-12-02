import sys,time,base64
sys.path.insert(0,'/downloads/repo/tests')
from cdp import B
W=int(sys.argv[1]) if len(sys.argv)>1 else 844;H=int(sys.argv[2]) if len(sys.argv)>2 else 390
b=B(W,H,1)
def shot(n):
    open('/downloads/pg/shots/m1/m8_%s_%d.png'%(n,W),'wb').write(base64.b64decode(b.cmd('Page.captureScreenshot',format='png')['data']))
try:
    b.go('file:///downloads/repo/index.html',wait=6)
    b.ev("(()=>{const st=document.querySelector('#start');if(st){st.classList.add('gone');st.style.display='none'}P3.testGame('EGY');try{P3TUT.skip()}catch(e){}closeModal();setSpeed(1);return 1})()")
    time.sleep(1)
    for n,f in (('vic','openVictory()'),('rank','openRank29()'),('stock','openStock()'),('space','openSpace("moon")')):
        b.ev(f);time.sleep(1);shot(n);b.ev("closeModal();try{closeMain()}catch(e){}")
finally:b.close()
