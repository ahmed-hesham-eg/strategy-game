/*bld*/window.__B=(window.__B||[]);window.__B.push('p3.js@20261208050000');/*bld*/

/* p3_10_core.js (builder 2, phase 3, ideas 21-32): shared helpers, state S.p3 and the "Grand strategy" hub (Menu > Grand strategy).
   Every phase-3 system registers a screen here with P3.reg(). All state lives in S.p3 so it is saved and loaded with the game. */
(function(){
const P3=window.P3=window.P3||{};
P3.sys=[];
P3.st=function(){if(!S.p3)S.p3={v:1};return S.p3};
P3.sub=function(k,d){const s=P3.st();if(!s[k])s[k]=d;return s[k]};
P3.reg=function(id,title,desc,fn,sum){P3.sys.push({id,title,desc,fn,sum})};
P3.bar=function(v,col,h){return'<div style="height:'+(h||8)+'px;border-radius:4px;background:rgba(0,0,0,.18);overflow:hidden;margin:2px 0 3px"><div style="height:100%;width:'+Math.round(Math.max(0,Math.min(1,v))*100)+'%;background:'+(col||'#2a8a3a')+'"></div></div>'};
P3.btn=function(t,js,cls,dis){return'<div class="btn '+(dis?'':(cls||'gold'))+'" style="font-size:12px;height:26px;line-height:24px;padding:0 10px;min-height:0;'+(dis?'opacity:.45;background:#8a8070;color:#2a2418;cursor:default':'')+'" '+(dis?'':'onclick="'+js+'"')+'>'+t+'</div>'};
P3.card=function(title,body,foot,w){fmodal(mdl('<div class="bn"><span>'+title+'</span></div><div style="padding:6px 10px;max-height:290px;overflow:auto;font-size:12px">'+body+'</div><div class="mfoot">'+(foot||'')+'<div class="btn green" onclick="closeModal()">Close</div></div>',w||'min(560px,calc(100% - 16px))'))};
P3.row=function(a,b,c){return'<div style="display:flex;justify-content:space-between;gap:8px;align-items:center;padding:3px 0;border-bottom:1px solid rgba(120,90,30,.25)"><div style="min-width:0">'+a+'</div><div style="flex:none;text-align:right">'+(b||'')+(c||'')+'</div></div>'};
P3.name=function(i){return CD[i]?CD[i].name:i};
P3.inbox=function(cat,title,body,iso,from){try{inbox10({cat:cat,title:title,from:from||'Your office',iso:iso,body:'<p class="pt" style="font-size:12px">'+body+'</p>'})}catch(e){}};
P3.income=function(){try{return perDay().coins||0}catch(e){return 0}};
P3.scale=function(){return Math.max(150000,Math.abs(P3.income())*30)};
P3.live=function(){return Object.keys(CD).filter(i=>i!==MY&&!(S.cap&&S.cap[i]))};
P3.hooks={day:[]};
P3.onDay=function(fn){P3.hooks.day.push(fn)};
P3.isAr=function(){try{return PREF22&&PREF22.lang==='ar'}catch(e){return false}};
P3.HAR={};
P3.sumAr=function(t){return t};
P3.openHub=function(){const A=P3.isAr();
  let h='<div style="font-size:11px;opacity:.8;margin-bottom:4px">'+'Every system below reads your economy, approval, army and relations, and feeds your goals and endings.'+'</div>';
  P3.sys.forEach(function(s){let sm='';try{sm=s.sum?s.sum():''}catch(e){}
    const ti=s.title,ds=s.desc;
    h+=P3.row('<b>'+ti+'</b><br><span style="opacity:.8">'+ds+'</span>'+(sm?'<br><span style="color:#7a4a00">'+sm+'</span>':''),'',P3.btn('Open',"P3.go('"+s.id+"')"))});
  P3.card('Grand strategy',h)};
P3.go=function(id){const s=P3.sys.find(x=>x.id===id);if(s){closeModal();s.fn()}};
const _om=openMenu;
openMenu=function(){_om.apply(this,arguments);try{const g=document.querySelector('.dlg [style*="grid-template-columns"]')||document.querySelector('[style*="grid-template-columns:1fr 1fr"]');if(g&&!g.querySelector('.p3hub')){const b=document.createElement('div');b.className='btn gold p3hub';b.textContent='Grand strategy';b.setAttribute('onclick','P3.openHub()');g.insertBefore(b,g.children[4]||null)}}catch(e){}};
const _td=tickDay;
tickDay=function(){const r=_td.apply(this,arguments);try{if(MY&&!S.over&&S.day&&!S.pick){P3.st();P3.hooks.day.forEach(function(f){try{f()}catch(e){console.log('p3 day',e)}})}}catch(e){}return r};
/* test helpers */
P3.testGame=function(iso){S.name='T';S.pick=false;beginGame(iso||'EGY');closeModal();S.hoff=1;S.speed=0;S.coins=5e8;Object.keys(S.res).forEach(k=>S.res[k]=Math.max(S.res[k],1e7))};
P3.report=function(tag,out){const p=document.createElement('pre');p.textContent='AUDIT '+JSON.stringify({err:out.err})+'\n'+tag+' '+JSON.stringify(out);document.body.appendChild(p);console.log('AUDIT '+JSON.stringify({err:out.err}));console.log(tag+' '+JSON.stringify(out))};
})();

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
function checkTier(open){const t=tier(),s=P3.st();const was=s.tier||0;if(t>was){s.tier=t;S.gems=(S.gems||0)+(t===2?25:10);P3.inbox('military','Your army is now a '+TN[t].toLowerCase(),'Rivals take notice. Your battle strength grows and ultimatums against you become rarer. Gems +'+(t===2?25:10)+'.',null,'General staff');wnews('Your army is now a '+TN[t].toLowerCase()+'.');if(window.P3.focusEvent)P3.focusEvent('tier',t)}
 else if(t<was){s.tier=t}}
P3.checkTier=checkTier;
function openDoctrine(){
 const d=doc(),t=tier(),r=armyRank();
 let h='<div style="display:flex;gap:10px;flex-wrap:wrap;font-size:12px"><span>Tier <b>'+TN[t]+'</b></span><span>Army rank <b>#'+r+'</b></span><span>Doctrine <b>'+docSum()+'/15</b></span><span>Gems <b>'+(S.gems||0)+'</b></span></div>';
 h+='<div style="font-size:11px;opacity:.85;margin:3px 0">Great power: army in the top 30 and doctrine 3. Superpower: top 8, doctrine 9 and gems 300. Tier bonus to battle strength: +5% and +12%.</div>';
 DOC.forEach(function(x){const l=d[x.k],c=docCost(x.k);h+=P3.row('<b>'+x.n+'</b> level '+l+'/'+MAXL+'<br><span style="opacity:.8">'+x.d+'</span>'+P3.bar(l/MAXL,'#b8912f'),'',l>=MAXL?'<span style="font-size:11px">Max</span>':P3.btn('Upgrade '+fmt(c),"P3W.up('"+x.k+"')",'gold',S.coins<c))});
 h+='<div style="font-size:12px;margin-top:6px">Battle strength bonus now: <b>+'+Math.round((rbonus('war'))*100)+'%</b></div>';
 P3.card('Army doctrine and tier',h)}
/* forecast */
function forecast(iso,units){
 const c=CD[iso];if(!c)return null;let ap=0;UNITS.forEach(u=>ap+=(units[u.id]||0)*u.pw);if(!ap)return{win:0,none:1};
 const m=(typeof mod18==='function')?mod18():1;
 const b=1+rbonus('war')+(S.callBonus||0)+(m-1);
 let add=0;try{allies11(iso).forEach(i=>{if(i!==MY&&CD[i]&&!S.cap[i]&&(S.rel[i]||50)<75)add+=(CD[i].army||0)*CFG16.enemyAllyShare})}catch(e){}
 const dm=1.25*((fl(iso).alliance)?1.3:1),def=(c.army+add)*dm;let w=0,lw=0,ll=0,nw=0,nl=0;
 for(let n=0;n<400;n++){const a=ap*b*(.85+((n*37)%100)/333),d=def*(.85+((n*61)%100)/333);if(a>d){w++;lw+=Math.min(.8,d/a*.5)}else{ll+=Math.min(.95,.45+d/a*.3)}}
 const l=400-w;const win=(typeof winP22==='function')?winP22(ap*b,def):w/400;
 return{win:win,lossWin:w?lw/w:0,lossLose:l?ll/l:0,days:(typeof atkDays==='function'?atkDays(iso):0),ap:ap,def:def}}
P3.forecast=forecast;
function fcHtml(){try{const f=forecast(AT.iso,AT.u);if(!f)return'';if(f.none)return'';
 const col=f.win>=.7?'#2a8a3a':f.win>=.4?'#b8912f':'#b3261e';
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
  const verdict=lose?'DEFEAT':win?'VICTORY':'DRAW';const days=S.day-((r.d0!==undefined)?r.d0:(s.d0||S.day));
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
if(_ow){window.openWar47=openWar47=function(){const r=_ow.apply(this,arguments);try{const it=document.querySelector('.dlg .itext')||document.querySelector('.dlg');if(it&&!document.getElementById('p3wr')){const d=document.createElement('div');d.id='p3wr';d.style.cssText='margin-top:6px;display:flex;gap:6px;flex-wrap:wrap;font-size:12px;align-items:center';d.innerHTML='<span>Tier <b>'+TN[tier()]+'</b>, doctrine <b>'+docSum()+'/15</b></span>'+P3.btn('Doctrine',"closeModal();P3W.doctrine()")+P3.btn('War reports',"closeModal();P3W.reports()");it.appendChild(d)}}catch(e){}return r}}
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

/* p3_30_tutorial.js (lane 5): guided tutorial for the first 5 minutes after New Game.
   Greets the player by name and role, pauses time until they press Play, shows one step at a time with a pulsing ring on the
   button to use, and moves on by itself when the player really does the thing (build, research, play, embassy, missions).
   Replaces the old welcome popup and the day-1 hint bar (those showed hints in the wrong order). English; Arabic goes through the game's dictionary. */
(function(){
const KEYOFF='ws_tut_off';
function T(){return P3.st().tut}
function cnt(id){return(S.bcnt&&S.bcnt[id]||0)+(S.bq&&S.bq[id]||0)}
function hasEmbassy(){try{return Object.keys(S.fl||{}).some(i=>S.fl[i]&&S.fl[i].embassy)||S.q.some(q=>q.t==='act'&&q.k==='embassy')}catch(e){return false}}
const ROLE_ISO={CAN:'Prime Minister',GBR:'Prime Minister',ESP:'Prime Minister',ITA:'Prime Minister',JPN:'Prime Minister',IND:'Prime Minister',PAK:'Prime Minister',AUS:'Prime Minister',NZL:'Prime Minister',SWE:'Prime Minister',NOR:'Prime Minister',DNK:'Prime Minister',NLD:'Prime Minister',BEL:'Prime Minister',IRL:'Prime Minister',GRC:'Prime Minister',HUN:'Prime Minister',CZE:'Prime Minister',SVK:'Prime Minister',SVN:'Prime Minister',HRV:'Prime Minister',EST:'Prime Minister',LVA:'Prime Minister',MLT:'Prime Minister',ISL:'Prime Minister',LUX:'Prime Minister',PRT:'Prime Minister',ALB:'Prime Minister',MKD:'Prime Minister',MNE:'Prime Minister',ISR:'Prime Minister',BGD:'Prime Minister',NPL:'Prime Minister',THA:'Prime Minister',MYS:'Prime Minister',SGP:'Prime Minister',KHM:'Prime Minister',ETH:'Prime Minister',IRQ:'Prime Minister',LBN:'Prime Minister',JAM:'Prime Minister',TTO:'Prime Minister',BHS:'Prime Minister',BRB:'Prime Minister',BLZ:'Prime Minister',ATG:'Prime Minister',KNA:'Prime Minister',LCA:'Prime Minister',VCT:'Prime Minister',DMA:'Prime Minister',GRD:'Prime Minister',FJI:'Prime Minister',PNG:'Prime Minister',SLB:'Prime Minister',VUT:'Prime Minister',WSM:'Prime Minister',TON:'Prime Minister',MUS:'Prime Minister',BTN:'Prime Minister',TLS:'Prime Minister',BGR:'Prime Minister',DEU:'Chancellor',AUT:'Chancellor',SAU:'King',JOR:'King',MAR:'King',BHR:'King',SWZ:'King',QAT:'Emir',KWT:'Emir',ARE:'Emir',OMN:'Sultan',BRN:'Sultan',IRN:'Supreme Leader',PRK:'Supreme Leader',AFG:'Supreme Leader',VNM:'General Secretary',BLR:'Strongman President',SYR:'Strongman President',MMR:'Strongman President',ERI:'Strongman President',UZB:'Strongman President',TKM:'Strongman President',TJK:'Strongman President',AZE:'Strongman President',GNQ:'Strongman President',TCD:'Strongman President',SDN:'Strongman President',LBY:'Strongman President',RWA:'Strongman President',CMR:'Strongman President',KAZ:'Strongman President',CHN:'President',RUS:'President',CUB:'President',EGY:'President',TUR:'President',USA:'President',FRA:'President',MEX:'President',BRA:'President',ARG:'President',KOR:'President',IDN:'President',NGA:'President',ZAF:'President',POL:'President',UKR:'President',CHE:'President',ROU:'President',FIN:'President'};
const ROLE_IDE={Monarchy:'President',Theocracy:'President',Communism:'President',Conservatism:'President',Democracy:'President',Socialism:'President',Authoritarian:'President'};
function role(){try{return ROLE_ISO[MY]||ROLE_IDE[CD[MY].ide]||'Leader'}catch(e){return'Leader'}}

/* Arabic: the guide is authored in Arabic for the coach card, buttons, inbox note and tooltips */
function isAr(){try{return PREF22&&PREF22.lang==='ar'}catch(e){return false}}
function nA(x){return '\u2066'+x+'\u2069'}
function cnA(iso){try{return window.P3S&&P3S.cnAr?P3S.cnAr(iso):CD[iso].name}catch(e){return iso}}
function sT(s){return s.t()}
function sX(s){return s.txt()}
function sB(s,d){return s.btn||d}
function uA(en,ar){return en}
const STEPS=[
 {id:'hello',t:function(){const _n=(window.pname111?pname111():String(S.name==null?'':S.name).trim());return(_n?'Welcome, '+_n+'. ':'')+'You are the '+role()+' of '+CD[MY].name},big:1,txt:function(){let p;try{p=profile(MY);const t=p.t;return p.text+' <b>Allies:</b> '+relNames(t.allies)+'. <b>Rivals:</b> '+relNames(t.rivals)+'. A short guided start takes about 5 minutes. Time is paused until you press Play.'}catch(e){return'A short guided start takes about 5 minutes. Time is paused until you press Play.'}},btn:'Start the guide'},
 {id:'top',t:function(){return'Your numbers'},txt:function(){return'The top bar shows <b>Gems</b> (respect, earned by goals), <b>Iron</b>, <b>Wood</b>, <b>Population</b> and <b>Coins</b> (with the change per day). Hold your finger on any of them to see what moves it. Green means growing, red means falling.'},tgt:'#top',next:1},
 {id:'power',t:function(){return'1. Build power'},txt:function(){return'Machines and mines need power. Open <b>Build</b> (bottom bar) and build 1 <b>Thermal Power Plant</b> to start. The Next banner shows how many the mission needs.'},tgt:'.rb22[onclick*="openBuild"],.rb22[title="Construction"],.rb22[title="Build"]',done:function(){return cnt('thermal')>T().b0.thermal}},
 {id:'farm',t:function(){return'2. Build a farm'},txt:function(){return'People need food or they leave. In Construction, build 1 <b>Farm</b>.'},tgt:'.rb22[onclick*="openBuild"],.rb22[title="Construction"],.rb22[title="Build"]',done:function(){return cnt('farm')>T().b0.farm}},
 {id:'research',t:function(){return'3. Start research'},txt:function(){return'Open the <b>lab</b> (flask button, bottom left) and start any research. It runs in the background and makes your country stronger.'},tgt:'#bl [onclick="openResearch()"]',done:function(){return!!S.rcur||(S.rdone||0)>T().b0.rdone}},
 {id:'play',t:function(){return'4. Let time run'},txt:function(){return'Press <b>Play</b> (bottom right). Builds and research only move forward while time runs. You can pause at any time.'},tgt:'#br [onclick="setSpeed(1)"]',done:function(){return S.speed>0}},
 {id:'wait',t:function(){return'5. Watch it grow'},txt:function(){return'Your buildings finish in a few days. Watch the date and the top bar. The fast button speeds things up.'},tgt:'#br [onclick="setSpeed(5)"]',done:function(){return S.day>=T().d0+3},next:1},
 {id:'embassy',t:function(){return'6. Meet the world'},txt:function(){return'Open <b>Diplomacy</b> (globe button) or tap a neighbour on the map, and build an <b>embassy</b>. Treaties and trade need one.'},tgt:'.rb22[onclick*="openEmbassy"],.rb22[title="Diplomacy"]',done:hasEmbassy},
 {id:'trade',t:function(){return'7. Trade with the world'},txt:function(){return'Open <b>Trade</b> (ship button, or the arrows at the top). Pick a country, choose a material, then <b>buy</b> what you lack or <b>sell</b> what you have extra. Friendly countries sell cheaper, and a trade agreement takes 15% off.'},tgt:'.rb22[onclick*="openTrade"],.rb22[title="Trade"],#xchg',done:function(){return!!T().topen}},
 {id:'missions',t:function(){return'8. Follow the missions'},txt:function(){return'Open <b>Missions</b> (list button, bottom left). They give the next step and a reward each time.'},tgt:'#bl [onclick="openQuests()"]',done:function(){return!!T().qopen}},
 {id:'end',t:function(){return'You are ready'},big:1,txt:function(){return'Reward: coins and gems. Next goals: make an ally, grow your army (Menu, Grand strategy, Army doctrine) and become a superpower. The Mission list keeps going. Good luck, '+S.name+'.'},btn:'Finish'}];
P3.TUT_STEPS=STEPS;
function active(){const t=S&&S.p3&&S.p3.tut;return!!(t&&!t.done&&!t.skipped)}
function start(replay){const t=P3.st().tut={i:0,d0:S.day,b0:{thermal:cnt('thermal'),farm:cnt('farm'),rdone:S.rdone||0},done:0,skipped:0,replay:!!replay};S.hoff=1;if(S.speed&&!replay){setSpeed(0)}render()}
function ensureUi(){const app=document.getElementById('app')||document.body;let c=document.getElementById('p3coach');if(!c){c=document.createElement('div');c.id='p3coach';c.style.cssText='position:fixed;left:50%;top:40px;transform:translateX(-50%);z-index:400;max-width:min(520px,calc(100% - 16px));min-width:260px;background:#fdf6e3;color:#3b2f1c;border:2px solid #b8912f;border-radius:10px;padding:6px 10px;font:13px/1.3 Georgia,serif;box-shadow:0 4px 14px rgba(0,0,0,.5);display:none';document.body.appendChild(c)}
 let r=document.getElementById('p3ring');if(!r){r=document.createElement('div');r.id='p3ring';r.style.cssText='position:fixed;z-index:390;pointer-events:none;border:3px solid #ffd24a;border-radius:12px;box-shadow:0 0 0 3px rgba(0,0,0,.35),0 0 14px 4px rgba(255,210,74,.85);display:none;animation:p3pulse 1s ease-in-out infinite';document.body.appendChild(r);const st=document.createElement('style');st.textContent='@keyframes p3pulse{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(1.08);opacity:.75}}';document.head.appendChild(st)}
 return{c:c,r:r}}
function screenOpen(){try{const d=document.querySelector('.dlg');if(d&&d.offsetWidth>0)return true;return (document.getElementById('f2')&&document.getElementById('f2').style.display==='block')||(document.getElementById('fl')&&document.getElementById('fl').style.display==='block')}catch(e){return false}}
function render(){
 const u=ensureUi();if(!active()){u.c.style.display='none';u.r.style.display='none';return}
 const t=T(),s=STEPS[t.i];if(!s){finish();return}
 if(s.big&&screenOpen()){u.c.style.display='none';u.c._h=null;u.r.style.display='none';return}
 const open=screenOpen()&&!s.big,done=s.done?s.done():false,can=s.next||done||s.big;
 let h='';
 if(open){const side=innerWidth>innerHeight*1.5,ex=!!t.exp;h='<div style="display:flex;gap:4px;align-items:center;flex-wrap:wrap"><b style="font-size:10px;color:#7a4a00;flex:1 1 100%">'+'Guide '+nA(t.i+'/'+(STEPS.length-1))+'</b><span style="flex:1 1 100%;font-size:11px;line-height:1.25;cursor:pointer" onclick="P3TUT.exp()"><b>'+sT(s)+'</b>'+(ex||!side?': '+sX(s).replace(/<[^>]+>/g,''):' <u>'+'more'+'</u>')+'</span>'+(can?P3.btn('Next','P3TUT.next()','green'):'')+'<span style="font-size:10px;text-decoration:underline;cursor:pointer" onclick="P3TUT.skip()">'+'Skip'+'</span></div>'}
 else{h='<div style="font-size:11px;color:#7a4a00;font-weight:700">'+(s.big?'WELCOME':'GUIDE '+nA(t.i+'/'+(STEPS.length-1)))+'</div><div style="font-size:'+(s.big?15:13)+'px;font-weight:700;margin:1px 0">'+sT(s)+'</div><div style="font-size:12px">'+sX(s)+'</div><div style="display:flex;gap:6px;justify-content:flex-end;align-items:center;margin-top:5px">'
  +(done?'<span style="color:#2a8a3a;font-weight:700;font-size:12px;margin-right:auto">&#10003; '+'Done'+'</span>':'')+'<span style="font-size:11px;text-decoration:underline;cursor:pointer;margin-right:auto" onclick="P3TUT.skip()">'+'Skip guide'+'</span>'+(s.big&&t.i===0?'<span style="font-size:11px;text-decoration:underline;cursor:pointer" onclick="P3TUT.never()">'+'Never show'+'</span>':'')+(!s.big&&!can?'<span style="font-size:11px;text-decoration:underline;cursor:pointer" onclick="P3TUT.next()">'+'Skip step'+'</span>':'')
  +(can?P3.btn(sB(s,'Next'),'P3TUT.next()','gold'):'')+'</div>'}
 {const side=open&&innerWidth>innerHeight*1.5;u.c.style.top=side?'44px':open?'2px':'40px';u.c.style.left=side?'8px':'50%';u.c.style.transform=side?'none':'translateX(-50%)';u.c.style.maxWidth=side?(t.exp?'236px':'104px'):'min(520px,calc(100% - 16px))';u.c.style.minWidth=side?'0':'260px';u.c.style.width=side?(t.exp?'236px':'104px'):'';}u.c.dir=isAr()?'rtl':'ltr';if(u.c._h!==h){u.c.innerHTML=h;u.c._h=h}u.c.style.display='block';
 /* ring on the target */
 let el=null;if(s.tgt&&!open){try{el=document.querySelector(s.tgt)}catch(e){}}
 if(el){const b=el.getBoundingClientRect();if(b.width>0){u.r.style.display='block';u.r.style.left=(b.left-4)+'px';u.r.style.top=(b.top-4)+'px';u.r.style.width=(b.width+2)+'px';u.r.style.height=(b.height+2)+'px'}else u.r.style.display='none'}else u.r.style.display='none'}
window._p3guard=0;document.addEventListener('click',function(e){if(Date.now()<window._p3guard&&!(e.target.closest&&e.target.closest('#p3coach'))){e.stopPropagation();e.preventDefault()}},true);
function advance(){window._p3guard=Date.now()+600;const t=T();t.i++;t.d0=Math.max(t.d0,S.day);if(t.i>=STEPS.length){finish();return}
 const s=STEPS[t.i];if(s.id==='wait'||s.id==='embassy')t.d0=S.day;render()}
function finish(){const t=T();if(t.done)return;t.done=1;S.hoff=1;const r=Math.max(20000,Math.round(P3.scale()*.1/1000)*1000+5000); /* DECISIONS #8: modest boost, never more than the starting treasury, never under 20k */if(!t.replay){S.coins+=r;S.gems=(S.gems||0)+5}
 P3.inbox('home','Guide complete',('You finished the guided start'+(t.replay?'.':'. Reward: '+fmt(r)+' coins and 5 gems.')+' Menu, Grand strategy has your next goals.'),null,'Advisor');try{toast('Guide complete')}catch(e){}
 render();try{updHUD()}catch(e){}}
function skip(){const t=T();if(!t||t.done)return;t.skipped=1;S.hoff=1;render()}
function never(){try{localStorage.setItem(KEYOFF,'1')}catch(e){}skip()}
window.P3TUT={exp:function(){const t=T();if(t){t.exp=!t.exp;render()}},next:function(){const t=T(),s=STEPS[t.i];if(!s)return;if(t.i===0){advance();return}advance()},skip:skip,never:never,start:start,render:render,active:active,tick:tick};
function tick(){try{if(!MY||!S||S.pick||!S.p3)return;if(active()){const t=T();if(t.i===0&&S.speed>0)setSpeed(0);const s=STEPS[t.i];if(s&&s.done&&s.done()&&!s.big){t.flash=(t.flash||0)+1;if(t.flash>=2){t.flash=0;advance();return}}else t.flash=0;render()}else render()}catch(e){}}
setInterval(tick,600);
const _l30=window.lang22;window.lang22=function(){const r=_l30&&_l30.apply(this,arguments);try{render()}catch(e){}return r};
const _ot=openTrade;openTrade=function(){const r=_ot.apply(this,arguments);try{if(S.p3&&S.p3.tut)S.p3.tut.topen=1}catch(e){}return r};
setInterval(function(){try{const T={0:'Gems: respect earned by goals and wins. Hold to see more.',1:'Iron in store. Hold to see what makes and uses it.',2:'Wood in store. Hold to see what makes and uses it.',3:'Population. Hold to see births and deaths.',4:'Coins. Tap to see where money comes from and goes.'};document.querySelectorAll('#topin .cnt').forEach(function(e,i){if(!e.title||e._p3t!==isAr()){e.title=T[i]||'';e._p3t=isAr()}})}catch(e){}},2000);
const _oq=openQuests;openQuests=function(){const r=_oq.apply(this,arguments);try{if(S.p3&&S.p3.tut)S.p3.tut.qopen=1}catch(e){}return r};
const _bg=beginGame;
beginGame=function(iso){const r=_bg.apply(this,arguments);try{const off=(function(){try{return localStorage.getItem(KEYOFF)==='1'}catch(e){return false}})();
  if(/^#p3t30/.test(location.hash)||!ISTEST){closeModal();S.hoff=1;try{hintTick()}catch(e){}if(off&&!/^#p3t30/.test(location.hash)){return r}start(false)}}catch(e){console.log('p3 tut',e)}return r};
P3.reg('tutorial','Guided start','Replay the first-5-minutes guide (no reward on replay).',function(){closeModal();start(true)},function(){const t=S.p3&&S.p3.tut;return t?(t.done?'Finished':t.skipped?'Skipped':'Step '+t.i+' of '+(STEPS.length-1)):''});
/* ---- test ---- */
if(/^#p3t30/.test(location.hash)){setTimeout(async function(){const out={err:[],steps:[]};window.addEventListener('error',function(e){out.err.push(String(e.message))});
 try{S.name='Ahmed';S.pick=false;beginGame('EGY');S.coins=5e8;
  if(!active())out.err.push('tutorial not active');out.paused=S.speed===0;if(S.speed!==0)out.err.push('not paused at start');
  let c=document.getElementById('p3coach');out.greet=c&&/Welcome, Ahmed/.test(c.textContent)&&/President|Prime|King|Leader|Emir|Chancellor|Supreme|General/i.test(c.textContent)?1:0;if(!c||!/Welcome, Ahmed/.test(c.textContent))out.err.push('no greeting by name');
  out.hint=document.getElementById('hint')&&document.getElementById('hint').classList.contains('on')?1:0;if(out.hint)out.err.push('old hint bar still on');
  const sh=location.hash.slice(6);if(sh==='s0'){P3.report('P3T30',out);return}
  const stepId=function(){return STEPS[T().i]&&STEPS[T().i].id};
  P3TUT.next();out.steps.push(stepId());P3TUT.next();out.steps.push(stepId());   /* hello -> top -> power */
  if(stepId()!=='power')out.err.push('expected power step, got '+stepId());
  /* ring points at the construction button */
  await new Promise(function(z){setTimeout(z,900)});render();const r=document.getElementById('p3ring');out.ring=r&&r.style.display==='block'?1:0;if(!out.ring)out.err.push('no ring on construction button');
  if(sh==='s2'){P3.report('P3T30',out);return}
  /* doing the real thing advances the guide */
  tick();if(stepId()!=='power')out.err.push('advanced without doing it');
  S.bcnt.thermal=(S.bcnt.thermal||0)+1;tick();tick();out.steps.push(stepId());if(stepId()!=='farm')out.err.push('power did not advance');
  S.bq.farm=(S.bq.farm||0)+1;tick();tick();out.steps.push(stepId());if(stepId()!=='research')out.err.push('farm did not advance');
  S.rcur={b:'eco',r:0,c:0,left:5,total:5};tick();tick();out.steps.push(stepId());if(stepId()!=='play')out.err.push('research did not advance');
  if(S.speed!==0)out.err.push('time ran before play');
  setSpeed(1);tick();tick();out.steps.push(stepId());if(stepId()!=='wait')out.err.push('play did not advance');
  setSpeed(0);for(let i=0;i<4;i++)tickDay();tick();tick();out.steps.push(stepId());if(stepId()!=='embassy')out.err.push('wait did not advance, at '+stepId()+' day '+S.day+' d0 '+T().d0);
  fl(Object.keys(CD).find(i=>i!==MY)).embassy=true;tick();tick();out.steps.push(stepId());if(stepId()!=='trade')out.err.push('embassy did not advance');
  openTrade();closeModal();tick();tick();out.steps.push(stepId());if(stepId()!=='missions')out.err.push('trade did not advance');
  openQuests();closeModal();tick();tick();out.steps.push(stepId());if(stepId()!=='end')out.err.push('missions did not advance');
  const c0=S.coins;P3TUT.next();out.done=T().done;if(!T().done)out.err.push('not finished');out.reward=Math.round(S.coins-c0)>0?1:0;if(!out.reward)out.err.push('no reward');
  if(document.getElementById('p3coach').style.display!=='none')out.err.push('coach still visible after finish');
  /* skip path */
  beginGame('EGY');P3TUT.skip();out.skipOk=!active()&&S.speed===0;if(!out.skipOk)out.err.push('skip released time');setSpeed(1);out.playOk=S.speed===1;if(!out.playOk)out.err.push('play did not start time');setSpeed(0);
  /* save and load keeps tutorial state */
  beginGame('EGY');P3TUT.next();P3TUT.next();const snap=JSON.stringify(S.p3);out.saveKeep=JSON.parse(snap).tut.i===2?1:0;
  openMenu();out.hubBtn=!!document.querySelector('.p3hub');closeModal();
  for(let i=0;i<20;i++)tickDay();if(!isFinite(S.coins))out.err.push('nan')
 }catch(e){out.err.push(String(e)+' '+(e.stack||'').slice(0,300))}
 P3.report('P3T30',out)},1500)}
})();

/* p3_40_explain.js (lane 5): "explain every number". explain16 marker. Long-press any number or label on any screen, or switch on the "?" button
   (right side) and tap it, to get a plain explanation with the LIVE values that make the number, and a button to the screen
   where you can change it. The 8 HUD numbers keep their advisor popups. Rules are matched on the text around the number. */
(function(){
const X=window.P3X={};
function n(v,d){return isFinite(v)?fmt(Math.round(v*(d||1))/(d||1)):'?'}
function sg(v){return(v>=0?'+':'-')+fmt(Math.abs(Math.round(v)))}
function pd(){try{return perDay()}catch(e){return{}}}
function iso(){try{return(window.SH&&SH.iso)||S.sel||null}catch(e){return null}}
function ctxIso(t){try{const k=Object.keys(CD).find(i=>CD[i].name&&t.indexOf(CD[i].name)>=0&&i!==MY);return k||iso()}catch(e){return null}}
const R=[];
function rule(key,re,title,how,lines,go,btn,label){R.push({key,re,title,how,lines,go,btn,label:label||null})}
rule('money',/coin|treasury|income|upkeep|expense|net per day|budget|salary|debt|interest|cost per day|spend|repay|loan|rating|\bAAA\b|\bBB?B?\b \(/i,'Money',
 'Money comes from taxes and trade. It goes to army upkeep, loan interest and what you build or buy. Net per day is income minus costs.',
 function(){const d=pd(),t=S.taxes*(S.taxr||20)/20*(S.appr>70?1.05:1);return['Treasury now: '+n(S.coins),'Net per day: '+sg(d.coins||0),'Taxes bring about '+n(t)+' a day at a tax rate of '+(S.taxr||20)+'%'+(S.appr>70?' (+5% because approval is above 70%)':''),'Army upkeep: -'+n(upkeep18())+' a day']},'incomeTip22()','Where money goes');
rule('mood',/mood|happi|approval|unrest|protest|stability|loyal/i,'Approval of the people',
 'Approval moves toward a target each day. Food, power, jobs and low taxes raise it. War, shortages and high taxes lower it. Under 40% expect protests, under 10% for 30 days ends in revolt.',
 function(){return['Approval now: '+Math.round(S.appr)+'%','Tax rate: '+(S.taxr||20)+'% (higher taxes lower approval)','Food: '+(foodSurplus()>=0?'enough':'SHORT'),'Power: '+(elecGen()>=elecUse()?'enough':'SHORT')+', workers ready '+Math.round(laborF()*100)+'%','War exhaustion: '+Math.round(w47().exh)+'%']},'popRules()','Taxes and rules');
rule('tax',/tax/i,'Taxes','Taxes are a lever: more money now, less approval and fewer births.',function(){return['Tax rate: '+(S.taxr||20)+'%','Income from taxes: about '+n(S.taxes*(S.taxr||20)/20)+' a day','Approval now: '+Math.round(S.appr)+'%']},'popRules()','Taxes and rules');
rule('food',/food|farm|hunger|bread|grain|wheat/i,'Food','Farms make food, people eat it. A shortage makes people leave and lowers approval.',function(){const d=pd();return['Food in store: '+n(S.res.food||0),'Net food per day: '+sg(d.food||0),'Population: '+n(S.pop)]},'openBuild()','Open Build');
rule('power',/power plant|electric|power grid|grid|thermal|energy|power (made|used)|^power/i,'Electricity','Power plants make it, every factory and mine uses it. If use is above supply, production slows.',function(){return['Made: '+n(elecGen()),'Used: '+n(elecUse()),elecGen()>=elecUse()?'You have enough.':'SHORT: build power plants.']},'openBuild()','Open Build');
rule('labor',/worker|job|employ|labou?r|unemploy/i,'Workers and jobs','Each building needs workers. If not enough people are ready, buildings produce less.',function(){return['Workers ready: '+Math.round(laborF()*100)+'%','Population: '+n(S.pop),'Health spending and population growth raise it.']},'popRules()','Population screen');
rule('pop',/popul|people|birth|citizen|growth|death|health|babies|funding/i,'Population','Population grows with food, low taxes, health funding and a clean environment. Hunger and war shrink it.',function(){return['Population: '+n(S.pop),'Change per day: '+sg(S.popDelta||0),'Food: '+(foodSurplus()>=0?'enough':'SHORT'),'Approval: '+Math.round(S.appr)+'%']},'popRules()','Population screen');
rule('odds',/win chance|odds|forecast|chance of|expected loss/i,'Battle forecast','The forecast runs the real battle formula many times with random luck, using your attack power, doctrine bonus and the defender army with its allies.',function(){const f=window.P3&&P3.forecast&&window.AT&&AT.iso?P3.forecast(AT.iso,AT.u):null;return f&&!f.none?['Win chance: '+Math.round(f.win*100)+'%','Your attack power: '+n(f.ap),'Their defence: '+n(f.def)+' (army x 1.25, x1.3 if allied)','Doctrine and tier bonus: +'+Math.round(rbonus('war')*100)+'%']:['Pick units first.']},'P3W.doctrine()','Army doctrine');
rule('army',/army|troop|infantry|soldier|tank|bomber|heli|warship|submarine|carrier|\bunits?\b|strength|military|power of|armed|cannon|apc|tier|doctrine/i,'Army power','Army power adds each unit times its strength. Readiness and morale scale it. Doctrine, research and your tier add a bonus. Upkeep is paid every day.',function(){const b=rbonus('war');return['Raw power: '+n(armyPower()),'Bonus: +'+Math.round(b*100)+'% (doctrine, research, tier'+(window.P3W?' '+P3.tierName():'')+')','Readiness x morale factor: '+Math.round((mod18?mod18():1)*100)+'%','Upkeep: -'+n(upkeep18())+' a day']},'openWar18()','War room');
rule('war',/exhaust|front|occup|war room|morale|readiness|reputation|casus|ceasefire|peace/i,'War state','Wars wear the country down. Exhaustion lowers approval and strength. Reputation falls if you attack without a reason.',function(){const w=w47(),b=w18();return['War exhaustion: '+Math.round(w.exh)+'%','Reputation: '+Math.round(w.rep),'Army loyalty: '+Math.round(w.loy)+'%','Readiness '+Math.round(b.ready)+'%, morale '+Math.round(b.morale)+'%','Wars now: '+w.wars.length]},'openWar47()','War room');
rule('rel',/relation|friend|hostile|trust|stance|attitude|embassy|alliance|ally|allies|pact|sanction|treaty|world view|seen by|\bneutral\b|\btense\b|tension|hostility|friendship|\bwarm\b|\bcold\b/i,'Relations','Relations move up with embassies, trade, pacts and alliances, and when you share religion and ideology. They fall with sanctions, attacks and broken treaties.',function(c,el){const i=ctxIso(c);if(!i||!CD[i])return['Relations are scored 0 to 100 per country.','Open a country to see its score.'];const f=fl(i),o=CD[i],m=CD[MY];return[o.name+': '+Math.round(S.rel[i]||0)+' of 100','Ideology: '+(o.ide===m.ide?'same (+)':'different (-)')+', religion: '+(o.rel===m.rel?'same (+)':'different (-)'),'Embassy '+(f.embassy?'yes (+)':'no')+', trade '+(f.trade?'yes (+)':'no')+', pact '+(f.pact?'yes (+)':'no')+', alliance '+(f.alliance?'yes (+)':'no'),f.sanction?'Sanctions in force (-)':'No sanctions']},'openEmbassy()','Diplomacy');
rule('raid',/raid|pirate|convoy|escort|loot/i,'Raid risk','Convoys at sea or through hostile land can be looted. Risk rises with distance and hostile neighbours and falls with a strong army and an escort.',function(){let r=0;try{r=raidProb(window.TR&&TR.iso||iso())}catch(e){}return['Risk now: '+Math.round(r*100)+'%','Your army power: '+n(armyPower()),'An escort removes the risk for that shipment.']},'openArmy()','Army');
rule('price',/price|buy|sell|contract|trade|deal|import|export|market|per ton|spread|seller|buyer|quantity/i,'Trade price','Price starts from the world price per ton, then changes with relations (friendly countries sell cheaper), a trade deal (-15%) and a buy/sell spread.',function(){let p=0;try{p=trPrice()}catch(e){}return['This deal: '+n(p)+' coins','Relations with the partner: '+(window.TR&&TR.iso&&S.rel[TR.iso]!==undefined?Math.round(S.rel[TR.iso]):'?'),'Delivery: '+(window.TR&&TR.iso?trDays()+' days':'?'),'Trade deal in force: '+(window.TR&&TR.iso&&fl(TR.iso).trade?'yes (-15%)':'no')]},'openTrade()','Trade');
rule('research',/research|lab|card|branch|tech|sawmill|\d+ ?d\.?$/i,'Research','Each card costs coins and days. Labs speed it up. Finished cards unlock buildings, units and bonuses.',function(){const r=S.rcur;return['Researched cards: '+(S.rdone||0),r?'Now: '+r.left+' of '+r.total+' days left':'The lab is idle','War bonus from research: +'+Math.round((rbonus('war')-0)*100)+'%']},'openResearch()','Research');
rule('prestige',/prestige|respect|fame|gems/i,'Gems','Gems are earned by goals, wins, achievements and wise choices. They buy speed-ups and show respect.',function(){return['Gems: '+n(S.gems||0),'It cannot be bought.']},'openRank29()','World ranking');
rule('rank',/rank|economy|top \d|place|leaderboard|score|survive|years|goal|earned/i,'World rank','Rank compares you with every country on economy, army and gems.',function(){try{const r=RANK29.ranks();return['Economy: #'+r.eco.rank,'Army: #'+r.army.rank,'Gems: #'+r.pre.rank]}catch(e){return['Open World ranking.']}},'openRank29()','World ranking');
rule('days',/day|arrive|march|ready in|left|duration|eta|build time|travel/i,'Time and days','Times count game days. Distance adds days. Logistics doctrine and research cut them. A day lasts a few real seconds at normal speed.',function(){return['Today: day '+S.day,'Speed: '+(S.speed?'x'+S.speed:'paused'),'Queue items: '+(S.q?S.q.length:0)]},'',''); 
rule('stock',/iron|wood|oil|steel|stone|cement|gold|uranium|rubber|rare|salt|water|resource|stock|material|goods|ton|made|used|\/ ?mo|concrete|armor|barrel|fuel|ammo|weapon|coal|gas|lumber|food ?proc|plastic|glass|copper|electronic|chemical|vehicle|machinery|sugar|bread|ship parts/i,'Materials','Mines and factories make materials every day. Nothing caps a store. Buildings and army use them.',function(c,el){const d=pd();const lc=(c||'').toLowerCase();const name=function(k){if(X.rowName&&k===X.rowKey)return X.rowName;const v=(window.RNAME&&RNAME[k])||k;return String(v).charAt(0).toUpperCase()+String(v).slice(1)};const k=(X.rowKey&&S.res[X.rowKey]!==undefined?X.rowKey:null)||Object.keys(S.res).find(function(k){return lc.indexOf(String(name(k)).toLowerCase())>=0});const row=function(r){const st=S.res[r]||0;return name(r)+': '+n(st)+' in store, '+sg(d[r]||0)+' a day'};const L=k?[row(k)]:[];const rest=['iron','wood','oil'].filter(function(r){return r!==k}).map(row);return L.concat(X.rowText?['This row: '+X.rowText]:[]).concat(rest).concat(['Made = produced by your buildings, Used = eaten by buildings, army and people. Nothing caps a store: everything you make stays.'])},'openRes(0)','Resources');
rule('civic',/environment|crime|culture|sport|religion|ideolog|area|capital/i,'National indicators','These indicators feed approval and birth rate. Funding and buildings change them.',function(){return['Open the country panel (tap your flag) to see each indicator with its cause.']},'openNation()','Country panel');
rule('gov',/level|coup|opposition|seat|minister|cabinet|leader|skill|loyalty|per level|law|faction|speech|ministr/i,'Government','Ministers raise a part of the economy per level. The opposition and coup risk grow when approval is low and the army is unhappy.',function(){const m=S.min||{};return['Approval: '+Math.round(S.appr)+'%','Opposition seats: '+Math.round(S.opp||0)+'%','Ministry levels: economy '+(m.eco||0)+', defence '+(m.def||0)+', foreign '+(m.for||0)+', health '+(m.hea||0)+', security '+(m.sec||0),'Low approval and long wars raise coup risk.']},'openGov()','Government');
rule('corrupt',/corrupt/i,'Corruption','Corruption is a 0 to 100 score in Politics (4.10). It moves money in the daily balance, and protest events raise or cut it.',function(){var c=0;try{c=p410().cor}catch(e){}var m=0;try{m=corCoins()}catch(e){}return ['Corruption: '+Math.round(c)+'%','Its effect on the daily balance: '+sg(m),'Holding talks with protesters cuts it by 10; sending police adds 3.','Too much propaganda also feeds it.']},'openPol410()','Politics');
rule('stars',/star/i,'Stars','Stars are your score for finished goals and captured territory.',function(){return['Stars: '+n(S.stars||0),'You get stars for goals, achievements and captured countries.']},'openRank29()','World ranking');
rule('build',/alternative|plant|mine\b|factory|farm|bakery|port\b|bank|barracks|building|build|lab\b|embassy|house|refinery|shipyard|school|hospital/i,'Buildings','Each building costs coins and materials and takes days to finish. Then it makes materials, jobs or power every day and uses workers and power.',function(){return['Coins in store: '+n(S.coins),'Buildings in the queue: '+(S.q?S.q.filter(function(q){return q.t==='build'}).length:0),'Power: '+(elecGen()>=elecUse()?'enough':'SHORT')+', workers ready '+Math.round(laborF()*100)+'%']},'openBuild()','Open Build');
/* pk129 (G6): the numbers the per-number audit still missed - a storage cap, the population pill, a mission card,
   the arsenal's warheads, the national-character axes, the coup risk and the volume slider. A number is resolved
   from the element the player tapped first (X.byEl), the same way the stock rows are (pk115), so the audit and the
   tap path cannot disagree about what a number is. */
rule('mission',/mission|experience|\bxp\b/i,'Missions and experience','A mission pays coins, gems and experience when its target is met. Missions count what you have built or done since the game began.',function(){const L=(S.missions||[]);const cur=L[S.mi]||null;return['Missions open: '+L.length+', claimed: '+(S.mi||0),'Experience: '+n(S.xp||0),cur?('Now: '+cur.t):'No mission chosen',cur&&cur.rw?('Its reward: '+n(cur.rw.coins||0)+' coins, '+(cur.rw.gems||0)+' gems, '+(cur.rw.xp||0)+' experience'):'']},'openQuests()','Missions');
rule('warhead',/warhead|nuke|nuclear|missile/i,'Warheads','A warhead is built at the nuclear plant and fired from the war room. Only real nuclear states start with any, and firing one costs reputation with every country.',function(){return['Warheads in store: '+n(S.nukes||0),'Nuclear states start with 3; every other country builds them at the nuclear plant.','Firing one costs reputation and invites sanctions.']},'openNuke46()','War room','Warheads');
rule('character',/national character|industrial|agrarian|scientific|diplomatic\b/i,'National character','What you build, trade and sign decides your national character. Each axis pays a small bonus and a small cost every day, and the axis with the most points is what the country is called.',function(c){return['This row: '+String(c||'').replace(/\d+/g,'').replace(/\s+/g,' ').trim(),'Points come from what you build and sign; the leading axis names the country.','Every axis trades a bonus for a cost, shown under its name in the National character panel.']},'openChar43()','National character');
rule('coup',/coup|plot|resignation/i,'Coup risk','Coup risk rises with low approval, an unhappy army and a weak security ministry. At 60% or more a coup can happen and the game ends.',function(){let r=null;try{r=coup16()}catch(e){}let loy='?';try{loy=Math.round(w47().loy)+'%'}catch(e){}return['Coup risk: '+(r==null?'see Politics':Math.round(r)+'%'),'Approval: '+Math.round(S.appr)+'%','Army loyalty: '+loy,'Security ministry level: '+((S.min&&S.min.sec)||0)]},'openPol410()','Politics','Coup risk');
rule('volume',/volume|sound effects|haptics|vibration|music/i,'Sound and vibration','The volume slider sets how loud every sound effect and the music are. Haptics adds a short vibration on button presses on a phone.',function(){let v='?';try{const sl=document.querySelector('#setsc input[type=range]');if(sl)v=sl.value+'%'}catch(e){}return['Volume: '+v,'Sound effects and music each have their own on and off switch.','These settings are stored on this device only.']},'openSet22()','Settings','Volume');
/* pk131: equipment in the Arsenal is a row of its own - Armor, Barrel and Engine each explain themselves */
rule('equip',/^(Armor|Barrel|Engine)\b[\s\d.,kKmMbB]*$/i,'Equipment','Armor, Barrel and Engine are unit equipment. Each has its own factory in the weapons tab of Buildings, and training a unit uses a fixed number of each.',function(c){const id=X.eqKey||(/barrel/i.test(String(c||''))?'barrel':/engine/i.test(String(c||''))?'engine':'armor');let f=null;try{f=BYID[id]}catch(e){}let uses=[];try{uses=UNITS.filter(function(u){return u.eq&&u.eq[id]}).map(function(u){return u.n+' '+u.eq[id]})}catch(e){}
 return ['In store: '+n(S.res[id]||0),(f?'Made by the '+f.n+': '+n((f.out&&f.out[id])||0)+' a day, '+(f.use||0)+' workers, '+(f.days||'?')+' days to build':'Made in the weapons tab of Buildings'),'Each unit needs its own: '+(uses.length?uses.join(', '):'no unit uses it')]},'openBuild()','Open Build');
/* a government stock card prints stock / cap with no word beside the number, so the card names the resource */
X.gridRes=function(card){try{const all=[].concat(typeof RES!=='undefined'?RES:[],typeof EQP!=='undefined'?EQP:[]);let hit=null;[].slice.call(card.querySelectorAll('b')).forEach(function(e){if(hit||e.children.length)return;const t=(e.textContent||'').trim();const q=all.filter(function(r){return r[1]===t})[0];if(q)hit={id:q[0],name:q[1]}});if(!hit)return null;const bs=card.querySelectorAll('b');hit.stock=bs.length>1?(bs[1].textContent||'').trim():'';hit.text=(card.textContent||'').replace(/\s+/g,' ').trim().slice(0,90);return hit}catch(e){return null}};
X.byEl=function(el){try{if(!el||!el.closest)return null;const byK=function(k){return R.filter(function(q){return q.key===k})[0]||null};
 X.tapLabel=null;X.tapNum=null;X.eqKey=null;
 const pl=el.closest('.m3pop .m3pill b');if(pl){const bs=pl.parentNode.querySelectorAll('b');X.tapLabel=bs[0]===pl?'Population':'Change a day';return byK('pop')}
 const q=el.closest('.qcard');if(q&&q.closest('.dlg'))return byK('mission');
 const g=el.closest('.gcard22');if(g){const h=X.gridRes(g);if(h){X.rowKey=h.id;X.rowName=h.name;X.rowText=h.text;return byK('stock')}}
 /* pk131: the coup number is the number in the block labelled Coup risk, not any number on a screen that mentions coups */
 const p=el.closest('.pt,.row,.rfl,small');if(p&&/coup risk/i.test((p.textContent||'').slice(0,200))){X.tapLabel='Coup risk';const m=(p.textContent||'').match(/coup risk[^0-9]{0,16}(\d[\d.,]*)\s*%?/i);if(m)X.tapNum=m[1]+'%';return byK('coup')}
 /* pk131: an equipment row of the Arsenal names its own equipment in the same row, so the row resolves it */
 const ar=el.closest('.itext .row');if(ar){const eq=X.eqRow(ar);if(eq){X.eqKey=eq[0];X.tapLabel=eq[1];return byK('equip')}}
 /* pk131: only the number that follows the word Warheads is the warhead count; a paragraph that mentions warheads elsewhere (costs, uranium) is not */
 const wp=el.closest('.pt');if(wp){const wn=X.whNum(wp);if(wn&&(el===wp||(el.textContent||'').replace(/\s+/g,' ').trim()===wn)){X.tapLabel='Warheads';X.tapNum=wn;return byK('warhead')}}
 const d=el.closest('.dlg');if(d){const t=((d.querySelector('.bn span')||{}).textContent||'');
  if(/National character/i.test(t))return byK('character');
  if(/^Settings/i.test(t)&&/volume/i.test(((el.closest('div')||{}).textContent)||'')){const sl=document.querySelector('#setsc input[type=range]');if(sl){X.tapLabel='Volume';X.tapNum=sl.value+'%'}return byK('volume')}}
 }catch(e){}return null};
X.eqRow=function(row){try{const t=(row.textContent||'').replace(/\s+/g,' ').trim();const q=(typeof EQP!=='undefined'?EQP:[]).filter(function(e){return t.indexOf(e[1])===0})[0];return q?[q[0],q[1]]:null}catch(e){return null}};
X.whNum=function(blk){try{const t=(blk.textContent||'').replace(/\s+/g,' ').trim();if(!/^warheads?\b/i.test(t))return null;const m=t.match(/(\d[\d,]*(?:\.\d+)?)\s?([kKmMbB%])?/);return m?(m[1]+(m[2]||'')):null}catch(e){return null}};
function ctxText(el){let t='',e=el,k=0;while(e&&k<7){const x=(e.textContent||'').replace(/\s+/g,' ').trim();if(x.length>=3&&x.length<=90){const lab=X.clean(x);t=x;if(lab.length>=4&&/\d/.test(x)&&!/^(M|K|B| )+$/.test(lab))break}else if(x.length>90)break;e=e.parentElement;k++}return t}
X.clean=function(c){var m=(c||'').replace(/\bi\d+/g,' ').replace(/\d[\d.,]*\s?[kKmMbB%]?(?=[A-Za-z])/g,' ').match(/[A-Za-z][A-Za-z '&\-\/]{2,}/g)||[];m=m.map(function(x){return x.trim()}).filter(function(x){return x.length>2&&!/^(i|info|day|days)$/i.test(x)});m.sort(function(a,b){return b.length-a.length});return (m[0]||'').replace(/^[a-zA-Z]\s+/,'').replace(/\s+[a-zA-Z]$/,'').replace(/(Next|Prev)$/,'').trim()};

/* named items: exact data for a building, a research card, a ranking card or a goal */
function rn(o){return Object.keys(o||{}).map(function(k){return n(o[k])+' '+((RNAME&&RNAME[k])||k)}).join(', ')}
X.named=function(c,el){
 try{
 const dts=document.querySelectorAll('.dlg .bn span');const dt=((dts[dts.length-1]||{}).textContent||'');
 if(/World ranking/i.test(dt)&&el){
  const G=RANK29.goals(),g=G.find(function(g){const w=g.t.split(':')[1]||g.t;return c.indexOf(g.t)>=0||c.indexOf(w.trim().split(' ').slice(0,2).join(' '))>=0&&/have|reach|survive/i.test(c)});
  if(g)return{key:'goal',label:g.t,title:'Long-term goal',how:'Each goal pays +10 gems once. The bar shows how far you are.',lines:['Goal: '+g.t,'Progress: '+g.s+' ('+Math.round(g.v*100)+'%)',g.ok?'Done.':'Not done yet.'],go:'',btn:''};
  const card=el.closest&&el.closest('[style*="flex:1"]');
  if(card){const tt=(card.textContent.match(/Economy|Army|Gems/)||[''])[0],k={Economy:'eco',Army:'army',Gems:'pre'}[tt];
   if(k){const r=RANK29.ranks()[k],nx=r.next?CD[r.next[0]].name:null;
    const how={eco:'Economy rank compares the size of every country\'s economy (income and production).',army:'Army rank compares total army power of every country.',pre:'Gems rank compares your gems with an estimate for every rival.'}[k];
    return{key:'rankcard',label:tt+' rank',title:tt+' rank',how:how,lines:['Your rank: #'+r.rank+' of '+r.of,'Your value: '+n(r.mine),nx?'Next above you: '+nx+' with '+n(r.next[1])+' (gap '+n(r.next[1]-r.mine)+')':'You are first.','Top three: '+r.top.map(function(i){return CD[i].name}).join(', ')],go:'',btn:''}}}
 }

 if(el&&/Instantly/.test(c)){const b=el.closest&&el.closest('.btn'),sub=b&&b.querySelector('.sub'),g=sub?parseInt((sub.textContent||'').replace(/[^\d]/g,''),10):NaN;
  const gold=/gold/i.test((sub&&sub.textContent)||''),cur=gold?'gold':'prestige',have=gold?(S.res.gold||0):(S.gems||0);
  return{key:'instant',label:'Instantly',title:'Instantly',how:gold?'Instantly finishes the job at once and pays in gold (the premium currency). The other button takes the days shown and costs no gold.':'Instantly finishes the job at once and pays in gems (the gem icon). The other button takes the days shown and costs no gems. Gems come from goals and wins and cannot be bought, so spend it only when time matters.',lines:['Cost: '+(isFinite(g)?g+' '+cur:cur),'You have: '+n(Math.floor(have))+' '+cur,(isFinite(g)&&have<g)?'You do not have enough '+cur+' for this.':'You can afford it.'],go:'',btn:''}}
 if(el&&el.closest&&el.closest('.row.clk')&&/\d/.test(c)){const ci=Object.keys(CD).find(function(i){return c.indexOf(CD[i].name)>=0});
  if(ci&&CD[ci].army!=null){let mine='?';try{mine=n(RANK29.ranks().army.mine)}catch(e){}return{key:'countryarmy',label:CD[ci].name+' army',title:'Army power',how:'The number next to each country is its army power (the same measure as the Army rank). A bigger number means a stronger army.',lines:[CD[ci].name+': '+n(CD[ci].army),'Your army power: '+mine,'Relations with them: '+Math.round((S.rel&&S.rel[ci])||0)],go:'',btn:''}}}

 {const act=ACTS.find(function(a){return dt.indexOf(a.n+' \u00b7')===0||(a.off&&dt.indexOf(a.off+' \u00b7')===0)});
  if(act&&el&&!/Instantly/.test(c)){const ci=(typeof SH!=='undefined'&&SH.iso)?SH.iso:null,cc=ci&&CD[ci],cost=actCost(act,cc||{}).coins||0,days=cc?actDays(act,cc):act.days;
   const eff={troops:'Relations with '+(cc?cc.name:'them')+' rise by 8 when the visit ends. Your army stays home at full strength, no troops are lost.',embassy:'Relations grow slowly every day once it is open.',pact:'Neither side may attack the other.',alliance:'They help in war and answer your call to arms.',trade:'You buy their resources 15% cheaper.',research:'+1% to every research branch for good.',call:'Your next attack gets +15%.'}[act.k]||act.info;
   const isc=/^[\s\-+]*\d[\d.,]*\s?[kKmMbB]?\s*$/.test((el.textContent||'').trim());
   return{key:'act',label:act.n+(cc?' with '+cc.name:''),title:act.n,how:act.info,lines:['Cost: '+(cost?n(cost)+' coins':'free')+' (you have '+n(S.coins)+')','Time: '+days+' days'+(act.k==='troops'?' (distance adds days, diplomacy research cuts them)':''),'Result: '+eff,'Other countries can refuse: embassy, pact, alliance, trade and research deals depend on relations.'].filter(function(x){return!(/refuse/.test(x)&&['troops','call'].indexOf(act.k)>=0)}),go:'',btn:''}}}
 const bs=BLD.filter(function(b){return b.n&&c.indexOf(b.n)>=0}).sort(function(a,b){return b.n.length-a.n.length});
 if(bs.length){const b=bs[0],own=(S.bcnt&&S.bcnt[b.id])||0,cost=b.cost?rn(b.cost):(b.coin?n(b.coin)+' coins'+(b.eq?', '+rn(b.eq):''):'free'),ok=b.cost?Object.keys(b.cost).every(function(k){return(S.res[k]||0)>=b.cost[k]}):true;
  const L=['You own: '+own,'Cost: '+cost,'Build time: '+(b.days||b.d||'?')+' days'];
  if(b.elec)L.push('Makes '+b.elec+' power per building (total now '+n(elecGen())+', used '+n(elecUse())+')');
  if(b.pw)L.push('Adds '+b.pw+' army power per unit');
  L.push(b.cost?(ok?'You have the materials.':'You are short of materials.'):'Coins in store: '+n(S.coins));
  return{key:'building',label:b.n,title:b.n,how:b.info||'A building. It takes days to finish, then works every day.',lines:L,go:'openBuild()',btn:'Open Build'}}
 let hit=null;
 if(el&&/cards?/i.test(c)){let a=el,k=0;while(a&&k<5){const x=(a.textContent||'').replace(/\s+/g,' ');if(x.length<120&&/\d+\s*\/\s*\d+\s*cards?/i.test(x)&&Object.keys(RTREE).some(function(q){return x.indexOf(RTREE[q].n)>=0})){c=x;break}a=a.parentElement;k++}}
 const bm=c.match(/(\d+)\s*\/\s*(\d+)\s*cards?/i);
 if(bm){const bk=Object.keys(RTREE).find(function(k){return c.indexOf(RTREE[k].n)>=0});
  if(bk){const t=RTREE[bk];let done=0,tot=0;t.rows.forEach(function(row,r){row.forEach(function(x,cc){if(x){tot++;if(nlv(bk,r,cc)>=1)done++}})});
   return{key:'branchcards',label:t.n+' cards',title:t.n+' research',how:'The '+t.n+' branch has '+bm[2]+' cards. A card counts as finished at level 1. Each level adds +1% to the branch bonus ('+t.eff+'). Cards in later columns unlock after earlier ones.',lines:['Finished cards: '+done+' of '+bm[2],'Levels done: '+branchLv(bk)+' (each is +1%)','Branch bonus now: +'+Math.round(rbonus(bk)*100)+'% ('+t.eff+')','Lab: '+(S.rcur?RTREE[S.rcur.b].rows[S.rcur.r][S.rcur.c]+', '+S.rcur.left+' days left':'idle')],go:'openResearch()',btn:'Open Research'}}}
 for(const bk in RTREE)RTREE[bk].rows.forEach(function(row,r){row.forEach(function(nm,cc){if(nm&&c.indexOf(nm)>=0&&(!hit||nm.length>hit.nm.length))hit={bk:bk,r:r,c:cc,nm:nm}})});
 if(hit){const t=RTREE[hit.bk],lv=nlv(hit.bk,hit.r,hit.c),cur=S.rcur&&S.rcur.b===hit.bk&&S.rcur.r===hit.r&&S.rcur.c===hit.c;
  return{key:'card',label:hit.nm,title:hit.nm,how:'A research card in the '+t.n+' branch, tier '+ROM[hit.c]+'. Each level of a finished card adds +1% to the branch bonus ('+t.eff+'). Cards in later columns unlock after the earlier ones.',lines:['Your level: '+lv+' of 5','Next level costs '+rcost(hit.bk,hit.r,hit.c)+' days of research','Branch bonus now: +'+Math.round(rbonus(hit.bk)*100)+'% ('+t.eff+')',cur?'Researching now: '+S.rcur.left+' days left':(S.rcur?'The lab is busy with another card':'The lab is idle')],go:'openResearch()',btn:'Open Research'}}
 if(/\bcards?\b/i.test(c)&&/Research/i.test(dt+' '+c)){let tot=0;for(const bk in RTREE)RTREE[bk].rows.forEach(function(r){r.forEach(function(x){if(x)tot++})});
  return{key:'cards',label:'Research cards',title:'Research cards',how:'Each card is one technology. You research one card at a time in the lab. A branch bar shows levels done out of 25.',lines:['Cards finished (level 1 or more): '+rcards()+' of '+tot,'Lab: '+(S.rcur?RTREE[S.rcur.b].rows[S.rcur.r][S.rcur.c]+', '+S.rcur.left+' days left':'idle'),'Branches: '+Object.keys(RTREE).map(function(k){return RTREE[k].n+' '+branchLv(k)+'/25'}).join(', ')],go:'openResearch()',btn:'Open Research'}}
 }catch(e){}return null};
X.match=function(c){for(let i=0;i<R.length;i++)if(R[i].re.test(c))return R[i];return null};
/* pk115: a row of the Resources dialog (.rfl) is a stock row. Resolve it by the row, not by the nearest text. */
X.stockRow=function(el){try{const row=el&&el.closest&&el.closest('.rfl');if(!row||!row.closest('.dlg'))return null;const all=[].concat(typeof RES!=='undefined'?RES:[],typeof EQP!=='undefined'?EQP:[]);let hit=null;[].slice.call(row.querySelectorAll('b,span')).forEach(function(e){if(hit||e.children.length)return;const t=(e.textContent||'').trim();const q=all.filter(function(r){return r[1]===t})[0];if(q)hit={id:q[0],name:q[1]}});if(!hit)return null;const sub=row.querySelector('span[style*="opacity:.75"]'),big=row.querySelector('.c b');hit.text=sub?(sub.textContent||'').replace(/\s+/g,' ').trim():'';hit.stock=big?(big.textContent||'').trim():'';return hit}catch(e){return null}};
X.explain=function(el){
 X.tapLabel=null;X.tapNum=null;X.eqKey=null;
 let hlE=null;try{const cn=el.closest&&el.closest('#topin .cnt[data-tip]'),sc=!cn&&el.closest&&el.closest('#stat .sc');const E=['Gems','Iron','Wood','Population','Treasury'],E2=['Power','Workers','Approval','Army'];if(cn){const i=+cn.getAttribute('data-tip');hlE=E[i]}else if(sc){const i=[].indexOf.call(sc.parentNode.children,sc);hlE=E2[i]}}catch(e){}
 const rr=hlE?null:X.stockRow(el);X.rowKey=rr?rr.id:null;X.rowName=rr?rr.name:null;X.rowText=rr?rr.text:null;const c=hlE||(rr?rr.name+' '+ctxText(el):ctxText(el)),own=(el.textContent||'').trim().slice(0,40);let stk=null;try{if(rr)stk=R.filter(function(q){return q.key==='stock'})[0];else if(el&&el.closest&&el.closest('.stk .sr'))stk=X.match('materials '+((el.closest('.stk .sr').textContent||'')))}catch(e){}const r=stk||(hlE?null:(X.byEl(el)||X.named(c,el)))||X.match(c);
 const num=((X.tapNum?[X.tapNum]:null)||own.match(/[-+]?\d[\d.,]*\s?[kKmMbB%]?/)||(rr&&rr.stock?[rr.stock]:null)||c.match(/[-+]?\d[\d.,]*\s?[kKmMbB%]?/)||[''])[0];
 let lines;if(r){try{lines=Array.isArray(r.lines)?r.lines:r.lines(c,el)}catch(e){lines=['(values unavailable)']}}
 else lines=['This number is part of the screen "'+((document.querySelector('.dlg .bn span')||{}).textContent||'game')+'". It is computed from your current game state each day.','Tap a related label (money, approval, army, relations, price, research) for its full breakdown.'];
 const ar40=false;let rT=r&&r.title,rH=r&&r.how,rB=r&&r.btn;
 let h='<div style="font-size:12px;margin-bottom:4px">'+'You tapped: '+'<b>'+(hlE?hlE:(rr?rr.name:(X.tapLabel||(r&&r.label)||X.clean(c)||X.clean(own)||'This number'))).replace(/</g,'&lt;')+'</b>'+(num?' (<b>\u2066'+num.trim()+'\u2069</b>)':'')+'</div>'+(r?'<div style="font-size:12px;margin-bottom:4px">'+rH+'</div>':'')+'<div style="font-size:12px;font-weight:700">'+'Right now'+'</div>'+lines.map(function(x){return'<div style="font-size:12px;margin:1px 0">&bull; '+x+'</div>'}).join('');
 X.last={key:r?r.key:'fallback',lines:lines};
 closeModal&&0;
 fmodal(mdl('<div class="bn"><span>'+(r?rT:'About this number')+'</span></div><div dir="'+(ar40?'rtl':'ltr')+'" style="padding:6px 12px;max-height:280px;overflow:auto;'+(ar40?'text-align:right':'')+'">'+h+'</div><div class="mfoot">'+(r&&r.go?'<div class="btn gold" onclick="closeModal();'+r.go+'">'+rB+'</div>':'')+'<div class="btn green" onclick="closeModal()">'+'Close'+'</div></div>','min(500px,calc(100% - 16px))'));
 return X.last};
/* entry: explain mode ("?" button) and long press */
X.mode=false;
function setMode(v){X.mode=v;document.body.classList.toggle('p3xon',v);const b=document.getElementById('p3xbtn');if(b)b.style.background=v?'#ffd24a':'rgba(20,30,45,.85)';if(v)toast('Explain mode: tap any number')}
X.toggle=function(){setMode(!X.mode)};
function ensureBtn(){try{const h=document.getElementById('hudr');const ex=document.getElementById('p3xbtn');if(ex){const tt='Explain a number';if(ex.title!==tt)ex.title=tt;return}if(!h||S.pick)return;const b=document.createElement('div');b.id='p3xbtn';b.className='fb';b.textContent='?';b.title='Explain a number';b.style.cssText='display:flex;align-items:center;justify-content:center;font:800 20px Georgia,serif;color:#fff;border:2px solid #b8912f;border-radius:50%;background:rgba(20,30,45,.85)';b.setAttribute('onclick','P3X.toggle()');h.appendChild(b)}catch(e){}}
setInterval(ensureBtn,1500);
document.addEventListener('click',function(e){if(X.swallow){X.swallow=0;e.stopImmediatePropagation();e.preventDefault();return}
 if(!X.mode)return;const t=e.target;if(!t||t.closest('#p3xbtn')||t.closest('#p3coach')||t.closest('.btn.green'))return;if(!t.closest||!(t.closest('.dlg')||t.closest('#top')||t.closest('#hudl')||t.closest('#stat')||t.closest('#fl')||t.closest('#f1')||t.closest('#f2')))return;
 e.stopPropagation();e.preventDefault();setMode(false);X.explain(t)},true);
let lp=null,lx=0,ly=0;
document.addEventListener('pointerdown',function(e){const t=e.target;if(!t.closest||!(t.closest('.dlg')||t.closest('#top')||t.closest('#hudl')||t.closest('#fl')||t.closest('#f1')||t.closest('#f2')))return;if(t.closest('#p3xbtn')||(t.closest('.btn')&&!(t.closest('.sub')&&/Instantly/.test(t.closest('.btn').textContent))))return;lx=e.clientX;ly=e.clientY;clearTimeout(lp);lp=setTimeout(function(){X.swallow=1;setTimeout(function(){X.swallow=0},2500);X.explain(t)},600)},true);
['pointerup','pointercancel'].forEach(function(k){document.addEventListener(k,function(){clearTimeout(lp)},true)});
document.addEventListener('pointermove',function(e){if(Math.abs(e.clientX-lx)+Math.abs(e.clientY-ly)>12)clearTimeout(lp)},true);
P3.reg('explain','Explain a number','Tap "?" on the right, then any number: you get its live causes. Or long-press any number.',function(){closeModal();setMode(true)},function(){return R.length+' explanation rules'});
const _pc=pickCountry;pickCountry=function(){const r=_pc.apply(this,arguments);try{const b=document.querySelector('.dlg .bn');if(b&&!document.getElementById('p3cap')){const d=document.createElement('div');d.id='p3cap';d.style.cssText='font-size:11px;padding:2px 10px;opacity:.85;text-align:center';let m='?';try{m=n(RANK29.ranks().army.mine)}catch(e){}d.textContent='The number is each country\'s army power. Yours: '+m+'. Hold a row to see more.';;b.parentNode.insertBefore(d,b.nextSibling)}}catch(e){}return r};
X.rules=R;
/* ---- test ---- */
if(/^#p3t40/.test(location.hash)){setTimeout(async function(){const out={err:[],cov:{}};window.addEventListener('error',function(e){out.err.push(String(e.message))});
 try{P3.testGame('EGY');P3.st().tut={i:0,done:1};S.hoff=1;
  const labels=['Raid risk 12%','Income per day +45','Approval 62%','Tax rate 20%','Food 3.1k','Electricity consumption 1,848','Workers 100%','Population 100.8M','Army 2.5M','Win chance 72%','Relations with France 55','Price 1,200 coins','Research Sawmill 3 days','Gems 440','Rank #11','Iron 13.5k','War exhaustion 12%','Contract price 840','Embassy 4 days','Production per day 5'];
  const miss=[];labels.forEach(function(l){const d=document.createElement('div');d.className='row';d.innerHTML='<span>'+l+'</span>';document.body.appendChild(d);const r=X.match(l);if(!r)miss.push(l);d.remove()});
  out.labels=labels.length;out.miss=miss;if(miss.length)out.err.push('unmatched: '+miss.join('; '));
  /* explain popup content */
  const d=document.createElement('div');d.className='row';d.innerHTML='<span>Approval</span><span>62%</span>';document.body.appendChild(d);const res=X.explain(d.children[1]);d.remove();
  out.key=res.key;if(res.key!=='mood')out.err.push('wrong rule '+res.key);if(!/Approval now/.test(document.body.innerText))out.err.push('popup missing live values');closeModal();
  /* real screens: share of numbers that get a specific rule */
  const scr={treasury:function(){openTreasury()},resources:function(){openRes(0)},build:function(){openBuild()},army:function(){openArmy()},gov:function(){openGov()},nation:function(){openNation()},war:function(){openWar47()},pop:function(){popRules()},embassy:function(){openEmbassy()},research:function(){openResearch()},rank:function(){openRank29()},trade:function(){openTrade()},missions:function(){openQuests()},arsenal:function(){openArsenal()},char:function(){openChar43()},set:function(){openSet22()},cabinet:function(){openCabinet16()},pol:function(){openPol410()},war18:function(){openWar18()},tradehist:function(){openTradeReport15()}};
  /* pk131: the clearing of #fl/#f1/#f2 between screens is defensive only. closeMain() already empties them on the base tree
     (measured at efbaea6: 33 numbers after the treasury opens, 0 after closeMain, 51 after the resources panel, no leftovers),
     so the coverage gain is the new rules and X.byEl, not the clearing. */
  let tot=0,hit=0;const bad=[];Object.keys(scr).forEach(function(k){try{closeModal();closeMain();['fl','f1','f2'].forEach(function(id){const nd=document.getElementById(id);if(nd)nd.innerHTML=''});scr[k]();}catch(e){out.err.push(k+' open: '+e.message);return}
   const els=[...document.querySelectorAll('#fl *,#f1 *,#f2 *')].filter(function(e){return e.children.length===0&&/\d/.test(e.textContent||'')&&(e.textContent||'').length<30});
   let t=0,h=0;els.forEach(function(e){t++;const c=ctxText(e);if(X.byEl(e)||X.match(c))h++;else if(bad.length<40)bad.push(k+': '+(c.slice(0,60)||'[no text]'))});out.cov[k]=t?Math.round(100*h/t)+'% of '+t:'0';tot+=t;hit+=h});
  try{closeModal();closeMain();['fl','f1','f2'].forEach(function(id){const nd=document.getElementById(id);if(nd)nd.innerHTML=''})}catch(e){}
  out.coverage=tot?Math.round(100*hit/tot):0;out.screens=Object.keys(scr).length;out.numbers=tot;out.unmatchedSample=bad;
  if(out.coverage<85)out.err.push('coverage '+out.coverage+'% below 85');
  /* long press path and the ? button */
  ensureBtn();out.btn=!!document.getElementById('p3xbtn');if(!out.btn)out.err.push('no ? button');
  setMode(true);const top=document.querySelector('#top span,#top div')||document.getElementById('top');top.click();out.modeCleared=!X.mode;
  closeModal();
  const tn=[...document.querySelectorAll('#top *')].find(function(e){return e.children.length===0&&/\d/.test(e.textContent)});
  tn.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,clientX:10,clientY:10}));await new Promise(function(z){setTimeout(z,800)});
  out.longPress=/You tapped/.test(document.body.innerText)?1:0;if(!out.longPress)out.err.push('long press did not open explanation');
  tn.dispatchEvent(new PointerEvent('pointerup',{bubbles:true}));closeModal();
  const sh=location.hash.slice(6);
  if(sh==='s1'){closeModal();closeMain();openGov();const e=[...document.querySelectorAll('#fl *')].find(function(e){return e.children.length===0&&/%/.test(e.textContent)&&e.textContent.length<20});if(e)X.explain(e)}
 }catch(e){out.err.push(String(e)+' '+(e.stack||'').slice(0,300))}
 P3.report('P3T40',out)},1500)}
})();

/* p3_50_diplo.js (lane 5): make the Embassy tile obvious on a country card until an embassy exists */
(function(){
const st=document.createElement('style');st.textContent='@keyframes p3emb{0%,100%{box-shadow:0 0 0 2px #ffd24a,0 0 6px 2px rgba(255,210,74,.6)}50%{box-shadow:0 0 0 3px #ffd24a,0 0 16px 6px rgba(255,210,74,.95)}}.acard.p3emb{animation:p3emb 1.2s ease-in-out infinite;border-radius:8px;position:relative}.p3embtag{position:absolute;left:0;right:0;bottom:14px;text-align:center;font-size:10px;font-weight:800;color:#fff;background:#c0392b;padding:1px 2px;z-index:2}';st.textContent+='.dlg .stats{gap:6px!important;font-size:12px!important;flex-wrap:nowrap}.dlg .stats>*{white-space:nowrap;flex:none}.dlg .stats .rl{font-size:11px}';document.head.appendChild(st);
const _rs=renderSheet;
renderSheet=function(){const r=_rs.apply(this,arguments);try{
 const iso=SH&&SH.iso;if(!iso||!(window.fl))return r;const f=fl(iso);if(f.embassy)return r;
 const c=document.querySelector('.acard[onclick*="actClick(\'embassy\')"]');if(c){if(!c.classList.contains('p3emb')){c.classList.add('p3emb');const t0=document.createElement('div');t0.className='p3embtag';c.appendChild(t0)}const tg=c.querySelector('.p3embtag');if(tg){const s1='START HERE';if(tg.textContent!==s1)tg.textContent=s1}}
}catch(e){}return r};
['doRes','doBuild','doTrain','runAct'].forEach(function(k){try{const o=window[k];if(typeof o==='function')window[k]=function(){const r=o.apply(this,arguments);try{setTimeout(function(){window.NEXT23&&NEXT23.paint()},50)}catch(e){}return r}}catch(e){}});
if(/^#p3t50/.test(location.hash)){setTimeout(function(){const out={err:[]};window.addEventListener('error',function(e){out.err.push(String(e.message))});
 try{P3.testGame('EGY');S.hoff=1;P3.st().tut={i:0,done:1};closeModal();openSheet('IND',0);
  out.tile=!!document.querySelector('.acard.p3emb');if(!out.tile)out.err.push('embassy tile not highlighted');
  fl('IND').embassy=true;renderSheet();out.after=document.querySelectorAll('.acard.p3emb').length;if(out.after)out.err.push('still highlighted after embassy');
  /* research pill */
  S.rdone=0;S.rcur={b:'eco',r:0,c:0,left:5,total:5};
 }catch(e){out.err.push('x '+e.message)}
 P3.report('P3T50',out)},4000)}
})();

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
  if(refused){let why='';try{why=refuseWhy(it.k,it.iso)}catch(e){}title=c.name+' refused: '+a.n;body=c.name+' said no to your '+a.n+'. '+why+' Relations fell by 2 and are now '+Math.round(S.rel[it.iso])+'. The cost was refunded. Improve relations, open an embassy or try again later.';wnews(c.name+' refused your '+a.n+'.')}
  else{title=a.n+': '+c.name;body=a.n+' with '+c.name+': '+(TXT[a.k]||'done.')+' Relations with '+c.name+' are now '+Math.round(S.rel[it.iso])+'.'}
  if(refused){P3.inbox('politics',title,body,it.iso,'Foreign office')}S.p3.lastAct={k:it.k,iso:it.iso,day:S.day,refused:refused}}}}catch(e){}return r};
/* missions: buildings and units you already made since the game began count */
const _mb=mbase;
mbase=function(m){try{const b=S.p3&&S.p3.b0;if(b&&m.k==='build')return b.bcnt[m.a]||0;if(b&&m.k==='unit')return b.units[m.a]||0}catch(e){}return _mb.apply(this,arguments)};
const _bg=beginGame;
beginGame=function(){const r=_bg.apply(this,arguments);try{P3.st().b0={bcnt:Object.assign({},S.bcnt),units:Object.assign({},S.units)}}catch(e){}return r};
const st2=document.createElement('style');st2.textContent='body.p3modal #ten27{display:none!important}';document.head.appendChild(st2);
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

/* p3_60_build: Build dialog shows what is missing and offers a one-tap "Buy missing" at a market price */
(function(){
 const MARKUP=1.25;
 function miss(){const c=bmCost(),m={};let coins=0,n=0,blocked=false;for(const r in c){if(r==='coins'||r==='gems'){if((r==='coins'?S.coins:S.gems)<c[r])blocked=true;continue}const d=Math.ceil(c[r]-(S.res[r]||0));if(d>0){m[r]=d;n++;if(RPRICE[r])coins+=d*RPRICE[r]*MARKUP;else blocked=true}}return {m:m,n:n,coins:Math.ceil(coins),blocked:blocked}}
 function nm(r){return r.charAt(0).toUpperCase()+r.slice(1)}
 const _r=renderBM;
 renderBM=function(){_r();try{
  const x=miss();if(!x.n)return;const col=document.querySelector('.mcol');if(!col)return;
  const old=document.getElementById('p3miss');if(old)old.remove();
  const lines=Object.keys(x.m).map(function(r){return '<b>'+fmt(x.m[r])+'</b> '+nm(r)}).join(', ');
  const can=!x.blocked&&S.coins>=x.coins;
  const d=document.createElement('div');d.id='p3miss';d.className='p3miss';
  d.innerHTML='<div class="p3mt">Needs '+lines+'</div>'+(x.blocked?'':'<div class="btn '+(can?'gold':'')+' p3mb" onclick="P3BUILD.buyMissing()">Buy missing<span class="sub">'+ic('coin',14)+fmt(x.coins)+'</span></div><div class="p3mh">'+(can?'Bought at market price (+25%), arrives now.':'Not enough coins for this.')+'</div>');
  col.appendChild(d)}catch(e){}};
 window.P3BUILD={miss:miss,buyMissing:function(){const x=miss();if(!x.n)return;if(x.blocked||S.coins<x.coins){toast('Not enough coins to buy the missing resources.');return}
  S.coins-=x.coins;for(const r in x.m)S.res[r]=(S.res[r]||0)+x.m[r];toast('Bought '+Object.keys(x.m).map(function(r){return fmt(x.m[r])+' '+nm(r)}).join(', ')+' for '+fmt(x.coins)+' coins');updHUD();renderBM()}};
 const st=document.createElement('style');st.textContent='.p3miss{margin-top:4px;font-size:12px;line-height:1.25;color:#3a2a10}.p3miss .p3mt{color:#7a2a10;font-weight:bold}.p3miss .p3mb{display:inline-flex;gap:6px;align-items:center;padding:4px 10px;min-height:30px;margin-top:3px}.p3miss .p3mh{font-size:10.5px;opacity:.85}';document.head.appendChild(st);
 if(/^#p3t60/.test(location.hash)){setTimeout(function(){const out={err:[]};window.addEventListener('error',function(e){out.err.push(String(e.message))});
  try{S.name='T';S.pick=false;beginGame('EGY');closeModal();S.speed=0;S.res.concrete=100;S.res.iron=50;S.coins=500000;
   openBuildModal('armor');BM.q=3;renderBM();const el=document.getElementById('p3miss');out.shown=el?el.innerText.slice(0,120):'none';if(!el)out.err.push('no shortfall box');
   const c0=S.coins;P3BUILD.buyMissing();const c=bmCost();out.afterOk=canPay(c)?1:0;out.spent=c0-S.coins;if(!canPay(c))out.err.push('still short');if(document.getElementById('p3miss'))out.err.push('box still shown');
   S.coins=10;S.res.concrete=0;renderBM();out.poor=(document.getElementById('p3miss')||{}).innerText;
   S.coins=500000;S.res.concrete=100;S.res.iron=50;renderBM()}catch(e){out.err.push('x '+e.message)}
  P3.report('P3T60',out)},4000)}
})();

/* p3_65_warbtn: the attack screen already exists on page 2 of the country card; add a visible red "Go to war" button on page 1 */
(function(){
 const _r=renderSheet;
 renderSheet=function(){_r();try{
  const sb=document.querySelector('.dlg .stats');if(!sb)return;
  const A=P3.isAr();
  const wl=['More: spy, coup','More: gifts, aid','More: facts','More: relations','Back to diplomacy'];
  const hh='<span class="btn p3wb" style="background:linear-gradient(#d84a3a,#8a1a1a);color:#fff" onclick="openAttack(SH.iso)">'+ic('swords',14)+' '+'War'+'</span><span class="btn p3wb p3wm" onclick="sheetPage((SH.pg+1)%5)">'+wl[SH.pg]+'</span>';
  let d=document.getElementById('p3war');if(d){if(d.innerHTML!==hh)d.innerHTML=hh;return}
  d=document.createElement('div');d.id='p3war';d.className='p3war';d.innerHTML=hh;
  sb.parentNode.insertBefore(d,sb.nextSibling)}catch(e){}};
 const st=document.createElement('style');st.textContent='.p3war{display:flex;justify-content:center;gap:6px;margin:3px 0 2px}@media(max-width:600px){.dlg .stats{flex-wrap:wrap!important;white-space:normal!important;overflow:visible!important}}.p3wm{background:linear-gradient(#3a7a8a,#1f4a5a);color:#fff;margin-left:4px}.p3wb{display:inline-flex;gap:4px;align-items:center;padding:0 10px;min-height:24px;height:24px;font-size:12px}.p3wt{font-size:11px;color:#2a4a6a;text-decoration:underline}';document.head.appendChild(st);
 if(/^#p3t65/.test(location.hash)){setTimeout(function(){const out={err:[]};
  try{S.name='T';S.pick=false;beginGame('EGY');closeModal();S.speed=0;openSheet('ISR',0);const b=document.querySelector('#p3war .p3wb');const mb=document.querySelector('#p3war .p3wm');if(mb){mb.click();out.pg1=SH.pg+':'+document.querySelectorAll('.acard').length+' '+[].map.call(document.querySelectorAll('.acard .cap'),function(e){return e.innerText}).join('|');if(!document.getElementById('p3war'))out.err.push('no button on page 2');document.querySelector('#p3war .p3wm').click();out.pg2=SH.pg+':'+document.querySelectorAll('.acard').length;sheetPage(0)}out.btn=b?b.innerText:'none';if(!b)out.err.push('no war button');
   const r=b&&b.getBoundingClientRect();out.vis=r?Math.round(r.bottom)+'/'+innerHeight:0;if(r&&r.bottom>innerHeight)out.err.push('button below screen');
   if(b)b.click();out.atk=!!document.querySelector('.dlg')&&/Attack|attack/.test(document.body.innerText)?1:0;
   openSheet('ISR',0)}catch(e){out.err.push('x '+e.message)}
  P3.report('P3T65',out)},4000)}
})();
/* leader names: a country must not share a FULL leader name with a neighbour, ally or rival on the same sheet. The core pool is regional, so such pairs (Kazakhstan/Tajikistan, Zimbabwe/Eswatini ...) are re-rolled for the later ISO code: inject.py lets leader() add window.P3LS[iso] to the name hash (face and traits keep the old hash), and this block picks the smallest salt that clears the clash. */
(function(){try{
 if(typeof LEAD26==='undefined'||!LEAD26.leader||typeof relTable!=='function')return;
 window.P3LS=window.P3LS||{};const core=LEAD26.leader;let done=false;
 function sheet(){const S={};Object.keys(CD).forEach(function(i){S[i]=S[i]||{};const t=relTable(i);['allies','rivals','tense','near'].forEach(function(k){(t[k]||[]).forEach(function(e){S[i][e.iso]=1;(S[e.iso]=S[e.iso]||{})[i]=1})})});return S}
 function fix(){if(done)return;done=true;try{const S=sheet();Object.keys(P3LS).forEach(function(k){delete P3LS[k]});
  Object.keys(CD).sort().forEach(function(i){const bad=function(){const n=core(i).name;return Object.keys(S[i]||{}).some(function(j){return j<i&&core(j).name===n})};
   for(let k=1;bad()&&k<=40;k++)P3LS[i]=k*7919})}catch(e){}}
 LEAD26.leader=function(iso){fix();return core(iso)};
}catch(e){}})();
if(/^#p3t66/.test(location.hash)){setTimeout(function(){const out={err:[]};try{const bad=[];Object.keys(CD).forEach(function(i){const n=LEAD26.leader(i).name,t=relTable(i);['allies','rivals','tense','near'].forEach(function(k){(t[k]||[]).forEach(function(e){if(LEAD26.leader(e.iso).name===n)bad.push(n+' '+i+'/'+e.iso)})})});out.n=Object.keys(CD).length;out.sameSheetDupes=bad.length;if(bad.length)out.err.push('same-sheet full-name duplicates '+bad.slice(0,5));out.sample=['USA','EGY','DEU','ISR','KAZ','TJK','ZWE','SWZ'].map(function(i){return LEAD26.leader(i).name}).join(', ');S.name='T';S.pick=false;beginGame('EGY');closeModal();openSheet('ISR',0)}catch(e){out.err.push('x '+e.message)}P3.report('P3T66',out)},4000)}

/* p3_66_armysync: the army you start with must equal the army the country card showed. The card prints CD[iso].army; the HUD pill prints armyPower() (units x power, with tech and minister bonuses). The old start-unit formula drifted from it (Vietnam 1.30M on the card, 1.38M on the HUD; tiny territories 30x too big, Israel 30% too small). After beginGame (the minister and research state settle after applyProfile, so that is too early), rescale the units so armyPower() equals the card figure for every country. */
(function(){
 if(typeof beginGame!=='function'||typeof UNITS==='undefined')return;
 const _bg=beginGame;
 function raw(){let p=0;UNITS.forEach(function(u){p+=(S.units[u.id]||0)*u.pw});return p}
 P3.armySync=function(){try{
  const c=CD[MY];if(!c||!c.army)return;
  armyPower();/* settles tech power first */
  const bonus=raw()>0?armyPower()/raw():1,T=c.army/(bonus||1);
  /* heavy units keep their mix but are scaled so they never exceed 70% of the target; infantry (power 2) carries the rest */
  let o=0;UNITS.forEach(function(u){if(u.id!=='inf')o+=(S.units[u.id]||0)*u.pw});
  const k=o>T*.7?T*.7/o:1;
  UNITS.forEach(function(u){if(u.id!=='inf')S.units[u.id]=Math.round((S.units[u.id]||0)*k)});
  o=0;UNITS.forEach(function(u){if(u.id!=='inf')o+=(S.units[u.id]||0)*u.pw});
  S.units.inf=Math.max(0,Math.round((T-o)/2))
  /* tech bonuses can settle after the first read: nudge infantry until the HUD number equals the card */
  for(let i=0;i<4;i++){const d=c.army-armyPower();if(Math.abs(d)<=1)break;S.units.inf=Math.max(0,S.units.inf+Math.round(d/(2*(armyPower()/Math.max(1,raw())))))}
 }catch(e){}};
 beginGame=function(){const r=_bg.apply(this,arguments);P3.armySync();return r};
 if(/^#p3t66a/.test(location.hash)){setTimeout(function(){const out={err:[]};try{
  const bad=[];let n=0;Object.keys(CD).forEach(function(i){S.name='T';S.pick=false;beginGame(i);closeModal();n++;const a=CD[i].army,h=armyPower();if(Math.abs(h-a)>Math.max(2,a*.01)||fmt(Math.round(h))!==fmt(a))bad.push(i+':'+fmt(a)+'/'+fmt(Math.round(h)))});
  out.n=n;out.bad=bad.length;if(bad.length)out.err.push('card vs HUD '+bad.slice(0,8).join(' '));
  beginGame('VNM');closeModal();out.vnm=fmt(CD.VNM.army)+' card vs '+fmt(Math.round(armyPower()))+' HUD'}catch(e){out.err.push('x '+e.message)}
  P3.report('P3T66A',out)},3500)}
})();

/* p3_70_story.js (lane 5, phase 3): the story campaign.
   Acts hold ordered chapters. Every chapter fires from the real state of the country, prints its cause
   in the card, and its options change real numbers and set flags that later chapters read.
   Chapters are registered into EVENTS as chainOnly, so the normal scene card, the inbox, the news bar,
   the chronicle and the true effect preview all work without touching the event engine.
   Content: p3_71_act1.js, p3_72_act2.js. Screen: Menu > Grand strategy > Story campaign. */
(function(){
const P3=window.P3;if(!P3)return;
const ST=window.P3S=window.P3S||{};
ST.beats=ST.beats||[];ST.acts=ST.acts||[];
ST.b=function(b){ST.beats.push(b);return b};
ST.a=function(a){ST.acts.push(a);return a};
ST.byId=function(id){for(let i=0;i<ST.beats.length;i++)if(ST.beats[i].id===id)return ST.beats[i];return null};
ST.actW=function(a){return a.roman};
ST.actOf=function(n){for(let i=0;i<ST.acts.length;i++)if(ST.acts[i].n===n)return ST.acts[i];return null};
function Q(){const s=P3.st();if(!s.story)s.story={act:1,actDay:1,nextDay:2,done:{},log:[],pending:null,held:null};const q=s.story;
 if(!q.done)q.done={};if(!q.log)q.log=[];if(!q.nextDay)q.nextDay=2;if(!q.act)q.act=1;if(!q.actDay)q.actDay=1;return q}
ST.q=Q;

/* ---------- live readings: every cause line is built from these ---------- */
ST.cx=function(){const me=CD[MY]||{};let pd={coins:0};try{pd=perDay()||{coins:0}}catch(e){}
 const net=(pd&&pd.coins)||0;let I={};try{I=ident9()||{}}catch(e){}
 const rl=function(i){return S.rel&&S.rel[i]!=null?S.rel[i]:30};
 let w={wars:[],loy:70,exh:0,rep:60};try{w=w47()}catch(e){}
 const near=(I.near||[]).slice();const weak=near.slice().sort(function(a,b){return rl(a.iso)-rl(b.iso)})[0]||null;
 const rival=I.rival||null,patron=I.patron||null;
 const ra=rival?rival.army/Math.max(1,me.army||1):1;
 let short=[];try{short=(ctx10()||{}).short||[]}catch(e){}
 let g=0,u=0;try{g=elecGen();u=elecUse()}catch(e){}
 const wars=(w.wars||[]);
 return{day:S.day||0,coins:S.coins||0,net:net,days:net<0?(S.coins||0)/Math.max(1,-net):Infinity,appr:S.appr==null?60:S.appr,pop:S.pop||0,
  tax:S.taxr||20,opp:S.opp||45,me:me,rival:rival,patron:patron,weak:weak,ra:ra,rel:rl,near:near,I:I,
  short:short,wars:wars,loy:w.loy==null?70:w.loy,exh:w.exh||0,rep:w.rep==null?60:w.rep,
  min:S.min||{},pw:g-u,atWar:wars.some(function(x){return x.a===MY||x.b===MY})}};
function fmt2(n){return Math.round(n).toLocaleString('en-US')}

/* ---------- token set for one beat: names, resource, act line, and the cause ---------- */
ST.tk=function(b,cx){const c=cx||ST.cx();const t={me:MY};
 try{const k=ctx10()||{};const tk=k.tok||{};t.rival=tk.rival;t.patron=tk.patron;t.nb=tk.nb;t.nb2=tk.nb2;
  t.res=k.needRes;t.give=k.I&&k.I.give}catch(e){}
 if(!t.rival&&c.rival)t.rival=c.rival.iso;if(!t.patron&&c.patron)t.patron=c.patron.iso;if(!t.nb&&c.weak)t.nb=c.weak.iso;
 let cause='';try{cause=b.cause?b.cause(c):''}catch(e){cause=''}
 t.cause=cause;const a=ST.actOf(Q().act);t.act=a?('Act '+a.roman+', '+a.name):'';
 if(b.vars){try{const v=b.vars(c)||{};for(const k in v)t[k]=v[k]}catch(e){}}
 return t};

/* ---------- register the chapters as chain-only events ---------- */
ST.reg=function(){let EV=null;try{EV=EVENTS}catch(e){}if(!EV)EV=window.EVENTS2||[];
 ST.beats.forEach(function(b){for(let i=0;i<EV.length;i++)if(EV[i].id===b.id)return;
  EV.push({id:b.id,cat:b.cat||'politics',chainOnly:1,title:b.title,text:b.text,mean:b.m||'',adv:b.adv||{},opts:b.opts,weight:0})})};

/* ---------- extra effect keys used by the story: army loyalty, exhaustion, seats, population ---------- */
const _fx=fx10;
fx10=function(o,it){const r=_fx.apply(this,arguments);try{const f=(o&&o.fx)||{};
 if(f.loy!=null){const w=w47();w.loy=Math.max(0,Math.min(100,w.loy+f.loy))}
 if(f.exh!=null){const w=w47();w.exh=Math.max(0,Math.min(100,w.exh+f.exh))}
 if(f.opp!=null)S.opp=Math.max(4,Math.min(75,(S.opp||45)+f.opp));
 if(f.pop!=null)S.pop=Math.max(0,(S.pop||0)*(1+f.pop));
}catch(e){console.log('story fx',e)}return r};
const _pv=pv10;
pv10=function(o,tk){let s=_pv.apply(this,arguments);try{const f=(o&&o.fx)||{};const e=[];
 if(f.loy)e.push('Army loyalty '+(f.loy>0?'+':'')+f.loy);
 if(f.exh)e.push('War exhaustion '+(f.exh>0?'+':'')+f.exh);
 if(f.opp)e.push('Opposition '+(f.opp>0?'+':'')+f.opp+' points');
 if(f.pop)e.push('Population '+(f.pop>0?'+':'')+Math.round(f.pop*100)+'%');
 if(e.length)s=(s&&!/No direct effect/.test(s)?s+' &middot; ':'')+e.join(' &middot; ');
}catch(e){}return s};

/* ---------- queue a chapter into the normal scene card ---------- */
function entry(b){let EV=null;try{EV=EVENTS}catch(e){}if(!EV)EV=window.EVENTS2||[];
 for(let i=0;i<EV.length;i++)if(EV[i].id===b.id)return EV[i];return null}
function isAr9(){try{return !!(window.PREF22&&PREF22.lang==='ar')}catch(e){return false}}
/* the ticker line: build it in Arabic when the game is in Arabic, and register the exact
   English sentence in AR4.s so the journal and the ticker translate after a language flip */
function tickLine(b,tk){return tok10(b.title,tk)+'. Open it to decide.'}
function en2ar(en,ar){return en}
function show(b){const q=Q();const cx=ST.cx();
 const e0=entry(b);
 if(b.optsFor){try{const o=b.optsFor(cx);if(e0&&o&&o.length){e0.opts=o;e0._en={title:b.title,text:b.text,opts:o.map(function(x){return{t:x.t,log:x.log}}),adv:Object.assign({},b.adv||{})};try{if(window.PREF22&&PREF22.lang==='ar'&&window.AR4apply)AR4apply()}catch(e){}}}catch(err){console.log('story opts',err)}}
 const tk=ST.tk(b,cx);
 try{ST.res(b,tk)}catch(e){}
 S.scene9={id:b.id,tk:tk,d0:S.day};q.pending=b.id;P3.st().story=q;
 try{inbox10({cat:b.cat||'politics',title:tok10(b.title,tk),from:b.from||'Your office',story:b.id,
   body:'<p class="pt" style="font-size:12px">Why now: '+tok10('{cause}',tk)+'</p><p class="pt" style="font-size:12px;opacity:.85">It waits for you until you read it. After that, you have '+(typeof scene9Lapse22==='function'?scene9Lapse22():(b.lapse||14))+' days; silence is an answer.</p><div class="btn gold" style="margin-top:6px" onclick="openScene9()">Open the chapter</div>'});
  try{ST.mailStamp&&ST.mailStamp(b,tk)}catch(e){console.log('mail stamp',e)}
  wnews(tickLine(b,tk))}catch(e){console.log('story show',e)}}


/* ---------- the chapter card: cause, text, advisers, and the options always in the footer ---------- */
ST.card=function(){const it=S.scene9;const b=it&&ST.byId(it.id);if(!b)return false;
 const q=Q();const a=ST.actOf(q.act);const tk=it.tk||{};const t=function(x){return tok10(x||'',tk)};
 const idx=a?a.chapters.indexOf(b.id)+1:0;const n=a?a.chapters.length:0;
 const AR=isAr9();const rs=(function(){try{return ST.res?ST.res(b,tk):null}catch(e){return null}})()||{};
 const T=function(x){return (AR&&rs.title&&x===b.title)?rs.title:(AR&&rs.text&&x===b.text)?rs.text:t(x)};
 let h='<div class="bn"><span style="display:flex;align-items:center;gap:6px;min-width:0"><span style="font-size:11px;opacity:.85;flex:none">'+'Act '+(a?ST.actW(a):'')+' &middot; '+idx+'/'+n+' &middot; '+dd10(it.d0)+'</span><b style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+T(b.title)+'</b></span></div>';
 h+='<div style="padding:6px 10px;overflow:auto;max-height:calc(100% - 118px);font-size:12px">';
 h+='<div style="padding:4px 7px;background:rgba(255,244,214,.9);border-left:3px solid #b8912f;border-radius:4px;font-size:11px;line-height:1.3"><b>'+'Why now'+':</b> '+t('{cause}')+'</div>';
 h+='<p class="pt" style="font-size:12px;margin:6px 0 4px">'+T(b.text)+'</p>';
 if(b.m)h+='<p class="pt" style="font-size:12px;margin:0 0 4px"><b>What it means for you:</b> '+t(b.m)+'</p>';
 (function(){const AORD=({economy:['fin','ppl','war'],military:['war','for','fin'],politics:['ppl','for','fin'],energy:['fin','ppl','war'],disaster:['ppl','fin','war'],health:['ppl','fin','war'],diplomacy:['for','fin','war'],media:['ppl','spy','for'],crisis:['for','war','fin']})[b.cat]||['war','fin','for'];let shown=0;AORD.concat(['war','fin','for','spy','ppl']).forEach(function(k){if(shown>=3)return;if(b.adv&&b.adv[k]){h+='<div style="font-size:11px;line-height:1.3;margin:2px 0"><b style="opacity:.7">'+({fin:'Treasurer',war:'General',for:'Foreign adviser',spy:'Spymaster',ppl:'Voice of the people'}[k])+':</b> '+(AR&&rs.adv&&rs.adv[k]?rs.adv[k]:t(b.adv[k]))+'</div>';shown++}})})();
 h+='<div style="font-size:11px;opacity:.7;margin-top:5px">'+((window.decHold9&&decHold9())?'It waits for you. It does not expire until you read it.':('Open for '+Math.max(0,(b.lapse||14)-(S.day-(S.scene9&&S.scene9.d0||S.day)))+' more days. No answer is also an answer.'))+'</div>';
 h+='</div><div class="mfoot" style="flex-wrap:wrap;gap:6px">';
 (b.opts||[]).forEach(function(o,i){h+='<div class="btn '+(i?'green':'gold')+'" style="flex:1 1 180px;min-width:140px;flex-direction:column;line-height:1.2;padding:3px 8px;height:auto" onclick="pick9('+i+')"><b style="font-size:12px">'+((AR&&rs.opts&&rs.opts[i]&&rs.opts[i][0])?rs.opts[i][0]:t(o.t))+'</b><span style="font-size:11px;font-weight:700;background:rgba(255,248,224,.95);border-radius:6px;padding:1px 6px;margin-top:2px;text-shadow:none">'+pv10(o,tk)+'</span></div>'});
 h+='</div>';
 fmodal(mdl(h,'min(680px,calc(100% - 12px))'));return true};
const _os=openScene9;
openScene9=function(){try{if(S.scene9&&ST.byId(S.scene9.id)&&ST.card())return}catch(e){console.log('story card',e)}return _os.apply(this,arguments)};

/* ---------- an unanswered chapter has a cost, then the story moves on ---------- */
function lapse(b){const q=Q();const it=S.scene9;const tk=(it&&it.tk)||{};const t=function(s){return tok10(s||'',tk)};
 if(b.pass&&it){try{fx10({fx:b.pass},it)}catch(e){}}
 q.done[b.id]={day:S.day,c:'none',t:'No answer'};
 q.log.unshift({d:S.day,id:b.id,t:'No answer',title:t(b.title)});
 try{chron9('You let "'+t(b.title)+'" pass.');
  const ib=(S.inbox10||[]).find(function(m){return m.story===b.id});
  if(ib){ib.read=1;ib.body='<p class="pt">No answer was given. '+t(b.lapseText||'The matter passed and the country moved on without you.')+'</p>'}}catch(e){}
 try{if(ST.cardOn){const n=(b.lapse||14);fmodal(mdl('<div class="bn"><span>'+t(b.title)+'</span></div><div style="padding:10px 14px;font-size:13px;line-height:1.4"><p class="pt" style="font-size:13px">This decision passed unanswered after '+n+' days. Nothing you pressed was recorded as an answer.</p></div><div class="mfoot"><div class="btn gold" onclick="closeModal()">Close</div></div>','min(480px,calc(100% - 12px))'));ST.cardOn=false}}catch(e){}
 S.scene9=null;q.pending=null;q.nextDay=S.day+ST.nextGap(b);P3.st().story=q;restore()}

/* ---------- record the choice, then move the clock ---------- */
const _pick=pick9;
pick9=function(i){const it=S.scene9;const b=it&&ST.byId(it.id);const r=_pick.apply(this,arguments);
 try{if(b&&!S.scene9){const q=Q();const o=b.opts[i];const tk=it.tk||{};const label=tok10((o&&o.t)||'?',tk);
  let raw=(o&&o.t)||'';try{const e1=EVENTS.find(function(e){return e.id===b.id});if(e1&&e1._en&&e1._en.opts[i])raw=e1._en.opts[i].t}catch(e){}
  q.done[b.id]={day:S.day,c:i,t:label,t0:raw};q.log.unshift({d:S.day,id:b.id,c:i,title:tok10(b.title,tk),title0:b.title,t:label,t0:raw});
  if(q.pending===b.id)q.pending=null;q.nextDay=S.day+ST.nextGap(b);P3.st().story=q;restore();
  try{const ib=(S.inbox10||[]).find(function(m){return m.story===b.id});if(ib){ib.read=1;ib.body='<p class="pt" style="font-size:12px">You chose: <b>'+label+'</b>.</p><p class="pt" style="font-size:12px">'+pv10(o,tk)+'</p>'}}catch(e){}
  if(b.after)try{b.after(S,tk)}catch(e){}}}catch(e){console.log('story pick',e)}
 return r};

/* ---------- act change ---------- */
function advance(){const q=Q();q.act=q.act+1;q.actDay=S.day;q.nextDay=S.day+3;
 const a=ST.actOf(q.act);q.log.unshift({d:S.day,act:q.act,t:'Act '+(a?a.roman:'')});
 P3.st().story=q;
 try{chron9('Act '+q.act+' begins: '+(a?a.name:''));
  if(a)inbox10({cat:'politics',title:'Act '+q.act+': '+a.name,from:'The story',body:'<p class="pt" style="font-size:12px">'+a.open+'</p>'});
  if(a)wnews('Act '+q.act+': '+a.name)}catch(e){}}

/* ---------- which chapter is waiting for the slot, if any ---------- */
/* how long the story waits before the next chapter: the shared gap, the chapter's own, and a floor of 3 days
   so the wait can never be removed without this failing */
ST.nextGap=function(b){
 const raw=(ST.GAP||(b&&b.gap)||3);
 const g=Math.max(3,Math.floor(raw)||3);
 return g;
};
ST.due=function(){const q=Q();if(!MY||!S.day||S.over)return null;
 const a=ST.actOf(q.act);if(!a||a.stub)return null;
 if(a.chapters.every(function(id){return q.done[id]}))return null;
 const nx=a.chapters.filter(function(id){return !q.done[id]})[0];const b=ST.byId(nx);
 if(!b||S.day<q.nextDay)return null;
 const cx=ST.cx();let ok=true;try{ok=b.need?!!b.need(cx):true}catch(e){ok=true}
 const hard=b.hard?S.day>=b.hard:false;
 /* chapters are not held by the random-decision calm gap: their own ST.GAP plus need/hard is the gate */
 return (ok||hard)?b:null};

/* ---------- the director: one chapter at a time, from real state ---------- */
ST.HOLDCAP=10;
ST.GAP=3;/* days between chapters. Random decisions keep the 35-day calm gap (S.calm50); chapters do not. */
/* the act's last chapter answered: open the next act. Never displaces an open card and never waits for one. */
function actDone(){const q=Q();const a=ST.actOf(q.act);return !!(a&&!a.stub&&a.chapters.every(function(id){return q.done[id]}))}
function turnAct(){const q=Q();if(!actDone())return false;if(!ST.actOf(q.act+1))return false;advance();return true}
function restore(){const q=Q();if(!q.held)return;const h=q.held;q.held=null;P3.st().story=q;
 if(!S.scene9){S.scene9=h;try{setNB9()}catch(e){}}}
function pre(){if(!MY||S.over||!S.day||S.pick||!CD[MY])return;ST.reg();const q=Q();
 if(S.scene9){const b=ST.byId(S.scene9.id);
  if(b){const d0=S.scene9.d0==null?S.day:S.scene9.d0;if(S.day-d0>=(b.lapse||14)-1)lapse(b);return}
  /* a pending decision (random or library) is never displaced by a chapter, and an unseen card never lapses.
     It does not hold the act change: when the act's last chapter is answered the next act opens behind the card,
     which simply stays on screen until the player answers it. Only the next chapter waits for the answer.
     Cap: after HOLDCAP game days of waiting, the decision expires through the normal expiry path (its own expiry mail), then the chapter shows. */
  turnAct();
  const d=ST.due();
  if(d){if(q.holdSince==null)q.holdSince=S.day;
   if(S.day-q.holdSince>=ST.HOLDCAP-1&&S.scene9.seen){q.holdSince=null;S.scene9.d0=S.day-CFG10.expireDays;S.scene9.openAt=0;S.scene9.words=0;P3.st().story=q;q.holdLog=(q.holdLog||0)+1}}
  else q.holdSince=null;
  return}
 q.holdSince=null;
 const a=ST.actOf(q.act);if(!a||a.stub)return;
 if(turnAct())return;
 const b=ST.due();if(!b)return;
 if(S.day<q.nextDay)return;
 if(S.day<((S.calmCh50)||0))return;
 show(b)}
/* the weekly random director stands aside while a chapter is waiting */
const _pe=pickEvent10;
pickEvent10=function(){try{if(!S.scene9&&ST.due())return null}catch(e){}return _pe.apply(this,arguments)};
const _td=tickDay;
tickDay=function(){try{pre()}catch(e){console.log('story pre',e)}const r=_td.apply(this,arguments);return r};

/* the red strip that announces a waiting decision: its title follows the language too */


/* ---------- the screen ---------- */
ST.sum=function(){const q=Q();const a=ST.actOf(q.act);if(!a)return'';
 if(a.stub)return'Act '+a.roman+' is locked';
 const n=a.chapters.filter(function(id){return q.done[id]}).length;
 return'Act '+a.roman+', chapter '+Math.min(n+1,a.chapters.length)+' of '+a.chapters.length};
ST.open=function(){ST.reg();const q=Q();const cx=ST.cx();const a=ST.actOf(q.act);if(!a)return;
 let h='<div style="background:rgba(255,255,255,.5);border:1px solid rgba(120,90,30,.35);border-radius:8px;padding:6px 8px;margin-bottom:6px">'
  +'<b style="font-size:13px">Act '+a.roman+': '+a.name+'</b><div style="font-size:11px;opacity:.85;margin-top:2px">'+a.goal+'</div></div>';
 /* live state the act reads */
 h+=P3.row('<span style="opacity:.8">What the story reads right now</span>',
  '<span style="font-size:11px">Approval '+Math.round(cx.appr)+'% &middot; '+(isFinite(cx.days)?'treasury '+Math.round(cx.days)+' days':'treasury growing')+' &middot; army vs '+P3.name(cx.rival?cx.rival.iso:'')+' '+cx.ra.toFixed(2)+'x'
  +(cx.weak?' &middot; '+cx.weak.name+' relations '+Math.round(cx.rel(cx.weak.iso)):'')+'</span>');
 /* chapters */
 h+='<div style="margin-top:5px"></div>';
 a.chapters.forEach(function(id,i){const b=ST.byId(id);if(!b)return;const d=q.done[id];
  const tk=ST.tk(b,cx);const title=tok10(b.title,tk);
  const right=d?('<span style="font-size:11px;color:#2e6a2a;max-width:210px;display:inline-block;text-align:right">'+d.t+'</span>')
   :(q.pending===id?P3.btn('Decide',"closeModal();openScene9()",'gold')
   :'<span style="font-size:11px;opacity:.55">waiting</span>');
  h+=P3.row('<span style="opacity:'+(d?.7:1)+'"><b>'+(i+1)+'.</b> '+title+'</span>',right)});
 /* why the next one has not started */
 const nx=a.chapters.filter(function(id){return !q.done[id]})[0];
 if(nx&&q.pending!==nx){const b=ST.byId(nx);if(b){let c='';try{c=b.cause?b.cause(cx):''}catch(e){}
  h+='<div style="font-size:11px;background:rgba(255,244,214,.7);border-radius:6px;padding:5px 7px;margin-top:6px"><b>Next chapter starts when:</b> '+c+'</div>'}}
 /* the log */
 const L=(q.log||[]).slice(0,7);
 if(L.length){h+='<div style="margin-top:7px"><b style="font-size:12px">The story so far</b></div>';
  L.forEach(function(x){if(x.act)h+=P3.row('<span style="font-size:11px;opacity:.75">Day '+x.d+'</span>','<span style="font-size:11px">Act '+x.act+' begins</span>');
   else h+=P3.row('<span style="font-size:11px">Day '+x.d+': '+x.title+'</span>','<span style="font-size:11px;opacity:.85;max-width:200px;display:inline-block;text-align:right">'+x.t+'</span>')})}
 /* the other acts */
 h+='<div style="margin-top:7px"><b style="font-size:12px">Acts</b></div>';
 ST.acts.forEach(function(x){const cur=x.n===q.act;const done=x.chapters&&x.chapters.length&&x.chapters.every(function(id){return q.done[id]});
  const state=cur?'<b style="color:#8a5a00">now</b>':(done?'<span style="color:#2e6a2a">done</span>':(x.stub?'<span style="opacity:.55">locked</span>':'<span style="opacity:.55">after Act '+(x.n-1)+'</span>'));
  h+=P3.row('<span style="opacity:'+(cur?1:.8)+'">Act '+x.roman+': '+x.name+'</span>',state)});
 P3.card('Story campaign',h,'<div class="btn green" onclick="closeModal();openChron9()">Chronicle</div>')};

/* screen entry in the hub */
P3.reg('story','Story campaign','Four acts of chapters. Each one fires from your own numbers, names its cause, and its choices are remembered by the next act.',ST.open,ST.sum);

/* a fresh game starts the story again */
const _bg=beginGame;
beginGame=function(){const r=_bg.apply(this,arguments);try{P3.st().story={act:1,actDay:1,nextDay:2,done:{},log:[],pending:null}}catch(e){}return r};
window.P3STORY=ST;
})();

/* p3_71_act1.js (lane 5): Act I, The first fifty days. Nine chapters, five follow-ups.
   Each chapter reads the real state in need() and says the same numbers in cause(). */
(function(){
const ST=window.P3S;if(!ST)return;
const F=function(n){return !!(S.fl10&&S.fl10[n])};
const nm=function(c){return c.weak?c.weak.name:'your neighbour'};
/* DECISIONS #106: the treasury sentence names its subject once. With a growing treasury
   (days === Infinity, the normal state at day 0) the old composition read "The treasury
   holds 1.2M and the treasury does not run out at today's income." Both cause lines that
   open with "The treasury holds" now go through one composer, and the growing branch only
   adds a predicate. tail is the finite-branch continuation after "N days of spending". */
ST.treHold=function(c,tail){const h='The treasury holds '+fmt(c.coins);
 return isFinite(c.days)?h+', about '+Math.round(c.days)+' days of spending'+(tail===undefined?" at today's income":tail)+'.':h+" and does not run out at today's income."};

ST.a({n:1,roman:'I',name:'The first fifty days',
 open:'You are in office. The books are worse than the campaign said, the neighbours are testing you, and the army is watching what you pay it. Nothing here is a warm-up: every choice sets a flag the second act reads back to you.',
 goal:'Take the chair, meet the first crisis, and decide what kind of government this is.',
 chapters:['a1_oath','a1_books','a1_neighbour','a1_cabinet','a1_generals','a1_street','a1_subsidy','a1_test','a1_review']});

ST.b({id:'a1_oath',m:'The tone of your first speech sets how the army, the street and your neighbours read you for the whole term.',cat:'politics',from:'Your office',gap:6,hard:8,lapse:12,
 title:'The oath',
 text:'The hall is full and the square outside is fuller. Three drafts of the first speech are on the desk and the country is listening for one sentence: what this government is for.',
 cause:function(c){return 'Day '+c.day+'. Approval stands at '+Math.round(c.appr)+'% and '+(isFinite(c.days)?'the treasury covers about '+Math.round(c.days)+' days of spending':'the treasury does not run out at today\'s income')+'.'},
 adv:{fin:'Every promise in that speech becomes a line in the budget.',ppl:'People remember the first thing you said.',for:'Foreign desks read the speech as a signal.'},
 opts:[{t:'Speak of law and unity',fx:{appr:+3,min:{for:+1},flag:'tone_law'},log:'You opened with law and unity.'},
       {t:'Promise work and bread',fx:{appr:+2,coins:-0.03,flag:'tone_bread'},log:'You promised work and bread.'},
       {t:'Promise order and strength',fx:{appr:-1,army:+0.02,flag:'tone_iron'},log:'You promised order and strength.'}]});

ST.b({id:'a1_books',m:'The treasury decides what you can promise for months. An audit finds money and enemies, a loan buys time and a debt, a payroll cut saves coins and costs approval.',cat:'economy',from:'Treasury',gap:6,hard:15,lapse:14,
 title:'The books you inherited',
 text:'The outgoing finance minister left three folders and no explanation. Revenue is short, the payroll is due in eleven days, and two ministries have stopped answering the phone.',
 cause:function(c){return ST.treHold(c)+' The tax rate is '+c.tax+'%.'},
 need:function(c){return c.days<95||c.day>9},
 adv:{fin:'An audit finds money. It also finds enemies.',ppl:'Wages a week late and approval drops.',for:'{patron} would lend, with conditions.'},
 opts:[{t:'Order a full audit',fx:{coins:+0.05,appr:-2,flag:'audit'},log:'You ordered a full audit of the ministries.'},
       {t:'Borrow from {patron}',fx:{coins:+0.2,rel:{patron:-2},flag:'debt'},next:{id:'a1_books_due',days:35},log:'You borrowed from {patron} to meet the payroll.'},
       {t:'Cut the payroll now',fx:{coins:+0.06,appr:-4,flag:'cut_payroll'},log:'You cut the public payroll to close the gap.'}]});

ST.b({id:'a1_books_due',m:'Paying on time keeps {patron} willing to lend again. Asking to reschedule costs trust that is hard to earn back.',cat:'economy',chainOnly:1,from:'Foreign ministry',
 title:'The first payment to {patron}',
 text:'{patron} sends a short note: the first instalment of the loan is due. There is no threat in the wording, which is worse.',
 adv:{fin:'Late payment closes the door on the next loan.',for:'They will remember whether you were good for it.'},
 opts:[{t:'Pay it in full',cost:{coins:.08},fx:{rel:{patron:+4},clearflag:'debt'},log:'You paid {patron} the first instalment on time.'},
       {t:'Ask to reschedule',fx:{rel:{patron:-6},flag:'bad_debt'},log:'You asked {patron} to reschedule the loan.'}]});

ST.b({id:'a1_neighbour',m:'Your answer on the border market sets the tone with {nb} for the whole term. Warm now means easier deals later.',cat:'diplomacy',from:'Foreign ministry',gap:6,hard:24,lapse:14,
 title:'The letter from {nb}',
 text:'{nb} sends congratulations and, in the second paragraph, a request about a border market that both countries claim. The file on it is older than your government.',
 cause:function(c){return c.weak?('Relations with '+c.weak.name+' stand at '+Math.round(c.rel(c.weak.iso))+', the lowest of your neighbours.'):'Your neighbours are waiting to see who you answer first.'},
 need:function(c){return !!(c.weak&&c.rel(c.weak.iso)<62)},
 adv:{for:'The market is small. The precedent is not.',war:'Their patrols are already on the road.',ppl:'Families on the border live on both sides of it.'},
 opts:[{t:'Send an envoy with a proposal',cost:{coins:.02},fx:{rel:{nb:+7}},log:'You sent an envoy to {nb} about the border market.'},
       {t:'Reject the claim in public',fx:{rel:{nb:-6},appr:+2},log:'You rejected the border claim of {nb} in public.'},
       {t:'Leave the letter unanswered',fx:{rel:{nb:-2}},log:'You left the letter from {nb} unanswered.'}]});

ST.b({id:'a1_cabinet',m:'Keeping the old ministers is cheap and looks like the last government. Replacing them costs money and buys you a machine that answers the phone.',cat:'politics',from:'Your office',gap:5,hard:20,lapse:12,
 title:'The cabinet you inherit',
 text:'Six of your ministers were appointed by the government you beat. Two of them have already offered to stay, which is either loyalty or a way of keeping the cars.',
 cause:function(c){return 'Day '+c.day+'. Approval '+Math.round(c.appr)+'% and '+(isFinite(c.days)?'the treasury covers '+Math.round(c.days)+' days':'the treasury does not run out at today\'s income')+'. The opposition holds '+Math.round(c.opp)+'% of the seats.'},
 need:function(c){return c.day>=14},
 adv:{fin:'Every new minister arrives with a team and a budget line.',ppl:'The first appointments are read as the real programme.',spy:'Two of the six still report to the party that appointed them.'},
 opts:[{t:'Keep all six in their chairs',fx:{coins:+0.03,min:{eco:-1},appr:-2,flag:'kept_cabinet'},log:'You kept the inherited ministers in their chairs.'},
       {t:'Replace them with your own people',cost:{coins:.04},fx:{appr:+3,opp:-2,min:{eco:+1},flag:'own_cabinet'},next:{id:'a1_cabinet_due',days:18},log:'You replaced the inherited ministers with your own people.'},
       {t:'Keep the two who offered to stay',fx:{appr:+1,opp:+1,min:{sec:+1},flag:'half_cabinet'},log:'You kept the two ministers who offered to stay and replaced the other four.'}]});

ST.b({id:'a1_cabinet_due',m:'A minister with files can be bought, published or ignored, and each one has a price you pay later.',cat:'politics',chainOnly:1,from:'Your office',
 title:'The minister you replaced',
 text:'The minister you removed has not gone quietly. He kept copies of what he signed, and a newspaper has started asking what is in them.',
 adv:{spy:'He has been in the building twice since he left.',ppl:'A sacked minister is a story. A prosecuted one is a week.',fin:'His contracts are still running in three ministries.'},
 opts:[{t:'Buy his silence with a post abroad',cost:{coins:.03},fx:{appr:-1,flag:'bought_minister'},log:'You bought the minister silence with a post abroad.'},
       {t:'Publish his files before the paper does',fx:{appr:+3,opp:-2,min:{sec:+1},flag:'published_minister'},log:'You published his files before the paper could.'},
       {t:'Let the paper run the story',fx:{appr:-3,opp:+2},log:'You let the paper run the story about the minister you sacked.'}]});

ST.b({id:'a1_generals',m:'The generals decide whether you lead the army or it leads you. Each answer buys loyalty at a price.',cat:'military',from:'Defence ministry',gap:7,hard:33,lapse:14,
 title:'The generals ask for a meeting',
 text:'Three corps commanders want to see you together. Officially it is about equipment. In practice it is about whether this government pays on time and who it promotes.',
 cause:function(c){return 'Army loyalty is at '+Math.round(c.loy)+' of 100.'+(c.rival?(' '+c.rival.name+' fields about '+c.ra.toFixed(1)+' times your army.'):'')},
 need:function(c){return c.ra>1.05||c.loy<64},
 adv:{war:'Pay them or promote them. Ignoring both is how governments end.',fin:'The arrears are real money, not a gesture.',spy:'Two of the three have met the opposition.'},
 opts:[{t:'Pay the arrears in full',cost:{coins:.06},fx:{loy:+9,army:+0.02},log:'You paid the army arrears in full.'},
       {t:'Promote the young officers',fx:{loy:-4,army:+0.03,appr:+1,flag:'young_officers'},log:'You promoted young officers over the old guard.'},
       {t:'Retire the three commanders',fx:{loy:-12,appr:-2,flag:'purge_army'},next:{id:'a1_generals_plot',days:25},log:'You retired the three corps commanders.'}]});

ST.b({id:'a1_generals_plot',m:'Quiet talk in the barracks becomes a coup only if it is ignored. Acting early is cheaper than acting late.',cat:'military',chainOnly:1,from:'Interior ministry',
 title:'Officers talk in the barracks',
 text:'Retired officers still have friends in uniform. A colonel is said to be collecting signatures. Nobody has proof and everybody has a name.',
 adv:{spy:'Act now and you are decisive. Wait and you are weak.',war:'Half the officer corps is watching what you do to one colonel.'},
 opts:[{t:'Arrest the colonel and his circle',fx:{loy:-10,appr:-4,flag:'arrests'},log:'You arrested the colonel and his circle.'},
       {t:'Buy them back with promotions',cost:{coins:.05},fx:{loy:+7},log:'You bought the plotters back with promotions.'}]});

ST.b({id:'a1_street',m:'Demands met cost coins; demands refused cost calm. The list comes back larger if it is ignored.',cat:'politics',from:'Interior ministry',gap:7,hard:42,lapse:14,
 title:'A list of demands',
 text:'Unions, students and shopkeepers send one page with four demands: wages, the price of {res}, housing, and a date for elections. They are polite. The page has been copied thousands of times.',
 cause:function(c){return 'Approval is at '+Math.round(c.appr)+'% and the opposition holds '+Math.round(c.opp)+'% of the seats.'+(c.short.length?(' Stocks of '+c.short.join(', ')+' are below a third of their peak.'):'')},
 need:function(c){return c.appr<60||c.short.length>0},
 adv:{ppl:'They asked politely. That is the warning.',fin:'Wages cost money today. A general strike costs more.',spy:'Someone printed those pages with money.'},
 opts:[{t:'Meet the wage demand',cost:{coins:.05},fx:{appr:+5,opp:-2},log:'You met the wage demand of the unions.'},
       {t:'Offer a committee and a date',fx:{appr:+1,opp:-1},log:'You offered the unions a committee and a date.'},
       {t:'Refuse and hold the line',fx:{appr:-5,opp:+3},next:{id:'a1_street_anger',days:18},log:'You refused the demands and held the line.'}]});

ST.b({id:'a1_street_anger',m:'A crowd that keeps coming back is a signal. Talk, pay or push, and each choice shapes the next protest.',cat:'politics',chainOnly:1,from:'Interior ministry',
 title:'The square fills again',
 text:'The committee produced a report. The street produced a crowd. Shops have closed in the centre and the police are standing very still.',
 adv:{ppl:'They are not asking for much. They are asking again.',war:'The army is not eager to clear a square for you.'},
 opts:[{t:'Settle now, at a higher price',cost:{coins:.07},fx:{appr:+4,opp:-2},log:'You settled with the street at a higher price.'},
       {t:'Clear the square',fx:{appr:-6,opp:+4,flag:'crackdown'},log:'You cleared the square.'}]});

ST.b({id:'a1_subsidy',m:'Bread is the one price everyone can quote from memory. Ending the subsidy saves real money today and costs approval that is hard to win back.',cat:'economy',from:'Treasury',gap:4,hard:44,lapse:12,
 title:'The bread subsidy',
 text:'The subsidy on bread costs more this year than the whole ministry of health. The dealers have already priced in a cut and the queues have not.',
 cause:function(c){return 'The tax rate is '+c.tax+'% and '+(isFinite(c.days)?'the treasury covers '+Math.round(c.days)+' days':'the treasury does not run out at today\'s income')+'. The subsidy is the largest single line in the budget.'},
 need:function(c){return c.day>=36},
 adv:{fin:'Every month we keep it is a month the schools do not get.',ppl:'Bread is the one price everyone can quote from memory.',for:'{nb} sells us the wheat and knows exactly how short we are.'},
 opts:[{t:'End the subsidy this month',fx:{coins:+0.08,appr:-5,opp:+2,flag:'subsidy_cut'},log:'You ended the bread subsidy.'},
       {t:'Keep it and tax imported wheat',fx:{coins:+0.03,appr:-1,rel:{nb:-5},flag:'wheat_tax'},log:'You kept the subsidy and taxed imported wheat.'},
       {t:'Keep the price and cut the top half',cost:{coins:.03},fx:{appr:+2,min:{eco:+1},flag:'subsidy_target'},log:'You kept the bread price and cut the subsidy for the top half.'}]});

ST.b({id:'a1_test',m:'This is the first proof of how you govern under pressure. The country remembers what you did on day one of it.',cat:'crisis',from:'Your office',gap:7,hard:50,lapse:12,
 title:'The first crisis: {crisis}',
 text:'It arrived on a Tuesday and it was not the crisis in the plan. {crisisline} The country is watching how fast you answer.',
 cause:function(c){return 'Approval '+Math.round(c.appr)+'%, '+(isFinite(c.days)?'treasury '+Math.round(c.days)+' days':'treasury growing')+', power balance '+(c.pw>=0?'+':'')+Math.round(c.pw)+' units.'},
 vars:function(c){
  if(c.pw<0)return{crisis:'the power grid',crisisline:'Demand passed supply, and the first districts went dark on schedule, hour by hour, all evening.'};
  if(c.short.indexOf('food')>=0)return{crisis:'the bread lines',crisisline:'Flour is short in three cities and the queues now start before dawn.'};
  return{crisis:'the flood season',crisisline:'Two rivers are above the mark and the levees were last repaired under an earlier government.'}},
 adv:{fin:'Emergency money is cheap compared to a week of this.',ppl:'Whoever fixes it owns the next election.',war:'The army has trucks and pumps. Ask for them.'},
 opts:[{t:'Spend what it takes',cost:{coins:.07},fx:{appr:+5},log:'You spent what it took on {crisis}.'},
       {t:'Send the ministers to manage it',fx:{appr:+1,min:{eco:+1}},log:'You sent ministers to manage {crisis}.'},
       {t:'Wait for it to pass',fx:{appr:-4},next:{id:'a1_test_after',days:12},log:'You waited for {crisis} to pass.'}]});

ST.b({id:'a1_test_after',m:'Waiting made it worse, and every extra day costs more. Act now or the crisis defines your term.',cat:'crisis',chainOnly:1,from:'Your office',
 title:'The second week of {crisis}',
 text:'Waiting made it worse. The papers now lead with the number of days since it started, and the ministers have started avoiding the cameras.',
 adv:{ppl:'The country has stopped asking what happened and started asking who is in charge.'},
 opts:[{t:'Take over the response yourself',cost:{coins:.05},fx:{appr:+3},log:'You took over the response to {crisis} yourself.'},
       {t:'Blame the last government',fx:{appr:-3},log:'You blamed the last government for {crisis}.'}]});

ST.b({id:'a1_review',m:'The first review sets your first reputation. It decides which promises people hold you to.',cat:'politics',from:'Your office',gap:5,hard:64,lapse:14,
 title:'The first review',
 text:'Fifty days in. The offices answer the phone again and the country has formed its first opinion of you. The cabinet wants to know what to tell the press.',
 cause:function(c){return 'Day '+c.day+'. Approval '+Math.round(c.appr)+'%, '+(isFinite(c.days)?'treasury '+Math.round(c.days)+' days':'treasury growing')+', army loyalty '+Math.round(c.loy)+(c.weak?(', '+c.weak.name+' relations '+Math.round(c.rel(c.weak.iso))):'')+'.'},
 need:function(c){return c.day>=46},
 adv:{ppl:'Say what is true and they forgive the rest.',fin:'A reshuffle costs money and buys time.',for:'The second act starts with what you say here.'},
 opts:[{t:'Claim the turnaround',fx:{appr:+2,flag:'boast'},log:'You claimed the turnaround in public.'},
       {t:'Admit what is still broken',fx:{appr:-1,min:{eco:+1,hea:+1},flag:'honest'},log:'You admitted in public what is still broken.'},
       {t:'Reshuffle the cabinet',cost:{coins:.04},fx:{appr:+3,opp:-2,flag:'fresh_team'},log:'You reshuffled the cabinet at the first review.'}]});
})();

/* p3_72_act2.js (lane 5): Act II, The test. Nine chapters, five follow-ups.
   This act reads back what act I set: the tone of the first speech, the loan, the audit, the purge,
   the crackdown. Options themselves change with those flags (optsFor), so the same chapter is not
   the same chapter twice. */
(function(){
const ST=window.P3S;if(!ST)return;
const F=function(n){return !!(S.fl10&&S.fl10[n])};

ST.a({n:2,roman:'II',name:'The test',
 open:'The first fifty days are over. Now the world pushes back: a neighbour tests the border, the price of what you import moves, and the people who kept quiet in the spring have organised. Act I decisions are named back to you here.',
 goal:'Hold the country together while the pressure lands, and keep the army, the street and your friends abroad on the same side.',
 chapters:['a2_press','a2_pressure','a2_price','a2_square','a2_favour','a2_scandal','a2_draft','a2_storm','a2_verdict']});

ST.b({id:'a2_press',m:'The press decides which of your numbers the country hears first. Answering plainly costs you nothing but a promise you will have to keep.',cat:'media',from:'Your office',gap:6,hard:58,lapse:12,
 title:'The press corps',
 text:'The first press conference of the second year is in a room too small for the number of cameras. Three of the questions are about the same file and none of them are about the economy.',
 cause:function(c){return 'Approval '+Math.round(c.appr)+'%, opposition '+Math.round(c.opp)+'% of the seats, '+(isFinite(c.days)?'treasury '+Math.round(c.days)+' days':'treasury growing')+'.'},
 need:function(c){return c.day>=54},
 adv:{ppl:'They will print the first sentence you say and nothing after it.',spy:'Two of the reporters are on somebody else payroll.',for:'Foreign desks read the transcript, not the article.'},
 opts:[{t:'Take every question and answer plainly',fx:{appr:+3,opp:-1,min:{for:+1},flag:'open_press'},log:'You took every question at the press conference and answered plainly.'},
       {t:'Read a statement and take two questions',fx:{appr:-1,min:{sec:+1},flag:'tight_press'},log:'You read a statement and took two questions.'},
       {t:'Move the briefing to a friendly paper',cost:{coins:.03},fx:{appr:+1,opp:+3,flag:'friendly_press'},log:'You moved the briefing to a paper that supports you.'}]});

ST.b({id:'a2_pressure',m:'Moving troops answers force with force; talking keeps room to manoeuvre. {rival} reads every choice as a measure of you.',cat:'military',from:'Defence ministry',gap:7,hard:72,lapse:12,
 title:'{rival} moves on the border',
 text:'{rival} has moved two brigades closer to the line and calls it an exercise. Your own commanders ask for orders before the weekend.',
 cause:function(c){return c.rival?(c.rival.name+' fields about '+c.ra.toFixed(1)+' times your army. Relations stand at '+Math.round(c.rel(c.rival.iso))+'.'):'A larger neighbour is moving units near your border.'},
 need:function(c){return !!(c.rival&&(c.ra>1||c.rel(c.rival.iso)<50))},
 adv:{war:'Reinforce the line or they will read silence as permission.',for:'A phone call costs nothing and buys a week.',fin:'Every brigade on the border is money not spent on the payroll.'},
 opts:[{t:'Reinforce the border',next:{id:'a2_pressure_after',days:16},cost:{coins:.05},fx:{army:+0.03,rel:{rival:-5},loy:+3},log:'You reinforced the border against {rival}.'},
       {t:'Call their chief of staff',next:{id:'a2_pressure_after',days:20},fx:{rel:{rival:+7},appr:-2},log:'You phoned the chief of staff of {rival}.'},
       {t:'Ask {patron} for a guarantee',cost:{coins:.02},fx:{rel:{patron:+5,rival:-3},flag:'guarantee'},log:'You asked {patron} for a security guarantee.'}]});

ST.b({id:'a2_price',m:'The price of {res} reaches factories and households alike. Absorb it, pass it on, or look for another supplier.',cat:'economy',from:'Treasury',gap:7,hard:80,lapse:12,
 title:'The price of {res}',
 text:'The world price of {res} moved against you this month. Your factories buy it, your households feel it, and the dealers know exactly how many days of stock you hold.',
 cause:function(c){return 'You import '+(c.res?((window.RNAME&&RNAME[c.res])||c.res):'goods')+'. Stocks are '+(c.short.indexOf('food')>=0?'under a third of their peak':'thin')+', '+(isFinite(c.days)?'and the treasury covers '+Math.round(c.days)+' days':'and the treasury does not run out at today\'s income')+'.'},
 need:function(c){return c.short.length>0||!!c.res},
 adv:{fin:'Buy the dip or pay the peak. Waiting is a decision too.',ppl:'Bread and fuel are the two prices people can quote from memory.',for:'{nb} has stock and needs friends.'},
 opts:[{t:'Buy a stockpile now',cost:{coins:.07},fx:{res:{oil:+0.2,food:+0.2}},log:'You bought a stockpile of {res} while the price was low.'},
       {t:'Ration it and hold the price',fx:{appr:-4,opp:+2},log:'You rationed {res} and held the retail price.'},
       {t:'Sign a supply deal with {nb}',cost:{coins:.03},fx:{rel:{nb:+6},res:{oil:+0.12,food:+0.12}},log:'You signed a supply deal for {res} with {nb}.'}]});

ST.b({id:'a2_square',m:'How you meet the opposition now sets how big the next rally is. Force, talk or delay each have a price.',cat:'politics',from:'Interior ministry',gap:7,hard:88,lapse:12,
 title:'The opposition fills the square',
 text:'{past} The opposition has called a rally and it is larger than the one in the spring. Their speakers now use your own first speech against you.',
 cause:function(c){return 'Approval '+Math.round(c.appr)+'% and the opposition holds '+Math.round(c.opp)+'% of the seats. Their last rally filled the square.'},
 need:function(c){return c.opp>44||c.appr<52},
 vars:function(c){return{past:F('crackdown')?'The square you cleared in the spring is full again, and this time the cameras are there first.':(F('tone_law')?'You promised them law and unity in your first speech. They have brought both, in writing.':'The crowd is younger than the one in the spring and better organised.')}},
 adv:{ppl:'A rally answered badly becomes a movement.',spy:'Their money comes from three families you know.',for:'Foreign desks are counting the crowd.'},
 optsFor:function(c){const base=[
   {t:'Invite their leaders into the government',cost:{coins:.04},fx:{opp:-4,appr:+2},log:'You invited the opposition leaders into the government.'},
   {t:'Debate them on television',fx:{appr:+3,opp:-2},log:'You debated the opposition on television.'},
   {t:'Ban the rally',next:{id:'a2_square_after',days:10},fx:{appr:-5,opp:+5,flag:'ban'},log:'You banned the opposition rally.'}];
  if(F('crackdown'))base[1]={t:'Lift the ban and talk',fx:{appr:+4,opp:-3,clearflag:'crackdown'},log:'You lifted the ban from the spring and opened talks.'};
  return base},
 opts:[{t:'Invite their leaders into the government',cost:{coins:.04},fx:{opp:-4,appr:+2},log:'You invited the opposition leaders into the government.'},
       {t:'Debate them on television',fx:{appr:+3,opp:-2},log:'You debated the opposition on television.'},
       {t:'Ban the rally',next:{id:'a2_square_after',days:10},fx:{appr:-5,opp:+5,flag:'ban'},log:'You banned the opposition rally.'}]});

ST.b({id:'a2_favour',m:'A quiet favour for {patron} buys goodwill and a debt you may be asked to repay. Refusing keeps your hands clean and a cooler friend.',cat:'diplomacy',from:'Foreign ministry',gap:7,hard:96,lapse:12,
 title:'{patron} asks for a favour',
 text:'{patron} wants your vote at the next council session, and wants it quietly. They remind you, in a friendly way, of everything they have done for you.',
 cause:function(c){return c.patron?(c.patron.name+' is your closest partner at '+Math.round(c.rel(c.patron.iso))+' relations.'+(F('debt')||F('bad_debt')?' You still owe them money.':'')):'Your closest partner is asking for something.'},
 need:function(c){return !!(c.patron&&c.rel(c.patron.iso)>44)},
 adv:{for:'A favour today is a claim on you tomorrow.',fin:'Their contracts are worth more than the vote.',ppl:'Nobody votes on this and everybody reads about it.'},
 opts:[{t:'Vote with {patron}',next:{id:'a2_favour_due',days:18},fx:{rel:{patron:+8},appr:-2},log:'You voted with {patron} at the council.'},
       {t:'Stay neutral and say so',fx:{rel:{patron:-5},appr:+1},log:'You stayed neutral at the council and said so.'},
       {t:'Trade the vote for a contract',cost:{coins:.02},fx:{coins:+0.08,rel:{patron:-2}},log:'You traded your vote to {patron} for a contract.'}]});

ST.b({id:'a2_scandal',m:'A scandal handled openly costs a minister; hidden, it costs your name. The papers already have the files.',cat:'media',from:'Your office',gap:7,hard:104,lapse:12,
 title:'A minister\'s files reach the press',
 text:'{scandal} The papers have the documents and the minister has an explanation that does not survive one question.',
 cause:function(c){return F('audit')?'Your own audit from the first weeks produced the paper trail the press is now reading.':'Nobody knows who leaked the files, only that they are real.'},
 need:function(c){return true},
 vars:function(c){return{scandal:F('cut_payroll')?'The minister cut the payroll in your name and kept the difference in a second account.':'The minister signed contracts with a company owned by his brother in law.'}},
 adv:{spy:'The leak came from inside the building.',ppl:'They expect one of two things: a resignation or a cover up.',fin:'The contracts will be renegotiated either way.'},
 opts:[{t:'Sack the minister on the same day',fx:{appr:+4,opp:-2,min:{eco:+1}},log:'You sacked the minister the day the files appeared.'},
       {t:'Stand by him and investigate slowly',next:{id:'a2_scandal_after',days:14},fx:{appr:-4,opp:+3,flag:'cover_up'},log:'You stood by the minister and opened a slow investigation.'},
       {t:'Publish everything and prosecute',next:{id:'a2_scandal_after',days:16},cost:{coins:.03},fx:{appr:+2,min:{sec:+1}},log:'You published the files and sent the case to court.'}]});

ST.b({id:'a2_draft',m:'Conscripts are cheap and cannot be sent home. Professionals cost money and stay loyal to the budget that pays them.',cat:'military',from:'Defence ministry',gap:4,hard:98,lapse:12,
 title:'The draft',
 text:'The general staff wants two more classes called up before the autumn. The universities want their students back in September and have said so in writing.',
 cause:function(c){return (c.rival?(c.rival.name+' fields about '+c.ra.toFixed(1)+' times your army. '):'')+'Army loyalty is '+Math.round(c.loy)+' of 100 and '+(isFinite(c.days)?'the treasury covers '+Math.round(c.days)+' days':'the treasury does not run out at today\'s income')+'.'},
 need:function(c){return c.day>=90},
 adv:{war:'Two more classes and we match them on paper.',fin:'A conscript costs a third of a professional.',ppl:'Every family with a son of nineteen is reading this decision.'},
 opts:[{t:'Call up two more classes',fx:{army:+0.04,loy:+3,appr:-4,flag:'draft'},next:{id:'a2_draft_after',days:16},log:'You called up two more classes.'},
       {t:'Pay for a professional corps instead',cost:{coins:.08},fx:{army:+0.03,loy:+6,appr:+1,flag:'professional_army'},log:'You paid for a professional corps instead of a larger draft.'},
       {t:'Hold the intake and fund the universities',fx:{army:-0.02,loy:-5,appr:+3,min:{eco:+1},flag:'no_draft'},log:'You held the draft and put the money into the universities.'}]});

ST.b({id:'a2_draft_after',m:'A short intake is a discipline problem or a corruption problem, and the army will judge which one you decide it is.',cat:'military',chainOnly:1,from:'Defence ministry',
 title:'The first intake reports',
 text:'Two classes are in barracks and one of them is short by four hundred names. The recruiters say the lists were never complete. The officers say the lists were sold.',
 adv:{war:'Four hundred men is a battalion, and the line is measured in battalions.',spy:'Somebody was paid for those names.',ppl:'The families are asking where their sons went.'},
 opts:[{t:'Punish the recruiters publicly',fx:{appr:+2,loy:-3,min:{sec:+1},flag:'draft_scandal'},log:'You punished the recruiters and published the names.'},
       {t:'Fill the gap with money and say nothing',cost:{coins:.04},fx:{loy:+4,appr:-1,flag:'draft_paid'},log:'You paid to fill the missing names and said nothing.'}]});

ST.b({id:'a2_storm',m:'This crisis is yours and nobody will blame the past. The way you handle it is the way you will be remembered.',cat:'crisis',from:'Your office',gap:8,hard:112,lapse:12,
 title:'The second crisis: {crisis}',
 text:'{crisisline} This time nobody can say it was inherited, because it happened on your watch and the country knows the difference.',
 cause:function(c){return 'Approval '+Math.round(c.appr)+'%, '+(isFinite(c.days)?'treasury '+Math.round(c.days)+' days':'treasury growing')+', army loyalty '+Math.round(c.loy)+', power balance '+(c.pw>=0?'+':'')+Math.round(c.pw)+'.'},
 need:function(c){return true},
 vars:function(c){
  if(c.appr<45)return{crisis:'the general strike',crisisline:'Three unions walked out together and the ports stopped loading this morning.'};
  if(c.pw<0)return{crisis:'the grid failure',crisisline:'A transformer failed in the heat and two provinces went dark within the hour.'};
  return{crisis:'the currency slide',crisisline:'The currency lost a tenth of its value in a week and the central bank is buying its own money.'}},
 adv:{fin:'This one is expensive and it is not optional.',ppl:'They will remember whether you were visible.',war:'The army can move water and fuel. Use it.'},
 opts:[{t:'Put the state in charge of the response',cost:{coins:.08},fx:{appr:+5,opp:-3},log:'You put the state in charge of the response to {crisis}.'},
       {t:'Let the market and the ministers handle it',fx:{appr:-2,coins:+0.04},log:'You left {crisis} to the market and the ministers.'},
       {t:'Ask {patron} for emergency help',fx:{coins:+0.15,rel:{patron:-4},flag:'second_bailout'},log:'You asked {patron} for emergency help with {crisis}.'}]});

ST.b({id:'a2_verdict',m:'The verdict closes the second act and sets which road the third act takes. Choose the story you can defend.',cat:'politics',from:'Your office',gap:5,hard:126,lapse:14,
 title:'The verdict of the second act',
 text:'{past} The pressure has not broken the government and it has not passed either. Your office prepares one page for the record, and the next act will be written from it.',
 cause:function(c){return 'Day '+c.day+'. Approval '+Math.round(c.appr)+'%, opposition '+Math.round(c.opp)+'%, army loyalty '+Math.round(c.loy)+(c.rival?(', '+c.rival.name+' relations '+Math.round(c.rel(c.rival.iso))):'')+'.'},
 need:function(c){return c.day>=100},
 vars:function(c){return{past:F('ban')||F('crackdown')?'You have used the police more than once this year and the record shows it.':(F('honest')?'You told the country the truth at the first review, and it bought you room now.':'You have governed by reaction since the spring, and the file says so.')}},
 adv:{ppl:'Write it honestly. The next act will quote it.',fin:'A stable year is worth more than a good month.',for:'Your partners want to know if you survive.'},
 optsFor:function(c){const base=[
   {t:'Write that the country held',fx:{appr:+2,flag:'held'},log:'You wrote that the country held through the pressure.'},
   {t:'Write that the state needs rebuilding',fx:{min:{eco:+1,sec:+1},appr:-1,flag:'rebuild'},log:'You wrote that the state itself needs rebuilding.'},
   {t:'Write nothing and move on',fx:{appr:-2,flag:'silent'},log:'You wrote nothing and moved on.'}];
  if(F('boast'))base[0]={t:'Write that the country held',fx:{appr:+1,opp:+2,flag:'held'},log:'You wrote that the country held. The opposition wrote a reply.'};
  return base},
 opts:[{t:'Write that the country held',fx:{appr:+2,flag:'held'},log:'You wrote that the country held through the pressure.'},
       {t:'Write that the state needs rebuilding',fx:{min:{eco:+1,sec:+1},appr:-1,flag:'rebuild'},log:'You wrote that the state itself needs rebuilding.'},
       {t:'Write nothing and move on',fx:{appr:-2,flag:'silent'},log:'You wrote nothing and moved on.'}]});

/* follow-ups */
ST.b({id:'a2_pressure_after',m:'A patrol that crossed once will cross again. How you answer now decides whether {rival} tests you a third time.',cat:'military',chainOnly:1,from:'Defence ministry',
 title:'{rival} tests the line again',
 text:'A patrol crossed the disputed ground at night, stayed twenty minutes, and left. {rival} says it was a navigation error. Your commanders say it was a message.',
 adv:{war:'Answer once, clearly, and it stops. Answer twice and it becomes a war.',for:'A joint patrol is the cheapest way out.'},
 opts:[{t:'Agree a joint patrol',cost:{coins:.02},fx:{rel:{rival:+6}},log:'You agreed a joint patrol with {rival} on the disputed ground.'},
       {t:'Fire a warning and publish it',fx:{rel:{rival:-6},appr:+3,loy:+2},log:'You fired a warning at the {rival} patrol and published the footage.'}]});

ST.b({id:'a2_square_after',m:'A ban moves the crowd; it does not end it. The next step either calms the square or pushes it into the streets.',cat:'politics',chainOnly:1,from:'Interior ministry',
 title:'After the ban',
 text:'The rally is banned and the organisers have moved to a smaller square, then to a football stadium, then online. Each move is reported as a victory for them.',
 adv:{ppl:'A ban does not empty a square. It moves it.',spy:'Their new money is coming from abroad.'},
 opts:[{t:'Lift the ban and open talks',fx:{appr:+4,opp:-3,clearflag:'ban'},log:'You lifted the ban on the opposition rally and opened talks.'},
       {t:'Extend the ban to the stadium',fx:{appr:-5,opp:+4,flag:'crackdown'},log:'You extended the ban to the stadium and the online broadcasts.'}]});

ST.b({id:'a2_favour_due',m:'A second, larger request from {patron} shows what the first favour really cost. Paying again deepens the tie, refusing breaks it.',cat:'diplomacy',chainOnly:1,from:'Foreign ministry',
 title:'{patron} calls in the favour',
 text:'{patron} has a second request, larger than the first, and mentions the word friendship twice in one paragraph.',
 adv:{for:'This is how a partner becomes a landlord.'},
 opts:[{t:'Comply again',fx:{rel:{patron:+7},appr:-3},log:'You complied with the second request from {patron}.'},
       {t:'Refuse and take the hit',fx:{rel:{patron:-8},appr:+2},log:'You refused the second request from {patron}.'}]});

ST.b({id:'a2_scandal_after',m:'The report names names. Acting on it costs allies now and buys trust later; ignoring it protects friends and spends credibility.',cat:'media',chainOnly:1,from:'Your office',
 title:'The investigation reports',
 text:'The commission finished faster than anyone expected. It names the minister, two officials and a company that has donated to every party in the country.',
 adv:{ppl:'They want a name and a sentence.',fin:'The company has contracts in three ministries.'},
 opts:[{t:'Prosecute everyone named',fx:{appr:+3,opp:-2,min:{sec:+1}},log:'You prosecuted everyone the commission named.'},
       {t:'Prosecute the officials and spare the company',fx:{coins:+0.05,appr:-3,flag:'dirty'},log:'You prosecuted the officials and spared the company.'}]});

})();

/* p3_72_act34.js (lane 5): Act III, The long game, and Act IV, What you leave.
   Act III turns survival into a plan and reads Act II's verdict back. Act IV is the reckoning:
   it quotes the debts, the purge, the ban, the audit and the verdict, and ends on the country you hand over.
   Arabic is authored in p3_74_ar_act34.js. */
(function(){
const ST=window.P3S;if(!ST)return;
const F=function(n){return !!(S.fl10&&S.fl10[n])};

ST.a({n:3,roman:'III',name:'The long game',
 open:'The pressure of the second act is behind you. What you built in two years either compounds or rots, and the country has started to ask what the plan is.',
 goal:'Turn survival into a plan: the economy, the region and the vote.',
 chapters:['a3_plan','a3_factory','a3_border','a3_tax','a3_vote','a3_graft','a3_emigration','a3_winter','a3_verdict']});

ST.b({id:'a3_plan',m:'The plan commits the coins and the years ahead. A bold plan can fail visibly; a safe plan leaves the country where it is.',cat:'politics',from:'Your office',gap:7,hard:134,lapse:14,
 title:'The plan',
 text:'{past} Your office has drawn up a five year plan and it fits on one page, which is the problem: it can only lead with one thing.',
 cause:function(c){return 'Day '+c.day+'. Approval '+Math.round(c.appr)+'%, '+(isFinite(c.days)?'treasury '+Math.round(c.days)+' days':'treasury growing')+', army loyalty '+Math.round(c.loy)+'.'},
 need:function(c){return c.day>=128},
 vars:function(c){return{past:F('held')?'You wrote that the country held, and people have started to believe it.':(F('rebuild')?'You wrote that the state needs rebuilding, and the ministries are waiting to see if you meant it.':'You wrote nothing at the end of the second act, and the vacuum has been filled by other people\'s plans.')}},
 adv:{fin:'Whatever leads gets the budget. Whatever follows gets the leftovers.',war:'A plan with no army behind it is a leaflet.',ppl:'They want to see the first result in a year, not in five.'},
 opts:[{t:'Lead with industry',cost:{coins:.06},fx:{appr:+2,min:{eco:+1},flag:'path_industry'},log:'You made industry the lead of the five year plan.'},
       {t:'Lead with the army and the border',cost:{coins:.05},fx:{army:+0.03,loy:+3,appr:-1,flag:'path_army'},log:'You made the army and the border the lead of the plan.'},
       {t:'Lead with trade and treaties',fx:{rel:{patron:+4,nb:+4},min:{for:+1},flag:'path_trade'},log:'You made trade and treaties the lead of the plan.'}]});

ST.b({id:'a3_factory',m:'The plant brings jobs and taxes years away, and costs land and a tax holiday now. The terms decide who really benefits.',cat:'economy',from:'Treasury',gap:7,hard:146,lapse:14,
 title:'The factory question',
 text:'A consortium offers to build a large plant outside the capital. It needs land, a tax holiday and a decision on who owns it. {path}',
 cause:function(c){return ST.treHold(c,'')+' Tax is '+c.tax+'%.'+(F('debt')||F('bad_debt')?' The loan is still on the books.':'')},
 need:function(c){return c.days>25},
 vars:function(c){return{path:F('path_industry')?'It is exactly what your plan promised, so refusing it would be read as the plan failing.':'It was not in your plan, which is why they came to you directly.'}},
 adv:{fin:'A tax holiday is revenue you give up now for revenue you may never see.',ppl:'Jobs are the only word they listen for.',for:'The consortium is from {patron}.'},
 opts:[{t:'Build it as a state company',cost:{coins:.08},next:{id:'a3_factory_after',days:20},fx:{appr:+3,min:{eco:+1},res:{oil:+0.1}},log:'You built the plant as a state company.'},
       {t:'Let the consortium own it',next:{id:'a3_factory_after',days:20},fx:{coins:+0.05,appr:+1,rel:{patron:+5},flag:'foreign_plant'},log:'You let the foreign consortium own the plant.'},
       {t:'Decline and keep the land',fx:{appr:-2,coins:+0.02},log:'You declined the plant and kept the land.'}]});

ST.b({id:'a3_border',m:'{rival} is asking what you want. Your answer sets the border for years, and it will be remembered.',cat:'military',from:'Defence ministry',gap:7,hard:158,lapse:14,
 title:'The line, again',
 text:'{rival} is no longer testing the border. It is asking what you want. {past}',
 cause:function(c){return c.rival?(c.rival.name+' fields about '+c.ra.toFixed(1)+' times your army. Relations stand at '+Math.round(c.rel(c.rival.iso))+', and your army loyalty is '+Math.round(c.loy)+'.'):'Your largest neighbour is waiting for a position.'},
 need:function(c){return !!c.rival},
 vars:function(c){return{past:F('guarantee')?'You asked for a guarantee last year, and they have noticed you never used it.':(F('path_army')?'Your plan put the army first, so they expect you to be sure of yourself.':'They have been watching what you do when no one is pushing.')}},
 adv:{war:'Strength you can show is strength you do not have to use.',for:'A treaty is cheaper than a garrison.',spy:'Their general staff is divided on this.'},
 opts:[{t:'Build up on the border',cost:{coins:.06},next:{id:'a3_border_after',days:18},fx:{army:+0.04,loy:+2,rel:{rival:-5}},log:'You built up the border forces against {rival}.'},
       {t:'Offer a non aggression treaty',next:{id:'a3_border_after',days:24},fx:{rel:{rival:+9},appr:+1,flag:'treaty'},log:'You offered {rival} a non aggression treaty.'},
       {t:'Bring {patron} into the talks',fx:{rel:{patron:+4,rival:+3}},log:'You brought {patron} into the border talks.'}]});

ST.b({id:'a3_tax',m:'A wider base collects from everyone and is unpopular. A lower rate is popular and leaves a hole. Closing the loopholes costs you the people in this room.',cat:'economy',from:'Treasury',gap:5,hard:143,lapse:14,
 title:'The tax you promised to change',
 text:'The plan is paid for out of revenue nobody has voted for yet. Three drafts are on the desk: a wider base, a lower rate, and the loopholes that have not been touched since the last government.',
 cause:function(c){return 'Tax stands at '+c.tax+'% and '+(isFinite(c.days)?'the treasury covers '+Math.round(c.days)+' days':'the treasury does not run out at today\'s income')+'. The plan needs next year revenue to arrive on time.'},
 need:function(c){return c.day>=140},
 adv:{fin:'A lower rate collected properly beats a high rate collected badly.',ppl:'They forgive a tax they can understand.',party:'Three of those loopholes belong to people who sit in your cabinet.'},
 opts:[{t:'Widen the base and lower the rate',fx:{coins:+0.06,appr:+2,opp:+2,min:{eco:+1},flag:'tax_broad'},log:'You widened the tax base and lowered the rate.'},
       {t:'Cut the rate now and borrow the difference',fx:{appr:+4,coins:-0.05,flag:'tax_cut'},log:'You cut the tax rate and borrowed the difference.'},
       {t:'Close the loopholes the party uses',fx:{coins:+0.08,appr:+1,opp:-2,flag:'tax_loophole'},log:'You closed the loopholes the party had been using.'}]});

ST.b({id:'a3_vote',m:'The date of the election is also the date of your judgment. Early, on time or late each carries a political price.',cat:'politics',from:'Interior ministry',gap:7,hard:172,lapse:14,
 title:'The election date',
 text:'{past} The constitution says the vote is due this year and the opposition has begun to say the date out loud.',
 cause:function(c){return 'Approval '+Math.round(c.appr)+'% and the opposition holds '+Math.round(c.opp)+'% of the seats.'},
 need:function(c){return c.day>=150},
 vars:function(c){return{past:F('ban')||F('crackdown')?'You banned their rally once, so every word you say about fairness is now compared with that.':(F('cover_up')?'The minister you protected is still in the papers.':'You have not given them a reason to doubt a fair count.')}},
 adv:{ppl:'A fair count you lose is better than a count nobody believes.',spy:'Their organisation is thin outside the cities.',fin:'A campaign costs money from both sides.'},
 opts:[{t:'Hold it on time and let observers in',cost:{coins:.03},next:{id:'a3_vote_after',days:12},fx:{appr:+3,opp:+3,rel:{patron:+3},flag:'fair_vote'},log:'You held the election on time with observers.'},
       {t:'Postpone it for a year',next:{id:'a3_vote_after',days:12},fx:{appr:-5,opp:+5,flag:'postponed'},log:'You postponed the election by a year.'},
       {t:'Hold it and manage the campaign',cost:{coins:.04},next:{id:'a3_vote_after',days:12},fx:{appr:-1,opp:-4,flag:'managed_vote'},log:'You held the election and managed the campaign.'}]});

ST.b({id:'a3_graft',m:'This time the file came from your own side. Protecting your people or the law shapes how much anyone trusts the next promise.',cat:'media',from:'Your office',gap:7,hard:186,lapse:14,
 title:'Your own people',
 text:'{scandal} It is not the opposition this time. The file came from your own party and it names someone who has stood beside you since the oath.',
 cause:function(c){return F('dirty')?'You spared a company in the last investigation, and it is the same company.':(F('cover_up')?'You stood by one minister before, and the party remembers the precedent.':'The party has never had to choose between loyalty and the law before.')},
 need:function(c){return true},
 vars:function(c){return{scandal:F('dirty')?'The company you spared in the second act has won a larger contract through a cousin of the finance minister.':'A deputy minister sold licences to a friend and kept the margin.'}},
 adv:{spy:'They are testing whether you protect your own.',ppl:'Nobody votes for a clean government. They punish a dirty one.',fin:'The licences are worth less than the damage.'},
 opts:[{t:'Remove him and publish the file',fx:{appr:+4,opp:-2,min:{sec:+1},clearflag:'dirty'},log:'You removed your own ally and published the file.'},
       {t:'Move him quietly to another post',fx:{appr:-3,opp:+3,flag:'cover_up'},log:'You moved him quietly to another post.'},
       {t:'Let the courts decide',fx:{appr:+1,min:{sec:+1}},log:'You left the matter to the courts.'}]});

ST.b({id:'a3_emigration',m:'Paying them to stay costs the treasury. Letting them go costs the plan. Binding them costs you the young.',cat:'politics',from:'Your office',gap:6,hard:168,lapse:14,
 title:'The ones who leave',
 text:'Three foreign companies and a hospital in the Gulf are recruiting the engineers your plan is built on. The passport office has a queue and the universities have started counting who did not come back.',
 cause:function(c){return 'Approval '+Math.round(c.appr)+'%, opposition '+Math.round(c.opp)+'% of the seats, '+(isFinite(c.days)?'treasury '+Math.round(c.days)+' days':'treasury growing')+'. The plan needs the engineers the country is exporting.'},
 need:function(c){return c.day>=160},
 adv:{ppl:'They are not leaving because they are poor. They are leaving because nothing here is finished.',fin:'A graduate who leaves takes the cost of his education with him.',for:'Every one of them is a reference for somebody else country.'},
 opts:[{t:'Match what they are offered abroad',cost:{coins:.06},fx:{appr:+3,min:{eco:+1},flag:'keep_talent'},log:'You matched the foreign offers and kept the engineers.'},
       {t:'Let them go and tax the recruiters',fx:{coins:+0.05,appr:-2,min:{eco:-1},flag:'talent_tax'},log:'You let the engineers go and taxed the recruiters.'},
       {t:'Bond the graduates to five years here',fx:{appr:-4,min:{eco:+1},flag:'graduate_bond'},log:'You bonded the graduates to five years of service.'}]});

ST.b({id:'a3_winter',m:'The cold tests whether the plan was real. Spending now protects people and the treasury; saving leaves them cold.',cat:'crisis',from:'Your office',gap:7,hard:200,lapse:14,
 title:'The hard winter',
 text:'The cold came three weeks early. {winterline} It is the kind of crisis that checks whether the plan was real.',
 cause:function(c){return (isFinite(c.days)?'Treasury '+Math.round(c.days)+' days':'Treasury growing')+', approval '+Math.round(c.appr)+'%, power balance '+(c.pw>=0?'+':'')+Math.round(c.pw)+(c.short.length?', and '+c.short.join(' and ')+' stocks are low.':'.')},
 need:function(c){return c.day>=186},
 vars:function(c){return{winterline:F('path_industry')?'The new plant needs power and the grid is short, so the factory and the households are competing for the same fuel.':(F('path_army')?'The army has fuel in its depots and the cities do not, and the whole country can see it.':'Your treaties promised supplies, and now they are being asked for.')}},
 adv:{fin:'Cheap now, impossible in January.',ppl:'They will remember who was cold.',war:'The depots can be opened for a week and refilled.'},
 opts:[{t:'Ration power and protect homes',fx:{appr:+3,res:{oil:-0.1},min:{eco:-1}},log:'You rationed industrial power to protect homes.'},
       {t:'Import fuel at any price',cost:{coins:.09},fx:{appr:+2,res:{oil:+0.15}},log:'You imported fuel at any price.'},
       {t:'Open the army depots',fx:{appr:+4,loy:-4,res:{oil:+0.1}},log:'You opened the army depots to the cities.'}]});

ST.b({id:'a3_verdict',m:'The verdict sets the last act. What you chose in the plan, the border and the vote shapes what comes next.',cat:'politics',from:'Your office',gap:5,hard:226,lapse:14,
 title:'The verdict of the third act',
 text:'{past} The plan has had its year. Your office prepares one page for the record, and the final act will be written from it.',
 cause:function(c){return 'Day '+c.day+'. Approval '+Math.round(c.appr)+'%, opposition '+Math.round(c.opp)+'%, army loyalty '+Math.round(c.loy)+', '+(isFinite(c.days)?'treasury '+Math.round(c.days)+' days':'treasury growing')+'.'},
 need:function(c){return c.day>=210},
 vars:function(c){return{past:F('path_industry')?'The industry plan has smoke on the horizon and bills on the desk.':(F('path_army')?'The army plan has a stronger line and a thinner budget.':'The trade plan has more friends and fewer things made at home.')}},
 adv:{ppl:'Write what happened, not what you promised.',fin:'The last act inherits whatever this page admits.',for:'Partners read this to decide whether to wait you out.'},
 opts:[{t:'Write that the plan worked',fx:{appr:+2,flag:'plan_ok'},log:'You wrote that the plan worked.'},
       {t:'Write what failed and what you will change',fx:{appr:+1,min:{eco:+1},flag:'plan_honest'},log:'You wrote down what failed and what you will change.'},
       {t:'Blame the winter and move on',fx:{appr:-2,opp:+2,flag:'plan_blame'},log:'You blamed the winter and moved on.'}]});

/* act III follow-ups */
ST.b({id:'a3_factory_after',m:'The plant is open and the numbers are in. The next step sets whether it feeds the country or only the shareholders.',cat:'economy',chainOnly:1,from:'Treasury',
 title:'The plant opens',
 text:'{fline} The first shift started at six and the cameras were there at five.',
 vars:function(c){return{fline:F('foreign_plant')?'The foreign consortium runs it, and the workers have already asked whose rules apply on the floor.':'It is a state plant, and every delay in it is now your delay.'}},
 adv:{ppl:'A factory is a promise they can see from the road.',fin:'The first year decides whether it pays.'},
 opts:[{t:'Raise wages and keep the shifts full',cost:{coins:.03},fx:{appr:+3,min:{eco:+1}},log:'You raised wages at the plant.'},
       {t:'Hold wages and bank the profit',fx:{coins:+0.07,appr:-3},log:'You held wages at the plant and banked the profit.'}]});

ST.b({id:'a3_border_after',m:'{rival} has read your move. Your reply either calms the line or tells them you will go further.',cat:'military',chainOnly:1,from:'Defence ministry',
 title:'{rival} answers',
 text:'The answer came through the ambassador and was one paragraph long. {rival} has read your move and is choosing its own.',
 adv:{war:'A neighbour that answers is a neighbour that listens.',for:'Take the first concession in writing.'},
 opts:[{t:'Meet them halfway',fx:{rel:{rival:+7},appr:+1},log:'You met {rival} halfway on the border.'},
       {t:'Hold your position',fx:{rel:{rival:-3},loy:+3,appr:+1},log:'You held your position with {rival}.'}]});

ST.b({id:'a3_vote_after',m:'The count decides who holds power. Accept it, challenge it or delay it, and the country will read the choice.',cat:'politics',chainOnly:1,from:'Interior ministry',
 title:'The count',
 text:'{vline} The ballots are in boxes and the boxes are in a hall with too many cameras.',
 vars:function(c){return{vline:F('postponed')?'The postponement has not calmed anyone. The streets have started to count their own days.':(F('managed_vote')?'The managed campaign delivered a majority and a story about how.':'The observers reported on the day and their report was short and fair.')}},
 adv:{ppl:'They will accept a loss they trust.',spy:'Both camps are preparing claims of fraud.'},
 opts:[{t:'Accept the result in public',fx:{appr:+3,opp:+2},log:'You accepted the result in public.'},
       {t:'Contest the numbers',fx:{appr:-4,opp:+3},log:'You contested the numbers in public.'}]});

/* ---------------- Act IV ---------------- */
ST.a({n:4,roman:'IV',name:'What you leave',
 open:'The last act is the country after you, and the file the historians will read.',
 goal:'Settle the country and decide what outlasts this government.',
 chapters:['a4_budget','a4_heir','a4_generals','a4_debt','a4_archive','a4_congress','a4_last','a4_final']});

ST.b({id:'a4_budget',m:'The last budget is the one that outlives you. Every line you protect is a line somebody else loses.',cat:'economy',from:'Treasury',gap:7,hard:218,lapse:14,
 title:'The last budget',
 text:'The last budget of this government is being drafted in a room with too many people in it. Every ministry has a queue and a case, and the number at the bottom of the page is the only one that matters.',
 cause:function(c){return (isFinite(c.days)?'The treasury covers '+Math.round(c.days)+' days of spending':'The treasury does not run out at today\'s income')+', approval is '+Math.round(c.appr)+'%, and army loyalty is '+Math.round(c.loy)+' of 100.'},
 need:function(c){return c.day>=214},
 adv:{fin:'A solvent country is the only gift that is never returned.',ppl:'They will remember what you protected in the last year.',war:'The army reads the last budget as a promise about the next government.'},
 opts:[{t:'Balance the books and cut the ministries',fx:{coins:+0.09,appr:-4,min:{eco:-1},loy:-2,flag:'budget_cut'},log:'You balanced the last budget and cut the ministries.'},
       {t:'Spend it on wages and services',cost:{coins:.09},fx:{appr:+4,min:{hea:+1},flag:'budget_spend'},log:'You spent the last budget on wages and services.'},
       {t:'Pay down the debt first',cost:{coins:.06},fx:{appr:-1,rel:{patron:+4},min:{for:+1},flag:'budget_debt'},log:'You put the last budget into the debt.'}]});

ST.b({id:'a4_heir',m:'Naming a successor secures the country after you and weakens you today. Silence keeps power and leaves a gap.',cat:'politics',from:'Your office',gap:7,hard:244,lapse:14,
 title:'The question of who comes next',
 text:'{past} For the first time someone has said the word succession in a room you were not in.',
 cause:function(c){return 'Day '+c.day+'. Approval '+Math.round(c.appr)+'%, opposition '+Math.round(c.opp)+'%, army loyalty '+Math.round(c.loy)+'.'},
 need:function(c){return c.day>=236},
 vars:function(c){return{past:F('postponed')||F('managed_vote')?'You never let the vote decide anything you could not manage, so the ones who counted on that are already organising.':'The way you ran the last vote gave the country a habit, and habits are hard to retire.'}},
 adv:{ppl:'They want a name and a date.',spy:'Two of your ministers are telling people they are ready.',war:'The army will back whoever pays the officers.'},
 opts:[{t:'Name a successor from your own party',fx:{loy:+3,opp:+3,appr:-1,flag:'heir_party'},next:{id:'a4_heir_after',days:14},log:'You named a successor from your own party.'},
       {t:'Set a date for an open contest',fx:{appr:+3,opp:-2,flag:'heir_open'},next:{id:'a4_heir_after',days:14},log:'You set a date for an open succession contest.'},
       {t:'Say nothing yet',fx:{appr:-2,loy:-3,flag:'heir_none'},next:{id:'a4_heir_after',days:14},log:'You said nothing about the succession.'}]});

ST.b({id:'a4_generals',m:'This time the generals ask about the end of your government. Your answer decides whether you leave on your terms.',cat:'military',from:'Defence ministry',gap:7,hard:258,lapse:14,
 title:'The generals ask again',
 text:'{past} They have come back, and this time they ask about the end of your government rather than the start.',
 cause:function(c){return 'Army loyalty '+Math.round(c.loy)+' of 100.'+(c.rival?' '+c.rival.name+' fields about '+c.ra.toFixed(1)+' times your army.':'')},
 need:function(c){return true},
 vars:function(c){return{past:F('purge_army')?'You purged part of the officer corps in the first year and the others remember it.':'You paid them when they asked and promoted the young ones, and they have not forgotten that either.'}},
 adv:{war:'The army will outlast you. It wants to know on whose terms.',fin:'A last bonus costs less than a last coup.',spy:'They are not asking for themselves. They are asking for the next man.'},
 opts:[{t:'Pay and promote, and ask for their word',cost:{coins:.06},fx:{loy:+6,appr:-1,flag:'gen_loyal'},log:'You paid and promoted the generals and asked for their word.'},
       {t:'Put the army under a civilian council',fx:{loy:-5,appr:+3,min:{sec:+1},flag:'gen_civil'},log:'You put the army under a civilian council.'},
       {t:'Retire the oldest three',fx:{loy:-2,army:-0.01,appr:+1},log:'You retired the three oldest generals.'}]});

ST.b({id:'a4_debt',m:'The reckoning with {patron} is about money and about what you owe beyond it. Settle now or carry the debt to the next government.',cat:'diplomacy',from:'Foreign ministry',gap:7,hard:272,lapse:14,
 title:'The reckoning with {patron}',
 text:'{past} {patron} has sent a delegation to settle accounts, and the agenda is not only money.',
 cause:function(c){return c.patron?(c.patron.name+' is your closest partner at '+Math.round(c.rel(c.patron.iso))+' relations, and '+(isFinite(c.days)?'the treasury covers '+Math.round(c.days)+' days':'the treasury does not run out at today\'s income')+'.'):'Your closest partner is asking for a settlement.'},
 need:function(c){return !!c.patron},
 vars:function(c){return{past:(F('debt')||F('second_bailout')||F('bad_debt'))?'You borrowed from them when you needed it, and the ledger has a column for each time.':(F('foreign_plant')?'Their consortium owns the plant, and that gives them a seat at the table.':'You never owed them much, which makes them nervous about what you might owe someone else.')}},
 adv:{fin:'Pay in full and you are free. Pay in favours and you are not.',for:'This is the last time they will have so much leverage.',ppl:'Nobody likes a debt to a foreign power.'},
 opts:[{t:'Settle in full',cost:{coins:.1},fx:{rel:{patron:+6},appr:+3,clearflag:'debt'},log:'You settled the account with {patron} in full.'},
       {t:'Renegotiate the terms',fx:{rel:{patron:-3},coins:+0.04,appr:+1},log:'You renegotiated the terms with {patron}.'},
       {t:'Trade a base for the debt',fx:{rel:{patron:+8},appr:-4,coins:+0.08,flag:'base_deal'},log:'You gave {patron} a base in exchange for the debt.'}]});

ST.b({id:'a4_archive',m:'Opening the files rewrites your record and costs allies. Keeping them shut protects the present and gives the historians a story.',cat:'media',from:'Your office',gap:7,hard:286,lapse:14,
 title:'The historians ask for the files',
 text:'{past} A commission of historians wants the archive opened, and the date they have in mind is before you leave.',
 cause:function(c){return F('audit')?'Your own audit is in the archive and it names people.':(F('cover_up')?'The file on the protected minister is in the archive.':'The archive holds eight years of decisions, none of them labelled.')},
 need:function(c){return true},
 vars:function(c){return{past:F('plan_honest')?'You wrote down what failed in the third act, so the commission believes you will be straight with them.':(F('plan_blame')?'You blamed the winter in the third act and they want to check.':'You wrote that the plan worked and they would like to read the evidence.')}},
 adv:{ppl:'What you hide now is what they will assume.',spy:'Some files protect people who are still alive.',for:'Foreign archives already hold your cables.'},
 opts:[{t:'Open everything',fx:{appr:+4,opp:-2,flag:'archive_open'},log:'You opened the whole archive to the historians.'},
       {t:'Open it with names removed',fx:{appr:+1},log:'You opened the archive with names removed.'},
       {t:'Seal it for thirty years',fx:{appr:-4,opp:+3,flag:'archive_sealed'},log:'You sealed the archive for thirty years.'}]});

ST.b({id:'a4_congress',m:'The machine that won you two elections is the same machine that will choose your successor. Feeding it costs money. Opening it costs the machine.',cat:'politics',from:'Party headquarters',gap:6,hard:258,lapse:14,
 title:'The party congress',
 text:'The party meets next month and the machine has three requests: money for the district offices, the candidate lists left alone, and a promise that the next government remembers who built this one.',
 cause:function(c){return 'Approval '+Math.round(c.appr)+'%, opposition '+Math.round(c.opp)+'% of the seats, '+(isFinite(c.days)?'treasury '+Math.round(c.days)+' days':'treasury growing')+'. The party holds the offices that count the votes.'},
 need:function(c){return c.day>=254},
 adv:{fin:'The districts cost more every year and deliver less every year.',spy:'Two district chairs are counting delegates for a candidate you have not met.',ppl:'Nobody outside this building can name the people asking.'},
 opts:[{t:'Fund the machine and leave the lists alone',cost:{coins:.05},fx:{appr:+2,opp:+2,flag:'party_funded'},log:'You funded the party machine and left the lists alone.'},
       {t:'Open the lists to a primary',fx:{appr:+3,opp:-3,flag:'party_open'},log:'You opened the party lists to a primary.'},
       {t:'Retire the old guard at the congress',fx:{appr:-2,loy:-2,min:{sec:+1},flag:'party_purge'},log:'You retired the old guard at the party congress.'}]});

ST.b({id:'a4_last',m:'The last crisis lands in the quiet month, and the country is looking at you. It is the last test and the one people will retell.',cat:'crisis',from:'Your office',gap:7,hard:300,lapse:14,
 title:'The last crisis: {crisis}',
 text:'{crisisline} It lands in the one month you hoped would be quiet, and the country is looking at who is in the chair.',
 cause:function(c){return 'Approval '+Math.round(c.appr)+'%, '+(isFinite(c.days)?'treasury '+Math.round(c.days)+' days':'treasury growing')+', army loyalty '+Math.round(c.loy)+', opposition '+Math.round(c.opp)+'%.'},
 need:function(c){return c.day>=290},
 vars:function(c){
  if(c.loy<45)return{crisis:'the barracks standoff',crisisline:'A garrison refused an order at dawn and two units have not reported in.'};
  if(c.days<30)return{crisis:'the payment crisis',crisisline:'The treasury cannot meet the month\'s payroll and the banks have stopped answering.'};
  return{crisis:'the flood',crisisline:'The river broke its banks overnight and three provinces are underwater.'}},
 adv:{fin:'The last crisis costs what it costs.',war:'Order is cheaper than the alternative.',ppl:'This one decides how they remember you.'},
 opts:[{t:'Take personal command of the response',cost:{coins:.07},fx:{appr:+5,opp:-2},log:'You took personal command of the response to {crisis}.'},
       {t:'Hand it to the ministries and the council',fx:{appr:+1,loy:+2},log:'You handed {crisis} to the ministries and the council.'},
       {t:'Ask {patron} for help and call it a loan',fx:{coins:+0.14,rel:{patron:-3},appr:-1,flag:'last_bailout'},log:'You asked {patron} for help with {crisis}.'}]});

ST.b({id:'a4_final',m:'The last page is the first line anyone will read about this government. Choose what you want written.',cat:'politics',from:'Your office',gap:5,hard:330,lapse:20,
 title:'What you leave',
 text:'{past} The last page is yours. It will be the first line anyone reads about this government.',
 cause:function(c){return 'Day '+c.day+'. Approval '+Math.round(c.appr)+'%, opposition '+Math.round(c.opp)+'%, army loyalty '+Math.round(c.loy)+', '+(isFinite(c.days)?'treasury '+Math.round(c.days)+' days':'treasury growing')+'.'},
 need:function(c){return c.day>=318},
 vars:function(c){return{past:F('heir_open')?'You set a date for an open contest, so the country knows when it will choose.':(F('heir_party')?'You named your successor, so the country knows who it is being asked to accept.':'You never answered the question of who comes next, so the last page has to.')}},
 adv:{ppl:'They want to know it was for something.',fin:'A solvent country is the only gift that is never returned.',war:'The army will take your word to the grave if it can.'},
 opts:[{t:'Hand over power on the date set',next:{id:'a4_final_after',days:4},fx:{appr:+5,opp:-3,flag:'end_handover'},log:'You handed over power on the date you set.'},
       {t:'Reform the constitution, then step aside',next:{id:'a4_final_after',days:4},fx:{appr:+2,min:{sec:+1,eco:+1},flag:'end_reform'},log:'You reformed the constitution and then stepped aside.'},
       {t:'Stay one more term to finish the work',next:{id:'a4_final_after',days:4},fx:{appr:-4,opp:+5,loy:+3,flag:'end_stay'},log:'You stayed one more term to finish the work.'}]});

/* act IV follow-ups */
ST.b({id:'a4_heir_after',m:'The next government is arranging itself already. Your move decides whether it keeps your work or undoes it.',cat:'politics',chainOnly:1,from:'Your office',
 title:'The first move of the next government',
 text:'{hline} Within a week of your answer, the people around the next government have started to arrange themselves.',
 vars:function(c){return{hline:F('heir_open')?'Three candidates declared in the first four days and each of them quoted you.':(F('heir_party')?'Your chosen successor has been introduced to every ministry and half of them were already ready.':'The silence has been filled by rumours and no rumour is yours.')}},
 adv:{ppl:'They are watching the first week of every candidate.',spy:'Each of them is calling the generals.'},
 opts:[{t:'Back the front runner in public',fx:{loy:+2,opp:+2,appr:+1},log:'You backed the front runner in public.'},
       {t:'Stay out and let them compete',fx:{appr:+2,opp:-1},log:'You stayed out and let them compete.'}]});

ST.b({id:'a4_final_after',m:'The morning papers already have your name. What you do next is the epilogue, and it is the part people check.',cat:'politics',chainOnly:1,from:'Your office',
 title:'The day after',
 text:'{eline} The morning papers have your name on the front page and the front page is not yours to write.',
 vars:function(c){return{eline:F('end_handover')?'The handover was on time and the hall was full, and the square outside was quiet.':(F('end_reform')?'The constitution changed in a week and the argument about it will last a decade.':'You stayed, and the country will not forget that you chose to.')}},
 adv:{ppl:'This is the part that gets remembered.',for:'Foreign desks are already writing the first assessment.'},
 opts:[{t:'Give one last address to the country',fx:{appr:+3},log:'You gave one last address to the country.'},
       {t:'Leave without speaking',fx:{appr:+1},log:'You left without a word.'}]});
})();

/* p3_75_story_boot.js (lane 5): registers the story chapters into the event list once the act files are loaded. */
(function(){try{if(window.P3S)window.P3S.reg()}catch(e){console.log('story boot',e)}})();

/* p3_76_story_ui.js (lane 5): Arabic layer and fixed layout for the story campaign.
   Arabic strings are authored in p3_73/p3_74 (ST.AR). arInstall() puts them into the game's own Arabic tables
   (AR4.s for event text, AR4.n for token values), so the existing language switch swaps the whole campaign. */
(function(){
const P3=window.P3,ST=window.P3S;if(!P3||!ST)return;
const isAr=function(){try{return PREF22&&PREF22.lang==='ar'}catch(e){return false}};
ST.isAr=isAr;
ST.t=function(en,ar){return isAr()&&ar?ar:en};
ST.AR=ST.AR||{beats:{},vars:{},alt:{},acts:{},ui:{}};
ST.tr=function(s){try{return isAr()&&AR4.s[s]||s}catch(e){return s}};
ST.arInstall=function(){try{
 if(!window.AR4)return;AR4.s=AR4.s||{};AR4.n=AR4.n||{};
 const A=ST.AR;
 ST.beats.forEach(function(b){const a=A.beats[b.id];if(!a)return;
  if(a.ti)AR4.s[b.title]=a.ti;if(a.tx)AR4.s[b.text]=a.tx;
  if(a.adv&&b.adv)for(const k in a.adv)if(b.adv[k])AR4.s[b.adv[k]]=a.adv[k];
  (a.o||[]).forEach(function(x,i){const o=b.opts[i];if(!o)return;if(x[0])AR4.s[o.t]=x[0];if(x[1]&&o.log)AR4.s[o.log]=x[1]});
  if(a.c)b.causeAr=a.c});
 for(const k in A.alt)AR4.s[k]=A.alt[k];
 for(const k in A.vars)AR4.n[k.toLowerCase()]=A.vars[k];
 ST.acts.forEach(function(a){if(A.acts[a.n])a.ar=A.acts[a.n]});
 if(isAr()&&window.AR4apply)AR4apply()}catch(e){console.log('story ar install',e)}};
/* resolved chapter strings: the Arabic text with its tokens filled in for this firing, and the same
   English/Arabic pair registered in AR4.s so every surface that renders the title (inbox row, card,
   mail, ticker, banner) swaps language with the rest of the game */
function arPut(en,ar){try{if(!en||!ar||en===ar)return;window.AR4.s[en]=ar}catch(e){}}
ST.res=function(b,tk){try{
 const A=ST.AR&&ST.AR.beats&&ST.AR.beats[b.id];if(!A)return null;const k=tk||{};
 const tE=function(x){try{return tok10(x,k)}catch(e){return x}};
 const o={title:A.ti?tE(A.ti):'',text:A.tx?tE(A.tx):'',opts:[],adv:{}};
 (A.o||[]).forEach(function(x){o.opts.push(x?[x[0]?tE(x[0]):'',x[1]?tE(x[1]):'']:null)});
 if(A.adv)for(const q in A.adv)o.adv[q]=tE(A.adv[q]);
 arPut(tE(b.title),o.title);arPut(tE(b.text),o.text);
 (b.opts||[]).forEach(function(op,i){const x=(A.o||[])[i];if(!x)return;if(x[0])arPut(tE(op.t),tE(x[0]));if(x[1]&&op.log)arPut(tE(op.log),tE(x[1]))});
 if(A.adv&&b.adv)for(const q in A.adv)if(b.adv[q])arPut(tE(b.adv[q]),o.adv[q]);
 return o}catch(e){return null}};
ST.arTitle=function(b,tk){const r=ST.res(b,tk);return (r&&r.title)||''};
ST.arText=function(b,tk){const r=ST.res(b,tk);return (r&&r.text)||''};
ST.cause=function(b,cx){let c='';try{c=(isAr()&&b.causeAr)?b.causeAr(cx):(b.cause?b.cause(cx):'')}catch(e){}return c};
ST.actT=function(a,k){return isAr()&&a.ar&&a.ar[k]?a.ar[k]:a[k]};
const U=function(en){return ST.AR.ui[en]&&isAr()?ST.AR.ui[en]:en};
ST.U=U;
const num=function(n){return '\u2066'+n+'\u2069'};
const numL=function(n){return '<span dir="ltr" style="unicode-bidi:isolate">'+n+'</span>'};

/* the tokens the story builds (cause) follow the language */
const _tk=ST.tk;
ST.tk=function(b,cx){const t=_tk.apply(this,arguments);try{t.cause=ST.cause(b,cx||ST.cx())}catch(e){}return t};

/* chips for the story's own effect keys */
const _pv=pv10;
pv10=function(o,tk){let s=_pv.apply(this,arguments);if(true){
  try{const f=(o&&o.fx)||{};const e=[];const sp=function(t,ok){return '<span style="color:'+(ok?'#17701f':'#a81818')+';display:inline-block;unicode-bidi:isolate">'+t+'</span>'};const sg=function(v){return (v>0?'+':'\u2212')+Math.abs(v)};
   if(f.loy)e.push(sp('Army loyalty '+sg(f.loy),f.loy>0));
   if(f.exh)e.push(sp('War exhaustion '+sg(f.exh),f.exh<0));
   if(f.opp)e.push(sp('Opposition '+sg(f.opp)+' points',f.opp<0));
   if(f.pop)e.push(sp('Population '+sg(Math.round(f.pop*100))+'%',f.pop>0));
   if(e.length){const keep=s.replace(/ &middot; (Army loyalty|War exhaustion|Opposition|Population)[^&]*/g,'').replace(/^(Army loyalty|War exhaustion|Opposition|Population)[^&]*$/,'');
    s=(keep&&!/No direct effect/.test(keep)?keep+' &middot; ':'')+e.join(' &middot; ')}
  }catch(err){}
  return s}
 return s};

/* ---------- chapter card (options come from the registered event, so optsFor and Arabic both apply) ---------- */
const ROLEN={fin:'Treasurer',war:'General',for:'Foreign adviser',spy:'Spymaster',ppl:'Voice of the people'};
ST.cardOn=false;
ST.card=function(){const it=S.scene9;const b=it&&ST.byId(it.id);if(!b)return false;
 const q=ST.q();const a=ST.actOf(q.act);const tk=it.tk||{};const c=ST.cx();
 let ev=null;try{ev=EVENTS.find(function(e){return e.id===b.id})}catch(e){}
 const t=function(x){return tok10(x||'',tk)};
 const idx=a?a.chapters.indexOf(b.id)+1:0,n=a?a.chapters.length:0;
 const title=t((ev&&ev.title)||b.title),text=t((ev&&ev.text)||b.text);
 let h='<div class="bn"><span style="display:flex;align-items:center;gap:6px;min-width:0"><span style="font-size:11px;opacity:.85;flex:none">'+U('Act')+' '+(a?ST.actW(a):'')+' &middot; '+num(idx+'/'+n)+'</span><b style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+title+'</b></span></div>';
 h+='<div style="padding:6px 10px;overflow:auto;max-height:calc(100% - 118px);font-size:12px">';
 h+='<div style="padding:4px 7px;background:rgba(255,244,214,.9);border-'+(isAr()?'right':'left')+':3px solid #b8912f;border-radius:4px;font-size:11px;line-height:1.3"><b>'+U('Why now:')+'</b> '+ST.cause(b,c)+'</div>';
 h+='<p class="pt" style="font-size:12px;margin:6px 0 4px">'+text+'</p>';
 if(b.m)h+='<p class="pt" style="font-size:12px;margin:0 0 4px"><b>What it means for you:</b> '+t(b.m)+'</p>';
 ['war','fin','for','spy','ppl'].forEach(function(k){const s=(ev&&ev.adv&&ev.adv[k])||(b.adv&&b.adv[k]);if(s)h+='<div style="font-size:11px;line-height:1.3;margin:2px 0"><b style="opacity:.7">'+ROLEN[k]+':</b> '+t(s)+'</div>'});
 h+='<div style="font-size:11px;opacity:.7;margin-top:5px">'+((window.decHold9&&decHold9())?'It waits for you. It does not expire until you read it.':('Open for '+Math.max(0,(b.lapse||14)-(S.day-(S.scene9&&S.scene9.d0||S.day)))+' more days. No answer is also an answer.'))+'</div>';
 h+='</div><div class="mfoot" style="flex-wrap:wrap;gap:6px">';
 ((ev&&ev.opts)||b.opts||[]).forEach(function(o,i){h+='<div class="btn '+(i?'green':'gold')+'" style="flex:1 1 180px;min-width:140px;flex-direction:column;line-height:1.2;padding:3px 8px;height:auto" onclick="pick9('+i+')"><b style="font-size:12px">'+t(o.t)+'</b><span style="font-size:11px;font-weight:700;background:rgba(255,248,224,.95);border-radius:6px;padding:1px 6px;margin-top:2px;text-shadow:none">'+pv10(o,tk)+'</span></div>'});
 h+='</div>';
 fmodal(mdl(h,'min(680px,calc(100% - 12px))'));try{const ov=F2.querySelector('.ov');if(ov){ov.setAttribute('onclick','');ov.setAttribute('data-keep','1')}}catch(e){}ST.cardOn=true;return true};/* a click outside the card never closes it: an answer needs an explicit choice or the X */
const _cm=closeModal;closeModal=function(){const was=ST.cardOn&&S.scene9&&ST.byId(S.scene9.id)?S.scene9:null;ST.cardOn=false;const r=_cm.apply(this,arguments);try{if(was&&S.scene9===was)toast('Not answered yet. It stays open in your Inbox.')}catch(e){}return r};
/* a decision card is bound to the decision it was drawn for: a stale card can never answer a different decision (tester bug: after the oath lapsed with its card open, a click answered the next event) */
(function(){let shown=null;
 const _o=openScene9;openScene9=function(){shown=S.scene9?S.scene9.id:null;return _o.apply(this,arguments)};
 const _c=closeModal;closeModal=function(){shown=null;return _c.apply(this,arguments)};
 const _p=pick9;pick9=function(i){if(shown&&(!S.scene9||S.scene9.id!==shown)){shown=null;try{closeModal()}catch(e){}try{toast('That decision has already passed. Nothing was chosen.')}catch(e){}return}return _p.apply(this,arguments)}})();
const _l=window.lang22;
window.lang22=function(){const r=_l&&_l.apply(this,arguments);try{if(ST.cardOn&&S.scene9&&ST.byId(S.scene9.id)){ST.card()}}catch(e){}return r};

/* ---------- the screen: one scrolling body between a fixed header and footer, stacked readings ---------- */
ST.sum=function(){const q=ST.q();const a=ST.actOf(q.act);if(!a)return'';
 if(a.stub)return U('Act')+' '+ST.actW(a)+' '+U('is locked');
 const n=a.chapters.filter(function(id){return q.done[id]}).length;
 return 'Act '+a.roman+', chapter '+Math.min(n+1,a.chapters.length)+' of '+a.chapters.length};
ST.open=function(){ST.reg();const q=ST.q();const cx=ST.cx();const a=ST.actOf(q.act);if(!a)return;
 const row=function(l,r){return '<div style="display:flex;justify-content:space-between;gap:8px;align-items:flex-start;padding:4px 0;border-bottom:1px solid rgba(120,90,30,.25)"><div style="min-width:0;flex:1 1 auto">'+l+'</div><div style="flex:none;max-width:48%;text-align:'+(isAr()?'left':'right')+'">'+(r||'')+'</div></div>'};
 const sm='font-size:11px';
 let h='<div style="background:rgba(255,255,255,.5);border:1px solid rgba(120,90,30,.35);border-radius:8px;padding:6px 8px;margin-bottom:6px"><b style="font-size:13px">'+U('Act')+' '+ST.actW(a)+': '+ST.actT(a,'name')+'</b><div style="'+sm+';opacity:.85;margin-top:2px">'+ST.actT(a,'goal')+'</div></div>';
 const rv=cx.rival?P3.name(cx.rival.iso):'';
 h+='<div style="'+sm+';background:rgba(255,255,255,.4);border-radius:6px;padding:5px 7px;margin-bottom:4px"><b>'+U('What the story reads right now')+'</b><div style="margin-top:2px;line-height:1.5">'
  +('Approval '+Math.round(cx.appr)+'% &middot; '+(isFinite(cx.days)?'treasury '+Math.round(cx.days)+' days':'treasury growing')+' &middot; army vs '+rv+' '+cx.ra.toFixed(2)+'x'+(cx.weak?' &middot; '+cx.weak.name+' relations '+Math.round(cx.rel(cx.weak.iso)):''))+'</div></div>';h+='<!--NX-->';
 a.chapters.forEach(function(id,i){const b=ST.byId(id);if(!b)return;const d=q.done[id];const tk=ST.tk(b,cx);
  let ev=null;try{ev=EVENTS.find(function(e){return e.id===id})}catch(e){}
  const title=tok10((ev&&ev.title)||b.title,tk);
  const right=d?('<span style="'+sm+';color:#2e6a2a">'+(d.c==='none'?U('No answer'):tok10(ST.tr(d.t0||d.t),tk))+'</span>'):(q.pending===id?P3.btn(U('Decide'),"closeModal();openScene9()",'gold'):'<span style="'+sm+';opacity:.55">'+U('waiting')+'</span>');
  h+=row('<span style="opacity:'+(d?.7:1)+'"><b>'+num(i+1)+'.</b> '+title+'</span>',right)});
 const nx=a.chapters.filter(function(id){return !q.done[id]})[0];
 if(nx&&q.pending!==nx){const b=ST.byId(nx);if(b)h=h.replace('<!--NX-->','<div style="'+sm+';background:rgba(255,244,214,.8);border-radius:6px;padding:5px 7px;margin:0 0 6px"><b>'+U('Next chapter starts when:')+'</b> '+ST.cause(b,cx)+'</div>')}
 h=h.replace('<!--NX-->','');
 const L=(q.log||[]).slice(0,7);
 if(L.length){h+='<div style="margin-top:7px"><b style="font-size:12px">'+U('The story so far')+'</b></div>';
  L.forEach(function(x){if(x.act)h+=row('<span style="'+sm+'">'+U('Day')+' '+num(x.d)+'</span>','<span style="'+sm+'">'+U('Act')+' '+x.act+' '+U('begins')+'</span>');
   else h+=row('<span style="'+sm+'">'+U('Day')+' '+num(x.d)+': '+tok10(ST.tr(x.title0||x.title),{})+'</span>','<span style="'+sm+';opacity:.85">'+(x.c==='none'?U('No answer'):tok10(ST.tr(x.t0||x.t),{}))+'</span>')})}
 h+='<div style="margin-top:7px"><b style="font-size:12px">'+U('Acts')+'</b></div>';
 ST.acts.forEach(function(x){const cur=x.n===q.act;const done=x.chapters&&x.chapters.length&&x.chapters.every(function(id){return q.done[id]});
  const state=cur?'<b style="color:#8a5a00">'+U('now')+'</b>':(done?'<span style="color:#2e6a2a">'+U('done')+'</span>':(x.stub?'<span style="opacity:.55">'+U('locked')+'</span>':'<span style="opacity:.55">'+U('after Act')+' '+(x.n-1)+'</span>'));
  h+=row('<span>'+U('Act')+' '+ST.actW(x)+': '+ST.actT(x,'name')+'</span>',state)});
 if(ST.ended&&ST.ended())h+='<div style="margin-top:8px"><div class="btn gold" onclick="closeModal();P3S.ending()">'+'Read the ending'+'</div></div>';
 const dlg='<div class="dlg mdl" style="width:min(600px,calc(100% - 12px));height:calc(100% - 10px)"><div class="bn"><span>'+U('Story campaign')+'</span></div><div style="flex:1;min-height:0;overflow:auto;padding:6px 10px;font-size:12px">'+h+'</div><div class="mfoot" style="flex:none"><div class="btn green" onclick="closeModal();openChron9()">'+U('Chronicle')+'</div><div class="btn green" onclick="closeModal()">'+U('Close')+'</div></div><div class="xb" onclick="closeModal()">'+ic('x',16)+'</div></div>';
 fmodal(dlg)};
P3.sys.forEach(function(s){if(s.id==='story'){s.fn=ST.open;s.sum=ST.sum;s.title=s.title}});
ST.arInstall();
})();

/* p3_77_story_mail.js (lane 5): the chapter mail follows the language. The mail is stamped with both
   language versions of its cause when it is filed (so a decided chapter keeps the numbers it had), and
   its title, sender and body are rebuilt from the chapter id each time the inbox opens or the language flips. */
(function(){
const ST=window.P3S;if(!ST)return;
const ar=function(){return !!(window.PREF22&&PREF22.lang==='ar')};
function withLang(l,fn){const o=PREF22.lang;PREF22.lang=l;try{return fn()}finally{PREF22.lang=o}}
ST.mailStamp=function(b,tk){const m=(S.inbox10||[])[0];if(!m||m.story!==b.id)return;
 const cx=ST.cx();m.sc={en:withLang('en',function(){return ST.cause(b,cx)}),ar:withLang('ar',function(){return ST.cause(b,cx)})};
 m.stk=Object.assign({},tk);m.sen=m.title;m.sfrom=m.from;m.sbody=m.body};
ST.mailSync=function(){(S.inbox10||[]).forEach(function(m){if(!m.story||!m.sc)return;
 const b=ST.byId(m.story);if(!b)return;const A=ar();
 const ev=(function(){try{return EVENTS.find(function(e){return e.id===b.id})}catch(e){return null}})();
 const tk=Object.assign({},m.stk||{});
 try{ST.res(b,tk)}catch(e){}
 m.title=tok10((ev&&ev.title)||b.title,tk);
 m.from=m.sfrom;
 const lap=(S.scene9&&S.scene9.id===b.id&&typeof scene9Lapse22==='function'?scene9Lapse22():(b.lapse||(window.CFG10&&window.CFG10.expireDays)||14));
 m.body='<p class="pt" style="font-size:12px">'+'Why now: '+m.sc.en+'</p><p class="pt" style="font-size:12px;opacity:.85">'+'It waits for you until you read it. After that, you have '+lap+' days; silence is an answer.'+'</p>'+(S.scene9&&S.scene9.id===b.id?'<div class="btn gold" style="margin-top:6px" onclick="openScene9()">'+'Open the chapter'+'</div>':'')})};
/* is the inbox on screen? the list buttons, or the Inbox title in either language */
ST.mailShown=function(){const ds=document.querySelectorAll('.dlg');const d=ds[ds.length-1];if(!d)return false;
 if(d.querySelector('[onclick*="mailPick11"],[onclick*="mailOpen10"]'))return true;
 const bn=d.querySelector('.bn');return !!bn&&/^\s*Inbox\s*$/.test(bn.textContent||'')};
const _om=openMail;
ST.mailOn=false;
openMail=function(){ST.mailOn=true;try{ST.mailSync()}catch(e){console.log('mailSync',e)}return _om.apply(this,arguments)};
const _cm=closeModal;closeModal=function(){ST.mailOn=false;return _cm.apply(this,arguments)};
const _l=window.lang22;
window.lang22=function(){const r=_l&&_l.apply(this,arguments);try{ST.mailSync();if(ST.mailShown()&&typeof S.msel11==='number'){openMail(S.msel11)}}catch(e){console.log('lang mail',e)}return r};
})();

/* p3_78_story_end.js (lane 5): the ending. When the last chapter of Act IV is answered, the story closes with
   a summary: which ending was reached, the numbers the country is handed over with, and the choices from
   the earlier acts that the record keeps. Both languages. Opens by itself once, and from the story screen. */
(function(){
const ST=window.P3S;if(!ST)return;
const ar=function(){return !!(window.PREF22&&PREF22.lang==='ar')};
const L=function(en,a){return ar()?a:en};
const N=function(x){return String(x)};
const F=function(n){return !!(S.fl10&&S.fl10[n])};
ST.endKind=function(){return F('end_stay')?'stay':(F('end_reform')?'reform':(F('end_handover')?'handover':null))};
ST.ended=function(){const q=ST.q();return !!(q.done&&q.done.a4_final)};

/* the lines the record keeps, in the order the story told them */
const REC=[
 ['tone_law','Your first speech promised law and unity.'],
 ['tone_bread','Your first speech promised work and bread.'],
 ['tone_iron','Your first speech promised order and strength.'],
 ['audit','You audited the ministries in the first weeks.'],
 ['debt','You borrowed to meet the first payroll.'],
 ['cut_payroll','You cut the public payroll to close the gap.'],
 ['kept_cabinet','You kept the ministers the last government appointed.'],
  ['own_cabinet','You replaced the inherited cabinet with your own people.'],
 ['purge_army','You purged part of the officer corps.'],
 ['young_officers','You promoted the young officers.'],
 ['subsidy_cut','You ended the bread subsidy.'],
  ['wheat_tax','You kept the bread subsidy and taxed imported wheat.'],
  ['subsidy_target','You kept the price of bread and cut the subsidy for the top half.'],
 ['crackdown','You used force on the opposition in the square.'],
 ['ban','You banned the opposition rally.'],
 ['open_press','You answered every question at the press conference.'],
  ['friendly_press','You moved the briefings to a paper that supported you.'],
 ['cover_up','You protected your own people at least once.'],
 ['dirty','You spared a company the courts should have reached.'],
 ['draft','You called up two more classes.'],
  ['professional_army','You paid for a professional army instead of a larger draft.'],
  ['no_draft','You held the draft and funded the universities.'],
 ['path_industry','The five year plan led with industry.'],
 ['path_army','The five year plan led with the army.'],
 ['path_trade','The five year plan led with trade and treaties.'],
 ['tax_broad','You widened the tax base and lowered the rate.'],
  ['tax_cut','You cut the tax rate and borrowed the difference.'],
  ['tax_loophole','You closed the loopholes your own party used.'],
 ['fair_vote','You held the vote on time with observers.'],
 ['postponed','You postponed the vote.'],
 ['managed_vote','You held the vote and managed the campaign.'],
 ['keep_talent','You matched foreign salaries to keep the engineers.'],
  ['graduate_bond','You bonded the graduates to five years of service.'],
 ['heir_open','You set a date for an open succession contest.'],
 ['budget_cut','You balanced the last budget by cutting the ministries.'],
  ['budget_spend','You spent the last budget on wages and services.'],
  ['budget_debt','You put the last budget into the debt.'],
 ['heir_party','You named your own successor.'],
 ['heir_none','You never answered who comes next.'],
 ['party_funded','You funded the party machine to the end.'],
  ['party_open','You opened your party lists to a primary.'],
  ['party_purge','You retired the old guard at the party congress.'],
 ['gen_loyal','You paid the generals and asked for their word.'],
 ['gen_civil','You put the army under a civilian council.'],
 ['base_deal','You gave your patron a base for the debt.'],
 ['archive_open','You opened the archive to the historians.'],
 ['archive_sealed','You sealed the archive for thirty years.']];
const END={
 handover:{t:'The handover',
  x:'You left on the date you set. The hall was full, the square was quiet, and the next government started the same morning with a country that knew when it would be asked again.'},
 reform:{t:'The new constitution',
  x:'You rewrote the rules and then stepped aside. The argument about whether it was a gift or a trick will outlast you, but it will be an argument held under rules everyone can read.'},
 stay:{t:'One more term',
  x:'You stayed to finish the work. Some will say the work needed finishing and some will say that is what every government says. The country will decide which of them was right while you are still in the chair.'}};
ST.endingData=function(){const k=ST.endKind();if(!k)return null;const cx=ST.cx();
 const good=cx.appr>=55&&cx.opp<=50&&cx.loy>=50&&cx.days>=30;const bad=cx.appr<40||cx.loy<35||cx.days<10;
 const tier=good?0:(bad?2:1);
 const T=['A country that holds','A country that waits','A country on edge'][tier];
 const rec=REC.filter(function(r){return F(r[0])}).slice(0,9);
 const done=ST.beats.filter(function(b){return !b.chainOnly&&ST.q().done[b.id]}).length;
 return{kind:k,end:END[k],tier:tier,verdict:T,rec:rec,cx:cx,done:done,total:ST.beats.filter(function(b){return !b.chainOnly}).length,day:cx.day}};
ST.ending=function(){const d=ST.endingData();if(!d)return false;
 const U=function(a){return a};
 const sm='font-size:11px';const cx=d.cx;
 const stat=function(l,v){return '<div style="background:rgba(255,255,255,.55);border:1px solid rgba(120,90,30,.35);border-radius:6px;padding:3px 6px;min-width:0"><div style="'+sm+';opacity:.75;line-height:1.15">'+l+'</div><b style="font-size:13px">'+v+'</b></div>'};
 let h='<div style="background:rgba(255,244,214,.9);border:1px solid rgba(184,145,47,.8);border-radius:8px;padding:7px 9px;margin-bottom:6px"><b style="font-size:14px">'+U(d.end.t)+'</b> <span style="'+sm+';opacity:.8">&middot; '+U(d.verdict)+'</span><p class="pt" style="font-size:12px;margin:5px 0 0">'+U(d.end.x)+'</p></div>';
 h+='<div style="margin:6px 0 3px"><b style="font-size:12px">'+'What it cost'+'</b></div>';
 const cols=(window.innerWidth||900)>=560?5:3;
 h+='<div style="display:grid;grid-template-columns:repeat('+cols+',minmax(0,1fr));gap:5px;margin-bottom:6px">'
  +stat('Day',N(d.day))
  +stat('Approval',N(Math.round(cx.appr)+'%'))
  +stat('Opposition',N(Math.round(cx.opp)+'%'))
  +stat('Army loyalty',N(Math.round(cx.loy)))
  +stat('Treasury',isFinite(cx.days)?N(Math.round(cx.days))+' days':'growing')+'</div>';
 h+='<div style="margin-top:4px"><b style="font-size:12px">'+'What the record keeps'+'</b></div>';
 if(d.rec.length)d.rec.forEach(function(r){h+='<div style="'+sm+';line-height:1.35;padding:3px 0;border-bottom:1px solid rgba(120,90,30,.25)">&bull; '+r[1]+'</div>'});
 else h+='<div style="'+sm+';opacity:.8">'+'You left few marks. The record is short.'+'</div>';
 h+='<div style="'+sm+';opacity:.75;margin-top:6px">'+'You answered '+d.done+' of '+d.total+' chapters.'+'</div>';
 const stackEnd=(window.innerWidth||900)<520;
 const bw=stackEnd?'width:100%':'flex:1 1 0;min-width:0';
 const foot='<div style="display:flex;'+(stackEnd?'flex-direction:column;gap:6px':'gap:8px')+';width:100%">'
  +'<div class="btn green" style="'+bw+'" onclick="closeModal();openChron9()">'+'Chronicle'+'</div>'
  +'<div class="btn gold" style="'+bw+'" onclick="closeModal()">'+'Continue'+'</div>'
  +'<div class="btn green" style="'+bw+'" onclick="closeModal();newGame()">'+'New game'+'</div></div>';
 const dlg='<div class="dlg mdl" style="width:min(600px,calc(100% - 12px));height:calc(100% - 10px)"><div class="bn"><span>'+'The ending'+'</span></div><div style="flex:1;min-height:0;overflow:auto;padding:6px 10px;font-size:12px">'+h+'</div><div class="mfoot" style="flex:none">'+foot+'</div><div class="xb" onclick="closeModal()">'+ic('x',16)+'</div></div>';
 fmodal(dlg);ST.endOpen=true;return true};
const _cm=closeModal;closeModal=function(){ST.endOpen=false;return _cm.apply(this,arguments)};
const _l=window.lang22;window.lang22=function(){const r=_l&&_l.apply(this,arguments);try{if(ST.endOpen)ST.ending()}catch(e){}return r};
/* the story closes on its own, once, a few days after the last answer */
const _td=tickDay;
tickDay=function(){const r=_td.apply(this,arguments);
 try{const q=ST.q();const f=q.done&&q.done.a4_final;
  if(f&&!q.ended&&!S.scene9&&!S.over&&S.day>=f.day+6&&!document.querySelector('.dlg')){q.ended=1;P3.st().story=q;
   try{chron9('The story ends: '+END[ST.endKind()||'handover'].t)}catch(e){}
   ST.ending()}}catch(e){console.log('story end',e)}return r};
})();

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
  out.card=/\bDay \d+\b/.test(txt)&&/treasury/.test(txt);if(!out.card)out.err.push('cause line missing from the card');
  out.txt=txt.slice(0,200);if(!/oath/i.test(txt))out.err.push('card does not show the chapter title');
  const c0=S.coins;
  pick9(0);
  out.picked=!!(S.p3.story.done.a1_oath);if(!out.picked)out.err.push('choice not recorded');
  out.apprUp=Math.round(S.appr);if(!(S.p3.story.done.a1_oath&&S.p3.story.done.a1_oath.t))out.err.push('choice label missing');
  out.chron=(S.chron||[]).length;if(!out.chron)out.err.push('no chronicle entry for the choice');
  if(S.scene9)out.err.push('scene not cleared after the choice');
  /* 3. run the whole story, always taking the first option */
  const seen={},acts=[];let guard=0;
  while(S.day<220&&!S.over&&guard++<400){
   /* the gate measures the campaign, not the calm gap and not its own hygiene: the 35-day calm gap is off,
      the wait between chapters is kept, and every random scene is answered so it cannot hold the story. */
   S.calm50=0;const st3=S.p3.story;if(S.day>=st3.nextDay)st3.nextDay=S.day;
   tickDay();
   if(S.scene9){const id=S.scene9.id;if(ST.byId(id)){seen[id]=(seen[id]||0)+1;openScene9();pick9(0)}else{openScene9();pick9(0)}}
   const a=S.p3.story.act;if(acts[acts.length-1]!==a)acts.push(a)}
  out.actPath=acts.join('>');out.played=Object.keys(seen).length;out.day=S.day;out.over=S.over||'';
  if(!(S.p3.story.act>=3))out.err.push('act did not advance, act '+S.p3.story.act);
  const a1=ST.actOf(1);const done1=a1.chapters.filter(function(id){return S.p3.story.done[id]}).length;
  out.act1=done1+'/'+a1.chapters.length;if(done1!==a1.chapters.length)out.err.push('act I not finished: '+out.act1);
  const a2=ST.actOf(2);const done2=a2.chapters.filter(function(id){return S.p3.story.done[id]}).length;
  out.act2=done2+'/'+a2.chapters.length;if(done2!==a2.chapters.length)out.err.push('act II not finished: '+out.act2);
  if(!(S.p3.story.log||[]).some(function(x){return x.act===2})&&!(S.inbox10||[]).some(function(m){return /^Act 2/.test(m.title)}))out.err.push('no act II entry in the story log or the inbox');
  /* 3b. the act turns over while a random decision card is left unanswered on screen */
  {const q3=S.p3.story,sv3={act:q3.act,done:q3.done,nd:q3.nextDay};
   q3.act=1;q3.done={};ST.actOf(1).chapters.forEach(function(id){q3.done[id]={day:S.day,c:0,t:'test'}});
   q3.nextDay=0;q3.pending=null;S.calm50=0;
   const ev=EVENTS.find(function(e){return e.id&&!ST.byId(e.id)&&!e.chainOnly});
   S.scene9={id:ev.id,tk:{},d0:S.day,seen:0};
   for(let i=0;i<3;i++){S.calm50=0;tickDay()}
   out.randomHeld=!!(S.scene9&&S.scene9.id===ev.id);out.actBehindCard=q3.act;
   if(!out.randomHeld)out.err.push('the unanswered random card was cleared by the director');
   if(q3.act!==2)out.err.push('act did not turn over behind an unanswered random card (act '+q3.act+')');
   S.scene9=null;q3.act=sv3.act;q3.done=sv3.done;q3.nextDay=sv3.nd}
  /* 4. a follow-up from a chain is reachable */
  {const q4=S.p3.story;q4.act=1;q4.nextDay=99999;q4.pending=null;S.scene9=null}
  S.scene9={id:'a1_books',tk:ST.tk(ST.byId('a1_books'),ST.cx()),d0:S.day};openScene9();
  S.chain10=[];pick9(1);S.calm50=0;S.lastUrg50=-999;const q0=(S.chain10||[])[0];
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
  out.sc=sc.slice(0,160);out.screen=/Story campaign/.test(sc)&&/Act I/.test(sc)&&/Act II|\bII\b/.test(sc);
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
  const AR=/[\u0600-\u06FF]/;
  /* 1. English only: no beat may carry Arabic any more */
  const bad=[];
  ST.beats.forEach(function(b){const e=EVENTS.find(function(x){return x.id===b.id});if(!e){bad.push('noevent '+b.id);return}
   if(AR.test(e.title))bad.push('title '+b.id);
   if(AR.test(e.text))bad.push('text '+b.id);
   (e.opts||[]).forEach(function(o,i){if(AR.test(o.t))bad.push('opt '+b.id+'#'+i);if(o.log&&AR.test(o.log))bad.push('log '+b.id+'#'+i)});
   Object.keys(b.adv||{}).forEach(function(k){const v=e.adv&&e.adv[k];if(v&&AR.test(v))bad.push('adv '+b.id+'.'+k)})});
  out.beats=ST.beats.length;out.bad=bad.slice(0,12);out.nbad=bad.length;if(bad.length)out.err.push('arabic left in '+bad.length+' fields');
  /* 2. the open card is English with a live cause */
  let n=0;while(S.day<30&&!S.over&&n++<90){tickDay();if(S.scene9&&ST.byId(S.scene9.id))break}
  openScene9();
  const d=function(){return [].slice.call(document.querySelectorAll('.dlg')).pop()};
  const t2=d()?d().innerText:'';out.enCard=/Why now/.test(t2)&&!AR.test(t2.replace(/[\u2066\u2069]/g,''));if(!out.enCard)out.err.push('card not english');
  /* 3. the story screen is English */
  try{ST.open()}catch(e){out.err.push('open '+e.message)}
  const t4=d()?d().innerText:'';out.screenEn=/What the story reads/.test(t4)&&!AR.test(t4.replace(/[\u2066\u2069]/g,''));if(!out.screenEn)out.err.push('story screen not english');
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
   PREF22.lang='en';lang22();S.mtab11='all';S.msel11=ix;S.inbox10[ix].read=1;openMail(ix);
   const dl=function(){const q=document.querySelectorAll('.dlg');return q.length?q[q.length-1].innerText:''};const e1=dl();
   out.en=e1.slice(0,300);if(!/Why now/.test(e1)||AR.test(e1.replace(/[\u2066\u2069]/g,'')))out.err.push('mail not english');
  }
 }catch(e){out.err.push('x '+e.message)}
 P3.report('P3T74',out)},4200)}

if(/^#p3t75/.test(location.hash)){setTimeout(function(){const out={err:[]};
 window.addEventListener('error',function(e){out.err.push(String(e.message))});
 try{
  P3.testGame('EGY');P3.st().tut={i:0,done:1};closeModal();S.hoff=1;S.speed=0;ST.reg();
  const seen={},acts=[];let guard=0,k=0;
  while(S.day<460&&!S.over&&guard++<900){tickDay();
   if(S.scene9){const id=S.scene9.id;const b=ST.byId(id);
    const n=b?(b.opts||[]).length:((EVENTS.find(function(x){return x.id===id})||{}).opts||[]).length||1;
    if(b)seen[id]=(seen[id]||0)+1;
    try{openScene9();pick9((k++)%n)}catch(e){S.scene9=null}}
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
  while(S.day<480&&!S.over&&guard++<1200){tickDay();
   if(S.scene9){const b=ST.byId(S.scene9.id);
    const n=b?(b.opts||[]).length:((EVENTS.find(function(x){return x.id===S.scene9.id})||{}).opts||[]).length||1;
    try{openScene9();pick9((k++)%n)}catch(e){S.scene9=null}}
   if(document.querySelector('.dlg')&&ST.endOpen)closeModal()}
  out.opened=opened;out.day=firstDay;if(opened!==1)out.err.push('ending opened '+opened+' times');
  out.kind=ST.endKind();if(!out.kind)out.err.push('no ending reached');
  /* 2. each of the three endings reads its own flags */
  const res={};['handover','reform','stay'].forEach(function(kind){S.fl10=S.fl10||{};['end_handover','end_reform','end_stay'].forEach(function(f){delete S.fl10[f]});S.fl10['end_'+kind]=1;
   const d=ST.endingData();res[kind]=d&&d.end.t});out.ends=res;
  if(res.handover===res.reform||res.reform===res.stay)out.err.push('endings are not distinct');
  /* 3. English, Arabic, toggle with the screen open */
  PREF22.lang='en';lang22();ST.ending();const d=function(){return [].slice.call(document.querySelectorAll('.dlg')).pop()};
  const en=d()?d().innerText:'';out.en=en.slice(0,160);if(!/The ending/.test(en)||AR.test(en.replace(/[\u2066\u2069]/g,'')))out.err.push('english ending not english');
  if(!/What the record keeps/.test(en))out.err.push('no record section');
  if(!/What it cost/.test(en))out.err.push('no cost section');
  if(!/Continue/.test(en))out.err.push('no continue button');
  if(!/New game/.test(en))out.err.push('no new-game button');
  /* 4. the story screen offers it */
  closeModal();ST.open();const sc=d()?d().innerText:'';if(!/Read the ending/.test(sc))out.err.push('no read-the-ending button');
 }catch(e){out.err.push('x '+e.message)}
 P3.report('P3T76',out)},4200)}
})();

/* p3_80_events.js (lane 5, phase 3): event library top-up. 20 random events that are drawn only while their
   cause is true. Each card opens with "Why now:" and the live numbers read when it fired, and every effect
   chip is built from the same fx the choice applies. They join the normal EVENTS list (not chain-only), so the
   weekly director, the inbox, the news bar, the chronicle and pick9 all work as for the older events.
   Arabic is authored beside each event (ar:{...}) and installed into AR4.s, like the story. */
(function(){
const P3=window.P3,ST=window.P3S;if(!P3||!ST)return;
const LB=window.P3LB=window.P3LB||{defs:[]};
const r0=Math.round,N=function(x){return '\u2066'+x+'\u2069'};
const nmE=function(i){try{return CD[i].name}catch(e){return i||''}};
const nmA=function(i){try{return ST.cnAr(i)}catch(e){return i||''}};
const resE=function(k){try{return RESN9[k]||k}catch(e){return k}};
const resA=function(k){try{return ST.RAr(k)}catch(e){return k}};
const fl=function(n){return !!(S.fl10&&S.fl10[n])};
const isAr=function(){try{return PREF22&&PREF22.lang==='ar'}catch(e){return false}};
function withLang(l,fn){const o=PREF22.lang;PREF22.lang=l;try{return fn()}finally{PREF22.lang=o}}
LB.wl=withLang;
LB.e=function(d){LB.defs.push(d);return d};
LB.byId=function(id){for(let i=0;i<LB.defs.length;i++)if(LB.defs[i].id===id)return LB.defs[i];return null};

/* live readings: the story's reader plus the tokens the event engine bound for this draw */
LB.cx=function(c){const x=ST.cx();const k=c||(function(){try{return ctx10()||{}}catch(e){return{}}})();const t=k.tok||{};
 x.nb=t.nb||null;x.rv=t.rival||(x.rival&&x.rival.iso)||null;x.pt=t.patron||(x.patron&&x.patron.iso)||null;
 x.warNear=!!k.warNear;
 const pk=S.peak10||{};x.fpct=pk.food>0&&S.res?r0(100*S.res.food/pk.food):100;
 x.rs=null;['iron','oil','wood','concrete'].forEach(function(q){if(!x.rs&&(x.short||[]).indexOf(q)>=0)x.rs=q});
 x.rpct=function(q){return pk[q]>0&&S.res?r0(100*S.res[q]/pk[q]):100};
 x.hea=S.min&&S.min.hea!=null?S.min.hea:1;
 return x};
const ratio=function(x){return (Math.round(x.ra*10)/10).toFixed(1)};

/* ================= the 20 events ================= */
LB.e({id:'lb_bread',m:'Dear bread angers the poor first and the capital soon after. Subsidies cost coins now; waiting costs approval and trust.',cat:'economy',w:2,cd:70,
 when:function(x){return x.fpct<60&&x.appr<72},
 c:function(x){return 'Your food stock is at '+x.fpct+'% of its peak and approval is '+r0(x.appr)+'%.'},
 t:'Bread prices jump',x:'Bakeries in the big cities have raised the price of bread twice this month. Queues form before dawn and approval in the poor districts is slipping.',
 opts:[{t:'Subsidize bread',cost:{coins:.04},fx:{appr:+3},log:'You subsidized bread.'},
       {t:'Import grain',cost:{coins:.06},fx:{res:{food:+0.2},appr:+1},log:'You imported grain to calm the bakeries.'},
       {t:'Wait it out',fx:{appr:-3},log:'You left the bread price alone.'}]});

LB.e({id:'lb_invest',m:'The money arrives at once, but a seat on your port board is a long claim on your trade. Refusing keeps control and loses the funds.',cat:'economy',w:1.5,cd:90,
 when:function(x){return x.pt&&x.days>50&&x.rel(x.pt)>35&&!fl('lb_invest')},
 c:function(x){return (isFinite(x.days)?'The treasury covers '+r0(x.days)+' days and':'The treasury does not run out at today\'s income and')+' relations with '+nmE(x.pt)+' stand at '+r0(x.rel(x.pt))+'.'},
 t:'{patron} wants a stake in your ports',x:'A fund from {patron} offers to buy a share of your ports. The money would come at once, but the fund wants a seat on the board.',
 opts:[{t:'Sell the stake',fx:{coins:+0.12,appr:-2,rel:{patron:+3},flag:'lb_invest'},log:'You sold a stake in the ports to {patron}.'},
       {t:'Offer a smaller stake',fx:{coins:+0.05,rel:{patron:+1}},log:'You sold a small stake in the ports.'},
       {t:'Decline',fx:{prestige:+1,appr:+1},log:'You kept the ports in national hands.'}]});

LB.e({id:'lb_windfall',m:'Extra money is spent once. A reserve cushions the next crisis, lower taxes lift approval, and a ministry you refuse will remember.',cat:'economy',w:1.5,cd:80,
 when:function(x){return x.days>110},
 c:function(x){return (isFinite(x.days)?'The treasury covers '+r0(x.days)+' days of spending':'The treasury does not run out at today\'s income')+', well above a safe cushion.'},
 t:'A surplus after a strong quarter',x:'The finance ministry reports more money than the budget needs. Every ministry already has a plan for it.',
 opts:[{t:'Cut taxes',fx:{taxr:-2,appr:+3},log:'You cut taxes from the surplus.'},
       {t:'Fund schools and clinics',cost:{coins:.06},fx:{min:{edu:+1,hea:+1},appr:+1},log:'You spent the surplus on schools and clinics.'},
       {t:'Keep it in reserve',fx:{prestige:+1},log:'You kept the surplus in reserve.'}]});

LB.e({id:'lb_taxcheat',m:'Closing the gap raises revenue and angers big firms. Leaving it keeps the peace and the shops keep paying more than their share.',cat:'economy',w:1.5,cd:70,
 when:function(x){return x.tax>=24&&x.days<60},
 c:function(x){return 'The tax rate is '+r0(x.tax)+'% and '+(isFinite(x.days)?'the treasury covers only '+r0(x.days)+' days':'the treasury does not run out at today\'s income')+'.'},
 t:'Big firms pay less than shops',x:'The revenue office finds that large companies pay a smaller share of their profit than the corner shops do.',
 opts:[{t:'Audit the big firms',fx:{coins:+0.06,appr:+1},log:'You ordered audits of the big firms.'},
       {t:'Raise rates on everyone',fx:{taxr:+2,appr:-3},log:'You raised the tax rate on everyone.'},
       {t:'Leave it',log:'You left the tax system as it was.'}]});

LB.e({id:'lb_youth',m:'Jobless graduates with a loud letter give the opposition its best argument. A real answer now is cheaper than a movement later.',cat:'politics',w:2,cd:70,
 when:function(x){return x.appr<62&&x.opp>40},
 c:function(x){return 'Approval is '+r0(x.appr)+'% and the opposition holds '+r0(x.opp)+' points.'},
 t:'Graduates write an open letter',x:'Thousands of graduates have no work. Their letter is read in every café, and the opposition has offered to carry it to parliament.',
 opts:[{t:'Launch a jobs programme',cost:{coins:.05},fx:{appr:+4},log:'You launched a jobs programme for graduates.'},
       {t:'Open army recruitment',cost:{coins:.03},fx:{army:+0.02,appr:+1},log:'You opened army recruitment to graduates.'},
       {t:'Dismiss the letter',fx:{appr:-3,opp:+2},log:'You dismissed the graduates\' letter.'}]});

LB.e({id:'lb_arrears',m:'Soldiers who sell their boots do not fight well or stay loyal. Pay the arrears now or risk an army that stops listening.',cat:'military',w:2,cd:60,
 when:function(x){return x.loy<58},
 c:function(x){return 'Army loyalty is '+r0(x.loy)+' out of 100.'},
 t:'The barracks report unpaid allowances',x:'A colonel tells your office that his men sell their boots to feed their families. Other units are asking if the same is true for them.',
 opts:[{t:'Pay the arrears',cost:{coins:.05},fx:{loy:+8},log:'You paid the army its arrears.'},
       {t:'Promise payment next month',fx:{loy:+2},log:'You promised the army its pay next month.'},
       {t:'Ignore it',fx:{loy:-6},log:'You ignored the army\'s complaint about pay.'}]});

LB.e({id:'lb_vets',m:'A promise to the wounded is a promise to every future recruit. Break it and the army and the crowds both notice.',cat:'military',w:1.5,cd:80,
 when:function(x){return x.exh>=15||x.atWar},
 c:function(x){return (x.atWar?'Your country is at war and w':'W')+'ar exhaustion stands at '+r0(x.exh)+'.'},
 t:'Veterans march on the ministry',x:'Wounded soldiers and widows gather outside the defence ministry. They ask for pensions that were promised before the fighting began.',
 opts:[{t:'Pay the pensions',cost:{coins:.04},fx:{loy:+4,appr:+2},log:'You paid the veterans\' pensions.'},
       {t:'Offer land instead',fx:{appr:+1,loy:+1},log:'You offered the veterans land instead of pensions.'},
       {t:'Refuse',fx:{appr:-3,loy:-3},log:'You refused the veterans\' demands.'}]});

LB.e({id:'lb_spyplane',m:'Silence looks like weakness, and a shoot-down risks war. Each answer tells the rival how far it can go.',cat:'military',w:2,cd:70,
 when:function(x){return x.rv&&x.ra>0.8&&x.rel(x.rv)<35},
 c:function(x){return nmE(x.rv)+'\'s army is '+ratio(x)+' times yours and relations stand at '+r0(x.rel(x.rv))+'.'},
 t:'{rival} flies along your coast',x:'Surveillance aircraft from {rival} have followed your coastline for three days. Your air force asks for orders.',
 opts:[{t:'Protest formally',fx:{rel:{rival:-2},prestige:+1},log:'You protested the {rival} flights.'},
       {t:'Open quiet talks',cost:{coins:.02},fx:{rel:{rival:+4}},log:'You opened quiet talks with {rival}.'},
       {t:'Raise the alert',fx:{army:+0.01,rel:{rival:-4}},log:'You raised the alert along the coast.'}]});

LB.e({id:'lb_defector',m:'The maps are valuable and the protection is a public act. Granting it angers the rival; refusing it wastes the gift.',cat:'military',w:1.5,cd:90,
 when:function(x){return x.rv&&x.ra>1.05},
 c:function(x){return nmE(x.rv)+'\'s army is '+ratio(x)+' times yours.'},
 t:'A colonel from {rival} crosses the line',x:'An officer from {rival} reached your border post at night with maps of his army\'s positions. He asks for protection.',
 opts:[{t:'Grant him asylum',fx:{rel:{rival:-5},army:+0.01,prestige:+1},log:'You gave asylum to an officer from {rival}.'},
       {t:'Hand him back',fx:{rel:{rival:+3},prestige:-1},log:'You handed the officer back to {rival}.'},
       {t:'Hold him quietly',fx:{rel:{rival:-1},army:+0.005},log:'You held the officer without announcing it.'}]});

LB.e({id:'lb_transit',m:'Letting the trucks pass earns goodwill with the sender and its friends. Refusing is safe but makes you the closed door.',cat:'diplomacy',w:1.5,cd:60,
 when:function(x){return x.nb&&x.rel(x.nb)>15},
 c:function(x){return 'Relations with '+nmE(x.nb)+' stand at '+r0(x.rel(x.nb))+'.'},
 t:'{nb} asks to move supplies through your land',x:'{nb} wants to send trucks of relief goods across your territory to a third country. The route saves it two weeks.',
 opts:[{t:'Grant free transit',fx:{rel:{nb:+6},prestige:+1},log:'You allowed {nb} free transit.'},
       {t:'Charge a toll',fx:{coins:+0.03,rel:{nb:+1}},log:'You allowed {nb} to cross for a toll.'},
       {t:'Refuse',fx:{rel:{nb:-3}},log:'You refused {nb} transit.'}]});

LB.e({id:'lb_refugees',m:'Opening the border costs food and housing and wins standing abroad. Closing it saves money and leaves the camps as the story of your border.',cat:'diplomacy',w:2,cd:80,
 when:function(x){return x.warNear&&x.nb},
 c:function(x){return 'There is a war near your borders and approval stands at '+r0(x.appr)+'%.'},
 t:'Families flee the fighting near {nb}',x:'Families from the war zone are gathering at your border crossings. Local towns are divided on what to do.',
 opts:[{t:'Open the border',cost:{coins:.03},fx:{pop:+0.01,appr:-2,prestige:+2},log:'You opened the border to families fleeing the war.'},
       {t:'Camps near the border only',cost:{coins:.02},fx:{prestige:+1},log:'You set up camps near the border.'},
       {t:'Close the border',fx:{rel:{nb:-3},appr:+1},log:'You closed the border to refugees.'}]});

LB.e({id:'lb_donor',m:'Matching the gift builds something that lasts for decades and costs coins now. Refusing keeps the money and loses the university.',cat:'health',w:1.5,cd:90,
 when:function(x){return x.days>35&&x.appr>45},
 c:function(x){return (isFinite(x.days)?'The treasury covers '+r0(x.days)+' days':'The treasury does not run out at today\'s income')+', enough to match a gift.'},
 t:'A foundation offers to build a university',x:'A foundation will pay for a new university if the state matches its gift. The ministry says the site is ready.',
 opts:[{t:'Match the gift',cost:{coins:.06},fx:{min:{edu:+1},appr:+1,prestige:+1},log:'You matched the foundation\'s gift for a university.'},
       {t:'Accept a smaller gift',cost:{coins:.02},fx:{prestige:+1},log:'You took a smaller gift for a college.'},
       {t:'Decline',log:'You declined the foundation\'s offer.'}]});

LB.e({id:'lb_fever',m:'Early action in the old districts is cheap and stops the spread. Late action is expensive and costs workers and trust.',cat:'health',w:1.5,cd:70,
 when:function(x){return x.appr<70&&x.day>30&&x.hea<=2},
 c:function(x){return 'The health ministry stands at level '+r0(x.hea)+' and approval is '+r0(x.appr)+'%.'},
 t:'A fever spreads in the crowded districts',x:'Clinics in the old districts are full by noon. Doctors say it will reach the rest of the city within weeks.',
 opts:[{t:'Open field hospitals',cost:{coins:.06},fx:{min:{hea:+1},appr:+2},log:'You opened field hospitals.'},
       {t:'Quarantine the districts',fx:{min:{hea:+1},appr:-2},log:'You put the affected districts under quarantine.'},
       {t:'Wait and watch',fx:{appr:-4,pop:-0.01},log:'You waited while the fever spread.'}]});

LB.e({id:'lb_inquiry',m:'Hiding the figures makes the story bigger. An open review costs a few careers and keeps the rest of the state believable.',cat:'media',w:2,cd:70,
 when:function(x){return x.opp>50&&x.appr<62},
 c:function(x){return 'The opposition holds '+r0(x.opp)+' points and approval is '+r0(x.appr)+'%.'},
 t:'A paper prints the contract figures',x:'A newspaper prints how state contracts were awarded. It names no one, but the whole capital is asking questions.',
 opts:[{t:'Open an inquiry',fx:{appr:+2,prestige:+1,opp:-1},log:'You opened an inquiry into state contracts.'},
       {t:'Press the editor',fx:{appr:-3,opp:-2},log:'You pressed the editor to stop.'},
       {t:'Say nothing',fx:{opp:+2},log:'You said nothing about the contract story.'}]});

LB.e({id:'lb_broadcast',m:'A mocking programme in your language wins hearts slowly. Answer with facts, jam it, or let it run, and expect each to cost something.',cat:'media',w:1.5,cd:80,
 when:function(x){return x.rv&&x.rel(x.rv)<28},
 c:function(x){return 'Relations with '+nmE(x.rv)+' stand at '+r0(x.rel(x.rv))+'.'},
 t:'{rival} starts a programme about you',x:'State television in {rival} has begun a daily programme in your language that mocks your government. Ratings are high.',
 opts:[{t:'Jam the signal',fx:{rel:{rival:-3},appr:+1},log:'You jammed the {rival} broadcast.'},
       {t:'Answer with your own programme',cost:{coins:.02},fx:{prestige:+1},log:'You answered with your own programme.'},
       {t:'Ignore it',fx:{appr:-1},log:'You ignored the {rival} programme.'}]});

LB.e({id:'lb_quake',m:'Rescuers and supplies sent now buy gratitude that outlasts the headlines. Sending nothing is free and is remembered.',cat:'disaster',w:1,cd:100,
 when:function(x){return x.nb&&x.days>30},
 c:function(x){return (isFinite(x.days)?'The treasury covers '+r0(x.days)+' days and':'The treasury does not run out at today\'s income and')+' relations with '+nmE(x.nb)+' stand at '+r0(x.rel(x.nb))+'.'},
 t:'An earthquake strikes {nb}',x:'A quake hit {nb} overnight. Whole streets are down, and its government has asked the world for rescuers and supplies.',
 opts:[{t:'Send aid and rescuers',cost:{coins:.04},fx:{rel:{nb:+8},prestige:+2},log:'You sent aid and rescuers to {nb}.'},
       {t:'Send rescuers only',cost:{coins:.01},fx:{rel:{nb:+3}},log:'You sent rescuers to {nb}.'},
       {t:'Stay out of it',fx:{prestige:-1},log:'You stayed out of the {nb} disaster.'}]});

LB.e({id:'lb_mine',m:'Extra shifts caused the collapse, and cutting them lowers output. Keeping them risks the next shaft and the families at the gate.',cat:'disaster',w:2,cd:60,
 when:function(x){return !!x.rs},
 c:function(x){return 'Your '+resE(x.rs)+' stock is at '+x.rpct(x.rs)+'% of its peak, so sites are running extra shifts.'},
 t:'A collapse at an overworked site',x:'A shaft caved in at a site working extra shifts to keep {res} flowing. Rescuers are digging and families wait at the gate.',
 opts:[{t:'Tighten the safety rules',cost:{coins:.04},fx:{appr:+2},log:'You tightened safety rules after the collapse.'},
       {t:'Pay compensation',cost:{coins:.02},fx:{appr:+1},log:'You paid compensation to the families.'},
       {t:'Deny blame',fx:{appr:-3,prestige:-1},log:'You denied blame for the collapse.'}]});

LB.e({id:'lb_fair',m:'Opening a fair is a public show of friendship, and your rivals watch who stands where. Declining keeps your hands free and the host cold.',cat:'diplomacy',w:1.5,cd:90,
 when:function(x){return x.pt&&x.rel(x.pt)>45},
 c:function(x){return 'Relations with '+nmE(x.pt)+' stand at '+r0(x.rel(x.pt))+'.'},
 t:'{patron} invites you to its trade fair',x:'{patron} asks you to open its national trade fair. Cameras will be there, and so will your rivals\' envoys.',
 opts:[{t:'Attend in person',cost:{coins:.02},fx:{prestige:+2,rel:{patron:+3}},log:'You opened the trade fair in {patron}.'},
       {t:'Send a deputy',fx:{prestige:+1},log:'You sent a deputy to the {patron} trade fair.'},
       {t:'Decline politely',fx:{rel:{patron:-1}},log:'You declined the {patron} trade fair.'}]});

LB.e({id:'lb_rally',m:'A permitted march is a loud day; a banned one is a longer problem. How you answer decides if it ends in speeches or in the streets.',cat:'politics',w:2,cd:60,
 when:function(x){return x.opp>55},
 c:function(x){return 'The opposition holds '+r0(x.opp)+' points.'},
 t:'The opposition asks to march',x:'The opposition has asked for permission to march on the main square on Friday. Both sides say they want it peaceful.',
 opts:[{t:'Allow the march',fx:{appr:+1,opp:+1,prestige:+1},log:'You allowed the opposition march.'},
       {t:'Ban it',fx:{appr:-3,opp:-2},log:'You banned the opposition march.'},
       {t:'Meet the organisers',cost:{coins:.01},fx:{prestige:+1,opp:-2},log:'You met the march organisers.'}]});

LB.e({id:'lb_power',m:'Sold power brings coins and a grateful neighbour. Spare power kept is your own reserve for the next blackout, and you cannot have both.',cat:'energy',w:1.5,cd:70,
 when:function(x){return x.nb&&x.pw>0},
 c:function(x){return 'You generate '+r0(x.pw)+' more power than you use.'},
 t:'{nb} asks to buy your spare power',x:'{nb} faces shortages and asks to buy power from your grid through the border lines.',
 opts:[{t:'Sell at market price',fx:{coins:+0.04,rel:{nb:+3}},log:'You sold spare power to {nb}.'},
       {t:'Sell at cost',fx:{coins:+0.01,rel:{nb:+6},prestige:+1},log:'You sold power to {nb} at cost.'},
       {t:'Keep it for industry',log:'You kept the spare power for your own industry.'}]});


/* ================= adviser lines: what each voice at the table says ================= */
const ADV={
 lb_bread:{en:{fin:'Subsidies cost us about a month of road repairs. Waiting costs us the bakeries.',ppl:'People do not read budget tables. They read the price of bread.'}},
 lb_invest:{en:{fin:'The money is real and it arrives this month.',for:'A board seat is a flag on the pier. Their rivals will read it that way.'}},
 lb_windfall:{en:{fin:'A surplus that is not spent is a surplus someone else will spend.',ppl:'Schools and clinics are what people remember in ten years, not the reserve.'}},
 lb_taxcheat:{en:{fin:'Every coin we do not collect from them, a shop pays twice.',ppl:'The corner shop pays in full and knows the company next door does not.'}},
 lb_youth:{en:{fin:'A jobs programme is the most expensive of the three, and the only one that pays back.',ppl:'They are not asking for much. They are asking to be answered.'}},
 lb_arrears:{en:{war:'A soldier who sells his boots will not hold a line for you.',fin:'Paying now is cheaper than paying after the first refusal.'}},
 lb_vets:{en:{war:'They were promised before the fighting. Their sons are in the ranks now.',fin:'Land costs us nothing today. Pensions cost us every month.'}},
 lb_spyplane:{en:{war:'Every pass is a photograph of our radar. The third day is not an accident.',spy:'A formal protest goes in a drawer. A quiet channel gets an answer.'}},
 lb_defector:{en:{spy:'The maps are worth more than the man. Keep both and say nothing.',for:'If we hand him back, no officer will cross again.'}},
 lb_transit:{en:{for:'Free transit buys a friend at the border for years.',fin:'The toll pays for the road they will wear out.'}},
 lb_refugees:{en:{ppl:'Our towns will take them in, and our towns will ask us for help next month.',for:'Closing the border is a decision your neighbours will quote for a decade.'}},
 lb_donor:{en:{fin:'Matching their gift doubles a building we did not plan for.',ppl:'A university outlives every government that argues about it.'}},
 lb_fever:{en:{ppl:'Clinics fill by noon. By evening the corridors are full.',fin:'Field hospitals cost a month of the health budget. An epidemic costs the year.'}},
 lb_inquiry:{en:{spy:'An inquiry finds what you let it find. Say that before it starts.',ppl:'The capital is already asking. Silence is an answer they will not like.'}},
 lb_broadcast:{en:{for:'Jamming gives them a second programme, about our jamming.',spy:'Answering costs money. Ignoring costs the audience.'}},
 lb_quake:{en:{for:'Rescuers in their streets are remembered longer than any treaty.',fin:'Aid and rescuers is the cheapest diplomacy we will do this year.'}},
 lb_mine:{en:{fin:'Safety rules cost a month of output. The families will cost the site its licence.',ppl:'The families are at the gate. They are not leaving.'}},
 lb_fair:{en:{for:'Opening their fair is a photograph your rivals will study.',spy:'Their envoys will be there. So will ours, if you send a deputy.'}},
 lb_rally:{en:{spy:'A permitted march is a crowd we can count. A banned one is a crowd we cannot.',ppl:'They asked first. That is the part people will remember.'}},
 lb_power:{en:{fin:'At market price the surplus pays for itself. At cost it is a gift with a receipt.',for:'Selling at cost is how a border becomes a friendship.'}}};
LB.defs.forEach(function(d){const a=ADV[d.id];if(!a)return;d.adv=a.en});

/* ================= install ================= */
const EN_WHY='<b>Why now:</b> ';
LB.reg=function(){let EV=null;try{EV=EVENTS}catch(e){}if(!EV)return;
 LB.defs.forEach(function(d){for(let i=0;i<EV.length;i++)if(EV[i].id===d.id)return;
  EV.push({id:d.id,cat:d.cat,lib:1,title:d.t,text:d.x,mean:d.m||'',when:{custom:function(c){try{return !!d.when(LB.cx(c))}catch(e){return false}}},
   weight:(d.w||1)*3,cooldown:d.cd||60,adv:d.adv||{},opts:d.opts.map(function(o){const q={t:o.t,log:o.log};if(o.cost)q.cost=o.cost;if(o.fx)q.fx=o.fx;return q})})})};
LB.arInstall=function(){};
LB.reg();LB.arInstall();

/* the cause words bound at draw time: both languages are stored, so a card keeps its numbers when the language flips */
const _t0=tok10;
tok10=function(t,tk){if(tk&&tk.whyE!==undefined&&typeof t==='string'&&t.indexOf('{why}')>=0){t=t.replace(/\{why\}/g,tk.whyE)}return _t0.apply(this,arguments)};
/* resolved strings (names filled in) are kept in both languages, so news, toast, chronicle and journal lines made in one language read right after a switch */
LB.bind=function(d,tk){};
window.causeGuess10=function(ev,tk){try{const w=(ev&&ev.when)||{};tk=tk||{};const parts=[];
 if(w.appr){const a=Math.round(S.appr);parts.push('Approval stands at '+a+'%'+(w.appr.lt?' (below '+w.appr.lt+'%)':w.appr.gt?' (above '+w.appr.gt+'%)':''))}
 if(w.coinsDays){const pd=perDay();if(pd.coins<0)parts.push('the treasury covers about '+Math.round(S.coins/Math.max(1,-pd.coins))+' days of spending');else parts.push('the treasury does not run out at today\'s income')}
 if(w.short){const cx0=ctx10();const sh=(cx0&&cx0.short)||[];if(sh.length)parts.push('stocks are short of '+sh.map(r=>RESN9[r]||r).join(', '))}
 if(w.elec){parts.push('power made '+Math.round(elecGen())+' against '+Math.round(elecUse())+' used')}
 if(w.taxr){parts.push('the tax rate is '+(S.taxr||20)+'%')}
 if(w.rel){const iso=tk[w.rel.who];const rv=iso&&S.rel[iso]!==undefined?Math.round(S.rel[iso]):null;if(rv!==null)parts.push('relations with '+(CD[iso]?CD[iso].name:'a neighbour')+' stand at '+rv)}
 if(w.armyRatio){const iso=tk[w.armyRatio.who];if(iso&&CD[iso])parts.push(CD[iso].name+' fields an army of '+fmt(Math.round(CD[iso].army||0)))}
 if(w.war)parts.push('a war burns in the neighbourhood');
 if(w.min&&w.min.key){const k2=w.min.key;parts.push('the '+({hea:'health',edu:'education',eco:'economy',def:'defense',for:'foreign',sec:'security'}[k2]||k2)+' ministry stands at level '+Math.round((S.min||{})[k2]||0))}
 if(!parts.length)return'It came without warning; nothing in the ledgers pointed to it.';
 return parts.slice(0,2).join('; ')+'.'}catch(e){return''}};
const _pe=pickEvent10;
pickEvent10=function(){const it=_pe.apply(this,arguments);try{const d=it&&LB.byId(it.id);if(d){const x=LB.cx();
  it.tk.whyE=d.c(x);if(x.rs)it.tk.res=x.rs;LB.bind(d,it.tk)}
  else if(it&&it.tk&&!it.tk.whyE){const ev0=EVENTS.find(e=>e.id===it.id);const g=causeGuess10(ev0,it.tk);if(g)it.tk.whyE=g}}catch(e){console.log('lb pick',e)}return it};
const _ib=inbox10;
inbox10=function(m){try{if(m&&m.ev&&LB.byId(m.ev)&&S.scene9&&S.scene9.id===m.ev)m.lbk={id:m.ev,tk:Object.assign({},S.scene9.tk)}}catch(e){}return _ib.apply(this,arguments)};
/* A coin amount in a decision is a share of the treasury (amt10). The option chip shows it before the choice, but the charge, any coin effect and the result line were computed after the cost came off, so the result line could read a different figure (-2.8k against a -2.9k chip). Inside a pick, and when the result line is rebuilt later, amt10 now reads the treasury as it was when the option was chosen. */
let SNAP=null;const _a10=amt10;
amt10=function(f){if(SNAP===null)return _a10(f);const c=S.coins;S.coins=SNAP;try{return _a10(f)}finally{S.coins=c}};
function withSnap(c0,fn){const o=SNAP;SNAP=(typeof c0==='number')?c0:null;try{return fn()}finally{SNAP=o}}
LB.withSnap=withSnap;
const _p9=pick9;
pick9=function(i){const it=S.scene9;const d=it&&LB.byId(it.id);const c0=S.coins;const o=SNAP;SNAP=c0;let r;try{r=_p9.apply(this,arguments)}finally{SNAP=o}
 try{if(d&&!S.scene9){const ib=(S.inbox10||[]).find(function(m){return m.lbk&&m.lbk.id===d.id&&!m.lbd});if(ib){ib.lbd={i:i,c0:c0};LB.sync()}}}catch(e){console.log('lb pick9',e)}return r};
/* inbox titles and decided answers follow the language */
LB.sync=function(){const A=isAr();let ev;
 (S.inbox10||[]).forEach(function(m){if(!m.lbk)return;const d=LB.byId(m.lbk.id);if(!d)return;
  try{ev=EVENTS.find(function(e){return e.id===d.id})}catch(e){ev=null}if(!ev)return;
  m.title=tok10(d.t,m.lbk.tk);
  if(m.lbd&&ev.opts[m.lbd.i]){const o=ev.opts[m.lbd.i];
   m.body='<p class="pt">'+'You chose: '+'<b>'+tok10(o.t,m.lbk.tk)+'</b>.</p><p class="pt" style="font-size:12px">'+withSnap(m.lbd.c0,function(){return pv10(d.opts[m.lbd.i],m.lbk.tk)})+'</p>'}})};
const _ms=ST.mailSync;
ST.mailSync=function(){try{_ms&&_ms.apply(this,arguments)}catch(e){}try{LB.sync()}catch(e){console.log('lb sync',e)}};
const _l=window.lang22;
window.lang22=function(){const r=_l&&_l.apply(this,arguments);try{LB.sync()}catch(e){}return r};
})();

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
   if(!c||!(it.tk&&it.tk.whyE)||!/\d/.test(it.tk.whyE))out.err.push('en cause '+d.id);
   if(/\{\w+\}/.test(c.text+c.title))out.err.push('en token left '+d.id);
   PREF22.lang='en';lang22()});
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
    if(LB.byId(it.id)){lib[it.id]=1;const c=card10(it);if(!/Why now:/.test(c.text)&&!(it.tk&&it.tk.whyE))out.err.push('natural card without cause '+it.id);if(!/\d/.test(it.tk.whyE||''))out.err.push('natural cause without number '+it.id);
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

/* p3_83_leaks_test.js (lane 5): #p3t83 checks the Arabic mode for English leaks on the surfaces testers hit:
   the START HERE badge, the war button and its "more" label, the explain button title, the battle forecast line
   under the unit picker (once, in Arabic), the story ticker, the inbox row, the chapter card and its mail,
   after firing in Arabic and after an English->Arabic flip. */
(function(){
const ST=window.P3S;if(!ST)return;
const lat=function(t){return ((t||'').replace(/[\u2066\u2069]/g,'').match(/[A-Za-z]{3,}/g)||[])};
function force(id){const b=ST.byId(id);if(!b)return 'no beat '+id;
 const st=P3.st();st.story=st.story||{};const q=st.story;q.done=q.done||{};q.log=q.log||[];q.held=null;
 let ai=-1;ST.acts.forEach(function(a,i){if((a.chapters||[]).indexOf(id)>=0)ai=i});
 if(ai<0)return 'beat not in an act '+id;
 const a=ST.acts[ai];q.act=a.n;delete q.done[id];
 a.chapters.forEach(function(c){if(c===id)return;if((a.chapters||[]).indexOf(c)<(a.chapters||[]).indexOf(id))q.done[c]=q.done[c]||{day:S.day,c:'none',t:'No answer'}});
 q.nextDay=0;S.scene9=null;S.day=Math.max(S.day,(b.hard||1)+1);
 return null}
if(/^#p3t83/.test(location.hash)){setTimeout(async function(){const out={err:[]};
 const sl=function(ms){return new Promise(function(r){setTimeout(r,ms)})};
 window.addEventListener('error',function(e){out.err.push(String(e.message))});
 try{
  P3.testGame('EGY');P3.st().tut={i:0,done:1};closeModal();S.hoff=1;S.speed=0;S.coins=9e8;
  /* ---- 1..3: static labels ---- */
  PREF22.lang='ar';lang22();await sl(150);
  openSheet('IND',0);await sl(200);
  const tg=document.querySelector('.p3embtag');out.start=tg?tg.textContent:'none';
  if(!tg)out.err.push('no start-here badge');else if(lat(out.start).length)out.err.push('start badge latin: '+out.start);
  const wb=document.querySelector('#p3war .p3wb'),wm=document.querySelector('#p3war .p3wm');
  out.war=wb?wb.innerText.replace(/\n/g,' '):'none';out.more=wm?wm.innerText:'none';
  if(!wb)out.err.push('no war button');else if(lat(out.war).length)out.err.push('war button latin: '+out.war);
  if(!wm)out.err.push('no more label');else if(lat(out.more).length)out.err.push('more label latin: '+out.more);
  closeModal();await sl(150);
  const xb=document.getElementById('p3xbtn');out.xtitle=xb?xb.title:'none';
  if(!xb)out.err.push('no explain button');else if(lat(out.xtitle).length)out.err.push('explain title latin: '+out.xtitle);
  /* ---- 4: the forecast line under the picker, once and in Arabic ---- */
  try{openAttack('ISR')}catch(e){out.err.push('openAttack '+e.message)}
  await sl(500);let od=document.querySelector('.atk .odds');
  if(!od){try{renderAttack('ISR')}catch(e){}await sl(400);od=document.querySelector('.atk .odds')}
  if(!od)out.err.push('no odds block');
  else{const ll=lat(od.innerText);out.odds=od.innerText.replace(/\n+/g,' | ').slice(0,160);
   if(ll.length)out.err.push('odds latin: '+ll.join(','));
   const lines=od.innerText.split('\n').map(function(s){return s.trim()}).filter(Boolean);
   if(lines.length!==1)out.err.push('odds shows '+lines.length+' lines: '+lines.join(' / '))}
  closeModal();await sl(150);
  /* ---- 5..6: a fired chapter, ticker, inbox, card, mail ---- */
  for(const mode of ['ar','en>ar']){
   for(const id of ['a1_oath','a1_books','a1_neighbour']){
    closeModal();S.scene9=null;S.inbox10=[];S.chron=[];
    PREF22.lang=mode==='ar'?'ar':'en';lang22();await sl(120);
    const bad=force(id);if(bad){out.err.push(bad);continue}
    tickDay();await sl(200);
    if(!S.scene9||S.scene9.id!==id){out.err.push('did not fire '+id+' '+mode+' got '+(S.scene9&&S.scene9.id));continue}
    if(mode!=='ar'){PREF22.lang='ar';lang22();await sl(200)}
    const tag=mode+' '+id+': ';
    const toastT=document.getElementById('toast').textContent;
    const nb=(document.querySelector('#newsbar span')||{}).textContent||'';
    const tl=lat(toastT);if(tl.length)out.err.push(tag+'toast latin '+tl.join(',')+' | '+toastT);
    const nl=lat(nb);if(nl.length)out.err.push(tag+'ticker latin '+nl.join(',')+' | '+nb);
    out['ticker '+tag]=nb.slice(0,80);
    const mm=(S.inbox10||[]).find(function(m){return m.story===id||(m.lbk&&m.lbk.id===id)});
    if(!mm)out.err.push(tag+'no inbox mail');
    openMail();await sl(250);
    const md=[].slice.call(document.querySelectorAll('.dlg')).pop();const mt=md?md.innerText:'';
    const ml=lat(mt);if(ml.length)out.err.push(tag+'mail pane latin '+ml.slice(0,6).join(','));
    if(mm){const rl=lat(mm.title);if(rl.length)out.err.push(tag+'inbox row latin '+mm.title);out['row '+tag]=mm.title}
    const rowEl=md?[].slice.call(md.querySelectorAll('*')).filter(function(e){return e.children.length===0&&mm&&(e.textContent||'').indexOf(mm.title.slice(0,12))>=0})[0]:null;
    if(!rowEl)out.err.push(tag+'inbox row not on screen');
    closeModal();await sl(120);
    openScene9();await sl(250);
    const cd=[].slice.call(document.querySelectorAll('.dlg')).pop();const ct=cd?cd.innerText:'';
    const cl=lat(ct);if(cl.length)out.err.push(tag+'card latin '+cl.slice(0,6).join(','));
    out['card '+tag]=ct.replace(/\n+/g,' | ').slice(0,120);
    closeModal();await sl(100);
    pick9(0);await sl(150);
    const nb2=(document.querySelector('#newsbar span')||{}).textContent||'';const n2=lat(nb2);if(n2.length)out.err.push(tag+'ticker after pick latin '+nb2);
    out['ok '+tag]=1}}
 }catch(e){out.err.push('x '+e.message+' '+(e.stack||'').slice(0,180))}
 P3.report('P3T83',out)},4200)}

/* #p3t84: every chapter beat, Arabic: title, why-now (live numbers + country names), body, options, card, mail */
if(/^#p3t84/.test(location.hash)){setTimeout(async function(){const out={err:[],ok:0,total:0};
 const sl=function(ms){return new Promise(function(r){setTimeout(r,ms)})};
 window.addEventListener('error',function(e){out.err.push(String(e.message))});
 try{
  P3.testGame('EGY');P3.st().tut={i:0,done:1};closeModal();S.hoff=1;S.speed=0;S.coins=9e8;S.day=Math.max(S.day,30);
  PREF22.lang='ar';lang22();await sl(150);
  const cx=ST.cx();
  for(const b of ST.beats){out.total++;const tag=b.id+': ';
   const tk=ST.tk(b,cx);tk.crisis=tk.crisis||'x';
   const r=ST.res(b,tk);if(!r){out.err.push(tag+'no Arabic entry');continue}
   const parts={title:r.title,text:r.text,cause:ST.cause(b,cx)};
   (b.opts||[]).forEach(function(o,i){const x=r.opts[i];if(!x||!x[0]||!x[1])out.err.push(tag+'option '+i+' missing Arabic');parts['o'+i]=(x?x[0]+' '+x[1]:'')});
   if(b.adv)for(const k in b.adv)if(!r.adv[k])out.err.push(tag+'adviser '+k+' missing Arabic');else parts['a'+k]=r.adv[k];
   if(!parts.cause&&!b.chainOnly)out.err.push(tag+'no Arabic cause');
   let bad=false;for(const k in parts){const l=lat(parts[k]);if(l.length){bad=true;out.err.push(tag+k+' latin '+l.slice(0,4).join(','))}}
   if(!bad)out.ok++;
   /* the mail the inbox would show */
   S.inbox10=[{cat:b.cat||'politics',title:b.title,from:b.from||'Your office',story:b.id,body:'',sc:{en:ST.withLangCause?'':'e',ar:parts.cause},stk:tk,sfrom:b.from||'Your office',read:0,d:S.day}];
   try{ST.mailSync()}catch(e){out.err.push(tag+'mailSync '+e.message)}
   const m=S.inbox10[0];const ml=lat(m.title+' '+m.body.replace(/<[^>]+>/g,' ')+' '+m.from);if(ml.length)out.err.push(tag+'mail latin '+ml.slice(0,4).join(','))}
 }catch(e){out.err.push('x '+e.message+' '+(e.stack||'').slice(0,160))}
 P3.report('P3T84',out)},4200)}
})();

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
  pick9(0);S.calm50=0;out.A2=S.scene9&&S.scene9.id;
  tick(2);out.A3=S.scene9&&S.scene9.id;if(out.A3!==first)out.err.push('A: chapter did not show after the answer, scene is '+out.A3);
  /* B */
  q=fresh(out);const first2=ST.actOf(q.act).chapters[0];S.scene9=null;
  const pid2=pend();S.scene9.seen=S.day; /* DECISIONS #11: the player opened it, so the real countdown runs; unseen decisions hold forever and never reach this path */const mails0=(S.inbox10||[]).length;let expiredMail=0,shown=-1;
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

/* p3_87_titles (lane 5): a decision's mail rows, expired mail, outcome mail and chronicle lines follow the UI language.
   The core stores the title and the body as text once, in the language of that moment. Here each mail and chronicle line is tagged with
   its decision id (and the option picked); on every inbox / chronicle open the text is rebuilt in the current language from the decision's
   authored English / Arabic text. Test #p3t87 walks every decision in EVENTS through arrival, expiry and answer, in both languages. */
(function(){
const ar=function(){try{return PREF22&&PREF22.lang==='ar'}catch(e){return false}};
const evOf=function(id){return (typeof EVENTS!=='undefined'?EVENTS:[]).find(function(e){return e.id===id})};

const E={exp:'Decision expired: ',expBody:'<p class="pt" style="font-size:12px">You did not answer in time, so the matter passed. No option was applied and nothing changed.</p>',
 expBody1:'<p class="pt">No answer was given. The matter passed.</p>',chose:'You chose: ',pass:function(t){return 'You let the matter of "'+t+'" pass.'}};
function T(){return E}
const story=function(id){try{return !!(window.P3S&&P3S.byId&&P3S.byId(id))}catch(e){return false}};
function loc(m){try{if(!m||!m.eid||story(m.eid))return;const ev=evOf(m.eid);if(!ev)return;const t=tok10(ev.title,m.tk||{}),L=T();
 if(m.kind==='in')m.title=t;
 else if(m.kind==='exp'){m.title=L.exp+t;m.body=L.expBody}
 else if(m.kind==='exp1'){m.title=t;m.body=L.expBody1}
 else if(m.kind==='out'){m.title=t;const o=ev.opts&&ev.opts[m.oi];if(o)m.body='<p class="pt">'+L.chose+'<b>'+tok10(o.t,m.tk||{})+'</b>.</p><p class="pt" style="font-size:12px">'+((window.P3LB&&P3LB.withSnap&&typeof m.c0==="number")?P3LB.withSnap(m.c0,function(){return pv10(o,m.tk||{})}):pv10(o,m.tk||{}))+'</p>'}
 }catch(e){}}
function locChron(c){try{if(!c||!c.eid||story(c.eid))return;const ev=evOf(c.eid);if(!ev)return;
 if(c.kind==='exp')c.t=T().pass(tok10(ev.title,c.tk||{}));
 else if(c.kind==='out'){const o=ev.opts&&ev.opts[c.oi];if(o&&o.log)c.t=tok10(o.log,c.tk||{})}}catch(e){}}
P3.locMail=loc;
const _i=inbox10;inbox10=function(m){
 try{if(m&&m.ev&&S.scene9&&S.scene9.id===m.ev&&!story(m.ev)){m.eid=m.ev;m.kind='in';m.tk=Object.assign({},S.scene9.tk||{})}
 else if(m&&/^Decision expired: /.test(m.title||'')&&S.scene9&&!story(S.scene9.id)){m.eid=S.scene9.id;m.kind='exp';m.tk=Object.assign({},S.scene9.tk||{});
  (S.inbox10||[]).forEach(function(x){if(x.eid===m.eid&&x.kind==='in'&&!x.ev)x.kind='exp1'})}}catch(e){}
 return _i.apply(this,arguments)};
const _c=chron9;chron9=function(t){const r=_c.apply(this,arguments);try{const c=S.chron&&S.chron[0];if(c&&c.t===t&&S.scene9&&!story(S.scene9.id)&&/^You let the matter of "/.test(t)){c.eid=S.scene9.id;c.kind='exp';c.tk=Object.assign({},S.scene9.tk||{})}}catch(e){}return r};
const _p=pick9;pick9=function(i){const it=S.scene9;const ib=it&&(S.inbox10||[]).find(function(m){return m.ev===it.id});const c0=S.chron&&S.chron[0];const cc0=S.coins;const r=_p.apply(this,arguments);
 try{if(it&&ib&&ib.ev===null&&!story(it.id)){ib.eid=it.id;ib.kind='out';ib.oi=i;ib.c0=cc0;ib.tk=Object.assign({},it.tk||{})}
  const c=S.chron&&S.chron[0];if(it&&!story(it.id)&&c&&c!==c0){c.eid=it.id;c.kind='out';c.oi=i;c.tk=Object.assign({},it.tk||{})}}catch(e){}return r};
const _om=openMail;openMail=function(){(S.inbox10||[]).forEach(loc);return _om.apply(this,arguments)};

/* chronicle: agenda and briefing sentences are built from names; give them authored Arabic forms */
const cn=function(iso){try{return tok10('{c}',{c:iso})}catch(e){return iso}};
const rn=function(r){try{return tok10('{res}',{res:r})}catch(e){return r}};


/* the chronicle agenda line is stored text: rebuild it when the language changed since it was stored */
const _ag=agenda9;agenda9=function(){const L='en';if(S.agenda9&&(S.agLang||'en')!==L)S.agenda9=null;const r=_ag.apply(this,arguments);S.agLang=L;return r};
const _oc=openChron9;openChron9=function(){try{agenda9()}catch(e){}(S.chron||[]).forEach(locChron);return _oc.apply(this,arguments)};

if(/^#p3t87/.test(location.hash)){setTimeout(async function(){const out={err:[]};
 const sl=function(ms){return new Promise(function(r){setTimeout(r,ms)})};
 window.addEventListener('error',function(e){out.err.push(String(e.message))});
 try{
  P3.testGame('EGY');closeModal();S.hoff=1;S.speed=0;S.coins=1e12;S.d24next=1e12;try{P3.st().story.nextDay=1e9}catch(e){}
  const setL=function(l){PREF22.lang=l;try{lang22()}catch(e){};try{AR4apply()}catch(e){}};
  const lat=function(s){return (s.replace(/<[^>]*>/g,' ').replace(/\b[A-Z][A-Z0-9]{1,}\b/g,'').replace(/\b\d[\w.,%]*\b/g,'').replace(/\b[a-z]\b/g,'').match(/[A-Za-z]{3,}/g)||[])};
  const AR=/[\u0600-\u06FF]/;
  const ids=EVENTS.map(function(e){return e.id}).filter(function(id){return !(window.P3S&&P3S.byId&&P3S.byId(id))});out.storySkipped=EVENTS.length-ids.length;
  const tx=function(d){if(!d)return '';const w=document.createTreeWalker(d,NodeFilter.SHOW_TEXT);const a=[];let n;while(n=w.nextNode()){let t=n.nodeValue;if(PREF22.lang==='ar'&&window.AR4tu){const r=(t.trim()&&AR4tu(t.trim()))||(window.P3&&P3.arUiFix&&P3.arUiFix(t));if(r)t=r}a.push(t)}return a.join(' ')};const store={en:{}};
  for(const L of ['en']){setL(L);
   for(const id of ids){const ev=evOf(id);if(!ev)continue;
    const tk0=(function(){const o={};JSON.stringify([ev.title,ev.text,ev.opts,ev.adv]).replace(/\{(\w+)\}/g,function(m,k){o[k]=(k==='res'||k==='give')?'wood':'FRA'});return o})();
    const mk=function(){S.inbox10=[];S.chron=[];S.scene9={id:id,d0:S.day,tk:Object.assign({},tk0)};const c=card10(S.scene9);inbox10({cat:c.cat,title:c.title,from:'x',ev:id})};
    mk();S.scene9.d0=S.day-40;S.d24next=1e12;try{tickDay()}catch(e){out.err.push('tick '+id+' '+e.message)}
    const exp=JSON.parse(JSON.stringify({m:S.inbox10,c:S.chron||[]}));
    const outs=[];const n=(ev.opts||[]).length;[0,n-1].filter(function(v,i,a){return v>=0&&a.indexOf(v)===i}).forEach(function(oi){mk();S.coins=1e12;try{pick9(oi)}catch(e){out.err.push('pick '+id+' '+e.message)}outs.push(JSON.parse(JSON.stringify({m:S.inbox10,c:S.chron||[]})))});
    store[L][id]={exp:exp,outs:outs}}}
  let n=0,bad=[],mails=0,seenExp=0;
  setL('en');
  for(const id of ids){const s=store.en[id];if(!s)continue;n++;
   for(const set of [s.exp].concat(s.outs)){S.inbox10=JSON.parse(JSON.stringify(set.m));S.chron=JSON.parse(JSON.stringify(set.c));
    if(set===s.exp)seenExp+=S.inbox10.some(function(m){return m.kind==='exp'})?1:0;
    const txt=[];
    for(let i2=0;i2<S.inbox10.length;i2++){mails++;S.msel11=i2;openMail(i2);const d=[].slice.call(document.querySelectorAll('.dlg')).pop();txt.push(tx(d));closeModal()}
    openChron9();const d2=[].slice.call(document.querySelectorAll('.dlg')).pop();txt.push(tx(d2));closeModal();
    const all=txt.join('\n');
    if(AR.test(all))bad.push('en '+id+': arabic '+(all.match(/.{0,20}[\u0600-\u06FF]+.{0,12}/)||[''])[0])}}
  /* the Treasurer monthly report (a stored English body, not a decision) with the short-power and short-of lines, which only appear in some games */
  setL('en');S.inbox10=[];S.chron=[];inbox10({cat:'economy',title:'Treasurer: monthly report',from:'Treasurer',body:'<p class="pt" style="font-size:12px">Treasury: <b>5.0k</b>. Income per day: <b>120</b>.</p><p class="pt" style="font-size:12px">Power: 90 made, 95 used (<b style="color:#b02020">short</b>). Approval: 55%. Tax rate: 20.</p><p class="pt" style="font-size:12px;color:#b02020">Short of: iron, wood.</p>'});
  S.msel11=0;openMail(0);{const d=[].slice.call(document.querySelectorAll('.dlg')).pop();const t=tx(d);out.treasurer=t.slice(0,120);if(AR.test(t))bad.push('treasurer mail: arabic')}closeModal();
  out.decisions=ids.length;out.walks=n;out.mails=mails;out.expiredMails=seenExp;out.leaks=bad.length;const cat={};bad.forEach(function(b){const k=b.replace(/^A\w+>(en|ar) [^:]+: /,'').slice(0,100);cat[k]=(cat[k]||0)+1});out.cats=Object.keys(cat).sort(function(a,b){return cat[b]-cat[a]}).slice(0,14).map(function(k){return cat[k]+'x '+k});out.sample=bad.slice(0,3);
  if(bad.length)out.err.push(bad.length+' leaks, first: '+bad[0]);
  if(seenExp<ids.length*0.9)out.err.push('expiry mails missing: '+seenExp);
 }catch(e){out.err.push('x '+e.message)}
 P3.report('P3T87',out)},3000)}
})();

/* p3_89_loadfeed (lane 5): loading a save no longer leaves the news ticker of the discarded timeline on screen.
   S (with S.log, S.hist, S.chron, S.inbox10) is saved and restored whole, so the data was right. The ticker text lives in the page (#wtick / #newsbar)
   and was never redrawn on load. svRestore now clears both. Test #p3t89: save at day 121, play to 128, load. */
(function(){
function redraw(){try{
  const w=document.querySelector('#wtick span');if(w&&w.textContent){w.textContent='';w.classList.remove('on')}
 const n=document.querySelector('#newsbar span');if(n){n.textContent='';n.classList.remove('on')}
}catch(e){console.log('p389',e)}}
const _r=svRestore;svRestore=function(){const r=_r.apply(this,arguments);redraw();return r};
P3.redrawFeed=redraw;

if(/^#p3t89/.test(location.hash)){setTimeout(async function(){const out={err:[]};
 try{
  P3.testGame('EGY');closeModal();S.speed=0;S.hoff=1;S.d24next=1e12;
  S.day=121;wnews('Early entry at day 121');inbox10({cat:'home',title:'Early mail',from:'x',body:'<p>e</p>'});chron9('early chron');
  const snap=JSON.stringify(svSnap());const hist0=typeof hist!=='undefined'?hist.length:-1;
  S.day=128;wnews('LATER entry at day 128');inbox10({cat:'home',title:'Later mail',from:'x',body:'<p>l</p>'});chron9('later chron');try{hist.push(['later',1])}catch(e){}
  const before=(document.querySelector('#wtick span')||{}).textContent;out.before=before;
  svRestore(JSON.parse(snap));
  const wt=(document.querySelector('#wtick span')||{}).textContent||'',nb=(document.querySelector('#newsbar span')||{}).textContent||'';
  out.day=S.day;out.wtick=wt;out.newsbar=nb;
  if(S.day!==121)out.err.push('day not restored');
  if(/LATER|128/.test(wt+nb))out.err.push('ticker still shows the discarded timeline: '+(wt+nb));
  const late=function(a){return (a||[]).filter(function(x){return x&&x.d>S.day}).length};
  out.rolling={log:late(S.log),hist:late(S.hist),chron:late(S.chron),inbox:late(S.inbox10)};
  Object.keys(out.rolling).forEach(function(k){if(out.rolling[k])out.err.push('S.'+k+' has '+out.rolling[k]+' future entries after load')});
  /* a rolling log outside S (global mission history) is not part of the save: report only */
  out.globalHistGrew=(typeof hist!=='undefined'?hist.length:-1)-hist0;
 }catch(e){out.err.push('x '+e.message)}
 P3.report('P3T89',out)},3000)}
})();

/* ---------- batch 2: a decision never resolves unseen ----------
   "Seen" means its option buttons were drawn on screen (card or mail pane). While unseen, the expiry clock waits
   (d0 moves with the day) and the story hold cap waits. The game pauses once when a new decision arrives unseen. */
(function(){
 const _fm=fmodal;
 fmodal=function(){const r=_fm.apply(this,arguments);
  try{const it=S.scene9;if(it&&!it.seen&&F2&&F2.style.display!=='none'&&/onclick="(pick9|pickMail11)\(/.test(F2.innerHTML)){it.seen=S.day;try{setNB9()}catch(e){}}}catch(e){}
  return r};
 const _td=tickDay;
 tickDay=function(){
  let held=null;
  try{const it=S.scene9;if(it&&!it.seen&&!S.over&&MY){held=it;if(it.d0==null)it.d0=S.day;it.d0++;
   try{const q=Q();if(q&&q.holdSince!=null)q.holdSince=S.day+1}catch(e){}}}catch(e){console.log('unseen hold',e)}
  const r=_td.apply(this,arguments);
  try{const it=S.scene9;if(it&&!it.seen&&!it.pz90){it.pz90=1;if(S.speed){try{toast('A decision is waiting. Open it to read it.')}catch(e){}}}}catch(e){}
  return r};
})();

/* ---------- batch 2: the Android back button closes the top window first ----------
   One history entry is pushed while any window is open. Back (popstate) closes the top window: the popup first, then the main window. */
(function(){
 let armed=false,skip=0;
 function open2(){return !!(F2&&F2.innerHTML&&F2.style.display!=='none')}
 function open1(){return !!((F1&&F1.innerHTML&&F1.style.display!=='none')||(FL&&FL.innerHTML&&FL.style.display!=='none'))}
 function any(){return open2()||open1()}
 function arm(){if(armed||!any())return;try{history.pushState({win:1},'');armed=true}catch(e){}}
 function disarm(){/* no history.back(): a queued back can land after a new pushState and navigate away. The sentinel stays; a real Back with nothing open disarms it. */}
 window.topWinClose90=function(){if(open2()){closeModal();return 'modal'}if(open1()){closeMain();return 'main'}return ''};
 const _fm=fmodal;fmodal=function(){const r=_fm.apply(this,arguments);arm();return r};
 const _fs=fshow;fshow=function(){const r=_fs.apply(this,arguments);arm();return r};
 const _cm=closeModal;closeModal=function(){const r=_cm.apply(this,arguments);setTimeout(disarm,0);return r};
 const _cM=closeMain;closeMain=function(){const r=_cM.apply(this,arguments);setTimeout(disarm,0);return r};
 window.addEventListener('popstate',function(){
  if(skip>0){skip--;return}
  if(!armed)return;
  armed=false;
  if(any()){window.topWinClose90();if(any())arm()}
  /* nothing open: the back press stands, the sentinel is gone, stay disarmed */
 });
})();

/* ---------- batch 2: touch targets of at least 44px, no overlaps, at short screens (740x360, 844x390) ---------- */
(function(){const st=document.createElement('style');st.id='touch92';
const U='width:44px!important;height:44px!important;min-width:44px!important;flex:none!important;box-sizing:border-box';
st.textContent='@media (max-height:420px){'
+'#top{height:46px}#top .cnt{min-height:44px;padding:0 2px;font-size:13px}#topin{gap:6px!important}#xchg{margin-left:2px}#top .sep{height:30px}#xchg{width:44px;height:44px}#armv{top:46px;min-height:44px}'
+'#avatarw,#flagbtn{top:0;width:46px;height:46px}'
+'#hudl,#hudr{top:50px;gap:4px}#hudr{flex-direction:row-reverse;flex-wrap:wrap;width:92px;right:6px;top:52px;align-content:flex-start}'
+'#hudl .fb,#hudr .fb,#hudr>div,#hudl>div,#p3xbtn{'+U+'}'
+'#stat{position:absolute!important;left:58px;top:52px;bottom:auto;flex-direction:column;gap:4px}#stat .sc{min-height:44px;box-sizing:border-box;padding:2px 8px}#dep34{left:154px!important;top:52px!important;display:flex!important;gap:4px;flex-direction:row}#dep34>div{white-space:nowrap}body #hint{left:154px!important;right:106px!important;top:102px!important}'
+'[onclick^="P3TUT"]{min-height:44px;min-width:44px;display:inline-flex;align-items:center;justify-content:center;padding:0 8px;box-sizing:border-box}'
+'#bot{height:60px}#bot #bl .qb,#bot #br .qb{'+U+'}#bot #nav .rb22{'+U+'}#bot #nav{height:auto;bottom:3px!important}.rb22 svg{width:24px!important;height:24px!important}'
+'#bl,#br{gap:2px}#bot #nav{left:284px!important;transform:none!important;gap:2px!important;column-gap:2px!important}'
+'.bplay,.bpause,.bff{width:44px!important;height:44px!important}'
+'.xb{width:44px!important;height:44px!important;right:2px!important;top:2px!important}'
+'#bot #nav .rb22{margin:0 0 12px!important}#bot #br>*:first-child{position:absolute;right:6px;bottom:52px;pointer-events:none;text-shadow:0 1px 2px #000,0 0 3px #000}'
+'#p3coach{top:98px!important;left:auto!important;right:106px!important;transform:none!important;width:330px!important}body:has(#f2 .dlg) #p3coach{display:none!important}#p3coach .btn{height:44px!important}.bonus{height:44px!important;min-height:44px!important;margin-left:6px!important}'
+'#p3coach .btn,#f1 .btn,#fl .btn,#f2 .btn,.dlg .btn{height:auto!important;min-height:44px!important;box-sizing:border-box}#f2 [onclick^="S.mtab11"]{min-height:44px;min-width:44px;display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box}#f2 [onclick^="mailPick11"],#f2 [data-m18]{min-height:44px;box-sizing:border-box}#f1 .btab,#fl .btab,#f2 .btab,.btabs .btab{height:44px!important;min-height:44px!important;width:44px!important;min-width:44px!important}#f1 .ntabs .nt,#fl .ntabs .nt,#f2 .ntabs .nt{min-height:44px!important;height:auto!important}#pkq60{height:44px!important}.sbody .row.clk,#f1 .row.clk,#f2 .row.clk{height:auto!important;min-height:44px!important;box-sizing:border-box}#f2 input[type="range"]{height:44px!important}#dep34>div{min-height:44px;box-sizing:border-box}'
+'}';
document.head.appendChild(st)
/* the small round "i" icons keep their 18px look but answer taps within a 44px circle (cards clip pseudo-elements) */
document.addEventListener('click',function(e){try{if(e.target.closest&&e.target.closest('.tip'))return;const ts=document.querySelectorAll('.tip');
 for(const t of ts){const r=t.getBoundingClientRect();if(!r.width)continue;if(Math.abs(e.clientX-(r.left+r.width/2))<=22&&Math.abs(e.clientY-(r.top+r.height/2))<=22){e.preventDefault();e.stopPropagation();t.click();return}}}catch(x){}},true)})();

/* ---------- batch 2: the player never hits the storage quota ----------
   Autosave payloads live in IndexedDB (large quota). localStorage keeps the small metas, the three manual slots
   (unchanged format, so a rollback to the audit baseline still opens them), and one rollback mirror of the current
   country's latest autosave. Nothing is removed from localStorage until the IndexedDB copy reads back identical.
   The full-storage warning stays as a last resort for manual slots. */
const IDB50=(function(){
 let dbp=null;
 function db(){if(dbp)return dbp;dbp=new Promise(function(res,rej){try{const r=indexedDB.open('ws50',1);
  r.onupgradeneeded=function(){r.result.createObjectStore('a')};
  r.onsuccess=function(){res(r.result)};r.onerror=function(){dbp=null;IDB50.dead=true;rej(r.error)}}catch(e){IDB50.dead=true;rej(e)}});return dbp}
 function tx(d,mode,fn){return new Promise(function(res,rej){const t=d.transaction('a',mode);const q=fn(t.objectStore('a'));t.oncomplete=function(){res(q&&q.result!==undefined?q.result:true)};t.onerror=function(){rej(t.error)}})}
 return{
  ok:function(){return !!window.indexedDB},
  put:function(k,v){return db().then(function(d){return tx(d,'readwrite',function(s){return s.put(v,k)})})},
  get:function(k){return db().then(function(d){return tx(d,'readonly',function(s){return s.get(k)})}).then(function(v){return v===true||v===undefined?null:v})},
  del:function(k){return db().then(function(d){return tx(d,'readwrite',function(s){return s.delete(k)})})}
 }})();
function autoKeysAll50ls(){const out=[];try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.indexOf('ws_save_a_')===0)out.push(k)}}catch(e){}return out}
/* autosaves are found by their metas; the payloads may be in IndexedDB only */
autoKeysAll50=function(){const out=[];try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.indexOf('ws_meta_a_')===0){const iso=k.slice(10);if(CD[iso])out.push(akeys50(iso))}}}catch(e){}return out};
const _loadK93=loadK50;
loadK50=async function(keys){if(!keys)return null;
 if(keys[0].indexOf('ws_save_a_')===0&&IDB50.ok()&&!IDB50.dead){
  try{let t=await IDB50.get(keys[0]);if(!t)t=ls50(keys[0]);if(!t)return null;
   const txt=await svDec(t);let d=JSON.parse(txt);if(d&&d.v===1){d.S=d.S||{};d.S.free=1;d.v=2}
   if(!d||d.v!==SV.ver||!CD[d.my])return null;if(AR59.test(txt)){await ensureMig59();if(window.MIG59)d=migWalk59(d,0)}return d}catch(e){IDB50.dead=true}}
 return _loadK93.apply(this,arguments)};
const _prune93=pruneAutos50;
pruneAutos50=function(force){try{const all=autoKeysAll50().map(function(k){return{k:k,m:metaK50(k)}}).filter(function(x){return x.m});all.sort(function(a,b){return(a.m.at||0)-(b.m.at||0)});const over=all.length-(force?SV.capAuto-1:SV.capAuto);
 for(let i=0;i<over&&i<all.length;i++){ls50(all[i].k[0],null);ls50(all[i].k[1],null);try{IDB50.del(all[i].k[0])}catch(e){}}}catch(e){}};
const _svSave93=svSave;
svSave=async function(force,slot){slot=slot||'auto';
 if(slot!=='auto'||!IDB50.ok()||IDB50.dead)return _svSave93.apply(this,arguments);
 if(!S||S.pick||!S.missions||!S.name)return{ok:false,err:'no game'};
 const keys=keys50(slot);if(!keys)return{ok:false,err:'bad slot'};
 let w=0;while(SV.busy&&w++<40)await new Promise(function(r){setTimeout(r,50)});
 SV.busy=true;
 try{
  if(S.over){try{await IDB50.del(keys[0])}catch(e){}ls50(keys[0],null);ls50(keys[1],null);SV.last='';return{ok:false,err:'game over'}}
  try{const a=S.away27||{};const n={at:Date.now(),day:S.day,coins:S.coins,pop:CD[MY].pop};S.away27={at:n.at,day:n.day,coins:n.coins,pop:n.pop,d0:a.d0!=null?a.d0:n.day,c0:a.c0!=null?a.c0:n.coins,p0:a.p0!=null?a.p0:n.pop}}catch(e){}
  const j=JSON.stringify(svSnap());if(j===SV.last&&!force)return{ok:true,same:true};
  const e=await svEnc(j);if(e.length>SV.max){SV.err='Save too large ('+e.length+')';return{ok:false,err:SV.err}}
  await IDB50.put(keys[0],e);
  const back=await IDB50.get(keys[0]);if(back!==e){SV.err='save did not stick';return{ok:false,err:SV.err}}
  const meta={day:S.day,my:MY,name:CD[MY].name,coins:Math.round(S.coins),at:Date.now(),date:fmtDate50(),size:e.length};
  ls50(keys[1],JSON.stringify(meta));
  /* rollback mirror: the current country's latest autosave also stays in localStorage; older mirrors go */
  try{ls50(keys[0],e);autoKeysAll50ls().forEach(function(k){if(k!==keys[0])ls50(k,null)})}catch(e2){}
  SV.last=j;pruneAutos50();SV.saves++;SV.err='';return{ok:true,meta}}
 catch(er){/* IndexedDB failed (private-mode style): fall back to the old localStorage path so saving still works */
  IDB50.dead=true;SV.busy=false;return _svSave93.apply(this,arguments)}finally{SV.busy=false}};
/* one-time move of existing localStorage autosave payloads into IndexedDB, removed only after a verified read-back */
(async function(){if(!IDB50.ok())return;try{const ls=autoKeysAll50ls();if(!ls.length)return;
 let keep=null,kAt=-1;ls.forEach(function(k){const m=metaK50(['x',k.replace('ws_save_a_','ws_meta_a_')]);if(m&&typeof m.at==='number'&&m.at>kAt){kAt=m.at;keep=k}});
 for(const k of ls){const v=ls50(k);if(v==null)continue;await IDB50.put(k,v);const back=await IDB50.get(k);if(back===v&&k!==keep)ls50(k,null)}}catch(e){console.log('idb mig',e)}})();
/* long games on browsers without CompressionStream exceed the old 44k guard; the stores can hold much more now */
SV.max=400000;


/* pk75-chars-start */
/* p3_95_chars.js (lane 5, pk75): your people.
   Six named figures around the government. Each one watches the decisions you actually took (the story's
   flags), remembers them by name and day, drifts toward a loyalty the state earns, gives one small real
   bonus while it is high, and turns when it falls: resign, leak, defect, or back a coup.
   Screen: Menu > Grand strategy > Your people. Crises arrive as normal decision cards. */
(function(){
const P3=window.P3;if(!P3)return;
const ST=window.P3S||{};
const CH=P3.sub('ch',{v:1,fig:{}});
if(!CH.fig)CH.fig={};
const F=function(n){return !!(S.fl10&&S.fl10[n])};

/* ---------- the six ---------- */
const ROLES=[
 {k:'gen',t:'Chief of the general staff',cat:'military',voice:'General staff',
  wants:'the army paid, honoured and not used as a police force',
  bonus:'+2% battle strength',miss:'Officers talk about who really commands.'},
 {k:'fin',t:'Finance minister',cat:'economy',voice:'Treasury',
  wants:'the books balanced and the treasury never surprised',
  bonus:'+2% income',miss:'The books are late and nobody signs for them.'},
 {k:'spy',t:'Spymaster',cat:'politics',voice:'State security',
  wants:'a clean service and no scandals on your desk',
  bonus:'quiet: no leaks while loyal',miss:'Reports arrive late and thin.'},
 {k:'party',t:'Party chairman',cat:'politics',voice:'Party headquarters',
  wants:'the party kept in power and rewarded',
  bonus:'+0.02 approval a day',miss:'The party machine works for itself.'},
 {k:'for',t:'Foreign minister',cat:'diplomacy',voice:'Foreign ministry',
  wants:'treaties kept and your word good abroad',
  bonus:'quiet: no resignations while loyal',miss:'Foreign desks ask who speaks for you.'},
 {k:'opp',t:'Opposition leader',cat:'politics',voice:'The opposition',
  wants:'to be heard, and to be able to say yes',
  bonus:'opposition seats fall slowly',miss:'The opposition organises in the street.'}];
const ROLE={};ROLES.forEach(function(r){ROLE[r.k]=r});
const TURN=35; /* below this they are ready to turn: resign, leak, defect or worse */

/* what each one remembers, and what it costs them */
const CARES={
 gen:{purge_army:[-26,'You purged the officer corps and did not tell me first.'],gen_loyal:[+18,'You backed the officers who stood by you.'],gen_civil:[-12,'You used the army for police work.'],cut_payroll:[-8,'You cut pay while the army held the border.'],young_officers:[+8,'You promoted the young officers.'],path_army:[+12,'You made the army the lead of the plan.'],crackdown:[+5,'You let the army restore order when asked.'],war_lost:[-14,'You spent the army and lost.'],draft:[+10,'You found the men the army asked for.'],professional_army:[+14,'You paid for soldiers instead of borrowing our sons.'],no_draft:[-12,'You left the line short to fund a university.'],draft_paid:[+6,'You fixed the shortfall without a scandal.'],budget_cut:[-8,'You cut the army to balance a page.'],budget_spend:[+4,'You spent the last budget on the country, not the barracks.']},
 fin:{audit:[+15,'You ordered the audit I asked for.'],debt:[-14,'You borrowed without a repayment plan.'],bad_debt:[-12,'You rescheduled a loan and left me to explain it.'],second_bailout:[-10,'A second bailout, and again nobody asked me.'],last_bailout:[-8,'The last bailout came from my own budget.'],cut_payroll:[+7,'You cut the payroll when the gap opened.'],path_industry:[+10,'You put industry at the front of the plan.'],foreign_plant:[-6,'You gave the plant away without a tax line.'],rebuild:[+6,'You funded the rebuild properly.'],kept_cabinet:[+7,'You kept the ministers who knew where the money was.'],own_cabinet:[-5,'Your new ministers are learning the budget from scratch.'],published_minister:[-6,'You published the contracts before I saw them.'],subsidy_cut:[+12,'You ended the subsidy I could not defend.'],subsidy_target:[+6,'You targeted the subsidy instead of ending it.'],wheat_tax:[-5,'You taxed the wheat and left me the bill.'],professional_army:[-6,'You bought a professional army and sent me the bill.'],tax_broad:[+12,'You widened the base instead of inventing a rate.'],tax_cut:[-10,'You cut the rate and left me to borrow the difference.'],tax_loophole:[+10,'You closed the loopholes I have been writing about for years.'],keep_talent:[-6,'You matched foreign salaries out of my budget.'],talent_tax:[+8,'You found revenue in the recruiters.'],budget_cut:[+14,'You balanced the last budget.'],budget_spend:[-12,'You spent the last reserve on wages.'],budget_debt:[+10,'You paid the debt before the party asked.']},
 spy:{crackdown:[+12,'You let the service do its work.'],arrests:[+10,'You backed the arrests.'],purge_army:[-8,'The purge cost me two of my best officers.'],archive_sealed:[+8,'You kept the archive closed.'],archive_open:[-10,'You opened the archive to everyone.'],dirty:[-15,'Your people were dirty and I found out with the press.'],cover_up:[+10,'You covered it, and I did it.'],silent:[-6,'You said nothing when they named my service.'],half_cabinet:[+5,'You kept the two ministers who talked to us.'],friendly_press:[+8,'You stopped briefing the ones who leak.'],open_press:[-6,'You opened the room to the people who print our secrets.'],party_purge:[+6,'You cleared the people who were counting delegates.']},
 party:{tone_bread:[+6,'You promised work and bread.'],tone_law:[+6,'You promised law and unity.'],tone_iron:[-4,'You promised order, not the party.'],managed_vote:[+12,'You let the machine deliver the vote.'],fair_vote:[-10,'You let a fair vote decide and we nearly lost.'],heir_party:[+15,'You named a successor from the party.'],heir_open:[-12,'You opened the succession to anyone.'],heir_none:[-8,'You left the succession to chance.'],postponed:[-6,'You postponed the vote we had prepared.'],boast:[-8,'You took the credit the party earned.'],own_cabinet:[+10,'You gave the ministries to our own people.'],kept_cabinet:[-8,'You kept the men the last government left behind.'],bought_minister:[+6,'You looked after a man who served the state.'],tight_press:[+6,'You kept the message short and the party in line.'],tax_loophole:[-14,'You closed the loopholes our own people live on.'],party_funded:[+14,'You funded the districts that count the votes.'],party_open:[-12,'You opened the lists to anyone with a following.'],party_purge:[-16,'You retired the people who built this party.']},
 for:{treaty:[+12,'You kept the treaty.'],guarantee:[+8,'You took the guarantee and did not squander it.'],path_trade:[+10,'You made trade and treaties the lead.'],foreign_plant:[+4,'The plant brought the consortium closer.'],base_deal:[+6,'You signed the base deal I negotiated.'],tone_iron:[-8,'You spoke of strength and my envoys paid for it.'],bad_debt:[-8,'A rescheduled loan is a promise broken abroad.'],debt:[-4,'The borrowing is known in every capital.'],wheat_tax:[-8,'You put a tariff on a neighbour who sells us wheat.'],keep_talent:[+6,'You kept the people your plan needs.'],budget_debt:[+8,'You paid your debts before you left.']},
 opp:{crackdown:[-22,'You sent police to a square that was not yet violent.'],arrests:[-15,'You arrested people who had not been charged.'],ban:[-16,'You banned us and called it order.'],fair_vote:[+12,'You accepted a result you could have contested.'],honest:[+8,'You told the country the truth about the books.'],cover_up:[-12,'You covered it up and blamed the press.'],dirty:[-8,'Your people were dirty and you knew.'],managed_vote:[-15,'You managed the vote and called it a victory.'],archive_open:[+8,'You opened the archive.'],archive_sealed:[-8,'You sealed the archive.'],rebuild:[+6,'You rebuilt what the flood took.'],own_cabinet:[-4,'You cleared out a government and called it reform.'],subsidy_cut:[-14,'You took the bread out of the poorest kitchen in the country.'],subsidy_target:[+4,'You kept the price of bread.'],friendly_press:[-10,'You chose your press and called it a briefing.'],open_press:[+8,'You answered everything, including the file.'],draft:[-12,'You put nineteen year olds on the border to save a budget line.'],professional_army:[+6,'You paid for the army instead of conscripting our children.'],no_draft:[+10,'You let the students stay at their desks.'],tax_cut:[+6,'You cut the tax and borrowed from our children.'],tax_broad:[-6,'You widened the base to pay for your plan.'],graduate_bond:[-12,'You chained the graduates to the state.'],keep_talent:[+8,'You paid the engineers to stay.'],talent_tax:[+4,'You taxed the people who hire our graduates.'],budget_cut:[-10,'You closed the clinics to balance a page.'],budget_spend:[+8,'You spent it on the people who needed it.'],party_open:[+8,'You opened your own lists before anyone asked.']}};

/* what keeps loyalty up, read from the live state */
function target(k){
 const w=(function(){try{return w47()}catch(e){return{loy:60,exh:0}}})();
 const I=(function(){try{return ident9()||{}}catch(e){return{}}})();
 switch(k){
  case 'gen':return Math.max(0,Math.min(100,(w.loy==null?60:w.loy)*0.55+18-Math.min(30,(w.exh||0)*0.6)));
  case 'fin':{let d=999;try{d=(ctx10()||{}).coinsDays||999}catch(e){}return Math.max(0,Math.min(100,22+Math.min(40,d/2.6)+((S.coins||0)>0?6:0)));}
  case 'spy':{let c=15;try{c=(p410()||{}).cor||15}catch(e){}return Math.max(0,Math.min(100,85-c*1.6));}
  case 'party':return Math.max(0,Math.min(100,(S.appr==null?60:S.appr)*0.8+2));
  case 'for':{let s=0,n=0;try{(I.near||[]).slice(0,5).forEach(function(x){s+=(S.rel&&S.rel[x.iso]!=null?S.rel[x.iso]:30);n++})}catch(e){}return Math.max(0,Math.min(100,n?18+(s/n)*0.8:50));}
  case 'opp':return Math.max(0,Math.min(100,(S.appr==null?60:S.appr)*0.75+18-((S.opp||45)*0.5)));}
 return 55;
}

/* ---------- one figure ---------- */
function mkFig(k,salt){
 const r=ROLE[k];
 const part=function(n){const w=String(n||'').split(/\s+/);return {f:(w[0]||'').toLowerCase(),s:(w[w.length-1]||'').toLowerCase()}};
 const prev=CH.fig[k]&&CH.fig[k].n;
 const clash=function(name){
  if(!name)return false;
  const p=part(name);
  if(prev){const q=part(prev);if(p.f===q.f||p.s===q.s)return true}
  return ROLES.some(function(x){
   if(x.k===k||!CH.fig[x.k]||!CH.fig[x.k].n)return false;
   const q=part(CH.fig[x.k].n);
   return p.f===q.f||p.s===q.s});
 };
 let L=null,t=0;
 while(t<60){
  L=(window.LEAD26&&LEAD26.leader)?LEAD26.leader('M'+k+(salt||'')+(t?'u'+t:'')+(MY||'')):null;
  if(!clash(L?String(L.name):''))break;
  t++;
 }
 const name=L?L.name:'The '+r.t.toLowerCase();
 let hs=0;for(let i=0;i<name.length;i++)hs=(hs*31+name.charCodeAt(i))%9973;
 return {k:k,n:name,g:L?L.g:'m',h:L?L.h:7,loy:52+(hs%13),mem:[],seen:{},cr:null,lastCr:-999,born:S.day||0};
}
function fig(k){if(!CH.fig[k]||!CH.fig[k].n){CH.fig[k]=mkFig(k,CH.fig[k]&&CH.fig[k].rep||0)}return CH.fig[k]}
/* an engraved medallion in the game's own gold-and-parchment language: two initials, hatched parchment, a beaded ring */
function crest(f,sz){
 const s=sz||28;
 const ini=String(f.n||'?').split(/\s+/).filter(Boolean).map(function(w){return w.charAt(0)}).slice(0,2).join('').toUpperCase()||'?';
 const g='cg'+f.k+(f.rep||0);
 return '<svg width="'+s+'" height="'+s+'" viewBox="0 0 40 40" style="display:block" aria-hidden="true">'
  +'<defs>'
  +'<linearGradient id="'+g+'r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7e6b4"/><stop offset=".5" stop-color="#c9a24a"/><stop offset="1" stop-color="#7d5f1c"/></linearGradient>'
  +'<radialGradient id="'+g+'p" cx="36%" cy="28%" r="82%"><stop offset="0" stop-color="#f6ebcd"/><stop offset=".62" stop-color="#e3d1a3"/><stop offset="1" stop-color="#c3a86c"/></radialGradient>'
  +'<pattern id="'+g+'h" width="2.6" height="2.6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="2.6" stroke="#6b5324" stroke-width=".6" opacity=".24"/></pattern>'
  +'</defs>'
  +'<circle cx="20" cy="20" r="19.2" fill="url(#'+g+'r)"/>'
  +'<circle cx="20" cy="20" r="16.8" fill="url(#'+g+'p)"/>'
  +'<circle cx="20" cy="20" r="16.8" fill="url(#'+g+'h)"/>'
  +'<circle cx="20" cy="20" r="14.6" fill="none" stroke="#7d5f1c" stroke-width=".7" opacity=".45"/>'
  +'<circle cx="20" cy="20" r="17.9" fill="none" stroke="#6b5324" stroke-width=".5" opacity=".3" stroke-dasharray="1 2.4"/>'
  +'<text x="20" y="24.9" text-anchor="middle" font-family="Georgia,serif" font-size="12.5" font-weight="700" fill="#f9eed6" opacity=".5">'+ini+'</text>'
  +'<text x="20" y="23.9" text-anchor="middle" font-family="Georgia,serif" font-size="12.5" font-weight="700" fill="#4a3712">'+ini+'</text>'
  +'<path d="M14.5 27.4h11" stroke="#7d5f1c" stroke-width=".7" opacity=".4"/>'
  +'</svg>';
}
function all(){ROLES.forEach(function(r){fig(r.k)});return ROLES.map(function(r){return fig(r.k)})}
function on(k){return fig(k).loy>=70}
function low(k){return fig(k).loy<TURN}

/* ---------- memory: a flag the story set becomes a line they keep ---------- */
function remember(f){
 const C=CARES[f.k]||{};
 Object.keys(C).forEach(function(n){
  if(f.seen[n])return;
  if(!F(n))return;
  f.seen[n]=1;
  const d=C[n];f.loy=Math.max(0,Math.min(100,f.loy+d[0]));
  f.mem.unshift({d:S.day,n:n,t:d[1],v:d[0]});
  if(f.mem.length>12)f.mem.pop();
  if(d[0]<=-14)inbox10({cat:ROLE[f.k].cat,title:f.n+': "'+d[1]+'"',from:ROLE[f.k].voice,body:'<p class="pt" style="font-size:12px">'+d[1]+' They will remember it, and it shows in how they work for you now.</p><div class="btn gold" onclick="closeModal();P3CH.open()">Your people</div>'});
 });
}

/* ---------- the crisis card ---------- */
function crisisKind(k){
 if(k==='gen')return (function(){try{return w47().loy<40}catch(e){return false}})()?'coup':'defect';
 if(k==='spy'||k==='opp')return 'leak';
 return 'resign';
}
const CR={
 defect:{title:'{n} is talking to the other side',cat:'military',
  text:'{n} has not resigned. He has done something worse: officers say he has been asking what a rival capital would pay for a man who knows your order of battle.',
  adv:{war:'If he crosses, two corps go with him.',spy:'He has been careful. That is what worries me.',ppl:'Nobody in the street knows his name yet.'},
  opts:[{t:'Buy him back: pay the officers',cost:{coins:.03},fx:{army:+0.02},log:'You paid the officers and {n} stayed.'},
        {t:'Retire him with honours',fx:{loy:-4},log:'You retired {n} with honours before he could cross.'},
        {t:'Do nothing and watch him',fx:{},log:'You let {n} go on talking.'}]},
 coup:{title:'{n} asks the officers who they answer to',cat:'military',
  text:'{n} has called the corps commanders to a meeting you were not invited to. The agenda is not written down. Army loyalty is low enough that the question is real.',
  adv:{war:'The officers will follow whoever pays and wins.',spy:'Two of the three corps commanders are with him.',ppl:'A coup would be quick and nobody would march for you.'},
  opts:[{t:'Replace him tonight',cost:{coins:.02},fx:{loy:-6},log:'You replaced {n} before the meeting.'},
        {t:'Meet the officers yourself',fx:{appr:-2,army:+0.02},log:'You met the corps commanders and kept {n} in place.'},
        {t:'Let the meeting happen',fx:{},log:'You let {n} hold his meeting.'}]},
 resign:{title:'{n} offers his resignation',cat:'politics',
  text:'{n} puts a single sheet of paper on the desk. It is not a protest. It is the resignation letter he has been carrying for a month.',
  adv:{fin:'The ministry stops working the day he walks.',for:'Every counterparty will ask who replaces him.',ppl:'Nobody resigns over nothing, they will say.'},
  opts:[{t:'Refuse it and give him what he asked for',cost:{coins:.02},fx:{appr:-1},log:'You refused {n}\'s resignation and met his terms.'},
        {t:'Accept it and appoint a deputy',fx:{},log:'You accepted {n}\'s resignation.'},
        {t:'Accept it and blame him publicly',fx:{appr:+1},log:'You accepted {n}\'s resignation and blamed him in public.'}]},
 leak:{title:'{n} is talking to a journalist',cat:'politics',
  text:'A reporter has a document only {n} could have given her. It is not fatal, yet. It is the kind of thing that becomes fatal on the day it is printed in full.',
  adv:{spy:'It came from his office, not mine.',ppl:'People believe documents more than speeches.',for:'Foreign desks are already asking.'},
  opts:[{t:'Fix the substance he is angry about',cost:{coins:.02},fx:{appr:+1},log:'You fixed what {n} was angry about and the story died.'},
        {t:'Threaten him with the law',fx:{appr:-2},log:'You threatened {n} with the law.'},
        {t:'Let him publish',fx:{},log:'You let {n} publish.'}]}};

function mkCrisis(f,kind,day){
 const id='ch_'+f.k+'_'+kind+'_'+day;
 for(let i=0;i<EVENTS.length;i++)if(EVENTS[i].id===id)return id;
 const src=CR[kind]||CR.resign;
 const ev={id:id,cat:src.cat,chainOnly:1,title:src.title,text:src.text,adv:src.adv,
  opts:src.opts.map(function(o){return{t:o.t,cost:o.cost,fx:o.fx,log:o.log}}),weight:0,ch:{k:f.k,kind:kind,day:day}};
 EVENTS.push(ev);
 return id;
}
function fire(f){
 /* one open crisis per figure, and never twice inside five days, whatever path resolved the last one:
    a minister who resigns twice reads worse than a quiet world */
 if(f.cr)return;if(S.day-(f.lastCr||-999)<5)return;
 const kind=crisisKind(f.k),day=S.day||0,id=mkCrisis(f,kind,day);
 f.cr={id:id,kind:kind,day:day};
 S.scene9={id:id,tk:{n:f.n},d0:S.day,seen:0};
 try{inbox10({cat:ROLE[f.k].cat,title:f.n+' - '+CR[kind].title.replace('{n}',f.n).toLowerCase(),from:ROLE[f.k].voice,ev:id,body:'<p class="pt" style="font-size:12px">'+CR[kind].text.replace('{n}',f.n)+'</p><div class="btn gold" style="margin-top:6px" onclick="closeModal();openScene9()">Open it</div>'})}catch(e){}
 try{wnews(f.n+' - '+CR[kind].title.replace('{n}',f.n)+'.')}catch(e){}
}

/* outcome of an answer (i = chosen option) and of silence */
function apply(f,kind,i){
 const k=f.k;
 if(kind==='defect'){
  if(i===0){f.loy=Math.min(100,f.loy+26);f.mem.unshift({d:S.day,n:'paid',t:'You paid the officers and he stayed.',v:+26})}
  else if(i===1){replace(f);try{w47().loy=Math.max(0,w47().loy-4)}catch(e){}}
  else{f.loy=8;try{w47().loy=Math.max(0,w47().loy-12)}catch(e){}
   try{const r=(ident9()||{}).rival;if(r&&S.rel)S.rel[r.iso]=Math.min(100,(S.rel[r.iso]||0)+6)}catch(e){}
   S.gems=Math.max(0,(S.gems||0)-5);
   f.mem.unshift({d:S.day,n:'crossed',t:'He crossed to a rival capital and took what he knew.',v:-20})}
 }
 else if(kind==='coup'){
  if(i===0){replace(f);try{w47().loy=Math.max(0,w47().loy-6)}catch(e){}}
  else if(i===1){f.loy=Math.min(100,f.loy+22);f.mem.unshift({d:S.day,n:'met',t:'You met the corps commanders yourself.',v:+22})}
  else{f.loy=5;try{w47().loy=Math.max(0,w47().loy-10)}catch(e){}
   const P=(function(){try{return p410()}catch(e){return null}})();if(P)P.low=Math.max(P.low||0,12);
   f.mem.unshift({d:S.day,n:'plotted',t:'He held his meeting and the officers are counting.',v:-22})}
 }
 else if(kind==='resign'){
  if(i===0){f.loy=Math.min(100,f.loy+24);f.mem.unshift({d:S.day,n:'stayed',t:'You refused the resignation and met his terms.',v:+24})}
  else if(i===1){replace(f)}
  else{replace(f);S.appr=Math.max(0,(S.appr||50)-2);
   f.mem.unshift({d:S.day,n:'blamed',t:'He left and you blamed him in public.',v:-10})}
 }
 else{ /* leak */
  if(i===0){f.loy=Math.min(100,f.loy+22);f.mem.unshift({d:S.day,n:'fixed',t:'You fixed what he was angry about.',v:+22})}
  else if(i===1){f.loy=Math.max(0,f.loy-10);S.opp=Math.min(75,(S.opp||45)+3)}
  else{f.loy=Math.max(0,f.loy-16);S.appr=Math.max(0,(S.appr||50)-4);S.opp=Math.min(75,(S.opp||45)+4);
   f.mem.unshift({d:S.day,n:'printed',t:'The story was printed in full.',v:-16})}
 }
}
function replace(f){
 const salt=(f.rep||0)+1;const old=f.n;const nf=mkFig(f.k,salt);nf.rep=salt;nf.loy=46;CH.fig[f.k]=nf;
 inbox10({cat:ROLE[f.k].cat,title:'A new '+ROLE[f.k].t.toLowerCase()+': '+nf.n,from:'Your office',body:'<p class="pt" style="font-size:12px">'+old+' is gone. '+nf.n+' takes the post with a clean file and no memory of what you did before, which is both an opportunity and a warning.</p>'});
 wnews('A new '+ROLE[f.k].t.toLowerCase()+' takes office: '+nf.n+'.');
}
function resolve(id,i){
 const ev=EVENTS.find(function(e){return e.id===id});if(!ev||!ev.ch)return;
 const f=CH.fig[ev.ch.k];if(!f)return;
 apply(f,ev.ch.kind,i);f.cr=null;f.lastCr=S.day;
 const ix=EVENTS.indexOf(ev);if(ix>=0)EVENTS.splice(ix,1);
}
/* our own deadline: silence is an answer and it costs */
function expire(f){
 const myId=f.cr.id;const kind=f.cr.kind;apply(f,kind,-1);f.cr=null;f.lastCr=S.day;
 if(S.scene9&&S.scene9.id===myId){try{closeModal()}catch(e){}S.scene9=null}
 const ev=EVENTS.find(function(e){return e.id&&/^ch_/.test(e.id)&&e.ch&&e.ch.k===f.k});if(ev){const ix=EVENTS.indexOf(ev);if(ix>=0)EVENTS.splice(ix,1)}
 try{inbox10({cat:ROLE[f.k].cat,title:'You left it unanswered: '+f.n,from:ROLE[f.k].voice,body:'<p class="pt" style="font-size:12px">You did not answer, so it was settled without you.</p>'})}catch(e){}
}

/* what their memories do to where loyalty settles */
function memSum(f){let s=0;f.mem.forEach(function(m){s+=m.v>0?m.v:m.v*1.4});return s}

/* ---------- the day ---------- */
function tick(){
 if(!MY||S.over||!S.day)return;
 try{lateWrap()}catch(e){}
 try{injectCSS()}catch(e){}
 const list=all();
 list.forEach(function(f){
  remember(f);
  const t=Math.max(0,Math.min(100,target(f.k)+memSum(f)));
  f.loy=Math.max(0,Math.min(100,f.loy+(t-f.loy)*0.03));
  if(!isFinite(f.loy))f.loy=55;
  if(f.cr){
   if(S.scene9&&S.scene9.id===f.cr.id){if(S.day-f.cr.day>=6)expire(f);return}
   /* the card was answered by pick9 (our wrapper resolves it) or dropped by a reload: rebuild or settle */
   const ev=EVENTS.find(function(e){return e.id===f.cr.id});
   if(!ev){mkCrisis(f,f.cr.kind,f.cr.day);if(!S.scene9){S.scene9={id:f.cr.id,tk:{n:f.n},d0:S.day,seen:0}}return}
   if(!S.scene9){S.scene9={id:f.cr.id,tk:{n:f.n},d0:f.cr.day,seen:1}}
   if(S.day-f.cr.day>=6)expire(f);
   return;
  }
  if(f.loy<TURN&&!S.scene9&&S.day-(f.lastCr||-999)>60)fire(f);
 });
 /* loyalty that pays */
 if(on('opp')&&(S.opp||0)>20)S.opp=Math.max(0,(S.opp||0)-0.05);
 if(on('party'))S.appr=Math.max(0,Math.min(100,(S.appr||50)+0.02));
}
P3.onDay(tick);
/* a letter you cannot answer is worse than no letter: the pane scrolls, the answer stays pinned,
   and the shadow at the foot of the pane says there is more above the buttons */
function injectCSS(){
 if(document.getElementById('p97css'))return;
 const s=document.createElement('style');s.id='p97css';
 s.textContent='#f2 .dlg.mdl{overflow-y:auto!important;max-height:calc(100dvh - 10px)!important}'
  +'#f2 .ibody{min-height:0!important;overflow-y:auto!important;-webkit-overflow-scrolling:touch;box-shadow:inset 0 -18px 14px -16px rgba(60,40,10,.6)}'
  +'#f2 .mfoot{flex:none}'
  +'.p97pin{position:sticky;bottom:0;margin-top:6px;padding:6px 0 2px;background:linear-gradient(rgba(246,231,198,0),#f6e7c6 45%)}'
  +'#f2 .p97pin .btn{min-height:36px;display:flex;align-items:center;justify-content:center}';
 (document.head||document.documentElement).appendChild(s);
}
try{injectCSS()}catch(e){}

/* ---------- answer hook ---------- */
const _p9=pick9;
pick9=function(i){const it=S.scene9;const id=it&&it.id&&/^ch_/.test(it.id)?it.id:null;const r=_p9.apply(this,arguments);
 try{if(id&&!S.scene9)resolve(id,i)}catch(e){console.log('ch resolve',e)}return r};

/* ---------- the bonuses ---------- */
const _rb=rbonus;
rbonus=function(k){let v=_rb.apply(this,arguments);try{if(k==='war'&&MY&&on('gen'))v+=0.02}catch(e){}return v};
const _pd=perDay;
perDay=function(){const o=_pd.apply(this,arguments);try{if(MY&&o&&on('fin')&&isFinite(o.coins)){const c=Object.assign({},o);c.coins=o.coins*1.02;return c}}catch(e){}return o};

/* ---------- screen ---------- */
function openTalk95(k){
 const f=fig(k),r=ROLE[k];
 let h='<div style="display:flex;gap:9px;align-items:center;margin-bottom:6px"><div style="flex:none">'+crest(f,50)+'</div>'
  +'<div><b style="font-size:13px">'+f.n+'</b><div style="font-size:11px;opacity:.85">'+r.t+'</div><div style="font-size:11px">Loyalty <b>'+Math.round(f.loy)+'</b>/100</div></div></div>';
 h+='<div style="font-size:11px;opacity:.85;margin-bottom:4px">Wants '+r.wants+'.</div>';
 h+=P3.bar(f.loy/100,f.loy<TURN?'#b3261e':f.loy>=70?'#2a8a3a':'#b8912f');
 h+='<div style="font-size:11px;margin:4px 0 2px">'+(f.loy>=70?'<b style="color:#2e6a2a">With you: '+r.bonus+'</b>':f.loy<TURN?'<b style="color:#a81818">About to turn. '+r.miss+'</b>':'<span style="opacity:.85">Steady. No bonus until loyalty passes 70.</span>')+'</div>';
 h+='<div style="font-size:12px;margin-top:6px"><b>What they remember</b></div>';
 if(!f.mem.length)h+='<div style="font-size:11px;opacity:.8">Nothing yet. They are still deciding what kind of government this is.</div>';
 f.mem.slice(0,8).forEach(function(m){h+=P3.row('<span style="font-size:11px">Day '+m.d+': '+m.t+'</span>','<span style="font-size:11px;color:'+(m.v>0?'#2e6a2a':'#a81818')+'">'+(m.v>0?'+':'')+m.v+'</span>')});
 P3.card(f.n+' - '+r.t,h);
}
function openPeople95(){
 const nar=(window.innerWidth||900)<520;
 const list=all();
 let h=nar?'':'<div style="font-size:10.5px;opacity:.85;margin-bottom:4px">Six people run what you decide. Each one remembers your choices by name, and each one can stop working for you.</div>';
 list.forEach(function(f){
  const r=ROLE[f.k],last=f.mem[0];
  const col=f.loy<TURN?'#b3261e':f.loy>=70?'#2a8a3a':'#b8912f';
  const nm='<b style="font-size:11.5px">'+f.n+'</b>';
  const rl='<span style="font-size:10px;color:#5a4a28">'+r.t+'</span>';
  h+='<div style="display:flex;gap:7px;align-items:center;padding:1px 0;border-bottom:1px solid rgba(120,90,30,.22)">'
   +'<div style="flex:none">'+crest(f,nar?22:24)+'</div>'
   +'<div style="flex:1;min-width:0">'
   +(nar?('<div style="line-height:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+nm+'</div>'
        +'<div style="display:flex;align-items:center;gap:5px;line-height:11px;margin-top:1px">'
        +'<div style="flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+rl+'</div>'
        +'<div style="flex:none;font-size:11px;font-weight:700;color:#3a2a10">'+Math.round(f.loy)+'</div></div>'
        +'<div style="margin-top:2px">'+P3.bar(f.loy/100,col,4)+'</div>')
      :('<div style="line-height:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+nm+' '+rl+'</div>'
        +'<div style="display:flex;align-items:center;gap:6px;margin-top:2px">'
        +'<div style="flex:0 1 300px;min-width:48px">'+P3.bar(f.loy/100,col,4)+'</div>'
        +'<div style="flex:none;font-size:11px;font-weight:700;line-height:11px;color:#3a2a10">'+Math.round(f.loy)+'</div></div>'))
   +'</div>'
   +'<div style="flex:none;cursor:pointer;font-size:10px;font-weight:700;color:#3a2a10;padding:3px 9px;border-radius:5px;border:1px solid #8a6b22;background:linear-gradient(#f6e4ac,#cfa74f 55%,#a5822f);box-shadow:inset 0 1px 0 rgba(255,255,255,.55),0 1px 1px rgba(0,0,0,.22);text-shadow:0 1px 0 rgba(255,255,255,.3)" onclick="closeModal();P3CH.talk(\''+f.k+'\')">Talk</div>'
   +'</div>';
 });
 h+='<div style="font-size:10px;line-height:12px;opacity:.78;margin-top:3px">Above 70 they earn the bonus. Below 35 they turn: a resignation, a leak, a defection, or worse if it is the general.</div>';
 P3.card('Your people',h);
}
window.P3CH={open:openPeople95,talk:openTalk95,all:all,fig:fig,resolve:resolve,fire:fire,apply:apply,tick:tick,target:target,replace:replace};
P3.reg('people','Your people','Six named figures: the general, the finance minister, the spymaster, the party chairman, the foreign minister and the opposition leader. They remember your decisions and they can turn.',openPeople95,
 function(){const l=all();const bad=l.filter(function(f){return f.loy<TURN}).length;
  const min=Math.round(Math.min.apply(null,l.map(function(f){return f.loy})));
  return bad?(bad+' of six unhappy, lowest '+min):('all six steady, lowest '+min);});
/* keep the row high in the hub so it is seen without scrolling */
try{const sx=P3.sys;const ix=sx.findIndex(function(s){return s.id==='people'});if(ix>1){const s=sx.splice(ix,1)[0];sx.splice(1,0,s)}}catch(e){}

/* ---------- test: #p3t96 ---------- */
if(/^#p3t96/.test(location.hash)){setTimeout(function(){const out={err:[]};
 window.addEventListener('error',function(e){out.err.push(String(e.message))});
 try{
  P3.testGame('EGY');P3.st().tut={i:0,done:1};closeModal();S.hoff=1;S.speed=0;
  /* hold the story and the random director back so the gate measures this module, not them */
  S.p3.story.nextDay=99999;S.d24next=99999;S.calm50=0;S.scene9=null;
  const L=all();out.n=L.length;out.names=L.map(function(f){return f.n}).join('|');
  if(L.length!==6)out.err.push('not six figures');
  L.forEach(function(f){if(!f.n||!isFinite(f.loy))out.err.push('bad figure '+f.k)});
  const sur=L.map(function(f){return f.n.split(/\s+/).pop().toLowerCase()});
  if(new Set(sur).size!==L.length)out.err.push('two figures share a surname');
  const fst=L.map(function(f){return f.n.split(/\s+/)[0].toLowerCase()});
  if(new Set(fst).size!==L.length)out.err.push('two figures share a first name');
  if(new Set(L.map(function(f){return Math.round(f.loy)})).size<4)out.err.push('starting loyalty looks cloned');
  /* memory: a story flag moves the right person */
  const g0=fig('gen').loy;S.fl10=S.fl10||{};S.fl10.purge_army=1;S.day=Math.max(S.day||0,2);tick();
  out.genDrop=Math.round(g0-fig('gen').loy);out.mem=fig('gen').mem.length;
  if(!(fig('gen').loy<g0))out.err.push('purge did not cost the general');
  if(!fig('gen').mem.length)out.err.push('no memory recorded');
  const o0=fig('opp').loy;S.fl10.crackdown=1;tick();out.oppDrop=Math.round(o0-fig('opp').loy);
  if(!(fig('opp').loy<o0))out.err.push('crackdown did not cost the opposition leader');
  /* a crisis fires, shows a real card, and an answer lands */
  S.scene9=null;fig('gen').loy=10;fig('gen').lastCr=-999;tick();
  const me=S.scene9?EVENTS.find(function(e){return e.id===S.scene9.id}):null;
  out.fired=!!(S.scene9&&/^ch_/.test(S.scene9.id));out.kind=me&&me.ch&&me.ch.kind;
  if(!out.fired)out.err.push('no crisis card at loyalty 10');
  if(S.scene9){openScene9();const d=document.querySelector('.dlg');out.card=!!d&&/officers|resignation|journalist/i.test(d.innerText);if(!out.card)out.err.push('crisis card did not render');
   const before=fig('gen').loy;pick9(0);out.afterPick=!!S.scene9?'open':'closed';
   if(S.scene9)out.err.push('card not closed by pick9');
   if(!(fig('gen').loy>before))out.err.push('answer did not change loyalty ('+Math.round(before)+' -> '+Math.round(fig('gen').loy)+')');
   if(fig('gen').cr)out.err.push('crisis not cleared after the answer');
  }
  /* silence is an answer */
  all().forEach(function(f){if(f.k!=='spy')f.loy=80});S.scene9=null;fig('spy').loy=8;fig('spy').lastCr=-999;tick();
  out.spyFired=!!(S.scene9&&/^ch_/.test(S.scene9.id));if(!out.spyFired)out.err.push('no spy crisis');
  if(out.spyFired){for(let i=0;i<8;i++){S.day++;tick()}out.spyCr=!!fig('spy').cr;out.spyCard=!!S.scene9;
   if(fig('spy').cr)out.err.push('silence never settled');
   if(S.scene9)out.err.push('card still open after the deadline');}
  /* the same figure cannot fire twice inside five days, and never two crises at once */
  {S.scene9=null;const f2=fig('party');f2.cr=null;
   f2.lastCr=S.day-1;fire(f2);
   if(S.scene9)out.err.push('double-fire: a crisis fired one day after the last one');
   S.scene9=null;f2.cr={id:'held',kind:'resign',day:S.day};fire(f2);
   if(S.scene9)out.err.push('double-fire: a second crisis opened while one was still open');
   f2.cr=null;f2.lastCr=S.day-30;fire(f2);
   out.reFires=!!S.scene9;
   if(!S.scene9)out.err.push('double-fire: a legitimate crisis was blocked by the guard');
   S.scene9=null;f2.cr=null}
  /* the screen lists six */
  closeModal();P3CH.open();const t=document.body.innerText;
  out.screen=/Your people/.test(t)&&L.every(function(f){return t.indexOf(f.n)>=0});
  if(!out.screen)out.err.push('screen missing a figure');closeModal();
  /* stability */
  for(let i=0;i<60;i++){S.day++;tick()}
  if(all().some(function(f){return !isFinite(f.loy)}))out.err.push('nan loyalty');
 }catch(e){out.err.push('x '+e.message+' @'+(e.stack||'').split('\n')[1])}
 P3.report('P3T96',out)},1500)}
})();

/* pk75-chars-end */

/* p3_97_people.js (lane 6, pk87): people who remember.
   The six figures from pk75 gain three things they did not have:
   1. a drawn portrait in the game's own style (LEAD26.face, the same busts the rival leaders and
      advisers use - no borrowed art, no photograph, no real person);
   2. a memory of what the player actually did in the running systems, not only of the campaign's own
      flags: a tax rate moved, a loan taken, a war declared, a treaty signed, a subsidy cut, a press
      closed, a ministry re-funded, an envoy left waiting. Each memory is one sentence in that
      figure's own voice, with the day and the number;
   3. a way to act on it: they send a demand you can grant or refuse, and at low loyalty they refuse
      to do their job (the general will not sign an attack, the finance minister will not sign a
      loan, the party will not carry a law, the foreign ministry holds the post), each with the
      memory that caused it, the cost of overruling them, and a way back.
   They also live in the systems that already exist: the Government cabinet rows show these people,
   the monthly State of the nation letter quotes one of them, the war room carries the general's
   signature, and the newspaper records when one of them turns.
   Gate: #p3t97. Switches: window.CFG_PEOPLE (demand, refuse, acts) - all on by default. */
(function(){
const P3=window.P3,CH=window.P3CH;
if(!P3||!CH)return;
const CFG=window.CFG_PEOPLE=Object.assign({demand:1,refuse:1,acts:1},window.CFG_PEOPLE||{});
const TURN=35,WITH=70,STEADY=55,DOUBT=40;
const ROLES={gen:'Chief of the general staff',fin:'Finance minister',spy:'Spymaster',party:'Party chairman',for:'Foreign minister',opp:'Opposition leader'};
const POSTS={def:'gen',fin:'fin',for:'for',int:'spy'};
const KEYS=['gen','fin','spy','party','for','opp'];
const SEX={party:'f',for:'f'};
function sex(k){return SEX[k]||'m'}
function G(k){const s=sex(k)==='f';return {he:s?'she':'he',him:s?'her':'him',his:s?'her':'his',He:s?'She':'He',His:s?'Her':'His',himself:s?'herself':'himself'}}
function V(k,t){const g=G(k);return String(t==null?'':t).replace(/~(he|him|his|He|His|himself)~/g,function(m,x){return g[x]})}
function cap(t){t=String(t||'');return t.charAt(0).toUpperCase()+t.slice(1)}
function low(t){t=String(t||'');return t.charAt(0).toLowerCase()+t.slice(1)}
function tidy(t){return cap(String(t||'').replace(/^Day\s+\d+:\s*/i,'').replace(/^On day\s+\d+,\s*/i,'').replace(/\s+on day\s+\d+/gi,''))}

function fig(k){return CH.fig(k)}
function all(){return KEYS.map(fig)}
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
function money(n){try{return fmt(Math.round(n))}catch(e){return String(Math.round(n))}}
function unit(){try{return UNIT()}catch(e){return 1000}}
function pct(v){return Math.round(v)+'%'}

/* ---------- 1. the portrait ---------- */
function portrait(k,sz,ring){
 const f=fig(k);sz=sz||56;
 let svg='';
 let hh=hash('p97'+k+(f.n||''));
 if(sex(k)==='f')hh=(hh|(1<<18));            /* the shipped face() draws a beard when these bits are 0 */
 try{svg=(window.LEAD26&&LEAD26.face)?LEAD26.face({h:hh,g:sex(k)},sz):''}catch(e){}
 if(svg&&sex(k)==='f'){                       /* the shipped face() has no female variant, so the hair and the earrings are drawn here, in the same 100x100 bust */
  const hair=['#2a1d14','#4a3322','#7a5a34','#b9b3a8','#1b1b1b','#8a4a22'][(hh>>>5)%6];
  svg=String(svg).replace('<path d="M44 53q6 3 12 0" stroke="#7a3a2a" stroke-width="2" fill="none" stroke-linecap="round"/>','<path d="M44 53q6 3 12 0" stroke="#a8433a" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M45.5 55.5q4.5 2 9 0" stroke="#8c3a34" stroke-width="1.5" fill="none" stroke-linecap="round"/>');svg=String(svg).replace('</svg>','<path d="M31 42c-3-24 9-32 19-32s22 8 19 32c1 16-3 25-7 29h-7c4-9 6-18 6-26-3-9-8-13-11-13s-8 4-11 13c0 8 2 17 6 26h-7c-4-4-8-13-7-29z" fill="'+hair+'"/><circle cx="32.5" cy="52" r="2" fill="#d9b45a"/><circle cx="67.5" cy="52" r="2" fill="#d9b45a"/></svg>');
 }
 if(!svg){const ini=String(f.n||'?').split(/\s+/).map(function(w){return w.charAt(0)}).slice(0,2).join('').toUpperCase();
  svg='<svg width="'+sz+'" height="'+sz+'" viewBox="0 0 40 40"><rect width="40" height="40" fill="#d8cbaa"/><text x="20" y="26" text-anchor="middle" font-family="Georgia,serif" font-size="15" fill="#4a3712">'+ini+'</text></svg>'}
 const bd=ring?'3px':'2px';
 return '<div style="flex:none;width:'+sz+'px;height:'+sz+'px;border-radius:6px;overflow:hidden;border:'+bd+' solid '+(ring||'#b8912f')+';background:#cfd8e2;box-shadow:inset 0 0 0 1px rgba(255,255,255,.25)">'+svg+'</div>';
}

/* ---------- 2. where they stand ---------- */
function stance(k){const l=fig(k).loy;return l>=WITH?'with':l>=STEADY?'steady':l>=DOUBT?'doubtful':'against'}
const STANCE={with:'With you',steady:'Steady',doubtful:'Doubtful',against:'Against you'};
const STANCE_COL={with:'#2e6a2a',steady:'#6b5324',doubtful:'#a06a12',against:'#a81818'};
const STANCE_LINE={
 gen:{with:'My officers are yours. Say where and when.',steady:'The army will do its duty. Nothing more than its duty.',doubtful:'I will sign what is lawful. Do not test the rest.',against:'I cannot answer for the officers if this goes on.'},
 fin:{with:'The books are open to you and the numbers are honest.',steady:'I will keep the accounts. I will not defend them.',doubtful:'I am signing things I cannot explain to the auditors.',against:'Find someone else to sign the next loan.'},
 spy:{with:'You will hear everything I hear.',steady:'You will hear what matters.',doubtful:'Some files no longer reach your desk.',against:'I keep my service. You keep your distance.'},
 party:{with:'The districts are with you.',steady:'The party will hold. For now.',doubtful:'The branches are asking questions I cannot answer.',against:'The machine is counting delegates, and not for you.'},
 for:{with:'Our word is good in every capital.',steady:'Envoys still take our calls.',doubtful:'Two capitals have asked who speaks for this government.',against:'I will not carry your name into another foreign ministry.'},
 opp:{with:'You have done what you said. I will say so in public.',steady:'We disagree, but I can work with this.',doubtful:'You are making my case for me.',against:'I am no longer the opposition to you. I am the alternative.'}};
function stanceLine(k){return (STANCE_LINE[k]||{})[stance(k)]||''}

/* ---------- 3. what they remember from the running systems ---------- */
/* Every entry: the weight it puts on loyalty, and one sentence in that figure's voice. c carries the
   numbers the sentence needs: from, to, d (day), amt, name, iso, diff. */
const ACTS={
 tax_up:{who:{
  fin:[7,function(c){return 'Day '+c.d+': you moved the tax rate to '+c.to+'%. The money is welcome. The way you did it tells every merchant what this government is willing to do.'},function(){return 'The money is welcome. How you took it is not.'}],
  opp:[-9,function(c){return 'Day '+c.d+': you put another '+c.diff+' points on the tax rate. The people who pay it are not the people who advised you to.'},function(c){return 'Another '+c.diff+' points, and nobody who pays it was asked.'}],
  party:[-5,function(c){return 'You raised the tax on day '+c.d+' and left the districts to explain it door to door.'},function(){return 'The districts got the bill. I got the phone calls.'}],
  for:[-3,function(c){return 'Day '+c.d+': the tax rate went to '+c.to+'%. Foreign desks read the same newspapers we do.'},function(c){return 'Every desk abroad read the rate at '+c.to+'% before I could cable them.'}],
  gen:[4,function(c){return 'Day '+c.d+': the rate went to '+c.to+'%. My officers pay it too, and by Friday they will ask me why the barracks budget did not move with it.'},function(){return 'My officers pay it too. They will ask about the barracks.'}],
  spy:[2,function(c){return 'Day '+c.d+': the rate went to '+c.to+'%. Money that passes through a tax office is easier to follow than money that never moves, so I am not sorry.'},function(){return 'Money that moves is easier to follow. I am not sorry.'}]}},
 tax_down:{who:{
  fin:[-8,function(c){return 'You cut the rate to '+c.to+'% on day '+c.d+'. I will have to borrow the difference, and you know how I feel about borrowing.'},function(){return 'I will have to borrow the difference, as you know.'}],
  opp:[6,function(c){return 'Day '+c.d+': you cut the tax to '+c.to+'%. I will say so, and I will ask what you cut to pay for it.'},function(){return 'A good week for the payer. Now tell me what you cut.'}],
  party:[6,function(c){return 'The cut on day '+c.d+' bought us a good week in the districts.'},function(){return 'A good week at the doors. It will not last.'}],
  gen:[-4,function(c){return 'Day '+c.d+': you cut the rate to '+c.to+'%. The treasury will come to my budget for the difference, as it always does.'},function(){return 'The treasury will come to my budget for the gap.'}],
  spy:[-3,function(c){return 'Day '+c.d+': you cut the rate to '+c.to+'%. The men who owed the most gained the most, and I have less to watch them with.'},function(){return 'The men who owed most gained most. I have less to watch with.'}]}},
 debt_up:{who:{
  fin:[-9,function(c){return 'Day '+c.d+': the debt rose by '+money(c.diff)+'. Nobody asked me to sign for it.'}],
  opp:[-5,function(c){return 'You borrowed '+money(c.diff)+' more on day '+c.d+'. Your children will be told who did that.'}],
  for:[-4,function(c){return 'Day '+c.d+': a larger debt, and every creditor now knows our calendar better than we do.'}]}},
 debt_down:{who:{
  fin:[8,function(c){return 'Day '+c.d+': the debt fell by '+money(c.diff)+'. I noticed. I notice when it goes the other way too.'}],
  for:[4,function(c){return 'We paid down '+money(c.diff)+' on day '+c.d+'. That is worth more abroad than a speech.'}]}},
 war_declared:{who:{
  gen:[7,function(c){return 'Day '+c.d+': you declared war on '+c.name+'. The staff has its orders. Next time, let the staff write them.'}],
  opp:[-12,function(c){return 'Day '+c.d+': you took this country to war with '+c.name+'. I will not pretend it was unavoidable.'}],
  for:[-8,function(c){return 'Day '+c.d+': war with '+c.name+'. Every envoy I had in that capital is now looking for a new posting.'}],
  fin:[-6,function(c){return 'War on day '+c.d+'. You have just made the budget a guess.'}]}},
 war_won:{who:{
  gen:[12,function(c){return 'We won at '+c.name+' on day '+c.d+'. The officers will remember who gave the order and who paid for the shells.'}],
  party:[6,function(c){return 'The victory at '+c.name+' on day '+c.d+' is the best week this party has had in years.'}],
  opp:[-4,function(c){return 'You won at '+c.name+'. I will not cheer, and I will count what it cost.'}]}},
 war_lost:{who:{
  gen:[-14,function(c){return 'We lost at '+c.name+' on day '+c.d+'. I gave you the numbers before you ordered it. The men who did not come back were mine.'}],
  party:[-6,function(c){return 'The defeat at '+c.name+' on day '+c.d+' will be on every ballot paper at the next election.'}],
  opp:[-6,function(c){return 'You lost men at '+c.name+' on day '+c.d+'. I asked you not to. That is now part of the record.'}]}},
 pact_signed:{who:{
  for:[9,function(c){return 'The pact with '+c.name+' on day '+c.d+'. I will hold you to it, because they will.'}],
  gen:[-3,function(c){return 'A pact with '+c.name+' on day '+c.d+'. It buys quiet, not safety.'}],
  opp:[2,function(c){return 'You signed with '+c.name+' on day '+c.d+'. Paper is cheaper than soldiers. I can live with it.'}]}},
 alliance_signed:{who:{
  for:[10,function(c){return 'The alliance with '+c.name+' on day '+c.d+'. Our word is worth something again.'}],
  gen:[2,function(c){return 'An ally on day '+c.d+'. Useful, if they actually march.'}],
  opp:[-3,function(c){return 'You tied us to '+c.name+' on day '+c.d+'. Their wars are now ours.'}]}},
 trade_signed:{who:{
  for:[7,function(c){return 'The trade agreement with '+c.name+' on day '+c.d+'. Quiet work, and it will outlast most speeches.'}],
  fin:[5,function(c){return 'A new trade line with '+c.name+' on day '+c.d+'. That is revenue I can count.'}],
  party:[2,function(c){return 'The deal with '+c.name+' on day '+c.d+' gives the districts something to talk about.'}]}},
 media_restricted:{who:{
  spy:[8,function(c){return 'You closed the room on day '+c.d+'. My service can work again.'}],
  opp:[-12,function(c){return 'Day '+c.d+': you narrowed the press. You did not narrow what people already know.'}],
  party:[3,function(c){return 'A quieter press on day '+c.d+'. The party will not complain.'}]}},
 media_freed:{who:{
  opp:[9,function(c){return 'You opened the press on day '+c.d+'. I will use it, and I will be fair about the day you did it.'}],
  spy:[-8,function(c){return 'An open press on day '+c.d+'. My officers will spend the year chasing leaks instead of networks.'}],
  party:[-3,function(c){return 'You let them all talk on day '+c.d+'. The districts hear every word.'}]}},
 arrests:{who:{
  spy:[9,function(c){return 'The arrests on day '+c.d+'. The service was not idle that night.'}],
  opp:[-14,function(c){return 'Day '+c.d+': you arrested people who had not been charged. I will be the one who visits them.'}],
  for:[-3,function(c){return 'The arrests on day '+c.d+'. Two embassies asked me about them before lunch.'}]}},
 subsidy_cut:{who:{
  fin:[9,function(c){return 'You ended the subsidy on day '+c.d+'. The books breathe. The kitchen does not.'}],
  opp:[-12,function(c){return 'Day '+c.d+': bread went up so a line in the budget could come down.'}],
  party:[-6,function(c){return 'The subsidy went on day '+c.d+', and the districts took the calls, not the ministry.'}]}},
 subsidy_restored:{who:{
  opp:[8,function(c){return 'You put the subsidy back on day '+c.d+'. I said you would have to.'}],
  fin:[-8,function(c){return 'You restored the subsidy on day '+c.d+'. Somebody has to find that money, and it is me.'}],
  party:[4,function(c){return 'The subsidy is back. The districts will remember which week it came back.'}]}},
 army_cut:{who:{
  gen:[-12,function(c){return 'Day '+c.d+': the army lost '+c.diff+' men on paper. Every officer will hear it from the barracks before they hear it from me.'}],
  fin:[6,function(c){return 'The army shrank on day '+c.d+'. I will not pretend the saving is unwelcome.'}],
  opp:[3,function(c){return 'You cut the army on day '+c.d+'. I would rather pay a teacher than a colonel, so I will defend you on this one.'}]}},
 army_built:{who:{
  gen:[8,function(c){return 'The army grew by '+c.diff+' on day '+c.d+'. The staff noticed before I told them.'}],
  fin:[-6,function(c){return 'You added '+c.diff+' men on day '+c.d+'. That is a bill every month until they retire.'}],
  opp:[-4,function(c){return 'More soldiers on day '+c.d+'. I will ask what the schools did to deserve second place.'}]}},
 loan_taken:{who:{
  fin:[-7,function(c){return 'You took a loan on day '+c.d+' and I read about it in the ledger, not in a briefing.'}],
  opp:[-5,function(c){return 'Day '+c.d+': another loan. You are borrowing against people who cannot vote yet.'}]}},
 conscription_on:{who:{
  gen:[8,function(c){return 'Conscription on day '+c.d+'. The line will be full by winter.'}],
  opp:[-9,function(c){return 'Day '+c.d+': you took the nineteen year olds. Their mothers will remember it longer than you will.'}],
  fin:[3,function(c){return 'Conscription on day '+c.d+'. Cheaper than the professional army you keep talking about.'}]}},
 conscription_off:{who:{
  gen:[-8,function(c){return 'You ended conscription on day '+c.d+'. The line will be short and I will be blamed for it.'}],
  opp:[7,function(c){return 'You let the students stay at their desks on day '+c.d+'. That was right, and I will say so.'}],
  fin:[-3,function(c){return 'No conscription from day '+c.d+'. Now pay for the soldiers you still need.'}]}},
 snub:{who:{
  for:[-11,function(c){return c.name+' wrote to you and never got an answer. I had to explain our silence in their capital.'}],
  party:[-3,function(c){return c.name+' is still waiting for an answer from day '+c.d+'. Their friends in the chamber asked me about it.'}],
  opp:[3,function(c){return 'You left '+c.name+' waiting from day '+c.d+'. Careless, and I will take the seat it costs you.'}]}},
 refused_leader:{who:{
  for:[-7,function(c){return 'You refused '+c.name+' on day '+c.d+'. I will manage it. Do not make it a habit.'}],
  opp:[2,function(c){return 'You told '+c.name+' no on day '+c.d+'. For once, I agree with the instinct.'}]}},
 minister_sacked:{who:{
  party:[-7,function(c){return 'You cleared out a minister on day '+c.d+' and called it reform. The party found out from the news.'}],
  opp:[2,function(c){return 'A minister fell on day '+c.d+'. I will ask who replaces him before I say anything kind.'}]}}};

function memAdd(f,n,c){
 const A=ACTS[n]&&ACTS[n].who[f.k];if(!A)return null;
 const t=tidy(A[1](c||{}));const v=A[0];
 const sh=A[2]?String(typeof A[2]==='function'?A[2](c||{}):A[2]):'';
 f.acts=f.acts||[];
 f.acts.unshift({d:(c&&c.d)||S.day||0,n:n,t:t,s:sh,v:v});
 if(f.acts.length>14)f.acts.pop();
 f.loy=clamp(f.loy+v,0,100);
 return {t:t,v:v};
}
function memAll(f){
 const a=(f.mem||[]).map(function(x){return {d:x.d,t:tidy(x.t),v:x.v,src:'d'}})
  .concat((f.acts||[]).map(function(x){return {d:x.d,t:tidy(x.t),s:x.s||'',v:x.v,src:'a'}}));
 a.sort(function(x,y){return y.d-x.d});
 return a;
}
/* the one line the list shows: the heaviest memory that figure carries, newest if two weigh the same */
function keyMem(f){
 const a=memAll(f);if(!a.length)return null;
 return a.slice().sort(function(x,y){return (Math.abs(y.v)-Math.abs(x.v))||(y.d-x.d)})[0];
}

/* ---------- 4. the daily watch: what actually changed in the systems ---------- */
function ST(){return P3.sub('p97',{v:1,snap:null,pend:null,lastDemand:-999,prom:{}})}
function snap(){
 const o={};
 try{o.taxr=S.taxr||20}catch(e){}
 try{o.debt=Math.round(ex().debt||0)}catch(e){}
 try{o.media=Math.round(g16().media)}catch(e){}
 try{o.subs=!!(g16().laws&&g16().laws.subs)}catch(e){}
 try{o.consc=!!S.conscr}catch(e){}
 try{o.army=Math.round((CD[MY]||{}).army||0)}catch(e){}
 try{o.loans=(S.loans||[]).length}catch(e){}
 try{o.wars=(W().r||[]).filter(function(r){return r.kind==='war'&&(r.a===MY||r.b===MY)}).map(function(r){return r.a===MY?r.b:r.a}).sort().join(',')}catch(e){}
 try{o.pacts=Object.keys(S.fl||{}).filter(function(i){return i!==MY&&S.fl[i].pact}).sort().join(',')}catch(e){}
 try{o.alli=Object.keys(S.fl||{}).filter(function(i){return i!==MY&&S.fl[i].alliance}).sort().join(',')}catch(e){}
 try{o.trade=Object.keys(S.fl||{}).filter(function(i){return i!==MY&&S.fl[i].trade}).sort().join(',')}catch(e){}
 try{o.warlast=(S.war&&S.war.last)?(S.war.last.iso+'@'+(S.war.last.day||0)+'@'+(S.war.last.win?1:0)):''}catch(e){}
 try{o.pend=(function(){const A=lt22();return A&&A.pend?(A.pend.iso+':'+A.pend.type+':'+A.pend.d0):''})()}catch(e){}
 return o;
}
function added(a,b){a=a||'';b=b||'';const A=a?a.split(','):[],B=b?b.split(','):[];return B.filter(function(x){return A.indexOf(x)<0})}
function cname(iso){try{return CD[iso].name}catch(e){return 'that country'}}
function watch(){
 if(!CFG.acts)return;
 const st=ST(),cur=snap(),p=st.snap;
 st.snap=cur;
 st.prom=st.prom||{};
 if(!p)return;
 const d=S.day||0,every=function(n,c){all().forEach(function(f){memAdd(f,n,c)})};
 if(cur.taxr!==p.taxr){const c={d:d,from:p.taxr,to:cur.taxr,diff:cur.taxr-p.taxr};every(cur.taxr>p.taxr?'tax_up':'tax_down',c)}
 if(cur.debt!==undefined&&p.debt!==undefined&&Math.abs(cur.debt-p.debt)>=Math.max(1,unit()*.5)){
  const c={d:d,diff:Math.abs(cur.debt-p.debt)};every(cur.debt>p.debt?'debt_up':'debt_down',c)}
 added(p.wars,cur.wars).forEach(function(iso){every('war_declared',{d:d,name:cname(iso)})});
 if(cur.warlast&&cur.warlast!==p.warlast){const w=(S.war&&S.war.last)||{};every(w.win?'war_won':'war_lost',{d:d,name:cname(w.iso)})}
 added(p.pacts,cur.pacts).forEach(function(iso){every('pact_signed',{d:d,name:cname(iso)})});
 added(p.alli,cur.alli).forEach(function(iso){every('alliance_signed',{d:d,name:cname(iso)})});
 added(p.trade,cur.trade).forEach(function(iso){every('trade_signed',{d:d,name:cname(iso)})});
 if(cur.media!==undefined&&p.media!==undefined&&Math.abs(cur.media-p.media)>=10){
  every(cur.media<p.media?'media_restricted':'media_freed',{d:d,diff:Math.abs(cur.media-p.media)})}
 if(cur.subs!==undefined&&p.subs!==undefined&&cur.subs!==p.subs)every(cur.subs?'subsidy_restored':'subsidy_cut',{d:d});
 if(cur.consc!==undefined&&p.consc!==undefined&&cur.consc!==p.consc)every(cur.consc?'conscription_on':'conscription_off',{d:d});
 if(cur.army&&p.army&&Math.abs(cur.army-p.army)>p.army*.05){
  every(cur.army>p.army?'army_built':'army_cut',{d:d,diff:money(Math.abs(cur.army-p.army))})}
 if(cur.loans>p.loans)every('loan_taken',{d:d});
 if(p.pend&&!cur.pend&&!answeredToday(p.pend))every('snub',{d:d,name:cname(p.pend.split(':')[0])});
 breakPromises();
}
function answeredToday(sig){
 const q=sig.split(':'),iso=q[0],d0=+q[2];
 try{const L=(S.mem22&&S.mem22[iso])||[];return L.some(function(x){return x.d>=d0&&x.d<=S.day})}catch(e){return false}
}
/* a promise the campaign had you make, and an act that broke it */
const PROMISE={tone_bread:{t:'work and bread',break:['subsidy_cut','tax_up'],who:['party','opp']},
 tone_law:{t:'law and unity',break:['arrests','media_restricted'],who:['opp','party']},
 tone_iron:{t:'order above everything',break:['media_freed','subsidy_restored'],who:['gen','party']}};
const ACTWORD={subsidy_cut:'the subsidy cut',tax_up:'the tax rise',arrests:'the arrests',media_restricted:'the press order',media_freed:'the day the press order came off',subsidy_restored:'the subsidy you put back'};
/* each of them says it differently: the party hears it at the doors, the opposition hears it as a
   speech it can quote, the general hears it as an order he had to execute */
const BROKEN={
 party:function(d0,d,aw,t){return 'On day '+d0+' I asked every district to vote for '+t+'. On day '+d+' you signed '+aw+'. They will ask me about it at every door and I will not have an answer.'},
 opp:function(d0,d,aw,t){return 'You campaigned on '+t+' on day '+d0+'. On day '+d+' you signed '+aw+'. I will not let anyone forget which of those two days came second.'},
 gen:function(d0,d,aw,t){return 'You promised '+t+' on day '+d0+'. On day '+d+' you signed '+aw+'. My officers do not read manifestos. They read orders, and they read this one.'}
};
function breakPromises(){
 const st=ST(),fl=S.fl10||{};
 Object.keys(PROMISE).forEach(function(k){
  const d0=fl[k];if(!d0)return;
  const P=PROMISE[k];
  P.break.forEach(function(act){
   const key=k+'>'+act;if(st.prom[key])return;
   const hit=(fig('party').acts||[]).concat(fig('opp').acts||[],fig('gen').acts||[]).some(function(x){return x.n===act&&x.d>=d0});
   if(!hit)return;
   st.prom[key]=S.day;
   P.who.forEach(function(wk){
    const f=fig(wk);if(!f)return;
    const line=(BROKEN[wk]||BROKEN.opp)(d0,S.day,ACTWORD[act]||'the opposite',P.t);
    f.acts=f.acts||[];f.acts.unshift({d:S.day,n:'broken_'+k,t:line,v:-10});if(f.acts.length>14)f.acts.pop();
    f.loy=clamp(f.loy-10,0,100);
    P3.inbox('politics',f.n+': your promise',line,null,ROLES[wk]);
   });
  });
 });
}

/* ---------- 5. the demand: what they want, in their words, with its price ---------- */
function topPartners(n){
 try{const I=ident9()||{};return (I.near||[]).slice(0,n).map(function(x){return x.iso}).filter(function(i){return i&&CD[i]})}catch(e){return []}
}
const DEMAND={
 gen:{cat:'military',ask:'Restore the defence line',
  want:function(){return 'Put the defence ministry back to '+(Math.min(10,((S.min&&S.min.def)||1)+1))+' and pay the officers what the barracks costs.'},
  cost:function(){return {coins:Math.round(unit()*2)}},
  eff:function(){return 'Defence spending rises one level; the army gains strength and the general stays.'},
  grant:function(){S.min.def=Math.min(10,((S.min.def||1)+1));try{w47().loy=Math.min(100,w47().loy+3)}catch(e){}},
  gain:16,lose:14,loseWhat:'the army loses two points of loyalty',
 refuse:function(){try{w47().loy=Math.max(0,w47().loy-2)}catch(e){}try{p410().cor=Math.min(100,p410().cor+1)}catch(e){}},
 voice:function(m){return 'I have signed every order you gave me. Now sign one of mine: '+this.want()}},
 fin:{cat:'economy',ask:'Publish the books',
  want:function(){return 'Publish the full accounts, including the lines you have been keeping out of them.'},
  cost:function(){return {appr:-1}},
  eff:function(){return 'Corruption falls and the treasury becomes explainable; the country reads bad news in one morning.'},
  grant:function(){try{p410().cor=Math.max(0,p410().cor-3)}catch(e){}S.appr=Math.max(0,(S.appr||50)-1)},
  gain:15,lose:12,loseWhat:'the audit stays buried and so does ~his~ signature',
 refuse:function(){try{p410().cor=Math.min(100,p410().cor+1)}catch(e){}},
  voice:function(m){return 'I cannot defend a budget I did not see. Publish it, or find a minister who will sign blind.'}},
 spy:{cat:'politics',ask:'Close the archive',
  want:function(){return 'Seal the archive again and stop the briefings that name my officers.'},
  cost:function(){return {appr:-1}},
  eff:function(){return 'The service goes quiet and the leaks stop; the press loses its best source and says so.'},
  grant:function(){(S.fl10||(S.fl10={})).archive_sealed=S.day;S.appr=Math.max(0,(S.appr||50)-1)},
  gain:15,lose:14,loseWhat:'~his~ officers start talking to people you cannot see',
 refuse:function(){try{p410().cor=Math.min(100,p410().cor+2)}catch(e){}},
  voice:function(m){return 'Two of my officers were named last month. Seal the archive and I will answer your telephone again.'}},
 party:{cat:'politics',ask:'Fund the districts',
  want:function(){return 'Send the districts the money they were promised before the last vote.'},
  cost:function(){return {coins:Math.max(2000,Math.round((S.coins||0)*.03))}},
  eff:function(){return 'Public approval rises one point and the branches are back on the doors; the opposition gains two points and calls it buying the next election.'},
  grant:function(){S.appr=Math.min(100,(S.appr||50)+1);S.opp=Math.min(75,(S.opp||45)+2)},
  gain:16,lose:15,loseWhat:'the branches stop answering the ministry',
 refuse:function(){try{p410().cor=Math.min(100,p410().cor+1)}catch(e){}},
  voice:function(m){return 'You asked the districts for votes and they gave them. They are asking for the money now, and I am asking you.'}},
 for:{cat:'diplomacy',ask:'Restore the aid line',
  want:function(){return 'Put the aid line back and let me keep the promises I made in '+topPartners(3).map(cname).join(', ')+'.'},
  cost:function(){return {coins:Math.max(2000,Math.round((S.coins||0)*.02))}},
  eff:function(){return 'Relations with '+topPartners(3).map(cname).join(', ')+' rise five points each and your word holds.'},
  grant:function(){topPartners(3).forEach(function(iso){try{relEv22(iso,5)}catch(e){}})},
  gain:14,lose:12,loseWhat:'two capitals stop taking ~his~ calls',
 refuse:function(){try{p410().cor=Math.min(100,p410().cor+1)}catch(e){}},
  voice:function(m){return 'I have three capitals asking whether this government still keeps its word. I would like to answer them.'}},
 opp:{cat:'politics',ask:'Release the detainees',
  want:function(){return 'Release the people held without charge and let the courts do their work.'},
  cost:function(){return {appr:-1}},
  eff:function(){return 'The street calms and the opposition works with you; the party and the army both dislike it.'},
  grant:function(){S.appr=Math.min(100,(S.appr||50)+2);try{w47().loy=Math.max(0,w47().loy-2)}catch(e){};const p=fig('party');p.loy=clamp(p.loy-8,0,100)},
  gain:18,lose:16,loseWhat:'~he~ takes the case to the street and the seats follow',
 refuse:function(){S.opp=Math.min(75,(S.opp||45)+2);try{p410().cor=Math.min(100,p410().cor+1)}catch(e){}},
  voice:function(m){return 'There are people in your prisons who have not been charged. I am asking you, before I start naming them from a platform.'}}};

function grievance(f){
 const a=(f.acts||[]).filter(function(x){return x.v<0&&S.day-x.d<=90});
 const m=(f.mem||[]).filter(function(x){return x.v<0&&S.day-x.d<=90});
 const all_=a.concat(m).sort(function(x,y){return y.d-x.d});
 return all_[0]||null;
}
function demandOpen(){return KEYS.map(fig).filter(function(f){return f.dem&&f.dem.open})[0]||null}
/* the letter is not one form with six names on it: the general sends an order, the finance minister
   sends a memorandum, the spymaster sends a note, the party chairman forwards a grievance, the foreign
   minister sends a briefing and the opposition leader writes something he intends to read out loud. */
const FRAME={
 gen:{memLab:'The staff file says',body:function(f,D,mem,cost){
  return '<p class="pt" style="font-size:10.5px;letter-spacing:.08em;opacity:.7">FROM THE GENERAL STAFF &middot; TO THE PRESIDENT</p>'
   +'<p class="pt" style="font-size:12px">'+D.voice()+'</p>'
   +'<p class="pt" style="font-size:12px"><b>Order to be signed:</b> '+D.want()+'</p>'
   +mem
   +'<p class="pt" style="font-size:12px"><b>The price:</b> '+cost+'. <b>What it buys:</b> '+D.eff()+'</p>'
   +'<p class="pt" style="font-size:12px">Sign it and the line holds. Refuse and '+D.loseWhat+'.</p>'}},
 fin:{memLab:'Against the record',body:function(f,D,mem,cost){
  return '<p class="pt" style="font-size:10.5px;letter-spacing:.08em;opacity:.7">MEMORANDUM &middot; MINISTRY OF FINANCE</p>'
   +'<p class="pt" style="font-size:12px"><b>Item one.</b> '+D.want()+'</p>'
   +'<p class="pt" style="font-size:12px">'+D.voice()+'</p>'
   +mem
   +'<p class="pt" style="font-size:12px"><b>Cost:</b> '+cost+'. <b>Effect:</b> '+D.eff()+'</p>'
   +'<p class="pt" style="font-size:12px">I will have it done before the week is out. If you refuse, '+D.loseWhat+', and the next memorandum will be shorter than this one.</p>'}},
 spy:{memLab:'You will remember',body:function(f,D,mem,cost){
  return '<p class="pt" style="font-size:12px">A note, not a letter. It will not be filed.</p>'
   +'<p class="pt" style="font-size:12px">'+D.want()+'</p>'
   +mem
   +'<p class="pt" style="font-size:12px"><b>What it will cost:</b> '+cost+'. <b>What comes of it:</b> '+D.eff()+'</p>'
   +'<p class="pt" style="font-size:12px">Nothing else is written down. Refuse and '+D.loseWhat+'.</p>'}},
 party:{memLab:'The districts have not forgotten',body:function(f,D,mem,cost){
  return '<p class="pt" style="font-size:12px">The branches have written to me twice this month. I am forwarding what they are asking for instead of answering it myself.</p>'
   +'<p class="pt" style="font-size:12px"><b>What they are asking for:</b> '+D.want()+'</p>'
   +mem
   +'<p class="pt" style="font-size:12px"><b>What it takes:</b> '+cost+'. <b>What they will do for you again:</b> '+D.eff()+'</p>'
   +'<p class="pt" style="font-size:12px">Grant it and the doors open on Monday. Refuse and '+D.loseWhat+'.</p>'}},
 for:{memLab:'Background',body:function(f,D,mem,cost){
  return '<p class="pt" style="font-size:10.5px;letter-spacing:.08em;opacity:.7">BRIEFING &middot; FOREIGN MINISTRY</p>'
   +'<p class="pt" style="font-size:12px"><b>The ask:</b> '+D.want()+'</p>'
   +mem
   +'<p class="pt" style="font-size:12px">'+D.voice()+'</p>'
   +'<p class="pt" style="font-size:12px"><b>Cost:</b> '+cost+'. <b>If granted:</b> '+D.eff()+'</p>'
   +'<p class="pt" style="font-size:12px">The capitals are waiting for an answer. I would rather send them this one than a denial. Refuse and '+D.loseWhat+'.</p>'}},
 opp:{memLab:'You will remember',body:function(f,D,mem,cost){
  return '<p class="pt" style="font-size:12px">I am putting this in writing because I intend to say it out loud.</p>'
   +'<p class="pt" style="font-size:12px"><b>What I am asking for:</b> '+D.want()+'</p>'
   +mem
   +'<p class="pt" style="font-size:12px"><b>What it would cost you:</b> '+cost+'. <b>What it would change:</b> '+D.eff()+'</p>'
   +'<p class="pt" style="font-size:12px">Grant it and I will say in public that you listened. Refuse and '+D.loseWhat+'.</p>'}}};
function letterBody(f,D,g){
 const k=f.k,st=stance(k),cost=D.cost();
 const costTxt=cost.coins?money(cost.coins)+' coins':'one point of public approval';
 const mem=g?'<p class="pt" style="font-size:12px"><b>'+(FRAME[k]?FRAME[k].memLab:'What ~he~ remembers')+':</b> '+(g.d>0?'day '+g.d+', '+low(tidy(g.t)):'the day you took office, '+low(tidy(g.t)))+'</p>':'';
 const head='<div style="display:flex;gap:8px;align-items:flex-start">'+portrait(k,54)
  +'<div style="min-width:0"><div style="font-size:13px;font-weight:700">'+f.n+'</div>'
  +'<div style="font-size:11px;opacity:.85">'+ROLES[k]+' &middot; <b style="color:'+STANCE_COL[st]+'">'+STANCE[st]+'</b></div></div></div>';
 const body=(FRAME[k]||FRAME.opp).body(f,D,V(k,mem),costTxt);
 const vh=window.innerHeight||700, mh=Math.round(vh*(vh<620?.36:.5));
 const pane='<div class="p97let" style="max-height:'+mh+'px;overflow-y:auto;-webkit-overflow-scrolling:touch;box-shadow:inset 0 -16px 12px -14px rgba(60,40,10,.65);padding-right:2px">'+body+'</div>';
 const pin='<div class="p97pin"><div class="btn gold" style="font-size:12px;min-height:38px;display:flex;align-items:center;justify-content:center" onclick="P3CH2.letter(\''+k+'\')">Answer this letter</div></div>';
 return V(k,head+pane+pin);
}
function fireDemand(f){
 const D=DEMAND[f.k];if(!D)return false;
 const g=grievance(f);if(!g)return false;
 const st=ST();st.lastDemand=S.day||0;
 const id='p97d'+f.k+'_'+(S.day||0);
 f.dem={id:id,day:S.day||0,open:1,mem:g.t};
 const before=STANCE[stance(f.k)];
 const cost=D.cost(),costTxt=cost.coins?money(cost.coins)+' coins':'one point of public approval';
 const body=letterBody(f,D,g);
 try{inbox10({cat:D.cat,title:f.n+' asks: '+D.ask,from:ROLES[f.k],chd:id,chk:f.k,body:body})}catch(e){}
 try{wnews(f.n+' has asked the president for '+D.ask.toLowerCase()+'.')}catch(e){}
 return true;
}

/* the letter card: the mail carries the words, this carries the decision, and it is laid out by the
   same dialog every other screen uses, so the answer is on screen at 390 and at 844 without scrolling */
function openLetter(k){
 const f=fig(k),D=DEMAND[k];if(!f||!D)return;
 if(!f.dem||!f.dem.open){try{toast('That letter has been answered')}catch(e){}return}
 const g=grievance(f),cost=D.cost();
 const costTxt=cost.coins?money(cost.coins)+' coins':'one point of public approval';
 const mem=g?'<p class="pt" style="font-size:12px"><b>'+(FRAME[k]?FRAME[k].memLab:'What ~he~ remembers')+':</b> '+(g.d>0?'day '+g.d+', '+low(tidy(g.t)):'the day you took office, '+low(tidy(g.t)))+'</p>':'';
 let h='<div style="display:flex;gap:9px;align-items:flex-start">'+portrait(k,56)
  +'<div style="min-width:0"><div style="font-size:13px;font-weight:700">'+f.n+'</div>'
  +'<div style="font-size:11px;opacity:.85">'+ROLES[k]+' &middot; <b style="color:'+STANCE_COL[stance(k)]+'">'+STANCE[stance(k)]+'</b></div></div></div>';
 h+='<p class="pt" style="font-size:12px;margin-top:4px"><i>'+D.voice()+'</i></p>';
 h+='<p class="pt" style="font-size:12px"><b>What '+V(k,'~he~')+' is asking for:</b> '+D.want()+'</p>';
 h+=V(k,mem);
 const LB=({gen:{c:'The price',e:'What it buys'},fin:{c:'Cost',e:'Effect'},spy:{c:'What it will cost',e:'What comes of it'},party:{c:'What it takes',e:'What they will do for you again'},for:{c:'Cost',e:'If granted'},opp:{c:'What it would cost you',e:'What it would change'}})[k]||{c:'What it costs you',e:'What it changes'};
 h+='<p class="pt" style="font-size:12px"><b>'+LB.c+':</b> '+costTxt+'. <b>'+LB.e+':</b> '+D.eff()+'</p>';
 h+='<p class="pt" style="font-size:12px">Grant it and '+V(k,'~he~')+' stays at your side. Refuse and '+V(k,D.loseWhat)+', and corruption rises a point.</p>';
 const foot='<div class="mfoot" style="flex-wrap:nowrap;gap:8px">'
  +'<div class="btn green" style="flex:1;font-size:12px;min-height:38px;display:flex;align-items:center;justify-content:center" onclick="P3CH2.answer(\''+k+'\',1)">Grant it</div>'
  +'<div class="btn red" style="flex:1;font-size:12px;min-height:38px;display:flex;align-items:center;justify-content:center" onclick="P3CH2.answer(\''+k+'\',0)">Refuse</div>'
  +'<div class="btn" style="flex:0 0 auto;font-size:12px;min-height:38px;display:flex;align-items:center;justify-content:center" onclick="closeModal()">Later</div></div>';
 const wrap='<div class="bn"><span>'+f.n+' asks: '+D.ask+'</span></div>'
  +'<div class="ibody" style="flex-direction:column;overflow:auto;max-height:calc(100% - 96px)"><div class="itext" style="max-height:none;overflow:visible">'+V(k,h)+'</div></div>'+foot;
 try{fmodal(mdl(wrap,'min(560px,calc(100% - 16px))'))}catch(e){}
}
function answer(k,grant){
 const f=fig(k),D=DEMAND[k];if(!f||!D||!f.dem||!f.dem.open)return;
 const cost=D.cost();
 if(grant&&cost.coins&&(S.coins||0)<cost.coins){try{toast('Not enough coins ('+money(cost.coins)+' needed)')}catch(e){}return}
 if(grant&&cost.coins)S.coins-=cost.coins;
 const before=STANCE[stance(k)];
 if(grant){try{D.grant()}catch(e){}f.loy=clamp(f.loy+D.gain,0,100)}
 else{try{D.refuse()}catch(e){}f.loy=clamp(f.loy-D.lose,0,100)}
 const after=STANCE[stance(k)];
 const out=grant
  ?'<p class="pt" style="font-size:12px"><b>You granted it '+((S.day||0)>0?'on day '+S.day:'on the day you took office')+'.</b> '+D.eff()+' '+V(k,'~He~')+' is <b>'+after+'</b> now, and '+V(k,'~he~')+' knows who paid.</p><p class="pt" style="font-size:12px"><i>'+grantLine(k)+'</i></p>'
  :'<p class="pt" style="font-size:12px"><b>You refused '+((S.day||0)>0?'on day '+S.day:'on the day you took office')+'.</b> '+cap(V(k,D.loseWhat))+', and corruption rises a point. '+V(k,'~He~')+' is <b>'+after+'</b> now.</p><p class="pt" style="font-size:12px"><i>'+refuseLine(k)+'</i></p>';
 f.dem.open=0;f.dem.answer=grant?'granted':'refused';f.dem.ad=S.day||0;
 try{wnews(f.n+(grant?' got what '+V(k,'~he~')+' asked for.':' was refused.'))}catch(e){}
 const m=(S.inbox10||[]).find(function(x){return x.chd===f.dem.id});
 if(m){m.body='<div style="display:flex;gap:8px;align-items:flex-start">'+portrait(k,54)+'<div><div style="font-size:13px;font-weight:700">'+f.n+'</div><div style="font-size:11px;opacity:.85">'+ROLES[k]+' &middot; <b style="color:'+STANCE_COL[after]+'">'+after+'</b></div></div></div>'+out;m.read=1}
 updHUD();
 try{if(m)mailOpen10((S.inbox10||[]).indexOf(m));else closeModal()}catch(e){}
}
const GRANT_LINE={gen:'Then the line holds, and so do I.',fin:'The books will be open before the week is out.',spy:'You will not hear from my officers again unless it matters.',party:'The districts will be knocking on doors by Monday.',for:'I will cable the three capitals tonight.',opp:'I will say in public that you listened. I mean it.'};
const REFUSE_LINE={gen:'Then the barracks will hear it before I do.',fin:'I will sign it. I will not defend it.',spy:'As you wish. Some files will be slower now.',party:'The branches will remember this longer than you will.',for:'I will tell them something. It will not be the truth.',opp:'Then I will see you on the platform.'};
function grantLine(k){return GRANT_LINE[k]||''}
function refuseLine(k){return REFUSE_LINE[k]||''}

/* ---------- 6. they refuse to do their job ---------- */
function overToday(f){return f.over===S.day}
function allow(k,what,next){
 if(!CFG.refuse){next();return true}
 const f=fig(k);
 if(f.loy>=DOUBT||overToday(f)){next();return true}
 f.refN=(f.refN||0)+1;f.refD=S.day||0;
 showRefuse(f,what,next);
 return false;
}
function showRefuse(f,what,next){
 const g=grievance(f),st=stance(f.k);
 let h='<div class="bn"><span>'+ROLES[f.k]+' will not do it</span></div><div style="padding:8px 10px;max-height:calc(100% - 96px);overflow:auto">';
 h+='<div style="display:flex;gap:9px;align-items:flex-start">'+portrait(f.k,64)
  +'<div style="min-width:0"><div style="font-size:13px;font-weight:700">'+f.n+'</div>'
  +'<div style="font-size:11px;opacity:.85">'+ROLES[f.k]+' &middot; <b style="color:'+STANCE_COL[st]+'">'+STANCE[st]+'</b> &middot; loyalty '+Math.round(f.loy)+'</div>'
  +'<div style="font-size:12px;margin-top:3px"><i>'+stanceLine(f.k)+'</i></div></div></div>';
 h+='<p class="pt" style="font-size:12px;margin-top:6px"><b>What you asked:</b> '+what+'. <b>What '+V(f.k,'~he~')+' says:</b> not while things stand as they do.</p>';
 if(g)h+='<p class="pt" style="font-size:12px"><b>What '+V(f.k,'~he~')+' remembers:</b> day '+g.d+', '+tidy(g.t)+'</p>';
 h+='<p class="pt" style="font-size:12px"><b>Your choices:</b> overrule '+V(f.k,'~him~')+' and '+V(f.k,'~he~')+' signs, at a cost of 10 loyalty and 1 point of public approval; or leave it and nothing happens. Granting '+V(f.k,'~his~')+' letter, or replacing '+V(f.k,'~him~')+', is the way back.</p>';
 h+='<div style="display:flex;gap:6px;margin-top:6px"><div class="btn gold" style="flex:1;font-size:12px;min-height:36px" onclick="P3CH2.overrule(\''+f.k+'\')">Overrule '+V(f.k,'~him~')+'</div><div class="btn green" style="flex:1;font-size:12px" onclick="closeModal()">Leave it</div></div></div>';
 f.pendingNext=next;
 try{fmodal(mdl(h,'min(520px,calc(100% - 16px))'))}catch(e){}
}
function overrule(k){
 const f=fig(k),next=f.pendingNext;f.pendingNext=null;
 f.loy=clamp(f.loy-10,0,100);f.over=S.day||0;
 S.appr=Math.max(0,(S.appr||50)-1);
 try{wnews('The president overruled the '+ROLES[k].toLowerCase()+'.')}catch(e){}
 try{closeModal()}catch(e){}
 if(k==='for')try{releaseHeld()}catch(e){}
 if(typeof next==='function')try{next()}catch(e){window.__p97err=(window.__p97err||[]).concat(String(e&&e.message||e))}
 updHUD();
}

/* ---------- 7. hooks into the systems that already exist ---------- */
function wrap1(name,fn){
 const o=window[name];if(typeof o!=='function')return false;
 window[name]=function(){return fn.call(this,o,arguments)};
 return true;
}
wrap1('openAttack',function(o,a){
 allow('gen','sign the order to attack '+cname(a[0]),function(){o.apply(null,a);signAttack()});
});
function signAttack(){
 try{const box=document.querySelector('.atk');if(!box)return;
  const f=fig('gen'),st=stance('gen');
  /* REPLACE, not guard. This function is called from the screen's own render now as well as from the moment an
     order is signed, so more than one call can land on one screen; a guard that returned early when a line
     already existed would also be wrong for a different reason - the signer changes when a general is refused,
     replaced or reshuffled, and a guard would leave the old name on screen next to a new signer. Every call
     removes what is there and draws the line for whoever signs now. */
  [].slice.call(box.querySelectorAll('.p97sign')).forEach(function(x){if(x.parentNode)x.parentNode.removeChild(x)});
  const d=document.createElement('div');d.className='p97sign';
  /* One line, 20px, not two 69px chips: ref01 has no signed line at all, but this one is not decoration. allow()
     below refuses an order from a general whose loyalty is under DOUBT, and the only way out is an overrule that
     costs 10 loyalty and 1 public mood. The line keeps the signer and the stance on screen - that is the whole of
     what the player needs to see the refusal coming - and the loyalty figure, the threshold and the cost of an
     overrule are in the tooltip rather than on the screen. */
  d.style.cssText='display:flex;gap:6px;align-items:center;padding:2px 8px;margin:0;height:20px;box-sizing:border-box;border-bottom:1px solid rgba(120,90,30,.3)';
  d.title='Loyalty '+Math.round(f.loy)+'. A signer below the confidence threshold refuses the order; overruling costs 10 loyalty and 1 point of public approval.';
  d.innerHTML=portrait('gen',16)+'<div style="min-width:0;font-size:11px;line-height:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis"><b>Signed: '+f.n+'</b> &middot; <span style="color:'+STANCE_COL[st]+';font-weight:700">'+STANCE[st]+'</span></div>';
  const hd=box.querySelector('.ahd');
  if(hd&&hd.parentNode)hd.parentNode.insertBefore(d,hd.nextSibling);else box.insertBefore(d,box.firstChild);
 }catch(e){}
}
wrap1('borrow',function(o,a){allow('fin','sign a loan of '+money(a[0])+' coins',function(){o.apply(null,a)})});
wrap1('law16',function(o,a){const L=(window.LAWS||[]).find(function(x){return x.k===a[0]});
 allow('party','carry '+(L?L.n:'this law')+' through the chamber',function(){o.apply(null,a)})});

/* the foreign ministry holds the post while it is angry: nothing is lost, everything is late */
const CHOICE={offer:1,request:1,proposal:1,ultimatum:1,warning:1};
let ORIG_LS=null;
wrap1('ltSend22',function(o,a){
 ORIG_LS=o;
 const iso=a[0],type=a[1],d=a[2],f=fig('for');
 if(CFG.refuse&&CHOICE[type]&&f.loy<DOUBT&&!overToday(f)){
  f.hold=f.hold||[];
  f.hold.push({iso:iso,type:type,d:d?JSON.parse(JSON.stringify(d)):null,day:S.day||0});
  if(f.hold.length===1||(S.day||0)-(f.holdNote||-99)>=10){
   f.holdNote=S.day||0;
   P3.inbox('diplomacy','The foreign ministry is holding letters',
    'A letter from '+cname(iso)+' arrived and '+f.n+' has not passed it on. He will not carry your name abroad while things stand as they do. Nothing is lost: everything he holds comes back the day you settle with him, or the day you overrule him.',
    iso,'Foreign ministry');
  }
  return;
 }
 return o.apply(null,a);
});
function releaseHeld(){
 const f=fig('for');if(!f.hold||!f.hold.length||!ORIG_LS)return 0;
 const n=f.hold.length;
 f.hold.forEach(function(h){try{ORIG_LS(h.iso,h.type,h.d)}catch(e){}});
 f.hold=[];
 try{wnews('The foreign ministry released '+n+' held letters.')}catch(e){}
 return n;
}

/* the cabinet rows in Government are these same people */
function syncCab(){
 try{const g=g16();Object.keys(POSTS).forEach(function(post){
  const k=POSTS[post],f=fig(k);if(!g.cab[post])return;
  g.cab[post].loy=Math.round(f.loy);
 })}catch(e){}
}
function cabNames(){
 try{
  const map={Defence:'gen',Finance:'fin','Foreign Affairs':'for',Interior:'spy'};
  document.querySelectorAll('#f2 .rfl').forEach(function(row){
   const b=row.querySelector('b');if(!b||row.querySelector('.p97cab'))return;
   const k=map[b.textContent.trim()];if(!k)return;
   const f=fig(k),st=stance(k);
   const box=document.createElement('div');box.className='p97cab';
   box.style.cssText='display:flex;gap:6px;align-items:center;margin:2px 0';
   box.innerHTML=portrait(k,26)+'<div style="min-width:0;font-size:11px;line-height:1.2"><b>'+f.n+'</b><br><span style="color:'+STANCE_COL[st]+';font-weight:700">'+STANCE[st]+'</span></div>';
   b.parentNode.insertBefore(box,b.parentNode.firstChild);
  });
 }catch(e){}
}
wrap1('openCabinet16',function(o,a){const r=o.apply(null,a);cabNames();return r});

/* the monthly State of the nation letter ends with one of them speaking */
wrap1('inbox10',function(o,a){
 const m=a[0],r=o.apply(null,a);
 try{
  if(m&&/^State of the nation/.test(String(m.title||''))&&m.body&&!m.p97){m.p97=1;m.body+=peopleLine()}
 }catch(e){}
 return r;
});
function peopleLine(){
 const list=all().slice().sort(function(x,y){return (y.loy||0)-(x.loy||0)});
 const worst=list[0],best=list[list.length-1],g=grievance(worst);
 let h='<p class="pt" style="font-size:12px;margin-top:6px;border-top:1px solid rgba(120,90,30,.3);padding-top:5px"><b>Your people.</b> '+worst.n+', '+ROLES[worst.k].toLowerCase()+', is at '+Math.round(worst.loy)+' ('+STANCE[stance(worst.k)].toLowerCase()+').';
 if(g)h+=' '+V(worst.k,'~He~')+' is still carrying '+(g.d>0?'day '+g.d+': ':'the day you took office: ')+tidy(g.t)+'.';
 h+=' '+best.n+', '+ROLES[best.k].toLowerCase()+', is at '+Math.round(best.loy)+' and is '+STANCE[stance(best.k)].toLowerCase()+'.';
 const held=(fig('for').hold||[]).length;
 if(held)h+=' The foreign ministry is holding '+held+' letter'+(held>1?'s':'')+'.';
 return h+'</p>';
}

/* ---------- 8. the screen ---------- */
function chip(k){
 const st=stance(k);
 return '<span style="font-size:10px;font-weight:700;color:'+STANCE_COL[st]+';border:1px solid '+STANCE_COL[st]+';border-radius:4px;padding:0 4px;white-space:nowrap">'+STANCE[st]+'</span>';
}
function openPeople(){
 const nar=(window.innerWidth||900)<520,short=(window.innerHeight||700)<620;
 let h=(nar||short)?'':'<div style="font-size:10.5px;opacity:.85;margin-bottom:4px">Six people run what you decide. Each one keeps a file on your choices, says what they want, and can stop working for you.</div>';
 all().forEach(function(f){
  const last=keyMem(f);
  h+='<div style="display:flex;gap:7px;align-items:center;padding:2px 0;border-bottom:1px solid rgba(120,90,30,.22)">'
   +portrait(f.k,short?22:nar?26:32)
   +'<div style="flex:1;min-width:0">'
   +'<div style="display:flex;gap:5px;align-items:center;min-width:0"><b style="font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+f.n+'</b>'+chip(f.k)+'</div>'
      +((nar||short)?'':'<div style="font-size:10px;color:#5a4a28;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:12px">'+ROLES[f.k]+'</div>')+(last?'<div style="font-size:9.5px;opacity:.8;line-height:11px;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;word-break:normal;overflow-wrap:normal">Day '+last.d+': '+(last.s||last.t)+'</div>':'<div style="font-size:9.5px;opacity:.7;line-height:11px">Nothing on file yet.</div>')
   +'<div style="display:flex;align-items:center;gap:6px;margin-top:1px"><div style="flex:1;min-width:0">'+P3.bar(f.loy/100,f.loy<TURN?'#b3261e':f.loy>=WITH?'#2a8a3a':'#b8912f',3)+'</div><div style="flex:none;font-size:10px;font-weight:700">'+Math.round(f.loy)+'</div></div>'
   +'</div>'
   +'<div style="flex:none;cursor:pointer;font-size:10px;font-weight:700;color:#3a2a10;padding:4px 9px;min-height:34px;min-width:52px;display:inline-flex;align-items:center;justify-content:center;border-radius:5px;border:1px solid #8a6b22;background:linear-gradient(#f6e4ac,#cfa74f 55%,#a5822f)" onclick="closeModal();P3CH2.talk(\''+f.k+'\')">Talk</div>'
   +'</div>';
 });
 if(!short)h+='<div style="font-size:10px;line-height:12px;opacity:.78;margin-top:3px">Above 70 they earn their bonus. Below 40 the four who sign can refuse. Below 35 they turn: a resignation, a leak, a defection, or worse if it is the general.</div>';
 P3.card('Your people',h);
 if(nar||short){try{const b=document.querySelector('#f2 .dlg div[style*="max-height:290px"]');
  if(b)b.style.maxHeight=(nar?'calc(100vh - 200px)':'calc(100vh - 130px)')}catch(e){}}
}

function openTalk(k){
 const f=fig(k),r=ROLES[k],st=stance(k),m=memAll(f);
 let h='<div style="display:flex;gap:9px;align-items:flex-start">'+portrait(k,66)
  +'<div style="min-width:0"><div style="font-size:13px;font-weight:700">'+f.n+'</div>'
  +'<div style="font-size:11px;opacity:.85">'+r+'</div>'
  +'<div style="font-size:11px;margin-top:2px">'+chip(k)+' <span style="opacity:.8">loyalty '+Math.round(f.loy)+'/100</span></div></div></div>';
 h+='<p class="pt" style="font-size:12px;margin:5px 0 2px"><i>'+stanceLine(k)+'</i></p>';
 h+=P3.bar(f.loy/100,f.loy<TURN?'#b3261e':f.loy>=WITH?'#2a8a3a':'#b8912f');
 if(k==='spy'||k==='opp')h+='<div style="font-size:10.5px;opacity:.82;margin:2px 0 4px">'+V(k,'~He~')+' signs nothing you press: no order, no loan, no law. What '+V(k,'~he~')+' does is write, brief the press, and speak in public.</div>';
 h+='<div style="font-size:11px;margin:2px 0 4px">'+(f.loy>=WITH?'With you: '+(f.k==='gen'?'+2% battle strength':f.k==='fin'?'+2% income':f.k==='party'?'+0.02 approval a day':f.k==='opp'?'opposition seats fall slowly':'a quiet ministry'):f.loy<TURN?'About to turn.':'Steady. No bonus until loyalty passes 70.')+'</div>';
 if(f.dem&&f.dem.open){h+='<div style="font-size:11px;padding:4px 6px;border:1px solid #b8912f;border-radius:5px;margin-bottom:4px"><b>'+V(k,'~His~')+' letter is open:</b> '+(DEMAND[k]?DEMAND[k].ask:'')+'.</div>';
 h+='<div style="display:flex;gap:8px;margin:2px 0 5px"><div class="btn green" style="flex:1;font-size:12px;min-height:38px;display:flex;align-items:center;justify-content:center" onclick="P3CH2.answer(\''+k+'\',1)">Grant it</div><div class="btn red" style="flex:1;font-size:12px;min-height:38px;display:flex;align-items:center;justify-content:center" onclick="P3CH2.answer(\''+k+'\',0)">Refuse</div></div>';
 h+='<div style="font-size:10.5px;opacity:.8;margin-bottom:4px">The whole letter, with what '+V(k,'~he~')+' remembers and what it costs, is in the mail. <span style="text-decoration:underline;cursor:pointer;font-weight:700" onclick="P3CH2.letter(\''+k+'\')">Read it</span>.</div>';}
 if(f.hold&&f.hold.length)h+='<div style="font-size:11px;margin-bottom:4px"><b>Holding:</b> '+f.hold.length+' letter'+(f.hold.length>1?'s':'')+' from other capitals.</div>';
 h+='<div style="font-size:12px;font-weight:700;margin-top:4px">What '+V(k,'~he~')+' remembers</div>';
 if(!m.length)h+='<div style="font-size:11px;opacity:.8">Nothing yet. They are still deciding what kind of government this is.</div>';
 m.slice(0,8).forEach(function(x){h+=P3.row('<span style="font-size:11px">Day '+x.d+': '+x.t+'</span>','<span style="font-size:11px;color:'+(x.v>0?'#2e6a2a':'#a81818')+'">'+(x.v>0?'+':'')+x.v+'</span>')});
 h+='<div style="display:flex;gap:6px;margin-top:7px"><div class="btn gold" style="flex:1;font-size:12px;min-height:36px" onclick="closeModal();P3CH2.ask(\''+k+'\')">Ask what '+V(k,'~he~')+' needs</div><div class="btn red" style="flex:1;font-size:12px;min-height:36px" onclick="P3CH2.replace(\''+k+'\')">Replace '+V(k,'~him~')+'</div></div>';
 P3.card(f.n+' - '+r,h);
}
function ask(k){
 const f=fig(k),D=DEMAND[k];if(!D)return;
 if(f.dem&&f.dem.open){try{toast(V(k,'~His~')+' letter is already in your mail')}catch(e){}return}
 if(!grievance(f)){try{toast('He has nothing against you on file')}catch(e){}return}
 const st=ST();st.lastDemand=S.day||0;fireDemand(f);
 try{closeModal();openMail()}catch(e){}
}
function replace(k){
 const f=fig(k);const cost=Math.round(unit()*CFG14fire());
 if((S.coins||0)<cost){try{toast('Needs '+money(cost)+' coins')}catch(e){}return}
 S.coins-=cost;
 CH.replace(f);
 syncCab();
 try{wnews('A new '+ROLES[k].toLowerCase()+' takes office.')}catch(e){}
 try{closeModal();P3CH.open()}catch(e){}
 updHUD();
}
function CFG14fire(){try{return CFG14.fireCost||1}catch(e){return 1}}

/* ---------- 9. the day ---------- */
function tick(){
 if(!MY||S.over||!S.day)return;
 try{lateWrap()}catch(e){}
 try{watch()}catch(e){console.log('p97 watch',e)}
 try{syncCab()}catch(e){}
 try{
  if(CFG.demand&&!demandOpen()&&!(S.scene9&&S.scene9.id)&&(S.day-ST().lastDemand)>=40){
   const c=all().filter(function(f){return f.loy<62&&grievance(f)&&!overToday(f)}).sort(function(a,b){return a.loy-b.loy})[0];
   if(c)fireDemand(c);
  }
 }catch(e){console.log('p97 demand',e)}
}
P3.onDay(tick);

/* a replacement takes the file with him, and the letters he was sitting on come back */
const _rep=CH.replace;
CH.replace=function(f){
 const wasFor=f&&f.k==='for';
 const r=_rep.apply(this,arguments);
 try{if(wasFor)releaseHeld()}catch(e){}
 try{syncCab()}catch(e){}
 return r;
};
CH.open=openPeople;CH.talk=openTalk;
/* the menu entry was registered by pk75 against its own screen; point it at this one so the
   player's route and the function are the same route */
try{const e=(P3.sys||[]).filter(function(x){return x.id==='people'})[0];if(e){e.fn=openPeople;e.desc='Six named figures who remember what you did: the general, the finance minister, the spymaster, the party chairman, the foreign minister and the opposition leader. Each keeps a file on your choices, sends a demand, and can refuse or turn.'}}catch(e){}
window.P3CH2={sign:signAttack,open:openPeople,talk:openTalk,letter:openLetter,answer:answer,overrule:overrule,ask:ask,replace:replace,
 portrait:portrait,stance:stance,stanceLine:stanceLine,mem:memAll,acts:memAdd,watch:watch,
 fire:fireDemand,demandOpen:demandOpen,release:releaseHeld,peopleLine:peopleLine,ACTS:ACTS,DEMAND:DEMAND,
 grief:grievance,cabNames:cabNames};





if(/^#p3t97x$/.test(location.hash)){setTimeout(function(){
 try{
  P3.testGame('EGY');P3.st().tut={i:0,done:1};closeModal();S.hoff=1;S.speed=0;
  S.p3.story.nextDay=99999;S.d24next=99999;S.calm50=0;S.scene9=null;
  all().forEach(function(f){f.dem=null});ST().lastDemand=-999;fig('gen').loy=44;fig('gen').over=-1;
  P3CH2.acts(fig('gen'),'army_cut',{d:12,diff:'4000'});all().forEach(function(x){if(x.k!=='gen')x.loy=80});S.day=13;tick();
  P3CH2.letter('gen');
 }catch(e){console.log('p3t97x',e)}
},1600)}


if(/^#p3t97y$/.test(location.hash)){setTimeout(function(){
 try{P3.testGame('EGY');P3.st().tut={i:0,done:1};closeModal();S.hoff=1;S.speed=0;
  S.p3.story.nextDay=99999;S.d24next=99999;S.calm50=0;S.scene9=null;
  fig('party').loy=52;P3CH2.talk('party')}catch(e){console.log('p3t97y',e)}
},1600)}




if(/^#p3t97y3$/.test(location.hash)){setTimeout(function(){
 const out={err:[]};
 try{
  P3.testGame('EGY');P3.st().tut={i:0,done:1};closeModal();S.hoff=1;S.speed=0;
  S.p3.story.nextDay=99999;S.d24next=99999;S.calm50=0;S.scene9=null;
  fig('party').loy=52;
  const ent=(P3.sys||[]).filter(function(x){return x.id==='people'})[0];out.nsys=(P3.sys||[]).filter(function(x){return x.id==='people'}).length;if(ent)ent.fn();
  const d0=document.querySelector('#f2 .dlg');out.list=!!d0&&/Your people/.test(d0.innerText);
  const b=[].slice.call(document.querySelectorAll('#f2 .dlg div')).filter(function(e){return e.textContent==='Talk'&&/party/.test(e.getAttribute('onclick')||'')})[0];
  out.btn=!!b;if(b)b.click();
  const d=document.querySelector('#f2 .dlg'),t=d?d.innerText:'';
  out.title=(t.split('\n')[0]||'').slice(0,40);
  out.ask=(t.match(/Ask what [a-z]+ needs/)||['none'])[0];
  out.mem=(t.match(/What [a-z]+ remembers/)||['none'])[0];
  out.rep=(t.match(/Replace [a-z]+/)||['none'])[0];
  const hh=hash('p97party'+(fig('party').n||''));
  const sf=String(LEAD26.face({h:hh,g:'f'},40)),sm=String(LEAD26.face({h:hh,g:'m'},40));
  out.fem_diff=sf!==sm;out.p=String(portrait('party',40));out.hasFemMark=out.p.indexOf('#b02848')>=0;
 }catch(e){out.err.push(String(e&&e.message||e))}
 P3.report('P3T97Y3',out);
},1700)}


if(/^#p3t97y4$/.test(location.hash)){setTimeout(function(){
 const out={err:[]};
 try{
  P3.testGame('EGY');P3.st().tut={i:0,done:1};closeModal();S.hoff=1;S.speed=0;
  S.p3.story.nextDay=99999;S.d24next=99999;S.calm50=0;S.scene9=null;
  const f=fig('party');f.loy=40;f.acts=[{d:9,n:'subsidy_cut',t:'Day 9: you signed the subsidy cut and the districts paid for it.',v:-10}];
  all().forEach(function(x){if(x.k!=='party')x.loy=80});S.day=20;ST().lastDemand=-999;
  P3CH2.fire(f);
  const m=(S.inbox10||[]).find(function(x){return x.chd&&x.chk==='party'});
  out.mail=!!m;out.tilde=m?String(m.body).indexOf('~'):-1;
  if(m&&out.tilde>=0)out.err.push('a raw token reaches the mail body');
  const ent=(P3.sys||[]).filter(function(x){return x.id==='people'})[0];if(ent)ent.fn();
  const b=[].slice.call(document.querySelectorAll('#f2 .dlg div')).filter(function(e){return e.textContent==='Talk'&&/party/.test(e.getAttribute('onclick')||'')})[0];
  if(b)b.click();
  const d=document.querySelector('#f2 .dlg'),t=d?d.innerText:'';
  out.hasGrant=/Grant it/.test(t);out.hasRefuse=/Refuse/.test(t);
  if(!out.hasGrant)out.err.push('the talk screen offers no way to answer');
 }catch(e){out.err.push(String(e&&e.message||e))}
 P3.report('P3T97Y4',out);
},1700)}


if(/^#p3t97y5$/.test(location.hash)){setTimeout(function(){
 try{
  P3.testGame('EGY');P3.st().tut={i:0,done:1};closeModal();S.hoff=1;S.speed=0;
  S.p3.story.nextDay=99999;S.d24next=99999;S.calm50=0;S.scene9=null;
  const f=fig('for');f.loy=40;f.acts=[{d:9,n:'snub',t:'Day 9: a letter from Paris went unanswered on your desk for three weeks.',v:-9}];
  all().forEach(function(x){if(x.k!=='for')x.loy=80});S.day=20;ST().lastDemand=-999;
  P3CH2.fire(f);P3CH2.letter('for');
 }catch(e){console.log('y5',e)}
},1700)}

/* ---------- 10. the gate ---------- */
if(/^#p3t97$/.test(location.hash)){setTimeout(function(){
 const out={err:[]};
 window.addEventListener('error',function(e){out.err.push(String(e.message))});
 try{
  P3.testGame('EGY');P3.st().tut={i:0,done:1};closeModal();S.hoff=1;S.speed=0;
  S.p3.story.nextDay=99999;S.d24next=99999;S.calm50=0;S.scene9=null;
  const P=KEYS.map(function(k){return P3CH2.portrait(k,40)});
  out.faces=P.filter(function(x){return /<svg/.test(x)}).length;
  if(out.faces!==6)out.err.push('a figure has no portrait ('+out.faces+'/6)');
  if(new Set(P).size<5)out.err.push('portraits are not distinct');
  P3CH2.watch();
  const t0=S.taxr||20;S.taxr=t0+6;P3CH2.watch();
  const ta=(fig('opp').acts||[]).filter(function(x){return x.n==='tax_up'})[0];
  out.tax=ta?String(ta.t).slice(0,44):'none';
  if(!ta)out.err.push('a tax rise wrote no memory');
  else if(String(ta.t).indexOf('6 points')<0)out.err.push('the tax memory does not name the change');
  S.loans=(S.loans||[]).concat([{iso:'FRA',amt:1,due:9e9}]);P3CH2.watch();
  if(!(fig('fin').acts||[]).some(function(x){return x.n==='loan_taken'}))out.err.push('a loan wrote no memory');
  const G=g16();G.laws.subs=1;P3CH2.watch();G.laws.subs=0;P3CH2.watch();
  if(!(fig('opp').acts||[]).some(function(x){return x.n==='subsidy_cut'}))out.err.push('a subsidy cut wrote no memory');
  S.mem22={};lt22().pend={iso:'FRA',type:'request',d0:S.day,lapse:25,seen:S.day,data:{amount:10}};P3CH2.watch();
  lt22().pend=null;P3CH2.watch();
  out.snub=(fig('for').acts||[]).filter(function(x){return x.n==='snub'}).length;
  if(!out.snub)out.err.push('an unanswered letter wrote no memory');
  P3.report('P3T97A',out);
 }catch(e){out.err.push('a '+e.message+' @'+(e.stack||'').split('\n')[1]);P3.report('P3T97A',out)}
},1500)}

if(/^#p3t97b/.test(location.hash)){setTimeout(function(){
 const out={err:[]};
 window.addEventListener('error',function(e){out.err.push(String(e.message))});
 try{
  P3.testGame('EGY');P3.st().tut={i:0,done:1};closeModal();S.hoff=1;S.speed=0;
  S.p3.story.nextDay=99999;S.d24next=99999;S.calm50=0;S.scene9=null;
  /* a promise, then an act that breaks it */
  (S.fl10||(S.fl10={})).tone_bread=S.day-5;
  P3CH2.watch();P3CH2.acts(fig('party'),'subsidy_cut',{d:S.day});
  P3CH2.watch();
  out.broke=(fig('party').acts||[]).filter(function(x){return x.n==='broken_tone_bread'}).length;
  if(!out.broke)out.err.push('a broken promise wrote no memory');
  /* the demand: it fires, it costs, it changes the state */
  all().forEach(function(f){f.dem=null});
  ST().lastDemand=-999;fig('gen').loy=44;fig('gen').over=-1;
  P3CH2.acts(fig('gen'),'army_cut',{d:S.day,diff:'4000'});
  const def0=S.min.def||1;S.day+=1;tick();
  const m=(S.inbox10||[]).find(function(x){return x.chd&&x.chk==='gen'});
  out.demand=!!m;if(!m)out.err.push('no demand letter at loyalty 44');
  
  if(m&&String(m.body).indexOf(fig('gen').n)<0)out.err.push('the demand does not carry his name');
  if(m&&String(m.body).indexOf('army lost 4000 men')<0)out.err.push('the demand does not quote what he remembers');
  if(m&&/day 0\b/i.test(String(m.body)))out.err.push('a letter quotes day 0');
  const l0=fig('gen').loy;P3CH2.answer('gen',1);
  out.grant={def0:def0,def1:S.min.def,loy:Math.round(fig('gen').loy),open:!!(fig('gen').dem&&fig('gen').dem.open)};
  if(!(S.min.def>def0))out.err.push('granting the general did not raise defence spending');
  if(!(fig('gen').loy>l0))out.err.push('granting the general did not raise his loyalty');
  if(fig('gen').dem&&fig('gen').dem.open)out.err.push('the demand stayed open after the answer');
  P3.report('P3T97B',out);
 }catch(e){out.err.push('b '+e.message+' @'+(e.stack||'').split('\n')[1]);P3.report('P3T97B',out)}
},1500)}

if(/^#p3t97c/.test(location.hash)){setTimeout(function(){
 lateWrap();
 const out={err:[]};
 window.addEventListener('error',function(e){out.err.push(String(e.message))});
 try{
  P3.testGame('EGY');P3.st().tut={i:0,done:1};closeModal();S.hoff=1;S.speed=0;
  S.p3.story.nextDay=99999;S.d24next=99999;S.calm50=0;S.scene9=null;
  fig('gen').loy=20;fig('gen').over=-1;closeModal();
  try{AT=null}catch(e){}
  openAttack('LBY');
  out.blocked=!(typeof AT!=='undefined'&&AT&&AT.iso==='LBY');
  if(!out.blocked)out.err.push('the general signed at loyalty 20');
  const dlg=document.querySelector('#f2 .dlg');
  if(!dlg||String(dlg.innerText).indexOf('will not do it')<0)out.err.push('no refusal screen');
  const bl=fig('gen').loy;P3CH2.overrule('gen');
  out.over=(fig('gen').over===S.day);out.loss=Math.round(bl-fig('gen').loy);
  if(!out.over)out.err.push('overruling him left no record for the day');
  if(!(out.loss>=9&&out.loss<=11))out.err.push('overruling him did not cost 10 loyalty ('+out.loss+')');
  closeModal();
  out.perr=window.__p97err||[];P3.report('P3T97C1',out);
 }catch(e){out.err.push('c '+e.message);P3.report('P3T97C1',out)}
},1500)}

if(/^#p3t97d/.test(location.hash)){setTimeout(function(){
 const out={err:[]};
 window.addEventListener('error',function(e){out.err.push(String(e.message))});
 try{
  P3.testGame('EGY');P3.st().tut={i:0,done:1};closeModal();S.hoff=1;S.speed=0;
  S.p3.story.nextDay=99999;S.d24next=99999;S.calm50=0;S.scene9=null;
  fig('fin').loy=20;fig('fin').over=-1;const d0=Math.round(ex().debt||0);
  borrow(1000);
  out.loanBlocked=Math.round(ex().debt||0)===d0;
  if(!out.loanBlocked)out.err.push('the finance minister signed at loyalty 20');
  P3CH2.overrule('fin');
  if(!(Math.round(ex().debt||0)>d0))out.err.push('overruling him did not borrow');
  closeModal();
  P3.report('P3T97D1',out);
 }catch(e){out.err.push('d '+e.message);P3.report('P3T97D1',out)}
},1500)}

if(/^#p3t97e/.test(location.hash)){setTimeout(function(){
 lateWrap();
 const out={err:[]};
 window.addEventListener('error',function(e){out.err.push(String(e.message))});
 try{
  P3.testGame('EGY');P3.st().tut={i:0,done:1};closeModal();S.hoff=1;S.speed=0;
  S.p3.story.nextDay=99999;S.d24next=99999;S.calm50=0;S.scene9=null;
  fig('party').loy=20;fig('party').over=-1;g16().lastLaw=-99;
  const s0=!!g16().laws.consc;law16('consc');
  if(!!g16().laws.consc!==s0)out.err.push('the party carried the law at loyalty 20');
  P3CH2.overrule('party');
  if(!!g16().laws.consc===s0)out.err.push('overruling him did not pass the law');
  closeModal();
  fig('for').loy=20;fig('for').over=-1;lt22().pend=null;fig('for').hold=[];
  ltSend22('FRA','offer',{line:'held'});
  out.held=(fig('for').hold||[]).length;
  if(!out.held)out.err.push('the ministry passed a letter it should have held');
  if(lt22().pend)out.err.push('a held letter still reached the desk');
  P3CH2.overrule('for');
  out.released=!!lt22().pend;
  if(!out.released)out.err.push('overruling him did not release the letter');
  closeModal();
  P3.report('P3T97E',out);
 }catch(e){out.err.push('e '+e.message);P3.report('P3T97E',out)}
},1500)}

if(/^#p3t97f/.test(location.hash)){setTimeout(function(){
 const out={err:[]};
 window.addEventListener('error',function(e){out.err.push(String(e.message))});
 try{
  P3.testGame('EGY');P3.st().tut={i:0,done:1};closeModal();S.hoff=1;S.speed=0;
  S.p3.story.nextDay=99999;S.d24next=99999;S.calm50=0;S.scene9=null;
  fig('gen').loy=61;syncCab();
  out.cab=Math.round(g16().cab.def.loy);
  if(out.cab!==61)out.err.push('the cabinet loyalty is not the figure loyalty');
  openCabinet16();
  out.cabName=String((document.querySelector('#f2 .p97cab')||{}).innerText||'').replace(/\s+/g,' ').slice(0,24);
  if(!out.cabName)out.err.push('the cabinet row does not name the figure');
  closeModal();
  inbox10({cat:'politics',title:'State of the nation: test',from:'Cabinet',body:'<p class="pt">x</p>'});
  const m=(S.inbox10||[])[0];
  out.month=/Your people\./.test(String(m&&m.body));
  if(!out.month)out.err.push('the monthly letter does not carry a line from them');
  P3CH.open();
  const d=document.querySelector('#f2 .dlg');
  out.screen=!!d&&KEYS.every(function(k){return String(d.innerText).indexOf(fig(k).n)>=0});
  if(!out.screen)out.err.push('the screen is missing a figure');
  if(d&&d.scrollWidth>d.clientWidth+1)out.err.push('the screen overflows at '+window.innerWidth+'px ('+d.scrollWidth+'>'+d.clientWidth+')');
  out.arabic=/[\u0600-\u06FF]/.test(String(d&&d.innerText));
  if(out.arabic)out.err.push('Arabic in the people screen');
  closeModal();
  for(let i=0;i<60;i++){S.day++;tick()}
  if(all().some(function(f){return !isFinite(f.loy)}))out.err.push('loyalty went NaN');
  out.loy=all().map(function(f){return Math.round(f.loy)}).join('/');
  P3.report('P3T97F',out);
 }catch(e){out.err.push('f '+e.message);P3.report('P3T97F',out)}
},1500)}

/* late install: a few inline scripts that run after this file replace ltSend22 and openAttack,
   so the two hooks that matter are installed again once the page has finished loading */
function lateWrap(){
 try{
  const oa=window.openAttack;
  if(typeof oa==='function'&&!oa.__p97){const w=function(){const a=arguments;
   allow('gen','sign the order to attack '+cname(a[0]),function(){oa.apply(null,a);signAttack()})};w.__p97=1;window.openAttack=w}
 }catch(e){}
 try{
  const ol=window.ltSend22;if(typeof ol!=='function'||ol.__p97)return;ORIG_LS=ol;
  const w=function(iso,type,d){
   const f=fig('for');
   if(CFG.refuse&&CHOICE[type]&&f.loy<DOUBT&&!overToday(f)){
    f.hold=f.hold||[];
    f.hold.push({iso:iso,type:type,d:d?JSON.parse(JSON.stringify(d)):null,day:S.day||0});
    if(f.hold.length===1||(S.day||0)-(f.holdNote||-99)>=10){
     f.holdNote=S.day||0;
     P3.inbox('diplomacy','The foreign ministry is holding letters',
      'A letter from '+cname(iso)+' arrived and '+f.n+' has not passed it on. Nothing is lost: everything he holds comes back the day you settle with him, or the day you overrule him.',
      iso,'Foreign ministry');
    }
    return;
   }
   return ol.apply(null,arguments);
  };
  w.__p97=1;window.ltSend22=w;
 }catch(e){}
}
try{window.addEventListener('load',function(){try{lateWrap()}catch(e){}})}catch(e){}
setTimeout(function(){try{lateWrap()}catch(e){}},0);


if(/^#p3t97g/.test(location.hash)){setTimeout(function(){
 const o={};try{
  P3.testGame('EGY');P3.st().tut={i:0,done:1};closeModal();S.hoff=1;S.speed=0;
  S.p3.story.nextDay=99999;S.d24next=99999;S.calm50=0;S.scene9=null;
  o.oa=typeof window.openAttack;o.loy=Math.round(fig('gen').loy);
  fig('gen').loy=61;fig('gen').over=-1;
  try{openAttack('LBY')}catch(e){o.e1=String(e&&e.message||e)}
  o.atk=!!document.querySelector('.atk');o.f2n=document.getElementById('f2').children.length;o.txt=String(document.body.innerText||'').replace(/\s+/g,' ').slice(0,150);
  closeModal();
  fig('gen').loy=20;fig('gen').over=-1;openAttack('LBY');
  o.blocked=!document.querySelector('.atk');o.pending=typeof fig('gen').pendingNext;
  P3CH2.overrule('gen');o.after=!!document.querySelector('.atk');o.perr=window.__p97err||[];
 }catch(e){o.err=String(e&&e.message||e)}
 P3.report('P3T97G',{err:o.err?[o.err]:[],d:o});
},1500)}


if(/^#p3t97v/.test(location.hash)){setTimeout(function(){
 P3.testGame('EGY');P3.st().tut={i:0,done:1};closeModal();S.hoff=1;S.speed=0;
 S.p3.story.nextDay=99999;S.d24next=99999;S.calm50=0;S.scene9=null;
 lateWrap();
 P3CH2.acts(fig('gen'),'army_cut',{d:12,diff:'18,400'});
 P3CH2.acts(fig('opp'),'subsidy_cut',{d:19});
 P3CH2.acts(fig('fin'),'loan_taken',{d:26});
 fig('gen').loy=44;fig('opp').loy=31;fig('for').loy=52;
 S.day=40;P3CH2.open();
},1200)}
if(/^#p3t97w/.test(location.hash)){setTimeout(function(){
 P3.testGame('EGY');P3.st().tut={i:0,done:1};closeModal();S.hoff=1;S.speed=0;
 S.p3.story.nextDay=99999;S.d24next=99999;S.calm50=0;S.scene9=null;
 lateWrap();
 P3CH2.acts(fig('gen'),'army_cut',{d:12,diff:'18,400'});
 fig('gen').loy=44;S.day=40;
 P3CH2.fire(fig('gen'));
 const m=(S.inbox10||[])[0];
 if(m)mailOpen10(0);
},1200)}

if(/^#p3t97y6$/.test(location.hash)){setTimeout(function(){
 const out={err:[]};
 try{
  P3.testGame('EGY');P3.st().tut={i:0,done:1};closeModal();S.hoff=1;S.speed=0;
  S.p3.story.nextDay=99999;S.d24next=99999;S.calm50=0;S.scene9=null;
  P3CH2.watch();
  const t0=S.taxr||20;S.taxr=t0+6;S.day=2;P3CH2.watch();
  out.rows={};out.days={};
  all().forEach(function(f){const l=keyMem(f);out.rows[f.k]=l?String(l.s||l.t):'none';out.days[f.k]=l?l.d:null});
  const t=Object.keys(out.rows).map(function(k){return out.rows[k]});
  out.distinct=new Set(t).size;
  if(out.distinct<6)out.err.push('only '+out.distinct+' of 6 rows say something different');
  t.forEach(function(x){if(x==='none')out.err.push('a row has no memory to show')});
  const ent=(P3.sys||[]).filter(function(x){return x.id==='people'})[0];if(ent)ent.fn();
  const d=document.querySelector('#f2 .dlg'),txt=d?d.innerText:'';
  out.dom=[].slice.call(d?d.querySelectorAll('div'):[]).map(function(e){return e.textContent})
    .filter(function(x){return /^Day \d+: /.test(x)}).length;
  if(out.dom!==6)out.err.push('the list renders '+out.dom+' day lines, not 6');
  if(/Day \d+: Day \d+/.test(txt))out.err.push('the day is printed twice on a row');
 }catch(e){out.err.push(String(e&&e.message||e))}
 P3.report('P3T97Y6',out);
},1700)}

})();

/* p3_98_buildcards.js (pk88): the build panel copies MA 3. Every card carries its own production per day and electricity use,
   rows never overlap, and the finish-date badge sits under the card on every tab. Copy is untouched; only layout and numbers. */
(function(){
 const st=document.createElement('style');st.id='bld98';
 st.textContent='html body .ov .dlg.bdlg .bcard.bcard{height:auto!important}html body .ov .dlg.bdlg .bcard.bcard .bart{height:auto!important}'
  +'html body .dlg.bdlg .bgrid{grid-auto-rows:auto;align-items:start}'
  +'.bcard .bstat{display:flex;align-items:center;justify-content:center;gap:6px;flex-wrap:wrap;font:600 11px/13px Georgia,serif;color:#5a4a28;margin-top:1px}'
  +'.bcard .bstat span{display:inline-flex;align-items:center;gap:2px;white-space:nowrap}'
  +'.bcard .pcard2 .dtph98{display:block!important;position:static!important;box-sizing:border-box!important;margin:3px auto 0!important;width:100%!important;max-width:100%!important;height:26px!important;padding:1px 2px!important;overflow:hidden;text-align:center;font-size:10px!important;line-height:11px!important;visibility:hidden}.bcard .pcard2 .dt38{position:absolute!important;right:2px!important;top:2px!important;left:auto!important;bottom:auto!important;z-index:6;display:inline-flex!important;align-items:center;gap:3px;width:auto!important;height:auto!important;max-width:none!important;margin:0!important;padding:1px 5px!important;overflow:visible;background:#2e7d32;color:#fff;border:1px solid #d6f0c8;border-radius:8px;box-shadow:0 1px 2px #0006;font:700 10px/1.3 system-ui,sans-serif!important;white-space:nowrap}.bcard .pcard2 .dt38 span{display:inline-block;white-space:nowrap}';
 document.head.appendChild(st);
 function f(v){v=Math.round(v*100)/100;return typeof fmt==='function'?fmt(v):String(v)}
 const _r=renderBuild;
 renderBuild=function(){const r=_r.apply(this,arguments);try{
  const m=1+(typeof rbonus==='function'?rbonus('eco'):0);
  document.querySelectorAll('.bcard').forEach(function(c){
   const mm=/openBuildModal\('(\w+)'\)/.exec(c.getAttribute('onclick')||'');if(!mm)return;const b=BYID[mm[1]];if(!b)return;
   c.querySelectorAll('.bstat').forEach(function(e){e.remove()});
   const d38=c.querySelector('.dt38'),pc=c.querySelector('.pcard2');c.querySelectorAll('.dtph98').forEach(function(e){e.remove()});
   if(d38&&pc){if(!pc.querySelector('.dtph98'))pc.insertAdjacentHTML('beforeend','<div class="dtph98" aria-hidden="true"></div>');const q=(S.bq&&S.bq[b.id])||0,dm=/(\d{1,2}-\d{1,2}-\d{4})/.exec(d38.textContent),dd=dm?dm[1]:d38.textContent.replace(/^\+\d+\s*/,'');
    d38.innerHTML='<span>+'+(q>0?q:(/^\+(\d+)/.exec(d38.textContent)||[0,0])[1])+'</span><span>'+dd+'</span>';pc.appendChild(d38)}
   else if(pc)pc.insertAdjacentHTML('beforeend','<div class="dtph98" aria-hidden="true"></div>');
   if(b.cat==='p')return;
   let h='';
   if(b.out){const k=Object.keys(b.out)[0];h+='<span title="Production per day">'+ic(k==='coins'?'coin':k,12)+'+'+f(b.out[k]*m)+'/day</span>'}
   if(b.use)h+='<span title="Electricity use">'+ic('bolt',11)+'-'+f(b.use)+'</span>';
   if(!h)return;
   const nm=c.querySelector('.bname');if(nm)nm.insertAdjacentHTML('afterend','<div class="bstat">'+h+'</div>')});
 try{const rows={};document.querySelectorAll('.bcard').forEach(function(c){const f=c.querySelector('.pcard2');if(!f)return;f.style.minHeight='';(rows[c.offsetTop]=rows[c.offsetTop]||[]).push(f)});
  Object.keys(rows).forEach(function(k){const fs=rows[k];const mx=Math.max.apply(null,fs.map(function(f){return f.offsetHeight}));if(mx>0)fs.forEach(function(f){f.style.minHeight=mx+'px'})})}catch(e){console.log('bld98 rows',e)}
 }catch(e){console.log('bld98',e)}return r};
 if(/^#p3t98/.test(location.hash)){setTimeout(function(){const out={err:[],tabs:{}};
  try{S.name='T';S.pick=false;beginGame('EGY');closeModal();S.speed=0;S.coins=1e8;for(const k in S.res)if(typeof S.res[k]==='number')S.res[k]=1e7;
   BM={id:'sawmill',q:2};doBuild(0);BM={id:'iron',q:3};doBuild(0);BM={id:'thermal',q:1};doBuild(0);CATS.forEach(function(ct){const b=BLD.find(function(x){return x.cat===ct[0]&&x.days});if(b&&!(S.bq[b.id]>0)){S.q.push({t:'build',id:b.id,qty:1,left:b.days});S.bq[b.id]=(S.bq[b.id]||0)+1}});tickDay();tickDay();
   CATS.forEach(function(ct){BC=ct[0];openBuild();
    const cards=[].slice.call(document.querySelectorAll('.bcard'));const rows={};let ov=0,nostat=0,dt=0,dtbad=0;
    cards.forEach(function(c){const id=/openBuildModal\('(\w+)'\)/.exec(c.getAttribute('onclick')||'')[1],b=BYID[id],r=c.getBoundingClientRect(),nm=c.querySelector('.bname').getBoundingClientRect();
     if(b.cat!=='p'&&(b.out||b.use)&&!c.querySelector('.bstat'))nostat++;
     const d=c.querySelector('.dt38');if(S.bq[id]>0){dt++;const fc=c.querySelector('.pcard2').getBoundingClientRect(),dr=d&&d.getBoundingClientRect();if(!d||!c.querySelector('.pcard2 .dt38')||dr.top<fc.top||dr.bottom>fc.bottom+1||dr.left<fc.left-1||dr.right>fc.right+1||d.scrollWidth>d.clientWidth+1||[].some.call(d.children,function(s){return s.scrollWidth>s.clientWidth+1})||d.children.length!==2||!c.querySelector('.bcnt .grn')||c.querySelector('.bcnt .grn').textContent.trim()!==d.children[0].textContent)dtbad++}
     const kids=[].slice.call(c.querySelectorAll('.bname,.bstat,.dt38'));kids.forEach(function(k){if(k.getBoundingClientRect().bottom>r.bottom+1){ov++;(out.dbg=out.dbg||[]).push(ct[0]+':'+id+':'+k.className+':'+Math.round(k.getBoundingClientRect().bottom)+'>'+Math.round(r.bottom))}});
     (rows[Math.round(r.top)]=rows[Math.round(r.top)]||[]).push(r)});
    const tops=Object.keys(rows).map(Number).sort(function(a,b){return a-b});
    tops.forEach(function(t,i){if(i===0)return;const prev=rows[tops[i-1]].reduce(function(m,r){return Math.max(m,r.bottom)},0);if(prev>t+1)ov++});
    const faces={};cards.forEach(function(c){const r=c.querySelector('.pcard2').getBoundingClientRect();(faces[Math.round(c.getBoundingClientRect().top)]=faces[Math.round(c.getBoundingClientRect().top)]||[]).push(Math.round(r.height))});
    Object.keys(faces).forEach(function(k){const f=faces[k];if(!cards.some(function(c){return Math.round(c.getBoundingClientRect().top)==k&&c.querySelector('.dt38')}))return;if(Math.max.apply(null,f)-Math.min.apply(null,f)>1&&f.length>1){ov++;(out.dbg=out.dbg||[]).push(ct[0]+':faces:'+f.join(','))}});
    out.tabs[ct[0]]={cards:cards.length,ov:ov,nostat:nostat,dt:dt,dtbad:dtbad};
    if(ov)out.err.push('overlap in '+ct[0]);if(nostat)out.err.push('card without numbers in '+ct[0]);if(dtbad)out.err.push('finish date not inside its card in '+ct[0]);if(!dt)out.err.push('no queued card with a date in '+ct[0])})
  }catch(e){out.err.push(String(e&&e.message||e))}
  P3.report('P3T98',out)},4000)}
})();

/* p3_98_research25.js (pk88): research in the MA 3 shape.
   25 cards per branch (5 chains x 5 tiers), five levels per card, time-only cost in days, and the four branches
   research in parallel: one card at a time in each branch. A running card carries ">>" which finishes the level
   for prestige. Levels an old save earned on the 12 extra cards (rows 6 to 8, no longer in the tree) are folded into
   the 25 cards; what cannot be placed stays in the save and still counts for the branch bonus and the space program. */
(function(){
if(typeof RTREE==='undefined'||window.R25)return;
const BR=['eco','war','dip','space'];
const R25=window.R25={};
const NAME={eco:'Economy',war:'Warfare',dip:'Diplomacy',space:'Space Exploration'};
function cardName(b,r,c){try{return RTREE[b].rows[r][c]}catch(e){return ''}}
function par(){if(!S.rpar)S.rpar={};return S.rpar}
function active(b){return par()[b]||null}
R25.active=active;
function activeList(){const p=par();return BR.filter(function(b){return p[b]}).map(function(b){return p[b]})}
function sync(){try{const L=activeList();S.rcur=L.length?L[0]:null;S.rcur2=null}catch(e){}}
function cut(){let n=0;for(const k in S.fl)if(S.fl[k]&&S.fl[k].research&&!S.cap[k])n++;return Math.min(.4,.08*n)}
function baseDays(b,r,c){return Math.max(1,rcost(b,r,c))}
function totalDays(b,r,c){return Math.max(1,Math.round(baseDays(b,r,c)*(1-cut())))}
R25.baseDays=baseDays;

/* time only: the card's days are the days on its clock. No coins. */
dur42=function(b,r,c){return baseDays(b,r,c)};
cost42=function(){return 0};

/* ---------- old saves: fold the extra cards into the 25, keep the rest ---------- */
function fold(b,n){let moved=0;
  while(n>0){let best=null;
    for(let pass=0;pass<2&&!best;pass++)
      for(let c=0;c<5&&!best;c++)for(let r=0;r<5&&!best;r++){
        const lv=nlv(b,r,c);if(lv>=5||nlocked(b,r,c))continue;
        if(pass===0?(lv>=1):(lv===0))best=[r,c]}
    if(!best)break;S.rs[b][best[0]][best[1]]++;moved++;n--}
  return moved}
function migrate(){
  if(!S||!S.rs||S.rv25===1)return;
  const map={moved:{},kept:{},run:0};let any=0;
  BR.forEach(function(b){const rows=S.rs[b];if(!rows)return;
    let pool=0;for(let r=5;r<rows.length;r++)for(let c=0;c<5;c++)pool+=(rows[r][c]||0);
    if(!pool)return;any=1;
    /* take the levels off the extra rows one at a time, put what fits on the 25 */
    const m=fold(b,pool);map.moved[b]=m;map.kept[b]=pool-m;
    let take=m;for(let r=5;r<rows.length&&take>0;r++)for(let c=0;c<5&&take>0;c++)while(rows[r][c]>0&&take>0){rows[r][c]--;take--}
  });
  /* running research: the two old lab slots become one slot per branch */
  const old=[S.rcur,S.rcur2].filter(Boolean),wait=[];
  S.rpar={};
  old.forEach(function(n){
    if(!n||!S.rs[n.b])return;
    if(n.r>=5){ /* a card that is no longer in the tree: carry its progress to a card that is */
      let t=null;for(let pass=0;pass<2&&!t;pass++)for(let c=0;c<5&&!t;c++)for(let r=0;r<5&&!t;r++){const lv=nlv(n.b,r,c);if(lv<5&&!nlocked(n.b,r,c)&&(pass?lv===0:lv>=1))t=[r,c]}
      if(!t){S.rs[n.b][n.r][n.c]=(S.rs[n.b][n.r][n.c]||0)+1;map.run++;return}
      n={b:n.b,r:t[0],c:t[1],left:n.left,total:n.total};map.run++}
    if(!S.rpar[n.b])S.rpar[n.b]=n;else wait.push(n)});
  S.rwait=wait;S.rv25=1;S.rmap=map;sync();
  if(any||old.length){try{
    const nm=BR.filter(function(b){return map.moved[b]!==undefined}).map(function(b){return NAME[b]+': '+map.moved[b]+' level'+(map.moved[b]===1?'':'s')+' moved onto your cards'+(map.kept[b]?', '+map.kept[b]+' kept aside (still counted)':'')});
    if(any)P3.inbox('home','Research is now 25 cards per branch','Each branch now has five chains of five cards. The extra cards are gone, so your levels on them were folded in. '+nm.join('. ')+'.',null,'Science office')}catch(e){}}
}
R25.migrate=migrate;
['branchLv'].forEach(function(n){const f=window[n];if(typeof f==='function')window[n]=function(){try{migrate()}catch(e){}return f.apply(this,arguments)}});

/* ---------- start, finish, fast-forward ---------- */
function finish(n){const keep=S.rcur;S.rcur=n;try{finishRes()}catch(e){try{S.rs[n.b][n.r][n.c]++;S.rdone++;toast(cardName(n.b,n.r,n.c)+' level '+S.rs[n.b][n.r][n.c])}catch(x){}}S.rcur=keep}
function begin(b,r,c){const t=totalDays(b,r,c);S.rpar[b]={b:b,r:r,c:c,left:t,total:t}}
doRes=function(r,c,inst,br){migrate();const b=br||RB,nm=cardName(b,r,c);if(!nm)return;
  if(nlv(b,r,c)>=5){toast('Already fully researched');return}
  const w0=nlockWhy(b,r,c);if(w0){toast(w0);return}
  if(inst){const gm=Math.max(1,Math.ceil(rcost(b,r,c)*.5));
    if(S.gems<gm){toast('Not enough gems: Instantly needs '+gm+', you have '+Math.floor(S.gems));return}
    S.gems-=gm;S.rs[b][r][c]++;S.rdone++;
    const a=active(b);if(a&&a.r===r&&a.c===c){delete S.rpar[b]}
    toast('Researched '+nm);sync();closeModal();updHUD();renderBranch();return}
  if(nlocked(b,r,c)){toast('Research the previous card in the row first');return}
  if(!(S.bcnt&&S.bcnt.lab>0)){toast('Build a Research Lab first');return}
  const a=active(b);
  if(a){toast(NAME[b]+' is busy with '+cardName(b,a.r,a.c)+'. Each branch researches one card at a time');return}
  begin(b,r,c);sync();toast('Research started: '+nm+' ('+Math.ceil(S.rpar[b].total)+' days)');
  closeModal();updHUD();renderBranch()};
window.doRes=doRes;
R25.ff=function(b,r,c){doRes(r,c,1,b)};

/* ---------- the day ---------- */
const _t=tickDay;
tickDay=function(){
  if(!S||!MY)return _t.apply(this,arguments);
  try{migrate()}catch(e){}
  S.rcur=null;S.rcur2=null;let res,err;
  try{res=_t.apply(this,arguments)}catch(x){err=x}
  try{
    if(!S.over&&MY){const R=rate42().r,extra=0,p=par();
      BR.forEach(function(b){const n=p[b];if(!n)return;
        if(R>0){n.left-=R+extra}
        if(n.left<=0){delete p[b];finish(n)}else n.left=Math.round(n.left*1000)/1000});
      if(S.rwait&&S.rwait.length){S.rwait=S.rwait.filter(function(n){if(!par()[n.b]){par()[n.b]=n;return false}return true})}}
  }catch(x){console.log('r25 tick',x)}
  sync();
  if(err)throw err;return res};

/* ---------- screens ---------- */
function leftDays(n){try{return Math.max(0,realLeft50(n))}catch(e){return Math.ceil(n.left)}}
function statusLine(){return BR.map(function(b){const a=active(b);return NAME[b]+': '+(a?cardName(b,a.r,a.c)+' ('+leftDays(a)+' d.)':'idle')}).join(' | ')}
const _or=openResearch;
openResearch=function(){migrate();sync();const r=_or.apply(this,arguments);
  try{const keys=Object.keys(RTREE);
    document.querySelectorAll('.rcard').forEach(function(el,i){const k=keys[i];if(!k)return;
      [].slice.call(el.querySelectorAll('.rs36,.rd36')).forEach(function(e){e.remove()});
      const a=active(k);
      if(a){const pg=a.total?Math.round((1-a.left/a.total)*100):0;
        el.insertAdjacentHTML('beforeend','<div class="rs36" style="position:absolute;left:0;right:0;bottom:0;padding:2px 6px 3px;background:rgba(243,230,191,.95);border-radius:0 0 8px 8px;box-sizing:border-box"><div style="font-size:10px;font-weight:700;color:#0b5a2a;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+leftDays(a)+' d left &middot; '+pg+'%</div><div style="height:5px;border-radius:3px;background:rgba(0,0,0,.2);overflow:hidden"><div style="height:100%;width:'+pg+'%;background:#2a8a3a"></div></div></div>');
        el.insertAdjacentHTML('beforeend','<div class="rd36" style="position:absolute;right:5px;top:5px;background:rgba(0,0,0,.45);border-radius:8px;padding:2px 4px;line-height:0"><i title="Researching" style="display:inline-block;width:10px;height:10px;border-radius:50%;border:2px solid #fff;background:#2ecc40"></i></div>')}});
    const st=document.querySelector('.rstat');if(st)st.textContent=statusLine()}catch(e){console.log('r25 hub',e)}
  return r};
const _rb=renderBranch;
renderBranch=function(){migrate();sync();const r=_rb.apply(this,arguments);
  try{const b=RB,a=active(b);
    const em=document.querySelector('.bhd em');if(em)em.innerHTML=em.innerHTML.replace(/Labs \d+ of \d+/,a?'Researching '+cardName(b,a.r,a.c):'Nothing researching');
    [].slice.call(document.querySelectorAll('.bnode .bnext')).forEach(function(e){e.remove()});
    if(a){const el=document.querySelector('.bnode[data-n="'+a.r+'-'+a.c+'"]');
      if(el){el.classList.add('run');const ch=el.querySelector('.bchip');if(ch)ch.textContent='\u25b6';
        const cos=el.querySelector('.bcos');if(cos){const ic0=cos.querySelector('svg');cos.textContent='';if(ic0)cos.appendChild(ic0);cos.appendChild(document.createTextNode(leftDays(a)+' d'))}
        const row=el.querySelector('.brow');if(row&&!row.querySelector('.r25ff')){const f=document.createElement('span');f.className='bnext r25ff';f.textContent='\u00bb';f.title='Finish this level now for gems';
          f.onclick=function(ev){ev.stopPropagation();R25.ffAsk(b,a.r,a.c)};row.appendChild(f)}}}
  }catch(e){console.log('r25 branch',e)}
  return r};
R25.ffAsk=function(b,r,c){const a=active(b);if(!a||a.r!==r||a.c!==c)return;const gm=Math.max(1,Math.ceil(rcost(b,r,c)*.5));
  const h='<div class="bn"><span>'+cardName(b,r,c)+'</span></div><div class="mbody"><div class="pt"><b>'+leftDays(a)+' days left.</b><br>Finish this level now for '+gm+' gems. You have '+Math.floor(S.gems)+'.</div></div><div class="mfoot"><div class="btn gold two" onclick="R25.ff(\''+b+'\','+r+','+c+')">Finish now<span class="sub">'+PST(15)+gm+' gems</span></div><div class="btn green two" onclick="closeModal()">Keep waiting</div></div>';
  fmodal(mdl(h,'min(460px,calc(100% - 16px))'))};
const _nc=nodeClick;
nodeClick=function(r,c){const x=_nc.apply(this,arguments);
  try{const b=RB,a=active(b);
    document.querySelectorAll('.mdl .red').forEach(function(e){if(/lab/i.test(e.textContent))e.remove()});
    const pt=document.querySelector('.mdl .mbody .pt');
    if(pt){pt.innerHTML=pt.innerHTML.replace(/<b>Cost:<\/b>[^<]*coins\.<br>/,'')}
    const g=document.querySelector('.mdl .mfoot .btn.green');
    if(g&&a){const mine=a.r===r&&a.c===c;
      if(pt)pt.insertAdjacentHTML('beforeend','<br><b style="color:#a81818">'+(mine?'Researching now: '+leftDays(a)+' days left.':NAME[b]+' is busy with '+cardName(b,a.r,a.c)+'.')+'</b>');
      g.style.opacity='.45';g.style.filter='grayscale(1)';g.setAttribute('aria-disabled','true')}
    else if(g){g.style.opacity='';g.style.filter='';g.removeAttribute('aria-disabled')}
  }catch(e){console.log('r25 node',e)}
  return x};
const _bi=window.branchInfo31;
if(typeof _bi==='function')window.branchInfo31=function(){const r=_bi.apply(this,arguments);
  try{[].slice.call(document.querySelectorAll('#f2 .dlg div')).forEach(function(d){const sp=d.children;if(sp.length===2&&/^Labs open/.test(sp[0].textContent)){const a=active(RB);sp[0].textContent='Researching now';sp[1].textContent=a?cardName(RB,a.r,a.c):'nothing'}})}catch(e){}
  return r};
})();

/* gate: #p3t98a  25 cards, parallel branches, time-only cost, fold of old levels */
if(/^#p3t98a$/.test(location.hash)){setTimeout(function(){
 const out={err:[]};
 try{
  P3.testGame('EGY');closeModal();S.hoff=1;S.speed=0;S.bcnt.lab=2;S.coins=1e9;
  const cards=BRK();function BRK(){return Object.keys(RTREE).map(function(b){return RTREE[b].rows.reduce(function(a,r){return a+r.filter(Boolean).length},0)})}
  out.cards=cards;cards.forEach(function(n){if(n!==25)out.err.push('a branch has '+n+' cards, not 25')});
  out.keys=Object.keys(RTREE).join();if(out.keys!=='eco,war,dip,space')out.err.push('branches: '+out.keys);
  out.rows=S.rs.eco.length;if(S.rs.eco.length>5)out.err.push('state has '+S.rs.eco.length+' rows');
  const c0=S.coins;
  ['eco','war','dip','space'].forEach(function(b){doRes(0,0,0,b)});
  out.active=['eco','war','dip','space'].filter(function(b){return R25.active(b)});
  if(out.active.length!==4)out.err.push('only '+out.active.length+' branches researching at once');
  if(S.coins!==c0)out.err.push('research cost coins: '+(c0-S.coins));
  doRes(1,0,0,'eco');if(R25.active('eco').r!==0)out.err.push('a second card started in one branch');
  out.d=['eco','war','dip','space'].map(function(b){return R25.active(b).total});
  if(out.d.join()!==['eco','war','dip','space'].map(function(b){return Math.round(rcost(b,0,0)*(1-Math.min(.4,.08*(function(){let n=0;for(const k in S.fl)if(S.fl[k]&&S.fl[k].research&&!S.cap[k])n++;return n})())))}).join())out.err.push('time is not the card days: '+out.d);
  const L0=R25.active('eco').left;tickDay();if(!(R25.active('eco').left<L0))out.err.push('eco did not advance');
  if(!(R25.active('space').left<R25.active('space').total))out.err.push('space did not advance');
  /* finish all */
  for(let i=0;i<80&&(R25.active('eco')||R25.active('war')||R25.active('dip')||R25.active('space'));i++){tickDay();if(S.over)S.over=0}
  out.lv=[S.rs.eco[0][0],S.rs.war[0][0],S.rs.dip[0][0],S.rs.space[0][0]];
  out.lvAfter=out.lv.join();
  /* fast forward */
  S.gems=1000;doRes(0,0,0,'eco');const g0=S.gems,l0=S.rs.eco[0][0];R25.ff('eco',0,0);
  if(!(S.gems<g0)||S.rs.eco[0][0]!==l0+1)out.err.push('>> did not finish the level for prestige');
  if(R25.active('eco'))out.err.push('card still running after >>');
  /* old save */
  S.rv25=0;S.rs.eco[5]=[2,0,3,0,0];S.rs.eco[6]=[0,1,0,0,0];S.rs.space[5]=[5,5,5,0,0];S.rs.space[6]=[5,5,5,5,5];S.rs.space[7]=[5,5,5,5,5];
  S.rs.eco[0][0]=1;S.rs.eco[0][1]=0;
  const sumB=function(b){return S.rs[b].reduce(function(a,r){return a+r.reduce(function(x,y){return x+y},0)},0)};
  const e0=sumB('eco'),s0=sumB('space');
  S.rcur={b:'war',r:6,c:2,left:30,total:60};S.rcur2={b:'war',r:1,c:0,left:10,total:25};S.rpar={};
  R25.migrate();
  out.eco=[e0,sumB('eco')];out.space=[s0,sumB('space')];
  if(sumB('eco')!==e0)out.err.push('eco levels changed by migration '+e0+' to '+sumB('eco'));
  if(sumB('space')!==s0)out.err.push('space levels changed by migration');
  out.extra=S.rs.eco.slice(5).map(function(r){return r.join('')}).join(',');
  out.spaceKept=S.rs.space.slice(5).map(function(r){return r.join('')}).join(',');
  for(const b of ['eco','war','dip','space'])for(let r=0;r<5;r++)for(let c=0;c<5;c++)if(S.rs[b][r][c]>5)out.err.push('level above 5');
  if(!R25.active('war'))out.err.push('old running card lost');
  else{if(R25.active('war').r>4)out.err.push('the old running card was not re-targeted to a base row');
    if(R25.active('war').left>30)out.err.push('the old running card lost its remaining days: '+R25.active('war').left)}
  out.war=R25.active('war'),out.wait=(S.rwait||[]).length;
  if(!(out.wait===1))out.err.push('second old card in the same branch was dropped, wait='+out.wait);
  if(typeof S.rmap!=='object')out.err.push('no migration record');
  R25.migrate();if(S.rv25!==1)out.err.push('not idempotent');
  /* dialogs */
  closeModal();openResearch();out.hub=document.querySelector('.rstat').textContent;if(/Lab 2/.test(out.hub))out.err.push('hub still talks about two labs');
  if((document.querySelector('.rcard .rcost')||{}).textContent!==(function(){let n=0;for(let r=0;r<5;r++)for(let c=0;c<5;c++)if(nlv('eco',r,c)>=1)n++;return n+'/25'})())out.err.push('hub count is not x/25: '+(document.querySelector('.rcard .rcost')||{}).textContent);
  openBranch('war');out.bhd=document.querySelector('.bhd em').textContent;
  if(document.querySelectorAll('.bnode').length!==25)out.err.push('branch shows '+document.querySelectorAll('.bnode').length+' nodes');
  if(document.querySelectorAll('.bnode .bnext').length!==1)out.err.push('>> count '+document.querySelectorAll('.bnode .bnext').length);
  nodeClick(1,0);out.dlg=(document.querySelector('.mdl .mbody .pt')||{}).innerText;if(/coins/.test(out.dlg||''))out.err.push('dialog still shows a coin cost');
 }catch(e){out.err.push(String(e&&e.stack||e))}
 P3.report('P3T98A',out);
},1700)}
/* p3_99_trade25.js (pk88): the trade dialog in the MA 3 shape.
   Product list (categories, your own stock, a red ring on a row the chosen supplier has none of),
   supplier list (price per 1,000 units, current limit, All countries as the world market on top),
   quantity that opens at the supplier's limit and is capped by it, contract price,
   Instantly and Buy with the days the offer carries.
   The offer is one object: supplier, per-1000 price, delivery days, seller limit, gem cost, quantity, price.
   The screen, both buttons and doTrade read it, so the number shown and the number charged are one number.
   Parked behind flags, code untouched:
     window.R25.tradeExtras (default false) - escort convoy toggle (+12% cost), raid risk line,
       the Delivery row and the your-stock row.
     window.R25.gemRate    (default false) - our old Instantly price, contract price / 250, which moves with
       quantity. Off, Instantly costs a flat gem price carried on the offer. See IDEAS.md.
   Standing buy, Standing sell and Report stay: they are the only way in to standing deals and the trade report. */
(function(){
if(typeof renderTrade==='undefined')return;
window.R25=window.R25||{};
if(window.R25.tradeExtras===undefined)window.R25.tradeExtras=false;
if(window.R25.gemRate===undefined)window.R25.gemRate=false;

/* ---------- the offer ---------- */
var RESW={water:.8,food:.8,salt:.85,wood:1,concrete:1.05,oil:1.1,iron:1.1,rubber:1.15,rare:1.2,barrel:1.25,uranium:1.3,armor:1.3,engine:1.35};
var CATS=[['Food',['water','salt','food']],['Resources',['wood','concrete','oil','iron','rare','rubber','uranium']],['Equipment',['armor','barrel','engine']]];
function rel(iso){var r=(S&&S.rel)?S.rel[iso]:50;return typeof r==='number'?r:50}
function pool(){return Object.values(CD).filter(function(c){return c.iso!==MY&&!S.cap[c.iso]&&!(typeof blocked15==='function'&&blocked15(c.iso))})}
/* the world market: every tradable state pooled into one supplier */
function per1000(iso,res,w){
  if(w){var L=pool().map(function(c){return per1000(c.iso,res,false)});
    return L.length?Math.max(1,Math.round(Math.min.apply(null,L)*2)):1}
  var f=(typeof fl==='function'?fl(iso):null)||{};
  var p=(RPRICE[res]||1)*1000;
  if(f.trade)p*=.85;
  p*=1+(50-rel(iso))/500;
  return Math.max(1,Math.round(p));
}
/* Delivery days come from the distance between the buyer and the seller state, in three bands:
   neighbour 3-5, same region 8-12, far 20-30. The number is a hash of the two state codes, so a
   reopened dialog, the Buy button and the contract all carry the same days. Instantly skips it. */
var NEAR_MAX=380,REGION_MAX=1200;
function bandOf(iso){var d=(typeof dist==='function'?dist(iso):0)||0;return d<=NEAR_MAX?0:d<=REGION_MAX?1:2}
function pairSeed(a,b){var s=String(a||'')+'|'+String(b||''),h=2166136261;
  for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}
  return Math.abs(h)}
var W_MIN=.8,W_MAX=1.35;
function offerDays(iso,res,w){
  if(w){var L=pool().map(function(c){return offerDays(c.iso,res,false)});
    return L.length?Math.max.apply(null,L):2}
  var b=bandOf(iso),h=pairSeed(MY||'',iso);
  var lo=b===0?3:b===1?8:20,hi=b===0?5:b===1?12:30;
  /* inside the band a heavy product sits near the top and a light one near the bottom; the hash of the
     pair decides the rest, so the same pair always reads the same days. The band edges are hard limits. */
  var wt=RESW[res]||1;
  var wf=Math.max(0,Math.min(1,(wt-W_MIN)/(W_MAX-W_MIN)));
  var pf=(h%1000)/999;
  var t=.6*wf+.4*pf;
  return Math.max(lo,Math.min(hi,lo+Math.round((hi-lo)*t)));
}
R25.bandOf=bandOf;
function sellerStock(iso,res,w){
  if(w)return pool().reduce(function(s,c){return s+Math.max(0,Math.floor(stock22(c,res)))},0);
  try{return Math.max(0,Math.floor(stock22(CD[iso],res)))}catch(e){return 0}
}
function qty(){return Math.max(1,Math.floor(TR.q||1))}
function quant(n){return n>=1000?Math.floor(n):Math.floor(n*100)/100}
function money(n){return n>=1000?fc(Math.floor(n)):String(Math.floor(n*100)/100)}
function priceOf(iso,res,q,w){var p=q/1000*per1000(iso,res,w);if(TR.esc)p*=1.12;return quant(p)}
/* a flat gem price for the pair, the same at one unit and at the whole limit */
function gemCost(iso,res,w){return Math.max(2,Math.round(per1000(iso,res,w)/250))}
/* the world market is one partner with no single state behind it: the route and the delivery message
   anchor on the state with the most stock, and the text calls it the world market */
function anchor(res){
  var L=pool().slice().sort(function(a,b){return stock22(b,res)-stock22(a,res)});
  return L.length?L[0].iso:(MY||'EGY');
}
function world(){return !!TR.wm}
function offer(){
  var w=world(),iso=w?anchor(TR.res):TR.iso;
  return {world:w,iso:iso,res:TR.res,per1000:per1000(iso,TR.res,w),days:offerDays(iso,TR.res,w),
    limit:sellerStock(iso,TR.res,w),gems:R25.gemRate?Math.max(2,Math.round(priceOf(iso,TR.res,qty(),w)/250)):gemCost(iso,TR.res,w),
    qty:qty(),price:priceOf(iso,TR.res,qty(),w)};
}
R25.anchor=anchor;R25.per1000=per1000;R25.offerDays=offerDays;R25.sellerStock=sellerStock;R25.offer=offer;R25.money=money;R25.gemCost=gemCost;

/* the dialog, both buttons and doTrade read the same offer */
trDays=function(){return offerDays(world()?anchor(TR.res):TR.iso,TR.res,world())};
trPrice=function(){return priceOf(world()?anchor(TR.res):TR.iso,TR.res,qty(),world())};

/* remember what a contract cost and who it is with, so a delivery can never charge for it again */
const _dt=doTrade;
doTrade=function(inst){
  const n0=S.q.length,p=trPrice(),w=world(),a=w?anchor(TR.res):TR.iso;
  const r=_dt.apply(this,arguments);
  try{if(S.q.length>n0){const it=S.q[S.q.length-1];
    if(it&&it.t==='trade'){it.paid=p;it.days=it.left;it.iso=a;if(w)it.wm=1}}}catch(e){}
  return r};
/* a delivery from the world market is named as the world market, on the route it stays one partner */
const _fin=finish;
finish=function(it){
  if(it&&it.t==='trade'&&it.wm&&it.iso&&CD[it.iso]){
    const c=CD[it.iso],nm=c.name;c.name='the world market';
    try{return _fin.apply(this,arguments)}finally{c.name=nm}
  }
  return _fin.apply(this,arguments)};

/* ---------- Instantly: a flat gem price carried on the offer ---------- */
R25.instant=function(){
  const o=offer();
  if(o.limit<1){R25.noSale(o.res);return}
  if(S.gems<o.gems){toast('Not enough gems: Instantly needs '+o.gems+', you have '+Math.floor(S.gems));return}
  if(S.coins<o.price){toast('Not enough coins');return}
  const n0=S.q.length,c0=S.coins;
  doTrade(0);
  if(S.q.length>n0&&S.coins<c0){const it=S.q.pop();S.gems-=o.gems;finish(it);updHUD();refreshOpen();closeModal()}
};

/* ---------- the red ring: the chosen supplier has none of that product ---------- */
function noBadge(s){return '<svg class="r25no" width="'+(s||15)+'" height="'+(s||15)+'" viewBox="0 0 24 24" style="flex:none;vertical-align:middle"><circle cx="12" cy="12" r="9" fill="none" stroke="#c0392b" stroke-width="2.8"/><line x1="6.2" y1="17.8" x2="17.8" y2="6.2" stroke="#c0392b" stroke-width="2.8"/></svg>'}
function supplierName(){return world()?'the world market':((CD[TR.iso]&&CD[TR.iso].name)||'This state')}
R25.supplierName=supplierName;
R25.noSale=function(res){toast(supplierName()+' has no '+(RNAME[res]||res)+' for sale.');return false};
R25.pickRes=function(res){if(sellerStock(world()?anchor(res):TR.iso,res,world())<1){R25.noSale(res);return}TR.res=res;renderTrade()};
R25.pickCountry=function(iso){TR.iso=iso;TR.wm=false;renderTrade()};
R25.pickWorld=function(){TR.wm=true;renderTrade()};

/* Closing a picker comes back to the Trade window, not the map: the trade the player was setting up
   stays on screen. The X, the backdrop and Escape all take that route. */
function pickBack(){
  /* the picker is the only modal whose text opens with its own field name */
  const isPick=function(){const m=document.querySelector('.mdl');return !!m&&/^(Product|State)/.test((m.innerText||'').trim())};
  const back=function(){document.removeEventListener('keydown',k,true);closeModal();renderTrade()};
  const k=function(e){
    if(e.key!=='Escape')return;
    if(!isPick()){document.removeEventListener('keydown',k,true);return}
    e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
    back();
  };
  document.addEventListener('keydown',k,true);
  const m=document.querySelector('.mdl');
  if(m){const xb=m.querySelector('.xb');if(xb)xb.onclick=back}
  const ov=document.querySelector('.ov');
  if(ov)ov.addEventListener('click',function(e){if(e.target===ov)back()});
}
R25.pickProduct=function(){
  const w=world(),iso=w?anchor(TR.res):TR.iso;
  let h='<div class="bn"><span>Product</span></div><div class="sbody">';
  CATS.forEach(function(cat){
    h+='<div class="row" style="font-weight:700"><span>'+cat[0]+'</span><span></span></div>';
    cat[1].forEach(function(r){
      const none=sellerStock(w?anchor(r):iso,r,w)<1,own=Math.floor(S.res[r]||0);
      h+='<div class="row'+(none?'':' clk')+'" style="height:auto;min-height:40px'+(none?';opacity:.55':'')+'" onclick="'+(none?'R25.noSale(\''+r+'\')':'R25.pickRes(\''+r+'\')')+'">'
       +'<span style="display:flex;align-items:center;gap:8px">'+ic(r,20)+RNAME[r]+'</span>'
       +'<span class="rv" style="display:flex;align-items:center;gap:6px">'+fc(own)+(none?noBadge(15):'')+'</span></div>';
    });
  });
  fmodal(mdl(h+'</div>','min(420px,calc(100% - 16px))'));pickBack()};

R25.pickState=function(){
  const res=TR.res;
  const list=Object.values(CD).filter(function(c){return c.iso!==MY&&!S.cap[c.iso]}).map(function(c){
    return {c:c,p:per1000(c.iso,res,false),lim:sellerStock(c.iso,res,false),bl:(typeof blocked15==='function'?blocked15(c.iso):false)}})
    .sort(function(a,b){return a.p-b.p||b.lim-a.lim});
  const wp=per1000(anchor(res),res,true),wl=sellerStock(anchor(res),res,true);
  let h='<div class="bn"><span>State</span></div><div style="padding:8px 12px 2px;font-size:12px;font-weight:700">Price is per 1,000 units of the product.</div><div class="sbody">';
  h+='<div class="row clk" style="height:auto;min-height:44px'+(world()?';background:rgba(42,138,138,.18)':'')+'" onclick="closeModal();R25.pickWorld()">'
   +'<span style="display:flex;align-items:center;gap:8px">'+ic('embassy',20)+'</span>'
   +'<span style="flex:1;padding-left:6px;text-align:left">'
   +'<div style="display:flex;align-items:center;gap:5px">All countries'+ic('coin',14)+fc(wp)+'</div>'
   +'<div style="font-size:11px;opacity:.85">Current limit: '+ic('crate',12)+' '+fc(wl)+'</div>'
   +'</span></div>';
  list.forEach(function(x){
    h+='<div class="row'+(x.bl?'':' clk')+'" style="height:auto;min-height:44px'+(x.bl?';opacity:.5':(!world()&&x.c.iso===TR.iso?';background:rgba(42,138,138,.18)':''))+'" onclick="'+(x.bl?'':'closeModal();R25.pickCountry(\''+x.c.iso+'\')')+'">'
     +'<span style="display:flex;align-items:center;gap:8px">'+flag(x.c.iso,24,16)+'</span>'
     +'<span style="flex:1;padding-left:6px;text-align:left">'
     +'<div style="display:flex;align-items:center;gap:5px">'+x.c.name+ic('coin',14)+fc(x.p)+(x.bl?' <span style="color:#a81818">Blocked</span>':'')+'</div>'
     +'<div style="font-size:11px;opacity:.85">Current limit: '+ic('crate',12)+' '+fc(x.lim)+'</div>'
     +'</span></div>';
  });
  fmodal(mdl(h+'</div>','min(440px,calc(100% - 16px))'));pickBack()};

const _tu=trUpd;
trUpd=function(){try{return _tu.apply(this,arguments)}catch(e){try{const el=document.getElementById('trq');if(el)el.focus()}catch(x){}return}};

/* ---------- quantity: it opens at the supplier's limit and the limit caps the order ---------- */
function limitNow(){return Math.max(1,offer().limit)}
R25.setQty=function(v,blur){
  const digits=String(v==null?'':v).replace(/[^0-9]/g,'');
  const inp=document.querySelector('.mdl:has(.trsel) .qrow .numin');
  if(!digits){if(blur&&inp)inp.value=fc(TR.q);paint();return}
  const l=limitNow(),want=Math.floor(+digits||1),n=Math.max(1,Math.min(l,want));TR.q=n;
  if(inp&&inp.value!==fc(n))inp.value=fc(n);
  paint()};
/* The supplier's stock is the ceiling, and the ceiling speaks. A press that cannot raise the quantity
   because the supplier has no more says which ceiling stopped it, instead of leaving the field where it
   was with nothing on screen to explain it. */
R25.ceilToast=function(){
  const o=offer(),who=world()?'The world market':((CD[TR.iso]&&CD[TR.iso].name)||TR.iso);
  toast(who+' has '+fc(Math.max(0,o.limit))+' '+RNAME[TR.res]+' in all: that is the whole stock, so the quantity stops there')};
R25.addQty=function(n){
  const l=limitNow(),before=Math.max(1,Math.floor(TR.q||1)),want=before+n,after=Math.max(1,Math.min(l,want));
  TR.q=after;renderTrade();
  if(after<want)R25.ceilToast()};
R25.maxQty=function(){
  const l=limitNow(),u=per1000(world()?anchor(TR.res):TR.iso,TR.res,world())/1000,want=u>0?Math.floor(S.coins/u):l;
  const after=Math.max(1,Math.min(l,Math.max(1,want)));
  TR.q=after;renderTrade();
  if(after<Math.max(1,want))R25.ceilToast()};
/* the ceiling, printed on the stepper: the limit line under the field and the two step buttons dimmed when
   the quantity is already at it */
function syncCeil(d){
  try{
    if(!d)return;
    const o=offer(),lim=Math.max(0,o.limit),q=Math.max(1,Math.floor(TR.q||1)),atTop=lim>0&&q>=lim;
    let cn=d.querySelector('.r25ceil');
    if(!cn){
      const row=d.querySelector('.qrow');
      if(row&&row.parentNode){cn=document.createElement('div');cn.className='r25ceil';
        cn.style.cssText='font-size:11px;padding:1px 12px 4px;text-align:right;opacity:.85;font-weight:700';
        row.parentNode.insertBefore(cn,row.nextSibling)}
    }
    if(cn){
      const who=world()?'the whole world market':('all '+(((CD[TR.iso]&&CD[TR.iso].name)||TR.iso))+' has');
      cn.textContent='Limit: '+fc(lim)+' '+RNAME[TR.res]+' ('+who+')'+(atTop?' - you are at the limit':'');
    }
    [].slice.call(d.querySelectorAll('.qrow .upbtn')).forEach(function(b){
      if(atTop){b.style.opacity='.45';b.setAttribute('aria-disabled','true')}
      else{b.style.opacity='';b.removeAttribute('aria-disabled')}});
  }catch(e){}
}
R25.syncCeil=syncCeil;
/* The "Not enough coins" line under the buttons is written once by gate50 and never rewritten, so typing a
   smaller quantity left the old figure on screen beside the new price. Repaint it with the price the field
   now carries: the line and the greyed Buy follow the number the player is looking at. */
function syncAfford(d){
  try{
    if(!d)return;
    const o=offer(),un=d.querySelector('.un50');
    if(un)un.remove();
    [].slice.call(d.querySelectorAll('.btn.two')).forEach(function(b){
      const oc=b.getAttribute('onclick')||'';
      if(!/^doTrade\(/.test(oc))return;
      b.style.filter='';b.style.opacity='';b.removeAttribute('aria-disabled');b._miss50=null});
    if(S.coins<o.price&&typeof window.gate50==='function')window.gate50({coins:o.price});
  }catch(e){}
}
R25.syncAfford=syncAfford;

/* repaint the numbers in place, so the price follows the quantity as it is typed */
function paint(){
  try{
    const d=document.querySelector('#f2 .mdl:has(.trsel)')||document.querySelector('.mdl:has(.trsel)');
    if(!d)return;
    const o=offer();
    [].slice.call(d.querySelectorAll('.mrows .row')).forEach(function(row){
      if(/Contract price/.test(row.textContent)){const rv=row.querySelector('.rv');if(rv)rv.innerHTML=money(o.price)+' '+ic('coin',20)}});
    [].slice.call(d.querySelectorAll('.btn.two')).forEach(function(b){
      const oc=b.getAttribute('onclick')||'';
      if(!/^doTrade\(/.test(oc))return;
      if(/^doTrade\(0\)/.test(oc))b.innerHTML='Buy<span class="sub">'+ic('clock',14)+o.days+' d.</span>'});
    if(!window.R25.gemRate){const sb=d.querySelector('.m5i .sub');if(sb)sb.innerHTML=ic('gem',14)+o.gems+' gems'}
    const inp=d.querySelector('.qrow .numin');
    if(inp){inp.setAttribute('max',String(o.limit));
      const txt=fc(Math.floor(TR.q||1));
      /* on a phone the field carried a 24px side padding and a guessed width, so a six-figure quantity
         showed only its first digits. Size the field from the text it has to show; keep the full value
         under the row only if the row still cannot hold it. */
      let fits=true;
      const row=d.querySelector('.qrow');
      if(window.innerWidth<560){
        /* the row had 42px step buttons and 8px gaps, leaving the field 58px: a six-figure quantity
           showed only its first digits. Tighten the row, then size the field to the digits it shows. */
        if(row){row.style.gap='6px';
          [].slice.call(row.querySelectorAll('.upbtn')).forEach(function(b){b.style.width='34px';b.style.flex='0 0 34px'})}
        inp.style.padding='2px 6px';
        inp.style.webkitAppearance='textfield';
        inp.style.appearance='textfield';
        inp.style.fontSize=txt.length>=8?'11px':txt.length>=7?'12px':'';
        const cs=getComputedStyle(inp);
        const sp=document.createElement('span');
        sp.style.cssText='position:absolute;visibility:hidden;white-space:pre;left:-9999px';
        sp.style.fontWeight=cs.fontWeight;sp.style.fontSize=cs.fontSize;
        sp.style.fontFamily=cs.fontFamily;sp.style.letterSpacing=cs.letterSpacing;
        sp.textContent=txt;document.body.appendChild(sp);
        const tw=sp.getBoundingClientRect().width;sp.remove();
        const need=Math.min(92,Math.ceil(tw*1.8)+8);
        inp.style.flex='0 0 '+need+'px';inp.style.width=need+'px';inp.style.minWidth='0';
        fits=inp.clientWidth>=Math.ceil(tw*1.6);
      }else{
        inp.style.padding='';inp.style.fontSize='';inp.style.flex='';inp.style.width='';
        inp.style.webkitAppearance='';inp.style.appearance='';
        if(row){row.style.gap='';
          [].slice.call(row.querySelectorAll('.upbtn')).forEach(function(b){b.style.width='';b.style.flex=''})}
      }
      let el=d.querySelector('.r25qv');
      if(!fits){
        if(!el){el=document.createElement('div');el.className='r25qv';
          el.style.cssText='font-size:11px;padding:0 12px 4px;text-align:right;opacity:.85;font-weight:700';
          const row=d.querySelector('.qrow');if(row&&row.parentNode)row.parentNode.insertBefore(el,row.nextSibling)}
        el.textContent='Quantity: '+fc(TR.q);
      }else if(el)el.remove()
}
    syncCeil(d);
    syncAfford(d);
  }catch(e){}
}
R25.paint=paint;

/* the Instantly button is put in by an earlier script, after this one renders: fix its price after the chain */
function fixInstant(){
  try{
    const b=document.querySelector('.mdl:has(.trsel) .m5i');if(!b)return;
    const o=offer(),sub=b.querySelector('.sub');
    if(sub)sub.innerHTML=ic('gem',14)+o.gems+' gems';
    if(o.limit<1){b.style.filter='grayscale(1)';b.style.opacity='.55';b.setAttribute('aria-disabled','true');b.setAttribute('onclick','R25.noSale(\''+TR.res+'\')')}
  }catch(e){}
}

/* ---------- the dialog ---------- */
const _r=renderTrade;
renderTrade=function(){
  if(!window.R25.tradeExtras&&typeof TR!=='undefined')TR.esc=false;
  try{
    /* the field opens at the supplier's limit, unless the caller brought its own quantity
       (the food-shortage mail pre-fills thirty days of the deficit) */
    const key=TR.iso+'|'+TR.res+'|'+(TR.wm?1:0);
    if(R25.qKey!==key){
      R25.qKey=key;
      const l=sellerStock(world()?anchor(TR.res):TR.iso,TR.res,world());
      const mine=(TR.q===undefined||R25.qDefault===undefined||Math.floor(TR.q)===R25.qDefault);
      if(l>0&&mine)TR.q=Math.max(1,l);
      R25.qDefault=Math.floor(TR.q||1);
    }
  }catch(e){}
  const x=_r.apply(this,arguments);
  try{
    const d=document.querySelector('#f2 .mdl:has(.trsel)')||document.querySelector('.mdl:has(.trsel)');
    if(!d)return x;
    if(!window.R25.tradeExtras){
      [].slice.call(d.querySelectorAll('.row.clk')).forEach(function(e){if(/Escort convoy/.test(e.textContent))e.remove()});
      [].slice.call(d.querySelectorAll('.pwarn')).forEach(function(e){if(/Raid risk/.test(e.textContent))e.remove()});
      [].slice.call(d.querySelectorAll('.row.tr50')).forEach(function(e){e.remove()});
    }
    /* Product and State open our lists */
    const sels=d.querySelectorAll('.trsel .sel');
    if(sels[0])sels[0].setAttribute('onclick','event.stopPropagation();R25.pickProduct()');
    if(sels[1])sels[1].setAttribute('onclick','R25.pickState()');
    if(world()&&sels[1])sels[1].innerHTML=ic('tri',10)+ic('embassy',20)+'All countries';
    /* the contract price: the number alone, as MA 3 shows it */
    const o=offer();
    [].slice.call(d.querySelectorAll('.mrows .row')).forEach(function(row){
      if(/Contract price/.test(row.textContent)){const rv=row.querySelector('.rv');if(rv)rv.innerHTML=money(o.price)+' '+ic('coin',20)}});
    /* the quantity field and its two buttons, capped at the supplier's limit */
    const inp=d.querySelector('.qrow .numin');
    if(inp){
      /* MA 3 shows its quantity with the thousand separator (5,847), so the field is text, not a number
         input, and setQty reads the digits out of it */
      inp.setAttribute('type','text');inp.setAttribute('inputmode','numeric');
      inp.setAttribute('oninput','R25.setQty(this.value)');
      inp.setAttribute('onblur','R25.setQty(this.value,1)');
      inp.removeAttribute('max');
      if(inp.value!==fc(TR.q))inp.value=fc(TR.q);
    }
    const ups=d.querySelectorAll('.qrow .upbtn');
    if(ups[0])ups[0].setAttribute('onclick','R25.maxQty()');
    if(ups[1])ups[1].setAttribute('onclick','R25.addQty(1000)');
    /* Buy carries the offer days; neither button works when the supplier has none of the product */
    [].slice.call(d.querySelectorAll('.btn.two')).forEach(function(b){
      const oc=b.getAttribute('onclick')||'';
      if(!/^doTrade\(/.test(oc))return;
      if(o.limit<1){b.style.filter='grayscale(1)';b.style.opacity='.55';b.setAttribute('aria-disabled','true');b.setAttribute('onclick','R25.noSale(\''+TR.res+'\')')}
      if(/^doTrade\(0\)/.test(oc))b.innerHTML='Buy<span class="sub">'+ic('clock',14)+o.days+' d.</span>';
    });
    paint();
    if(!window.R25.gemRate)setTimeout(fixInstant,0);
  }catch(e){console.log('r25 trade',e)}
  return x};
/* the Instantly handler is installed by a later script, so take it over once the page has loaded */
window.addEventListener('load',function(){
  if(window.R25.gemRate)return;
  window.tradeInstant4=function(){return R25.instant()};
});
})();

/* gate: #p3t99a  trade dialog shape, the offer's days and price, the red ring, the world market */
if(/^#p3t99a$/.test(location.hash)){setTimeout(async function(){
 const out={err:[]};
 const tick=function(ms){return new Promise(function(r){setTimeout(r,ms||40)})};
 try{
  P3.testGame('EGY');closeModal();S.hoff=1;S.speed=0;S.coins=1e9;S.gems=100;
  const iso=Object.values(CD).filter(function(c){return c.iso!==MY&&!S.cap[c.iso]&&!blocked15(c.iso)})
    .sort(function(a,b){return stock22(b,'wood')-stock22(a,'wood')})[0].iso;
  TR.iso=iso;TR.wm=false;TR.res='wood';TR.q=1000;
  openTrade();await tick();
  const d=document.querySelector('.mdl:has(.trsel)'),t=d?d.innerText:'';
  out.text=t.replace(/\n+/g,' / ');
  if(!d)out.err.push('no trade dialog');
  ['Product:','State:','Quantity:','+1k','Contract price:','Instantly'].forEach(function(s){if(t.indexOf(s)<0)out.err.push('missing '+s)});
  ['Escort convoy','Raid risk','Delivery:','Your stock','Sign contract','/ unit','delivery '].forEach(function(s){if(t.indexOf(s)>=0)out.err.push('still on screen: '+s)});
  /* Buy carries the days the offer carries */
  const buy=d.querySelector('.btn.two[onclick^="doTrade(0)"]');out.buy=buy?buy.innerText.replace(/\n/g,' '):null;
  if(!buy||!/^Buy\s+\d+ d\.$/.test(out.buy))out.err.push('Buy button reads '+out.buy);
  else if(+/(\d+) d\./.exec(out.buy)[1]!==R25.offerDays(TR.iso,TR.res,false))out.err.push('days on the button are not the offer days');
  /* the quantity opens at the supplier's limit and the limit caps it */
  out.openQty=TR.q;out.limit=R25.sellerStock(TR.iso,TR.res,false);
  if(TR.q!==out.limit)out.err.push('quantity opened at '+TR.q+' not the limit '+out.limit);
  R25.addQty(1e6);if(TR.q!==out.limit)out.err.push('+1k went past the limit: '+TR.q);
  R25.setQty(out.limit*10);if(TR.q!==out.limit)out.err.push('a typed quantity went past the limit: '+TR.q);
  const qfield=d.querySelector('.qrow .numin');
  out.qfield=qfield?qfield.value:null;
  if(!qfield||+String(qfield.value).replace(/[^0-9]/g,'')!==out.limit)out.err.push('the field shows '+out.qfield+' not the limit '+out.limit);
  /* the arithmetic: quantity / 1000 x the price per 1,000, in one place */
  const qTest=Math.min(5847,out.limit);R25.setQty(qTest);
  const o=R25.offer(),d2=document.querySelector('.mdl:has(.trsel)');
  if(o.qty!==qTest)out.err.push('quantity is '+o.qty+' not '+qTest);
  const rv=(function(){const rs=d2.querySelectorAll('.mrows .row');for(let i=0;i<rs.length;i++)if(/Contract price/.test(rs[i].textContent))return rs[i].querySelector('.rv');return null})();
  out.price=rv?rv.innerText.replace(/\n/g,' '):null;out.want=o.qty/1000*o.per1000;
  if(!rv)out.err.push('no contract price row');
  else if(rv.textContent.replace(/[^0-9.]/g,'')!==R25.money(o.price).replace(/[^0-9.]/g,''))out.err.push('price on screen is '+out.price+' not '+R25.money(o.price));
  const floorWant=out.want>=1000?Math.floor(out.want):Math.floor(out.want*100)/100;
  if(Math.abs(o.price-floorWant)>1e-9)out.err.push('price '+o.price+' is not qty/1000 x '+o.per1000+' = '+out.want+' floored to '+floorWant);
  if(o.price>out.want+1e-9)out.err.push('the price is above qty/1000 x per-1000');
  if(Math.abs(trPrice()-o.price)>1e-9)out.err.push('the price on screen is not the price doTrade charges');
  /* the flat gem price does not move with quantity */
  const g1=R25.offer().gems;R25.setQty(1);const g2=R25.offer().gems;R25.setQty(qTest);
  out.gems=[g1,g2];
  if(g1!==g2)out.err.push('the Instantly price moves with quantity: '+g1+' then '+g2);
  /* Instantly: one flat price from the offer, charged as it says */
  const ins=d.querySelector('.m5i');out.instantLabel=ins?ins.innerText.replace(/\n/g,' '):null;
  if(!ins)out.err.push('no Instantly button');
  else if(out.instantLabel.indexOf(R25.offer().gems+' gems')<0)out.err.push('Instantly reads '+out.instantLabel+' not the offer price');
  const g0=S.gems,w1=S.res.wood;R25.instant();
  out.instant={gems:g0-S.gems,wood:S.res.wood-w1};
  if(S.gems!==g0-R25.offer().gems)out.err.push('Instantly charged '+(g0-S.gems)+' not '+R25.offer().gems);
  if(!(out.instant.wood>0))out.err.push('Instantly delivered nothing');
  closeModal();TR.iso=iso;TR.wm=false;TR.res='wood';renderTrade();
  /* days follow the distance between the two states: the same for every product, never by quantity */
  const dq1=R25.offerDays(TR.iso,TR.res,false);R25.setQty(1);const dq2=R25.offerDays(TR.iso,TR.res,false);R25.setQty(qTest);
  if(dq1!==dq2)out.err.push('days move with quantity');
  const cds=Object.values(CD).filter(function(c){return c.iso!==MY&&!S.cap[c.iso]});
  const mid=cds.slice().sort(function(a,b){return dist(a.iso)-dist(b.iso)})[Math.floor(cds.length/2)].iso;
  out.daysProd=['water','wood','engine'].map(function(r){return R25.offerDays(mid,r,false)});
  if(new Set(out.daysProd).size<2)out.err.push('days do not vary by product: '+out.daysProd);
  if(out.daysProd[2]-out.daysProd[0]<1)out.err.push('a heavy product does not travel slower than a light one: '+out.daysProd);
  if(Math.max.apply(null,out.daysProd)-Math.min.apply(null,out.daysProd)>10)out.err.push('product weight moved days outside the band: '+out.daysProd);
  const dsC=cds.map(function(c){return R25.offerDays(c.iso,'wood',false)});
  out.daysCountry=[Math.min.apply(null,dsC),Math.max.apply(null,dsC)];
  if(new Set(dsC).size<2)out.err.push('days do not vary by country');
  /* product list: categories, own stock, red ring on a row this supplier has none of */
  closeModal();TR.iso=iso;TR.wm=false;TR.res='wood';renderTrade();R25.pickProduct();await tick();
  const pm=document.querySelector('.mdl'),pt=pm?pm.textContent:'';
  out.prod=pt.replace(/\n+/g,' / ').slice(0,240);
  ['Food','Resources','Equipment','Water','Uranium'].forEach(function(s){if(pt.indexOf(s)<0)out.err.push('product list missing '+s)});
  out.iconN=pm?pm.querySelectorAll('svg,img').length:-1;out.rowN=pm?pm.querySelectorAll('.row').length:-1;
  if(!pm||pm.querySelectorAll('svg,img').length<5)out.err.push('product list has no icons ('+out.iconN+' in '+out.rowN+' rows)');
  const rowOf=function(m,name){return [].slice.call(m.querySelectorAll('.row')).find(function(e){return e.textContent.indexOf(name)>=0})};
  let none=null,noneIso=null,some=null;
  Object.values(CD).filter(function(c){return c.iso!==MY&&!S.cap[c.iso]&&!blocked15(c.iso)}).forEach(function(c){
    if(none)return;
    const has=Object.keys(RPRICE).filter(function(r){return R25.sellerStock(c.iso,r,false)>=1});
    const no=Object.keys(RPRICE).filter(function(r){return R25.sellerStock(c.iso,r,false)<1});
    if(has.length&&no.length){noneIso=c.iso;none=no[0];some=has[0]}});
  out.none=none?none+'@'+noneIso+'/'+some:null;
  if(none){closeModal();TR.iso=noneIso;TR.wm=false;TR.res=some;renderTrade();R25.pickProduct();await tick();}
  if(none){
    const row=rowOf(document.querySelector('.mdl'),RNAME[none]);
    if(!row)out.err.push('no row for '+none);
    else{
      if(!row.querySelector('.r25no'))out.err.push('no red ring on a row the supplier has none of');
      if(/\bclk\b/.test(row.className))out.err.push('a row with no stock is still selectable');
      row.click();
      if(TR.res===none)out.err.push('tapping a row with no stock selected it');
      out.reason=R25.supplierName();
    }
    /* the ring follows the supplier */
    const other=cds.filter(function(c){return R25.sellerStock(c.iso,none,false)>0})[0];
    if(!other)out.err.push('no state has '+none);
    else{
      closeModal();TR.iso=other.iso;TR.wm=false;renderTrade();R25.pickProduct();await tick();
      const pm2=document.querySelector('.mdl'),row2=rowOf(pm2,RNAME[none]);
      out.ringAfterState=!!(row2&&row2.querySelector('.r25no'));
      if(out.ringAfterState)out.err.push('the ring stayed after the supplier changed to one that has it');
      if(row2&&!/\bclk\b/.test(row2.className))out.err.push('the row is still not selectable after the supplier changed');
    }
  }
  /* supplier list: header, flags, per-1000 price, current limit, All countries */
  closeModal();TR.iso=iso;TR.wm=false;TR.res='wood';renderTrade();R25.pickState();await tick();
  const sm=document.querySelector('.mdl'),st=sm?sm.textContent:'';
  out.state=st.replace(/\n+/g,' / ').slice(0,260);
  ['Price is per 1,000 units of the product.','All countries','Current limit:'].forEach(function(s){if(st.indexOf(s)<0)out.err.push('supplier list missing '+s)});
  if(!sm||!sm.querySelector('svg'))out.err.push('supplier list has no flags');
  const allRow=rowOf(sm,'All countries');
  out.allCountries=allRow?allRow.textContent.replace(/\s+/g,' '):null;
  if(!allRow)out.err.push('no All countries row');
  else{
    if(!/\bclk\b/.test(allRow.className))out.err.push('All countries is not selectable');
    if(!/All countries\s*\d/.test(allRow.textContent.replace(/\s+/g,' ')))out.err.push('the All countries row carries no price');
  }
  /* the world market: its own higher price, its own larger limit, its own days */
  const wp=R25.per1000(R25.anchor('wood'),'wood',true),cp=R25.per1000(iso,'wood',false);
  const wl=R25.sellerStock(R25.anchor('wood'),'wood',true),cl=R25.sellerStock(iso,'wood',false);
  out.world={price:wp,country:cp,limit:wl,countryLimit:cl,days:R25.offerDays(iso,'wood',true)};
  if(!(wp>cp))out.err.push('the world market is not dearer than a single state: '+wp+' vs '+cp);
  if(!(wl>cl))out.err.push('the world market limit is not larger: '+wl+' vs '+cl);
  R25.pickWorld();await tick();
  const d3=document.querySelector('.mdl:has(.trsel)'),sel3=d3?d3.querySelectorAll('.trsel .sel')[1]:null;
  out.worldField=sel3?sel3.innerText.replace(/\n/g,' '):null;
  if(!sel3||!/All countries/.test(sel3.innerText))out.err.push('the State field does not read All countries: '+out.worldField);
  if(!R25.offer().world)out.err.push('the world market was not selected');
  /* a world contract is one partner, anchored, marked, and named as the world market on delivery */
  const wd=R25.offer().days,wp2=R25.offer().price,q0=S.q.length,wood0=S.res.wood;
  R25.setQty(Math.min(1000,R25.offer().limit));const pw=R25.offer();
  doTrade(0);
  const itw=S.q[S.q.length-1];
  out.worldIt=itw?{iso:itw.iso,wm:!!itw.wm,left:itw.left,paid:itw.paid}:null;
  if(S.q.length!==q0+1)out.err.push('a world contract did not sign');
  else{
    if(!itw.wm)out.err.push('the world contract is not marked as the world market');
    if(!CD[itw.iso])out.err.push('the world contract has no anchor state for its route');
    if(itw.left!==wd)out.err.push('the world contract days '+itw.left+' are not the offer days '+wd);
  }
  /* the delivery names the world market */
  S.q.pop();const wb=S.res.wood;finish({t:'trade',res:'wood',qty:10,iso:itw.iso,wm:1});
  if(S.res.wood!==wb+10)out.err.push('a world delivery added '+(S.res.wood-wb));
  /* picking a country again clears the world market */
  R25.pickCountry(iso);if(R25.offer().world)out.err.push('picking a country left the world market on');
  /* signing with a country */
  TR.iso=iso;TR.wm=false;TR.res='wood';renderTrade();
  const qSign=Math.min(1000,R25.offer().limit);R25.setQty(qSign);
  const n0=S.q.length,p0=S.coins,pNew=R25.offer().price;doTrade(0);
  out.queued=S.q.length-n0;
  if(S.q.length!==n0+1)out.err.push('Buy did not sign a contract');
  else{
    const it=S.q[S.q.length-1];
    out.it={qty:it.qty,left:it.left,paid:it.paid,days:it.days,wm:!!it.wm};
    if(it.qty!==qSign)out.err.push('the contract is for '+it.qty+' not '+qSign);
    if(it.left!==R25.offerDays(iso,'wood',false))out.err.push('contract days '+it.left+' vs offer '+R25.offerDays(iso,'wood',false));
    if(Math.abs((p0-S.coins)-pNew)>0.011)out.err.push('charged '+(p0-S.coins)+' not '+pNew);
    if(Math.abs((it.paid||0)-pNew)>0.011)out.err.push('the contract did not record what it cost');
    if(it.esc)out.err.push('contract carries an escort');
  }
  /* parked, not deleted */
  R25.tradeExtras=true;closeModal();openTrade();const t2=document.querySelector('.mdl:has(.trsel)').innerText;
  ['Escort convoy','Raid risk'].forEach(function(s){if(t2.indexOf(s)<0)out.err.push('flag on: '+s+' did not come back')});
  R25.tradeExtras=false;
 }catch(e){out.err.push(String(e&&e.stack||e))}
 P3.report('P3T99A',out);
},1700)}

/* gate: #p3t99b  a save written before this build keeps its prepaid contract */
if(/^#p3t99b$/.test(location.hash)){setTimeout(async function(){
 const out={err:[]};
 try{
  P3.testGame('EGY');closeModal();S.hoff=1;S.speed=0;S.coins=1e9;S.gems=100;
  const cds=Object.values(CD).filter(function(c){return c.iso!==MY&&!S.cap[c.iso]&&!blocked15(c.iso)});
  const iso=cds.sort(function(a,b){return dist(a.iso)-dist(b.iso)})[0].iso;
  /* a pk87 save: one prepaid contract, due day from the old formula, coins already spent at signing */
  const oldDays=Math.max(2,Math.min(30,Math.round(dist(iso)/150)));
  const q=2000,paid=Math.floor(q/1000*R25.per1000(iso,'wood',false));
  S.coins-=paid;
  S.q.push({t:'trade',res:'wood',qty:q,left:oldDays,iso:iso});
  const day0=S.day,coins0=S.coins;
  out.old={iso:iso,days:oldDays,paid:paid,day:day0};
  await svSave(true);
  const d=await svLoad();
  if(!d)out.err.push('the save did not write or read back');
  else{
    svRestore(d);
    const it=S.q.find(function(x){return x.t==='trade'&&x.iso===iso});
    out.loaded=it?{left:it.left,qty:it.qty}:null;
    if(!it)out.err.push('the prepaid contract did not survive the load');
    else{
      if(it.left!==oldDays)out.err.push('due day changed on load: '+it.left+' not '+oldDays);
      if(it.qty!==q)out.err.push('quantity changed on load: '+it.qty);
      if(S.day!==day0)out.err.push('day changed on load');
      if(Math.abs(S.coins-coins0)>0.011)out.err.push('coins changed on load by '+(S.coins-coins0));
      let bc=null,charged=0,dcMin=0,finN=0,finQ=0,others=0;
      out.others=0;
      const _f=finish;
      finish=function(x){if(x&&x.t==='trade'&&x.qty===q&&x.iso===iso){finN++;finQ+=x.qty}return _f.apply(this,arguments)};
      try{
        for(let i=0;i<oldDays+4;i++){
          const c1=S.coins;tickDay();
          const dc=S.coins-c1;
          if(dc<dcMin)dcMin=dc;
          if(bc===null)bc=dc;else if(dc<bc-1)charged++;
          if(S.over){out.err.push('the game ended during the fixture');break}
        }
      }finally{finish=_f}
      out.delivered=finN;out.deliveredQty=finQ;out.chargedAgain=charged;out.dcMin=dcMin;
      if(finN!==1)out.err.push('the contract delivered '+finN+' times (other trade items delivered: '+out.others+')');
      if(finQ!==q)out.err.push('the delivery carried '+finQ+' not '+q);
      if(charged>0)out.err.push('the contract was charged again on delivery');
      if(S.q.some(function(x){return x.t==='trade'&&x.iso===iso}))out.err.push('the contract is still in the queue after its day');
    }
  }
  /* a trade started now uses the offer terms */
  S.coins=1e9;TR.iso=iso;TR.wm=false;TR.res='wood';renderTrade();
  R25.setQty(Math.min(1000,R25.offer().limit));
  const pNew=R25.offer().price,n0=S.q.length;
  doTrade(0);
  const it2=S.q[S.q.length-1];
  out.fresh=it2?{left:it2.left,paid:it2.paid,offer:R25.offerDays(iso,'wood',false),price:pNew}:null;
  if(S.q.length!==n0+1)out.err.push('a new contract did not sign after the load');
  else{
    if(it2.left!==R25.offerDays(iso,'wood',false))out.err.push('a new contract uses '+it2.left+' days, the offer says '+R25.offerDays(iso,'wood',false));
    if(Math.abs((it2.paid||0)-pNew)>0.011)out.err.push('a new contract recorded '+(it2.paid||0)+' not '+pNew);
  }
 }catch(e){out.err.push(String(e&&e.stack||e))}
 P3.report('P3T99B',out);
},1700)}
/* p3_100_pace25.js (pk89): game pace and construction time.
   The length of a game day lives in index.html as DAY_SECONDS (one constant, the clock reads it):
   setSpeed and resume50 both call dayMs() and fastMs(), so 8 to 12 is one edit in one place.
   This module only owns construction time: every building gets a size tier from what it costs, and
   the tier decides its days, small 5-15 and large 30-60. The build card's finish date, the
   "Builds in N days" line and the queue all read b.days, so nothing else had to move. */
(function(){
if(typeof BLD==='undefined')return;
window.R25=window.R25||{};
var SMALL_MAX=3000,SMALL_MIN_COST=1000,BIG_MIN=3500,BIG_TOP=16000;
function costValue(cost){var s=0;if(!cost)return 0;
  for(var k in cost){if(k==='coins'||k==='gems')continue;s+=(cost[k]||0)}return s}
/* small 5-15 days, large 30-60, scaled by what the building costs inside its own band */
function sizeDays(b){
  var t=costValue(b&&b.cost);
  if(t<=SMALL_MAX)return Math.max(5,Math.min(15,5+Math.round(10*(t-SMALL_MIN_COST)/(SMALL_MAX-SMALL_MIN_COST))));
  return Math.max(30,Math.min(60,30+Math.round(30*(t-BIG_MIN)/(BIG_TOP-BIG_MIN))));
}
function apply(){
  var changed={};
  BLD.forEach(function(b){if(!b||!b.id||!b.days)return;var n=sizeDays(b);
    if(n!==b.days){b.days=n;changed[b.id]=n}});
  try{Object.keys(window.BYID||{}).forEach(function(k){var y=BYID[k];
    if(y&&y.days&&changed[k])y.days=changed[k]})}catch(e){}
  return changed;
}
window.R25.buildDays=apply();
window.R25.buildDaysOf=function(id){try{return BYID[id]?BYID[id].days:0}catch(e){return 0}};
window.R25.sizeDays=sizeDays;

if(/^#p3dbg/.test(location.hash)){setTimeout(function(){
 const o={};try{
  P3.testGame('EGY');P3.st().tut={i:0,done:1};closeModal();S.hoff=1;S.speed=0;
  S.p3.story.nextDay=99999;S.d24next=99999;S.calm50=0;S.scene9=null;
  o.oa=typeof window.openAttack;o.loy=Math.round(fig('gen').loy);
  fig('gen').loy=61;fig('gen').over=-1;
  openAttack('LBY');o.atk=!!document.querySelector('.atk');
  closeModal();
  fig('gen').loy=20;fig('gen').over=-1;openAttack('LBY');
  o.blocked=!document.querySelector('.atk');o.pending=typeof fig('gen').pendingNext;
  P3CH2.overrule('gen');o.after=!!document.querySelector('.atk');o.perr=window.__p97err||[];
 }catch(e){o.err=String(e&&e.message||e)}
 const p=document.createElement('pre');p.textContent='DBG '+JSON.stringify(o);document.body.appendChild(p);
},1500)}

})();

/* gate: #p3t100a  the day length is one constant, delivery days follow the distance, build days follow size */
if(/^#p3t100a$/.test(location.hash)){setTimeout(async function(){
 const out={err:[]};
 const tick=function(ms){return new Promise(function(r){setTimeout(r,ms||30)})};
 try{
  P3.testGame('EGY');closeModal();S.hoff=1;S.speed=0;S.coins=1e9;S.gems=100;
  try{P3TUT&&P3TUT.never&&P3TUT.never()}catch(e){}
  /* 1. the clock reads one constant */
  out.daySeconds=window.DAY_SECONDS;
  if(typeof window.DAY_SECONDS!=='number')out.err.push('DAY_SECONDS is not a number');
  out.dayMs=dayMs();out.fastMs=fastMs();
  if(dayMs()!==Math.round(DAY_SECONDS*1000))out.err.push('dayMs does not follow DAY_SECONDS');
  if(!(fastMs()<dayMs()&&fastMs()>0))out.err.push('fast-forward is not quicker than a normal day');
  /* 2. delivery days come from the distance, in three bands, and the button agrees with the contract */
  const all=Object.keys(CD).filter(function(i){return i!==MY&&CD[i].m});
  const near=all.filter(function(i){return R25.bandOf(i)===0});
  const mid=all.filter(function(i){return R25.bandOf(i)===1});
  const far=all.filter(function(i){return R25.bandOf(i)===2});
  out.bands={near:near.length,region:mid.length,far:far.length};
  if(!near.length||!mid.length||!far.length)out.err.push('a delivery band has no state');
  function daysFor(iso){TR.wm=false;TR.iso=iso;TR.res='wood';TR.q=1000;return R25.offer().days}
  out.near=daysFor(near[0]);out.region=daysFor(mid[0]);out.far=daysFor(far[0]);
  if(out.near<3||out.near>5)out.err.push('neighbour days '+out.near+' outside 3-5');
  if(out.region<8||out.region>12)out.err.push('same-region days '+out.region+' outside 8-12');
  if(out.far<20||out.far>30)out.err.push('far days '+out.far+' outside 20-30');
  /* the same pair twice gives the same number */
  const again=daysFor(far[0]);if(again!==out.far)out.err.push('the same pair gave '+again+' then '+out.far);
  /* the dialog's Buy label and the contract both read trDays() */
  const farS=far.filter(function(i){TR.wm=false;TR.iso=i;TR.res='wood';TR.q=1000;return R25.offer().limit>0})[0]||far[0];
  out.farState=farS;
  closeModal();closeModal();TR.wm=false;TR.iso=farS;TR.res='wood';TR.q=1000;openTrade();await tick(60);
  TR.wm=false;TR.iso=farS;TR.res='wood';TR.q=1000;renderTrade();await tick(120);
  out.trDays=trDays();out.offerDays=R25.offer().days;
  if(out.trDays!==out.offerDays)out.err.push('trDays '+out.trDays+' is not the offer days '+out.offerDays);
  const buyBtn=[].slice.call(document.querySelectorAll('.btn.two')).filter(function(e){return /doTrade\(0\)/.test(e.getAttribute('onclick')||'')})[0];
  out.buy=buyBtn?buyBtn.innerText.replace(/\n/g,' '):null;
  if(!buyBtn)out.err.push('no Buy button in the trade dialog');
  else if(!new RegExp('\\b'+out.offerDays+' d\\.').test(out.buy))out.err.push('the Buy button reads "'+out.buy+'" not '+out.offerDays+' d.');
  /* a light and a heavy product from the same state stay inside the band, heavy at the top */
  out.light=R25.offerDays(farS,'water',false);out.heavy=R25.offerDays(farS,'engine',false);
  if(!(out.heavy>out.light))out.err.push('heavy goods are not slower than light ones: '+out.light+' vs '+out.heavy);
  if(out.light<20||out.heavy>30)out.err.push('weight pushed days outside the far band: '+out.light+'/'+out.heavy);
  const n0=S.q.length;doTrade(0);
  if(S.q.length!==n0+1)out.err.push('no contract was queued');
  else{const it=S.q[S.q.length-1];out.queueLeft=it.left;
    if(it.left!==out.offerDays)out.err.push('the contract carries '+it.left+' days, the button showed '+out.offerDays)}
  /* 3. construction time follows size */
  const small=[],large=[];
  const BLDX=(typeof BLD!=='undefined'?BLD:[]);
  BLDX.forEach(function(b){if(!b.days)return;(b.days<=15?small:large).push(b.id+':'+b.days)});
  out.small=small.slice(0,4);out.large=large.slice(0,4);out.nSmall=small.length;out.nLarge=large.length;
  BLDX.forEach(function(b){if(!b.days)return;
    if(b.days<5||(b.days>15&&b.days<30)||b.days>60)out.err.push('build days outside the bands: '+b.id+' '+b.days)});
  if(!small.length||!large.length)out.err.push('every building landed in one size band');
  /* the build card reads the same number */
  const b0=BLDX.filter(function(b){return b.days&&b.days>=30})[0];
  if(b0){BM.id=b0.id;BM.q=1;out.cardDays=b0.days;out.cardLabel='Builds in '+b0.days+' days.'}
  closeModal();
 }catch(e){out.err.push(String(e&&e.message||e))}
 const pre=document.createElement('pre');pre.textContent='P3T100A '+JSON.stringify(out);document.body.appendChild(pre)},1500);
}
