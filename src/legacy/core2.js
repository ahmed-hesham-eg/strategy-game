/* ================= CORE 2: stable labels, country choice, coupled economy, missions ================= */
const LKT=[.13,.26,.46,.8,1.4,2.4];let _LY=null;
function labelLayout(){if(_LY)return _LY;const placed=[],labels=[],byIso={};const cs=MAP.slice().sort((p,q)=>q.a-p.a);
  const rectOf=(l,kref)=>{const fp=Math.min(17,Math.max(11,11*kref/l.kt));const w=(l.n.length*fp*.84+6)/kref,h=(fp+3)/kref;return[l.x-w/2,l.y-h/2,w,h]};
  const offs=[[0,0],[0,-1],[0,1],[-1,0],[1,0],[-1,-1],[1,-1],[-1,1],[1,1]];
  LKT.forEach(kt=>{cs.forEach(m=>{const c=m.c;if(!c||byIso[m.id])return;const wpx=c.n.length*11*.84+6,hpx=14;if(m.w*kt<wpx*.5||m.h*kt<hpx*.8)return;const w=wpx/kt,h=hpx/kt;
    for(const d of offs){const x=m.cx+d[0]*w*.55,y=m.cy+d[1]*h*1.05;if(Math.hypot(x-m.cx,y-m.cy)>Math.max(h*1.6,m.w*.4))continue;const r=[x-w/2,y-h/2,w,h];
      if(placed.some(p=>{const q=rectOf(p,kt);return r[0]<q[0]+q[2]&&r[0]+r[2]>q[0]&&r[1]<q[1]+q[3]&&r[1]+r[3]>q[1]}))continue;
      const l={iso:m.id,n:c.n,x,y,kt};labels.push(l);placed.push(l);byIso[m.id]=l;break}})});
  _LY={labels,byIso,flags:cs.slice(0,16).map(m=>m.id)};return _LY}
/* ---------- extra icons ---------- */
Object.assign(ICONS,{
 parl:'<path d="M2 12L16 3l14 9z" fill="#efe3c4" stroke="#5a4a2a" stroke-width="2" stroke-linejoin="round"/><rect x="5" y="14" width="4" height="11" fill="#e2d4ae" stroke="#5a4a2a" stroke-width="1.6"/><rect x="14" y="14" width="4" height="11" fill="#e2d4ae" stroke="#5a4a2a" stroke-width="1.6"/><rect x="23" y="14" width="4" height="11" fill="#e2d4ae" stroke="#5a4a2a" stroke-width="1.6"/><rect x="2" y="25" width="28" height="4" fill="#c8b684" stroke="#5a4a2a" stroke-width="1.6"/>',
 globe:'<circle cx="16" cy="16" r="13" fill="#3b86c8" stroke="#1d3f66" stroke-width="2"/><path d="M8 9c4-2 7 0 6 3s-5 3-4 6-3 3-4 0 0-7 2-9zM19 8c4 0 7 3 6 6s-3 2-4 5-4-1-3-4 0-7 1-7z" fill="#5cb85c" stroke="#2c6a2c" stroke-width="1"/><path d="M16 21c-3-3-5-5-5-7a3 3 0 015-1 3 3 0 015 1c0 2-2 4-5 7z" fill="#e8483a" stroke="#fff" stroke-width="1.4" transform="translate(0 2) scale(.9) translate(1.6 0)"/>'});
/* ---------- story ---------- */
const STORY={
 USA:['Superpower','The strongest army on Earth, but industry and power lag. Rebuild lumber, power plants and factories, hold NATO together, and watch Russia, China and Iran.'],
 CHN:['Rising giant','A huge economy and a growing navy. Tensions with Taiwan, India, Japan and the Philippines. Russia and Pakistan stand with you.'],
 RUS:['Sanctioned power','Big army and big oil, under sanctions and at war with Ukraine. China and Iran trade with you. NATO is your rival.'],
 EGY:['Regional power','The Arab world\'s largest army. The Nile dispute with Ethiopia, the Libya border and Gaza keep you busy. The Gulf, Greece and France are partners, and the US is a key ally.'],
 PAN:['Canal state','A small country that runs the world\'s key canal. Few factories and little power. The US and Latin America trade with you.'],
 ISR:['Fortress state','Small, rich and well armed. Iran, Syria and Lebanon are hostile. The US is your ally and the Gulf is warming up.'],
 IND:['Giant democracy','Second-largest population, border tension with China and Pakistan, and good ties with Russia and the West.'],
 JPN:['Island economy','High tech, little oil. North Korea, China and Russia worry you. The US is your protector.'],
 DEU:['European core','Strong industry, weak army. NATO and the EU anchor you, and Russia is a threat on the east.'],
 BRA:['Latin giant','Food, wood and iron in abundance. Few rivals, a modest army and a young industry.'],
 GBR:['Island power','Nuclear navy and strong allies. Hostile to Russia, close to the US, France and Ukraine.'],
 PRK:['Hermit state','Poor, isolated and armed with nuclear warheads. Only China and Russia talk to you. South Korea, Japan and the US are hostile.'],
 UKR:['Country at war','Fighting Russia. Allies send aid, but your factories and power grid are under pressure.'],
 SAU:['Oil kingdom','Huge oil reserves and Gulf allies. Iran is the rival, and the US and Egypt are partners.'],
 TUR:['Bridge power','NATO member with big army and independent politics. Greece, Cyprus and Armenia are tense, Azerbaijan and Qatar close.'],
 IRN:['Sanctioned republic','Isolated by sanctions, backed by Russia and China. Israel, the US and the Gulf are hostile.'],
 PAK:['Nuclear neighbour','Nuclear arsenal, close to China and Saudi Arabia, in a long rivalry with India.'],
 KOR:['Tech tiger','Strong industry and a US alliance. North Korea next door is the constant threat.'],
 FRA:['Nuclear republic','Nuclear power, strong EU and NATO ties. Tension in the Sahel and with Algeria.']};
function profile(iso){const c=CD[iso],t=relTable(iso);let title,text;
  const cls=c.pop>2e8?'Superpower':c.pop>6e7?'Major power':c.pop>1.5e7?'Regional power':c.pop>3e6?'Small state':'Micro state';
  if(STORY[iso]){title=STORY[iso][0];text=STORY[iso][1]}
  else{title=cls;const dep=(c.dep||[]).filter(x=>x!=='gold');const arm=c.army/c.pop>.012?'a large army for its size':c.army/c.pop<.003?'a small army':'a modest army';
    text='Population '+fmt(c.pop)+', '+arm+(dep.length?', resources: '+dep.slice(0,3).map(d=>RNAME[d]||d).join(', '):'')+'. Little industry to start. Build power, lumber and factories first.'}
  return{title,text,t}}
function relNames(L){return L.map(x=>x.name).join(', ')||'none'}
/* ---------- start flow: name, pick a country ---------- */
function startStep2(){const s=$('#start');s.classList.add('s2');setTimeout(()=>{const i=$('#nm');if(i)i.focus()},50)}
function startGame(){const de=document.documentElement;
  try{const rq=de.requestFullscreen||de.webkitRequestFullscreen||de.mozRequestFullScreen||de.msRequestFullscreen;
    if(rq){const p=rq.call(de,{navigationUI:'hide'});if(p&&p.then)p.then(lockLand,lockLand);else lockLand()}else lockLand()}catch(e){try{lockLand()}catch(_){}}
  lockLand();startStep2()}
function nameDone(){const v=($('#nm').value||'').trim().slice(0,20)||'Commander';S.name=v;try{localStorage.setItem('ws_name',v)}catch(e){}
  const s=$('#start');$('#app').classList.remove('picking');s.classList.add('gone');setTimeout(()=>{s.style.display='none'},400);enterPick()}
function enterPick(){clearInterval(window._tm);const nm=S.name;S=newState();S.name=nm;S.pick=true;S.sel=null;MY='USA';closeMain();_LY=null;
  $('#app').classList.add('picking');const pb=$('#pickbar');pb.style.display='flex';pb.innerHTML='<div class="pkhint">Tap any country on the map to choose it. Drag to move and pinch to zoom.</div>';
  V.k=.2;V.x=MW/2-mproj(10,20)[0]*V.k;V.y=MH/2-mproj(10,20)[1]*V.k;clampV();measure();drawMap()}
function selectStart(i){const c=CD[i];if(!c)return;S.sel=i;const p=profile(i),t=p.t;const pb=$('#pickbar');
  pb.innerHTML='<div class="pkflag">'+flag(i,54,36)+'</div><div class="pkmid"><div class="pkname">'+c.name+' <span>'+p.title+'</span></div><div class="pkstat">'+ic('head',14)+fmt(c.pop)+'<span style="width:12px;display:inline-block"></span>'+ic('arm',14)+fmt(c.army)+'<span style="width:12px;display:inline-block"></span>'+ic('coin',14)+fmt(c.coins)+'</div><div class="pktxt">'+p.text+'</div><div class="pkrel"><b>Allies:</b> '+relNames(t.allies.slice(0,4))+'. <b>Rivals:</b> '+relNames(t.rivals.slice(0,3))+'. <b>Tense:</b> '+relNames(t.tense.slice(0,3))+'</div></div><div class="btn gold pkgo" onclick="beginGame(\''+i+'\')">Play as<br>'+c.name+'</div>';
  drawMap()}
function seedAlliances(){const c=CD[MY],L=Object.values(CD).filter(x=>x.iso!==MY).map(x=>({iso:x.iso,v:S.rel[x.iso],pop:x.pop,d:Math.hypot(x.m.cx-c.m.cx,x.m.cy-c.m.cy)}));
  L.filter(x=>x.v>=78).sort((a,b)=>b.v-a.v).slice(0,4).forEach(x=>{fl(x.iso).alliance=true;fl(x.iso).embassy=true});
  L.filter(x=>x.v>=62&&x.pop>5e6).sort((a,b)=>b.v-a.v).slice(0,6).forEach(x=>{fl(x.iso).embassy=true});
  L.filter(x=>x.v>=66&&x.pop>5e6).sort((a,b)=>a.d-b.d).slice(0,3).forEach(x=>{fl(x.iso).trade=true});
  L.filter(x=>x.v<=8&&x.pop>5e6).slice(0,2).forEach(x=>{});}
function applyProfile(){const c=CD[MY];const s=Math.max(.004,Math.pow(c.pop/332.6e6,.85));S.s=s;
  S.pop=c.pop;S.pop0=c.pop;S.popDelta=Math.round(c.pop*3.9e-6);
  const dep=c.dep||[];const bo={derrick:'oil',iron:'iron',sawmill:'wood',concrete:'concrete',gold:'gold',rubber:'rubber',rare:'rare',uranium:'uranium'};
  BLD.forEach(b=>{let n=b.start*s;if(b.id==='alt')n*=.5;if(bo[b.id]&&dep.includes(bo[b.id]))n*=3;let v=Math.round(n);if(['sawmill','concrete','farm','thermal'].includes(b.id))v=Math.max(v,2);if(b.id==='farm')v=Math.max(v,Math.round(c.pop/9e6));S.bcnt[b.id]=v;S.bq[b.id]=0});
  const fl2={concrete:9000,wood:4000,iron:3500,oil:800,rare:30,rubber:30,uranium:2,water:600,salt:100,food:300000,armor:0,barrel:0,engine:0};
  Object.keys(S.res).forEach(r=>{const o=S.res[r];S.res[r]=Math.round(Math.max(fl2[r]||0,o*s))});
  S.coins=Math.round(50000+40000*Math.min(1,s*1.5));S.gems=150;S.xp=0;S.taxes=Math.round(60+330*s);S.mu=Math.max(8,Math.round(S.taxes*.05));
  const armyRel=Math.min(3,(c.army/c.pop)/(6.5/332.6));
  UNITS.forEach(u=>{S.units[u.id]=u.id==='inf'?Math.round(c.army*.21):Math.round(u.start*Math.pow(s,.9)*Math.pow(armyRel,.8))});
  S.trained={tank:0};S.dep=c.cap;
  {const need=S.pop/1e6*100*1.04;let prod=0;BLD.filter(b=>b.out&&b.out.food).forEach(b=>prod+=S.bcnt[b.id]*b.out.food*1.04);if(prod<need)S.bcnt.farm+=Math.ceil((need-prod)/832);else{const ex=Math.floor((prod-need)/832);S.bcnt.farm=Math.max(2,S.bcnt.farm-ex)}}S.opp=Math.round(104-62*.95);
  // power and labor: calibrated so the grid has a thin margin, workers a 22% one
  let use=0;BLD.filter(b=>b.cat!=='p').forEach(b=>use+=S.bcnt[b.id]*b.use);let gen=0;BLD.filter(b=>b.cat==='p').forEach(b=>gen+=S.bcnt[b.id]*b.elec);
  while(gen<use*1.1+4){S.bcnt.thermal++;gen+=5}
    S.baseLoad=0;const spare=Math.max(3,Math.round(gen*.03));S.baseLoad=gen-use-spare;
  S.labor0=use*1.22;S.appr=62;S.taxr=20;S.min={eco:1,def:1,for:1,hea:1,sec:1};S.warw=0;S.bo=null;S.st=null;S.cd={};
  S.fl={};seedAlliances();
  base0.r=0;base0.i=0;Object.values(CD).forEach(x=>{if(x.iso===MY)return;if(x.rel===c.rel)base0.r++;if(x.ide===c.ide)base0.i++});S.relig=31;S.ideo=127;
  S.world=null;PARTRES&&Object.keys(PARTRES).forEach(k=>delete PARTRES[k])}
function beginGame(iso){const nm=S.name;MY=iso;S=newState();S.name=nm;S.sel=null;S.pick=false;applyProfile();
  const pb=$('#pickbar');pb.style.display='none';$('#app').classList.remove('picking');closeMain();_LY=null;
  $('#flagw').innerHTML=flag(MY,40,40,'width:100%;height:100%');const sv=$('#flagw svg');if(sv)sv.setAttribute('preserveAspectRatio','xMidYMid slice');
  S.missions=buildMissions();S.mi=0;startMission();S.speed=0;
  centerOn(MY,.55);updHUD();measure();drawMap();
  const p=profile(MY),t=p.t,m=S.missions[0];
  infoModal('Welcome, '+S.name,'<p class="pt"><b>'+CD[MY].name+'</b> ('+p.title+'). '+p.text+'</p><p class="pt"><b>Allies:</b> '+relNames(t.allies)+'.<br><b>Rivals:</b> '+relNames(t.rivals)+'.<br><b>Tensions:</b> '+relNames(t.tense)+'.</p><p class="pt">First mission: <b>'+m.t+'</b></p>','man',['Start playing','setSpeed(1)'])}
function newGame(){enterPick()}
/* ---------- coupled economy ---------- */
const _ns=newState;function govInit(s){s.min={eco:1,def:1,for:1,hea:1,sec:1};s.appr=62;s.taxr=20;s.opp=45;s.cd={};s.warw=0;s.mu=Math.max(8,Math.round((s.taxes||11)*.05));s.pop0=s.pop;return s}
newState=function(){return govInit(_ns())};govInit(S);

function elecGen(){let g=0;BLD.filter(b=>b.cat==='p').forEach(b=>g+=S.bcnt[b.id]*b.elec);return g*((S.bo&&S.bo.left>0)?1-S.bo.loss:1)}
function elecUse(){let u=S.baseLoad*(S.pop/(S.pop0||S.pop));BLD.filter(b=>b.cat!=='p').forEach(b=>u+=S.bcnt[b.id]*b.use);return u}
function surplus(){return Math.round((elecGen()-elecUse())*100)/100}
function powerF(){const u=elecUse();return u<=0?1:Math.min(1,elecGen()/u)}
function laborNeed(){let n=0;BLD.filter(b=>b.cat!=='p').forEach(b=>n+=S.bcnt[b.id]*b.use);return n}
function laborHave(){if(!S.labor0)S.labor0=laborNeed()*1.22;return S.labor0*(S.pop/(S.pop0||S.pop))*((S.st&&S.st.left>0)?.7:1)}
function laborF(){const n=laborNeed();return n<=0?1:Math.min(1,laborHave()/n)}
function apprF(){const a=S.appr===undefined?60:S.appr;return a>=55?1:a>=25?.65+.35*(a-25)/30:.35+.3*a/25}
function prodF(){return powerF()*laborF()*apprF()}
function perDay(){const m=1+rbonus('eco')+.04*(S.min?S.min.eco:0),e=prodF(),o={coins:S.taxes*(S.taxr||20)/20*(S.appr>70?1.05:1)};
  BLD.filter(b=>b.out).forEach(b=>{for(const r in b.out)o[r]=(o[r]||0)+S.bcnt[b.id]*b.out[r]*m*e});
  o.food=(o.food||0)-S.pop/1e6*100;if(S.min)o.coins-=S.mu*Object.values(S.min).reduce((a,x)=>a+x,0);return o}
const _ap0=armyPower;armyPower=function(){return _ap0()*(1+.05*(S.min?S.min.def:0))};
rel=function(i,d){const mul=d>0?1+rbonus('dip')+.1*(S.min?S.min.for:0):1;S.rel[i]=Math.max(0,Math.min(100,S.rel[i]+d*mul))};
function apprTarget(){let t=58;const fs=foodSurplus();t+=fs>=0?6:-14;t-=70*(1-powerF());t-=14*(1-laborF());t-=((S.taxr||20)-20)*.8;t+=3*S.min.hea+1.5*S.min.sec+1*S.min.for;t-=S.warw;if(S.bo&&S.bo.left>0)t-=6;return Math.max(0,Math.min(100,t))}
function popup(t,b,btn){if(evOpen())note(t);else infoModal(t,b,'doc',btn)}
function innerEvents(){const d=S.day;if(S.over)return;
  S.appr+=Math.max(-1.6,Math.min(1.6,apprTarget()-S.appr))*1;S.appr=Math.max(0,Math.min(100,S.appr));S.opp=Math.max(4,Math.min(75,Math.round(104-S.appr*.95)));S.warw=Math.max(0,S.warw-.4);
  if(S.bo&&S.bo.left>0){S.bo.left--;if(!S.bo.left)note('The power station is repaired.')}
  if(S.st&&S.st.left>0){S.st.left--;if(!S.st.left)note('The strike is over.')}
  const secF=1-.22*S.min.sec;
  if(powerF()<.97&&d%12===0)note('Power shortage: grid at '+Math.round(powerF()*100)+'%, factories run at that rate.');
  if(laborF()<.97&&d%16===0)note('Labor shortage: only '+Math.round(laborF()*100)+'% of jobs are staffed.');
  if(S.appr<45&&Math.random()<(45-S.appr)/2200*secF&&!(S.st&&S.st.left>0)){S.st={left:5};popup('Strike','<p class="pt">Workers walked out because approval is only '+Math.round(S.appr)+'%. Labor drops 30% for 5 days.</p><p class="pt">Fund Health and Security, lower taxes, or fix shortages to calm them.</p>')}
  if(S.appr<38&&Math.random()<.005*secF&&!(S.bo&&S.bo.left>0)){S.bo={left:6,loss:.18};popup('Sabotage at a power station','<p class="pt">Unknown saboteurs hit the grid. You lose 18% of your power for 6 days. More security funding lowers the odds.</p>')}
  if(d%30===0){const h=Object.values(CD).filter(c=>c.iso!==MY&&!S.cap[c.iso]&&S.rel[c.iso]<18&&c.army>2e5);if(h.length&&Math.random()<.35*secF&&!(S.bo&&S.bo.left>0)){const c=h[Math.floor(Math.random()*h.length)];S.bo={left:5,loss:.1};S.appr-=2;popup('Foreign sabotage','<p class="pt">Agents of '+c.name+' blew up part of your grid: -10% power for 5 days.</p>')}}
  if(S.appr<10&&Math.random()<.04){S.over='revolt';showEnd('revolt')}}
/* ---------- status chips ---------- */
function updStat(){const e=$('#stat');if(!e||!S.min)return;const pf=powerF(),lf=laborF(),a=Math.round(S.appr);const g=Math.round(elecGen()),u=Math.round(elecUse());
  const cl=v=>v>=.98?'ok':v>=.75?'warn':'bad';
  e.innerHTML='<div class="sc '+cl(pf)+'" onclick="econModal()">'+ic('bolt',14)+g+'/'+u+'</div><div class="sc '+cl(lf)+'" onclick="econModal()">'+ic('head',14)+Math.round(lf*100)+'%</div><div class="sc '+(a>=55?'ok':a>=30?'warn':'bad')+'" onclick="econModal()">'+ic(a>=55?'smile':a>=30?'angry':'rage',14)+a+'%</div>';
  const q=$('#bl .qb:nth-child(4)');if(q)q.classList.toggle('alert',!!S.mReady)}
const _uh=updHUD;updHUD=function(){_uh();updStat()};
function econModal(){const pf=powerF(),lf=laborF(),g=elecGen(),u=elecUse(),fs=foodSurplus();let w='';
  const line=(t,v,c)=>'<div class="row"><span>'+t+'</span><span class="rv" style="color:'+(c||'inherit')+'">'+v+'</span></div>';
  let h='<div class="bn"><span>Economy status</span></div><div class="sbody">'+line(ic('bolt',16)+' Power made / used',Math.round(g)+' / '+Math.round(u),pf<.98?'#c0392b':'#2e7d32')+line(ic('head',16)+' Workers staffed',Math.round(lf*100)+'%',lf<.98?'#c0392b':'#2e7d32')+line(ic('food',16)+' Food per day',(fs>=0?'+':'')+fmt(fs),fs<0?'#c0392b':'#2e7d32')+line(ic('smile',16)+' Approval',Math.round(S.appr)+'%',S.appr<45?'#c0392b':'#2e7d32')+line(ic('parl',16)+' Opposition seats',S.opp+'%')+line('Output factor (power x workers x mood)',Math.round(prodF()*100)+'%',prodF()<.98?'#c0392b':'#2e7d32');
  if(pf<.98)w+='<p class="pt" style="color:#a03020">Power is short by '+fmt(Math.round(u-g))+' units. Every mine and factory runs at '+Math.round(pf*100)+'% and people get angry. Build power plants.</p>';
  if(lf<.98)w+='<p class="pt" style="color:#a03020">Only '+Math.round(lf*100)+'% of jobs have workers. Raise population, approval and health funding, or build fewer factories.</p>';
  if(fs<0)w+='<p class="pt" style="color:#a03020">Food is short. Population shrinks and approval falls. Build farms or buy food.</p>';
  if(S.bo&&S.bo.left>0)w+='<p class="pt" style="color:#a03020">Sabotage: the grid is down '+Math.round(S.bo.loss*100)+'% for '+S.bo.left+' more days.</p>';
  if(S.st&&S.st.left>0)w+='<p class="pt" style="color:#a03020">A strike cuts labor by 30% for '+S.st.left+' more days.</p>';
  if(!w)w='<p class="pt">Everything is running. Each new factory draws power and workers, so watch the margin before you build.</p>';
  h+='<div class="sub">What this means</div>'+w+'</div><div class="mfoot"><div class="btn green" onclick="closeModal()">Close</div><div class="btn gold" onclick="closeModal();BC=\'p\';openBuild()">Power plants</div><div class="btn teal" onclick="closeModal();openGov()">Government</div></div>';
  fmodal(mdl(h,'min(520px,calc(100% - 16px))'))}
/* build warnings */
const _rbm=renderBM;renderBM=function(){_rbm();const b=BYID[BM.id];const el=document.querySelector('#f2 .mrows')||document.querySelector('#f2 .mbody');if(!el||b.cat==='p')return;
  const need=(b.use||0)*BM.q,sp=surplus(),ln=laborNeed(),lh=laborHave();const pw=need>sp,lw=ln+need>lh;
  const d=document.createElement('div');d.className='pwarn '+(pw||lw?'bad':'ok');d.innerHTML=ic('bolt',14)+' Needs '+fmt(need)+' power, spare '+fmt(Math.max(0,sp))+(pw?'. <b>Not enough: the whole grid slows down and people get angry.</b>':'. Grid stays stable.')+(lw?' <b>Workers will be short too.</b>':'');
  el.parentNode.insertBefore(d,el)};
const _fin0=finish;finish=function(it){_fin0(it);if(it.t==='build'&&BYID[it.id].cat!=='p'){if(surplus()<0)note('Warning: the grid is overloaded by '+fmt(-surplus())+' units. Output is cut.')}
  if(it.t==='trade'&&it.raided)return};
/* ---------- government ---------- */
const MIN=[['eco','Economy','factory','+4% production per level'],['def','Defence','helmet','+5% army power per level'],['for','Foreign Affairs','embassy','+10% on relation gains per level'],['hea','Health','smile','+3 approval per level'],['sec','Security','shield','Fewer strikes, sabotage and spy hits']];
Object.assign(ICONS,{shield:'<path d="M16 3l11 4v8c0 7-5 12-11 14C10 27 5 22 5 15V7z" fill="#3a6a9a" stroke="#1d2f45" stroke-width="2"/><path d="M16 7v18M9 13h14" stroke="#d8e6f4" stroke-width="2"/>'});
const FN=['Amir','Karim','Laila','Omar','Nadia','Yusuf','John','Maria','Chen','Ivan','Sara','Pedro','Anna','Hans','Kenji','Fatima','Diego','Elena','Tariq','Mei'],LN=['Hassan','Smith','Wang','Petrov','Silva','Khan','Garcia','Mueller','Sato','Nasser','Ibrahim','Rossi','Okafor','Costa','Novak'];
function minName(k,j){let h=0;const q=MY+k+j;for(let i=0;i<q.length;i++)h=(h*31+q.charCodeAt(i))>>>0;return FN[h%FN.length]+' '+LN[(h>>>5)%LN.length]}
function govSet(k,d){const v=S.min[k]+d;if(v<0||v>3){toast(v<0?'Already at zero':'Maximum level');return}S.min[k]=v;updHUD();openGov()}
function taxSet(d){S.taxr=Math.max(8,Math.min(45,S.taxr+d));updHUD();openGov()}
function giveSpeech(){if(S.cd.speech&&S.day-S.cd.speech<10){toast('You gave a speech recently. Try again in '+(10-(S.day-S.cd.speech))+' days')}else if(S.coins<S.mu*3){toast('A speech costs '+fmt(S.mu*3)+' coins')}else{S.coins-=S.mu*3;S.cd.speech=S.day;S.appr=Math.min(100,S.appr+4);note('Your speech lifted approval by 4 points.')}updHUD();openGov()}
function openGov(){let h='<div class="bn"><span>Government of '+CD[MY].name+'</span></div><div class="sbody"><div class="row"><span>'+ic('smile',16)+' Approval '+Math.round(S.appr)+'%</span><span class="rv">Opposition '+S.opp+'% of seats</span></div>'
  +'<div class="row"><span>Tax rate '+S.taxr+'% (income x'+(S.taxr/20).toFixed(2)+')</span><span class="rv"><div class="btn sm green" onclick="taxSet(-2)">-</div> <div class="btn sm green" onclick="taxSet(2)">+</div></span></div>';
  MIN.forEach(m=>{const k=m[0],lv=S.min[k];h+='<div class="row govrow"><span style="display:flex;align-items:center;gap:8px">'+ic(m[2],26)+'<span><b>'+m[1]+'</b> level '+lv+'<br><small>Minister '+minName(k,0)+', deputy '+minName(k,1)+'<br>'+m[3]+' &middot; '+fmt(S.mu)+'/day per level</small></span></span><span class="rv"><div class="btn sm green" onclick="govSet(\''+k+'\',-1)">-</div> <div class="btn sm gold" onclick="govSet(\''+k+'\',1)">+</div></span></div>'});
  h+='<div class="row"><span>Give a speech (+4 approval)</span><span class="rv"><div class="btn sm teal" onclick="giveSpeech()">'+ic('coin',14)+' '+fmt(S.mu*3)+'</div></span></div></div>';
  fshow('gov',dlg(h,{cls:'govdlg',w:'min(640px,calc(100% - 16px))'}),{group:'quest',tab:2,re:openGov})}
/* ---------- missions (one at a time) ---------- */
function mbase(m){if(m.k==='build')return S.bcnt[m.a];if(m.k==='power')return elecGen();if(m.k==='unit')return S.units[m.a];if(m.k==='res')return S.rdone;if(m.k==='rel')return 0;return 0}
function mprog(m){const b=m.base||0;switch(m.k){case'build':return S.bcnt[m.a]-b;case'power':return Math.round(elecGen()-b);case'unit':return S.units[m.a]-b;
  case'agree':return Object.keys(S.fl).filter(i=>S.fl[i][m.a]&&!S.cap[i]).length;case'rel':return Math.round(S.rel[m.a]);case'gov':return Object.values(S.min).reduce((x,y)=>x+y,0);
  case'res':return S.rdone-b;case'appr':return Math.round(S.appr);case'cap':return Object.keys(S.cap).length;case'food':return foodSurplus()>=0?1:0;case'stock':return Math.round(S.res[m.a]);case'act':return S.mact&&S.mact[m.a]?1:0}return 0}
function buildMissions(){const c=CD[MY],s=S.s||1,n=x=>Math.max(2,Math.min(6,Math.round(x)));const t=relTable(MY);const near=t.near.filter(x=>CD[x.iso].pop>1e6);
  const rival=(near.filter(x=>x.v<45).sort((a,b)=>a.v-b.v)[0])||near[0]||t.tense[0]||t.rivals[0];const ally=t.allies[0]||near[near.length-1];
  const k=n(2+3*Math.sqrt(s));const pw=Math.max(3,Math.round(elecGen()*.08));
  const L=[
   {t:'Add '+pw+' power units. Build thermal plants.',ic:'bolt',k:'power',n:pw,rw:{coins:Math.round(8000+20000*s),gems:15,xp:2}},
   {t:'Build '+k+' Sawmills',ic:'wood',k:'build',a:'sawmill',n:k,rw:{concrete:Math.round(2000+9000*s),gems:10,xp:2}},
   {t:'Build '+k+' Concrete Plants',ic:'concrete',k:'build',a:'concrete',n:k,rw:{wood:Math.round(1500+6000*s),gems:10,xp:2}},
   {t:'Raise government funding by 3 levels',ic:'parl',k:'gov',n:Object.values(S.min).reduce((x,y)=>x+y,0)+3,rw:{coins:Math.round(5000+10000*s),gems:10,xp:2}}]
  if(rival)L.push({t:'Improve relations with '+CD[rival.iso].name+' to '+Math.min(95,Math.round(S.rel[rival.iso])+12),ic:'embassy',k:'rel',a:rival.iso,n:Math.min(95,Math.round(S.rel[rival.iso])+12),rw:{gems:25,coins:Math.round(10000+20000*s),xp:4}});
  L.push({t:'Build '+k+' Farms',ic:'food',k:'build',a:'farm',n:k,rw:{wood:3000,gems:10,xp:2}},
   {t:'Reach 65% approval',ic:'smile',k:'appr',n:65,rw:{coins:Math.round(10000+30000*s),gems:20,xp:3}},
   {t:'Build '+k+' Iron Mines',ic:'iron',k:'build',a:'iron',n:k,rw:{concrete:Math.round(3000+9000*s),gems:12,xp:2}},
   {t:'Sign a trade agreement',ic:'tradeship',k:'agree',a:'trade',n:Math.max(1,Object.keys(S.fl).filter(i=>S.fl[i].trade).length)+1,rw:{gems:20,xp:3,coins:Math.round(10000+20000*s)}},
   {t:'Train '+(k*Math.max(5,Math.round(100*s)))+' tanks',ic:'tankic',k:'unit',a:'tank',n:k*Math.max(5,Math.round(100*s)),rw:{iron:3000,gems:20,xp:3}},
   {t:'Build '+k+' Armor Factories',ic:'armor',k:'build',a:'armor',n:k,rw:{iron:4000,gems:15,xp:3}},
   {t:'Add '+Math.round(pw*1.5)+' more power units',ic:'bolt',k:'power',n:Math.round(pw*1.5),rw:{coins:Math.round(15000+30000*s),gems:20,xp:3}},
   {t:'Finish a research level',ic:'flask',k:'res',n:1,rw:{coins:Math.round(20000+40000*s),gems:25,xp:4}},
   {t:'Build '+k+' Premium Products Factories',ic:'factory',k:'build',a:'premium',n:k,rw:{iron:2500,concrete:8000,gems:20,xp:4}},
   {t:'Sign a defensive alliance',ic:'shake',k:'agree',a:'alliance',n:Math.max(1,Object.keys(S.fl).filter(i=>S.fl[i].alliance).length)+1,rw:{gems:30,xp:5,coins:Math.round(20000+30000*s)}},
   {t:'Capture a country',ic:'helmet',k:'cap',n:1,rw:{gems:100,coins:Math.round(50000+100000*s),xp:10}});
  return L}
function startMission(){const m=S.missions[S.mi];if(!m)return;m.base=mbase(m);S.mReady=false}
function checkMission(){const m=S.missions&&S.missions[S.mi];if(!m||S.mReady)return;if(mprog(m)>=m.n){S.mReady=true;toast('Mission complete: '+m.t+'. Claim your reward.');updStat()}}
function claimMission(){const m=S.missions[S.mi];if(!m||!S.mReady)return;give(m.rw);S.mReady=false;m.done=true;S.mi++;if(S.mi<S.missions.length){startMission();note('New mission: '+S.missions[S.mi].t)}else note('All missions complete. Keep ruling.');updHUD();openQuests()}
function openQuests(){checkMission();const M=S.missions||[],m=M[S.mi];let h='<div class="bn"><span>Missions '+Math.min(S.mi+1,M.length)+' of '+M.length+' &middot; Experience '+S.xp+'</span></div><div class="sbody">';
  const rw=o=>{let r='';for(const x in o)r+='<span class="rwi">'+(x==='xp'?'<b style="color:#d8681a">Ex</b>':ic(x==='coins'?'coin':x,16))+fmt(o[x])+'</span>';return r};
  if(m){const p=Math.min(mprog(m),m.n),pc=m.k==='rel'||m.k==='appr'||m.k==='gov'||m.k==='agree'||m.k==='cap'?Math.min(100,Math.round(100*p/m.n)):Math.min(100,Math.round(100*p/m.n));
    h+='<div class="qcard cur"><div class="qic">'+ic(m.ic,40)+'</div><div class="qmid"><div class="qt" style="background:linear-gradient(#4a8f8d,#2f6f6f)">'+m.t+'</div><div class="qpb"><i style="width:'+pc+'%"></i><span>'+fmt(p)+' / '+fmt(m.n)+'</span></div><div class="qrw">Reward: '+rw(m.rw)+'</div></div>'+(S.mReady?'<div class="btn gold sm" onclick="claimMission()">Claim</div>':(S.day<(m.day||0)?'<div class="qip">Day '+m.day+'</div>':'<div class="qip">In progress</div>'))+'</div>';
    if(S.mi+1<M.length)h+='<div class="qcard lock"><div class="qic">'+ic('clock',34)+'</div><div class="qmid"><div class="qt" style="background:linear-gradient(#8a8a8a,#5a5a5a)">Next mission</div><div class="qrw">Unlocks when this mission is finished.</div></div></div>'}
  else h+='<p class="pt">All missions are done.</p>';
  const dn=M.filter(x=>x.done);if(dn.length){h+='<div class="sub">Completed</div>';dn.slice(-6).reverse().forEach(x=>{h+='<div class="row"><span>'+ic('thumb',16)+' '+x.t+'</span></div>'})}
  fshow('quests',dlg(h+'</div>',{cls:'qdlg',w:'min(640px,calc(100% - 16px))'}),{group:'quest',tab:0,re:openQuests})}
function checkQuests(){checkMission()}
const _td3=tickDay;tickDay=function(){_td3();if(S.over)return;innerEvents();checkMission();pirates();updHUD()};
/* ---------- trade realism: escort and raids ---------- */
const _tp0=trPrice;trPrice=function(){return Math.round(_tp0()*(TR.esc?1.12:1)*100)/100};
const _rt0=renderTrade;renderTrade=function(){_rt0();const el=document.querySelector('#f2 .mrows')||document.querySelector('#f2 .mbody');if(!el)return;const sea=landm(MY)!==landm(TR.iso);
  const d=document.createElement('div');d.className='row clk';d.innerHTML='<span>'+ic('shield',16)+' Escort convoy (+12% cost)</span><span class="rv">'+(TR.esc?'ON':'OFF')+'</span>';d.onclick=()=>{TR.esc=!TR.esc;renderTrade()};el.parentNode.insertBefore(d,el);
  const r=document.createElement('div');r.className='pwarn '+(raidProb()>.12&&!TR.esc?'bad':'ok');r.innerHTML=ic('tradeship',14)+' Raid risk on this route: '+Math.round((TR.esc?0:raidProb(TR.iso))*100)+'%'+(TR.esc?' (escorted)':'')+'. Strong armies are rarely raided.';el.parentNode.insertBefore(r,el)};
function raidProb(iso){iso=iso||TR.iso;const sea=landm(MY)!==landm(iso);const p=armyPower(),st=Math.min(1,p/(CD[MY].army*3+1));let base=sea?.24:.09;if(S.rel[iso]<20)base+=.1;return Math.max(.01,base*(1-.8*st))}
const _dt0=doTrade;doTrade=function(inst){const n0=S.q.length;_dt0(inst);if(!inst&&S.q.length>n0){const it=S.q[S.q.length-1];it.esc=!!TR.esc;it.iso=TR.iso;it.rp=raidProb(TR.iso)}};
function pirates(){S.q.forEach(it=>{if(it.t!=='trade'||it.chk||it.left>Math.ceil(it.left+1))return;if(it.left<=2){it.chk=1;if(it.esc)return;if(Math.random()<(it.rp||.1)){const lost=Math.round(it.qty*(.4+Math.random()*.5));it.qty-=lost;it.raided=1;note('Raiders hit your '+RNAME[it.res]+' convoy and took '+fc(lost)+'. The rest is on its way.');S.appr=Math.max(0,S.appr-1)}}})}
/* ---------- UI wiring ---------- */
function initUI2(){const hl=$('#hudl'),hr=$('#hudr');
  hl.insertAdjacentHTML('beforeend','<div class="fb" onclick="openGov()">'+ic('parl',28)+'</div>');
  hr.insertAdjacentHTML('beforeend','<div class="fb" id="rmbtn" onclick="toggleRel()">'+ic('globe',28)+'</div>');
  const s=$('#start');if(s){if(!ISTEST)$('#app').classList.add('picking');const nm=$('#nm');try{nm.value=localStorage.getItem('ws_name')||''}catch(e){}$('#nmgo').addEventListener('click',nameDone);nm.addEventListener('keydown',e=>{if(e.key==='Enter')nameDone()})}}
function toggleRel(){S.rmode=!S.rmode;$('#rmbtn').classList.toggle('on',!!S.rmode);$('#rlegend').style.display=S.rmode?'flex':'none';drawMap()}
initUI2();
/* ---------- AI world driven by relations, with expiry ---------- */
function wcand(a,f,n){const L=Object.values(CD).filter(c=>c.iso!==MY&&!S.cap[c.iso]&&c.iso!==a.iso&&c.pop>1e6&&dist(c.iso)>0).map(c=>({c,v:relBase(a.iso,c.iso),d:Math.hypot(c.m.cx-a.m.cx,c.m.cy-a.m.cy)})).filter(f);return L.length?L[Math.floor(Math.random()*Math.min(L.length,n||4))]:null}
function W(){if(!S.world){S.world={r:[],n:0};const w=S.world;
  AMB0.forEach(x=>{if(CD[x[0]]&&CD[x[1]]&&x[0]!==MY&&x[1]!==MY&&relBase(x[0],x[1])>(x[3]==='war'||x[3]==='embargo'?0:40))w.r.push({a:x[0],b:x[1],res:x[2],kind:x[3],left:x[3]==='war'?20:60+Math.floor(Math.random()*120)})});
  const bigs=Object.values(CD).filter(c=>c.iso!==MY&&c.pop>2e7);
  for(let n=0;n<14;n++){const a=bigs[Math.floor(Math.random()*bigs.length)];const o=wcand(a,x=>x.v>=60&&x.d<2200,3);if(o&&wrel(w,a.iso,o.c.iso,'trade')<0)w.r.push({a:a.iso,b:o.c.iso,res:partnerRes(a.iso),kind:'trade',left:50+Math.floor(Math.random()*150)})}
  for(let n=0;n<6;n++){const a=bigs[Math.floor(Math.random()*bigs.length)];const o=wcand(a,x=>x.v>=74,3);if(o&&wrel(w,a.iso,o.c.iso,'alliance')<0)w.r.push({a:a.iso,b:o.c.iso,kind:'alliance',left:200+Math.floor(Math.random()*300)})}
  for(let n=0;n<3;n++){const a=bigs[Math.floor(Math.random()*bigs.length)];const o=wcand(a,x=>x.v<=26,3);if(o&&wrel(w,a.iso,o.c.iso,'embargo')<0)w.r.push({a:a.iso,b:o.c.iso,res:partnerRes(a.iso),kind:'embargo',left:80+Math.floor(Math.random()*160)})}}
  return S.world}
function worldTick(){const w=W();
  w.r.forEach(x=>{x.left=(x.left||0)-3});
  w.r.filter(x=>x.kind==='war'&&x.left<=0).forEach(x=>{const A=CD[x.a],B=CD[x.b];const wa=A.army*(.7+Math.random()*.6)>B.army*(.7+Math.random()*.6);const W1=wa?A:B,L1=wa?B:A;W1.army=Math.round(W1.army*.95);L1.army=Math.round(L1.army*.8);L1.pop=Math.round(L1.pop*.97);wnews(W1.name+' won the war against '+L1.name+'. Peace signed.');x.dead=1;S.refugeesIn=(S.refugeesIn||0)});
  w.r.filter(x=>x.kind!=='war'&&x.left<=0).forEach(x=>{x.dead=1;wnews((x.kind==='alliance'?'The alliance between ':x.kind==='trade'?'The trade deal of ':'The embargo on ')+CD[x.a].name+' and '+CD[x.b].name+' expired.')});
  w.r=w.r.filter(x=>!x.dead);
  const a=wpick(c=>c.pop>1e6);if(!a)return;const act=Math.random(),wars=w.r.filter(x=>x.kind==='war').length;
  if(act<.4){const o=wcand(a,x=>x.v>=58&&x.d<2600,4);if(!o||wrel(w,a.iso,o.c.iso,'trade')>=0||wrel(w,a.iso,o.c.iso,'embargo')>=0)return;w.r.push({a:a.iso,b:o.c.iso,res:partnerRes(a.iso),kind:'trade',left:60+Math.floor(Math.random()*140)});wnews(a.name+' signed a trade deal with '+o.c.name+'.')}
  else if(act<.55){const o=wcand(a,x=>x.v>=74,3);if(!o||wrel(w,a.iso,o.c.iso,'alliance')>=0)return;w.r.push({a:a.iso,b:o.c.iso,kind:'alliance',left:200+Math.floor(Math.random()*300)});wnews(a.name+' and '+o.c.name+' formed an alliance.')}
  else if(act<.67){const o=wcand(a,x=>x.v<=30,4);if(!o||wrel(w,a.iso,o.c.iso,'embargo')>=0)return;const i=wrel(w,a.iso,o.c.iso,'trade');if(i>=0)w.r.splice(i,1);w.r.push({a:a.iso,b:o.c.iso,res:partnerRes(a.iso),kind:'embargo',left:80+Math.floor(Math.random()*160)});wnews(a.name+' imposed sanctions on '+o.c.name+'.');if(S.unVotes)S.unVotes.push&&0}
  else if(act<.74&&wars<3){const o=wcand(a,x=>x.v<=16&&x.d<1200,3);if(!o||wrel(w,a.iso,o.c.iso,'war')>=0)return;const i=wrel(w,a.iso,o.c.iso,'alliance');if(i>=0){w.r.splice(i,1)}
    w.r.push({a:a.iso,b:o.c.iso,kind:'war',left:12+Math.floor(Math.random()*14)});wnews(a.name+' declared war on '+o.c.name+'.')}}
/* ---------- sabotage of neighbours ---------- */
const SABOPS=[['power','Blackout','bolt',20000,'Blow up their grid: their army power drops 6% and their people riot.'],['food','Grain fire','food',16000,'Burn their stores: their population drops 1% and refugees may flee.'],['trade','Sink shipping','tradeship',14000,'Sink their convoys: all their trade routes end.']];
function sabChance(iso){const c=CD[iso];const str=Math.min(1,c.army/(CD[MY].army+1));return Math.max(.12,Math.min(.85,.62+.06*(S.spyLv||0)+.04*S.min.sec-.25*str))}
function milGo(i){if(i===0)pickCountry('Attack which country?',iso=>openAttack(iso));
  else if(i===1)pickCountry('Spy on which country?',iso=>{SH={iso,pg:1};S.sel=iso;openActModal(ACTS.find(x=>x.k==='spy'),CD[iso],false)});
  else if(i===2)pickCountry('Sabotage which country?',iso=>sabMenu(iso));
  else if(i===3){const l=Object.keys(S.cap);infoModal('Captured Territories',l.length?l.map(i=>'<div class="row">'+flag(i,36,24)+'<span style="flex:1;padding-left:12px">'+CD[i].name+'</span></div>').join(''):'<p class="pt">You have not captured any country yet. Attack one from the military menu.</p>','doc')}
  else nukeModal()}
function sabMenu(iso){const c=CD[iso],p=Math.round(sabChance(iso)*100);let h='<div class="bn"><span>Sabotage '+c.name+'</span></div><div class="sbody"><p class="pt">Success chance '+p+'%. If your agents are caught, relations fall by 25 and '+c.name+' may hit back.</p>';
  SABOPS.forEach(o=>{h+='<div class="row clk" onclick="doSab(\''+iso+'\',\''+o[0]+'\')"><span style="display:flex;align-items:center;gap:8px">'+ic(o[2],26)+'<span><b>'+o[1]+'</b><br><small>'+o[4]+'</small></span></span><span class="rv">'+ic('coin',14)+' '+fmt(o[3])+'</span></div>'});
  fmodal(mdl(h+'</div>'))}
function doSab(iso,k){const o=SABOPS.find(x=>x[0]===k),c=CD[iso];if(S.coins<o[3]){toast('Not enough coins');return}S.coins-=o[3];closeModal();
  if(Math.random()<sabChance(iso)){if(k==='power'){c.army=Math.round(c.army*.94);note('Blackout in '+c.name+': their army power fell 6%.')}
    else if(k==='food'){c.pop=Math.round(c.pop*.99);S.refugeesIn=(S.refugeesIn||0)+Math.round(c.pop*.0004);note('Grain fire in '+c.name+': population down 1%, refugees on the move.')}
    else{const w=W();const n0=w.r.length;w.r=w.r.filter(x=>x.kind!=='trade'||(x.a!==iso&&x.b!==iso));note('Shipping sunk: '+c.name+' lost '+(n0-w.r.length)+' trade routes.')}
    rel(iso,-6);if(Math.random()<.2){note('Foreign press suspects you in '+c.name+'.');S.appr=Math.max(0,S.appr-1)}}
  else{rel(iso,-25);S.appr=Math.max(0,S.appr-2);note('Your agents were caught in '+c.name+'. Relations fell by 25.');if(Math.random()<.5&&c.army>2e5){S.retal=S.retal||[];S.retal.push({iso,day:S.day+4})}}
  updHUD();drawMap()}
const _ie=innerEvents;innerEvents=function(){_ie();(S.retal||[]).filter(r=>r.day<=S.day).forEach(r=>{S.bo={left:5,loss:.1};popup('Retaliation','<p class="pt">'+CD[r.iso].name+' answered your sabotage by hitting your grid: -10% power for 5 days.</p>')});S.retal=(S.retal||[]).filter(r=>r.day>S.day)};

/* ---------- labels: every country gets its flag and name, collision managed ---------- */
const SHORTN={ARE:'UAE',ATF:'French Lands',BIH:'Bosnia',CAF:'C. African Rep.',COD:'DR Congo',COG:'Congo',DOM:'Dominican Rep.',FLK:'Falklands',GNQ:'Eq. Guinea',PNG:'Papua N. Guinea',SRB:'Serbia',TTO:'Trinidad',TZA:'Tanzania',USA:'USA',GBR:'UK',CIV:'Ivory Coast',MKD:'N. Macedonia',SAU:'Saudi Arabia',PRK:'North Korea',KOR:'South Korea',SSD:'South Sudan',ZAF:'South Africa',VCT:'St Vincent',KNA:'St Kitts',ATG:'Antigua',STP:'Sao Tome'};
function labels6(k){const fp=11,out=[],rects=[];const hit=r=>rects.some(q=>r[0]<q[0]+q[2]&&r[0]+r[2]>q[0]&&r[1]<q[1]+q[3]&&r[1]+r[3]>q[1]);
 const vis=MAP.filter(m=>m.c&&CD[m.id]).map(m=>({m,x:V.x+m.cx*k,y:V.y+m.cy*k})).filter(p=>p.x>-30&&p.x<MW+30&&p.y>-10&&p.y<MH+10);
 vis.sort((p,q)=>(q.m.id===MY)-(p.m.id===MY)||(q.m.id===S.sel)-(p.m.id===S.sel)||q.m.a-p.m.a);
 const pending=[];
 try{const mr=document.getElementById('map').getBoundingClientRect();document.querySelectorAll('#hudl>*,#hudr>*,#stat>*,#stat,#avatarw,#flagbtn,#rlegend,#alert10,#hint.on,#xchg').forEach(e=>{const r=e.getBoundingClientRect();if(r.width>0&&r.height>0)rects.push([r.left-mr.left-3,r.top-mr.top-3,r.width+6,r.height+6])})}catch(e){}
 if(!window.P2D)window.P2D={};const cvx=window.CVX||(window.CVX=document.createElement('canvas').getContext('2d'));
 const inside=(m,sx,sy)=>{let P=window.P2D[m.id];if(!P)P=window.P2D[m.id]=new Path2D(m.d);return cvx.isPointInPath(P,(sx-V.x)/k,(sy-V.y)/k,'evenodd')};
 const boxIn=(m,r)=>{const e=2,x0=r[0]-e,y0=r[1]-e,x1=r[0]+r[2]+e,y1=r[1]+r[3]+e;for(let i=0;i<=6;i++){const x=x0+(x1-x0)*i/6;if(!inside(m,x,y0)||!inside(m,x,y1))return false}for(let i=1;i<6;i++){const y=y0+(y1-y0)*i/5;if(!inside(m,x0,y)||!inside(m,x1,y)||!inside(m,(x0+x1)/2,y))return false}return true};
 const fsMax=Math.round(Math.max(11,Math.min(15,8+k*5)));
 vis.forEach(p=>{const id=p.m.id,c=CD[id],mine=id===MY,sel=id===S.sel,fw=mine?24:17,fh=Math.round(fw*.64),nm=(SHORTN[id]||c.name).toUpperCase();const m=p.m;
  const ok=r=>!(r[0]<2||r[1]<36||r[0]+r[2]>MW-2||r[1]+r[3]>MH-2)&&!hit(r);
  const pw=m.w*k,ph=m.h*k;
  for(let fs=fsMax;fs>=11;fs--){const tw=nm.length*fs*.74+nm.length*.4+4,bh=Math.max(fh,fs)+2;
   const cands=[];const bw=fw+4+tw;
   [0,-.5,.5,-1,1].forEach(a=>cands.push({st:0,dx:a*(bw*.5),dy:0}));
   [0,-.5,.5].forEach(a=>cands.push({st:1,dx:a*tw*.4,dy:0}));
   for(const q of cands){const cx=p.x+q.dx,cy=p.y+q.dy;let r;
    if(!q.st)r=[cx-fw/2-1,cy-bh/2,bw+2,bh];else{const w=Math.max(fw,tw);r=[cx-w/2-1,cy-fh/2-1,w+2,fh+fs+4]}
    if(!ok(r)||!boxIn(m,r))continue;rects.push(r);out.push({id,cx,cy,fw,fh,tw,bw:q.st?Math.max(fw,tw):bw,name:nm,full:1,st:q.st,fs,mine});return}}
  const fr=[p.x-fw/2-1,p.y-fh/2-1,fw+2,fh+2];
  if((mine||sel||Math.max(pw,ph)>=7)&&ok(fr)&&(mine||sel||boxIn(m,fr))){rects.push(fr);out.push({id,cx:p.x,cy:p.y,fw,fh,tw:0,bw:fw,name:nm,full:0,mine,tiny:1});return}
  if(mine||sel){for(let rr=0;rr<=3;rr++)for(const d of (rr?[[0,-1],[0,1],[-1,0],[1,0],[-1,-1],[1,-1],[-1,1],[1,1]]:[[0,0]])){const cx=p.x+d[0]*rr*(fw+3),cy=p.y+d[1]*rr*(fh+3),r=[cx-fw/2-1,cy-fh/2-1,fw+2,fh+2];if(ok(r)){rects.push(r);out.push({id,cx,cy,fw,fh,tw:0,bw:fw,name:nm,full:0,mine});return}}}
 });
 let o='';out.forEach(l=>{const c=CD[l.id],cap=S.cap[l.id],fx=l.cx-l.fw/2,fy=l.cy-l.fh/2;
  o+='<g data-i="'+l.id+'" style="cursor:pointer"><svg x="'+fx.toFixed(1)+'" y="'+fy.toFixed(1)+'" width="'+l.fw+'" height="'+l.fh+'" viewBox="0 0 90 60" preserveAspectRatio="none">'+(cap?flagInner(CD[MY].flag):flagInner(c.flag))+'</svg><rect x="'+(fx-.5).toFixed(1)+'" y="'+(fy-.5).toFixed(1)+'" width="'+(l.fw+1)+'" height="'+(l.fh+1)+'" fill="none" stroke="'+(l.mine?'#1f5fe0':'#1d2a1c')+'" stroke-width="'+(l.mine?2:1)+'"/>';
  if(l.full){const fs=l.fs||fp;const tx=l.st?l.cx:fx+l.fw+4,ty=l.st?l.cy+l.fh/2+fs:l.cy+fs*.36;o+='<text x="'+tx.toFixed(1)+'" y="'+ty.toFixed(1)+'"'+(l.st?' text-anchor="middle"':'')+' font-size="'+fs+'" fill="#fff" stroke="#1d2a1c" stroke-width="'+(fs*.2).toFixed(1)+'" paint-order="stroke" stroke-linejoin="round" font-family="Georgia,serif" font-weight="700" letter-spacing=".4" pointer-events="none">'+l.name+'</text>'}
  o+='</g>';if(S.cmode&&k>=.46&&l.full)o+=cmIcons({iso:l.id},l.cx,l.cy+fp+4)});
 return o}
