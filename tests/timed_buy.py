# lane1: timed (green) buttons in Trade / Gift / Embassy dialogs charge coins and queue the job, with real clicks.
import sys,os,time
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from cdp import B
URL=os.environ.get('GAME','file:///tmp/strategy-game/index.html')
err=[]
for W,H in ((390,844),(1280,720)):
    b=B(W,H,1); b.go(URL+'?r=1#x',4.5)
    def clk(t): b.ev("(()=>{const e=[...document.querySelectorAll('#menu60 *,#intro60 *,#start *')].filter(x=>x.children.length===0||x.tagName==='BUTTON').find(x=>x.textContent.trim().toLowerCase()==='%s');if(e)e.click()})()"%t)
    clk('new game'); time.sleep(.8); b.ev("document.querySelector('#nm60').value='T'")
    clk('begin'); time.sleep(1.5); clk('skip'); time.sleep(1)
    b.ev("beginGame('UKR')"); time.sleep(2.5); b.ev("closeModal()")
    def press():
        r=b.ev("(()=>{const e=document.querySelector('.btn.green.two');if(!e)return null;const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===e||e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))]})()")
        if not r or not r[2]: return False
        for t in ('mousePressed','mouseReleased'): b.cmd('Input.dispatchMouseEvent',type=t,x=r[0],y=r[1],button='left',clickCount=1)
        time.sleep(.6); return True
    b.ev("openNation('LVA')"); time.sleep(.6); b.ev("tradeWith50('LVA');TR.q=1001;refreshOpen()"); time.sleep(.5)
    c0=b.ev("S.coins");q0=b.ev("S.q.length")
    if not press(): err.append('%d trade: green button missing or covered'%W)
    elif not (b.ev("S.coins")<c0 and b.ev("S.q.length")==q0+1): err.append('%d trade buy no effect'%W)
    for k in ('gift','embassy'):
        b.ev("closeModal();openNation('LVA')"); time.sleep(.6); 1
        b.ev("(()=>{const a=ACTS.find(x=>x.k==='%s');openActModal(a,CD['LVA'],0)})()"%k); time.sleep(.6)
        c0=b.ev("S.coins");q0=b.ev("S.q.length")
        if not press(): err.append('%d %s: green button not found'%(W,k)); continue
        if not (b.ev("S.coins")<c0 or b.ev("S.q.length")>q0): err.append('%d %s timed start no effect'%(W,k))
    b.close()
print({'err':err})
