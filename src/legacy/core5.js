/* ===== CORE 5: chosen missions, real army index, economies, warmonger reaction, Security Council ===== */
const ARMYIDX={USA:100,CHN:85,RUS:80,IND:65,KOR:50,TUR:45,PAK:40,GBR:42,FRA:43,JPN:42,UKR:38,EGY:38,ISR:37,IRN:35,BRA:32,ITA:32,DEU:30,SAU:30,IDN:28,POL:26,ESP:22,PRK:22,AUS:20,VNM:20,CAN:14,THA:14,MEX:10};
/* removed: CTXT now carries real army sizes (was ARMYIDX index x65k, inflated 3-13x) */
function allies(iso){const o=[];const w=W();w.r.forEach(x=>{if(x.kind==='alliance'){if(x.a===iso)o.push(x.b);else if(x.b===iso)o.push(x.a)}});if(iso===MY)Object.keys(S.fl).forEach(i=>{if(S.fl[i].alliance&&!S.cap[i])o.push(i)});else if(S.fl[iso]&&S.fl[iso].alliance&&!S.cap[iso]&&iso!==MY)o.push(MY);return o}
function effPower(iso){const c=CD[iso];let p=c.army;allies(iso).forEach(a=>{if(a===MY)p+=armyPower()*.15;else if(CD[a]&&!S.cap[a])p+=CD[a].army*.2*Math.min(1,relBase(iso,a)/80)});return Math.round(p)}
/* ---------- economies ---------- */
function ecoState(i){if(!S.eco)S.eco={};if(!S.eco[i])S.eco[i]={g:0,why:[],last:-999};return S.eco[i]}
function ecoCalc(i){const c=CD[i],w=W(),why=[];let g=1.8;
 const tr=w.r.filter(x=>x.kind==='trade'&&(x.a===i||x.b===i)).length;if(tr){const v=Math.min(2.4,tr*.6);g+=v;why.push(['Trade deals',v])}
 const wr=w.r.filter(x=>x.kind==='war'&&(x.a===i||x.b===i)).length;if(wr){g-=3.5;why.push(['At war',-3.5])}
 const em=w.r.filter(x=>x.kind==='embargo'&&x.b===i).length;if(em){const v=-Math.min(4,em*1.5);g+=v;why.push(['Sanctions and boycotts',v])}
 if((c.dep||[]).includes('oil')){const v=1.6*Math.sin(S.day/150+i.charCodeAt(0));g+=v;why.push([v>=0?'High oil prices':'Low oil prices',v])}
 if(c.army/c.pop>.02){g-=1;why.push(['Heavy military spending',-1])}
 if(allies(i).length){g+=.6;why.push(['Allies',.6])}
 const j=(((hash('eco'+i+Math.floor(S.day/90)))%100)/100-.5)*3;g+=j;why.push([j>=0?'Strong local demand':'Weak local demand',j]);
 return {g:Math.max(-6,Math.min(7,g)),why:why.filter(x=>Math.abs(x[1])>=.3)}}
function ecoTick(){Object.keys(CD).forEach(i=>{if(S.cap[i])return;const e=ecoState(i),r=ecoCalc(i),c=CD[i];e.g=r.g;e.why=r.why;
 c.army=Math.max(2e4,Math.round(c.army*(1+r.g/3000)));c.pop=Math.round(c.pop*(1+r.g/60000));
 if(i!==MY&&S.day-e.last>120&&(r.g>=4.5||r.g<=-2.5)){e.last=S.day;const top=r.why.slice().sort((a,b)=>Math.abs(b[1])-Math.abs(a[1]))[0];wnews(c.name+(r.g>0?"'s economy is booming":"'s economy is shrinking")+(top?': '+top[0].toLowerCase()+'.':'.'))}})}
function ecoText(i){const e=ecoState(i);if(!e.why.length)return '';return '<div class="sub">Economy: '+(e.g>=0?'+':'')+e.g.toFixed(1)+'% a year</div>'+e.why.map(x=>'<div class="row"><span>'+x[0]+'</span><span class="rv" style="color:'+(x[1]>=0?'#2e7d32':'#c0392b')+'">'+(x[1]>=0?'+':'')+x[1].toFixed(1)+'</span></div>').join('')}
/* ---------- warmonger reaction ---------- */
function agr(i){if(!S.agr)S.agr={};return S.agr[i]||0}
function addAgr(i,v){if(!S.agr)S.agr={};S.agr[i]=Math.max(0,(S.agr[i]||0)+v)}
function threat(i){const a=agr(i);return a<15?'Peaceful':a<40?'Watched':a<70?'A threat':'Outlaw'}
function react(i){const w=W(),d=S.day,c=CD[i],a=agr(i);const st=S._react||(S._react={});if(d-(st[i]||-999)<60)return;st[i]=d;
 const L=Object.values(CD).filter(x=>x.iso!==i&&x.iso!==MY&&!S.cap[x.iso]&&x.pop>5e6);
 const vic=w.r.filter(x=>x.kind==='war'&&(x.a===i||x.b===i)).map(x=>x.a===i?x.b:x.a);
 const rv=x=>i===MY?S.rel[x.iso]:relBase(x.iso,i);
 const hostile=L.filter(x=>rv(x)<45||vic.some(v=>relBase(x.iso,v)>=60)).sort((p,q)=>rv(p)-rv(q));
 const n=a>=70?4:2,acts=[];
 hostile.slice(0,n).forEach(x=>{w.r.push({a:x.iso,b:i,kind:'embargo',res:'oil',since:d,until:d+150,why:x.name+' boycotts '+c.name+' because it keeps fighting wars.'});acts.push(x.name)});
 if(acts.length)wnews('Boycott against '+c.name+' by '+acts.join(', ')+'. Reason: too many wars.');
 if(i===MY){hostile.slice(0,n).forEach(x=>{window._relWhy='The world boycotts you as a threat';rel(x.iso,-6);window._relWhy='';if(fl(x.iso).trade){fl(x.iso).trade=false;note(x.name+' cancelled its trade with you.')}});ex().sanc=Math.max(ex().sanc||0,60);note('The world sees you as '+threat(i).toLowerCase()+'. Boycotts have begun.')}
 if(a>=70){const cut=w.r.filter(x=>x.kind==='trade'&&(x.a===i||x.b===i));if(cut.length){cut.forEach(x=>x.until=S.day);wnews('Resource cut-off: '+cut.length+' trade deals with '+c.name+' were stopped.')}
  const co=hostile.slice(0,3);if(co.length>=2&&!w.r.some(x=>x.kind==='alliance'&&x.coal===i)){w.r.push({a:co[0].iso,b:co[1].iso,kind:'alliance',coal:i,since:d,until:d+300,why:'A coalition against '+c.name+', which is seen as a threat to the region.'});wnews(co[0].name+' and '+co[1].name+' formed a coalition against '+c.name+'.')}}
 S.unWatch=i}
function warAgrScan(){const w=W(),d=S.day;if(!S._wseen)S._wseen={};w.r.forEach(x=>{if(x.kind!=='war')return;const k=x.a+x.b+x.since;if(S._wseen[k])return;S._wseen[k]=1;if(x.since>=0)addAgr(x.a,22)});
 const nc=Object.keys(S.cap).length;if(nc>(S._cap5||0)){addAgr(MY,35*(nc-(S._cap5||0)));S._cap5=nc}
 Object.keys(S.agr||{}).forEach(i=>{S.agr[i]=Math.max(0,S.agr[i]*.985-.2);if(S.agr[i]>=40&&!S.cap[i])react(i)})}
const _atGo5=atGo;atGo=function(){const n=S.q.length;_atGo5();if(S.q.length>n){addAgr(MY,12)}};
/* ---------- Security Council ---------- */
const PERM=['USA','RUS','CHN','GBR','FRA'];
function council(){const t=Math.floor(S.day/365),L=Object.values(CD).filter(c=>!PERM.includes(c.iso)&&!S.cap[c.iso]&&c.pop>8e6&&c.iso!==MY).sort((a,b)=>hash('uc'+t+a.iso)-hash('uc'+t+b.iso));const el=L.slice(0,t%2===0?9:10).map(c=>c.iso);if(t%2===0)el.unshift(MY);return {perm:PERM.filter(x=>CD[x]),el}}
function voteOf(m,target,perm){const r=target===MY?S.rel[m]:relBase(m,target);const ally=allies(m).includes(target);
 if(m===MY)return null;if(perm&&(r>=62||ally))return 'veto';if(r>=65||ally)return 'no';if(r<42)return 'yes';return 'abstain'}
function draftRes(){const t=S.unWatch;if(!t||S.cap[t]||(S.unr&&!S.unr.done))return;if(S.day-((S.unLast||{})[t]||-999)<120)return;
 const cn=council();S.unr={target:t,day:S.day,done:0,why:CD[t].name+' keeps attacking other countries.',v:{}};cn.perm.concat(cn.el).forEach(m=>{S.unr.v[m]=voteOf(m,t,cn.perm.includes(m))});wnews('The UN Security Council is debating sanctions on '+CD[t].name+'.')}
function tally(r){let y=0,n=0,ab=0,veto=null;Object.keys(r.v).forEach(m=>{const v=r.v[m];if(v==='yes')y++;else if(v==='no')n++;else if(v==='abstain')ab++;else if(v==='veto'){veto=veto||m;n++}});return {y,n,ab,veto}}
function resolveRes(){const r=S.unr;if(!r||r.done)return;const cn=council();const my=Object.keys(r.v).includes(MY);if(my&&r.v[MY]===null&&S.day-r.day<20)return;
 if(r.v[MY]===null)r.v[MY]='abstain';const t=tally(r),T=CD[r.target],w=W();r.done=S.day;if(!S.unLast)S.unLast={};S.unLast[r.target]=S.day;S.unHist=(S.unHist||[]);
 let res;if(t.veto){res='Vetoed by '+CD[t.veto].name+'. '+CD[t.veto].name+' protects its partner.'}else if(t.y>=9){res='Passed ('+t.y+' yes). Sanctions on '+T.name+' for 150 days.';
  Object.keys(r.v).filter(m=>r.v[m]==='yes'&&m!==MY).forEach(m=>w.r.push({a:m,b:r.target,kind:'embargo',res:'oil',since:S.day,until:S.day+150,why:'UN Security Council sanctions after the vote of day '+S.day+'.'}));
  if(r.target===MY){ex().sanc=Math.max(ex().sanc||0,90);note('UN sanctions on you: trade costs more for 90 days.')}else if(r.v[MY]==='yes'){window._relWhy='You voted for UN sanctions on '+CD[r.target].name;rel(r.target,-10);window._relWhy=''}agrAdd(r.target)}
 else res='Failed ('+t.y+' yes, needed 9).';
 S.unHist.unshift({day:S.day,t:T.name,res});S.unHist=S.unHist.slice(0,8);wnews('UN vote on '+T.name+': '+res)}
function agrAdd(i){addAgr(i,-10)}
function mvote(v){const r=S.unr;if(r&&!r.done&&r.v[MY]===null){r.v[MY]=v;resolveRes();updHUD()}openCouncil()}
function openCouncil(){const cn=council(),r=S.unr;let h='<div class="bn"><span>UN Security Council</span></div><div class="sbody">';
 const f=(m,tag)=>'<span style="display:inline-flex;align-items:center;gap:4px;margin:2px 6px 2px 0">'+flag(m,22,15)+'<b style="font-size:12px">'+CD[m].name+'</b>'+(tag?'<i style="font-size:11px;opacity:.7">'+tag+'</i>':'')+'</span>';
 h+='<div class="sub">Permanent members (can veto)</div><div>'+cn.perm.map(m=>f(m,r&&r.v[m]?({yes:'yes',no:'no',abstain:'pass',veto:'VETO'})[r.v[m]]:'')).join('')+'</div><div class="sub">Elected members (2 year term)</div><div>'+cn.el.map(m=>f(m,r&&r.v[m]?({yes:'yes',no:'no',abstain:'pass',veto:'VETO'})[r.v[m]]:'')).join('')+'</div>';
 if(r&&!r.done){const t=tally(r);h+='<div class="sub">Open vote: sanctions on '+CD[r.target].name+'</div><p class="pt">'+r.why+' Needs 9 yes and no veto. Now: '+t.y+' yes, '+t.n+' no, '+t.ab+' pass.'+(t.veto?' <b>'+CD[t.veto].name+' will veto.</b>':'')+'</p>';
  if(r.v[MY]===null)h+='<div class="row"><span>You are on the Council. Your vote</span><span>'+nbtn('Yes','mvote(\'yes\')','gold')+' '+nbtn('No','mvote(\'no\')')+' '+nbtn('Pass','mvote(\'abstain\')','teal')+'</span></div>';else h+='<p class="pt">Your vote: '+r.v[MY]+'.</p>'}
 else h+='<p class="pt">No vote now. A draft appears when a country fights many wars. Council seats change every year.</p>';
 const me=cn.el.includes(MY);h+='<div class="row"><span>Your seat</span><span class="rv">'+(me?'Elected member this term':'None. Win favour with members to sway votes.')+'</span></div>';
 h+='<div class="row"><span>World view of you</span><span class="rv">'+threat(MY)+'</span></div>';
 const hot=Object.keys(S.agr||{}).filter(i=>agr(i)>=15&&!S.cap[i]).sort((a,b)=>agr(b)-agr(a)).slice(0,5);if(hot.length)h+='<div class="sub">Seen as warmongers</div>'+hot.map(i=>'<div class="row"><span>'+f(i)+'</span><span class="rv">'+threat(i)+'</span></div>').join('');
 if((S.unHist||[]).length)h+='<div class="sub">Past votes</div>'+S.unHist.map(x=>'<div class="row"><span>Day '+x.day+': '+x.t+'</span><span class="rv" style="max-width:60%;text-align:right">'+x.res+'</span></div>').join('');
 fmodal(mdl(h+'</div>','min(600px,calc(100% - 16px))'))}
/* ---------- chosen missions ---------- */
const TIERS=[['Priority: Low','#2e7d32'],['Priority: Medium','#c98a12'],['Priority: High','#c0392b'],['Priority: Critical','#6a1f7a']];
/* ref35 title bars: teal for tier 1, purple above it. Sampled flat across the bar: centre #4b8b94 / #906b96, ends #40777e / #433745. */
const QBG={1:['#40777e','#4b8b94','#40777e'],2:['#5e4c61','#906b96','#433745'],3:['#5e4c61','#906b96','#433745'],4:['#5e4c61','#906b96','#433745']};
function qbg(t){const c=QBG[t]||QBG[2];return 'linear-gradient(90deg,'+c[0]+','+c[1]+' 55%,'+c[2]+')'}
function mrwLine(o){let r='';for(const x in o)r+='<span class="rwi">'+(x==='xp'?'':ic(x==='coins'?'coin':x,16))+fmt(o[x])+(x==='xp'?' XP':x==='coins'?' coins':x==='gems'?' prestige':'')+'</span>';return r}
function mrw(t){const s=S.s||1,b=Math.round((3000+8000*s)*[1,2.2,4.5,9][t-1]);const r={coins:b,gems:[3,6,12,25][t-1],xp:[1,2,4,8][t-1]*3};if(t===3)r.rare=15;if(t===4){r.rare=40;r.uranium=15;r.gold=60}return r}
function MCAT(){const k=S.s>.5?4:2,inf=Math.max(500,Math.round(CD[MY].army*.03)),emb=Object.keys(S.fl).filter(i=>S.fl[i].embassy&&!S.cap[i]).length,tr=Object.keys(S.fl).filter(i=>S.fl[i].trade&&!S.cap[i]).length,al=Object.keys(S.fl).filter(i=>S.fl[i].alliance&&!S.cap[i]).length;
 const gv=Object.values(S.min).reduce((x,y)=>x+y,0),L=[];const A=(id,t,ic,tier,m,why,when)=>L.push(Object.assign({id,t,ic,tier,why,when:when||(()=>true)},m));
 A('pow','Build '+k+' Thermal Power Plants','bolt',1,{k:'build',a:'thermal',n:k},'Power runs every factory.');
 A('farm','Build '+k+' Farms','food',1,{k:'build',a:'farm',n:k},'More food means a calmer people.');
 A('wood','Build '+k+' Sawmills','wood',1,{k:'build',a:'sawmill',n:k},'Wood is needed for most buildings.');
 A('conc','Build '+k+' Concrete Plants','concrete',1,{k:'build',a:'concrete',n:k},'Concrete is needed for almost everything.');
 A('iron','Build '+k+' Iron Mines','iron',2,{k:'build',a:'iron',n:k},'Iron builds tanks and factories.');
 A('inf','Train '+fmt(inf)+' infantry','helmet',1,{k:'unit',a:'inf',n:inf},'A small army keeps borders safe.');
 A('gov','Raise government funding by 3 levels','parl',1,{k:'gov',n:gv+3},'Better services lift approval.');
 A('food','End the food shortage','food',1,{k:'food',n:1},'People are going hungry.',()=>foodSurplus()<0);
 A('appr','Raise approval to 60%','smile',2,{k:'appr',n:60},'The people are unhappy.',()=>S.appr<56);
 A('appr2','Reach 85% approval','smile',3,{k:'appr',n:85},'You rule well. Prove it.',()=>S.appr>=68);
 A('emb','Open an embassy','embassy',1,{k:'agree',a:'embassy',n:emb+1},'Embassies need good relations.',()=>S.day>=15);
 A('emb3','Have 3 embassies','embassy',2,{k:'agree',a:'embassy',n:3},'Friends abroad help in crises.',()=>emb>=1);
 A('trd','Sign a trade agreement','tradeship',2,{k:'agree',a:'trade',n:tr+1},'Trade gives goods you lack.',()=>S.day>=25);
 A('trd3','Trade with 3 partners','tradeship',3,{k:'agree',a:'trade',n:3},'Many partners make you hard to starve.',()=>tr>=1);
 A('pact','Sign a non-aggression pact','shake',2,{k:'agree',a:'pact',n:Object.keys(S.fl).filter(i=>S.fl[i].pact&&!S.cap[i]).length+1},'Quiet borders.',()=>emb>=1);
 A('all','Sign a defensive alliance','shake',3,{k:'agree',a:'alliance',n:al+1},'An ally will fight for you.',()=>emb>=1&&S.day>=60);
 A('res','Finish a research level','flask',2,{k:'res',n:1},'Research opens better tools.');
 A('res3','Finish 3 research levels','flask',3,{k:'res',n:3},'Technology is power.',()=>S.rdone>=1);
 A('prem','Build '+Math.max(2,k-1)+' Premium Goods Factories','factory',2,{k:'build',a:'premium',n:Math.max(2,k-1)},'They earn coins but need spare power.',()=>S.day>=20);
 A('arm','Build '+k+' Armor Factories','armor',3,{k:'build',a:'armor',n:k},'Needed to build tanks.',()=>S.day>=40);
 A('tank','Train '+(k*Math.max(5,Math.round(100*(S.s||1))))+' tanks','tankic',3,{k:'unit',a:'tank',n:k*Math.max(5,Math.round(100*(S.s||1)))},'Armoured forces decide land wars.',()=>S.bcnt.armor>(BYID.armor.start||0));
 A('oil','Stockpile 100,000 oil','oil',2,{k:'stock',a:'oil',n:1e5},'Oil keeps armies and cities moving.');
 A('cap','Capture a country','helmet',4,{k:'cap',n:1},'A hard step. The world will watch.',()=>S.day>=90&&armyPower()>0);
 A('cap3','Hold 3 captured countries','helmet',4,{k:'cap',n:3},'Warning: others may call you a threat.',()=>Object.keys(S.cap).length>=1);
 return L}
function mDef(id){return MCAT().find(x=>x.id===id)}
function mAccept(id){if(!S.mAct)S.mAct=[];if(S.mAct.length>=3){toast('You can run 3 missions at once');return}if(S.mAct.some(x=>x.id===id))return;const d=mDef(id);if(!d)return;const m={id,t:d.t,ic:d.ic,tier:d.tier,k:d.k,a:d.a,n:d.n,rw:mrw(d.tier)};m.base=mbase(m);S.mAct.push(m);openQuests()}
function mDrop(id){S.mAct=(S.mAct||[]).filter(x=>x.id!==id);openQuests()}
/* The running card's own tap opens it, and Drop lives in there: the row keeps one verb and no second control. */
mOpen=function(id){const m=(S.mAct||[]).find(x=>x.id===id);if(!m)return;const p=Math.min(mprog(m),m.n),ok=p>=m.n,d=mDef(id)||{};
 const h='<div style="padding:10px 12px 0"><div style="display:flex;gap:10px;align-items:flex-start"><div class="qic">'+ic(m.ic,44)+'</div><div class="qmid"><div class="qt" style="background:'+qbg(m.tier)+'">'+m.t+' ('+fmt(p)+'/'+fmt(m.n)+')</div><div class="qrw">Reward: '+mrwLine(m.rw)+'</div></div></div>'+(d.why?'<p class="pt">'+d.why+'</p>':'')+'<p class="pt">Progress: '+fmt(p)+' of '+fmt(m.n)+'. Dropping it frees the slot and puts the mission back in the list.</p></div><div style="display:flex;gap:8px;justify-content:flex-end;padding:6px 4px 2px">'+(ok?'<div class="btn gold sm" onclick="mClaim(\''+id+'\')">Claim</div>':'')+'<div class="btn gold sm" onclick="mDrop(\''+id+'\')">Drop mission</div></div>';
 fshow('quests',dlg(h,{cls:'qdlg',w:'min(460px,calc(100% - 16px))'}),{group:'quest',tab:0,re:openQuests})};
function mClaim(id){const m=(S.mAct||[]).find(x=>x.id===id);if(!m||mprog(m)<m.n)return;give(m.rw);S.mAct=S.mAct.filter(x=>x.id!==id);if(!S.mDone)S.mDone=[];S.mDone.push(id+':'+S.day);S.mAny=1;note('Mission done: '+m.t);updHUD();openQuests()}
checkMission=function(){(S.mAct||[]).forEach(m=>{if(!m.rdy&&mprog(m)>=m.n){m.rdy=1;toast('Mission complete: '+m.t+'. Open Missions to claim.')}})};
openQuests=function(){S._qopen=1;checkMission();const act=S.mAct||[];let h='<div class="qexp">Amount of experience: <b>Ex</b> '+S.xp+'</div><div class="sbody">';
 const rw=mrwLine;
 const tg=t=>CFG_PARK.mission_extras?'':'<span style="font-size:11px;font-weight:700;color:#fff;background:'+TIERS[t-1][1]+';border-radius:5px;padding:1px 6px;margin-left:6px">'+TIERS[t-1][0]+'</span>';

 if(!act.length)h+='<p class="pt">Pick a mission below. They match how your country is doing now.</p>';
 act.forEach(m=>{const p=Math.min(mprog(m),m.n),ok=p>=m.n;h+='<div class="qcard cur" onclick="mOpen(\''+m.id+'\')"><div class="qic">'+ic(m.ic,36)+'</div><div class="qmid"><div class="qt" style="background:'+qbg(m.tier)+'">'+m.t+' ('+fmt(p)+'/'+fmt(m.n)+')'+tg(m.tier)+'</div><div class="qrw">Reward: '+rw(m.rw)+'</div></div>'+(ok?'<div class="btn gold sm" onclick="event.stopPropagation();mClaim(\''+m.id+'\')">Claim</div>':'<svg class="qchev" viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 5.5l7 6.5-7 6.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>')+'</div>'});
 const off=MCAT().filter(d=>!act.some(a=>a.id===d.id)&&d.when()&&!(S.mDone||[]).some(x=>x.split(':')[0]===d.id&&(d.tier<3||true)&&S.day-(+x.split(':')[1])<(d.tier<3?40:120)));
 off.sort((a,b)=>a.tier-b.tier);
 if(!act.length&&!off.length)h+='<p class="pt">Nothing new yet. Keep ruling and new missions will appear.</p>';
 off.forEach(d=>{h+='<div class="qcard lock"><div class="qic">'+ic(d.ic,32)+'</div><div class="qmid"><div class="qt" style="background:'+qbg(d.tier)+'">'+d.t+tg(d.tier)+'</div><div class="qrw">Reward: '+rw(mrw(d.tier))+'</div></div><div class="btn gold sm" onclick="mAccept(\''+d.id+'\')">Start</div></div>'});
 fshow('quests',dlg(h+'</div>',{cls:'qdlg',w:'min(640px,calc(100% - 16px))'}),{group:'quest',tab:0,re:openQuests})};
/* ---------- nation sheet extras: threat, effective power, economy ---------- */
const _cmi5=cmInfo;cmInfo=function(i){_cmi5(i);const pts=document.querySelectorAll('#f2 .pt');const el=pts[pts.length-1];if(!el)return;const c=CD[i];let h='';
 if(knows(i)){const e=effPower(i);h+='<div class="row"><span>Power with allies</span><span class="rv">'+fmt(e)+'</span></div>'}
 h+='<div class="row"><span>Aggression toward others</span><span class="rv">'+threat(i)+'</span></div>'+ecoText(i);el.insertAdjacentHTML('afterend','<div>'+h+'</div>')};
/* ---------- tick ---------- */
const _ge5=gameEvents;gameEvents=function(){_ge5();const d=S.day;if(!d)return;ex().unNext=1e9;
 if(d%30===0)ecoTick();if(d%6===0){warAgrScan();if(d%45===0)draftRes();if(S.unr&&!S.unr.done&&d-S.unr.day>=6)resolveRes()}};
const _bg5=beginGame;beginGame=function(){S.eco=null;S.agr=null;S.unr=null;S.unHist=null;S.unLast=null;S._react=null;S.mAct=[];S.mDone=[];_bg5.apply(this,arguments);S.mAct=S.mAct||[]};
