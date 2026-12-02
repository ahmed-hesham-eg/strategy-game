import sys, time, json
sys.path.insert(0,'/downloads/repo/tests')
from cdp import B
b=B(844,390,1)
try:
    b.go('file:///downloads/repo/index.html',wait=6)
    b.ev("(()=>{const st=document.querySelector('#start');if(st){st.classList.add('gone');st.style.display='none'}return 1})()")
    b.ev("(()=>{P3.testGame('EGY');S.speed=0;try{P3TUT.skip()}catch(e){}try{closeModal()}catch(e){}return 1})()")
    time.sleep(0.6)
    r=b.ev("""(()=>{const o={err:[],t:[]};try{S.day=50;S.fl22=null;lt22().pend=null;
      for(let n=0;n<200;n++){S.appr=Math.max(S.appr,60);S.coins=Math.max(S.coins,1e6);lt22().pend=null;tickDay()}
      const L=(S.inbox10||[]).filter(m=>/^Pressure/.test(m.title));o.n=L.length;L.forEach(m=>{o.t.push(m.title);if(/undefined|NaN/.test(m.body))o.err.push('bad '+m.title)});
      if(L.length<2)o.err.push('too few');if(L.length>5)o.err.push('too many');
      if(new Set(L.map(m=>m.title.split(':')[1].trim().split(' ')[0])).size<2)o.err.push('no variety');
      S.fl22=null;S.appr=30;const n0=(S.inbox10||[]).length;for(let n=0;n<150;n++){S.appr=30;lt22().pend={iso:'ITA',type:'warning',d0:S.day,lapse:25,seen:S.day,data:{}};tickDay()}
      o.fl=JSON.stringify(S.fl22);o.n2=(S.inbox10||[]).filter(m=>/^Pressure/.test(m.title)).length;if(S.fl22.k!==0)o.err.push('fired while in trouble');
      if((window.__lt22err||[]).length)o.err.push(window.__lt22err.slice(0,2).join('|'))}catch(e){o.err.push(String(e))}return o})()""")
    print(json.dumps(r))
finally:
    b.close()
