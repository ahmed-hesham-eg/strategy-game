/* p3_21_war.js (idea 21): a real war system on top of war47/core18.
   - Forecast before you attack: win chance, expected losses, days to arrive (shown live in the attack screen).
   - Doctrine upgrades (Training, Logistics, Technology) and an army tier ladder: Regional, Great Power, Superpower.
   - War report when a war ends (victory, defeat or draw) with battles, losses and gains.
   Linked: doctrine and tier add to the war bonus used by every battle, logistics shortens marches, tier changes rival ultimatums and prestige. */
(function(){
const DOC=[{k:'tr',n:'Training',d:'Better drilled troops: +3% battle strength per level.'},{k:'lg',n:'Logistics',d:'Faster marches: 1 day less per level, and 6% less supply drain.'},{k:'te',n:'Technology',d:'Modern kit: +3% battle strength per level.'}];
const MAXL=5;
function doc(){return P3.sub('doc',{tr:0,lg:0,te:0})}
function docCost(k){const l=doc()[k];return Math.round(P3.scale()*2.2*(l+1)*(l+1)/5000)*5000+200000}
function docSum(){const d=doc();return d.tr+d.lg+d.te}
function armyRank(){try{return RANK29.ranks().army.rank}catch(e){return 99}}
function tier(){const r=armyRank(),s=docSum(),pre=S.gems||0;
 if(r<=8&&s>=9&&pre>=300)return 2;if(r<=30&&s>=3)return 1;return 0}
const TN=['Regional power','Great power','Superpower'];
P3.tier=tier;P3.tierName=function(){return TN[tier()]};
const _rb=rbonus;
rbonus=function(k){let v=_rb.apply(this,arguments);if(k==='war'&&S&&S.p3){const d=doc();v+=.03*(d.tr+d.te)+[0,.05,.12][tier()]}return v};
const _ad=atkDays;
atkDays=function(iso){let d=_ad.apply(this,arguments);try{d=Math.max(1,d-doc().lg)}catch(e){}return d};
function upgrade(k){const l=doc()[k],c=docCost(k);if(l>=MAXL){toast('Maximum level');return}if(S.coins<c){toast('Not enough coins: '+fmt(c));return}
 S.coins-=c;doc()[k]++;toast(DOC.find(x=>x.k===k).n+' level '+doc()[k]);updHUD();checkTier(true);openDoctrine()}
function checkTier(open){const t=tier(),s=P3.st();const was=s.tier||0;if(t>was){s.tier=t;S.gems=(S.gems||0)+(t===2?25:10);P3.inbox('military','Your army is now a '+TN[t].toLowerCase(),'Rivals take notice. Your battle strength grows and ultimatums against you become rarer. Prestige +'+(t===2?25:10)+'.',null,'General staff');wnews('Your army is now a '+TN[t].toLowerCase()+'.');if(window.P3.focusEvent)P3.focusEvent('tier',t)}
 else if(t<was){s.tier=t}}
P3.checkTier=checkTier;
function openDoctrine(){
 const d=doc(),t=tier(),r=armyRank();
 let h='<div style="display:flex;gap:10px;flex-wrap:wrap;font-size:12px"><span>Tier <b>'+TN[t]+'</b></span><span>Army rank <b>#'+r+'</b></span><span>Doctrine <b>'+docSum()+'/15</b></span><span>Prestige <b>'+(S.gems||0)+'</b></span></div>';
 h+='<div style="font-size:11px;opacity:.85;margin:3px 0">Great power: army in the top 30 and doctrine 3. Superpower: top 8, doctrine 9 and prestige 300. Tier bonus to battle strength: +5% and +12%.</div>';
 DOC.forEach(function(x){const l=d[x.k],c=docCost(x.k);h+=P3.row('<b>'+x.n+'</b> level '+l+'/'+MAXL+'<br><span style="opacity:.8">'+x.d+'</span>'+P3.bar(l/MAXL,'#b8912f'),'',l>=MAXL?'<span style="font-size:11px">Max</span>':P3.btn('Upgrade '+fmt(c),"P3W.up('"+x.k+"')",'gold',S.coins<c))});
 h+='<div style="font-size:12px;margin-top:6px">Battle strength bonus now: <b>+'+Math.round((rbonus('war'))*100)+'%</b></div>';
 P3.card('Army doctrine and tier',h)}
/* forecast */
function forecast(iso,units){
 const c=CD[iso];if(!c)return null;let ap=0;UNITS.forEach(u=>ap+=(units[u.id]||0)*u.pw);if(!ap)return{win:0,none:1};
 const b=1+rbonus('war')+(S.callBonus||0),dm=1.25*((fl(iso).alliance)?1.3:1);let w=0,lw=0,ll=0,nw=0,nl=0;
 for(let n=0;n<400;n++){const a=ap*b*(.85+((n*37)%100)/333),d=c.army*dm*(.85+((n*61)%100)/333);if(a>d){w++;lw+=Math.min(.8,d/a*.5)}else{ll+=Math.min(.95,.45+d/a*.3)}}
 const l=400-w;return{win:w/400,lossWin:w?lw/w:0,lossLose:l?ll/l:0,days:(typeof atkDays==='function'?atkDays(iso):0),ap:ap,def:c.army*dm}}
P3.forecast=forecast;
function fcHtml(){try{const A=P3.isAr(),f=forecast(AT.iso,AT.u);if(!f)return'';if(f.none)return A?'اختر وحدات لترى فرصة الفوز':'Pick units to see the win chance';
 const col=f.win>=.7?'#2a8a3a':f.win>=.4?'#b8912f':'#b3261e';
 if(A){const I=function(x){return '\u2066'+x+'\u2069'};
  return 'فرصة الفوز <b style="color:'+col+'">'+I(Math.round(f.win*100)+'%')+'</b> &middot; الخسائر '+I(Math.round(f.lossWin*100)+'%')+' (عند الفوز) / '+I(Math.round(f.lossLose*100)+'%')+' (عند الخسارة) &middot; '+I(f.days)+' '+(f.days===1?'يوم':f.days>=3&&f.days<=10?'أيام':'يومًا')}
 return'Win chance <b style="color:'+col+'">'+Math.round(f.win*100)+'%</b> &middot; losses '+Math.round(f.lossWin*100)+'% (win) / '+Math.round(f.lossLose*100)+'% (lose) &middot; '+f.days+' d'}catch(e){return''}}
function putFc(){try{const o=document.querySelector('.atk .odds');if(!o)return;let e=document.getElementById('p3fc');if(!e){e=document.createElement('div');e.id='p3fc';e.style.cssText='font-size:10px;line-height:1.15;white-space:nowrap';o.appendChild(e)}e.innerHTML=fcHtml()}catch(e){}}
const _au=atUpd;atUpd=function(){const r=_au.apply(this,arguments);putFc();return r};
const _ra=renderAttack;renderAttack=function(){const r=_ra.apply(this,arguments);putFc();return r};
/* war statistics and the report when a war ends */
function ws(i){const s=P3.sub('ws',{});if(!s[i])s[i]={d0:S.day,b:0,w:0,lost:0,gain:0,sent:0};return s[i]}
const _res=resolveAttack;
resolveAttack=function(it){const hadWar=!!(S.w47&&S.w47.wars.find(x=>x.e===it.iso));const c0=S.coins;const r=_res.apply(this,arguments);try{const L=S.war&&S.war.last;if(L&&L.iso===it.iso){const s=ws(it.iso);s.b++;if(L.win)s.w++;let lost=0;UNITS.forEach(u=>lost+=(L.lost&&L.lost[u.id]||0)*u.pw);s.lost+=lost;checkTier()}}catch(e){}return r};
const _e47=end47;
end47=function(i,how){let s=null;try{s=(S.p3&&S.p3.ws&&S.p3.ws[i])||{d0:S.day,b:0,w:0,lost:0}}catch(e){}const r=(S.w47&&S.w47.wars.find(x=>x.e===i))||{};const ret=_e47.apply(this,arguments);
 try{const win=/territory|tribute|reparations|asked for a ceasefire|they pay/.test(how||'')&&!/you lost/.test(how||'');const lose=/you lost/.test(how||'');
  const verdict=lose?'DEFEAT':win?'VICTORY':'DRAW';const days=S.day-(s.d0||S.day);
  const rep={iso:i,verdict:verdict,how:how,days:days,battles:s.b,won:s.w,lost:Math.round(s.lost),front:r.front||0,day:S.day};
  P3.sub('reports',[]).unshift(rep);if(S.p3.reports.length>12)S.p3.reports.pop();delete S.p3.ws[i];
  P3.inbox('military','War report: '+verdict+' against '+P3.name(i),'Result: '+how+'. The war lasted '+days+' days with '+s.b+' battles ('+s.w+' won). Front at the end: '+(r.front||0)+'%.',i,'General staff');
  if(verdict==='VICTORY'){S.gems=(S.gems||0)+5}
  if(P3.focusEvent)P3.focusEvent('war',verdict);
  checkTier()}catch(e){console.log('p3 war report',e)}return ret};
function openReports(){const R=P3.sub('reports',[]);let h=R.length?'':'<p>No finished wars yet. A report appears here when a war ends.</p>';
 R.forEach(function(r){const col=r.verdict==='VICTORY'?'#2a8a3a':r.verdict==='DEFEAT'?'#b3261e':'#8a6a1a';h+=P3.row('<b style="color:'+col+'">'+r.verdict+'</b> vs '+P3.name(r.iso)+' (day '+r.day+')<br><span style="opacity:.85">'+r.how+'. '+r.days+' days, '+r.battles+' battles, '+r.won+' won, front '+r.front+'%.</span>')});
 P3.card('War reports',h)}
window.P3W={up:upgrade,doctrine:openDoctrine,reports:openReports,forecast:forecast,tier:tier,docSum:docSum,rank:armyRank};
P3.onDay(function(){if(S.day%5===0)checkTier()});
P3.reg('doctrine','Army doctrine and tier','Upgrade training, logistics and technology. Climb from regional power to superpower.',openDoctrine,function(){return P3W.tier()>=0?TN[tier()]+', doctrine '+docSum()+'/15':''});
P3.reg('reports','War reports','Victory or defeat summaries of your finished wars.',openReports,function(){const n=(S.p3&&S.p3.reports||[]).length;return n+' reports'});
/* war room link */
const _ow=window.openWar47;
if(_ow){window.openWar47=openWar47=function(){const r=_ow.apply(this,arguments);try{const it=document.querySelector('.dlg .itext')||document.querySelector('.dlg');if(it&&!document.getElementById('p3wr')){const d=document.createElement('div');d.id='p3wr';d.style.cssText='margin-top:6px;display:flex;gap:6px;flex-wrap:wrap;font-size:12px;align-items:center';d.innerHTML='<span>Tier <b>'+TN[tier()]+'</b>, doctrine <b>'+docSum()+'/15</b></span>'+P3.btn('Doctrine',"closeModal();P3W.doctrine()")+P3.btn('War reports',"closeModal();P3W.reports()")+P3.btn('Campaign',"closeModal();P3C&&P3C.open()");it.appendChild(d)}}catch(e){}return r}}
/* ---- test ---- */
if(/^#p3t21/.test(location.hash)){setTimeout(function(){const out={err:[]};window.addEventListener('error',function(e){out.err.push(String(e.message))});
 try{P3.testGame('EGY');const _i=infoModal;var tgt0=Object.keys(CD).find(i=>i!=='EGY'&&CD[i].pop>2e6&&CD[i].pop<4e7&&!NUCL44(i)&&dist(i)<700);
  /* forecast */
  const tgt=Object.keys(CD).find(i=>i!=='EGY'&&CD[i].pop>2e6&&CD[i].pop<4e7&&!NUCL44(i)&&dist(i)<700);out.tgt=tgt;
  UNITS.forEach(u=>S.units[u.id]=Math.max(S.units[u.id],1000));AT={iso:tgt,u:{inf:500000,tank:3000}};
  const f=forecast(tgt,AT.u);out.win=Math.round(f.win*100);out.lw=Math.round(f.lossWin*100);out.ll=Math.round(f.lossLose*100);out.days=f.days;if(!(f.win>=0&&f.win<=1))out.err.push('forecast range');
  const f2=forecast(tgt,{inf:5,tank:1});if(!(f2.win<f.win||f.win===1))out.err.push('weaker army not weaker odds');
  renderAttack();atUpd();const el=document.getElementById('p3fc');out.fcShown=!!(el&&/win chance/i.test(el.textContent));if(!out.fcShown)out.err.push('forecast not shown in attack screen');
  /* doctrine and bonus */
  const b0=rbonus('war');S.coins=5e8;upgrade('tr');upgrade('te');upgrade('lg');out.bonus=Math.round((rbonus('war')-b0)*100);if(!(rbonus('war')>b0))out.err.push('doctrine no bonus');
  closeModal();openDoctrine();if(!/Army doctrine/.test(document.body.innerText))out.err.push('doctrine screen');
  /* tier ladder */
  const r0=P3.tier();out.tier0=r0;for(let n=0;n<3;n++){['tr','lg','te'].forEach(k=>{S.coins=5e9;while(doc()[k]<MAXL)upgrade(k)})}closeModal();
  UNITS.forEach(u=>S.units[u.id]=1e9);S.gems=400;out.rank=armyRank();checkTier();out.tier1=P3.tier();if(out.tier1<1)out.err.push('no tier up (rank '+out.rank+')');
  /* war report */
  infoModal=function(){};S.cbok47=1;atGo();const it=S.q[S.q.length-1];if(!it)out.err.push('no attack queued');else{it.left=0;S.units.inf+=3e6;it.u={inf:3e6,tank:3e5,apc:2e5};S.q=S.q.filter(x=>x!==it);CD[tgt].army=1;resolveAttack(it);const r=war47of(tgt);for(let n=0;n<4&&r&&r.front<100;n++){it.u={inf:3e6,tank:3e5};resolveAttack(it)}peace47(tgt,'land');}
  infoModal=_i;const rp=(S.p3.reports||[])[0];out.report=rp&&rp.verdict;if(!rp||rp.verdict!=='VICTORY')out.err.push('no victory report');
  closeModal();openReports();if(!/VICTORY/.test(document.body.innerText))out.err.push('reports screen');
  closeModal();openMenu();out.menu=!!document.querySelector('.p3hub');if(!out.menu)out.err.push('hub button');closeModal();
  for(let i=0;i<30;i++)tickDay();if(!isFinite(S.coins)||!isFinite(S.pop))out.err.push('nan');
 }catch(e){out.err.push(String(e)+' '+(e.stack||'').slice(0,300))}
 const sh=location.hash.slice(6);if(sh==='s1'){closeModal();S.coins=5e8;UNITS.forEach(u=>S.units[u.id]=Math.max(S.units[u.id],20000));var t2=Object.keys(CD).find(i=>i!=='EGY'&&!S.cap[i]&&CD[i].pop>2e6&&CD[i].pop<4e7&&!NUCL44(i)&&dist(i)<900&&CD[i].army>2e5);openAttack(t2);atSet('inf',60000);atSet('tank',3000)}else if(sh==='s2'){closeModal();openDoctrine()}else if(sh==='s3'){closeModal();openReports()}
 P3.report('P3T21',out)},1500)}
})();
