import sys, time, json
sys.path.insert(0,'/downloads/repo/tests')
from cdp import B
b=B(844,390,1)
try:
    b.go('file:///downloads/repo/index.html',wait=6)
    b.ev("(()=>{const st=document.querySelector('#start');if(st){st.classList.add('gone');st.style.display='none'}return 1})()")
    b.ev("(()=>{P3.testGame('EGY');S.speed=0;try{P3TUT.skip()}catch(e){}try{closeModal()}catch(e){}return 1})()")
    time.sleep(0.6)
    r=b.ev("""(()=>{const o={err:[]};try{
      const run=(n,setup)=>{S.fl22=null;S.inbox10=[];for(let i=0;i<n;i++){S.scene9=null;S.appr=Math.max(S.appr,60);S.coins=Math.max(S.coins,1e6);S.res.food=Math.max(S.res.food,9e4);lt22().pend=null;S.scene9=null;S.chain10=[];if(setup)setup();tickDay()}return {length:(S.fl22||{}).k||0}};
      S.day=50;const rw={a:MY,b:'IRQ',kind:'war',since:S.day,until:S.day+999};W().r.push(rw);
      o.war=run(200,()=>{rw.until=S.day+999;if(!W().r.includes(rw))W().r.push(rw)}).length;if(o.war)o.err.push('fired in war');
      W().r.splice(W().r.indexOf(rw),1);
      o.food=run(200,()=>{S.res.food=100}).length;if(o.food)o.err.push('fired with low food');
      
      o.chain=run(200,()=>{S.chain10=[{id:'x',due:S.day+5,tok:{}}]}).length;if(o.chain)o.err.push('fired in crisis chain');
      o.calm=run(200).length;o.dbg=JSON.stringify(S.fl22)+' tr='+trouble22()+' food='+S.res.food+' war='+W().r.filter(r=>r.kind==='war').length+' loans='+JSON.stringify(S.loans)+' sc='+(S.scene9?S.scene9.id+'/'+S.scene9.cat:'none')+' ch='+JSON.stringify(S.chain10);if(!o.calm)o.err.push('never fires when calm');
      const _i=ident9;ident9=function(){const x=_i.apply(this,arguments)||{};return Object.assign({},x,{rival:null})};S.fl22=null;S.inbox10=[];S.day=50;
      for(let i=0;i<200;i++){S.appr=Math.max(S.appr,60);S.coins=Math.max(S.coins,1e6);S.res.food=Math.max(S.res.food,9e4);S.scene9=null;S.chain10=[];lt22().pend=null;tickDay()}
      const L=S.inbox10.filter(m=>/^Pressure/.test(m.title));o.norival=L.map(m=>m.title);o.k=(S.fl22||{}).k;if(!o.k)o.err.push('no fallback');if(L.some(m=>/arming/.test(m.title)))o.err.push('buildup without rival');ident9=_i;
      if((window.__lt22err||[]).length)o.err.push(window.__lt22err.slice(0,2).join('|'))}catch(e){o.err.push(String(e))}return o})()""")
    print(json.dumps(r))
finally:
    b.close()
