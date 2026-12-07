/* p3_40_explain.js (lane 5): "explain every number". Long-press any number or label on any screen, or switch on the "?" button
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
function rule(key,re,title,how,lines,go,btn){R.push({key,re,title,how,lines,go,btn})}
rule('money',/coin|treasury|income|upkeep|expense|net per day|budget|salary|debt|interest|cost per day|spend|repay|loan|rating|\bAAA\b|\bBB?B?\b \(/i,'Money',
 'Money comes from taxes and trade. It goes to army upkeep, loan interest and what you build or buy. Net per day is income minus costs.',
 function(){const d=pd(),t=S.taxes*(S.taxr||20)/20*(S.appr>70?1.05:1);return['Treasury now: '+n(S.coins),'Net per day: '+sg(d.coins||0),'Taxes bring about '+n(t)+' a day at a tax rate of '+(S.taxr||20)+'%'+(S.appr>70?' (+5% because mood is above 70%)':''),'Army upkeep: -'+n(upkeep18())+' a day']},'incomeTip22()','Where money goes');
rule('mood',/mood|happi|approval|unrest|protest|stability|loyal/i,'Mood of the people',
 'Mood moves toward a target each day. Food, power, jobs and low taxes raise it. War, shortages and high taxes lower it. Under 40% expect protests, under 10% for 30 days ends in revolt.',
 function(){return['Mood now: '+Math.round(S.appr)+'%','Tax rate: '+(S.taxr||20)+'% (higher taxes lower mood)','Food: '+(foodSurplus()>=0?'enough':'SHORT'),'Power: '+(elecGen()>=elecUse()?'enough':'SHORT')+', workers ready '+Math.round(laborF()*100)+'%','War exhaustion: '+Math.round(w47().exh)+'%']},'popRules()','Taxes and rules');
rule('tax',/tax/i,'Taxes','Taxes are a lever: more money now, less mood and fewer births.',function(){return['Tax rate: '+(S.taxr||20)+'%','Income from taxes: about '+n(S.taxes*(S.taxr||20)/20)+' a day','Mood now: '+Math.round(S.appr)+'%']},'popRules()','Taxes and rules');
rule('food',/food|farm|hunger|bread|grain|wheat/i,'Food','Farms make food, people eat it. A shortage makes people leave and lowers mood.',function(){const d=pd();return['Food in store: '+n(S.res.food||0),'Net food per day: '+sg(d.food||0),'Population: '+n(S.pop)]},'openBuild()','Open Build');
rule('power',/power plant|electric|power grid|grid|thermal|energy|power (made|used)|^power\b/i,'Electricity','Power plants make it, every factory and mine uses it. If use is above supply, production slows.',function(){return['Made: '+n(elecGen()),'Used: '+n(elecUse()),elecGen()>=elecUse()?'You have enough.':'SHORT: build power plants.']},'openBuild()','Open Build');
rule('labor',/worker|job|employ|labou?r|unemploy/i,'Workers and jobs','Each building needs workers. If not enough people are ready, buildings produce less.',function(){return['Workers ready: '+Math.round(laborF()*100)+'%','Population: '+n(S.pop),'Health spending and population growth raise it.']},'popRules()','Population screen');
rule('pop',/popul|people|birth|citizen|growth|death|health|babies|funding/i,'Population','Population grows with food, low taxes, health funding and a clean environment. Hunger and war shrink it.',function(){return['Population: '+n(S.pop),'Change per day: '+sg(S.popDelta||0),'Food: '+(foodSurplus()>=0?'enough':'SHORT'),'Mood: '+Math.round(S.appr)+'%']},'popRules()','Population screen');
rule('odds',/win chance|odds|forecast|chance of|expected loss/i,'Battle forecast','The forecast runs the real battle formula many times with random luck, using your attack power, doctrine bonus and the defender army with its allies.',function(){const f=window.P3&&P3.forecast&&window.AT&&AT.iso?P3.forecast(AT.iso,AT.u):null;return f&&!f.none?['Win chance: '+Math.round(f.win*100)+'%','Your attack power: '+n(f.ap),'Their defence: '+n(f.def)+' (army x 1.25, x1.3 if allied)','Doctrine and tier bonus: +'+Math.round(rbonus('war')*100)+'%']:['Pick units first.']},'P3W.doctrine()','Army doctrine');
rule('army',/army|troop|infantry|soldier|tank|bomber|heli|warship|submarine|carrier|\bunits?\b|strength|military|power of|armed|cannon|apc|tier|doctrine/i,'Army power','Army power adds each unit times its strength. Readiness and morale scale it. Doctrine, research and your tier add a bonus. Upkeep is paid every day.',function(){const b=rbonus('war');return['Raw power: '+n(armyPower()),'Bonus: +'+Math.round(b*100)+'% (doctrine, research, tier'+(window.P3W?' '+P3.tierName():'')+')','Readiness x morale factor: '+Math.round((mod18?mod18():1)*100)+'%','Upkeep: -'+n(upkeep18())+' a day']},'openWar18()','War room');
rule('war',/exhaust|front|occup|war room|morale|readiness|reputation|casus|ceasefire|peace/i,'War state','Wars wear the country down. Exhaustion lowers mood and strength. Reputation falls if you attack without a reason.',function(){const w=w47(),b=w18();return['War exhaustion: '+Math.round(w.exh)+'%','Reputation: '+Math.round(w.rep),'Army loyalty: '+Math.round(w.loy)+'%','Readiness '+Math.round(b.ready)+'%, morale '+Math.round(b.morale)+'%','Wars now: '+w.wars.length]},'openWar47()','War room');
rule('rel',/relation|friend|hostile|trust|stance|attitude|embassy|alliance|ally|allies|pact|sanction|treaty|world view|seen by/i,'Relations','Relations move up with embassies, trade, pacts and alliances, and when you share religion and ideology. They fall with sanctions, attacks and broken treaties.',function(c,el){const i=ctxIso(c);if(!i||!CD[i])return['Relations are scored 0 to 100 per country.','Open a country to see its score.'];const f=fl(i),o=CD[i],m=CD[MY];return[o.name+': '+Math.round(S.rel[i]||0)+' of 100','Ideology: '+(o.ide===m.ide?'same (+)':'different (-)')+', religion: '+(o.rel===m.rel?'same (+)':'different (-)'),'Embassy '+(f.embassy?'yes (+)':'no')+', trade '+(f.trade?'yes (+)':'no')+', pact '+(f.pact?'yes (+)':'no')+', alliance '+(f.alliance?'yes (+)':'no'),f.sanction?'Sanctions in force (-)':'No sanctions']},'openEmbassy()','Diplomacy');
rule('raid',/raid|pirate|convoy|escort|loot/i,'Raid risk','Convoys at sea or through hostile land can be looted. Risk rises with distance and hostile neighbours and falls with a strong army and an escort.',function(){let r=0;try{r=raidProb(window.TR&&TR.iso||iso())}catch(e){}return['Risk now: '+Math.round(r*100)+'%','Your army power: '+n(armyPower()),'An escort removes the risk for that shipment.']},'openArmy()','Army');
rule('price',/price|buy|sell|contract|trade|deal|import|export|market|per ton|spread|seller|buyer|quantity/i,'Trade price','Price starts from the world price per ton, then changes with relations (friendly countries sell cheaper), a trade deal (-15%) and a buy/sell spread.',function(){let p=0;try{p=trPrice()}catch(e){}return['This deal: '+n(p)+' coins','Relations with the partner: '+(window.TR&&TR.iso&&S.rel[TR.iso]!==undefined?Math.round(S.rel[TR.iso]):'?'),'Delivery: '+(window.TR&&TR.iso?trDays()+' days':'?'),'Trade deal in force: '+(window.TR&&TR.iso&&fl(TR.iso).trade?'yes (-15%)':'no')]},'openTrade()','Trade');
rule('research',/research|lab|card|branch|tech|sawmill|\d+ ?d\.?$/i,'Research','Each card costs coins and days. Labs speed it up. Finished cards unlock buildings, units and bonuses.',function(){const r=S.rcur;return['Researched cards: '+(S.rdone||0),r?'Now: '+r.left+' of '+r.total+' days left':'The lab is idle','War bonus from research: +'+Math.round((rbonus('war')-0)*100)+'%']},'openResearch()','Research');
rule('prestige',/prestige|respect|fame|gems/i,'Prestige','Prestige is earned by goals, wins, achievements and wise choices. It buys speed-ups and shows respect.',function(){return['Prestige: '+n(S.gems||0),'It cannot be bought.']},'openRank29()','World ranking');
rule('rank',/rank|economy|top \d|place|leaderboard|score|survive|years|goal|earned/i,'World rank','Rank compares you with every country on economy, army and prestige.',function(){try{const r=RANK29.ranks();return['Economy: #'+r.eco.rank,'Army: #'+r.army.rank,'Prestige: #'+r.pre.rank]}catch(e){return['Open World ranking.']}},'openRank29()','World ranking');
rule('days',/day|arrive|march|ready in|left|duration|eta|build time|travel/i,'Time and days','Times count game days. Distance adds days. Logistics doctrine and research cut them. A day lasts a few real seconds at normal speed.',function(){return['Today: day '+S.day,'Speed: '+(S.speed?'x'+S.speed:'paused'),'Queue items: '+(S.q?S.q.length:0)]},'',''); 
rule('stock',/iron|wood|oil|steel|stone|cement|gold|uranium|rubber|rare|salt|water|resource|stock|material|goods|ton|made|used|\/ ?mo|concrete|armor|barrel|fuel|ammo|weapon|coal|gas|lumber|food ?proc|plastic|glass|copper|electronic|chemical|vehicle|machinery/i,'Materials','Mines and factories make materials every day. Nothing caps a store. Buildings and army use them.',function(){const d=pd();const lc=c.toLowerCase(),k=Object.keys(S.res).find(function(k){return lc.indexOf(String(window.RNAME&&RNAME[k]||k).toLowerCase())>=0});const L=k?[(window.RNAME&&RNAME[k]||k)+' in store: '+n(S.res[k]||0)+', change '+sg(d[k]||0)+' per day']:[];return L.concat(['Iron '+n(S.res.iron||0)+' ('+sg(d.iron||0)+'/day)','Wood '+n(S.res.wood||0)+' ('+sg(d.wood||0)+'/day)','Oil '+n(S.res.oil||0)+' ('+sg(d.oil||0)+'/day)','Made = produced by your buildings, Used = eaten by buildings, army and people. A store is capped by your storage.'])},'openRes(0)','Resources');
rule('civic',/environment|crime|culture|sport|religion|ideolog|area|capital/i,'National indicators','These indicators feed mood and birth rate. Funding and buildings change them.',function(){return['Open the country panel (tap your flag) to see each indicator with its cause.']},'openNation()','Country panel');
rule('gov',/level|coup|opposition|seat|minister|cabinet|leader|skill|loyalty|per level|law|faction|speech/i,'Government','Ministers raise a part of the economy per level. The opposition and coup risk grow when mood is low and the army is unhappy.',function(){const m=S.min||{};return['Mood: '+Math.round(S.appr)+'%','Opposition seats: '+Math.round(S.opp||0)+'%','Ministry levels: economy '+(m.eco||0)+', defence '+(m.def||0)+', foreign '+(m.for||0)+', health '+(m.hea||0)+', security '+(m.sec||0),'Low mood and long wars raise coup risk.']},'openGov()','Government');
rule('stars',/star/i,'Stars','Stars are your score for finished goals and captured territory.',function(){return['Stars: '+n(S.stars||0),'You get stars for goals, achievements and captured countries.']},'openRank29()','World ranking');
rule('build',/alternative|plant|mine\b|factory|farm|bakery|port\b|bank|barracks|building|build|lab\b|embassy|house|refinery|shipyard|school|hospital/i,'Buildings','Each building costs coins and materials and takes days to finish. Then it makes materials, jobs or power every day and uses workers and power.',function(){return['Coins in store: '+n(S.coins),'Buildings in the queue: '+(S.q?S.q.filter(function(q){return q.t==='build'}).length:0),'Power: '+(elecGen()>=elecUse()?'enough':'SHORT')+', workers ready '+Math.round(laborF()*100)+'%']},'openBuild()','Open Build');
function ctxText(el){let t='',e=el,k=0;while(e&&k<7){const x=(e.textContent||'').replace(/\s+/g,' ').trim();if(x.length>=3&&x.length<=90){const lab=X.clean(x);t=x;if(lab.length>=4&&/\d/.test(x)&&!/^(M|K|B| )+$/.test(lab))break}else if(x.length>90)break;e=e.parentElement;k++}return t}
X.clean=function(c){var m=(c||'').replace(/\bi\d+/g,' ').replace(/\d[\d.,]*\s?[kKmMbB%]?(?=[A-Za-z])/g,' ').match(/[A-Za-z][A-Za-z '&\-\/]{2,}/g)||[];m=m.map(function(x){return x.trim()}).filter(function(x){return x.length>2&&!/^(i|info|day|days)$/i.test(x)});m.sort(function(a,b){return b.length-a.length});return (m[0]||'').replace(/^[a-zA-Z]\s+/,'').replace(/\s+[a-zA-Z]$/,'').replace(/(Next|Prev)$/,'').trim()};

/* named items: exact data for a building, a research card, a ranking card or a goal */
function rn(o){return Object.keys(o||{}).map(function(k){return n(o[k])+' '+((RNAME&&RNAME[k])||k)}).join(', ')}
X.named=function(c,el){
 try{
 const dts=document.querySelectorAll('.dlg .bn span');const dt=((dts[dts.length-1]||{}).textContent||'');
 if(/World ranking/i.test(dt)&&el){
  const G=RANK29.goals(),g=G.find(function(g){const w=g.t.split(':')[1]||g.t;return c.indexOf(g.t)>=0||c.indexOf(w.trim().split(' ').slice(0,2).join(' '))>=0&&/have|reach|survive/i.test(c)});
  if(g)return{key:'goal',label:g.t,title:'Long-term goal',how:'Each goal pays +10 prestige once. The bar shows how far you are.',lines:['Goal: '+g.t,'Progress: '+g.s+' ('+Math.round(g.v*100)+'%)',g.ok?'Done.':'Not done yet.'],go:'',btn:''};
  const card=el.closest&&el.closest('[style*="flex:1"]');
  if(card){const tt=(card.textContent.match(/Economy|Army|Prestige/)||[''])[0],k={Economy:'eco',Army:'army',Prestige:'pre'}[tt];
   if(k){const r=RANK29.ranks()[k],nx=r.next?CD[r.next[0]].name:null;
    const how={eco:'Economy rank compares the size of every country\'s economy (income and production).',army:'Army rank compares total army power of every country.',pre:'Prestige rank compares your prestige with an estimate for every rival.'}[k];
    return{key:'rankcard',label:tt+' rank',title:tt+' rank',how:how,lines:['Your rank: #'+r.rank+' of '+r.of,'Your value: '+n(r.mine),nx?'Next above you: '+nx+' with '+n(r.next[1])+' (gap '+n(r.next[1]-r.mine)+')':'You are first.','Top three: '+r.top.map(function(i){return CD[i].name}).join(', ')],go:'',btn:''}}}
 }

 if(el&&/Instantly/.test(c)){const b=el.closest&&el.closest('.btn'),sub=b&&b.querySelector('.sub'),g=sub?parseInt((sub.textContent||'').replace(/[^\d]/g,''),10):NaN;
  return{key:'instant',label:'Instantly',title:'Instantly',how:'Instantly finishes the job at once and pays in prestige (the gem icon). The other button takes the days shown and costs no prestige. Prestige comes from goals and wins and cannot be bought, so spend it only when time matters.',lines:['Cost: '+(isFinite(g)?g+' prestige':'prestige'),'You have: '+n(S.gems||0)+' prestige',(isFinite(g)&&(S.gems||0)<g)?'You do not have enough prestige for this.':'You can afford it.'],go:'',btn:''}}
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
X.explain=function(el){
 let hlE=null;try{const cn=el.closest&&el.closest('#topin .cnt[data-tip]'),sc=!cn&&el.closest&&el.closest('#stat .sc');const E=['Prestige','Iron','Wood','Population','Treasury'],E2=['Power','Workers','Mood','Army'];if(cn){const i=+cn.getAttribute('data-tip');hlE=E[i]}else if(sc){const i=[].indexOf.call(sc.parentNode.children,sc);hlE=E2[i]}}catch(e){}
 const c=hlE||ctxText(el),own=(el.textContent||'').trim().slice(0,40),r=(hlE?null:X.named(c,el))||X.match(c);
 const num=(own.match(/[-+]?\d[\d.,]*\s?[kKmMbB%]?/)||c.match(/[-+]?\d[\d.,]*\s?[kKmMbB%]?/)||[''])[0];
 let lines;if(r){try{lines=Array.isArray(r.lines)?r.lines:r.lines(c,el)}catch(e){lines=['(values unavailable)']}}
 else lines=['This number is part of the screen "'+((document.querySelector('.dlg .bn span')||{}).textContent||'game')+'". It is computed from your current game state each day.','Tap a related label (money, mood, army, relations, price, research) for its full breakdown.'];
 const ar40=false;let rT=r&&r.title,rH=r&&r.how,rB=r&&r.btn;
 let h='<div style="font-size:12px;margin-bottom:4px">'+'You tapped: '+'<b>'+(hlE?hlE:(r&&r.label||X.clean(c)||X.clean(own)||'This number')).replace(/</g,'&lt;')+'</b>'+(num?' (<b>\u2066'+num.trim()+'\u2069</b>)':'')+'</div>'+(r?'<div style="font-size:12px;margin-bottom:4px">'+rH+'</div>':'')+'<div style="font-size:12px;font-weight:700">'+'Right now'+'</div>'+lines.map(function(x){return'<div style="font-size:12px;margin:1px 0">&bull; '+x+'</div>'}).join('');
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
document.addEventListener('click',function(e){if(X.swallow){X.swallow=0;e.stopPropagation();e.preventDefault();return}
 if(!X.mode)return;const t=e.target;if(!t||t.closest('#p3xbtn')||t.closest('#p3coach')||t.closest('.btn.green'))return;if(!t.closest||!(t.closest('.dlg')||t.closest('#top')||t.closest('#hudl')||t.closest('#stat')||t.closest('#fl')||t.closest('#f1')||t.closest('#f2')))return;
 e.stopPropagation();e.preventDefault();setMode(false);X.explain(t)},true);
let lp=null,lx=0,ly=0;
document.addEventListener('pointerdown',function(e){const t=e.target;if(!t.closest||!(t.closest('.dlg')||t.closest('#top')||t.closest('#hudl')||t.closest('#fl')||t.closest('#f1')||t.closest('#f2')))return;if(t.closest('#p3xbtn')||(t.closest('.btn')&&!(t.closest('.sub')&&/Instantly/.test(t.closest('.btn').textContent))))return;lx=e.clientX;ly=e.clientY;clearTimeout(lp);lp=setTimeout(function(){X.swallow=1;setTimeout(function(){X.swallow=0},900);X.explain(t)},600)},true);
['pointerup','pointercancel'].forEach(function(k){document.addEventListener(k,function(){clearTimeout(lp)},true)});
document.addEventListener('pointermove',function(e){if(Math.abs(e.clientX-lx)+Math.abs(e.clientY-ly)>12)clearTimeout(lp)},true);
P3.reg('explain','Explain a number','Tap "?" on the right, then any number: you get its live causes. Or long-press any number.',function(){closeModal();setMode(true)},function(){return R.length+' explanation rules'});
const _pc=pickCountry;pickCountry=function(){const r=_pc.apply(this,arguments);try{const b=document.querySelector('.dlg .bn');if(b&&!document.getElementById('p3cap')){const d=document.createElement('div');d.id='p3cap';d.style.cssText='font-size:11px;padding:2px 10px;opacity:.85;text-align:center';let m='?';try{m=n(RANK29.ranks().army.mine)}catch(e){}d.textContent='The number is each country\'s army power. Yours: '+m+'. Hold a row to see more.';;b.parentNode.insertBefore(d,b.nextSibling)}}catch(e){}return r};
X.rules=R;
/* ---- test ---- */
if(/^#p3t40/.test(location.hash)){setTimeout(async function(){const out={err:[],cov:{}};window.addEventListener('error',function(e){out.err.push(String(e.message))});
 try{P3.testGame('EGY');P3.st().tut={i:0,done:1};S.hoff=1;
  const labels=['Raid risk 12%','Income per day +45','Mood 62%','Tax rate 20%','Food 3.1k','Electricity consumption 1,848','Workers 100%','Population 100.8M','Army 2.5M','Win chance 72%','Relations with France 55','Price 1,200 coins','Research Sawmill 3 days','Prestige 440','Rank #11','Iron 13.5k','War exhaustion 12%','Contract price 840','Embassy 4 days','Production per day 5'];
  const miss=[];labels.forEach(function(l){const d=document.createElement('div');d.className='row';d.innerHTML='<span>'+l+'</span>';document.body.appendChild(d);const r=X.match(l);if(!r)miss.push(l);d.remove()});
  out.labels=labels.length;out.miss=miss;if(miss.length)out.err.push('unmatched: '+miss.join('; '));
  /* explain popup content */
  const d=document.createElement('div');d.className='row';d.innerHTML='<span>Mood</span><span>62%</span>';document.body.appendChild(d);const res=X.explain(d.children[1]);d.remove();
  out.key=res.key;if(res.key!=='mood')out.err.push('wrong rule '+res.key);if(!/Mood now/.test(document.body.innerText))out.err.push('popup missing live values');closeModal();
  /* real screens: share of numbers that get a specific rule */
  const scr={treasury:function(){openTreasury()},resources:function(){openRes(0)},build:function(){openBuild()},army:function(){openArmy()},gov:function(){openGov()},nation:function(){openNation()},war:function(){openWar47()},pop:function(){popRules()},embassy:function(){openEmbassy()},research:function(){openResearch()},rank:function(){openRank29()},trade:function(){openTrade()}};
  let tot=0,hit=0;const bad=[];Object.keys(scr).forEach(function(k){try{closeModal();closeMain();scr[k]();}catch(e){out.err.push(k+' open: '+e.message);return}
   const els=[...document.querySelectorAll('#fl *,#f1 *,#f2 *')].filter(function(e){return e.children.length===0&&/\d/.test(e.textContent||'')&&(e.textContent||'').length<30});
   let t=0,h=0;els.forEach(function(e){t++;const c=ctxText(e);if(X.match(c))h++;else if(k!=='resources'&&bad.length<30)bad.push(k+': '+c.slice(0,60))});out.cov[k]=t?Math.round(100*h/t)+'% of '+t:'0';tot+=t;hit+=h});
  closeModal();closeMain();out.coverage=tot?Math.round(100*hit/tot):0;out.unmatchedSample=bad;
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
