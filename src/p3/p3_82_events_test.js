/* p3_82_events_test.js (lane 5): #p3t80 tests the event library top-up: data lint, every event reachable from
   some state and not from all, the cause line carries live numbers in both languages, no Latin on the Arabic card,
   and every option's real effect matches the preview fx. */
(function(){
const LB=window.P3LB;if(!LB)return;
if(/^#p3t80/.test(location.hash)){setTimeout(function(){const out={err:[]};
 window.addEventListener('error',function(e){out.err.push(String(e.message))});
 try{
  P3.testGame('EGY');P3.st().tut={i:0,done:1};closeModal();S.hoff=1;S.speed=0;
  const D=LB.defs;out.n=D.length;if(D.length<20)out.err.push('only '+D.length+' events');
  const ids={};D.forEach(function(d){if(ids[d.id])out.err.push('dupe '+d.id);ids[d.id]=1;
   if(!d.t||!d.x||typeof d.c!=='function'||typeof d.ca!=='function'||typeof d.when!=='function')out.err.push('missing field '+d.id);
   if(!d.opts||d.opts.length<2||d.opts.length>3)out.err.push('options '+d.id);
   if(!d.ar||!d.ar.t||!d.ar.x||!d.ar.o||d.ar.o.length!==d.opts.length)out.err.push('arabic incomplete '+d.id);
   const av=d.adv?Object.keys(d.adv):[];if(av.length<2)out.err.push('advisers missing '+d.id);
   if(!d.ar||!d.ar.adv)out.err.push('advisers ar missing '+d.id);else{const aav=Object.keys(d.ar.adv);if(aav.length!==av.length)out.err.push('advisers ar count '+d.id);
    av.forEach(function(k){if(!d.ar.adv[k])out.err.push('adviser ar '+d.id+' '+k);else if(/[A-Za-z]{3,}/.test(d.ar.adv[k]))out.err.push('adviser ar latin '+d.id+' '+k)})}
   d.opts.forEach(function(o,i){if(!o.t||!o.log)out.err.push('opt '+d.id+i);if(!d.ar||!d.ar.o||!d.ar.o[i]||!d.ar.o[i][0]||!d.ar.o[i][1])out.err.push('opt ar '+d.id+i)});
   const e=EVENTS.find(function(q){return q.id===d.id});if(!e||e.chainOnly)out.err.push('not a random event '+d.id)});
  /* reachable from some state, and not from every state */
  const base=LB.cx();const rel=function(v){return function(){return v}};
  const V=[{},
   {appr:40,opp:60,loy:40,exh:30,atWar:true,days:20,tax:28,fpct:30,rs:'iron',ra:1.3,warNear:true,pw:50,hea:1,rel:rel(30),day:60},
   {appr:75,opp:30,loy:80,exh:0,atWar:false,days:150,tax:18,fpct:100,rs:null,ra:0.5,warNear:false,pw:-20,hea:4,rel:rel(10)}];
  const X=V.map(function(v){const x=Object.assign({},base,v);x.nb=x.nb||'SAU';x.rv=x.rv||'ISR';x.pt=x.pt||'USA';x.rpct=function(){return 20};return x});
  D.forEach(function(d){let t=0,f=0;X.forEach(function(x){let r=false;try{r=!!d.when(x)}catch(e){out.err.push('when threw '+d.id+' '+e.message)}if(r)t++;else f++});
   if(!t)out.err.push('never reachable '+d.id);if(!f)out.err.push('always true '+d.id)});
  /* card in both languages with the cause */
  const mk=function(d,x){return {id:d.id,tk:{me:MY,rival:x.rv,patron:x.pt,nb:x.nb,nb2:x.nb,res:'iron',whyE:LB.wl('en',function(){return d.c(x)}),whyA:LB.wl('ar',function(){return d.ca(x)})},d0:S.day}};
  const x1=X[1];out.sample=null;
  D.forEach(function(d){PREF22.lang='en';lang22();const it=mk(d,x1);const c=card10(it);
   if(!c||!/Why now:/.test(c.text)||!/\d/.test(c.text))out.err.push('en cause '+d.id);
   if(/\{\w+\}/.test(c.text+c.title))out.err.push('en token left '+d.id);
   PREF22.lang='ar';lang22();const a=card10(it);const ta=(a.text+' '+a.title).replace(/<[^>]+>/g,'').replace(/[\u2066\u2069]/g,'');
   if(!/لماذا الآن/.test(a.text)||!/[\u0660-\u0669\d]/.test(a.text))out.err.push('ar cause '+d.id);
   const lk=(ta.match(/[A-Za-z]{3,}/g)||[]);if(lk.length)out.err.push('latin on arabic '+d.id+': '+lk.join(','));
   Object.keys(d.adv||{}).forEach(function(k){const q=tok10(d.adv[k],a.tk).replace(/[\u2066\u2069]/g,'');const l4=q.match(/[A-Za-z]{3,}/g);if(l4)out.err.push('adviser line latin '+d.id+' '+k+': '+l4.join(','))});
   a.ev.opts.forEach(function(o,i){const q=(tok10(o.t,a.tk)+' '+tok10(o.log||'',a.tk)).replace(/[\u2066\u2069]/g,'');const l2=q.match(/[A-Za-z]{3,}/g);if(l2)out.err.push('latin option '+d.id+i+': '+l2.join(','));
    const pv=pv10(d.opts[i],a.tk).replace(/<[^>]+>/g,'').replace(/&\w+;/g,' ').replace(/[\u2066\u2069]/g,'');const l3=pv.match(/[A-Za-z]{3,}/g);if(l3)out.err.push('latin chip '+d.id+i+': '+l3.join(','))})});
  PREF22.lang='en';lang22();out.sample=card10(mk(D[0],x1)).text.replace(/<[^>]+>/g,' ').slice(0,200);
  /* true effects: apply each option for real and compare with its fx */
  D.forEach(function(d){d.opts.forEach(function(o,i){
   S.coins=5e6;S.appr=55;S.taxr=22;S.opp=45;S.gems=100;S.min=S.min||{};S.min.edu=3;S.min.hea=3;try{w47().loy=60}catch(e){}
   const it=mk(d,x1);S.scene9=it;S.inbox10=S.inbox10||[];const f=o.fx||{};
   const c0=S.coins,a0=S.appr,t0=S.taxr,g0=S.gems,o0=S.opp,l0=w47().loy,ar0=CD[MY].army,m0=Object.assign({},S.min),r0=S.rel[x1.nb];
   const cost=o.cost&&o.cost.coins?amt10(o.cost.coins):0;const wantC=(f.coins?(f.coins>0?1:-1)*amt10(f.coins):0)-cost;
   if(f.coins&&cost)out.err.push('cost and gain together '+d.id+i);
   pick9(i);
   const ex=function(k,got,want,tol){if(Math.abs(got-want)>(tol||0.51))out.err.push('effect '+d.id+i+' '+k+' got '+got+' want '+want)};
   ex('coins',S.coins-c0,wantC,1);
   ex('appr',S.appr-a0,f.appr||0);ex('tax',S.taxr-t0,f.taxr||0);ex('prestige',S.gems-g0,f.prestige||0);
   if(f.opp)ex('opp',S.opp-o0,f.opp);if(f.loy)ex('loy',w47().loy-l0,f.loy);
   if(f.army)ex('army',(CD[MY].army/ar0-1)*100,f.army*100,0.2);
   if(f.min)for(const k in f.min)ex('min'+k,S.min[k]-m0[k],f.min[k]);
   if(!f.army&&CD[MY].army!==ar0)out.err.push('army changed without fx '+d.id+i);
   if(S.scene9)out.err.push('scene not closed '+d.id+i);
   closeModal();S.scene9=null})});
  out.done=1;
 }catch(e){out.err.push('x '+e.message+' '+(e.stack||'').slice(0,200))}
 P3.report('P3T80',out)},4200)}

if(/^#p3t81/.test(location.hash)){setTimeout(function(){const out={err:[]};
 window.addEventListener('error',function(e){out.err.push(String(e.message))});
 try{
  P3.testGame('EGY');P3.st().tut={i:0,done:1};closeModal();S.hoff=1;S.speed=0;S.coins=9e8;
  const seen={},lib={};let n=0;
  for(let i=0;i<900&&!S.over;i++){tickDay();
   if(S.scene9){const it=S.scene9;n++;seen[it.id]=(seen[it.id]||0)+1;
    if(LB.byId(it.id)){lib[it.id]=1;const c=card10(it);if(!/Why now:/.test(c.text)||!/\d/.test(it.tk.whyE||''))out.err.push('natural card without cause '+it.id);
     const m=(S.inbox10||[]).find(function(q){return q.lbk&&q.lbk.id===it.id});if(!m)out.err.push('no mail stamp '+it.id)}
    if(!ST_isStory(it.id)){try{pick9(0)}catch(e){out.err.push('pick '+e.message)}}
    else{try{pick9(0)}catch(e){}}
    S.coins=Math.max(S.coins,9e8);S.appr=Math.min(60,S.appr)}}
  out.scenes=n;out.seen=JSON.stringify(seen).slice(0,900);out.libFired=Object.keys(lib).length;out.lib=Object.keys(lib).join(',');
  /* draws are random: also sample the director directly in a strained state */
  S.scene9=null;S.appr=45;S.opp=60;try{w47().loy=40}catch(e){}const dr={};
  for(let i=0;i<400;i++){S.last10={};S.scene9=null;P3.st().story.nextDay=1e9;const it=pickEvent10();if(it&&LB.byId(it.id)){dr[it.id]=1;if(!it.tk.whyE||!it.tk.whyA)out.err.push('draw without cause '+it.id)}}
  out.drawn=Object.keys(dr).length;if(out.drawn<6)out.err.push('director drew only '+out.drawn+' library events in 400 samples');
  /* language flip with a pending card and its mail */
  const d=LB.defs[0];const x=LB.cx();S.scene9={id:d.id,tk:{me:MY,rival:x.rv,patron:x.pt,nb:x.nb,nb2:x.nb,res:'iron',whyE:'E',whyA:'A'},d0:S.day};
  inbox10({cat:d.cat,title:tok10(d.t,S.scene9.tk),from:'Economy',ev:d.id});
  PREF22.lang='ar';lang22();openMail();const mt=document.body.innerText;if(!/لماذا الآن/.test(mt))out.err.push('mail has no arabic why-now');
  PREF22.lang='en';lang22();
 }catch(e){out.err.push('x '+e.message)}
 P3.report('P3T81',out)},4200)}

if(/^#p3t82/.test(location.hash)){setTimeout(async function(){const out={err:[]};
 window.addEventListener('error',function(e){out.err.push(String(e.message))});
 const sl=function(ms){return new Promise(function(r){setTimeout(r,ms)})};
 const lat=function(t){return ((t||'').replace(/[\u2066\u2069]/g,'').match(/[A-Za-z]{3,}/g)||[])};
 try{
  P3.testGame('EGY');P3.st().tut={i:0,done:1};closeModal();S.hoff=1;S.speed=0;S.coins=9e8;
  const real=pickEvent10;
  for(const mode of ['ar','en>ar']){
   for(const id of ['lb_spyplane','lb_transit']){
    closeModal();S.scene9=null;S.inbox10=[];S.chron=[];S.day=Math.max(S.day,10);S.d24next=1;P3.st().story.nextDay=1e9;
    PREF22.lang=mode==='ar'?'ar':'en';lang22();await sl(60);
    const d=LB.byId(id);const x=LB.cx();x.rv=x.rv||'ISR';
    pickEvent10=function(){const tk={me:MY,rival:x.rv,patron:x.pt,nb:x.nb||x.rv,nb2:x.nb||x.rv,res:'iron'};tk.whyE=LB.wl('en',function(){return d.c(x)});tk.whyA=LB.wl('ar',function(){return d.ca(x)});LB.bind(d,tk);return{id:id,tk:tk,d0:S.day}};
    let called=0;const pf=pickEvent10;pickEvent10=function(){called++;return pf.apply(this,arguments)};tickDay();pickEvent10=real;out['called '+id+mode]=called+' sc='+(S.scene9&&S.scene9.id);
    if(!S.scene9||S.scene9.id!==id){out.err.push('did not fire '+id+' '+mode+' got '+(S.scene9&&S.scene9.id)+' day '+S.day+' d24 '+S.d24next+' inb '+(S.inbox10||[]).length+' '+JSON.stringify((S.inbox10||[]).map(function(m){return [m.title,m.ev]})).slice(0,200));continue}
    await sl(120);if(mode!=='ar'){PREF22.lang='ar';lang22();await sl(150)}
    const tag=mode+' '+id+': ';
    const toastT=document.getElementById('toast').textContent;const nb=(document.querySelector('#newsbar span')||{}).textContent||'';
    const hist=lat(toastT);if(hist.length)out.err.push(tag+'toast latin '+hist.join(',')+' | '+toastT);
    const nl=lat(nb);if(nl.length)out.err.push(tag+'newsbar latin '+nl.join(',')+' | '+nb);
    const mm=S.inbox10.find(function(m){return m.lbk&&m.lbk.id===id});if(!mm)out.err.push(tag+'no stamped mail');const row=mm?mm.title:'';const rl=lat(row);if(rl.length)out.err.push(tag+'inbox row title latin '+row);
    openMail();await sl(150);const dl=[].slice.call(document.querySelectorAll('.dlg')).pop();const mt=dl?dl.innerText:'';
    const ml=lat(mt);if(ml.length)out.err.push(tag+'mail dialog latin '+ml.slice(0,5).join(','));
    closeModal();
    pick9(0);await sl(100);
    const lg=(S.chron&&S.chron[0]&&S.chron[0].t)||'';openChron9();await sl(150);const cd=[].slice.call(document.querySelectorAll('.dlg')).pop();const ct=cd?cd.innerText:'';
    const key=d.ar.o[0][1].replace(/\{\w+\}/g,'').trim().slice(0,5);const mine=ct.split('\n').filter(function(l){return l.indexOf(key)>=0});if(!mine.length)out.err.push(tag+'chronicle line not found');const cl=lat(mine.join(' '));if(cl.length)out.err.push(tag+'chronicle latin '+cl.slice(0,5).join(',')+' | '+lg);
    const nb2=(document.querySelector('#newsbar span')||{}).textContent||'';const nl2=lat(nb2);if(nl2.length)out.err.push(tag+'news after pick latin '+nb2);
    closeModal();out['ok '+tag]=1}}
 }catch(e){out.err.push('x '+e.message)}
 P3.report('P3T82',out)},4200)}
function ST_isStory(id){try{return !!window.P3S.byId(id)}catch(e){return false}}
})();
