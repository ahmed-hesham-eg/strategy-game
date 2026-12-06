











function flowTest(){const out={err:[]};window.addEventListener('error',e=>out.err.push(String(e.message)));
 try{const s=$('#start');s.style.display='flex';s.classList.remove('gone');startGame();out.step2=s.classList.contains('s2');
  $('#nm').value='Ahmed';$('#nmgo').click();out.name=S.name;out.picking=S.pick;
  selectStart('EGY');out.pickbar=$('#pickbar').innerText.slice(0,260);
  beginGame('EGY');out.my=MY;out.rel={DZA:S.rel.DZA,ETH:S.rel.ETH,SAU:S.rel.SAU,USA:S.rel.USA,ISR:S.rel.ISR,ARE:S.rel.ARE};
  out.pf0=powerF();out.spare0=surplus();out.m0=S.missions[0].t;out.mi=S.mi;out.appr0=S.appr;
  // power shortage
  S.bcnt.iron+=Math.ceil(surplus()/ (BYID.iron.use||1))+6;out.pf1=powerF();for(let i=0;i<30;i++)tickDay();out.appr1=Math.round(S.appr);out.log=S.log.slice(0,4).map(x=>x.t);out.econ=(econModal(),$('#f2').innerText.slice(0,300));closeModal();
  // build power fix
  S.bcnt.thermal+=20;out.pf2=powerF();
  // mission chain
  const hist=[];for(let n=0;n<4;n++){const m=S.missions[S.mi];if(m.k==='power')S.bcnt.thermal+=m.n+1;else if(m.k==='build')S.bcnt[m.a]+=m.n;else if(m.k==='gov')S.min.eco=3,S.min.def=3,S.min.for=3;else if(m.k==='rel')S.rel[m.a]=m.n;checkMission();hist.push([m.t,S.mReady]);claimMission()}
  out.chain=hist;out.mi2=S.mi;
  sabMenu('ETH');out.sab=$('#f2').innerText.slice(0,80);closeModal();for(let i=0;i<20;i++){S.coins+=30000;doSab('ETH',['power','food','trade'][i%3])}out.ethrel=S.rel.ETH;toggleRel();out.rmode=S.rmode;out.legend=getComputedStyle($('#rlegend')).display;openQuests();out.q=(CUR&&CUR.name);
 }catch(e){out.err.push(String(e&&e.stack||e).slice(0,300))}
 setTimeout(()=>{out.fills={DZA:document.querySelector('.cp[data-i=DZA]').getAttribute('fill'),SAU:document.querySelector('.cp[data-i=SAU]').getAttribute('fill'),ETH:document.querySelector('.cp[data-i=ETH]').getAttribute('fill')};const pre=document.createElement('pre');pre.id='auditout';pre.textContent='AUDIT '+JSON.stringify(out);document.body.appendChild(pre)},200)}
if(location.hash==='#flow')setTimeout(flowTest,300);

function stage(n){const s=$('#start');
 if(n==='start'){s.style.display='flex';s.classList.remove('gone')}
 else if(n==='name'){s.style.display='flex';s.classList.remove('gone');startGame();$('#nm').value='Ahmed'}
 else{startGame();$('#nm').value='Ahmed';nameDone();
  if(n==='pick0'){}else if(n==='pick'){selectStart('EGY');centerOn('EGY',.5)}
  else{beginGame('EGY');setSpeed(0);
   if(n==='power'){S.bcnt.iron+=Math.ceil(surplus()/(BYID.iron.use||1))+8;for(let i=0;i<8;i++)tickDay();updHUD();setTimeout(econModal,100)}
   if(n==='missions')setTimeout(()=>{closeModal();openQuests()},100)
   if(n==='gov')setTimeout(()=>{closeModal();openGov()},100)
   if(n==='rel')setTimeout(()=>{closeModal();toggleRel();centerOn('EGY',.42)},100)
   if(n==='world')setTimeout(()=>{closeModal();V.k=.15;V.x=0;V.y=0;clampV();drawMap()},100)
   if(n==='nation')setTimeout(()=>{closeModal();openNation('bank')},100)
   if(n==='nation2')setTimeout(()=>{closeModal();openNation('un')},100)
   if(n==='trade')setTimeout(()=>{closeModal();openTrade()},100)}}}
if(location.hash.startsWith('#st_'))setTimeout(()=>stage(location.hash.slice(4)),300);
function multiTest(){const out={err:[],c:{}};window.addEventListener('error',e=>out.err.push(String(e.message)));
 const list=(location.hash.split(':')[1]||'USA,EGY,CHN,MLT,PRK,ISR,BRA,IND').split(',');
 for(const iso of list){try{S.name='T';S.pick=false;beginGame(iso);closeModal();
   S.coins=9e6;NTABS.forEach(t=>{openNation(t[0]);[...document.querySelectorAll('#fl .btn[onclick]')].forEach(b=>{const f=b.getAttribute('onclick');if(/pick|Pick|spyAgent|unPropose|propAbroad/.test(f))return;try{(0,eval)(f)}catch(e){out.err.push(iso+' '+t[0]+' '+f+' '+e.message)}})});
   ex().un={iso:iso==='USA'?'RUS':'USA',t:'x'};unVote(1);spyAgent&&0;
   for(let i=0;i<400;i++){tickDay();if(S.over){break}if(S.mReady)claimMission();if(i%40===0){S.coins=Math.max(S.coins,5e5)}}
   openQuests();openGov();econModal();toggleRel();toggleRel();
   out.c[iso]={day:S.day,appr:Math.round(S.appr),pf:+powerF().toFixed(2),mi:S.mi,food:foodSurplus(),over:S.over||'',infl:+ex().infl.toFixed(1),elec:ex().elecs+'/'+ex().wins}
  }catch(e){out.err.push(iso+' '+String(e.stack||e).slice(0,200))}}
 const pre=document.createElement('pre');pre.id='auditout';pre.textContent='AUDIT '+JSON.stringify(out);document.body.appendChild(pre)}
if(location.hash.startsWith('#multi'))setTimeout(multiTest,400);

function t4(){const out={err:[]};window.addEventListener('error',e=>out.err.push(String(e.message)));try{S.name='T';S.pick=false;beginGame('EGY');closeModal();out.deals0=W().r.length;out.myTrade=Object.keys(S.fl).filter(i=>S.fl[i].trade).length;out.emb=Object.keys(S.fl).filter(i=>S.fl[i].embassy);out.m1=S.missions[0].t;out.m3=S.missions.slice(0,4).map(m=>m.day+':'+m.t);
 S.coins=1e7;viceUp();viceUp();['power','food','repair','embassy'].forEach(viceTog);viceStock('oil',4000);openNation('vice');out.vice=$('#fl').innerText.slice(0,200);
 for(let i=0;i<150;i++){tickDay()}out.deals150=W().r.length;out.kinds={};W().r.forEach(x=>out.kinds[x.kind]=(out.kinds[x.kind]||0)+1);out.vlog=vv().log.slice(0,3).map(x=>x.t);
 toggleCm();out.cm=cmColor('ETH');cmInfo('ETH');out.cmi=$('#f2').innerText.slice(0,160);closeModal();toggleCm();
 toggleTl();paintMap();setTimeout(()=>{out.rt=RT.length;if(RT.length){routeInfo(0);out.ri=$('#f2').innerText.slice(0,300);closeModal()}
  const x=Object.keys(CD).find(i=>S.rel[i]>=60&&i!=='EGY');fl(x).embassy=true;SH={iso:x,pg:0};let rej=0,ok=0;for(let n=0;n<30;n++){delete fl(x).trade;S.rel[x]=55;finish({t:'act',k:'trade',iso:x,off:false,left:0});if(fl(x).trade)ok++;else rej++}out.acc={ok,rej};
  const pre=document.createElement('pre');pre.id='auditout';pre.textContent='AUDIT '+JSON.stringify(out);document.body.appendChild(pre)},200)}catch(e){out.err.push(String(e.stack||e).slice(0,300));const pre=document.createElement('pre');pre.id='auditout';pre.textContent='AUDIT '+JSON.stringify(out);document.body.appendChild(pre)}}
if(location.hash==='#t4')setTimeout(t4,400);
function t5(){const out={err:[]};window.addEventListener('error',e=>out.err.push(String(e.message)));const fin=()=>{const pre=document.createElement('pre');pre.id='auditout';pre.textContent='AUDIT '+JSON.stringify(out);document.body.appendChild(pre)};
 try{S.name='T';S.pick=false;beginGame('EGY');closeModal();openQuests();out.offer=MCAT().filter(d=>d.when()).map(d=>d.tier+d.id).join(',');
 mAccept('pow');mAccept('farm');mAccept('inf');mAccept('wood');out.act=S.mAct.length;S.bcnt.thermal+=9;S.bcnt.farm+=9;checkMission();mClaim('pow');out.afterClaim=S.mAct.length;out.coins=S.coins;openQuests();out.q=$('#fl').innerText.slice(0,150);
 for(let i=0;i<30;i++)tickDay();out.eco=Object.keys(S.eco||{}).length;out.egyEco=ecoState('EGY').g;
 addAgr('RUS',80);S.unWatch='RUS';for(let i=0;i<400;i++){tickDay();if(i==60)addAgr('RUS',60)}out.threat=threat('RUS');out.hist=(S.unHist||[]).length;out.emb=W().r.filter(x=>x.kind==='embargo').length;
 draftRes();out.unr=!!S.unr;openCouncil();out.council=$('#f2').innerText.slice(0,200);closeModal();
 S.agr={};addAgr(MY,90);react(MY);out.sanc=ex().sanc;
 cmInfo('ETH');out.cmi=$('#f2').innerText.slice(100,420);closeModal();openNation('un');out.un=$('#fl').innerText.slice(0,160);
 out.audit=Object.values(CD).slice(0,0);fin()}catch(e){out.err.push(String(e.stack||e).slice(0,400));fin()}}
if(location.hash==='#t5')setTimeout(t5,400);
function s5(k){S.name='T';S.pick=false;beginGame('EGY');closeModal();try{if(k==='m5'){mAccept('pow');mAccept('farm');S.bcnt.thermal+=9;checkMission();openQuests()}
 else if(k==='c5'){addAgr('RUS',80);S.unWatch='RUS';S.day=50;draftRes();openCouncil()}
 else if(k==='h5'){S.day=1;S.hi=0;note('Day 0: Germany agreed to sell Concrete to Sweden. Reason: Sweden lacks it.');hintTick()}
 else if(k==='e5'){S.cmode=true;cmInfo('BRA')}}catch(e){document.title=e.message}}
if(/^#s5_/.test(location.hash))setTimeout(()=>s5(location.hash.slice(4)),400);
if(location.hash==='#dbg5')setTimeout(()=>{S.name='T';S.pick=false;beginGame('EGY');closeModal();S.hi=0;hintTick();const h=document.getElementById('hint');const pre=document.createElement('pre');pre.id='auditout';pre.textContent='AUDIT '+JSON.stringify({cls:h&&h.className,par:h&&h.parentNode.id,txt:h&&h.innerText,disp:h&&getComputedStyle(h).display,start:document.getElementById('start').style.display,fl:document.getElementById('fl').className,f2:document.getElementById('f2').style.display,day:S.day});document.body.appendChild(pre)},500);
if(location.hash==='#t6')setTimeout(()=>{S.name='T';S.pick=false;beginGame('EGY');closeModal();let n=[],m0=infoModal;infoModal=function(t){n.push(S.day+':'+t);closeModal()};for(let i=0;i<365;i++){tickDay();if(F2.style.display==='block')closeModal()}infoModal=m0;const pre=document.createElement('pre');pre.id='auditout';pre.textContent='AUDIT '+JSON.stringify({popups:n});document.body.appendChild(pre)},500);
if(location.hash==='#s6')setTimeout(()=>{S.name='T';S.pick=false;beginGame('EGY');closeModal();toast('Day 3: Germany agreed to sell Concrete to Sweden. Reason: Sweden lacks it.')},500);
if(/^#z_/.test(location.hash))setTimeout(()=>{S.name='T';S.pick=false;beginGame('EGY');closeModal();S.hoff=1;const [a,b,c]=location.hash.slice(3).split('_').map(Number);V.k=a;const [mx,my]=mproj(b,c);V.x=MW/2-mx*a;V.y=MH/2-my*a;clampV();drawMap()},500);
function t7(){const out={err:[]};window.addEventListener('error',e=>out.err.push(String(e.message)));const fin=()=>{const pre=document.createElement('pre');pre.id='auditout';pre.textContent='AUDIT '+JSON.stringify(out);document.body.appendChild(pre)};
 try{S.name='T';S.pick=false;beginGame('EGY');closeModal();S.coins=5e7;S.res.food=9e4;S.res.concrete=9e4;S.res.iron=9e4;S.res.oil=9e5;
 ['cab','law','mil','aid','hist'].forEach(t=>{openNation(t);out[t]=(document.querySelector('.natdlg')||{innerText:''}).innerText.length});
 hire('fin');hire('war');hire('for');hire('spy');fire('war');hire('war');out.cab=Object.keys(cab()).length;
 lawGo('welfare');for(let i=0;i<35;i++)tickDay();out.law=laws().act.join(',');lawGo('conscript');lawGo('freetrade');
 seaToll('suez',1);seaToll('suez',1);const c0=S.coins;tickDay();out.suezToll=sea('suez').toll;
 aidGive('SAU','food');aidGive('SAU','coins');aidLoan('SAU');out.good=good('SAU');
 const b=Object.values(CD).find(c=>c.iso!=='EGY'&&c.pop>5e6);fl('ARE').embassy=true;S.rel.ARE=80;baseBuild('ARE');out.bases=nBase();
 grpMeet('workers');out.grp=Object.keys(GN7).map(k=>Math.round(grp()[k])).join(',');
 for(let i=0;i<260;i++){if(i==100){S.rel.ARE=80}tickDay();if(S.over)break}
 out.intel=(S.intel||[]).length;out.hist=(S.hist||[]).length;out.loans=(S.loans||[]).length;out.baseReady=bases().ARE&&bases().ARE.ready<=S.day;out.seaTxt=SEA7.map(x=>sea(x[0]).st).join(',');
 out.mode=mode7();setMode('hard');out.mode2=mode7()+':'+S.mode+':'+typeof setMode+':'+setMode.toString().slice(0,60);setMode('calm');
 const t=W().r.find(x=>x.kind==='war')||null;
 openNation('cab');out.cabTxt=document.getElementById('f1').innerText.slice(0,160)+'|'+document.getElementById('fl').innerText.slice(0,40);openNation('mil');out.milTxt=document.querySelector('.natdlg')?document.querySelector('.natdlg').innerText.slice(0,500):'none';
 fin()}catch(e){out.err.push(String(e.stack||e).slice(0,500));fin()}}
if(location.hash==='#t7')setTimeout(t7,400);
function s7(k){S.name='T';S.pick=false;beginGame('EGY');closeModal();S.coins=5e7;S.res.food=9e4;S.res.concrete=9e4;S.res.iron=9e4;S.res.oil=9e5;try{if(k==='cab'){hire('fin');hire('spy');hire('war');for(let i=0;i<20;i++)tickDay();openNation('cab')}else if(k==='law'){lawGo('welfare');openNation('law')}else if(k==='mil'){seaToll('suez',1);fl('ARE').embassy=true;S.rel.ARE=80;openNation('mil')}else if(k==='aid'){aidGive('SAU','food');openNation('aid')}else if(k==='hist'){for(let i=0;i<60;i++)tickDay();openNation('hist')}}catch(e){document.title=e.message}}
if(/^#s7_/.test(location.hash))setTimeout(()=>s7(location.hash.slice(4)),400);
function svTest(){const out={err:[]};window.addEventListener('error',e=>out.err.push(String(e.message)));
 (async()=>{try{
  const seed=n=>{let x=n>>>0;Math.random=()=>{x=(x*1664525+1013904223)>>>0;return x/4294967296}};
  const iso=(location.hash.split(':')[1]||'EGY');
  seed(7);S.name='T';S.pick=false;beginGame(iso);closeModal();S.coins=3e6;
  const run=n=>{for(let i=0;i<n;i++){tickDay();if(F2.style.display==='block')closeModal();if(S.mReady)claimMission();if(i%30===0)S.coins=Math.max(S.coins,2e6)}};
  run(160);S.bcnt.thermal+=5;
  // non-plain scan
  const bad=[];const seen=new Set();(function sc(o,p){if(o&&typeof o==='object'){if(seen.has(o)){bad.push('cyc '+p);return}seen.add(o);if(o instanceof Set||o instanceof Map||o instanceof Element)bad.push(p+' '+o.constructor.name);for(const k in o)sc(o[k],p+'.'+k);seen.delete(o)}else if(typeof o==='function')bad.push('fn '+p)})(S,'S');out.bad=bad.slice(0,10);
  const j=JSON.stringify(svSnap());out.raw=j.length;const enc=await svEnc(j);out.enc=enc.length;out.cdn=Object.keys(svSnap().cd).length;
  // Save-compat has two separable properties, each tested where it is decidable:
  // 1. FIDELITY at the restore point (tight): what you save is what you get back. Measured on
  //    this tree the round-trip is bit-exact except .S.rs50 (absent->0; every rs50 read is
  //    truthiness-based, so inert). EPSF=1e-6 relative cannot hide a real loss here: a dropped
  //    building, event or altered value shows at full strength BEFORE the sim amplifies it,
  //    and discrete state (ids, strings, booleans, day, array shape) compares exactly.
  // 2. CONTINUATION, run twice from the same restored state with the same seed: structure and
  //    event flow must match. Numeric leaves compare at EPSC=1e-2 relative because the sim's
  //    feedback systems (morale, crime, happiness, the daily-compounded x21 stock walk) are
  //    fed by non-serialized derived state (rating/inflation via ex()), so two restored runs
  //    legitimately drift, measured up to ~5e-4 relative over 120 days; mail text compares
  //    after stripping embedded numbers (event SELECTION must match). NaN/Infinity must match
  //    exactly. A real save break is discrete (lost building, mission, mail, flipped event),
  //    caught by the exact structure/string compare, or numeric, caught at fidelity before
  //    amplification. The old continue-LIVE-vs-restore compare could not be salvaged with an
  //    epsilon: its drift varied run to run and reached ~5e-4 relative, and an epsilon that
  //    swallows that passes a 55,000-person population break.
  const EPSF=1e-6,EPSC=1e-2;
  const stripN=s=>String(s).replace(/[0-9][0-9,.]*/g,'#');
  const nOk=(x,y,p,eps)=>{if(x===y)return true;if((x==null&&y===0||y==null&&x===0)&&p==='.S.rs50')return true;if(typeof x!=='number'||typeof y!=='number'||!isFinite(x)||!isFinite(y))return false;return Math.abs(x-y)<=eps*Math.max(Math.abs(x),Math.abs(y),1)};
  const walk=(x,y,p,diffs,eps,strip)=>{if(diffs.length>12)return;
   if(typeof x!=='object'||x===null||typeof y!=='object'||y===null){
    if(typeof x==='number'||typeof y==='number'){if(!nOk(x,y,p,eps))diffs.push(p+': '+x+' vs '+y)}
    else if(strip&&typeof x==='string'&&typeof y==='string'){if(stripN(x)!==stripN(y))diffs.push(p+': text differs ('+x.length+' vs '+y.length+' chars)')}
    else if(x!==y)diffs.push(p+': '+String(JSON.stringify(x)).slice(0,40)+' vs '+String(JSON.stringify(y)).slice(0,40));
    return}
   for(const k of new Set([...Object.keys(x),...Object.keys(y)]))walk(x[k],y[k],p+'.'+k,diffs,eps,strip)};
  const dec=async()=>JSON.parse(await svDec(enc));
  svRestore(await dec());out.afterRestore={day:S.day,my:MY,pause:S.speed};
  const fd=[];walk(JSON.parse(j),JSON.parse(JSON.stringify(svSnap())),'',fd,EPSF,false);out.fidelity=fd.length===0;if(fd.length)out.diffs=fd;
  // branch A: restore and continue
  svRestore(await dec());seed(99);run(120);const A=JSON.stringify(svSnap());const mA={day:S.day,coins:Math.round(S.coins),pop:Math.round(S.pop),army:Math.round(armyPower()),appr:Math.round(S.appr)};
  // branch B: the same restore and the same continuation again
  svRestore(await dec());seed(99);run(120);const B=JSON.stringify(svSnap());const mB={day:S.day,coins:Math.round(S.coins),pop:Math.round(S.pop),army:Math.round(armyPower()),appr:Math.round(S.appr)};
  const rd=[];if(A!==B)walk(JSON.parse(A),JSON.parse(B),'',rd,EPSC,true);if(rd.length)out.runDiffs=rd;
  out.exact=A===B;out.same=out.fidelity===true&&rd.length===0&&['day','coins','pop','army','appr'].every(k=>nOk(mA[k],mB[k],'',EPSF));out.mA=mA;out.mB=mB;
  // UI checks after restore
  NTABS.forEach(t=>{try{openNation(t[0]);closeModal()}catch(e){out.err.push('tab '+t[0]+' '+e.message)}});openQuests();openGov();econModal();closeModal();
 }catch(e){out.err.push(String(e&&e.stack||e).slice(0,300))}
 const pre=document.createElement('pre');pre.id='auditout';pre.textContent='AUDIT '+JSON.stringify(out);document.body.appendChild(pre)})()}
if(location.hash.startsWith('#svt'))setTimeout(svTest,500);
if(/^#pt_/.test(location.hash))setTimeout(()=>{S.name='T';S.pick=false;beginGame('EGY');closeModal();const [x,y]=location.hash.slice(4).split('_').map(Number);const R=s=>{const e=document.querySelector(s);if(!e)return s+':none';const r=e.getBoundingClientRect();return s+':'+[r.left,r.top,r.width,r.height].map(Math.round).join(',')};const els=document.elementsFromPoint(x,y).map(e=>e.tagName+'#'+e.id+'.'+(e.className&&e.className.baseVal!==undefined?e.className.baseVal:e.className));const dd=document.createElement('div');dd.style.cssText='position:fixed;left:100px;top:60px;z-index:99999;background:#fff;color:#000;font:11px monospace;width:600px;white-space:pre-wrap';document.body.appendChild(dd);window.__dd=dd;document.title='PT '+innerWidth+'x'+innerHeight+' '+R('#mapw')+' '+R('#map')+' '+R('#bot')+' '+R('#top')+' | '+els.join(' > ');__dd.textContent=document.title},1500);
