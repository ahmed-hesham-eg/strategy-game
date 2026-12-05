/* ================= CORE 3: pacing, explainable trade, gradual AI world, start ladder, deputy, conquest map ================= */
const IMP=/^(Election|UN sanctions|Retaliation|Revolt)/;
popup=function(t,b,btn){if(IMP.test(t)&&!evOpen())infoModal(t,b,'doc',btn);else note(t+'.')};
gameEvents=function(){const d=S.day;if(!d||S.over)return;if(d%6===0)worldTick();
  Object.keys(S.fl).forEach(i=>{const f=S.fl[i];if(!CD[i]||i===MY)return;if(f.sanction){if(!f._sr)f._sr=d;else if(d-f._sr===9&&!S.cap[i]){window._relWhy=CD[i].name+' answered your sanctions with a trade ban';rel(i,-5);window._relWhy='';S.coins=Math.max(0,S.coins-3000);note(CD[i].name+' answered your sanctions with a trade ban.')}}else f._sr=0});
  const caps=Object.keys(S.cap);if(caps.length>(S._ncap||0)){S._ncap=caps.length;note('The fall of '+CD[caps[caps.length-1]].name+' alarmed its neighbours.')}
  if(foodSurplus()<0){if(d%21===0&&!evOpen()&&!S.scene9)infoModal('Food shortage','<p class="pt">Your people eat more than your farms produce. The population is shrinking.</p><p class="pt">Sign a grain contract in Trade (delivery takes a few days), or build farms and food plants.</p>','doc',['Find a grain supplier','evGrain()']);else if(d%14===0)note('Food is short. People eat more than your farms grow.')}
  if(d%70===0){const r=['oil','iron','wood','concrete'][hash('ev'+d)%4],q=(1+hash('q'+d)%4)*1500;S.res[r]+=q;note('Survey: '+fc(q)+' '+RNAME[r]+' found in your land.')}}
/* ---- what each country has and lacks ---- */
const NEEDS=['oil','iron','wood','concrete','food'];
function hasRes(c,r){return r==='food'?(c.dep||[]).includes('food')||['BRA','USA','ARG','UKR','FRA','RUS','CAN','AUS','IND','THA','VNM'].includes(c.iso):(c.dep||[]).includes(r)}
function ar3(){try{return !!(window.PREF22&&PREF22.lang==='ar')}catch(e){return false}}
function nm3(x){var k=String(x).toLowerCase();
  try{if(typeof window.AR4tu==='function'){var t=window.AR4tu(String(x));if(t&&t!==String(x))return t}}catch(e){}
try{if(typeof nm==='function'){var r=nm(x);if(r&&r!==x)return r}}catch(e){}
  try{if(typeof names==='function'){var n=names()[k];if(n)return n}}catch(e){}
  try{if(typeof DL!=='undefined'&&DL[k])return DL[k]}catch(e){}
  try{if(window.AR4&&AR4.s&&AR4.s[x])return AR4.s[x]}catch(e){}
  return x}
function sg3(v){try{return sg(v)}catch(e){return v}}
function why3(en){return en}
function dayStr(d){return d<=0?'before the game started':'day '+d}
function dealMake(a,b,res,why,len){const A=CD[a],B=CD[b],d=Math.hypot(A.m.cx-B.m.cx,A.m.cy-B.m.cy),rv=relBase(a,b);
  return{a,b,res,kind:'trade',since:S.day,until:S.day+len,price:Math.round(RPRICE[res]*(1+d/4000)*(1+(60-rv)/300)*100)/100,qty:Math.max(10,Math.round(B.pop/1e6*(res==='food'?80:5))),why}}
function genDeal(force){const w=W();const L=Object.values(CD).filter(c=>c.iso!==MY&&!S.cap[c.iso]&&c.pop>3e6);if(!L.length)return false;
  for(let t=0;t<12;t++){const b=L[Math.floor(Math.random()*L.length)];const need=NEEDS.filter(r=>!hasRes(b,r)&&(r!=='food'||b.pop>8e6));if(!need.length)continue;const r=need[Math.floor(Math.random()*need.length)];
    const sellers=L.filter(c=>c.iso!==b.iso&&hasRes(c,r)&&!w.r.some(x=>x.kind==='war'&&((x.a===c.iso&&x.b===b.iso)||(x.a===b.iso&&x.b===c.iso)))).map(c=>({c,v:relBase(c.iso,b.iso),d:Math.hypot(c.m.cx-b.m.cx,c.m.cy-b.m.cy)})).filter(x=>x.v>=52&&x.d<3200).map(x=>({...x,sc:x.v-x.d/70+Math.random()*10})).sort((p,q)=>q.sc-p.sc);
    if(!sellers.length)continue;const s=sellers[0].c;if(w.r.some(x=>x.kind==='trade'&&x.a===s.iso&&x.b===b.iso&&x.res===r))continue;
    const dl=dealMake(s.iso,b.iso,r,why3(b.name+' has no '+RNAME[r]+' of its own and needs it for its '+(r==='food'?'people':'industry')+'. '+s.name+' has a surplus and good relations with '+b.name+' ('+Math.round(sellers[0].v)+'%).'),90+Math.floor(Math.random()*150));w.r.push(dl);
    wnews(s.name+' agreed to sell '+RNAME[r]+' to '+b.name+'. Reason: '+b.name+' lacks it.');return true}return false}
W=function(){if(!S.world){S.world={r:[],n:0,tens:{}};const w=S.world;
  if(CD.RUS&&CD.UKR&&MY!=='RUS'&&MY!=='UKR')w.r.push({a:'RUS',b:'UKR',kind:'war',since:-1000,left:3000,why:'The war began in 2022 over borders and security. It is still going on.'});
  for(let i=0;i<5;i++)genDeal()}return S.world};
function dealTick(){const w=W();
  w.r.filter(x=>x.kind==='war'&&x.left<=0).forEach(x=>{const A=CD[x.a],B=CD[x.b];const wa=A.army*(.7+Math.random()*.6)>B.army*(.7+Math.random()*.6);const W1=wa?A:B,L1=wa?B:A;W1.army=Math.round(W1.army*.95);L1.army=Math.round(L1.army*.8);L1.pop=Math.round(L1.pop*.97);wnews(W1.name+' won the war against '+L1.name+'. A peace deal was signed.');x.dead=1});
  w.r.filter(x=>x.kind!=='war'&&x.until!==undefined&&S.day>=x.until).forEach(x=>{x.dead=1;wnews('The '+(x.kind==='alliance'?'alliance':x.kind==='trade'?RNAME[x.res]+' deal':'embargo')+' between '+CD[x.a].name+' and '+CD[x.b].name+' ended on schedule.')});
  w.r=w.r.filter(x=>!x.dead)}
worldTick=function(){const w=W(),d=S.day;w.r.forEach(x=>{if(x.kind==='war')x.left-=6});dealTick();
  const nd=w.r.filter(x=>x.kind==='trade').length;if(nd<8+d/12&&Math.random()<Math.min(.7,.12+d/300))genDeal();
  const na=w.r.filter(x=>x.kind==='alliance').length;
  if(d>45&&na<2+d/60&&Math.random()<.08){const L=Object.values(CD).filter(c=>c.iso!==MY&&!S.cap[c.iso]&&c.pop>5e6);const a=L[Math.floor(Math.random()*L.length)];
    const cand=L.filter(c=>c.iso!==a.iso&&relBase(a.iso,c.iso)>=76&&wrel(w,a.iso,c.iso,'alliance')<0).sort((p,q)=>relBase(a.iso,q.iso)-relBase(a.iso,p.iso))[0];
    if(cand){const trades=w.r.filter(x=>x.kind==='trade'&&((x.a===a.iso&&x.b===cand.iso)||(x.a===cand.iso&&x.b===a.iso))).length;
      const foe=L.find(c=>c.iso!==a.iso&&c.iso!==cand.iso&&relBase(a.iso,c.iso)<=26&&relBase(cand.iso,c.iso)<=26);
      const why=foe?a.name+' and '+cand.name+' both distrust '+foe.name+' and agreed to defend each other.':trades?'Trade between them grew, so they made it a defence pact.':'';
      if(why){w.r.push({a:a.iso,b:cand.iso,kind:'alliance',since:d,until:d+240+Math.floor(Math.random()*240),why});wnews(a.name+' and '+cand.name+' formed an alliance. '+why)}}}
  if(d>30&&Math.random()<.06){const L=Object.values(CD).filter(c=>c.iso!==MY&&!S.cap[c.iso]&&c.army>3e5);const a=L[Math.floor(Math.random()*L.length)];
    const b=L.filter(c=>c.iso!==a.iso&&relBase(a.iso,c.iso)<=18&&Math.hypot(c.m.cx-a.m.cx,c.m.cy-a.m.cy)<1000)[0];
    if(b){const k=[a.iso,b.iso].sort().join('-');if(!w.tens[k]&&!w.r.some(x=>x.kind==='war'&&((x.a===a.iso&&x.b===b.iso)||(x.a===b.iso&&x.b===a.iso)))){w.tens[k]={a:a.iso,b:b.iso,st:1,d};wnews('Border incident between '+a.name+' and '+b.name+'. Tension is rising.')}}}
  Object.keys(w.tens).forEach(k=>{const t=w.tens[k];if(d-t.d<12||Math.random()>.35)return;const A=CD[t.a],B=CD[t.b];t.d=d;
    if(t.st===1){t.st=2;w.r.push({a:t.a,b:t.b,kind:'embargo',res:'oil',since:d,until:d+120,why:A.name+' cut trade with '+B.name+' after the border incident.'});wnews(A.name+' imposed sanctions on '+B.name+' after the border incident.')}
    else if(t.st===2){const wars=w.r.filter(x=>x.kind==='war').length;if(wars<2&&Math.random()<.5){w.r.push({a:t.a,b:t.b,kind:'war',since:d,left:30+Math.floor(Math.random()*40),why:'Border incident, then sanctions, then an ultimatum from '+A.name+' that '+B.name+' refused.'});wnews(A.name+' declared war on '+B.name+' after weeks of tension.')}else wnews(A.name+' and '+B.name+' talked and calmed the crisis.');delete w.tens[k]}})}
/* ---- routes: only those that touch you or the selected country, unless the trade layer is on ---- */
buildRoutes=function(){const L=[],sel=S.sel&&S.sel!==MY&&!S.pick?S.sel:null;const show=r=>S.rlayer||r.a===MY||r.b===MY||(sel&&(r.a===sel||r.b===sel));
  Object.keys(S.fl).forEach(i=>{const f=S.fl[i];if(S.cap[i]||!CD[i]||i===MY)return;if(f.trade){if(!f.ts)f.ts=S.day;L.push({a:i,b:MY,res:partnerRes(i),kind:'trade',deal:{a:i,b:MY,res:partnerRes(i),since:f.ts,until:f.ts+180,price:Math.round(RPRICE[partnerRes(i)]*.85*100)/100,player:1,why:why3('You signed a trade agreement with '+CD[i].name+'. They sell what they have in surplus, you buy it at a 15% discount.')}})}if(f.sanction)L.push({a:MY,b:i,kind:'embargo',deal:{why:why3('You imposed sanctions on '+CD[i].name+'.'),since:f.sd||0}})});
  S.q.forEach(it=>{if(it.t==='trade'&&it.iso&&CD[it.iso]&&it.iso!==MY)L.push({a:it.iso,b:MY,res:it.res,kind:'trade',deal:{a:it.iso,b:MY,res:it.res,since:S.day,until:S.day+it.left,price:0,player:1,ship:it,why:why3('A shipment you bought: '+fc(it.qty)+' '+RNAME[it.res]+' on its way.')}});if(it.t==='attack'&&it.iso&&CD[it.iso]){if(!it.tot)it.tot=it.left;L.push({a:MY,b:it.iso,kind:'army',pr:1-it.left/it.tot,deal:{why:why3('Your army is marching.')}})}});
  W().r.forEach(r=>{if(!CD[r.a]||!CD[r.b]||S.cap[r.a]||S.cap[r.b])return;const q={a:r.a,b:r.b,res:r.res,kind:r.kind==='trade'?'amb':r.kind==='embargo'?'wemb':r.kind==='war'?'war':'ally',deal:r};if(show(q))L.push(q)});
  Object.keys(S.fl).forEach(i=>{if(S.fl[i].alliance&&!S.cap[i]&&CD[i]&&i!==MY&&(S.rlayer||true)){L.push({a:MY,b:i,kind:'ally',deal:{kind:'alliance',since:S.fl[i].as||0,why:why3('You and '+CD[i].name+' signed a defensive alliance.')}})}});
  return L};
function routeInfo(idx){const r=RT[idx];if(!r)return;const d=r.deal||{},A=CD[r.a],B=CD[r.b];const dl=d.until!==undefined?Math.max(0,d.until-S.day):null;
  const fl2=x=>'<span style="display:inline-flex;align-items:center;gap:6px;vertical-align:middle">'+flag(x,26,17)+'<b>'+CD[x].name+'</b></span>';
  let h='',title='';
  if(r.kind==='trade'||r.kind==='amb'){title='Trade deal';const rv=Math.round(relBase(r.a,r.b));
    h='<div class="row"><span>Seller</span><span class="rv">'+fl2(r.a)+'</span></div><div class="row"><span>Buyer</span><span class="rv">'+fl2(r.b)+'</span></div><div class="row"><span>Goods</span><span class="rv">'+ic(r.res,18)+' '+RNAME[r.res]+(d.qty?', '+fmt(d.qty)+' per day':'')+'</span></div>'
    +'<p class="pt"><b>Why:</b> '+(d.why?d.why.replace(/^.+ lacks /,B.name+' lacks '):why3(B.name+' needs '+RNAME[r.res]+' and '+A.name+' has a surplus.'))+'</p><div class="row"><span>Started</span><span class="rv">'+dayStr(d.since||0)+'</span></div><div class="row"><span>Ends</span><span class="rv">'+(dl===null?'when you cancel it':'day '+d.until+' (in '+dl+' days)')+'</span></div>'+(d.price?'<div class="row"><span>Price</span><span class="rv">'+ic('coin',14)+' '+d.price+' per unit</span></div>':'')
    +(r.a===MY||r.b===MY?'<div class="row"><span>Raid risk</span><span class="rv">'+Math.round(raidProb(r.a===MY?r.b:r.a)*100)+'% per shipment</span></div>':'')}
  else if(r.kind==='ally'){title='Alliance';h='<div class="row"><span>Allies</span><span class="rv">'+fl2(r.a)+' '+fl2(r.b)+'</span></div><p class="pt"><b>Why:</b> '+(d.why||'')+'</p><div class="row"><span>Since</span><span class="rv">'+dayStr(d.since||0)+'</span></div>'+(dl!==null?'<div class="row"><span>Runs until</span><span class="rv">day '+d.until+'</span></div>':'')}
  else if(r.kind==='war'){title='War';h='<div class="row"><span>At war</span><span class="rv">'+fl2(r.a)+' '+fl2(r.b)+'</span></div><p class="pt"><b>How it started:</b> '+(d.why||'')+'</p><div class="row"><span>Since</span><span class="rv">'+dayStr(d.since||0)+'</span></div>'}
  else if(r.kind==='army'){title='Army on the march';h='<p class="pt">'+(d.why||'')+'</p>'}
  else{title='Sanctions';h='<div class="row"><span>Between</span><span class="rv">'+fl2(r.a)+' '+fl2(r.b)+'</span></div><p class="pt"><b>Why:</b> '+(d.why||'')+'</p>'+(dl!==null?'<div class="row"><span>Ends</span><span class="rv">day '+d.until+' (in '+dl+' days)</span></div>':'')}
  fmodal(mdl('<div class="bn"><span>'+title+'</span></div><div class="sbody">'+h+'</div>'))}
/* ---- proposals can be refused ---- */
function acceptChance(k,iso){const r=S.rel[iso],f=fl(iso);const need={embassy:30,pact:42,alliance:62,trade:48,research:50}[k];let p=.25+(r-need)/45;if(r<need)p=.08;if(k==='alliance'&&!f.pact)p=0;p+=(f.embassy?.08:0)+(f.trade&&k==='alliance'?.05:0);return Math.max(.03,Math.min(.95,p))}
function refuseWhy(k,iso){const c=CD[iso],r=S.rel[iso];if(r<35)return c.name+' does not trust you yet.';if(c.ide!==CD[MY].ide&&r<55)return c.name+' is wary of your politics.';return c.name+' is not ready. Improve relations and ask again.'}
const _fin3=finish;finish=function(it){if(it.t==='act'&&!it.off&&['embassy','pact','alliance','trade','research'].includes(it.k)){const p=acceptChance(it.k,it.iso);if(Math.random()>p){const c=CD[it.iso];window._relWhy=c.name+' refused your '+ACTS.find(x=>x.k===it.k).n;rel(it.iso,-2);window._relWhy='';note(c.name+' refused your '+ACTS.find(x=>x.k===it.k).n+'. '+refuseWhy(it.k,it.iso));if(!S.refus)S.refus=0;S.refus++;updHUD();return}
    if(it.k==='alliance')fl(it.iso).as=S.day}
  _fin3(it)};
(function(){const e=ACTS.find(x=>x.k==='embassy');e.need=c=>S.rel[c.iso]<30?'Relations must be at least 30. Improve them first':null;e.info='Open an embassy here. They can refuse. Needs relations of 30 or more.';
  ACTS.find(x=>x.k==='pact').info='Both sides promise not to attack. They may refuse. Needs relations of 40.';
  ACTS.find(x=>x.k==='alliance').info='An ally helps in war. They may refuse. Needs a pact and relations of 65.';
  ACTS.find(x=>x.k==='trade').info='Buy goods at 15% off. They may refuse. Needs an embassy.'})();
/* ---- raids: cause depends on route, enemies, allies, escort and spies ---- */
raidProb=function(iso){iso=iso||TR.iso;const a=CD[MY].m,b=CD[iso].m,mx=(a.cx+b.cx)/2,my=(a.cy+b.cy)/2;let p=landm(MY)!==landm(iso)?.14:.06;let foe=null,ally=false;
  Object.values(CD).forEach(c=>{if(c.iso===MY||c.iso===iso)return;const d=Math.hypot(c.m.cx-mx,c.m.cy-my);if(d<650){const r=S.rel[c.iso];if(r<28&&c.army>2e5&&(!foe||c.army>foe.army))foe=c;if(r>=75)ally=true}});
  if(S.rel[iso]<28)p+=.1;if(foe)p+=.16;if(ally)p*=.65;const need=(S.res[TR.res]||0)<5000?1.25:1;p*=need;const st=Math.min(1,armyPower()/(CD[MY].army*3+1));p*=(1-.7*st);p*=Math.pow(.88,ex().spy);return Math.max(.01,Math.min(.8,p))};
pirates=function(){S.q.forEach(it=>{if(it.t!=='trade'||it.chk)return;if(it.left<=2){it.chk=1;if(it.esc)return;const p=raidProb(it.iso);if(Math.random()<p){const a=CD[MY].m,b=CD[it.iso].m,mx=(a.cx+b.cx)/2,my=(a.cy+b.cy)/2;let foe=null;Object.values(CD).forEach(c=>{if(c.iso===MY)return;if(Math.hypot(c.m.cx-mx,c.m.cy-my)<650&&S.rel[c.iso]<28&&c.army>2e5&&(!foe||c.army>foe.army))foe=c});
  const lost=Math.round(it.qty*(.4+Math.random()*.4));it.qty-=lost;it.raided=1;if(foe){window._relWhy='Raiders from '+foe.name+' looted your convoy';rel(foe.iso,-3);window._relWhy=''}note('Raiders'+(foe?' from '+foe.name:'')+' looted '+fc(lost)+' '+RNAME[it.res]+' from your convoy near '+(foe?foe.name:'the coast')+'.');S.appr=Math.max(0,S.appr-1)}}})};
/* ---- start ladder ---- */
buildMissions=function(){const c=CD[MY],s=S.s||1,t=relTable(MY);const k=s>.5?4:2;const near=Object.values(CD).filter(x=>x.iso!==MY&&dist(x.iso)<1300&&x.pop>1e6);
  const friend=near.filter(x=>S.rel[x.iso]>=50).sort((a,b)=>S.rel[b.iso]-S.rel[a.iso])[0]||near.sort((a,b)=>S.rel[b.iso]-S.rel[a.iso])[0];
  const tense=near.filter(x=>S.rel[x.iso]<42).sort((a,b)=>S.rel[a.iso]-S.rel[b.iso])[0]||near.sort((a,b)=>S.rel[a.iso]-S.rel[b.iso])[0];
  const neutral=near.filter(x=>S.rel[x.iso]>=30&&S.rel[x.iso]<62&&x.iso!==(friend&&friend.iso))[0]||near[0];
  const emb=Object.keys(S.fl).filter(i=>S.fl[i].embassy).length,pw=Math.max(3,Math.round(elecGen()*.05)),inf=Math.max(500,Math.round(c.army*.03));
  const rwd=(m)=>({coins:Math.round((4000+9000*s)*m),gems:5+Math.round(m*5),xp:Math.round(m)});
  const L=[
   {day:1,t:'Build '+k+' Thermal Power Plants',ic:'bolt',k:'build',a:'thermal',n:k,rw:rwd(1)},
   {day:1,t:'Build '+k+' Farms',ic:'food',k:'build',a:'farm',n:k,rw:rwd(1)},
   {day:3,t:'Build '+k+' Sawmills',ic:'wood',k:'build',a:'sawmill',n:k,rw:rwd(1.2)},
   {day:3,t:'Build '+k+' Concrete Plants',ic:'concrete',k:'build',a:'concrete',n:k,rw:rwd(1.2)},
   {day:6,t:'Raise government funding by 3 levels',ic:'parl',k:'gov',n:Object.values(S.min).reduce((x,y)=>x+y,0)+3,rw:rwd(1.5)},
   {day:10,t:'Build '+(k-1)+' Iron Mines',ic:'iron',k:'build',a:'iron',n:Math.max(1,k-1),rw:rwd(1.6)},
   {day:15,t:'Train '+fmt(inf)+' infantry',ic:'helmet',k:'unit',a:'inf',n:inf,rw:rwd(1.8)}];
  if(friend)L.push({day:20,t:'Open an embassy in '+friend.name,ic:'embassy',k:'agree',a:'embassy',n:emb+1,rw:rwd(2)});
  if(neutral)L.push({day:30,t:'Raise relations with '+neutral.name+' to '+Math.min(90,Math.round(S.rel[neutral.iso])+10),ic:'improve',k:'rel',a:neutral.iso,n:Math.min(90,Math.round(S.rel[neutral.iso])+10),rw:rwd(2)});
  L.push({day:40,t:'Sign your first trade agreement',ic:'tradeship',k:'agree',a:'trade',n:1,rw:rwd(2.4)},
   {day:55,t:'Build '+Math.max(2,k-1)+' Premium Products Factories (they need spare power)',ic:'factory',k:'build',a:'premium',n:Math.max(2,k-1),rw:rwd(2.8)});
  if(tense)L.push({day:75,t:'Bring '+tense.name+' to '+Math.min(60,Math.round(S.rel[tense.iso])+14)+'% relations',ic:'shake',k:'rel',a:tense.iso,n:Math.min(60,Math.round(S.rel[tense.iso])+14),rw:rwd(3)});
  L.push({day:100,t:'Sign a non-aggression pact',ic:'shake',k:'agree',a:'pact',n:1,rw:rwd(3.2)},
   {day:120,t:'Reach 65% approval',ic:'smile',k:'appr',n:65,rw:rwd(3.5)},
   {day:140,t:'Finish a research level',ic:'flask',k:'res',n:1,rw:rwd(3.8)},
   {day:170,t:'Sign a defensive alliance',ic:'shake',k:'agree',a:'alliance',n:1,rw:rwd(4.5)},
   {day:200,t:'Build '+k+' Armor Factories',ic:'armor',k:'build',a:'armor',n:k,rw:rwd(5)},
   {day:240,t:'Train '+(k*Math.max(5,Math.round(100*s)))+' tanks',ic:'tankic',k:'unit',a:'tank',n:k*Math.max(5,Math.round(100*s)),rw:rwd(6)},
   {day:300,t:'Capture a country',ic:'helmet',k:'cap',n:1,rw:rwd(12)});
  return L};
startMission=function(){const m=S.missions[S.mi];if(!m)return;S.mReady=false;if(S.day>=(m.day||0)){m.base=mbase(m);m.started=1}else m.started=0};
checkMission=function(){const m=S.missions&&S.missions[S.mi];if(!m||S.mReady)return;if(S.day<(m.day||0))return;if(!m.started){m.base=mbase(m);m.started=1;note('New mission: '+m.t)}if(mprog(m)>=m.n){S.mReady=true;toast('Mission complete: '+m.t+'. Claim your reward.');updStat()}};
const _bg3=beginGame;beginGame=function(iso){_bg3(iso);const c=CD[MY];
  Object.keys(S.fl).forEach(i=>{const f=S.fl[i];delete f.trade;if(!(S.rel[i]>=78))delete f.embassy;if(!(S.rel[i]>=86))delete f.alliance});
  S.world=null;W();S.rlayer=false;S.cmode=false;S.rmode=false;$('#rlegend').style.display='none';viceInit();updHUD();drawMap()};
/* ---- deputy (vice) ---- */
function viceInit(){S.vice={lvl:0,spent:0,on:{power:1,food:1,repair:1,embassy:0},stock:{},log:[]}}
function vv(){if(!S.vice)viceInit();return S.vice}
const _pd3=perDay;perDay=function(){const o=_pd3(),V=vv();if(V.lvl)o.coins-=S.mu*1.5*V.lvl;return o};
function viceLog(txt,undo){const V=vv();V.log.unshift({d:S.day,t:txt,undo:undo||null});if(V.log.length>12)V.log.pop();wnews('Deputy: '+txt)}
function viceTick(){const V=vv();if(!V.lvl||S.over)return;const B=UNIT()*2*V.lvl;if(S.day%7===0)V.spent=0;let left=B-V.spent;
  const buy=(r,q,mult)=>{const p=Math.round(q*(RPRICE[r]||1)*ex().pidx*mult);if(p>left||p>S.coins||q<=0)return false;S.coins-=p;S.res[r]=(S.res[r]||0)+q;V.spent+=p;left-=p;viceLog('Bought '+fc(q)+' '+RNAME[r]+' for '+fc(p)+' coins.',{coins:p,res:r,qty:q});return true};
  if(V.on.power&&surplus()<Math.max(2,Math.round(elecGen()*.02))&&!S.q.some(i=>i.t==='build'&&i.id==='thermal')){const b=BYID.thermal;if(canPay(b.cost)&&left>=UNIT()*.5){pay(b.cost);S.q.push({t:'build',id:'thermal',qty:1,left:b.days});S.bq.thermal=(S.bq.thermal||0)+1;V.spent+=Math.round(UNIT()*.5);left-=UNIT()*.5;viceLog('Ordered a power plant. Spare power was '+Math.round(surplus())+'.')}}
  if(V.on.food&&foodSurplus()<0){buy('food',Math.ceil(-foodSurplus()*8),1.2);if(V.lvl>=2&&!S.q.some(i=>i.t==='build'&&i.id==='farm')&&canPay(BYID.farm.cost)){pay(BYID.farm.cost);S.q.push({t:'build',id:'farm',qty:1,left:BYID.farm.days});S.bq.farm=(S.bq.farm||0)+1;viceLog('Ordered a farm to fix the food shortage.')}}
  Object.keys(V.stock).forEach(r=>{const mn=V.stock[r];if((S.res[r]||0)<mn)buy(r,Math.min(mn-(S.res[r]||0),Math.round(mn*.5)),1.15)});
  if(V.on.repair&&S.bo&&S.bo.left>2&&left>=UNIT()*.4){S.bo.left=1;V.spent+=Math.round(UNIT()*.4);S.coins-=Math.round(UNIT()*.4);viceLog('Repaired the damaged grid.')}
  if(V.on.embassy&&V.lvl>=2&&S.day%10===0&&S.coins>30000&&left>=20000){const c=Object.values(CD).find(x=>x.iso!==MY&&!S.cap[x.iso]&&dist(x.iso)<1200&&S.rel[x.iso]>=55&&!fl(x.iso).embassy);if(c){S.coins-=20000;V.spent+=20000;fl(c.iso).embassy=true;window._relWhy='Your administration opened an embassy in '+c.name;rel(c.iso,6);window._relWhy='';viceLog('Opened an embassy in '+c.name+'.')}}}
const _ie3=innerEvents;innerEvents=function(){_ie3();viceTick()};
function viceUp(){const V=vv(),c=UNIT()*3*(V.lvl+1);if(V.lvl>=3||!nspend(c))return;V.lvl++;updHUD();openNation('vice')}
function viceTog(k){const V=vv();V.on[k]=V.on[k]?0:1;openNation('vice')}
function viceStock(r,d){const V=vv();const v=Math.max(0,(V.stock[r]||0)+d);if(v)V.stock[r]=v;else delete V.stock[r];openNation('vice')}
function viceUndo(i){const V=vv(),e=V.log[i];if(!e||!e.undo||S.day-e.d>1)return;const u=e.undo;S.coins+=u.coins;S.res[u.res]=Math.max(0,S.res[u.res]-u.qty);V.spent=Math.max(0,V.spent-u.coins);e.undo=null;e.t+=' (undone)';openNation('vice')}
NTABS.push(['vice','Deputy','head']);
const _on3=openNation;openNation=function(tab){if(tab!=='vice')return _on3(tab);const V=vv(),U=UNIT();S.ntab='vice';
  let h='<div class="bn"><span>State affairs</span></div><div class="ntabs">';NTABS.forEach(t=>{h+='<div class="nt'+(t[0]==='vice'?' on':'')+'" onclick="openNation(\''+t[0]+'\')">'+ic(t[2],22)+'<span>'+t[1]+'</span></div>'});h+='</div><div class="sbody">';
  h+=nrow('Your deputy',V.lvl?'Level '+V.lvl+' of 3, '+minName('vice',0):'not hired')+nrow('Weekly budget',V.lvl?fmt(U*2*V.lvl)+' (left '+fmt(Math.max(0,U*2*V.lvl-V.spent))+')':'-')+nrow(V.lvl<3?(V.lvl?'Promote ':'Hire ')+'(cost '+fmt(U*3*(V.lvl+1))+')':'Best deputy',V.lvl<3?nbtn(V.lvl?'Promote':'Hire','viceUp()','gold'):'');
  if(V.lvl){const t=(k,txt)=>nrow(txt,nbtn(V.on[k]?'ON':'OFF','viceTog(\''+k+'\')',V.on[k]?'gold':'green'));
    h+=t('power','Keep some spare power (builds plants)')+t('food','Never let food run out (buys grain)')+t('repair','Repair damage after sabotage')+(V.lvl>=2?t('embassy','Open embassies in friendly neighbours'):nrow('Embassies in friendly neighbours','needs level 2',''));
    ['oil','iron','wood','concrete'].forEach(r=>{const n=V.stock[r]||0;h+=nrow(ic(r,18)+' Keep at least '+(n?fmt(n):'0')+' '+RNAME[r],'<span>'+nbtn('-','viceStock(\''+r+'\',-2000)')+' '+nbtn('+','viceStock(\''+r+'\',2000)')+'</span>')});
    h+='<div class="sub">Deputy log</div>';if(!V.log.length)h+='<p class="pt">Nothing yet.</p>';V.log.slice(0,6).forEach((e,i)=>{h+=nrow('Day '+e.d+': '+e.t,e.undo&&S.day-e.d<=1?nbtn('Undo','viceUndo('+i+')'):'')});
  }else h+='<p class="pt">A deputy follows your standing orders: keep power spare, keep food coming, repair damage, and keep stock of key goods. He spends only from his weekly budget, never declares war or sanctions, and you can undo his purchases within a day.</p>';
  fshow('nation',dlg(h+'</div>',{cls:'natdlg',w:'min(700px,calc(100% - 16px))'}),{group:'quest',tab:1,re:()=>openNation('vice')})};
/* ---- conquest map mode ---- */
function knows(i){return i===MY||(fl(i)&&fl(i).spied!=null)||ex().spy>=2}
function cmColor(i){if(i===MY)return'#3a8bff';const c=CD[i];if(!knows(i))return'#8a8e96';const r=c.army/(armyPower()+1);return r<.5?'#2f9e44':r<.9?'#9acb52':r<1.3?'#e8c93a':r<2?'#f08a2a':'#d03626'}
function cmIcons(l,x,y){const c=CD[l.iso];if(!c||l.iso===MY)return'';const L=(c.dep||[]).filter(r=>ICONS[r]).slice(0,4);if(!L.length)return'';let o='<g pointer-events="none" transform="translate('+(x-L.length*7).toFixed(1)+' '+y.toFixed(1)+')">';L.forEach((r,i)=>{o+='<circle cx="'+(i*14+7)+'" cy="6" r="6.500" fill="#fff8e0" stroke="#4a3a1a" stroke-width="1"/><svg x="'+(i*14+2)+'" y="1" width="10" height="10" viewBox="0 0 32 32">'+ICONS[r]+'</svg>'});return o+'</g>'}
function cmInfo(i){const c=CD[i],kn=knows(i),r=c.army/(armyPower()+1);let st=!kn?'Send spies or raise your spy network to level 2 to see it.':(r<.5?'Much weaker than you':r<.9?'Weaker than you':r<1.3?'About equal':r<2?'Stronger than you':'Far stronger than you');
  const res=(c.dep||[]).map(x=>'<span style="display:inline-flex;align-items:center;gap:4px;margin-right:10px">'+ic(x==='gold'?'coin':x,20)+(RNAME[x]||x)+'</span>').join('')||'No special resources';
  infoModal(c.name,'<p class="pt"><b>Holds:</b><br>'+res+'</p><p class="pt"><b>Army:</b> '+(kn?fmt(c.army):ic('spy',16)+' <b>Unknown</b>')+' ('+st+')<br><b>People:</b> '+fmt(c.pop)+'<br><b>Treasury:</b> '+fmt(c.coins)+'<br><b>Relations:</b> '+Math.round(S.rel[i])+'% ('+relBand(S.rel[i])[1]+')</p>','doc',['Open country','closeModal();openSheet(\''+i+'\',1)'])}
const _oc3=onCountry;onCountry=function(i){if(S.cmode&&!S.pick&&i!==MY){cmInfo(i);return}_oc3(i)};
function toggleCm(){S.cmode=!S.cmode;if(S.cmode){S.rmode=false;$('#rmbtn').classList.remove('on')}$('#cmbtn').classList.toggle('on',!!S.cmode);const lg=$('#rlegend');lg.style.display=S.cmode?'flex':'none';if(S.cmode)lg.innerHTML='<b style="font-size:11px;margin-right:4px">Their army vs yours:</b><i style="background:#2f9e44"></i>much weaker<i style="background:#9acb52"></i>weaker<i style="background:#e8c93a"></i>equal<i style="background:#f08a2a"></i>stronger<i style="background:#d03626"></i>far stronger<i style="background:#8a8e96"></i>unknown';drawMap()}
function toggleRel2(){S.rmode=!S.rmode;if(S.rmode){S.cmode=false;$('#cmbtn').classList.remove('on')}$('#rmbtn').classList.toggle('on',!!S.rmode);const lg=$('#rlegend');lg.style.display=S.rmode?'flex':'none';if(S.rmode)lg.innerHTML='<i style="background:#0b6e27"></i>75+<i style="background:#3fae45"></i>60<i style="background:#d9d36a"></i>42<i style="background:#f09a3a"></i>25<i style="background:#d03626"></i>hostile';drawMap()}
toggleRel=toggleRel2;
function toggleTl(){S.rlayer=!S.rlayer;$('#tlbtn').classList.toggle('on',!!S.rlayer);drawMap()}
(function(){const hr=$('#hudr');const rb=$('#rmbtn');if(rb)rb.setAttribute('onclick','toggleRel()');hr.insertAdjacentHTML('beforeend','<div class="fb" id="cmbtn" onclick="toggleCm()">'+ic('swords',28)+'</div><div class="fb" id="tlbtn" onclick="toggleTl()">'+ic('tradeship',28)+'</div>')})();
