import sys, time, json
sys.path.insert(0,'/downloads/repo/tests')
from cdp import B
b=B(844,390,1)
try:
    b.go('file:///downloads/repo/index.html',wait=6)
    b.ev("(()=>{const st=document.querySelector('#start');if(st){st.classList.add('gone');st.style.display='none'}return 1})()")
    b.ev("(()=>{P3.testGame('EGY');S.speed=0;try{P3TUT.skip()}catch(e){}try{closeModal()}catch(e){}return 1})()")
    time.sleep(0.6)
    r=b.ev("""(()=>{const o={err:[]};try{S.appr=Math.max(S.appr,60);for(let n=0;n<65;n++){S.appr=Math.max(S.appr,40);tickDay();if(S.over)S.over=0}
      const L=(S.inbox10||[]).filter(m=>/^State of the nation/.test(m.title));o.n=L.length;o.sample=L[L.length-1]?(L[L.length-1].body||'').replace(/<[^>]+>/g,' ').slice(0,300):'';
      if(L.length<1)o.err.push('no letter');if(/undefined|NaN/.test(o.sample))o.err.push('bad value');
      if((window.__lt22err||[]).length)o.err.push(window.__lt22err.slice(0,2).join('|'))}catch(e){o.err.push(String(e))}return o})()""")
    print(json.dumps(r))
finally:
    b.close()
