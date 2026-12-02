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
      const iso='ITA';S.rel[iso]=30;S.day=60;window._relWhy='You embargoed their goods';relEv22(iso,-5);window._relWhy='';
      for(let n=0;n<3;n++)tickDay();
      const A=lt22();o.pend=A.pend&&A.pend.type;
      const m=(S.inbox10||[]).filter(x=>x.ltype==='warning'||x.ltype==='complaint').map(x=>x.ltype+':'+x.title);o.mail=m;
      if(!A.pend||A.pend.type!=='warning'){ltSend22(iso,'warning',{cause:'test',line:'x'});}
      openMail(iso);const H=ltCard22(iso).replace(/<[^>]+>/g,' ');o.card=/They want:/.test(H)&&/If you accept:/.test(H)&&/ultimatum/.test(H);
      o.sample=(H.match(/They want:[^\\n]{0,160}/)||[''])[0];
      const r0=S.rel[iso];ltReply22(3);o.after3=[Math.round(S.rel[iso]-r0),!!A.ultOk[iso],A.pend];
      ltSend22(iso,'warning',{cause:'test',line:'x'});const r1=S.rel[iso];ltReply22(1);o.after1=Math.round(S.rel[iso]-r1);
      ltSend22('ITA','warning',{cause:'You embargoed their goods',line:'x'});S.rel['ITA']=28;ltReply22(3);
      const A2=lt22();o.esc=!!(A2.esc&&A2.esc['ITA']);
      const d0=S.day;for(let n=0;n<22;n++){S.rel['ITA']=Math.min(S.rel['ITA'],28);tickDay()}
      o.ult=A2.pend&&A2.pend.type;o.ultCause=A2.pend&&A2.pend.data&&A2.pend.data.cause;
      o.ultMail=(S.inbox10||[]).filter(x=>x.ltype==='ultimatum').map(x=>x.title);
      A2.pend=null;
      ltSend22('FRA','warning',{cause:'test2',line:'x'});S.rel['FRA']=60;const pp=lt22().pend;pp.seen=S.day-30;tickDay();
      o.lapseEsc=!!(lt22().esc&&lt22().esc['FRA']);
      const W0=W().r.length;W().r.push({a:'FRA',b:'DEU',kind:'war',since:S.day,until:S.day+90,why:'Border dispute'});
      S.rel['CAN']=70;A.newsLast=-99;S.day=Math.ceil(S.day/5)*5-1;tickDay();
      o.news=(S.inbox10||[]).filter(x=>x.ltype==='news').map(x=>x.title+' | '+(x.body||'').replace(/<[^>]+>/g,'').slice(0,160));
    }catch(e){o.err.push(String(e)+(e.stack||'').slice(0,200))}return o})()""")
    print(json.dumps(r,indent=0)[:1500])
finally:
    b.close()
