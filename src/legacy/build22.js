Object.keys(CD).forEach(iso=>{CD[iso].dep=depCalc22(iso)});CD.EGY.dep=['concrete','gold','oil','iron','rubber'];
/* build22.js: more buildings (Port, Bakery, Bank and others that already had art), trade needs a port or a land border */
(function(){
 const N=[
 {id:'bakery',cat:'f',n:'Bakery',cost:{concrete:800,wood:300},days:12,use:1,out:{food:500},start:30,info:'Fresh bread for the cities. Adds steady food.'},
 {id:'foodproc',cat:'f',n:'Food Processing Plant',cost:{concrete:2200,iron:600},days:22,use:2,out:{food:900},start:8,info:'Turns crops into packed food. A big food boost.'},
 {id:'meat',cat:'f',n:'Meat Plant',cost:{concrete:1800,iron:500},days:20,use:2,out:{food:600},start:6,info:'Processes meat and dairy for the market.'},
 {id:'sugar',cat:'f',n:'Sugar Mill',cost:{concrete:1200,wood:500},days:16,use:1,out:{food:350},start:3,info:'Presses cane and beet into sugar.'},
 {id:'refinery',cat:'m',n:'Oil Refinery',cost:{concrete:4500,iron:1800},days:38,use:9,out:{coins:40},start:4,info:'Refines crude oil into fuel for sale.'},
 {id:'bank',cat:'x',n:'Bank',cost:{concrete:2000,iron:400,rare:5},days:20,use:2,out:{coins:40},start:6,info:'Credit and savings. Adds steady coin income.'},
 {id:'port',cat:'x',n:'Port',cost:{concrete:5000,iron:1500},days:30,use:3,out:{coins:25},start:0,info:'Lets you trade by sea with any country that has a coast.'},
 {id:'shipyard',cat:'x',n:'Shipyard',cost:{concrete:4500,iron:2200},days:35,use:6,out:{coins:15},start:0,info:'Builds and repairs ships. Needs a coast.'},
 {id:'railhub',cat:'x',n:'Rail Hub',cost:{concrete:3500,iron:1200},days:28,use:4,out:{coins:15},start:3,info:'Moves goods by train. Small steady income.'},
 {id:'lab',cat:'x',n:'Research Lab',cost:{concrete:3000,iron:800,rare:10},days:25,use:5,start:2,info:'Each lab makes research about 3% faster, up to 30%.'},
 {id:'barracks',cat:'x',n:'Barracks',cost:{concrete:2500,wood:400},days:20,use:2,start:10,info:'Each barracks trains 25 new soldiers a day.'},
 {id:'airbase',cat:'x',n:'Air Base',cost:{concrete:6000,iron:2500},days:40,use:6,start:2,info:'Each air base adds one helicopter every 10 days.'},
 {id:'embassy',cat:'x',n:'Embassy Quarter',cost:{concrete:2500,wood:600},days:25,use:2,start:4,info:'Slowly improves your standing with every country.'}];
 N.forEach(b=>{if(!BYID[b.id]){BLD.push(b);BYID[b.id]=b}});
 if(!CATS.some(c=>c[0]==='x'))CATS.push(['x','tradeship']);
 const LL=new Set('AFG AND ARM AUT AZE BLR BTN BOL BWA BDI CAF TCD CZE SWZ ETH HUN KAZ XKX KGZ LAO LSO LIE LUX MWI MLI MDA MNG NPL MKD NER PRY RWA SMR SRB SVK SSD CHE TJK UGA UZB VAT ZMB ZWE'.split(' '));
 window.LL22=LL;
 function ens(){try{BLD.forEach(b=>{if(S.bcnt&&typeof S.bcnt[b.id]!=='number')S.bcnt[b.id]=0;if(S.bq&&typeof S.bq[b.id]!=='number')S.bq[b.id]=0})}catch(e){}}
 window.ensB22=ens;
 const _td=tickDay;tickDay=function(){ens();if(!S.over&&MY){try{const c=S.bcnt;if(S.rcur&&c.lab)S.rcur.left-=Math.min(.3,.03*c.lab);if(S.rcur2&&c.lab)S.rcur2.left-=Math.min(.3,.03*c.lab);if(c.barracks)S.units.inf+=25*c.barracks;if(c.airbase&&S.day%10===0)S.units.heli+=c.airbase;if(c.embassy){const g=Math.min(.04,.004*c.embassy);for(const i in CD){if(i!==MY&&!S.cap[i]&&S.rel[i]!==undefined)S.rel[i]=Math.min(100,S.rel[i]+g)}}}catch(e){}}_td()};
 const _bb=beginGame;beginGame=function(){const r=_bb.apply(this,arguments);try{ens();const lock=LL.has(MY);if(!lock&&!S.bcnt.port)S.bcnt.port=2;if(lock){S.bcnt.port=0;S.bcnt.shipyard=0}}catch(e){}return r};
 const _bl=blocked15;blocked15=function(iso){const w=_bl(iso);if(w)return w;try{const adj=((window.ADJ22||{})[MY]||[]).includes(iso);if(adj)return '';ens();if(!S.bcnt.port)return 'Needs a port or a land border. Build a Port.';if(LL.has(iso))return CD[iso].name+' has no coast and no land border with you.'}catch(e){}return ''};
 const _db=doBuild;doBuild=function(){try{const id=BM&&BM.id;if((id==='port'||id==='shipyard')&&LL.has(MY)){toast('Your country has no coast.');return}}catch(e){}return _db.apply(this,arguments)};
})();
if(location.hash==='#bld22')setTimeout(()=>{try{const out={};const run=k=>{S.name='T';S.pick=false;beginGame(k);closeModal();ensB22();const m0=toast;const msgs=[];toast=function(t){msgs.push(t)};const r={n:BLD.length,port:S.bcnt.port,adjUSA:blocked15('USA'),adjLBY:blocked15('LBY'),jpnUSA:blocked15('USA')};if(k==='EGY'){S.bcnt.port=0;r.egyNoPortFar=blocked15('JPN');S.bcnt.port=1;r.egyPortFar=blocked15('JPN');r.egyPortLL=blocked15('ETH')}S.coins=1e9;for(const x in S.res)if(typeof S.res[x]==='number')S.res[x]=1e8;BM={id:'bank',q:1};doBuild(0);for(let i=0;i<31;i++)tickDay();r.bank=S.bcnt.bank;r.coinsOK=!isNaN(S.coins);r.nan=JSON.stringify(S.bcnt).includes('null');toast=m0;return r};out.EGY=run('EGY');out.JPN=run('JPN');out.CHE=run('CHE');const pre=document.createElement('pre');pre.textContent='BLD22 '+JSON.stringify(out);document.body.appendChild(pre)}catch(e){document.body.innerHTML='<pre>BLD22ERR '+e+'</pre>'}},1500);
