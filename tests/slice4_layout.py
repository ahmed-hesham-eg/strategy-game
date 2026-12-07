import sys, time, json
sys.path.insert(0,'/downloads/repo/tests')
from cdp import B
b=B(844,390,1)
try:
    b.go('file:///downloads/repo/index.html',wait=6)
    b.ev("(()=>{const st=document.querySelector('#start');if(st){st.classList.add('gone');st.style.display='none'}return 1})()")
    b.ev("(()=>{P3.testGame('EGY');S.speed=0;try{P3TUT.skip()}catch(e){}try{closeModal()}catch(e){}return 1})()")
    time.sleep(0.6)
    res={}
    for typ in ['offer','request','proposal','ultimatum','warning']:
        r=b.ev("""(()=>{try{const iso='ITA',A=lt22();A.pend=null;S.rel[iso]=30;
          ltSend22(iso,'%s',{amount:123456,cause:'You embargoed their goods and closed the Suez route to their ships and seized a cargo vessel in the strait and refused every offer of talks',line:'x'});
          A.pend&&(A.pend.seen=null);S.mtab11='dip';openMail(iso);
          const btns=[...document.querySelectorAll('.dlg .btn')].filter(x=>/^(Accept|Pay|Counter|Decline|Refuse)/.test((x.textContent||'').trim()));
          if(!btns.length)return {err:'no buttons'};
          let pane=btns[0].parentElement;while(pane&&!/auto|scroll|hidden/.test(getComputedStyle(pane).overflowY))pane=pane.parentElement;
          const pr=(pane||document.querySelector('.dlg')).getBoundingClientRect();
          const bb=Math.max(...btns.map(x=>x.getBoundingClientRect().bottom));
          const d=document.querySelector('.dlg');
          return {bottomGap:Math.round(pr.bottom-bb),hOverflow:d.scrollWidth-d.clientWidth,n:btns.length}}catch(e){return{err:String(e)}}})()"""%typ)
        res[typ]=r
        b.ev("(()=>{try{lt22().pend=null;closeModal()}catch(e){}return 1})()")
    print(json.dumps(res))
    bad=[k for k,v in res.items() if v.get('err') or v['bottomGap']<0 or v['hOverflow']>1]
    print('LAYOUT FAIL '+','.join(bad) if bad else 'LAYOUT OK')
    code = 1 if bad else 0
finally:
    b.close()
sys.exit(code)
