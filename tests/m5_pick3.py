import sys,time,base64
sys.path.insert(0,'/downloads/repo/tests')
from cdp import B
b=B(844,390,1)
def shot(n):
    r=b.cmd('Page.captureScreenshot',format='png');open('/downloads/pg/shots/m1/m5_%s.png'%n,'wb').write(base64.b64decode(r['data']))
try:
    b.go('file:///downloads/repo/index.html',wait=6)
    b.ev("(()=>{const st=document.querySelector('#start');if(st){st.classList.add('gone');st.style.display='none'}P3.testGame('CAN');S.speed=0;try{P3TUT.skip()}catch(e){}closeModal();return 1})()")
    print(b.ev("leader('CAN').name+' '+typeof portrait60+' '+(window.portrait60&&portrait60('CAN').n)"))
    b.ev("openLeader26('CAN')");time.sleep(1.5);shot('lead')
    print(b.ev("[...document.querySelectorAll('img')].filter(i=>/leader/.test(i.src)).map(i=>i.naturalWidth+' '+i.src.slice(-20))"))
finally: b.close()
