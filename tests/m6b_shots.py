import sys,time,base64
sys.path.insert(0,'/downloads/repo/tests')
from cdp import B
W=int(sys.argv[1]) if len(sys.argv)>1 else 844;H=int(sys.argv[2]) if len(sys.argv)>2 else 390
b=B(W,H,1)
def shot(n):
    open('/downloads/pg/shots/m1/m6b_%s_%d.png'%(n,W),'wb').write(base64.b64decode(b.cmd('Page.captureScreenshot',format='png')['data']))
try:
    b.go('file:///downloads/repo/index.html',wait=6)
    b.ev("(()=>{const st=document.querySelector('#start');if(st){st.classList.add('gone');st.style.display='none'}P3.testGame('EGY');try{P3TUT.skip()}catch(e){}closeModal();S.gems=500;setSpeed(1);openResearch();return 1})()")
    time.sleep(1.5);shot('hub')
    for k in ('eco','war','dip','space'):
        b.ev("openBranch('%s')"%k);time.sleep(1);shot(k)
    print(b.logs[:3],b.console[-3:])
finally:b.close()
