import sys,time,re
sys.path.insert(0,'/tmp/strategy-game/tests')
from cdp import B
b=B(1280,720,1); b.go('file:///tmp/strategy-game/index.html?r=9#x',4.5)
def clk(t): b.ev("(()=>{const e=[...document.querySelectorAll('#menu60 *,#intro60 *,#start *')].filter(x=>x.children.length===0||x.tagName==='BUTTON').find(x=>x.textContent.trim().toLowerCase()==='%s');if(e)e.click()})()"%t)
clk('new game'); time.sleep(.8); b.ev("document.querySelector('#nm60').value='T'")
clk('begin'); time.sleep(1.5); clk('skip'); time.sleep(1.5)


import json
L=json.load(open('/tmp/good55.json'));keys=list(L)
b.ev("S.pick&&beginGame('SAU')");time.sleep(2.5);b.ev("closeModal();closeModal();setSpeed(0)")
b.ev("PREF22.lang='ar';lang22()");time.sleep(.8)

bad=[]
b.ev("window.__sw=document.createElement('div');__sw.id='sw54';__sw.style.cssText='position:fixed;left:0;top:0;width:10px;height:10px;overflow:hidden;opacity:0;pointer-events:none';document.body.appendChild(__sw)")
for i in range(0,len(keys),200):
  ch=keys[i:i+200]
  b.ev("__sw.innerHTML='';%s.forEach(s=>{const p=document.createElement('div');p.className='btn';p.textContent=s;__sw.appendChild(p)})"%json.dumps(ch))
  time.sleep(1.2)
  r=b.ev("[...__sw.children].map(p=>p.textContent)")
  for k,v in zip(ch,r or []):
    if v==k or re.search(r'[A-Za-z]{4,}',re.sub(r'[\u2066\u2069]','',v)): bad.append(k)
bad=[k for k in bad];json.dump(bad,open('/tmp/bad55d.json','w'),ensure_ascii=False)
print(len(keys),len(bad))
b.close()
