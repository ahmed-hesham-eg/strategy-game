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
LB.e({id:'lb_bread',cat:'economy',w:2,cd:70,
 when:function(x){return x.fpct<60&&x.appr<72},
 c:function(x){return 'Your food stock is at '+x.fpct+'% of its peak and mood is '+r0(x.appr)+'%.'},
 t:'Bread prices jump',x:'Bakeries in the big cities have raised the price of bread twice this month. Queues form before dawn and the mood in the poor districts is turning.',
 opts:[{t:'Subsidize bread',cost:{coins:.04},fx:{appr:+3},log:'You subsidized bread.'},
       {t:'Import grain',cost:{coins:.06},fx:{res:{food:+0.2},appr:+1},log:'You imported grain to calm the bakeries.'},
       {t:'Wait it out',fx:{appr:-3},log:'You left the bread price alone.'}]});

LB.e({id:'lb_invest',cat:'economy',w:1.5,cd:90,
 when:function(x){return x.pt&&x.days>50&&x.rel(x.pt)>35&&!fl('lb_invest')},
 c:function(x){return (isFinite(x.days)?'The treasury covers '+r0(x.days)+' days and':'The treasury does not run out at today\'s income and')+' relations with '+nmE(x.pt)+' stand at '+r0(x.rel(x.pt))+'.'},
 t:'{patron} wants a stake in your ports',x:'A fund from {patron} offers to buy a share of your ports. The money would come at once, but the fund wants a seat on the board.',
 opts:[{t:'Sell the stake',fx:{coins:+0.12,appr:-2,rel:{patron:+3},flag:'lb_invest'},log:'You sold a stake in the ports to {patron}.'},
       {t:'Offer a smaller stake',fx:{coins:+0.05,rel:{patron:+1}},log:'You sold a small stake in the ports.'},
       {t:'Decline',fx:{prestige:+1,appr:+1},log:'You kept the ports in national hands.'}]});

LB.e({id:'lb_windfall',cat:'economy',w:1.5,cd:80,
 when:function(x){return x.days>110},
 c:function(x){return (isFinite(x.days)?'The treasury covers '+r0(x.days)+' days of spending':'The treasury does not run out at today\'s income')+', well above a safe cushion.'},
 t:'A surplus after a strong quarter',x:'The finance ministry reports more money than the budget needs. Every ministry already has a plan for it.',
 opts:[{t:'Cut taxes',fx:{taxr:-2,appr:+3},log:'You cut taxes from the surplus.'},
       {t:'Fund schools and clinics',cost:{coins:.06},fx:{min:{edu:+1,hea:+1},appr:+1},log:'You spent the surplus on schools and clinics.'},
       {t:'Keep it in reserve',fx:{prestige:+1},log:'You kept the surplus in reserve.'}]});

LB.e({id:'lb_taxcheat',cat:'economy',w:1.5,cd:70,
 when:function(x){return x.tax>=24&&x.days<60},
 c:function(x){return 'The tax rate is '+r0(x.tax)+'% and '+(isFinite(x.days)?'the treasury covers only '+r0(x.days)+' days':'the treasury does not run out at today\'s income')+'.'},
 t:'Big firms pay less than shops',x:'The revenue office finds that large companies pay a smaller share of their profit than the corner shops do.',
 opts:[{t:'Audit the big firms',fx:{coins:+0.06,appr:+1},log:'You ordered audits of the big firms.'},
       {t:'Raise rates on everyone',fx:{taxr:+2,appr:-3},log:'You raised the tax rate on everyone.'},
       {t:'Leave it',log:'You left the tax system as it was.'}]});

LB.e({id:'lb_youth',cat:'politics',w:2,cd:70,
 when:function(x){return x.appr<62&&x.opp>40},
 c:function(x){return 'Mood is '+r0(x.appr)+'% and the opposition holds '+r0(x.opp)+' points.'},
 t:'Graduates write an open letter',x:'Thousands of graduates have no work. Their letter is read in every café, and the opposition has offered to carry it to parliament.',
 opts:[{t:'Launch a jobs programme',cost:{coins:.05},fx:{appr:+4},log:'You launched a jobs programme for graduates.'},
       {t:'Open army recruitment',cost:{coins:.03},fx:{army:+0.02,appr:+1},log:'You opened army recruitment to graduates.'},
       {t:'Dismiss the letter',fx:{appr:-3,opp:+2},log:'You dismissed the graduates\' letter.'}]});

LB.e({id:'lb_arrears',cat:'military',w:2,cd:60,
 when:function(x){return x.loy<58},
 c:function(x){return 'Army loyalty is '+r0(x.loy)+' out of 100.'},
 t:'The barracks report unpaid allowances',x:'A colonel tells your office that his men sell their boots to feed their families. Other units are asking if the same is true for them.',
 opts:[{t:'Pay the arrears',cost:{coins:.05},fx:{loy:+8},log:'You paid the army its arrears.'},
       {t:'Promise payment next month',fx:{loy:+2},log:'You promised the army its pay next month.'},
       {t:'Ignore it',fx:{loy:-6},log:'You ignored the army\'s complaint about pay.'}]});

LB.e({id:'lb_vets',cat:'military',w:1.5,cd:80,
 when:function(x){return x.exh>=15||x.atWar},
 c:function(x){return (x.atWar?'Your country is at war and w':'W')+'ar exhaustion stands at '+r0(x.exh)+'.'},
 t:'Veterans march on the ministry',x:'Wounded soldiers and widows gather outside the defence ministry. They ask for pensions that were promised before the fighting began.',
 opts:[{t:'Pay the pensions',cost:{coins:.04},fx:{loy:+4,appr:+2},log:'You paid the veterans\' pensions.'},
       {t:'Offer land instead',fx:{appr:+1,loy:+1},log:'You offered the veterans land instead of pensions.'},
       {t:'Refuse',fx:{appr:-3,loy:-3},log:'You refused the veterans\' demands.'}]});

LB.e({id:'lb_spyplane',cat:'military',w:2,cd:70,
 when:function(x){return x.rv&&x.ra>0.8&&x.rel(x.rv)<35},
 c:function(x){return nmE(x.rv)+'\'s army is '+ratio(x)+' times yours and relations stand at '+r0(x.rel(x.rv))+'.'},
 t:'{rival} flies along your coast',x:'Surveillance aircraft from {rival} have followed your coastline for three days. Your air force asks for orders.',
 opts:[{t:'Protest formally',fx:{rel:{rival:-2},prestige:+1},log:'You protested the {rival} flights.'},
       {t:'Open quiet talks',cost:{coins:.02},fx:{rel:{rival:+4}},log:'You opened quiet talks with {rival}.'},
       {t:'Raise the alert',fx:{army:+0.01,rel:{rival:-4}},log:'You raised the alert along the coast.'}]});

LB.e({id:'lb_defector',cat:'military',w:1.5,cd:90,
 when:function(x){return x.rv&&x.ra>1.05},
 c:function(x){return nmE(x.rv)+'\'s army is '+ratio(x)+' times yours.'},
 t:'A colonel from {rival} crosses the line',x:'An officer from {rival} reached your border post at night with maps of his army\'s positions. He asks for protection.',
 opts:[{t:'Grant him asylum',fx:{rel:{rival:-5},army:+0.01,prestige:+1},log:'You gave asylum to an officer from {rival}.'},
       {t:'Hand him back',fx:{rel:{rival:+3},prestige:-1},log:'You handed the officer back to {rival}.'},
       {t:'Hold him quietly',fx:{rel:{rival:-1},army:+0.005},log:'You held the officer without announcing it.'}]});

LB.e({id:'lb_transit',cat:'diplomacy',w:1.5,cd:60,
 when:function(x){return x.nb&&x.rel(x.nb)>15},
 c:function(x){return 'Relations with '+nmE(x.nb)+' stand at '+r0(x.rel(x.nb))+'.'},
 t:'{nb} asks to move supplies through your land',x:'{nb} wants to send trucks of relief goods across your territory to a third country. The route saves it two weeks.',
 opts:[{t:'Grant free transit',fx:{rel:{nb:+6},prestige:+1},log:'You allowed {nb} free transit.'},
       {t:'Charge a toll',fx:{coins:+0.03,rel:{nb:+1}},log:'You allowed {nb} to cross for a toll.'},
       {t:'Refuse',fx:{rel:{nb:-3}},log:'You refused {nb} transit.'}]});

LB.e({id:'lb_refugees',cat:'diplomacy',w:2,cd:80,
 when:function(x){return x.warNear&&x.nb},
 c:function(x){return 'There is a war near your borders and mood stands at '+r0(x.appr)+'%.'},
 t:'Families flee the fighting near {nb}',x:'Families from the war zone are gathering at your border crossings. Local towns are divided on what to do.',
 opts:[{t:'Open the border',cost:{coins:.03},fx:{pop:+0.01,appr:-2,prestige:+2},log:'You opened the border to families fleeing the war.'},
       {t:'Camps near the border only',cost:{coins:.02},fx:{prestige:+1},log:'You set up camps near the border.'},
       {t:'Close the border',fx:{rel:{nb:-3},appr:+1},log:'You closed the border to refugees.'}]});

LB.e({id:'lb_donor',cat:'health',w:1.5,cd:90,
 when:function(x){return x.days>35&&x.appr>45},
 c:function(x){return (isFinite(x.days)?'The treasury covers '+r0(x.days)+' days':'The treasury does not run out at today\'s income')+', enough to match a gift.'},
 t:'A foundation offers to build a university',x:'A foundation will pay for a new university if the state matches its gift. The ministry says the site is ready.',
 opts:[{t:'Match the gift',cost:{coins:.06},fx:{min:{edu:+1},appr:+1,prestige:+1},log:'You matched the foundation\'s gift for a university.'},
       {t:'Accept a smaller gift',cost:{coins:.02},fx:{prestige:+1},log:'You took a smaller gift for a college.'},
       {t:'Decline',log:'You declined the foundation\'s offer.'}]});

LB.e({id:'lb_fever',cat:'health',w:1.5,cd:70,
 when:function(x){return x.appr<70&&x.day>30&&x.hea<=2},
 c:function(x){return 'The health ministry stands at level '+r0(x.hea)+' and mood is '+r0(x.appr)+'%.'},
 t:'A fever spreads in the crowded districts',x:'Clinics in the old districts are full by noon. Doctors say it will reach the rest of the city within weeks.',
 opts:[{t:'Open field hospitals',cost:{coins:.06},fx:{min:{hea:+1},appr:+2},log:'You opened field hospitals.'},
       {t:'Quarantine the districts',fx:{min:{hea:+1},appr:-2},log:'You put the affected districts under quarantine.'},
       {t:'Wait and watch',fx:{appr:-4,pop:-0.01},log:'You waited while the fever spread.'}]});

LB.e({id:'lb_inquiry',cat:'media',w:2,cd:70,
 when:function(x){return x.opp>50&&x.appr<62},
 c:function(x){return 'The opposition holds '+r0(x.opp)+' points and mood is '+r0(x.appr)+'%.'},
 t:'A paper prints the contract figures',x:'A newspaper prints how state contracts were awarded. It names no one, but the whole capital is asking questions.',
 opts:[{t:'Open an inquiry',fx:{appr:+2,prestige:+1,opp:-1},log:'You opened an inquiry into state contracts.'},
       {t:'Press the editor',fx:{appr:-3,opp:-2},log:'You pressed the editor to stop.'},
       {t:'Say nothing',fx:{opp:+2},log:'You said nothing about the contract story.'}]});

LB.e({id:'lb_broadcast',cat:'media',w:1.5,cd:80,
 when:function(x){return x.rv&&x.rel(x.rv)<28},
 c:function(x){return 'Relations with '+nmE(x.rv)+' stand at '+r0(x.rel(x.rv))+'.'},
 t:'{rival} starts a programme about you',x:'State television in {rival} has begun a daily programme in your language that mocks your government. Ratings are high.',
 opts:[{t:'Jam the signal',fx:{rel:{rival:-3},appr:+1},log:'You jammed the {rival} broadcast.'},
       {t:'Answer with your own programme',cost:{coins:.02},fx:{prestige:+1},log:'You answered with your own programme.'},
       {t:'Ignore it',fx:{appr:-1},log:'You ignored the {rival} programme.'}]});

LB.e({id:'lb_quake',cat:'disaster',w:1,cd:100,
 when:function(x){return x.nb&&x.days>30},
 c:function(x){return (isFinite(x.days)?'The treasury covers '+r0(x.days)+' days and':'The treasury does not run out at today\'s income and')+' relations with '+nmE(x.nb)+' stand at '+r0(x.rel(x.nb))+'.'},
 t:'An earthquake strikes {nb}',x:'A quake hit {nb} overnight. Whole streets are down, and its government has asked the world for rescuers and supplies.',
 opts:[{t:'Send aid and rescuers',cost:{coins:.04},fx:{rel:{nb:+8},prestige:+2},log:'You sent aid and rescuers to {nb}.'},
       {t:'Send rescuers only',cost:{coins:.01},fx:{rel:{nb:+3}},log:'You sent rescuers to {nb}.'},
       {t:'Stay out of it',fx:{prestige:-1},log:'You stayed out of the {nb} disaster.'}]});

LB.e({id:'lb_mine',cat:'disaster',w:2,cd:60,
 when:function(x){return !!x.rs},
 c:function(x){return 'Your '+resE(x.rs)+' stock is at '+x.rpct(x.rs)+'% of its peak, so sites are running extra shifts.'},
 t:'A collapse at an overworked site',x:'A shaft caved in at a site working extra shifts to keep {res} flowing. Rescuers are digging and families wait at the gate.',
 opts:[{t:'Tighten the safety rules',cost:{coins:.04},fx:{appr:+2},log:'You tightened safety rules after the collapse.'},
       {t:'Pay compensation',cost:{coins:.02},fx:{appr:+1},log:'You paid compensation to the families.'},
       {t:'Deny blame',fx:{appr:-3,prestige:-1},log:'You denied blame for the collapse.'}]});

LB.e({id:'lb_fair',cat:'diplomacy',w:1.5,cd:90,
 when:function(x){return x.pt&&x.rel(x.pt)>45},
 c:function(x){return 'Relations with '+nmE(x.pt)+' stand at '+r0(x.rel(x.pt))+'.'},
 t:'{patron} invites you to its trade fair',x:'{patron} asks you to open its national trade fair. Cameras will be there, and so will your rivals\' envoys.',
 opts:[{t:'Attend in person',cost:{coins:.02},fx:{prestige:+2,rel:{patron:+3}},log:'You opened the trade fair in {patron}.'},
       {t:'Send a deputy',fx:{prestige:+1},log:'You sent a deputy to the {patron} trade fair.'},
       {t:'Decline politely',fx:{rel:{patron:-1}},log:'You declined the {patron} trade fair.'}]});

LB.e({id:'lb_rally',cat:'politics',w:2,cd:60,
 when:function(x){return x.opp>55},
 c:function(x){return 'The opposition holds '+r0(x.opp)+' points.'},
 t:'The opposition asks to march',x:'The opposition has asked for permission to march on the main square on Friday. Both sides say they want it peaceful.',
 opts:[{t:'Allow the march',fx:{appr:+1,opp:+1,prestige:+1},log:'You allowed the opposition march.'},
       {t:'Ban it',fx:{appr:-3,opp:-2},log:'You banned the opposition march.'},
       {t:'Meet the organisers',cost:{coins:.01},fx:{prestige:+1,opp:-2},log:'You met the march organisers.'}]});

LB.e({id:'lb_power',cat:'energy',w:1.5,cd:70,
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
  EV.push({id:d.id,cat:d.cat,lib:1,title:d.t,text:EN_WHY+'{why}<br>'+d.x,when:{custom:function(c){try{return !!d.when(LB.cx(c))}catch(e){return false}}},
   weight:(d.w||1)*3,cooldown:d.cd||60,adv:d.adv||{},opts:d.opts.map(function(o){const q={t:o.t,log:o.log};if(o.cost)q.cost=o.cost;if(o.fx)q.fx=o.fx;return q})})})};
LB.arInstall=function(){};
LB.reg();LB.arInstall();

/* the cause words bound at draw time: both languages are stored, so a card keeps its numbers when the language flips */
const _t0=tok10;
tok10=function(t,tk){if(tk&&tk.whyE!==undefined&&typeof t==='string'&&t.indexOf('{why}')>=0){t=t.replace(/\{why\}/g,tk.whyE)}return _t0.apply(this,arguments)};
/* resolved strings (names filled in) are kept in both languages, so news, toast, chronicle and journal lines made in one language read right after a switch */
LB.bind=function(d,tk){};
const _pe=pickEvent10;
pickEvent10=function(){const it=_pe.apply(this,arguments);try{const d=it&&LB.byId(it.id);if(d){const x=LB.cx();
  it.tk.whyE=d.c(x);if(x.rs)it.tk.res=x.rs;LB.bind(d,it.tk)}}catch(e){console.log('lb pick',e)}return it};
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
