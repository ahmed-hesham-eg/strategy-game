import sys,time,re,json
sys.path.insert(0,'/tmp/strategy-game/tests')
from cdp import B
b=B(1280,720,1); b.go('file:///tmp/strategy-game/index.html?r=9#x',4.5)
def clk(t): b.ev("(()=>{const e=[...document.querySelectorAll('#menu60 *,#intro60 *,#start *')].filter(x=>x.children.length===0||x.tagName==='BUTTON').find(x=>x.textContent.trim().toLowerCase()==='%s');if(e)e.click()})()"%t)
clk('new game'); time.sleep(.8); b.ev("document.querySelector('#nm60').value='T'")
clk('begin'); time.sleep(1.5); clk('skip'); time.sleep(1.5)
b.ev("S.pick&&beginGame('EGY')");time.sleep(2.5);b.ev("closeModal();closeModal();setSpeed(0)")
b.ev("PREF22.lang='ar';lang22()");time.sleep(.8)
js=r"""(()=>{const out=[];const TK=[{me:'EGY',rival:'RUS',patron:'USA',nb:'SDN',nb2:'ISR',res:'oil',give:'iron'},{me:'EGY',rival:'DEU',patron:'CHN',nb:'LBY',nb2:'SAU',res:'food',give:'wood'}];
const tr=s=>{let v;try{v=AR4tu(s)}catch(e){}return typeof v==='string'?v:s};
const chk=(id,kind,s)=>{s=String(s).replace(/\u2066|\u2069/g,'');const parts=s.split(/<[^>]*>/).map(x=>x.trim()).filter(x=>x&&/[A-Za-z]/.test(x));parts.forEach(p=>{const v=tr(p).replace(/[\u2066\u2069]/g,'');const lat=v.replace(/\d+(\.\d+)?[kKMB%]?/g,'').match(/[A-Za-z]{3,}/g);if(v===p||lat)out.push([id,kind,p,v])})};
EVENTS.forEach(ev=>TK.forEach((tk,i)=>{const c=card10({id:ev.id,tk});if(!c)return;chk(ev.id,'title',c.title);chk(ev.id,'text',c.text);
 Object.values(ev.adv||{}).forEach(a=>chk(ev.id,'adv',tok10(a,tk)));
 (ev.opts||[]).forEach(o=>{chk(ev.id,'opt',tok10(o.t,tk));if(o.log)chk(ev.id,'log',tok10(o.log,tk));try{chk(ev.id,'pv',pv10(o,tk))}catch(e){}})}));
const seen={};return JSON.stringify(out.filter(r=>{const k=r[2];if(seen[k])return false;seen[k]=1;return true}))})()"""
r=json.loads(b.ev(js) or '[]')
json.dump(r,open('/tmp/evbad55.json','w'),ensure_ascii=False)
print(len(r))
for x in r: print(x[0],x[1],'|',x[2][:110],'=>',x[3][:70])
b.close()
