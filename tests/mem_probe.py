import sys, time, json
sys.path.insert(0,'/downloads/repo/tests')
from cdp import B
b=B(844,390,1)
try:
    b.go('file:///downloads/repo/index.html',wait=6)
    b.ev("(()=>{const st=document.querySelector('#start');if(st){st.classList.add('gone');st.style.display='none'}return 1})()")
    b.ev("(()=>{P3.testGame('EGY');S.speed=0;try{P3TUT.skip()}catch(e){}try{closeModal()}catch(e){}return 1})()")
    time.sleep(0.6)
    r=b.ev("""(()=>{const o={err:[]};try{const iso='ITA',A=lt22();A.pend=null;S.rel[iso]=50;const p0=ltPacc22(iso);
      ltSend22(iso,'offer',{amount:1000,cause:'trade',line:'x'});A.pend.seen=S.day;ltReply22(0);
      o.mem=JSON.stringify(mem22(iso));if(mem22(iso).length!==1)o.err.push('not recorded');
      const p1=ltPacc22(iso);o.p0=p0;o.p1=p1;if(!(p1<p0))o.err.push('trust not lower');
      A.cd={};ltSend22(iso,'request',{amount:1000,cause:'x',line:'y'});const m=S.inbox10[0];o.body=(m.body||'').replace(/<[^>]+>/g,' ').slice(-120);
      if(!/Memory:.*declined our trade offer/.test(m.body))o.err.push('no memory line');
      if(/undefined|NaN/.test(m.body))o.err.push('bad');
      A.pend.seen=S.day;ltReply22(1);if(mem22(iso).length!==2)o.err.push('second not recorded');
      for(let i=0;i<8;i++){A.cd={};ltSend22(iso,'offer',{amount:1,cause:'a',line:'b'});A.pend.seen=S.day;ltReply22(1)}
      if(mem22(iso).length!==5)o.err.push('cap '+mem22(iso).length)}catch(e){o.err.push(String(e))}return o})()""")
    print(json.dumps(r))
finally:
    b.close()
