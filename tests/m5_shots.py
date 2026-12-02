import sys,time,base64
sys.path.insert(0,'/downloads/repo/tests')
from cdp import B
b=B(844,390,1)
def shot(n):
    r=b.cmd('Page.captureScreenshot',format='png');open('/downloads/pg/shots/m1/m5_%s.png'%n,'wb').write(base64.b64decode(r['data']))
try:
    b.go('file:///downloads/repo/index.html',wait=6)
    b.ev("(()=>{const st=document.querySelector('#start');if(st){st.classList.add('gone');st.style.display='none'}P3.testGame('EGY');S.speed=0;try{P3TUT.skip()}catch(e){}closeModal();S.coins=5e6;return 1})()")
    for n,f in [('trade',"TR.iso='DEU';openTrade()"),('build',"openBuild()"),('bdlg',"BM={id:'thermal',q:1};renderBuild&&renderBuild()")]:
        b.ev("closeMain();closeModal();"+f);time.sleep(.9);shot(n)
    b.ev("closeMain();closeModal();openBuild()");time.sleep(.8)
    r=b.ev("(()=>{const c=[...document.querySelectorAll('.bcard,.pcard2,[onclick^=\"openBdlg\"],[onclick^=\"buildDlg\"]')][0];if(!c)return null;const r=c.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2,c.className,c.getAttribute('onclick')]})()")
    print(r)
    if r:
        for t in ('mousePressed','mouseReleased'): b.cmd('Input.dispatchMouseEvent',type=t,x=r[0],y=r[1],button='left',clickCount=1)
        time.sleep(.7);shot('bdlg')
    print(b.logs[:3])
finally: b.close()
