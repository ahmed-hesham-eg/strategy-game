/* p3_55_fixes.js (lane 5): visible treaty progress and result, missions count what you already built */
(function(){
const st=document.createElement('style');st.textContent='.acard.p3pend{box-shadow:0 0 0 2px #2f6f9f;border-radius:8px;position:relative}.p3pendtag{position:absolute;left:0;right:0;bottom:14px;text-align:center;font-size:10px;font-weight:800;color:#fff;background:#2f6f9f;padding:1px 2px;z-index:2}';document.head.appendChild(st);
function pend(iso,k){try{return(S.q||[]).find(function(i){return i.t==='act'&&i.iso===iso&&i.k===k})}catch(e){return null}}
const _rs=renderSheet;
renderSheet=function(){const r=_rs.apply(this,arguments);try{const iso=SH&&SH.iso;if(!iso)return r;
 document.querySelectorAll('.acard[onclick*="actClick("]').forEach(function(c){const m=(c.getAttribute('onclick')||'').match(/actClick\('([^']+)'/);if(!m)return;const it=pend(iso,m[1]);if(it&&!c.classList.contains('p3pend')){c.classList.add('p3pend');const t=document.createElement('div');t.className='p3pendtag';t.textContent='IN PROGRESS: '+Math.max(1,Math.ceil(it.left))+' d';c.appendChild(t)}})}catch(e){}return r};
const TXT={embassy:'Embassy opened. Relations will grow slowly every day.',pact:'Non-aggression pact signed. Neither side will attack the other.',alliance:'Defensive alliance signed. They will help you in war and you can call them to arms.',trade:'Trade agreement signed. You now buy resources from them at a 15% discount.',research:'Research contract signed. Every research branch gets +1% for good.',troops:'The troops visit is over. Relations improved.',call:'Your allies are ready. Your next attack gets +15%.'};
const _fin=finish;
finish=function(it){const r0=S.refus||0;const r=_fin.apply(this,arguments);try{if(it&&it.t==='act'&&!it.off){const a=ACTS.find(function(x){return x.k===it.k}),c=CD[it.iso];if(a&&c){const refused=(S.refus||0)>r0;let body,title;
  if(refused){let why='';try{why=refuseWhy(it.k,it.iso)}catch(e){}title=c.name+' refused: '+a.n;body=c.name+' said no to your '+a.n+'. '+why+' Relations fell by 2 and are now '+Math.round(S.rel[it.iso])+'. Improve relations, open an embassy or try again later.';wnews(c.name+' refused your '+a.n+'.')}
  else{title=a.n+': '+c.name;body=a.n+' with '+c.name+': '+(TXT[a.k]||'done.')+' Relations with '+c.name+' are now '+Math.round(S.rel[it.iso])+'.'}
  if(refused){P3.inbox('politics',title,body,it.iso,'Foreign office');try{toast(title)}catch(e){}}S.p3.lastAct={k:it.k,iso:it.iso,day:S.day,refused:refused}}}}catch(e){}return r};
/* missions: buildings and units you already made since the game began count */
const _mb=mbase;
mbase=function(m){try{const b=S.p3&&S.p3.b0;if(b&&m.k==='build')return b.bcnt[m.a]||0;if(b&&m.k==='unit')return b.units[m.a]||0}catch(e){}return _mb.apply(this,arguments)};
const _bg=beginGame;
beginGame=function(){const r=_bg.apply(this,arguments);try{P3.st().b0={bcnt:Object.assign({},S.bcnt),units:Object.assign({},S.units)}}catch(e){}return r};
const st2=document.createElement('style');st2.textContent='body.p3modal #ten27{display:none!important}#ten27{max-width:236px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}';document.head.appendChild(st2);
setInterval(function(){try{const d=document.querySelector('.dlg');document.body.classList.toggle('p3modal',!!(d&&d.offsetWidth>0))}catch(e){}},300);
if(/^#p3t55/.test(location.hash)){setTimeout(function(){const out={err:[]};window.addEventListener('error',function(e){out.err.push(String(e.message))});
 try{P3.testGame('EGY');P3.st().tut={i:0,done:1};closeModal();
  /* missions: what you built since the game began counts when you accept the mission */
  S.day=Math.max(S.day,60);const d=MCAT().find(function(x){return x.k==='build'&&x.a&&x.when()});out.m=d&&d.t;
  if(!d)out.err.push('no build mission offered');else{S.bcnt[d.a]=(S.bcnt[d.a]||0)+d.n;S.mAct=[];mAccept(d.id);const m=S.mAct[0];out.prog=mprog(m)+' of '+m.n;if(!m||mprog(m)<m.n)out.err.push('buildings made earlier did not count: '+mprog(m)+'/'+m.n);closeModal()}
  /* trade agreement: pending pill then result */
  const iso='IND';fl(iso).embassy=true;S.coins=5e8;SH={iso:iso,pg:0};S.sel=iso;const R=Math.random;
  Math.random=function(){return 0};runAct('trade',0,0);
  out.pill=!!document.querySelector('.acard.p3pend');if(!out.pill)out.err.push('no pending pill');
  for(let i=0;i<12&&!(S.p3.lastAct&&S.p3.lastAct.k==='trade');i++)tickDay();
  out.signed=!!fl(iso).trade;if(!out.signed)out.err.push('agreement not signed');out.msg=S.p3.lastAct&&S.p3.lastAct.k==='trade'&&!S.p3.lastAct.refused?1:0;if(!out.msg)out.err.push('no success message');
  renderSheet();out.pillGone=!document.querySelector('.acard.p3pend');if(!out.pillGone)out.err.push('pill still there');
  S.p3.lastAct=null;fl(iso).pact=false;S.rel[iso]=45;Math.random=function(){return .9999};runAct('pact',0,0);for(let i=0;i<12&&!S.p3.lastAct;i++)tickDay();Math.random=R;
  out.refused=!!(S.p3.lastAct&&S.p3.lastAct.refused);if(!out.refused)out.err.push('refusal not reported');
 
  /* adviser lines: no named patron on events that never involve a foreign country */
  try{const E=window.EVENTS2||[];let bad=0,neutral=0;E.forEach(function(e){const f=(e.adv&&e.adv.for)||'';const j=JSON.stringify(Object.assign({},e,{adv:0}));if(/\{patron\}/.test(f)&&j.indexOf('{patron}')<0)bad++;if(/Other governments/.test(f))neutral++});out.advFor={events:E.length,bad:bad,neutral:neutral};if(bad)out.err.push('adviser names a patron on '+bad+' events with no foreign country')}catch(e){out.err.push('advFor '+e.message)}
  /* chips: hidden while a panel is open, decision chip names the decision */
  S.scene9={id:'e2_strike_general',d0:S.day,tk:{}};updHUD();tickDay();
  const ch=document.getElementById('ten27');out.chip=ch?ch.textContent:'none';if(!ch||!/General strike|A general strike/i.test(ch.textContent))out.err.push('chip does not name the decision: '+out.chip);
  openMenu();document.body.classList.toggle('p3modal',true);out.chipHidden=ch&&getComputedStyle(ch).display==='none'?1:0;if(!out.chipHidden)out.err.push('chip visible over modal');closeModal();document.body.classList.toggle('p3modal',false);S.scene9=null;
  /* advisors text: no repeated country name, for several countries */
  out.adv=[];['EGY','USA','MLT','JPN'].forEach(function(i){S.name='T';S.pick=false;beginGame(i);closeModal();openChat();const d=document.querySelectorAll('.dlg');const tx=d[d.length-1].innerText;const m=tx.match(/Chief of Staff:[^\n]*/);out.adv.push((m?m[0]:'none').slice(0,110));if(!m||/(\b[A-Z][a-z]+), \1\b/.test(m[0])||/Egypt, Egypt/.test(m[0])||/relations/.test(m[0])===false)out.err.push('advisor text bad for '+i);closeModal()});
 }catch(e){out.err.push('x '+e.message)}
 P3.report('P3T55',out)},4000)}
})();
