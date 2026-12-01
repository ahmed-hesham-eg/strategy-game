import sys,time,re,json
sys.path.insert(0,'/tmp/strategy-game/tests')
from cdp import B
b=B(1280,720,1); b.go('file:///tmp/strategy-game/index.html?r=9#x',4.5)
def clk(t): b.ev("(()=>{const e=[...document.querySelectorAll('#menu60 *,#intro60 *,#start *')].filter(x=>x.children.length===0||x.tagName==='BUTTON').find(x=>x.textContent.trim().toLowerCase()==='%s');if(e)e.click()})()"%t)
clk('new game'); time.sleep(.8); b.ev("document.querySelector('#nm60').value='T'")
clk('begin'); time.sleep(1.5); clk('skip'); time.sleep(1.5)
b.ev("S.pick&&beginGame('SAU')");time.sleep(2.5);b.ev("closeModal();closeModal();setSpeed(0)")
b.ev("PREF22.lang='ar';lang22()");time.sleep(.8)
L=json.load(open('/tmp/lits55.json'));keys=list(L);bad=[]
for i in range(0,len(keys),300):
  ch=keys[i:i+300]
  r=b.ev("%s.map(s=>{try{return AR4tu(s)}catch(e){return s}})"%json.dumps(ch))
  for k,v in zip(ch,r or []):
    v=v if isinstance(v,str) else k
    if v==k or re.search(r'[A-Za-z]{4,}',re.sub(r'[\u2066\u2069]','',v)): bad.append(k)
json.dump({k:L[k] for k in bad},open('/tmp/bad55.json','w'),ensure_ascii=False,indent=0)
print(len(keys),len(bad))
b.close()
