/* ================= RESEARCH ================= */
const RKEY={'smart grid':'grid','recycling':'recycle','steel':'steel','trade hub':'hub','free economic':'fez','vertical farm':'vfarm','automated port':'crane','port expansion':'crane','desalination':'desal','fertilizer':'fertil','rail':'rail','added value':'value','tax tolerance':'tax','favorable conditions':'favor','drone':'drone','cyber':'cyber','stealth':'stealth','field hospital':'medic','electronic warfare':'ewar','mobile artillery':'artill','armored bridge':'bridge','rapid deployment':'deploy','satellite targeting':'satlink','veteran':'veter','joint command':'command','total mobilisation':'mobil','peace envoy':'dove','student':'grad','cultural exchange':'masks','cultural centre':'masks','reusable booster':'booster','orbital telescope':'telescope','moon base':'moonbase','cargo shuttle':'shuttle','quantum':'atom','space farming':'vfarm','summit hosting':'shake',sawmill:'wood',wood:'wood',gold:'coin',concrete:'concrete',rubber:'rubber',uranium:'uranium',oil:'oil',iron:'iron','rare earth':'rare',power:'bolt',food:'food',cannon:'barrel',missile:'rocket',armor:'armor',officer:'helmet',torpedo:'rocket',embassy:'embassy',business:'trade',academy:'book',medicine:'flask',feast:'food',tourist:'gift',mission:'rocket',rocket:'rocket',space:'rocket',satellite:'rocket',astronaut:'helmet',solar:'bolt',fusion:'atom',mars:'rocket',lunar:'rocket',venus:'rocket',jupiter:'rocket',radar:'atom',radio:'atom'};
function nodeIcon(b,name){const n=name.toLowerCase();for(const k in RKEY)if(n.includes(k))return RKEY[k];return RTREE[b].icon}
function nlv(b,r,c){return S.rs[b][r][c]}
function nlocked(b,r,c){return c>0&&nlv(b,r,c-1)<1}
function openBranch(k){RB=k;renderBranch()}
let RB='war';
function doRes(r,c,inst){const cs=rcost(RB,r,c),gm=Math.max(1,Math.ceil(cs*.5));if(S.rcur){toast('The lab is busy');return}
  if(inst){if(S.gems<gm){toast('Not enough prestige');return}S.gems-=gm;S.rs[RB][r][c]++;S.rdone++;toast('Researched '+RTREE[RB].rows[r][c])}
  else{const dur=Math.max(1,Math.round(cs*(1-.0*rbonus(RB))));S.rcur={b:RB,r,c,left:dur,total:dur};void 0}closeModal();updHUD();renderBranch()}
function openChain(){RB='eco';renderBranch()}
/* ================= ARMY ================= */
function openArmy(){renderArmy()}
function chDep(){const o=['Washington','New York','Norfolk','San Diego','Anchorage'];S.dep=o[(o.indexOf(S.dep)+1)%o.length];toast('Troops now gather in '+S.dep);renderArmy()}
function infoUnit(id){const u=UBYID[id];infoModal(u.n,'<p class="pt">Power '+u.pw+' each. Costs '+fc(u.coin)+' coins'+Object.keys(u.eq).map(e=>', '+u.eq[e]+' '+RNAME[e]).join('')+'. Training takes about '+u.d+' days.</p><p class="pt">Units you own add to your army power ('+fmt(armyPower())+') and are what you send in an attack.</p>','man')}
let TU={id:'tank',q:1};
function openTrain(id){TU={id,q:1};renderTrain()}
function tuCost(){const u=UBYID[TU.id],c={coins:u.coin*TU.q};for(const e in u.eq)c[e]=u.eq[e]*TU.q;return c}
function tuDays(){const u=UBYID[TU.id];return u.d+Math.floor(Math.log10(TU.q+1)*2)}
function tuUpd(){renderTrain();const e=$('#tuq');if(e){e.focus();e.setSelectionRange(e.value.length,e.value.length)}}
function tuMax(){const u=UBYID[TU.id];let n=Math.floor(S.coins/u.coin);for(const e in u.eq)n=Math.min(n,Math.floor(S.res[e]/u.eq[e]));TU.q=Math.max(1,n);renderTrain()}
function doTrain(inst){const cost=tuCost(),dd=tuDays(),gm=Math.max(1,Math.ceil(dd*.9));if(!canPay(cost)){toast('Not enough coins or equipment');return}if(inst){const _rb=rushBlock50();if(_rb){toast(_rb);return}const _rg=rushCost50('train');if((S.res.gold||0)<_rg){toast('Not enough gold: need '+_rg+', have '+Math.floor(S.res.gold||0)+' (rush costs 1.2 gold per training-day, more for larger batches)');return}}pay(cost);const u=UBYID[TU.id];
  if(inst){S.res.gold-=rushCost50('train');S.rushCd=S.day+20;S.units[u.id]+=TU.q;if(u.id==='tank')S.trained.tank+=TU.q;toast(TU.q+' '+u.n+' trained')}else{S.q.push({t:'train',id:u.id,qty:TU.q,left:dd});S.bq['u'+u.id]=(S.bq['u'+u.id]||0)+TU.q;toast('Training: '+dd+' days')}closeModal();updHUD();refreshOpen()}
/* ================= ATTACK ================= */
let AT={iso:'CAN',u:{}};
function atkDays(iso){return Math.max(2,Math.min(12,Math.round(dist(iso)/110)))}
function openAttack(iso){AT={iso,u:{}};renderAttack()}
function atSet(id,v,fromInput){v=Math.max(0,Math.min(S.units[id],Math.floor(+v||0)));AT.u[id]=v;const s=$('#as_'+id);if(s)s.value=v;const n=$('#an_'+id);if(n&&!fromInput)n.value=v;atUpd()}
function atPower(){let p=0;UNITS.forEach(u=>p+=(AT.u[u.id]||0)*u.pw);return p}
/* DECISIONS 244: the oil rate is the frame's own - 4,044 oil on 450,553 gold in ref40 is 0.8975% - and it
   is taken from the same power number as the gold so the two charges cannot drift apart. The gold rule itself
   is untouched; the 8.6x gap between the frame's gold figure and ours is a question about unit power values and
   is logged as known and unexplained, not closed here. */
function atCost(){const p=atPower();return{coins:Math.ceil(p*.01),oil:Math.ceil(p*.01*.008975)}}
function atGo(){const p=atPower();if(!p){toast('Send at least one unit');return}const cs=atCost();if(!canPay({coins:cs.coins,oil:cs.oil})){toast('Not enough coins or oil for this attack');return}
  const f=fl(AT.iso);if(f.alliance||f.pact){if(!confirmBreak()){return}}
  pay({coins:cs.coins,oil:cs.oil});const u={};UNITS.forEach(x=>{u[x.id]=AT.u[x.id]||0;S.units[x.id]-=u[x.id]});const d=atkDays(AT.iso);S.q.push({t:'attack',iso:AT.iso,u,left:d,call:S.callBonus});toast('Army marching on '+CD[AT.iso].name+': arrives in '+d+' days');closeMain();updHUD()}
function confirmBreak(){const f=fl(AT.iso);f.pact=false;f.alliance=false;window._relWhy='You broke your treaties to attack '+CD[AT.iso].name;try{rel(AT.iso,-30)}finally{window._relWhy=''}toast('You broke your treaties to attack');return true}
function showBattle(r){const c=CD[r.iso];let rows='';UNITS.forEach(u=>{if(r.lost[u.id])rows+='<div class="row" style="height:40px;margin-bottom:5px;font-size:21px"><span>'+u.n+'</span><span class="red">-'+fc(r.lost[u.id])+'</span></div>'});
  infoModal(r.win?'Victory! '+c.name+' is yours':'Defeat at '+c.name,'<p class="pt">'+(r.win?'Your army broke their defence ('+fmt(r.att)+' against '+fmt(r.def)+'). The country joins yours: its people and treasury are now yours.':'Your army was not strong enough ('+fmt(r.att)+' against '+fmt(r.def)+'). The survivors came home.')+'</p><div class="pt">Losses</div>'+(rows||'<p class="pt">None.</p>'),r.win?'doc':'man')}
/* ================= MILITARY ================= */
function nukeModal(){infoModal('Nuclear Program','<p class="pt">Warheads ready: <b>'+S.nukes+'</b>. One warhead is needed for the Nuclear War action in a country sheet.</p><p class="pt">Each warhead costs 20 uranium, 50 rare earth metals and 100k coins, and takes 20 days. Uranium comes from Uranium Mines.</p><p class="pt red">A strike wipes out the target. Every nuclear power that does not trust you fires back.</p>','man',['Build a warhead','buildNuke()'])}
function buildNuke(){const c={uranium:20,rare:50,coins:100000};if(!canPay(c)){toast('Needs 20 uranium, 50 rare earth metals, 100k coins');return}pay(c);S.q.push({t:'nuke',left:20});toast('Warhead in production: 20 days');updHUD()}
function openArsenal(){let rows='';EQP.forEach(e=>rows+='<div class="row"><span style="display:flex;align-items:center;gap:10px">'+ic(e[0],34)+e[1]+'</span><span>'+fc(S.res[e[0]])+'</span></div>');infoModal('Arsenal','<p class="pt">Equipment for training units. Build Armor, Barrel and Engine Factories in the weapons tab of Buildings.</p>'+rows+'<p class="pt">Warheads: '+S.nukes+'</p>','man')}
/* ================= VICTORY ================= */
let RANK=false;
/* ================= QUESTS ================= */
function qdef(id){return QUESTS.find(q=>q.id===id)}
const _td=tickDay;tickDay=function(){_td();checkQuests()};
function startQ(id){const d=qdef(id);S.qs[id]={base:d.base?d.base():0};if(id==='law')S.q.push({t:'quest',id,left:3});toast('Quest started: '+d.t);openQuests()}
function claimQ(id){const d=qdef(id);give(d.rw);S.qs[id].done=true;toast('Reward claimed');updHUD();openQuests()}
/* ================= SIDE BUTTONS ================= */
function openMenu(){infoModal('Menu','<div style="display:flex;flex-direction:column;gap:12px;align-items:flex-start"><div class="btn green" onclick="openQuests()">Quests</div><div class="btn green" onclick="popRules()">Population rules</div><div class="btn green" onclick="openRes(0)">Resources</div><div class="btn teal" onclick="newGame()">New Game</div></div>','man')}
function openTreasury(){openNation('bud')}
function exGem(){if(S.coins<1e5){toast('You need 100k coins');return}S.coins-=1e5;S.gems+=10;toast('+10 gems');updHUD();openTreasury()}
/* Chief of Staff: names only a real ally or a real rival, whichever relation is strongest; names nobody when there is none. */
function chiefLine(){try{const rv=(function(){try{return relTable(MY).rivals.map(function(x){return x.iso})}catch(e){return[]}})();const c=[];allies(MY).forEach(function(i){c.push([i,'ally'])});rv.forEach(function(i){if(allies(MY).indexOf(i)<0)c.push([i,'rival'])});let best=null;c.forEach(function(x){if(!CD[x[0]])return;const v=S.rel&&S.rel[x[0]]!=null?S.rel[x[0]]:relBase(MY,x[0]);const s=Math.abs(v-50);if(!best||s>best.s)best={i:x[0],k:x[1],v:v,s:s}});return best?' Our '+(best.k==='ally'?'closest ally':'main rival')+', '+CD[best.i].name+', sits at '+Math.round(best.v)+' relations.':''}catch(e){return''}}
function openChat(){infoModal('Advisors','<p class="pt"><b>Chief of Staff:</b> Our army is '+fmt(armyPower())+' strong. '+chiefLine()+'</p><p class="pt"><b>Treasurer:</b> Income is '+fc(perDay().coins)+' coins a day. '+(foodSurplus()>=0?'Food surplus: ':'Food deficit: ')+fc(Math.abs(foodSurplus()))+' a day.</p><p class="pt"><b>Engineer:</b> Electricity surplus is '+surplus()+'. Every new factory eats power. Keep it above zero or output halves.</p>','man')}
function openMail(){infoModal('Mail','<p class="pt"><b>Welcome, President.</b> Tap a country on the map to open its sheet. Build in Buildings, research in the lab, train in the Army, and send armies from the Military menu.</p><p class="pt">Play, pause and fast-forward at the bottom right move the calendar. Each day runs production, builds, research and treaties.</p>','man')}
function openNews(){const l=S.log.slice(0,12).map(x=>'<p class="pt">Day '+x.d+': '+x.t+'</p>').join('')||'<p class="pt">No news yet. Press play.</p>';infoModal('News',l,'doc')}
function claimGift(){if(S.gift<1){toast('The daily gift is not ready yet');return}S.gift--;S.gems+=5;toast('+5 gems from the gift');updHUD()}
function openRocket(){infoModal('Space Program','<p class="pt">Space research level: '+branchLv('space')+' of 25. Reach Venus at level 5, Mars at 10, Mercury at 15 and Jupiter at 20. At 25 you win the space race.</p>','doc',['Open lab','openBranch(\'space\')'])}
/* the length of one game day, in seconds. The clock reads DAY_SECONDS and nothing else does:
   change this one number to change the pace of the whole game. */
var DAY_SECONDS=8;function dayMs(){return Math.round(DAY_SECONDS*1000)}
function fastMs(){return Math.round(dayMs()/2.9)}
function setSpeed(n){S.speed=n;clearInterval(window._tm);if(n){tickDay();window._tm=setInterval(tickDay,n===1?dayMs():fastMs())}updHUD()}
var timer;
/* ================= INIT ================= */
Object.values(CD).forEach(c=>c.army0=c.army);
(function hashgo(){const h=decodeURIComponent(location.hash.slice(1));if(!h)return;const p=h.split(':');
  setTimeout(()=>{try{
   if(p[0]==='selftest'){selftest();return}if(p[0]==='audit'){auditAll();return}if(p[0]==='sim'){simAll();return}if(p[0]==='demo'){demoSetup();return}if(p[0]==='starttest'){startTest();return}
   if(p[0]==='day')for(let i=0;i<+p[1];i++)tickDay();
   if(p[0]==='sheet')openSheet(p[1]||'EGY',+p[2]||0);else if(p[0]==='army')openArmy();else if(p[0]==='build'){BC=p[1]||'p';openBuild()}else if(p[0]==='bm'){openBuild();openBuildModal(p[1]||'water')}
   else if(p[0]==='research')openResearch();else if(p[0]==='branch')openBranch(p[1]||'war');else if(p[0]==='chain')openChain();else if(p[0]==='attack'){openAttack(p[1]||'CAN')}
   else if(p[0]==='victory')openVictory();else if(p[0]==='quests')openQuests();else if(p[0]==='trade'){openTrade()}else if(p[0]==='res')openRes(0);else if(p[0]==='military')openMil();else if(p[0]==='info')popRules();
   else if(p[0]==='train'){openArmy();openTrain(p[1]||'tank')}else if(p[0]==='view'){const m=p[1].split(',');V.k=+m[2];const [x,y]=mproj(+m[0],+m[1]);V.x=773-x*V.k;V.y=360-y*V.k;clampV();drawMap()}
  }catch(e){document.title='ERR '+e.message;console.error(e)}},60)})();
window.G={S,CD,openSheet,openAttack};

function selftest(){const out={};
 try{
 out.p0=fc(S.pop);out.sur=surplus();out.pd=Math.round(perDay().coins);
 TU={id:'tank',q:2};S.res.armor=10;S.res.barrel=10;S.res.engine=10;doTrain(1);out.tank=S.units.tank;
 BM={id:'sawmill',q:2};doBuild(0);out.bq=S.bq.sawmill;for(let i=0;i<21;i++)tickDay();out.saw=S.bcnt.sawmill;
 RB='eco';doRes(2,0,0);for(let i=0;i<46;i++)tickDay();out.res=S.rs.eco[2][0];
 AT={iso:'CAN',u:{inf:1000000,tank:5000}};const d0=S.units.inf;atGo();out.inf=S.units.inf;out.q=S.q.filter(x=>x.t==='attack').length;for(let i=0;i<atkDays('CAN')+1;i++)tickDay();out.cap=Object.keys(S.cap).join(',');out.war=JSON.stringify(S.war.last&&{w:S.war.last.win,a:S.war.last.att,d:S.war.last.def});out.days=atkDays('CAN');
 SH={iso:'EGY',pg:0};S.coins=900000;runAct('embassy',0,1);out.emb=!!fl('EGY').embassy;runAct('trade',0,0);for(let i=0;i<6;i++)tickDay();out.trade=!!fl('EGY').trade;out.rel=Math.round(S.rel.EGY);
 doTrade&&(TR={res:'wood',iso:'PAN',q:1000},doTrade(1));out.wood=Math.round(S.res.wood);
 startQ('law');for(let i=0;i<4;i++)tickDay();out.qready=!!S.qs.law.ready;claimQ('law');out.xp=S.xp;
 out.relig=S.relig;out.ideo=S.ideo;
 const _p=S.pop;S.pop=1000;checkEnd();out.over=S.over;
 }catch(e){out.err=e.message+' '+(e.stack||'').split('\n')[1]}
 document.title='ST '+JSON.stringify(out)}
