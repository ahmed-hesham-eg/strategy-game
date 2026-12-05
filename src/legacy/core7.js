/* ===== CORE 7: sea lanes, cabinet, intel, laws, voters, supply, bases, aid, history, difficulty ===== */
const NAMES7=['Karim','Omar','Sara','Laila','Hassan','Nadia','Tarek','Mona','Youssef','Dina','Adel','Hala','Samir','Rana','Khaled','Salma'];
const MODES7={calm:{n:'Calm',shock:.6,ai:.65,price:.95,d:'Few shocks, quiet neighbours, cheaper trade.'},normal:{n:'Normal',shock:1,ai:1,price:1,d:'Balanced shocks and prices.'},hard:{n:'Hard',shock:1.5,ai:1.5,price:1.1,d:'More raids and wars, dearer trade.'}};
function mode7(){let m=S.dif;if(!m){try{m=localStorage.getItem('ws_mode')}catch(e){}}return MODES7[m]?m:'calm'}
function setMode(m){S.dif=m;try{localStorage.setItem('ws_mode',m)}catch(e){}openNation('hist')}
const MD=()=>MODES7[mode7()];
/* ---- history ---- */
function hpush(t){if(typeof S==='undefined'||!S||!S.log)return;if(!S.hist)S.hist=[];const k=/war|attack|captur|raid|invad/i.test(t)?'War':/UN |Council|sanction|embargo|boycott|coalition|veto/i.test(t)?'UN':/deal|trade|sell|aid|loan/i.test(t)?'Deals':'Other';S.hist.unshift({d:S.day,t,k});if(S.hist.length>150)S.hist.pop()}
const _n7=note;note=function(t){hpush(t);_n7(t)};
const _w7=wnews;wnews=function(t){hpush(t);_w7(t)};
/* ---- sea lanes ---- */
const SEA7=[['suez','Suez Canal','EGY'],['hormuz','Strait of Hormuz','IRN'],['malacca','Strait of Malacca','IDN'],['bosphorus','Bosphorus','TUR'],['gibraltar','Strait of Gibraltar','ESP'],['panama','Panama Canal','PAN']].filter(x=>CD[x[2]]);
function sea(id){if(!S.sea)S.sea={};if(!S.sea[id])S.sea[id]={st:'open',why:'Open to all ships.',toll:0,ease:0};return S.sea[id]}
function seaMult(){let m=1;SEA7.forEach(x=>{if(x[2]===MY)return;const s=sea(x[0]);if(s.st==='blocked')m*=1.2;else if(s.st==='restricted')m*=1.08});return Math.min(1.5,m)}
function seaTick(){SEA7.forEach(x=>{const [id,n,o]=x,s=sea(id);if(o===MY||S.cap[o])return;if(S.day<s.ease)return;
  const atWar=W().r.some(r=>r.kind==='war'&&(r.a===o||r.b===o)),hot=agr(o)>=40,cold=S.rel[o]<18;let st='open',why='Open to all ships.';
  if(cold&&(S.agr&&agr(MY)>=15||S.rel[o]<12)){st='blocked';why=CD[o].name+' charges you extra because relations are bad ('+Math.round(S.rel[o])+'%).'}
  else if(atWar){st='restricted';why=CD[o].name+' is at war and searches ships. Shipping costs rise.'}
  else if(hot){st='restricted';why=CD[o].name+' is seen as a threat and ships avoid its waters.'}
  if(st!==s.st){wnews(n+': '+(st==='open'?'open again.':why));}s.st=st;s.why=why})}
function seaToll(id,d){const s=sea(id);s.toll=Math.max(0,Math.min(3,s.toll+d));openNation('mil')}
function seaEase(id){const s=sea(id),o=SEA7.find(x=>x[0]===id)[2];const c=UNIT();if(!nspend(c))return;if(S.rel[o]>=35&&Math.random()<.5+(S.rel[o]-35)/100){s.ease=S.day+90;s.st='open';s.why='Open for 90 days after talks.';note(CD[o].name+' agreed to ease passage for 90 days.')}else{window._relWhy=CD[o].name+' refused to ease passage';rel(o,-1);window._relWhy='';note(CD[o].name+' refused. Improve relations first.')}updHUD();openNation('mil')}
/* ---- cabinet ---- */
function cab(){if(!S.cab)S.cab={};return S.cab}
const ROLES7={fin:['Finance minister','coin','Raises income. A bad one can steal.'],war:['War minister','helmet','Cuts raid losses on your convoys.'],for:['Foreign minister','shake','Makes other countries more willing to say yes.'],spy:['Spy chief','eye','Makes intel reports more reliable and finds corrupt ministers.']};
function hire(r){if(cab()[r])return;if(!nspend(UNIT()*2))return;cab()[r]={name:NAMES7[Math.floor(Math.random()*NAMES7.length)],skill:2+Math.floor(Math.random()*4),bad:Math.random()<.18,day:S.day,known:0};note('Hired '+cab()[r].name+' as '+ROLES7[r][0].toLowerCase()+'.');updHUD();openNation('cab')}
function fire(r){const m=cab()[r];if(!m)return;delete cab()[r];note(m.name+' left the cabinet.');openNation('cab')}
function skill7(r){const m=cab()[r];return m?m.skill:0}
function advice7(){const L=[],C=cab(),pd=perDay().coins,fs=foodSurplus();
 L.push(['fin',C.fin?(pd<0?'We spend '+fmt(-pd)+' more than we earn each day. Cut spending or raise taxes.':'Income is +'+fmt(pd)+' a day. Keep about '+fmt(UNIT()*3)+' in reserve.')+(fs<0&&S.res.food>0?' Food lasts about '+Math.max(1,Math.round(S.res.food/-fs))+' days.':''):'Hire a finance minister for money advice.']);
 const near=Object.values(CD).filter(c=>c.iso!==MY&&!S.cap[c.iso]&&S.rel[c.iso]<40&&dist(c.iso)<900).sort((a,b)=>b.army-a.army)[0];
 L.push(['war',C.war?(near?near.name+' is the biggest cold neighbour. Army '+(knows(near.iso)?fmt(near.army):'unknown')+' against your '+fmt(armyPower())+'.':'No cold neighbour with a large army. Borders are calm.'):'Hire a war minister for defence advice.']);
 const fr=Object.values(CD).filter(c=>c.iso!==MY&&!S.cap[c.iso]&&S.rel[c.iso]>=40&&S.rel[c.iso]<70&&!fl(c.iso).embassy&&dist(c.iso)<1200).sort((a,b)=>S.rel[b.iso]-S.rel[a.iso])[0];
 L.push(['for',C.for?(fr?'Raise relations with '+fr.name+' ('+Math.round(S.rel[fr.iso])+'%). An embassy is within reach.':'Every friendly neighbour already has an embassy.'):'Hire a foreign minister for diplomacy advice.']);
 const it=(S.intel||[])[0];L.push(['spy',C.spy?(it?it.t+' (trust '+it.trust+'%)':'No fresh reports.'):'Hire a spy chief for secret reports.']);return L}
/* ---- intel ---- */
function intelGen(){const C=cab();if(!(C.spy||ex().spy>=1))return;const trust=Math.min(95,50+8*skill7('spy')+6*ex().spy),w=W();const pool=[];
 Object.values(w.tens||{}).forEach(t=>pool.push('Tension is rising between '+CD[t.a].name+' and '+CD[t.b].name+'.'));
 w.r.forEach(r=>{if(r.kind==='alliance'&&r.a!==MY&&r.b!==MY)pool.push(CD[r.a].name+' and '+CD[r.b].name+' coordinate their armies.');if(r.kind==='embargo'&&r.b!==MY)pool.push(CD[r.a].name+' pressures '+CD[r.b].name+' with a boycott.');if(r.kind==='war')pool.push(CD[r.a].name+' is short of supplies in its war with '+CD[r.b].name+'.')});
 Object.keys(S.agr||{}).forEach(i=>{if(agr(i)>=15&&!S.cap[i])pool.push(CD[i].name+' is moving troops. The world is watching it.')});
 let fake=false,t;if(Math.random()<(100-trust)/100*.6||!pool.length){const L=Object.values(CD).filter(c=>c.iso!==MY&&!S.cap[c.iso]&&c.army>3e5);const a=L[Math.floor(Math.random()*L.length)],b=L[Math.floor(Math.random()*L.length)];if(a&&b&&a!==b){t=a.name+' may attack '+b.name+' soon.';fake=true}}
 if(!t)t=pool[Math.floor(Math.random()*pool.length)];if(!t)return;if(!S.intel)S.intel=[];if(S.intel.some(x=>x.t===t))return;S.intel.unshift({d:S.day,t,trust,real:!fake,st:'new'});S.intel=S.intel.slice(0,12)}
/* ---- laws and voters ---- */
const LAWS7=[['conscript','Conscription','+Soldiers every day. Workers and faith groups are unhappy.'],['freetrade','Free trade','+Income from trade. Workers in old industries are unhappy.'],['statefarms','State farms','+Food every day. Business is unhappy.'],['welfare','Welfare','+Approval, +workers, +faith. Costs money every day.'],['flattax','Flat tax','+Income. Workers are unhappy, business is happy.']];
function laws(){if(!S.laws)S.laws={act:[],cur:null};return S.laws}
function lawOn(id){return laws().act.includes(id)}
function lawGo(id){const L=laws();if(L.cur||L.act.includes(id))return;if(!nspend(UNIT()*3))return;L.cur={id,left:30};note('Reform started: '+LAWS7.find(x=>x[0]===id)[1]+'. It takes 30 days.');updHUD();openNation('law')}
function lawOff(id){const L=laws();L.act=L.act.filter(x=>x!==id);note('Reform repealed: '+LAWS7.find(x=>x[0]===id)[1]+'.');openNation('law')}
function grp(){if(!S.grp)S.grp={workers:55,army:55,faith:55,business:55,cd:{}};return S.grp}
const GN7={workers:['Workers','head'],army:['Army','helmet'],faith:['Faith groups','islam'],business:['Business','coin']};
function grpTarget(k){const lf=Math.min(1,laborF?laborF():1),tr=Object.keys(S.fl).filter(i=>S.fl[i].trade&&!S.cap[i]).length,L=lawOn;let t=50,w=[];
 if(k==='workers'){t=50+(lf-.9)*100+(foodSurplus()>=0?8:-12)+(L('welfare')?12:0)-(L('conscript')?10:0)-(L('flattax')?8:0)-(L('freetrade')?5:0)+(S.appr-50)*.1}
 if(k==='army'){const r=armyPower()/(CD[MY].army*.5+1);t=40+Math.min(35,r*25)+(L('conscript')?10:0)-(L('welfare')?3:0)}
 if(k==='faith'){t=55-(L('conscript')?10:0)+(L('welfare')?6:0)+(ex().rpol==='open'?4:-4)-((S._lastAtk&&S.day-S._lastAtk<60)?12:0)}
 if(k==='business'){t=40+tr*6+(L('freetrade')?15:0)+(L('flattax')?5:0)-((S.taxr||20)-20)*1.2-((ex().sanc||0)>0?10:0)-(L('statefarms')?6:0)}
 return Math.max(0,Math.min(100,t))}
function grpWhy(k){const lf=Math.min(1,laborF?laborF():1),tr=Object.keys(S.fl).filter(i=>S.fl[i].trade&&!S.cap[i]).length,a=[];
 if(k==='workers'){a.push(lf<.9?'Jobs are short of workers':'Jobs are staffed');a.push(foodSurplus()<0?'Food is short':'Food is enough');if(lawOn('welfare'))a.push('Welfare helps');if(lawOn('conscript'))a.push('Conscription hurts');if(lawOn('flattax'))a.push('Flat tax hurts')}
 if(k==='army')a.push(armyPower()>CD[MY].army*.5?'The army is well kept':'The army feels small',lawOn('conscript')?'Conscription pleases them':'');
 if(k==='faith')a.push((S._lastAtk&&S.day-S._lastAtk<60)?'Recent attacks upset them':'Peaceful times',ex().rpol==='open'?'Open borders please them':'Closed borders upset them');
 if(k==='business')a.push(tr+' trade partners',(S.taxr||20)>24?'High taxes hurt':'Taxes are fair',(ex().sanc||0)>0?'Sanctions hurt':'');
 return a.filter(Boolean).join('. ')+'.'}
function grpMeet(k){const g=grp();if(g.cd[k]&&S.day-g.cd[k]<15){toast('You met them recently. Wait '+(15-(S.day-g.cd[k]))+' days.');return}if(!nspend(Math.round(UNIT()*.5)))return;g.cd[k]=S.day;g[k]=Math.min(100,g[k]+8);note('You met the '+GN7[k][0].toLowerCase()+'. They are calmer.');updHUD();openNation('law')}
/* ---- bases and supply ---- */
function bases(){if(!S.bases)S.bases={};return S.bases}
function nBase(){return Object.keys(bases()).length}
function baseOk(i){const f=fl(i);return !S.cap[i]&&i!==MY&&f.embassy&&S.rel[i]>=70&&!bases()[i]}
function baseBuild(i){if(nBase()>=3){toast('You can hold 3 bases');return}if(!baseOk(i)){toast('Needs an embassy and relations of 70% or more');return}const cost={coins:UNIT()*8,concrete:2000,iron:500};if(!canPay(cost)){toast('Needs '+fmt(cost.coins)+' coins, 2,000 concrete, 500 iron');return}pay(cost);bases()[i]={ready:S.day+30};note('A base is being built in '+CD[i].name+'. Ready in 30 days.');updHUD();openNation('mil')}
function baseClose(i){delete bases()[i];note('You closed your base in '+CD[i].name+'.');openNation('mil')}
function baseNear(iso){let best=null;Object.keys(bases()).forEach(b=>{if(bases()[b].ready<=S.day&&CD[b]){const d=Math.hypot(CD[b].m.cx-CD[iso].m.cx,CD[b].m.cy-CD[iso].m.cy);if(d<1200&&(!best||d<best.d))best={b,d}}});return best}
const _atGo7=atGo;atGo=function(){const iso=AT&&AT.iso,cs=atCost(),n=S.q.length;_atGo7();if(S.q.length>n&&iso){const it=S.q[S.q.length-1];it.sup=Math.max(1,Math.round(cs.oil*.12));S._lastAtk=S.day;const b=baseNear(iso);if(b){it.left=Math.max(1,Math.ceil(it.left*.75));it.sup=Math.round(it.sup/2);it.base=b.b;note('Your base in '+CD[b.b].name+' shortens the march and cuts fuel use.')}}};
/* ---- aid and loans ---- */
function good(i){if(!S.good)S.good={};return S.good[i]||0}
function aidGive(i,kind){const c=Math.round(UNIT()*(kind==='food'?1.5:3));if(!nspend(c))return;if(kind==='food'&&S.res.food<3000){S.coins+=c;toast('You need 3,000 food');return}if(kind==='food')S.res.food-=3000;const C=CD[i];
 if(S.rel[i]<35){window._relWhy='Your aid to '+C.name+' was seen as interference';rel(i,3);window._relWhy='';note(C.name+' took the aid but sees it as interference.')}else{window._relWhy='Your aid to '+C.name;rel(i,8);window._relWhy='';if(!S.good)S.good={};S.good[i]=good(i)+1;note(C.name+' thanks you for the '+(kind==='food'?'food':'gift of coins')+'.')}updHUD();openNation('aid')}
function aidLoan(i){const a=Math.round(UNIT()*5);if(!nspend(a))return;if(!S.loans)S.loans=[];S.loans.push({iso:i,amt:a,due:S.day+120});window._relWhy='You lent money to '+CD[i].name;rel(i,4);window._relWhy='';note('You lent '+fmt(a)+' to '+CD[i].name+'. Due in 120 days.');updHUD();openNation('aid')}
function aidPick(k){pickCountry(k==='loan'?'Lend to which country?':k==='food'?'Send food to which country?':'Send coins to which country?',i=>{closeModal();if(k==='loan')aidLoan(i);else aidGive(i,k)},c=>!S.cap[c.iso])}
function loanTick(){(S.loans||[]).forEach(l=>{if(l.done||S.day<l.due)return;l.done=1;const e=ecoState(l.iso),ok=e.g>-2&&S.rel[l.iso]>=35;if(ok){const v=Math.round(l.amt*1.1);S.coins+=v;if(!S.good)S.good={};S.good[l.iso]=good(l.iso)+2;window._relWhy=CD[l.iso].name+' repaid its loan';rel(l.iso,5);window._relWhy='';note(CD[l.iso].name+' repaid '+fmt(v)+'. Trust grows.')}else{const v=Math.round(l.amt*.4);S.coins+=v;window._relWhy=CD[l.iso].name+' could not repay its loan';rel(l.iso,-10);window._relWhy='';note(CD[l.iso].name+' could not repay. You got back '+fmt(v)+'.')}});S.loans=(S.loans||[]).filter(l=>!l.done||S.day-l.due<60)}
/* ---- hooks into existing systems ---- */
const _vo7=voteOf;voteOf=function(m,t,p){let v=_vo7(m,t,p);if(t===MY&&m!==MY){const g=good(m);if(g>=4&&(v==='abstain'||v==='yes'))v='no';else if(g>=2&&v==='yes')v='abstain'}return v};
const _ec7=ecoCalc;ecoCalc=function(i){const r=_ec7(i);let n=0;SEA7.forEach(x=>{const s=sea(x[0]);if(s.st!=='open')n++});if(n){r.g=Math.max(-6,r.g-.4*n);r.why.push(['Shipping lane trouble',-.4*n])}return r};
const _tp7=trPrice;trPrice=function(){return Math.round(_tp7()*seaMult()*MD().price*100)/100};
const _rp7=raidProb;raidProb=function(iso){let p=_rp7(iso);p*=1-.05*skill7('war');if(bases()[iso]&&bases()[iso].ready<=S.day)p*=.85;return Math.max(0,Math.min(.95,p*MD().shock))};
const _ac7=acceptChance;acceptChance=function(k,iso){return Math.min(.95,_ac7(k,iso)+.03*skill7('for'))};
const _wt7=worldTick;worldTick=function(){const m=MD();if(m.ai<1&&Math.random()>m.ai)return;_wt7();if(m.ai>1&&Math.random()<m.ai-1)_wt7()};
/* ---- daily ---- */
const _ie7=innerEvents;innerEvents=function(){_ie7();const d=S.day;if(S.over||!d)return;
 const pd=perDay().coins,C=cab();
 if(C.fin&&pd>0){S.coins+=pd*(.006*C.fin.skill-(C.fin.bad?.012:0))}
 if(C.fin&&C.fin.bad&&!C.fin.known&&d-C.fin.day>40&&(C.spy&&C.spy.skill>=3||ex().spy>=2)){C.fin.known=1;note('Spy report: '+C.fin.name+' is skimming money from the treasury.')}
 SEA7.forEach(x=>{if(x[2]===MY){const s=sea(x[0]);if(s.toll>0)S.coins+=UNIT()*.015*s.toll;if(s.toll>=3&&d%30===0){const t=Object.keys(S.fl).filter(i=>S.fl[i].trade&&!S.cap[i]).slice(0,2);t.forEach(i=>{window._relWhy='Traders complain about your high canal tolls';rel(i,-2);window._relWhy=''});if(t.length)note('Traders complain about your high canal tolls.')}}});
 S.q.forEach(it=>{if(it.t==='attack'&&it.sup){if(S.res.oil>=it.sup)S.res.oil-=it.sup;else{it.left+=.6;if(!it.warned){it.warned=1;note('Fuel shortage slows your army on its way to '+CD[it.iso].name+'.')}}}});
 Object.keys(bases()).forEach(b=>{S.coins-=UNIT()*.02;if(d%30===0&&bases()[b].ready<=d){const riv=Object.values(CD).filter(c=>c.iso!==MY&&c.iso!==b&&!S.cap[c.iso]&&relBase(b,c.iso)<30).slice(0,2);riv.forEach(c=>rel(c.iso,-1));if(riv.length&&!bases()[b].told){bases()[b].told=1;note('Your base in '+CD[b].name+' annoys '+riv.map(c=>c.name).join(' and ')+'.')}
  if(S.rel[b]<45){delete bases()[b];note(CD[b].name+' asked you to close the base. Relations fell.')}}});
 if(d%5===0){const g=grp();Object.keys(GN7).forEach(k=>{g[k]+=(grpTarget(k)-g[k])*.15;g[k]=Math.max(0,Math.min(100,g[k]))});const av=(g.workers+g.army+g.faith+g.business)/4;S.appr=Math.max(0,Math.min(100,S.appr+(av-55)*.015));
  Object.keys(GN7).forEach(k=>{if(g[k]<28&&d-(g.cd['w'+k]||-999)>60){g.cd['w'+k]=d;note(GN7[k][0]+' are angry. Expect trouble.');S.appr=Math.max(0,S.appr-1.5)}})}
 const L=laws();if(L.cur){L.cur.left--;if(L.cur.left<=0){L.act.push(L.cur.id);note('Reform in force: '+LAWS7.find(x=>x[0]===L.cur.id)[1]+'.');L.cur=null}}
 if(lawOn('conscript'))S.units.inf+=Math.max(1,Math.round(CD[MY].pop*4e-6));
 if(lawOn('freetrade')&&pd>0)S.coins+=pd*.012;if(lawOn('flattax')&&pd>0)S.coins+=pd*.01;
 if(lawOn('statefarms'))S.res.food+=1500;
 if(lawOn('welfare')){S.coins-=UNIT()*.04;S.appr=Math.min(100,S.appr+.02)}
 if(d%7===0)intelGen();S.intel&&S.intel.forEach(x=>{if(x.st==='new'&&d-x.d>=25)x.st=x.real?'confirmed':'wrong'});
 if(d%30===0)seaTick();loanTick()};
/* ---- tabs ---- */
Object.assign(ICONS,{
suit:'<circle cx="16" cy="9" r="5" fill="#e8b88a" stroke="#5a3a1a" stroke-width="1.800"/><path d="M5 29q0-12 11-12t11 12z" fill="#2f3a4a" stroke="#141a22" stroke-width="2"/><path d="M13 17l3 5 3-5" fill="#fff" stroke="#141a22" stroke-width="1.400"/><path d="M16 21l-1.500 6h3z" fill="#c0392b"/>',
scales:'<path d="M16 4v22M9 27h14" stroke="#5a4a22" stroke-width="2.400" stroke-linecap="round"/><path d="M5 9h22" stroke="#5a4a22" stroke-width="2.400" stroke-linecap="round"/><path d="M5 9l-3 9h8zM27 9l-3 9h8z" fill="none" stroke="#5a4a22" stroke-width="1.600"/><path d="M2 18q4 5 8 0zM22 18q4 5 8 0z" fill="#f3c23a" stroke="#5a4a22" stroke-width="1.600"/><circle cx="16" cy="4" r="2" fill="#f3c23a" stroke="#5a4a22" stroke-width="1.200"/>',
anchor:'<circle cx="16" cy="7" r="3.200" fill="none" stroke="#2a3f55" stroke-width="2.200"/><path d="M16 10v18M9 14h14" stroke="#2a3f55" stroke-width="2.400" stroke-linecap="round"/><path d="M5 20q2 8 11 8t11-8" fill="none" stroke="#2a3f55" stroke-width="2.400" stroke-linecap="round"/><path d="M3 21l2-3 3 3M24 21l3-3 2 3" fill="none" stroke="#2a3f55" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
aidbox:'<path d="M4 12h24v16H4z" fill="#d9a066" stroke="#6a4a22" stroke-width="2"/><path d="M4 12l3-6h18l3 6" fill="#e8b878" stroke="#6a4a22" stroke-width="2"/><path d="M16 26c-5-3-7-5-7-8a3.500 3.500 0 017-1 3.500 3.500 0 017 1c0 3-2 5-7 8z" fill="#e0243a" stroke="#6a0a18" stroke-width="1.400"/>'});
NTABS.push(['cab','Cabinet','suit'],['law','Laws','scales'],['mil','Sea','anchor'],['aid','Aid','aidbox'],['hist','Book','book']);
const _on7=openNation;openNation=function(tab){if(!['cab','law','mil','aid','hist'].includes(tab))return _on7(tab);S.ntab=tab;const U=UNIT();
 let h='<div class="bn"><span>State affairs</span></div><div class="ntabs">';NTABS.forEach(t=>{h+='<div class="nt'+(t[0]===tab?' on':'')+'" onclick="openNation(\''+t[0]+'\')">'+ic(t[2],22)+'<span>'+t[1]+'</span></div>'});h+='</div><div class="sbody">';
 if(tab==='cab'){const C=cab();h+='<div class="sub">Cabinet</div>';Object.keys(ROLES7).forEach(r=>{const m=C[r];h+=nrow(ic(ROLES7[r][1],18)+' '+ROLES7[r][0],m?m.name+', skill '+m.skill+' of 5 '+nbtn('Dismiss','fire(\''+r+'\')'):nbtn('Hire ('+fmt(U*2)+')','hire(\''+r+'\')','gold'))+'<p class="pt" style="margin:0 0 4px">'+ROLES7[r][2]+'</p>'});
  h+='<div class="sub">Advice</div>';advice7().forEach(a=>{h+='<p class="pt"><b>'+ROLES7[a[0]][0]+':</b> '+a[1]+'</p>'});
  h+='<div class="sub">Secret reports</div>';const I=S.intel||[];if(!I.length)h+='<p class="pt">'+(C.spy||ex().spy>=1?'No reports yet. They come once a week.':'Hire a spy chief or place agents to get reports.')+'</p>';I.slice(0,6).forEach(x=>{h+=nrow('Day '+x.d+': '+x.t,'trust '+x.trust+'%'+(x.st==='confirmed'?' <b style="color:#2e7d32">true</b>':x.st==='wrong'?' <b style="color:#c0392b">wrong</b>':' <i>checking</i>'))})}
 if(tab==='law'){const L=laws();h+='<div class="sub">Reforms (one at a time, 30 days)</div>';if(L.cur)h+=nrow('In progress: '+LAWS7.find(x=>x[0]===L.cur.id)[1],L.cur.left+' days left');
  LAWS7.forEach(l=>{const on=L.act.includes(l[0]);h+=nrow(l[1],on?nbtn('Repeal','lawOff(\''+l[0]+'\')'):(L.cur?'':nbtn('Start ('+fmt(U*3)+')','lawGo(\''+l[0]+'\')','gold')))+'<p class="pt" style="margin:0 0 4px">'+l[2]+(on?' <b>In force.</b>':'')+'</p>'});
  const g=grp();h+='<div class="sub">What groups think</div>';Object.keys(GN7).forEach(k=>{const v=Math.round(g[k]);h+=nrow(ic(GN7[k][1],18)+' '+GN7[k][0],'<span style="color:'+(v<35?'#c0392b':v<60?'#c98a12':'#2e7d32')+'">'+v+'%</span> '+nbtn('Meet ('+fmt(Math.round(U*.5))+')','grpMeet(\''+k+'\')','teal'))+'<p class="pt" style="margin:0 0 4px">'+grpWhy(k)+'</p>'})}
 if(tab==='mil'){h+='<div class="sub">Sea lanes</div>';SEA7.forEach(x=>{const [id,n,o]=x,s=sea(id),mine=o===MY;h+=nrow(n+' ('+CD[o].name+')',mine?'Yours. Toll '+['none','low','medium','high'][s.toll]+' '+nbtn('-','seaToll(\''+id+'\',-1)')+' '+nbtn('+','seaToll(\''+id+'\',1)'):(s.st==='open'?'<span style="color:#2e7d32">Open</span>':'<span style="color:#c0392b">'+(s.st==='blocked'?'Costly for you':'Restricted')+'</span> '+nbtn('Ask ('+fmt(U)+')','seaEase(\''+id+'\')','teal')))+'<p class="pt" style="margin:0 0 4px">'+(mine?'You earn coins from every ship. High tolls annoy traders.':s.why)+'</p>'});
  h+=nrow('Shipping cost for you','x'+seaMult().toFixed(2));
  h+='<div class="sub">Army supply</div><p class="pt">Marching armies burn fuel every day. If your oil runs out, they slow down. A base near the target shortens the march by a quarter and halves the fuel.</p>';
  const m=S.q.filter(it=>it.t==='attack');if(m.length)m.forEach(it=>{h+=nrow('Army to '+CD[it.iso].name,Math.ceil(it.left)+' days, fuel '+fmt(it.sup||0)+' a day'+(it.base?' (base)':''))});else h+=nrow('Armies on the march','none');
  h+='<div class="sub">Bases abroad ('+nBase()+' of 3)</div>';Object.keys(bases()).forEach(b=>{const r=bases()[b];h+=nrow('Base in '+CD[b].name,(r.ready>S.day?'ready in '+(r.ready-S.day)+' days':'active')+' '+nbtn('Close','baseClose(\''+b+'\')'))});
  const cand=Object.values(CD).filter(c=>baseOk(c.iso)).slice(0,5);if(cand.length)cand.forEach(c=>{h+=nrow('Build in '+c.name+' (rel '+Math.round(S.rel[c.iso])+'%)',nbtn('Build ('+fmt(U*8)+')','baseBuild(\''+c.iso+'\')','gold'))});else h+='<p class="pt">Bases need an embassy and relations of 70% or more. Rivals of the host will dislike it.</p>'}
 if(tab==='aid'){h+='<div class="sub">Give help</div>'+nrow('Send 3,000 food ('+fmt(Math.round(U*1.5))+' coins)',nbtn('Choose','aidPick(\'food\')','teal'))+nrow('Send coins ('+fmt(U*3)+')',nbtn('Choose','aidPick(\'coins\')','teal'))+nrow('Lend '+fmt(U*5)+' for 120 days at 10%',nbtn('Choose','aidPick(\'loan\')','gold'))+'<p class="pt">Friends remember help and may stand by you in UN votes. Rivals take the gift and call it interference.</p>';
  const gl=Object.keys(S.good||{}).filter(i=>good(i)>0);h+='<div class="sub">Who owes you goodwill</div>';if(!gl.length)h+='<p class="pt">Nobody yet.</p>';gl.forEach(i=>{h+=nrow(CD[i].name,'goodwill '+good(i))});
  const ln=(S.loans||[]).filter(l=>!l.done);h+='<div class="sub">Open loans</div>';if(!ln.length)h+='<p class="pt">None.</p>';ln.forEach(l=>{h+=nrow(CD[l.iso].name+': '+fmt(l.amt),'due day '+l.due)})}
 if(tab==='hist'){const f=S.hf||'All';h+='<div class="sub">History book</div><div style="display:flex;gap:6px;flex-wrap:wrap;margin:4px 0">'+['All','War','UN','Deals','Other'].map(k=>nbtn(k,'S.hf=\''+k+'\';openNation(\'hist\')',k===f?'gold':'green')).join('')+'</div>';const H=(S.hist||[]).filter(x=>f==='All'||x.k===f).slice(0,25);if(!H.length)h+='<p class="pt">Nothing yet.</p>';H.forEach(x=>{h+='<div class="row"><span style="max-width:84%">Day '+x.d+': '+x.t+'</span><span class="rv" style="font-size:11px;opacity:.7">'+x.k+'</span></div>'});
  h+='<div class="sub">Difficulty</div>';Object.keys(MODES7).forEach(k=>{h+=nrow(MODES7[k].n+(mode7()===k?' (now)':''),nbtn(mode7()===k?'Chosen':'Choose','setMode(\''+k+'\')',mode7()===k?'gold':'green'))+'<p class="pt" style="margin:0 0 4px">'+MODES7[k].d+'</p>'})}
 fshow('nation',dlg(h+'</div>',{cls:'natdlg',w:'min(700px,calc(100% - 16px))'}),{group:'quest',tab:1,re:()=>openNation(tab)});const on=document.querySelector('.ntabs .nt.on');if(on&&on.scrollIntoView)on.scrollIntoView({inline:'center',block:'nearest'})};
