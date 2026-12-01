/* p3_85_hold_test.js (lane 5): #p3t85 a story chapter never displaces a pending decision.
   A: decision answered first, chapter shows right after.  B: decision never answered, cap reached, normal expiry mail, chapter shows.
   C: one full campaign simulated with slow, missed and instant answers; every chapter fires, in order, none skipped. */
(function(){
const ST=window.P3S;if(!ST)return;
function tick(n){for(let i=0;i<n;i++){if(S.over)break;tickDay()}}
function pend(){const id='schools_or_soldiers';const ev=EVENTS.find(function(e){return e.id===id})||EVENTS.find(function(e){return !ST.byId(e.id)&&e.opts&&e.opts.length>=2});S.scene9={id:ev.id,tk:{},d0:S.day};inbox10({cat:'politics',title:'Pending '+ev.id,from:'Test',ev:ev.id});return ev.id}
function fresh(out){P3.testGame('EGY');P3.st().tut={i:0,done:1};closeModal();S.hoff=1;S.speed=0;ST.reg();S.coins=1e9;S.d24next=1e9;
 /* a chapter that is due: first chapter, forced past its need gate by its hard day */
 const q=P3.st().story;q.nextDay=S.day;const b=ST.byId(ST.actOf(q.act).chapters[0]);if(b.hard&&S.day<b.hard)S.day=b.hard;return q}
if(/^#p3t85/.test(location.hash)){setTimeout(function(){const out={err:[]};
 window.addEventListener('error',function(e){out.err.push(String(e.message))});
 try{
  const SIM=/^#p3t85c/.test(location.hash);
  if(!SIM){
  /* A */
  let q=fresh(out);const first=ST.actOf(q.act).chapters[0];
  if(S.scene9){S.scene9=null}
  const pid=pend();if(!ST.due())out.err.push('A: chapter not due, test setup');
  tick(3);out.A1=S.scene9&&S.scene9.id;if(out.A1!==pid)out.err.push('A: chapter displaced the pending decision, scene is '+out.A1);
  if(q.done[first])out.err.push('A: chapter was recorded while the decision was pending');
  out.holdSince=q.holdSince;if(q.holdSince==null)out.err.push('A: hold not started');
  pick9(0);out.A2=S.scene9&&S.scene9.id;
  tick(2);out.A3=S.scene9&&S.scene9.id;if(out.A3!==first)out.err.push('A: chapter did not show after the answer, scene is '+out.A3);
  /* B */
  q=fresh(out);const first2=ST.actOf(q.act).chapters[0];S.scene9=null;
  const pid2=pend();const mails0=(S.inbox10||[]).length;let expiredMail=0,shown=-1;
  for(let i=1;i<=16&&!S.over;i++){tickDay();if(S.scene9&&S.scene9.id===first2&&shown<0)shown=i;
   if(S.scene9&&S.scene9.id===pid2&&i>11)out.err.push('B: decision still pending on tick '+i)}
  expiredMail=(S.inbox10||[]).filter(function(m){return /Decision expired/.test(m.title||'')}).length;
  out.B={shownOnTick:shown,expiredMails:expiredMail,holdLog:q.holdLog||0};
  if(expiredMail!==1)out.err.push('B: expected one expiry mail, got '+expiredMail);
  if(shown<0)out.err.push('B: chapter never showed after the cap');
  if(shown>0&&shown<ST.HOLDCAP)out.err.push('B: chapter shown before the cap on tick '+shown);
  const pm=(S.inbox10||[]).find(function(m){return m.title==='Pending '+pid2});if(pm&&pm.ev)out.err.push('B: the pending decision mail still answerable');
  }else{
  /* C: a full campaign */
  P3.testGame('EGY');P3.st().tut={i:0,done:1};closeModal();S.hoff=1;S.speed=0;ST.reg();
  const order=[];const total=ST.acts.reduce(function(n,a){return n+(a.stub?0:a.chapters.length)},0);
  let held=0,missed=0,slow=0,k=0;const lateAt={};
  const MAXD=+(window.P3SIMDAYS||(/p3t85c(\d+)/.exec(location.hash)||[0,4000])[1]);const t0=Date.now();
  for(let d=0;d<MAXD&&!S.over;d++){if(Date.now()-t0>80000){out.cut='time';break}S.coins=1e9;S.food=1e9;
   tickDay();k++;
   if(P3.st().story.act>=ST.acts.length&&ST.acts[ST.acts.length-1].chapters.every(function(id){return P3.st().story.done[id]}))break;
   const sc=S.scene9;if(!sc)continue;const isCh=!!ST.byId(sc.id);
   if(isCh){pick9(0);continue}
   const age=S.day-sc.d0;
   if(lateAt[sc.id+':'+sc.d0]==null)lateAt[sc.id+':'+sc.d0]=(k%3===0)?-1:(k%7);
   const w=lateAt[sc.id+':'+sc.d0];
   if(w>=0&&age>=w){slow++;pick9(0)}else if(w<0)missed++}
  const qq=P3.st().story;const done=Object.keys(qq.done).filter(function(id){const b=ST.byId(id);return b&&!b.chainOnly});
  out.C={days:S.day,total:total,doneCh:done.length,act:qq.act,holds:qq.holdLog||0,slowAnswers:slow,missedTicks:missed};
  /* order: log entries are newest first; the sequence of chapter ids within each act must follow the act list */
  const seq=(qq.log||[]).filter(function(l){return l.id}).map(function(l){return l.id}).reverse();
  let bad=[];ST.acts.forEach(function(a){if(a.stub)return;const mine=seq.filter(function(id){return a.chapters.indexOf(id)>=0});
   let last=-1;mine.forEach(function(id){const i=a.chapters.indexOf(id);if(i<last)bad.push(a.roman+':'+id);last=i});
   a.chapters.forEach(function(id){if(!qq.done[id])bad.push('skipped '+id)})});
  if(bad.length)out.err.push('C: '+bad.slice(0,6).join(', '));
  }
 }catch(e){out.err.push('x '+e.message+' '+(e.stack||'').split('\n')[1])}
 P3.report(/^#p3t85c/.test(location.hash)?'P3T85C':'P3T85',out)},4000)}
})();
