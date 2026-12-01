import sys,time,json
sys.path.insert(0,'/tmp/strategy-game/tests')
from cdp import B
L=list(json.load(open('/tmp/lits.json')))+list(json.load(open('/tmp/lits55.json')))
L=list(dict.fromkeys(L))
def run(url):
    b=B(1280,720,1); b.go(url,4.5)
    def clk(t): b.ev("(()=>{const e=[...document.querySelectorAll('#menu60 *,#intro60 *,#start *')].filter(x=>x.children.length===0||x.tagName==='BUTTON').find(x=>x.textContent.trim().toLowerCase()==='%s');if(e)e.click()})()"%t)
    clk('new game'); time.sleep(.8); b.ev("document.querySelector('#nm60').value='T'")
    clk('begin'); time.sleep(1.5); clk('skip'); time.sleep(1.5)
    b.ev("S.pick&&beginGame('NGA')");time.sleep(2.5);b.ev("closeModal();closeModal();setSpeed(0)")
    b.ev("PREF22.lang='ar';lang22()");time.sleep(.8)
    out=[]
    for i in range(0,len(L),400):
        r=b.ev("%s.map(s=>{try{return AR4tu(s)}catch(e){return 'ERR'}})"%json.dumps(L[i:i+400]));out+=r
    b.close();return out
a=run('file:///tmp/strategy-game/old55.html?r=9#x');time.sleep(2)
c=run('file:///tmp/strategy-game/index.html?r=9#x')
d=[(k,x,y) for k,x,y in zip(L,a,c) if x!=y]
print(len(L),len(d))
for k,x,y in d[:60]: print(k[:70],'|',(x or '')[:60],'=>',(y or '')[:60])
