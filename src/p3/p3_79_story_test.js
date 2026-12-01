/* p3_79_story_test.js (lane 5): running-game tests for the story campaign.
   #p3t70 logic: data lint, chapter fires from state, cause is real, choice recorded, chain follow-up,
   lapse, act advance, options that change with flags. #p3t71 opens the story screen. */
(function(){
const ST=window.P3S;if(!ST)return;
function tick(n){for(let i=0;i<n;i++){if(S.over)break;tickDay()}}
if(/^#p3t70/.test(location.hash)){setTimeout(function(){const out={err:[]};
 window.addEventListener('error',function(e){out.err.push(String(e.message))});
 try{
  P3.testGame('EGY');P3.st().tut={i:0,done:1};closeModal();S.hoff=1;S.speed=0;ST.reg();
  /* 1. data lint */
  const ids={},dupes=[];ST.beats.forEach(function(b){if(ids[b.id])dupes.push(b.id);ids[b.id]=1});
  out.beats=ST.beats.length;out.acts=ST.acts.map(function(a){return a.roman+':'+a.chapters.length+(a.stub?'(stub)':'')}).join(' ');
  out.chain=ST.beats.filter(function(b){return b.chainOnly}).length;
  if(dupes.length)out.err.push('duplicate ids '+dupes.join(','));
  ST.beats.forEach(function(b){
   if(!b.title||!b.text)out.err.push('missing text '+b.id);
   if(!b.chainOnly&&typeof b.cause!=='function')out.err.push('no cause '+b.id);
   if(!b.opts||b.opts.length<2||b.opts.length>3)out.err.push('options '+b.id);
   (b.opts||[]).forEach(function(o,i){if(!o.t)out.err.push('option text '+b.id+' '+i)});
   if(!b.chainOnly&&!b.hard)out.err.push('chapter without a hard day '+b.id)});
  ST.acts.forEach(function(a){(a.chapters||[]).forEach(function(id){if(!ST.byId(id))out.err.push('missing chapter '+id)})});
  const miss=ST.beats.filter(function(b){return !EVENTS.some(function(e){return e.id===b.id})});
  if(miss.length)out.err.push('not registered in EVENTS: '+miss.map(function(b){return b.id}).join(','));
  /* 2. chapter one fires from state and says its cause */
  tick(4);
  out.first=S.scene9&&S.scene9.id;
  if(out.first!=='a1_oath')out.err.push('first chapter did not fire, got '+out.first);
  const tk0=S.scene9&&S.scene9.tk||{};
  out.cause0=tk0.cause;if(!/\d/.test(tk0.cause||''))out.err.push('cause has no real number: '+tk0.cause);
  openScene9();
  const txt=document.querySelector('.dlg')?document.querySelector('.dlg').innerText:'';
  out.card=/\bDay \d+\b|اليوم/.test(txt)&&/treasury|الخزينة/.test(txt);if(!out.card)out.err.push('cause line missing from the card');
  out.txt=txt.slice(0,200);if(!/oath|القَ?سَ?م/i.test(txt))out.err.push('card does not show the chapter title');
  const c0=S.coins;
  pick9(0);
  out.picked=!!(S.p3.story.done.a1_oath);if(!out.picked)out.err.push('choice not recorded');
  out.apprUp=Math.round(S.appr);if(!(S.p3.story.done.a1_oath&&S.p3.story.done.a1_oath.t))out.err.push('choice label missing');
  out.chron=(S.chron||[]).length;if(!out.chron)out.err.push('no chronicle entry for the choice');
  if(S.scene9)out.err.push('scene not cleared after the choice');
  /* 3. run the whole story, always taking the first option */
  const seen={},acts=[];let guard=0;
  while(S.day<220&&!S.over&&guard++<400){
   tickDay();
   if(S.scene9&&ST.byId(S.scene9.id)){const id=S.scene9.id;seen[id]=(seen[id]||0)+1;openScene9();pick9(0)}
   const a=S.p3.story.act;if(acts[acts.length-1]!==a)acts.push(a)}
  out.actPath=acts.join('>');out.played=Object.keys(seen).length;out.day=S.day;out.over=S.over||'';
  if(!(S.p3.story.act>=3))out.err.push('act did not advance, act '+S.p3.story.act);
  const a1=ST.actOf(1);const done1=a1.chapters.filter(function(id){return S.p3.story.done[id]}).length;
  out.act1=done1+'/'+a1.chapters.length;if(done1!==a1.chapters.length)out.err.push('act I not finished: '+out.act1);
  const a2=ST.actOf(2);const done2=a2.chapters.filter(function(id){return S.p3.story.done[id]}).length;
  out.act2=done2+'/'+a2.chapters.length;if(done2!==a2.chapters.length)out.err.push('act II not finished: '+out.act2);
  if(!(S.inbox10||[]).some(function(m){return /^Act 2/.test(m.title)}))out.err.push('no act II message in the inbox');
  /* 4. a follow-up from a chain is reachable */
  {const q4=S.p3.story;q4.act=1;q4.nextDay=99999;q4.pending=null;S.scene9=null}
  S.scene9={id:'a1_books',tk:ST.tk(ST.byId('a1_books'),ST.cx()),d0:S.day};openScene9();
  S.chain10=[];pick9(1);const q0=(S.chain10||[])[0];
  out.chainQ=q0&&q0.id;if(!q0||q0.id!=='a1_books_due')out.err.push('loan follow-up not queued');
  if(q0){S.scene9=null;S.day=q0.due;const it=pickEvent10();out.chainFire=it&&it.id;if(!it||it.id!=='a1_books_due')out.err.push('follow-up did not fire');else{const c=card10(it);out.chainTitle=c&&c.title}}
  /* 5. an unanswered chapter lapses with a consequence */
  const st5=S.p3.story;st5.act=1;st5.done={};st5.nextDay=S.day;st5.pending=null;S.scene9=null;
  const before=(S.log||[]).length;S.day=Math.max(S.day,3);tickDay();
  const pend=S.scene9&&S.scene9.id;out.lapsePend=pend;
  if(pend){S.day+=40;tickDay();out.lapsed=!!(st5.done[pend]&&st5.done[pend].c==='none');
   if(!out.lapsed)out.err.push('chapter did not lapse: '+JSON.stringify(st5.done[pend]));}
  else out.err.push('no chapter queued for the lapse test');
  /* 6. options change with what act I set */
  const sq=ST.byId('a2_square');delete (S.fl10||{}).crackdown;const plain=sq.optsFor(ST.cx())[1].t;
  S.fl10=S.fl10||{};S.fl10.crackdown=1;const after=sq.optsFor(ST.cx())[1].t;
  out.opts=[plain,after];if(plain===after)out.err.push('crackdown flag did not change the options');
  S.fl10.crackdown=0;
  /* 7. the screen */
  ST.open();const sc=document.querySelector('.dlg')?document.querySelector('.dlg').innerText:'';
  out.sc=sc.slice(0,160);out.screen=/Story campaign|حملة/.test(sc)&&/Act I|الفصل|الفصول|المرحلة|الفصل الأول/.test(sc)&&/Act II|\bII\b|الثاني/.test(sc);
  if(!out.screen)out.err.push('story screen did not render');closeModal();
 }catch(e){out.err.push('x '+e.message+' @'+(e.stack||'').split('\n')[1])}
 P3.report('P3T70',out)},4200)}

if(/^#p3t71/.test(location.hash)){setTimeout(function(){const out={err:[]};
 window.addEventListener('error',function(e){out.err.push(String(e.message))});
 try{
  P3.testGame('EGY');P3.st().tut={i:0,done:1};closeModal();S.hoff=1;S.speed=0;
  let n=0;while(S.day<70&&!S.over&&n++<200){tickDay();if(S.scene9&&ST.byId(S.scene9.id)){openScene9();pick9(0)}}
  out.day=S.day;out.act=S.p3.story.act;out.log=(S.p3.story.log||[]).length;
  out.done=Object.keys(S.p3.story.done).join(',');out.pend=S.p3.story.pending;out.nd=S.p3.story.nextDay;out.sc=S.scene9&&S.scene9.id;out.coins=S.coins;out.over=S.over||'';
  if(location.hash.indexOf('card')>0){const st=S.p3.story;st.nextDay=S.day;S.scene9=null;S.p3.story.pending=null;
   for(let i=0;i<6&&!S.scene9;i++)tickDay();openScene9();out.card=S.scene9&&S.scene9.id;if(!S.scene9)out.err.push('no chapter to show')}
  else ST.open();
  if(!document.querySelector('.dlg'))out.err.push('nothing opened');
 }catch(e){out.err.push('x '+e.message)}
 P3.report('P3T71',out)},4200)}

if(/^#p3t72/.test(location.hash)){setTimeout(function(){const out={err:[]};
 window.addEventListener('error',function(e){out.err.push(String(e.message))});
 try{
  P3.testGame('EGY');P3.st().tut={i:0,done:1};closeModal();S.hoff=1;S.speed=0;ST.reg();
  let n=0;while(S.day<30&&!S.over&&n++<90){tickDay();if(S.scene9&&ST.byId(S.scene9.id))break}
  if(!S.scene9||!ST.byId(S.scene9.id)){const st=S.p3.story;st.nextDay=S.day;S.scene9=null;tickDay()}
  openScene9();
  const d=[].slice.call(document.querySelectorAll('.dlg')).pop();
  const b=d?[].slice.call(d.querySelectorAll('.btn')).filter(function(x){return /pick(Mail)?(11|9)\(/.test(x.getAttribute('onclick')||'')}):[];
  const H=window.innerHeight;
  const panes=d?[].slice.call(d.querySelectorAll('div')).filter(function(x){return x.scrollHeight>x.clientHeight+4&&x.clientHeight>60}):[];
  out.opts=b.length;out.vis=b.filter(function(x){const r=x.getBoundingClientRect();return r.top<H&&r.bottom>0}).length;
  out.top=b.map(function(x){return Math.round(x.getBoundingClientRect().top)}).join(',');
  out.pane=panes.length?Math.round(panes[panes.length-1].scrollHeight)+'/'+Math.round(panes[panes.length-1].clientHeight):'none';
  out.h=H;out.cause=!!d&&/Why now/.test(d.innerText);
  if(out.vis<out.opts)out.err.push('options off screen: '+out.vis+' of '+out.opts+' visible');
  if(!out.cause)out.err.push('no cause line in the card');
 }catch(e){out.err.push('x '+e.message)}
 P3.report('P3T72',out)},4200)}

if(/^#p3t73/.test(location.hash)){setTimeout(function(){const out={err:[]};
 window.addEventListener('error',function(e){out.err.push(String(e.message))});
 try{
  P3.testGame('EGY');P3.st().tut={i:0,done:1};closeModal();S.hoff=1;S.speed=0;ST.reg();
  const AR=/[\u0600-\u06FF]/,LAT=/[A-Za-z]{4,}/;
  PREF22.lang='ar';lang22();
  /* 1. every beat's title, text and options are Arabic after the switch */
  const bad=[];
  ST.beats.forEach(function(b){const e=EVENTS.find(function(x){return x.id===b.id});if(!e){bad.push('noevent '+b.id);return}
   const strip=function(t){return String(t||'').replace(/\{[a-z]+\}/g,'')};
   if(!AR.test(e.title)||LAT.test(strip(e.title)))bad.push('title '+b.id+': '+e.title);
   if(!AR.test(e.text)||LAT.test(strip(e.text)))bad.push('text '+b.id);
   (e.opts||[]).forEach(function(o,i){if(!AR.test(o.t)||LAT.test(strip(o.t)))bad.push('opt '+b.id+'#'+i+': '+o.t);if(o.log&&(!AR.test(o.log)||LAT.test(strip(o.log))))bad.push('log '+b.id+'#'+i)});
   Object.keys(b.adv||{}).forEach(function(k){const v=e.adv&&e.adv[k];if(v&&(!AR.test(v)||LAT.test(strip(v))))bad.push('adv '+b.id+'.'+k)})});
  /* every string a vars() can return has an authored Arabic line, under all flags and under none */
  const miss=[];const FL=['tone_law','tone_bread','tone_iron','audit','debt','cut_payroll','bad_debt','boast','honest','crackdown','ban','cover_up','dirty','held','rebuild','silent','guarantee','second_bailout','purge_army','young_officers','path_industry','path_army','path_trade','foreign_plant','treaty','fair_vote','postponed','managed_vote','heir_party','heir_open','heir_none','plan_ok','plan_honest','plan_blame','archive_open','archive_sealed','end_handover','end_reform','end_stay','base_deal','last_bailout','gen_loyal','gen_civil'];
  const base=JSON.stringify(S.fl10||{});
  [0,1,2].forEach(function(mode){S.fl10={};if(mode===1)FL.forEach(function(f){S.fl10[f]=1});
   if(mode===2)FL.forEach(function(f,i){if(i%2)S.fl10[f]=1});
   [{appr:30,pw:-5,loy:30,days:10},{appr:70,pw:5,loy:80,days:200}].forEach(function(ov){
    ST.beats.forEach(function(b){if(!b.vars)return;let v={};try{const c=Object.assign({},ST.cx(),ov);v=b.vars(c)||{}}catch(e){return}
     for(const k in v){const key=String(v[k]).toLowerCase();if(!(AR4.n&&AR4.n[key]))miss.push(b.id+': '+String(v[k]).slice(0,40))}})})});
  S.fl10=JSON.parse(base);
  out.varsMissing=miss.filter(function(x,i){return miss.indexOf(x)===i}).slice(0,10);if(miss.length)out.err.push('vars without Arabic: '+miss.length);
  out.beats=ST.beats.length;out.bad=bad.slice(0,12);out.nbad=bad.length;if(bad.length)out.err.push('english left in '+bad.length+' fields');
  /* 2. the open card is Arabic with a live cause and swaps back on toggle */
  let n=0;while(S.day<30&&!S.over&&n++<90){tickDay();if(S.scene9&&ST.byId(S.scene9.id))break}
  openScene9();
  const d=function(){return [].slice.call(document.querySelectorAll('.dlg')).pop()};
  const t1=d()?d().innerText:'';out.arCard=AR.test(t1)&&/\d/.test(t1);if(!out.arCard)out.err.push('card not arabic');
  out.t1=t1.slice(300,1100);out.leak=(t1.match(/[A-Za-z]{5,}/g)||[]).slice(0,6);if(out.leak.length)out.err.push('latin words on arabic card: '+out.leak.join(','));
  PREF22.lang='en';lang22();
  const t2=d()?d().innerText:'';out.enCard=/Why now/.test(t2)&&!AR.test(t2.replace(/[\u2066\u2069]/g,''));if(!out.enCard)out.err.push('card did not swap to English');
  PREF22.lang='ar';lang22();
  const t3=d()?d().innerText:'';if(!AR.test(t3))out.err.push('card did not swap back to arabic');
  /* 3. the story screen in arabic */
  try{ST.open()}catch(e){out.err.push('open '+e.message)}
  const t4=d()?d().innerText:'';out.screenAr=AR.test(t4)&&!/What the story reads/.test(t4);if(!out.screenAr)out.err.push('story screen not arabic');
  out.screenLeak=(t4.match(/[A-Za-z]{5,}/g)||[]).slice(0,6);
 }catch(e){out.err.push('x '+e.message)}
 P3.report('P3T73',out)},4200)}

if(/^#p3t74/.test(location.hash)){setTimeout(function(){const out={err:[]};
 window.addEventListener('error',function(e){out.err.push(String(e.message))});
 try{
  P3.testGame('EGY');P3.st().tut={i:0,done:1};closeModal();S.hoff=1;S.speed=0;ST.reg();
  const AR=/[\u0600-\u06FF]/;
  let n=0;while(S.day<30&&!S.over&&n++<90){tickDay();if(S.scene9&&ST.byId(S.scene9.id))break}
  out.inbox=(S.inbox10||[]).slice(0,4).map(function(m){return (m.story||'-')+'/'+(m.ev||'-')});
  const ix=(S.inbox10||[]).findIndex(function(m){return m.story});
  if(ix<0){out.err.push('no story mail')}else{
   const txt=function(){const e=document.querySelector('.ibody');return e?e.innerText:''};
   PREF22.lang='ar';lang22();S.mtab11='all';S.msel11=ix;S.inbox10[ix].read=1;openMail(ix);
   const dl=function(){const q=document.querySelectorAll('.dlg');return q.length?q[q.length-1].innerText:''};const a=dl();
   out.ar=a.slice(0,500);out.arLeak=(a.split('\n').filter(function(l){return /لماذا|القرار|القَسَم|مكتبك|افتح/.test(l)}).join(' ').match(/[A-Za-z]{5,}/g)||[]).slice(0,6);if(out.arLeak.length)out.err.push('latin in arabic mail: '+out.arLeak.join(','));
   if(!/لماذا الآن/.test(a))out.err.push('mail body not arabic');
   PREF22.lang='en';lang22();out.dbg=[PREF22.lang,ST.mailOn,S.msel11,ix,(S.inbox10[ix].body||'').slice(0,80)];const e1=dl();
   out.en=e1.slice(0,300);if(!/Why now/.test(e1)||AR.test(e1.replace(/[\u2066\u2069]/g,'')))out.err.push('mail did not swap to English');
   PREF22.lang='ar';lang22();const a2=dl();
   if(!/لماذا الآن/.test(a2))out.err.push('mail did not swap back');
  }
 }catch(e){out.err.push('x '+e.message)}
 P3.report('P3T74',out)},4200)}

if(/^#p3t75/.test(location.hash)){setTimeout(function(){const out={err:[]};
 window.addEventListener('error',function(e){out.err.push(String(e.message))});
 try{
  P3.testGame('EGY');P3.st().tut={i:0,done:1};closeModal();S.hoff=1;S.speed=0;ST.reg();
  const seen={},acts=[];let guard=0,k=0;
  while(S.day<460&&!S.over&&guard++<900){tickDay();
   if(S.scene9&&ST.byId(S.scene9.id)){const id=S.scene9.id;const b=ST.byId(id);seen[id]=(seen[id]||0)+1;openScene9();pick9((k++)%(b.opts.length))}
   const a=S.p3.story.act;if(acts[acts.length-1]!==a)acts.push(a)}
  out.acts=acts.join('>');out.day=S.day;out.over=S.over||'';out.played=Object.keys(seen).length;
  [3,4].forEach(function(n){const a=ST.actOf(n);const d=a.chapters.filter(function(id){return S.p3.story.done[id]}).length;out['act'+n]=d+'/'+a.chapters.length;if(d!==a.chapters.length)out.err.push('act '+n+' not finished '+d+'/'+a.chapters.length)});
  const fu=ST.beats.filter(function(b){return b.chainOnly&&seen[b.id]}).map(function(b){return b.id});out.followups=fu.length;
  out.fl=Object.keys(S.fl10||{}).filter(function(f){return /^(end_|heir_)/.test(f)}).join(',');
  if(!/end_/.test(out.fl))out.err.push('no ending flag set');
 }catch(e){out.err.push('x '+e.message)}
 P3.report('P3T75',out)},4200)}

if(/^#p3t76/.test(location.hash)){setTimeout(function(){const out={err:[]};
 window.addEventListener('error',function(e){out.err.push(String(e.message))});
 try{
  P3.testGame('EGY');P3.st().tut={i:0,done:1};closeModal();S.hoff=1;S.speed=0;ST.reg();
  const AR=/[\u0600-\u06FF]/;
  /* 1. play the whole story; the ending opens by itself, once */
  let guard=0,k=0,opened=0,firstDay=0;const _e=ST.ending;ST.ending=function(){opened++;if(!firstDay)firstDay=S.day;return _e.apply(this,arguments)};
  while(S.day<480&&!S.over&&guard++<900){tickDay();
   if(S.scene9&&ST.byId(S.scene9.id)){const b=ST.byId(S.scene9.id);openScene9();pick9((k++)%(b.opts.length))}
   if(document.querySelector('.dlg')&&ST.endOpen)closeModal()}
  out.opened=opened;out.day=firstDay;if(opened!==1)out.err.push('ending opened '+opened+' times');
  out.kind=ST.endKind();if(!out.kind)out.err.push('no ending reached');
  /* 2. each of the three endings reads its own flags */
  const res={};['handover','reform','stay'].forEach(function(kind){S.fl10=S.fl10||{};['end_handover','end_reform','end_stay'].forEach(function(f){delete S.fl10[f]});S.fl10['end_'+kind]=1;
   const d=ST.endingData();res[kind]=d&&d.end.t[0]});out.ends=res;
  if(res.handover===res.reform||res.reform===res.stay)out.err.push('endings are not distinct');
  /* 3. English, Arabic, toggle with the screen open */
  PREF22.lang='en';lang22();ST.ending();const d=function(){return [].slice.call(document.querySelectorAll('.dlg')).pop()};
  const en=d()?d().innerText:'';out.en=en.slice(0,160);if(!/The ending/.test(en)||AR.test(en.replace(/[\u2066\u2069]/g,'')))out.err.push('english ending not english');
  if(!/What the record keeps/.test(en))out.err.push('no record section');
  PREF22.lang='ar';lang22();const ar=d()?d().innerText:'';out.ar=ar.slice(0,160);
  if(!/النهاية/.test(ar))out.err.push('ending did not swap to arabic');
  out.leak=(ar.match(/[A-Za-z]{4,}/g)||[]).slice(0,6);if(out.leak.length)out.err.push('latin on arabic ending: '+out.leak.join(','));
  /* 4. the story screen offers it */
  closeModal();ST.open();const sc=d()?d().innerText:'';if(!/اقرأ النهاية/.test(sc))out.err.push('no read-the-ending button');
 }catch(e){out.err.push('x '+e.message)}
 P3.report('P3T76',out)},4200)}
})();
