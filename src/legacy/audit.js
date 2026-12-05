function auditAll(){const rep={err:[],noop:[],clicked:0};const errs=[];window.onerror=(m,s,l)=>{errs.push(m+'@'+l)};
 const snap=()=>JSON.stringify([S.coins,S.gems,S.xp,S.res,S.units,S.q.length,S.bq,S.rel,S.fl,S.cap,S.speed,S.rcur,S.nukes,S.day,S.mode,Object.keys(S.qs||{}).map(k=>S.qs[k].ready)])+'|'+(F1.innerHTML.length)+'|'+FL.innerHTML.length+'|'+F2.innerHTML.length+'|'+F2.style.display+'|'+document.getElementById('toast').textContent+'|'+$('#nav').innerHTML.length;
 const screens={map:()=>{},sheet0:()=>openSheet('FRA',0),sheet1:()=>openSheet('FRA',1),sheet2:()=>openSheet('FRA',2),sheet3:()=>openSheet('FRA',3),sheet4:()=>openSheet('FRA',4),army:()=>openArmy(),train:()=>{openArmy();openTrain('tank')},build:()=>{BC='p';openBuild()},buildm:()=>{openBuild();openBuildModal('sawmill')},chain:()=>openChain(),research:()=>openResearch(),brEco:()=>openBranch('eco'),brWar:()=>openBranch('war'),brSpace:()=>openBranch('space'),trade:()=>{TR.iso='PAN';openTrade()},mil:()=>openMil(),attack:()=>openAttack('IND'),victory:()=>openVictory(),quests:()=>openQuests(),menu:()=>openMenu(),treasury:()=>openTreasury(),chat:()=>openChat(),mail:()=>openMail(),news:()=>openNews(),rocket:()=>openRocket(),res:()=>openRes(0),arsenal:()=>openArsenal(),pop:()=>popRules(),capt:()=>milGo(3),spy:()=>milGo(1),sab:()=>milGo(2),nuke:()=>milGo(4)};
 const skip=/closeMain|closeModal|openMenu\(\)/;
 const reset=name=>{closeMain();S.coins=900000;S.gems=500;Object.keys(S.res).forEach(k=>S.res[k]=Math.max(S.res[k],50000));screens[name]()};
 const lst=()=>[...document.querySelectorAll('#f1 [onclick],#fl [onclick],#f2 [onclick]')].filter(e=>!skip.test(e.getAttribute('onclick')));
 const tst=()=>{const t=document.getElementById('toast');t.textContent='';t.className=''};
 const tryClick=(name,e,tag)=>{const oc=e.getAttribute('onclick');const lab=(e.textContent||'').trim().slice(0,22)||e.className;tst();const b=snap();errs.length=0;try{e.click()}catch(x){errs.push(x.message)}rep.clicked++;
   if(errs.length)rep.err.push(name+tag+' ['+lab+'] '+oc.slice(0,50)+' -> '+errs.join(';'));else if(b===snap()&&!/closeModal|closeMain/.test(oc))rep.noop.push(name+tag+' ['+lab+'] '+oc.slice(0,44))};
 for(const name in screens){
   for(let pass=0;pass<60;pass++){
     try{reset(name)}catch(e){rep.err.push(name+' open: '+e.message);break}
     const els=lst();if(pass>=els.length)break;
     const el=els[pass];tryClick(name,el,'');
     if(F2.style.display==='block'){const nb=lst().filter(e=>F2.contains(e)).length;
       for(let j=0;j<Math.min(nb,8);j++){try{reset(name)}catch(e){break}const e2=lst()[pass];if(!e2)break;e2.click();const mb=lst().filter(e=>F2.contains(e));if(!mb[j])break;tryClick(name,mb[j],' modal')}}
   }
 }
 // chrome buttons
 ['#bl','#nav','#hudl','#hudr','#top','#br'].forEach(sel=>{document.querySelectorAll(sel+' [onclick]').forEach(e=>{closeMain();const b=snap();errs.length=0;try{e.click()}catch(x){errs.push(x.message)}rep.clicked++;if(errs.length)rep.err.push(sel+' '+e.getAttribute('onclick')+' -> '+errs.join(';'));else if(b===snap())rep.noop.push(sel+' '+e.getAttribute('onclick'))})});
 const pre=document.createElement('pre');pre.id='auditout';pre.textContent='AUDIT '+JSON.stringify(rep);document.body.appendChild(pre);document.title='AUDITDONE'}
function simAll(){const out={err:[]};window.onerror=(m,s,l)=>out.err.push(m+'@'+l);
 try{
  const st=$('#start');out.startShown=st&&st.style.display!=='none';
  SH={iso:'EGY',pg:0};S.coins=900000;runAct('embassy',0,1);runAct('trade',0,1);runAct('sanction',0,0);SH={iso:'DEU',pg:0};runAct('trade',0,0);runAct('alliance',0,1);
  TR={res:'iron',iso:'GBR',q:500};doTrade(0);TR={res:'oil',iso:'BRA',q:500};doTrade(0);
  AT={iso:'CUB',u:{inf:200000,tank:2000}};atGo();
  RT=[];buildRoutes();const L0=buildRoutes();out.routes=L0.map(r=>r.kind).join(',');
  for(let i=0;i<400;i++){tickDay();if(i%50===0)drawMap()}
  out.day=S.day;out.world=W().r.length;out.kinds=W().r.map(r=>r.kind).join(',');out.log=S.log.slice(0,8).map(x=>x.t);out.over=S.over||'';out.cap=Object.keys(S.cap).join(',');out.pop=Math.round(S.pop/1e6);
  out.svgRoutes=document.querySelectorAll('#ov .cgm').length;
 }catch(e){out.err.push(e.message+' '+(e.stack||'').split('\n')[1])}
 const pre=document.createElement('pre');pre.id='auditout';pre.textContent='AUDIT '+JSON.stringify(out);document.body.appendChild(pre)}
function demoSetup(){S.coins=900000;
 ['GBR','DEU','BRA','MEX'].forEach(i=>{fl(i).trade=true;fl(i).embassy=true});fl('RUS').sanction=true;fl('CUB').sanction=true;fl('FRA').alliance=true;
 TR={res:'iron',iso:'EGY',q:500};doTrade(0);TR={res:'oil',iso:'JPN',q:300};doTrade(0);
 W().r.push({a:'DEU',b:'POL',kind:'war',left:20});
 AT={iso:'CUB',u:{inf:200000,tank:2000}};atGo();
 const p=mproj(-25,38);V.k=.3;V.x=MW/2-p[0]*V.k;V.y=MH/2-p[1]*V.k;clampV();drawMap();wnews('Germany declared war on Poland.')}
function startTest(){const out={};const s=$('#start');s.style.display='flex';s.classList.remove('gone');$('#stbtn').addEventListener('click',startGame);out.before=getComputedStyle(s).display;$('#stbtn').click();out.speed=S.speed;setTimeout(()=>{out.after=getComputedStyle(s).display;const pre=document.createElement('pre');pre.textContent='AUDIT '+JSON.stringify(out);document.body.appendChild(pre)},600)}
/* batch 3 truth tests (lane 6) */
if(location.hash==='#truth22')setTimeout(()=>{const out={err:[]};try{
 S.name='T';S.pick=false;beginGame('EGY');closeModal();S.speed=0;S.gems=500;S.coins=1e7;
 const iso='FRA',c=CD[iso];
 SH.iso=iso;const ga=ACTS.find(x=>x.k==='giftarmy');openActModal(ga,c,0);
 const t0=document.body.innerText;
 out.card={noFree:t0.indexOf('Costs nothing')<0?1:0,pct:/2% of your infantry/.test(t0)?1:0,always:/100%/.test(t0)?1:0,dbl:/double/.test(t0)?1:0,rel14:/Relations \+[0-9.]+ \(14 base/.test(t0)?1:0};
 closeModal();
 const inf0=S.units.inf,army0=c.army,r0=S.rel[iso]||0,n=Math.round(inf0*.02);
 runAct('giftarmy',0,1);
 out.effect={n:n,infLost:inf0-S.units.inf,armyGain:c.army-army0,relGain:Math.round(((S.rel[iso]||0)-r0)*10)/10};
 const L0=(S.rl22&&S.rl22[iso])||[];out.logGift=L0.length?L0[L0.length-1].src:'';
 runAct('sanction',0,1);runAct('gift',0,1);
 const L=(S.rl22&&S.rl22[iso])||[];
 out.logAll=L.map(x=>x.src+'='+x.v);
 setMode11('rel');S.rt37='past';modeCard11(iso);const pt=document.body.innerText;
 out.past={showsGiftArmy:pt.indexOf('Give Army')>=0?1:0,showsSanction:pt.indexOf('Impose Sanctions')>=0?1:0,showsGift:pt.indexOf('Send Gift')>=0?1:0,noIncident:pt.indexOf('Diplomatic incident')<0?1:0};
 closeModal();
}catch(e){out.err.push(String(e))}
 const p=document.createElement('pre');p.id='truth22';p.textContent='TRUTH22 '+JSON.stringify(out);document.body.appendChild(p)},2000);
if(location.hash==='#vic22')setTimeout(()=>{const out={err:[]};try{
 S.name='T';S.pick=false;beginGame('EGY');closeModal();S.speed=0;
 const vs=vicState();
 openVictory();const t1=document.body.innerText;closeModal();
 openCountry34('vic');const t2=document.body.innerText;closeModal();
 out.match={mil:t1.indexOf(vs.caps+' of '+WIN.mil)>=0&&t2.indexOf(vs.caps+' of '+WIN.mil)>=0?1:0,
  rel:t1.indexOf(vs.relig+' of '+WIN.rel)>=0&&t2.indexOf(vs.relig+' of '+WIN.rel)>=0?1:0,
  ide:t1.indexOf(vs.ide+' of '+WIN.ide)>=0&&t2.indexOf(vs.ide+' of '+WIN.ide)>=0?1:0,
  space:t1.indexOf(Math.round(vs.space*100)+'%')>=0&&t2.indexOf(Math.round(vs.space*100)+'%')>=0?1:0};
 S.over=null;for(let i=0;i<180;i++)S.cap['X'+i]=1;checkEnd();out.winMil=S.over==='win'?1:0;S.over=null;S.cap={};closeModal();
 S.relig=181;checkEnd();out.winRel=S.over==='win'?1:0;S.over=null;S.relig=0;closeModal();
 S.ideo=181;checkEnd();out.winIde=S.over==='win'?1:0;S.over=null;S.ideo=0;closeModal();
 const s35=S.sp35||(S.sp35={done:{},cur:null});s35.done.venus=S.day||1;checkEnd();out.winVenus=S.over==='win'?1:0;S.over=null;delete s35.done.venus;closeModal();
 S.rs.space=[[5,5,5,5,5],[5,5,5,5,5],[5,5,5,5,5],[5,5,5,5,5],[5,5,5,5,5]];checkEnd();out.noWinLv25=S.over?0:1;S.over=null;S.rs.space=[[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0]];closeModal();
}catch(e){out.err.push(String(e))}
 const p=document.createElement('pre');p.textContent='VIC22 '+JSON.stringify(out);document.body.appendChild(p)},2000);
if(location.hash==='#winp22')setTimeout(()=>{const out={err:[],rows:[]};try{
 S.name='T';S.pick=false;beginGame('EGY');closeModal();S.speed=0;
 const iso='FRA',c=CD[iso];
 const _sb=showBattle,_nt=window.note,_uh=updHUD;showBattle=function(){};window.note=function(){};updHUD=function(){};
 const snap=()=>JSON.stringify({u:S.units,war:S.war,cap:S.cap,rel:S.rel,pop:S.pop,coins:S.coins,warw:S.warw,w18:S.w18,cb:S.callBonus,ca:c.army,cp:c.pop,cc:c.coins,f:S.fl[iso]});
 const rst=j=>{const o=JSON.parse(j);S.units=o.u;S.war=o.war;S.cap=o.cap;S.rel=o.rel;S.pop=o.pop;S.coins=o.coins;S.warw=o.warw;S.w18=o.w18;S.callBonus=o.cb;c.army=o.ca;c.pop=o.cp;c.coins=o.cc;S.fl[iso]=o.f};
 S.w18={ready:100,morale:70,exh:0,hist:[]};S.callBonus=0;
 const m=mod18(),bonus=1+rbonus('war')+(m-1),pw=UBYID.inf.pw;
 let add=0;allies11(iso).forEach(i=>{if(i!==MY&&CD[i]&&!S.cap[i]&&(S.rel[i]||50)<75)add+=(CD[i].army||0)*CFG16.enemyAllyShare});
 const defb=(c.army+add)*1.25*(fl(iso).alliance?1.3:1);
 [0.5,0.8,1.0,1.3,2.0].forEach(r=>{
  const n=Math.max(1,Math.round(r*defb/(bonus*pw)));
  const att=n*pw*bonus,P=winP22(att,defb);
  const j0=snap();let wins=0;
  for(let i=0;i<1000;i++){rst(j0);resolveAttack({t:'attack',iso:iso,u:{inf:n},call:0});if(S.war.last&&S.war.last.win)wins++}
  rst(j0);
  out.rows.push({r:r,n:n,att:Math.round(att),def:Math.round(defb),p:Math.round(P*1000)/1000,wins:wins});
 });
 const ng=Math.ceil(defb*1.15/(.85*bonus*pw))+10,attg=ng*pw*bonus,Pg=winP22(attg,defb);
 const jg=snap();let wg=0;for(let i=0;i<1000;i++){rst(jg);resolveAttack({t:'attack',iso:iso,u:{inf:ng},call:0});if(S.war.last&&S.war.last.win)wg++}
 rst(jg);out.guaranteed={p:Pg,wins:wg};
 openAttack(iso);AT.u.inf=Math.max(1,Math.round(1.0*defb/(bonus*pw)));atUpd();
 const od=document.getElementById('atodds');out.display=od?od.textContent:'NO-ODDS';
 const Pd=winP22(AT.u.inf*pw*bonus,defb);
 out.displayMatch=out.display.indexOf('Win chance: '+Math.round(Pd*100)+'%')>=0?1:0;
 closeMain();
 showBattle=_sb;window.note=_nt;updHUD=_uh;
}catch(e){out.err.push(String(e))}
 const p=document.createElement('pre');p.textContent='WINP22 '+JSON.stringify(out);document.body.appendChild(p)},2500);
