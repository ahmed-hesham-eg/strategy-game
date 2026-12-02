import sys,time,base64
sys.path.insert(0,'/downloads/repo/tests')
from cdp import B
b=B(844,390,1)
def shot(n):
    r=b.cmd('Page.captureScreenshot',format='png');open('/downloads/pg/shots/m1/m3_%s.png'%n,'wb').write(base64.b64decode(r['data']))
try:
    b.go('file:///downloads/repo/index.html',wait=6)
    b.ev("(()=>{const st=document.querySelector('#start');if(st){st.classList.add('gone');st.style.display='none'}P3.testGame('EGY');S.speed=0;try{P3TUT.skip()}catch(e){}closeModal();return 1})()")
    iso=sys.argv[1] if len(sys.argv)>1 else 'CAN'
    for p in range(5):
        b.ev("closeMain();closeModal();openSheet('%s',%d)"%(iso,p));time.sleep(.8);shot('p%d'%p)
    print(b.logs[:3])
finally: b.close()
