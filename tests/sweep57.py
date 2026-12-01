import sys,time,json
sys.path.insert(0,'/tmp/strategy-game/tests')
from cdp import B
iso=sys.argv[1] if len(sys.argv)>1 else 'TUR'
b=B(900,720,1); b.go('file:///tmp/strategy-game/index.html?r=9#x',4.5)
b.ev("S.name='T';S.pick=false;beginGame('%s');closeModal();closeModal();setSpeed(0)"%iso)
b.ev("""window.__c=[];const ow=wnews;wnews=function(t){__c.push(['news',t]);return ow(t)};const ot=toast;toast=function(t){__c.push(['toast',String(t)]);return ot.apply(this,arguments)};
const oi=inbox10;inbox10=function(m){try{__c.push(['mailT',m.title]);__c.push(['mailB',String(m.body).replace(/<[^>]*>/g,' ')])}catch(e){}return oi.apply(this,arguments)}""")
b.ev("for(let i=0;i<500;i++){try{if(S.over)break;tickDay()}catch(e){}}")
b.ev("(W().r||[]).forEach(r=>{if(r.why)__c.push(['why',r.why])})")
b.ev("PREF22.lang='ar';lang22()")
print(b.ev("""(()=>{const seen={};const out=[];__c.forEach(([k,t])=>{const key=k+'|'+String(t).replace(/[0-9.]+/g,'N');if(seen[key])return;seen[key]=1;let a;try{a=AR4tu(t)}catch(e){a=null}
 const x=String(a||t).replace(/\\u2066|\\u2069/g,'');if(!a||/[A-Za-z]{4,}/.test(x))out.push(k+': '+String(t).slice(0,140)+(a?'  => '+a.slice(0,100):''))});return out.length+' / '+Object.keys(seen).length+'\\n'+out.join('\\n')})()"""))
b.close()
