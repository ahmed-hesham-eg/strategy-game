import sys,time,re,json
sys.path.insert(0,'/tmp/strategy-game/tests')
from cdp import B
b=B(1280,720,1); b.go('file:///tmp/strategy-game/index.html?r=9#x',4.5)
def clk(t): b.ev("(()=>{const e=[...document.querySelectorAll('#menu60 *,#intro60 *,#start *')].filter(x=>x.children.length===0||x.tagName==='BUTTON').find(x=>x.textContent.trim().toLowerCase()==='%s');if(e)e.click()})()"%t)
clk('new game'); time.sleep(.8); b.ev("document.querySelector('#nm60').value='T'")
clk('begin'); time.sleep(1.5); clk('skip'); time.sleep(1.5)
b.ev("S.pick&&beginGame('EGY')");time.sleep(2.5);b.ev("closeModal();closeModal();setSpeed(0)")
b.ev("PREF22.lang='ar';lang22()");time.sleep(.8)
L=json.load(open('/tmp/tmpl55.json'));keys=list(L);bad=[]
for i in range(0,len(keys),150):
  ch=keys[i:i+150]
  js=r"""__X__.map(s=>{const parts=s.split(/<[^>]*>/).map(x=>x.replace(/&middot;/g,'·').replace(/&amp;/g,'&').trim()).filter(x=>x&&/[A-Za-z]{3,}/.test(x));const bad=[];parts.forEach(p=>{const sl=p.match(/\b12\b/g)||[];const alts=['12','Iran','iron'];const K=Math.min(sl.length,5);let ok=false;const tot=Math.pow(3,K);for(let m=0;m<tot&&!ok;m++){let c=m,idx=0;const q=p.replace(/\b12\b/g,()=>{const a=idx<K?alts[Math.floor(c/Math.pow(3,idx))%3]:'12';idx++;return a});let v;try{v=AR4tu(q)}catch(e){}if(typeof v!=='string')v=q;v=v.replace(/[\u2066\u2069]/g,'');const lat=v.replace(/\d+(\.\d+)?[kKMB%]?/g,'').match(/[A-Za-z]{3,}/g);ok=!(v===q||lat)};if(!ok){let v;try{v=AR4tu(p)}catch(e){};bad.push([p,v||p])}});return bad})""".replace("__X__",json.dumps(ch))
  r=b.ev(js) or []
  for k,x in zip(ch,r):
    if x: bad.append((L[k],k[:80],x))
json.dump(bad,open('/tmp/tmplbad.json','w'),ensure_ascii=False)
print(len(keys),len(bad))
for f,k,x in bad: print(f,'|',' || '.join(p for p,v in x)[:150])
b.close()
