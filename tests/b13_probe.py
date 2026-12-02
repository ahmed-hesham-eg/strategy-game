import sys, time, json
sys.path.insert(0,'/downloads/repo/tests')
from cdp import B
b=B(844,390,1)
try:
    b.go('file:///downloads/repo/index.html',wait=6)
    b.ev("(()=>{const st=document.querySelector('#start');if(st){st.classList.add('gone');st.style.display='none'}return 1})()")
    b.ev("(()=>{P3.testGame('EGY');S.speed=0;try{P3TUT.skip()}catch(e){}try{closeModal()}catch(e){}return 1})()")
    time.sleep(0.6)
    r=b.ev("""(()=>{const o={err:[]};try{const g0=elecGen();const e=EVENTS2.find(x=>x.id==='e2_solar_farm');
      fx10(e.opts[0],{tk:{}});o.g0=g0;o.g1=elecGen();if(!(o.g1>g0))o.err.push('no capacity');
      const R=RTREE.dip.rows;let found=null;for(let r=0;r<R.length;r++)for(let c=0;c<5;c++)if(R[r][c]==='Benefits for Embassy')found=eff22('dip',r,c);o.emb=found&&found.txt;
      if(!found||!/5% less/.test(found.txt))o.err.push('embassy');
      const ev=Object.assign({},e,{adv:{fin:'The treasury can carry this.',ppl:'People will notice.'}});
      }catch(er){o.err.push(String(er))}return o})()""")
    print(json.dumps(r))
finally:
    b.close()
