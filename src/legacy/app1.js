window.FLAGS98=window.FLAGS98||{depositTag:false};/* additions parked behind flags: set depositTag true to bring back the red No deposit tag on build cards (not in MA 3) */
const ISTEST=/^#(p3t|eco22|tiles22|arcov22|bld22|start22|res22|pins22|flow|sim|multi|audit|selftest|demo|starttest|day|t[0-9]|s[0-9]|st_|z_|ico22|pf12|trd5|f7probe|ref4|unl22|menu22|bar22|next23|dec24|grow25|lead26|tens27|away27|rank29|snd30|adv31|pop32|emb33|st34|vic35|res36|rel37|bc38|start41|dev42|char43|ai44|war47|nuc46|stab49|pol410|reg411|sim412|rush50|play1y|icons|bsheet|dbg|svt|sc9|dip40|dip41|dip42|dip43|leak9|dip44)/.test(location.hash);
/* ================= DATA ================= */
const $=s=>document.querySelector(s);
const SEA=[['MEDITERRANEAN',17,34.2],['ATLANTIC OCEAN',-38,30],['PACIFIC OCEAN',-150,25],['INDIAN OCEAN',78,-12],['ARABIAN SEA',65,16],['CARIBBEAN SEA',-76,15],['GULF OF MEXICO',-90,25],['NORTH SEA',3,56],['BLACK SEA',34,43],['RED SEA',38,21],['SOUTH CHINA SEA',113,13],['BAY OF BENGAL',89,14],['ARCTIC OCEAN',-30,78],['SEA OF JAPAN',134,40],['SOUTHERN OCEAN',20,-52],['TASMAN SEA',160,-38],['NORWEGIAN SEA',2,68],['HUDSON BAY',-85,60]];
function mproj(lon,lat){lat=Math.max(-58,Math.min(83,lat));const y=Math.log(Math.tan(Math.PI/4+lat*Math.PI/360))*180/Math.PI;return[(lon+180)*20,(135-y)*20]}
function minv(x,y){const lon=x/20-180;const yy=135-y/20;const lat=(2*Math.atan(Math.exp(yy*Math.PI/180))-Math.PI/2)*180/Math.PI;return[lon,lat]}
const NAMEFIX={'United States of America':'UNITED STATES','Democratic Republic of the Congo':'D.R. CONGO','Republic of the Congo':'CONGO','United Republic of Tanzania':'TANZANIA','Central African Republic':'C.A.R.','United Arab Emirates':'UAE','Russian Federation':'RUSSIA','South Africa':'SOUTH AFRICA','Saudi Arabia':'SAUDI ARABIA','South Sudan':'SOUTH SUDAN','Burkina Faso':'BURKINA FASO','Ivory Coast':'IVORY COAST','Papua New Guinea':'PAPUA N.G.','Bosnia and Herzegovina':'BOSNIA'};
const RELI=['Islam','Christianity','Hinduism','Buddhism'];
const CD={};
(function(){
  const rows=window.CTXT.trim().split('\n');
  rows.forEach(r=>{const p=r.split('|');CD[p[0]]={iso:p[0],cap:p[1],pop:+p[2]*1e6,army:+p[3]*1e6,rel:p[4]||'',ide:p[5]||'',flag:p[6]||''}});
  window.MAP.forEach(m=>{
    let c=CD[m.id];const h=hash(m.id);const [lon,lat]=minv(m.cx,m.cy);
    if(!c){const POPFIX={NRU:[0.012e6,1e3],SYC:[0.121354e6],ZMB:[20.6e6,100e3],TGO:[9.0e6,40e3],TJK:[10.1e6,100e3],SGP:[5.9e6,150e3],RWA:[14.3e6,60e3],NPL:[30.5e6,150e3],HUN:[9.6e6,300e3],AUT:[9.1e6,200e3],CYP:[1.3e6,20e3],CYN:[0.4e6,10e3],CPV:[0.6e6,10e3],PRI:[3.2e6,15e3],GUM:[0.17e6,5e3],MNP:[0.05e6,2e3],CYM:[0.07e6,2e3],AIA:[0.015e6,1e3],WLF:[0.011e6,1e3],SHN:[0.006e6,1e3],NIU:[0.002e6,1e3],IOT:[0.004e6,1e3],'-99':[6.0e6,20000],ABW:[.107e6,1000],ALB:[2.4e6,10000],ALD:[.03e6,1000],AND:[.08e6,1000],ARM:[3.0e6,45000],ASM:[.044e6,1000],ATC:[.0005e6,1000],ATF:[.0005e6,1000],ATG:[.1e6,1000],AZE:[10.2e6,130000],BDI:[13.2e6,30000],BEL:[11.8e6,25000],BEN:[14.5e6,12000],BFA:[23.5e6,11000],BGR:[6.4e6,37000],BHR:[1.5e6,8000],BHS:[.4e6,3000],BIH:[3.2e6,10000],BLM:[.01e6,1000],BLZ:[.41e6,3000],BMU:[.064e6,1000],BRB:[.28e6,1000],BRN:[.46e6,3000],BTN:[.79e6,3000],BWA:[2.7e6,9000],CHE:[8.9e6,20000],CIV:[31.9e6,25000],COG:[6.2e6,10000],COK:[.017e6,1000],COM:[.85e6,3000],CRI:[5.2e6,2000],'CS-KM':[1.6e6,5000],CUW:[.15e6,1000],DJI:[1.2e6,10000],DMA:[.07e6,1000],CZE:[10.9e6,25000],DNK:[6.0e6,15000],DOM:[11.4e6,56000],ECU:[18.1e6,40000],ERI:[3.5e6,200000],ESH:[.6e6,3000],EST:[1.4e6,7000],FJI:[.93e6,3000],FLK:[.004e6,1000],FRO:[.054e6,1000],FSM:[.11e6,1000],GAB:[2.5e6,10000],GEO:[3.7e6,20000],GGY:[.067e6,1000],GIN:[14.4e6,15000],GMB:[2.8e6,10000],GNB:[2.2e6,10000],GNQ:[1.8e6,10000],GRD:[.12e6,1000],GRL:[.057e6,1000],GTM:[18.4e6,20000],GUF:[.3e6,3000],GUY:[.83e6,3000],HKG:[7.5e6,10000],HMD:[.0005e6,1000],HND:[10.8e6,15000],HRV:[3.8e6,15000],HTI:[11.9e6,50000],IMN:[.085e6,1000],IOA:[.0006e6,1000],IRL:[5.3e6,9000],ISL:[.39e6,3000],JAM:[2.8e6,4000],JEY:[.1e6,1000],KAS:[.0005e6,1000],KGZ:[7.2e6,10000],KHM:[17.6e6,124000],KIR:[.13e6,1000],KNA:[.05e6,1000],KWT:[4.9e6,17000],LAO:[7.7e6,29000],LBR:[5.5e6,20000],LCA:[.18e6,1000],LIE:[.04e6,1000],LKA:[22.0e6,200000],LSO:[2.3e6,10000],LTU:[2.9e6,20000],LUX:[.67e6,3000],LVA:[1.9e6,7000],MAC:[.69e6,3000],MAF:[.03e6,1000],MCO:[.04e6,1000],MDA:[2.4e6,7000],MDG:[31.2e6,14000],MDV:[.53e6,3000],MHL:[.04e6,1000],MKD:[1.8e6,8000],MLT:[.54e6,2000],MNE:[.62e6,2000],MOZ:[34.6e6,11000],MRT:[5.2e6,15000],MSR:[.004e6,1000],MUS:[1.26e6,10000],MWI:[21.7e6,10000],NAM:[3.0e6,10000],NCL:[.27e6,1000],NFK:[.0022e6,1000],NIC:[7.0e6,12000],NLD:[17.9e6,35000],PAN:[4.5e6,20000],PCN:[.0005e6,1000],PLW:[.018e6,1000],PNG:[10.3e6,4000],PRT:[10.5e6,27000],PRY:[6.9e6,10000],PSE:[5.5e6,20000],PYF:[.28e6,1000],QAT:[2.8e6,12000],SEN:[18.4e6,14000],SGS:[.0005e6,1000],SLB:[.74e6,3000],SLE:[8.6e6,10000],SLV:[6.3e6,25000],SMR:[.034e6,1000],SPM:[.006e6,1000],SRB:[6.6e6,28000],STP:[.23e6,1000],SUR:[.63e6,3000],SVK:[5.4e6,15000],SVN:[2.1e6,7000],SWZ:[1.2e6,10000],SXM:[.04e6,1000],TCA:[.046e6,1000],TKM:[7.4e6,36000],TLS:[1.4e6,2000],TON:[.1e6,1000],TTO:[1.4e6,4000],TWN:[23.4e6,170000],UGA:[50.0e6,45000],URY:[3.4e6,20000],VCT:[.1e6,1000],VGB:[.04e6,1000],VIR:[.1e6,1000],VUT:[.33e6,3000],WSM:[.22e6,1000],ZWE:[16.6e6,29000]};const PFX=POPFIX[m.id];const pop=PFX?PFX[0]:Math.max(0.3e6,Math.round(m.a/9000)*1e5+h%30*1e5);const rel=(lon>-20&&lon<65&&lat<35&&lat>5)?'Islam':(lon>65&&lon<145&&lat>-10)?'Buddhism':(lat<-5&&lon<-30)?'Catholicism':(lon<-60?'Catholicism':'Christianity');
      c=CD[m.id]={iso:m.id,cap:m.n,pop,army:(PFX&&PFX[1]!=null)?PFX[1]:Math.max(2e4,Math.round(pop*0.0045/1e4)*1e4),rel,ide:['Democracy','Authoritarian','Conservatism','Socialism','Monarchy'][h%5],flag:genFlag(m.id),minor:true}}
    if(c&&!c.rel)c.rel=(lon>-20&&lon<65&&lat<35&&lat>5)?'Islam':(lon>65&&lon<145&&lat>-10)?'Buddhism':(lat<-5&&lon<-30)?'Catholicism':(lon<-60?'Catholicism':'Christianity');
    if(c&&!c.ide)c.ide=['Democracy','Authoritarian','Conservatism','Socialism','Monarchy'][h%5];
    if(c&&!c.flag)c.flag=genFlag(m.id);
    c.n=NAMEFIX[m.n]||m.n.toUpperCase();c.name=m.n==='United States of America'?'United States':m.n;m.c=c;c.m=m;c.lon=lon;c.lat=lat;
    c.coins=Math.round(c.pop*0.01);c.votes=Math.round(Math.sqrt(c.pop/1e6)*4.8)||1;c.attr=Math.round(c.pop/1e6*0.675)||1;
    c.dep=[];
  });
})();
/* real deposits from STOCK22 production (source: national statistics via the data22 build); thresholds mark meaningful output; computed once STOCK22 loads */
function depCalc22(iso){const d=[];const st=(window.STOCK22||{})[iso]||{};if(st.cementP>5e5)d.push('concrete');if(st.goldP>3)d.push('gold');if(st.oilP>10)d.push('oil');if(st.ironP>5e5)d.push('iron');if(st.rubberP>1e4)d.push('rubber');if(st.woodP>1e6)d.push('wood');if(st.rareP>50)d.push('rare');if(st.uraniumP>50)d.push('uranium');return d}
function hash(s){let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))>>>0;return h}
const REL0={CAN:73,EGY:47,GBR:80,MEX:55,RUS:18,CHN:32,PRK:5,IRN:10,FRA:70,DEU:72,ISR:78,SAU:60,JPN:82,KOR:80,AUS:82,IND:55,TUR:45,BRA:58,ITA:70,ESP:66,POL:64,UKR:75,CUB:12,VEN:20,SYR:15,IRQ:35,AFG:12,LBY:30};
const NUKERS=['RUS','CHN','GBR','FRA','IND','PAK','PRK','ISR'];
let MY='USA';
const RES=[['wood','Wood'],['concrete','Concrete'],['oil','Oil'],['iron','Iron'],['rare','Rare Earth Metals'],['rubber','Rubber'],['uranium','Uranium'],['water','Water'],['salt','Salt'],['food','Food']];
const EQP=[['armor','Armor'],['barrel','Barrel'],['engine','Engine']];
const RNAME=Object.fromEntries(RES.concat(EQP).concat([['coins','Coins'],['gems','Gems'],['gold','Gold']]));
const RPRICE={wood:1.08,concrete:1.9,oil:3.2,iron:2.4,rare:9.5,rubber:4.1,uranium:55,water:.6,salt:.9,food:.5,armor:40,barrel:30,engine:90};
const BLD=[
 {id:'thermal',cat:'p',n:'Thermal Power Plant',cost:{concrete:3000,iron:900},days:25,elec:5,start:390,info:'Burns oil and coal to feed the grid. Cheap and quick, but takes a lot of land.'},
 {id:'hydro',cat:'p',n:'Hydroelectric Power Plant',cost:{concrete:9000,iron:2200},days:40,elec:10,start:6,info:'A dam on a river. Costly to raise, then runs for free.'},
 {id:'nuclear',cat:'p',n:'Nuclear Power Plant',cost:{concrete:12000,iron:4000,uranium:5},days:55,elec:15,start:60,info:'The strongest source on the grid. Needs a little uranium to start.'},
 {id:'alt',cat:'p',n:'Alternative Power',cost:{concrete:1500,rare:20},days:15,elec:1,start:6406,q:2,info:'Solar and wind farms. Small output each, built fast.'},
 {id:'sawmill',cat:'m',n:'Sawmill',cost:{concrete:1500,wood:300},days:20,use:3,out:{wood:40},start:12,info:'Cuts timber for building and for trade.'},
 {id:'concrete',cat:'m',n:'Concrete Plant',cost:{iron:600,wood:800},days:25,use:5,out:{concrete:35},start:8,info:'Mixes cement into concrete, the base of every building.'},
 {id:'derrick',cat:'m',n:'Oil Derrick',cost:{concrete:2000,iron:800},days:30,use:8,out:{oil:12},start:5,info:'Pumps crude oil. Units and attacks burn it.'},
 {id:'iron',cat:'m',n:'Iron Mine',cost:{concrete:1800,wood:600},days:28,use:6,out:{iron:9},start:6,info:'Digs iron ore for buildings, armor and engines.'},
 {id:'rare',cat:'m',n:'Rare Earth Metal Factory',cost:{concrete:4000,iron:1500},days:40,use:10,out:{rare:4},start:1,info:'Refines rare metals for science and weapons.'},
 {id:'rubber',cat:'m',n:'Rubber Goods Factory',cost:{concrete:3000,iron:900},days:35,use:8,out:{rubber:6},start:1,info:'Makes tires and seals.'},
 {id:'uranium',cat:'m',n:'Uranium Mine',cost:{concrete:5000,iron:2000,rare:20},days:45,use:12,out:{uranium:.5},start:0,info:'A slow, dangerous mine. Needed for nuclear plants and warheads.'},
 {id:'gold',cat:'m',n:'Gold Mine',cost:{concrete:2500,iron:1000},days:30,use:6,out:{coins:120},start:3,info:'Gold is sold straight into the treasury.'},
 {id:'premium',cat:'m',n:'Premium Products Factory',cost:{concrete:3500,iron:1200,rubber:20},days:35,use:9,out:{coins:45},start:0,info:'Luxury goods for export. Adds steady coin income.'},
 {id:'farm',cat:'f',n:'Farm',cost:{concrete:600,wood:400},days:15,use:1,out:{food:800},start:40,info:'Fields of grain and vegetables.'},
 {id:'fish',cat:'f',n:'Fishery',cost:{concrete:900,wood:500},days:18,use:1,out:{food:300},start:10,info:'A harbour with a fishing fleet.'},
 {id:'salt',cat:'f',n:'Salt Mine',cost:{concrete:700,iron:300},days:20,use:1,out:{salt:25},start:2,info:'Salt keeps food and feeds industry.'},
 {id:'water',cat:'f',n:'Mineral Water Factory',cost:{concrete:46400/1000*100|0,wood:1200},days:30,use:.3,out:{water:58.14},start:4,info:'Bottles clean water for the population.'},
 {id:'armor',cat:'w',n:'Armor Factory',cost:{concrete:4000,iron:2500},days:35,use:10,out:{armor:3},start:4,info:'Plates for tanks, APCs and ships.'},
 {id:'barrel',cat:'w',n:'Barrel Factory',cost:{concrete:3500,iron:2000},days:30,use:8,out:{barrel:3},start:4,info:'Gun barrels for cannons and tanks.'},
 {id:'engine',cat:'w',n:'Engine Factory',cost:{concrete:4500,iron:2200,rare:10},days:40,use:12,out:{engine:2},start:3,info:'Engines for vehicles, aircraft and ships.'}
];
const BYID=Object.fromEntries(BLD.map(b=>[b.id,b]));
const CATS=[['p','bolt'],['m','concrete'],['f','food'],['w','armor']];
const UNITS=[
 {id:'inf',n:'Infantry',art:'infantry',pw:2,coin:40,eq:{},d:3,start:1359450},
 {id:'can',n:'Cannons',art:'cannon',pw:23,coin:900,eq:{barrel:1},d:5,start:2266},
 {id:'apc',n:'APC',art:'apc',pw:53,coin:1200,eq:{armor:1,engine:1},d:6,start:22658},
 {id:'tank',n:'Tanks',art:'tank',pw:91,coin:2500,eq:{armor:1,barrel:1,engine:1},d:7,start:9120},
 {id:'heli',n:'Helicopters',art:'heli',pw:144,coin:4500,eq:{engine:1,armor:1},d:8,start:6131},
 {id:'bomb',n:'Bombers',art:'bomber',pw:257,coin:9000,eq:{engine:2,armor:2},d:10,start:3318},
 {id:'sub',n:'Submarines',art:'sub',pw:380,coin:6000,eq:{engine:1,armor:2},d:12,start:0},
 {id:'ship',n:'Warships',art:'ship',pw:420,coin:8000,eq:{engine:2,armor:2},d:12,start:0},
 {id:'carr',n:'Aircraft Carriers',art:'carrier',pw:900,coin:20000,eq:{engine:3,armor:4},d:20,start:0}
];
const UBYID=Object.fromEntries(UNITS.map(u=>[u.id,u]));
/* research trees: [name,...] 5 rows x 5 cols, row-major by chain (row = chain, col = tier) */
const RTREE={
 eco:{n:'Economy',art:'eco',icon:'factory',eff:'production',rows:[['Sawmill','Wood','Gold Mine','Gold','Added Value'],['Concrete Plant','Concrete','Rubber Goods Factory','Rubber','Explore Antarctica'],['Rare Earth Metal Factory','Rare Earth Metals','Uranium Mine','Uranium','Infrastructure Improvements'],['Oil Derrick','Oil','Nuclear Power Plant','Electric Power','Tax Tolerance'],['Iron Mine','Iron','Hydroelectric Power Plant','Food Resources','Favorable Conditions']]},
 war:{n:'Warfare',art:'war',icon:'helmet',eff:'attack power',rows:[['Infantry Officer School','Exoskeleton Integration','Laser Guidance System','Use of 30-mm Cannons','National Unity'],['Use of 152-mm Cannons','Use of 122-mm Cannons','Increase Bombing Accuracy','Hypersonic Cruise Missiles','Funding Program'],['Use of 23-mm Cannons','Installation of Anti-Shock Shields','Guided Torpedo Tubes','Set of Navigation Aids','Base Activation in Neutral Zones'],['Tungsten Carbide Armor','Increase Lifting Weight','Ballistic Missiles','Interceptor Missile Installation','Center of Strategic Military Research'],['Recruitment of High-Level Officers','Counterintelligence Division','Equip Saboteurs with Advanced Technology','Sabotage Planning Center','Improved Logistics']]},
 dip:{n:'Diplomacy',art:'dip',icon:'embassy',eff:'relation gains',rows:[['Benefits for Embassy','Getting Down to Business','International Relations','Form a Majority',"Don't Fall Foul"],['Negotiator','Foreign Policy','Cultural Influence','Respected and Feared','Politically Dominant'],['Good Manners','Early Mobilization','Peacetime','Trust-Based Relations','Take the Best'],['A Warm Welcome','Free Medicine','National Academy of Sciences','Winners Write History','Rule of Law'],['Necessary Solution','Due Respect','Big Feasts','Shared Traditions','Tourist Center']]},
 space:{n:'Space Exploration',art:'space',icon:'rocket',eff:'space program',rows:[['Rocket Fuel Research','Launch Pad Upgrade','Orbital Satellites','Space Station Module','Venus Probe'],['Heat Shield Alloys','Ion Engine Design','Lunar Survey','Mars Lander','Colony Habitats'],['Mission Control Center','Deep Space Radio','Asteroid Mining Plans','Life Support Systems','Jupiter Flyby'],['Astronaut Training','Zero-Gravity Medicine','Solar Panel Arrays','Fusion Reactor Tests','Terraforming Study'],['Space Law Treaty','Weather Satellites','Spy Satellite Network','Interplanetary Transit','Planetary Defense']]}};
const RCOST=[43,86,172,344,688],RCOST1=[43,43,43,43,43];
function rcost(b,r,c){return c===0?RCOST1[r]:RCOST[c]}
const ROM=['I','II','III','IV','V'],TCOL=['#bdb7a6','#5cb85c','#8d9bc8','#c15ca8','#e9902a'];
const ACTS=[
 {k:'embassy',pg:0,n:'Embassy',off:'Destroy Embassy',art:'embassy',coins:20000,days:3,flag:'embassy',info:'Open an embassy in this country. Relations grow slowly every day.',need:()=>null,eff:(c)=>{rel(c.iso,10)}},
 {k:'pact',pg:0,n:'Non-Aggression Pact',off:'Break Non-Aggression Pact',art:'pact',coins:30000,days:4,flag:'pact',info:'Both sides promise not to attack. Needs relations of 40 or more.',need:(c)=>S.rel[c.iso]<40?'Relations must be at least 40':null,eff:(c)=>{rel(c.iso,6)}},
 {k:'alliance',pg:0,n:'Defensive Alliance',off:'Leave Alliance',art:'alliance',coins:80000,days:6,flag:'alliance',info:'An ally sends troops when you call. Needs a pact and relations of 65.',need:(c)=>!fl(c.iso).pact?'Sign a non-aggression pact first':S.rel[c.iso]<65?'Relations must be at least 65':null,eff:(c)=>{rel(c.iso,8)}},
 {k:'trade',pg:0,n:'Trade Agreement',off:'Terminate Trade Agreement',art:'trade',coins:15000,days:5,flag:'trade',info:'Buy resources from this country at a 15% discount.',need:(c)=>!fl(c.iso).embassy?'Open an embassy first':null,eff:(c)=>{rel(c.iso,4)}},
 {k:'research',pg:0,n:'Research Contract',art:'research',coins:25000,days:7,info:'Share research with this country. Adds 1% to every research branch for good.',need:(c)=>!fl(c.iso).embassy?'Open an embassy first':fl(c.iso).research?'Contract already signed':null,eff:(c)=>{fl(c.iso).research=1;S.rbonus++;rel(c.iso,5)}},
 {k:'troops',pg:0,n:'Send Troops',art:'troops',coins:5000,days:3,info:'A show of strength. When the visit ends, relations with this country rise by 8. Your army stays at home at full strength.',need:()=>null,eff:(c)=>{rel(c.iso,8)}},
 {k:'call',pg:0,n:'Call to Arms',art:'arms',coins:8000,days:2,info:'Your allies add 15% to the power of your next attack.',need:(c)=>!fl(c.iso).alliance?'Only allies answer the call':null,eff:(c)=>{S.callBonus=Math.max(S.callBonus,.15)}},
 {k:'sanction',pg:0,n:'Impose Sanctions',off:'Lift Sanctions',art:'sanction',coins:10000,days:2,flag:'sanction',info:'Cut their trade. Their treasury shrinks every day and relations fall.',need:()=>null,eff:(c)=>{rel(c.iso,-15)}},
 {k:'attack',pg:1,n:'Declare war',art:'attack',coins:0,days:0,info:'Declare war and send an army. Attacking a country with no reason hurts your reputation.',need:()=>null,eff:null,special:'attack'},
 {k:'spy',pg:1,n:'Espionage',art:'spy',coins:12000,days:3,info:'Learn the true size of their army.',need:()=>null,eff:(c)=>{fl(c.iso).spied=S.day;note('Espionage report: '+c.name+' fields '+fmt(c.army)+' power.');try{inbox10({cat:'military',tab:'int',iso:c.iso,title:'Espionage report: '+c.name,from:'Intelligence',body:'<p class="pt" style="font-size:12px">Our agents confirm the army of '+c.name+': '+fmt(c.army)+' power. It will show on the map and on their card.</p>'})}catch(e){}}},
 {k:'sabotage',pg:1,n:'Sabotage',art:'sabotage',coins:25000,days:4,info:'Blow up their arsenals. Costs them 10% of their army. May fail and hurt relations.',need:()=>null,eff:(c)=>{if(Math.random()<.65){c.army=Math.round(c.army*.9);note('Sabotage worked. '+c.name+' lost 10% of its army.');window._relWhy='Sabotage of the arsenals of '+c.name;rel(c.iso,-12)}else{note('Sabotage failed. Your agents were caught.');window._relWhy='Sabotage agents caught in '+c.name;rel(c.iso,-25)}}},
 {k:'nuke',pg:1,n:'Nuclear War',art:'nuke',coins:0,days:6,info:'Fire one warhead. The target is destroyed and the world reacts. Needs a warhead from the Nuclear Program.',need:()=>S.nukes<1?'You need a warhead (Military, Nuclear Program)':null,eff:(c)=>{nuke(c)}},
 {k:'coup',pg:1,n:'Stage Coup',art:'coup',coins:60000,days:5,info:'Topple their government. 40% chance to work. If it does, they adopt your ideology and love you.',need:()=>null,eff:(c)=>{if(Math.random()<.4){c.ide=CD[MY].ide;const r0=S.rel[c.iso]||0;S.rel[c.iso]=90;try{rlog22(c.iso,90-r0,'A successful coup in '+c.name)}catch(e){}note('The coup in '+c.name+' succeeded.');recount()}else{window._relWhy='A failed coup in '+c.name;rel(c.iso,-35);note('The coup in '+c.name+' failed.')}}},
 {k:'annex',pg:1,n:'Demand Annexation',art:'annex',coins:0,days:3,info:'Demand their land. If your army is ten times theirs, they give in.',need:()=>null,eff:(c)=>{if(armyPower()>c.army*10&&!S.cap[c.iso]){capture(c,true);try{inbox10({cat:'diplomacy',title:'Annexation accepted: '+c.name,from:'Foreign office',body:'<p class="pt" style="font-size:12px">'+c.name+' gave in to your demand because your army is more than ten times theirs. Their land is now yours.</p>'})}catch(e){}}else{const r0=Math.round(S.rel[c.iso]||0);rel(c.iso,-30);note(c.name+' refused to give up its land.');try{inbox10({cat:'diplomacy',title:'Annexation refused: '+c.name,from:'Foreign office',body:'<p class="pt" style="font-size:12px">'+c.name+' refused your demand. They give in only if your army is ten times theirs; yours is '+Math.round(armyPower()/Math.max(1,c.army)*10)/10+' times theirs. Relations fell from '+r0+' to '+Math.round(S.rel[c.iso]||0)+'. No war has started.</p>'})}catch(e){}}}},
 {k:'askatk',pg:1,n:'Ask to Attack a State',art:'askattack',coins:15000,days:4,info:'An ally strikes a state of your choice. Needs an alliance.',need:(c)=>!fl(c.iso).alliance?'Only allies join your wars':null,eff:(c)=>{const e=Object.values(CD).filter(x=>S.rel[x.iso]<25&&!S.cap[x.iso]&&x.iso!==MY);if(e.length){const t=e[hash(S.day+c.iso)%e.length];t.army=Math.round(t.army*.93);note(c.name+' struck '+t.name+'. Its army is down 7%.')}}},
 {k:'insult',pg:1,n:'Insult',art:'insult',coins:0,days:1,info:'Free. Relations drop. Why would you?',need:()=>null,eff:(c)=>{rel(c.iso,-8)}},
 {k:'giftarmy',pg:2,n:'Give Army',art:'giftarmy',coins:0,days:3,info:'Gives them 2% of your infantry. They always take it, and their army gains double what you send.',need:()=>null,eff:(c)=>{const n=Math.round(S.units.inf*.02);if(n<=0)return;S.units.inf-=n;c.army+=n*2;rel(c.iso,14)}},
 {k:'gift',pg:2,n:'Send Gift',art:'gift',coins:10000,days:2,info:'Ten thousand coins as a present.',need:()=>null,eff:(c)=>{rel(c.iso,6);c.coins+=10000}},
 {k:'improve',pg:2,n:'Improve Relations',art:'improve',coins:6000,days:4,info:'Quiet diplomacy. Relations rise.',need:()=>null,eff:(c)=>{rel(c.iso,7)}},
 {k:'sov',pg:2,n:'Support Sovereignty',art:'sov',coins:20000,days:3,info:'Publicly back their borders. They like it.',need:()=>null,eff:(c)=>{rel(c.iso,12)}},
 {k:'aid',pg:2,n:'Ask for Aid',art:'aid',coins:0,days:3,info:'Ask for money. Works if relations are 50 or more.',need:(c)=>S.rel[c.iso]<50?'Relations must be at least 50':null,eff:(c)=>{const a=Math.max(1000,Math.round(c.coins*.1));S.coins+=a;c.coins-=a;rel(c.iso,-3);note(c.name+' sent '+fmt(a)+' coins.')}},
 {k:'donate',pg:2,n:'Donate Territory',art:'donate',coins:0,days:4,info:'Give a province. Costs you 1% of your people. Relations jump.',need:()=>null,eff:(c)=>{S.pop=Math.round(S.pop*.99);rel(c.iso,22)}},
 {k:'ideo',pg:2,n:'Impose Ideology',art:'ideology',coins:40000,days:5,info:'Push your ideology on them. Needs relations of 30 or more or they refuse.',need:(c)=>c.ide===CD[MY].ide?'They already share your ideology':null,eff:(c)=>{if(S.rel[c.iso]>=30||Math.random()<.2){c.ide=CD[MY].ide;recount();note(c.name+' now follows '+c.ide+'.')}else{rel(c.iso,-15);note(c.name+' rejected your ideology.')}}},
 {k:'mission',pg:2,n:'Missionary Work',art:'mission',coins:15000,days:5,info:'Send missionaries. Their religion may change to yours.',need:(c)=>c.rel===CD[MY].rel?'They already share your religion':null,eff:(c)=>{if(Math.random()<.6){c.rel=CD[MY].rel;recount();note(c.name+' now confesses '+c.rel+'.')}else{rel(c.iso,-5);note('The missionaries were expelled from '+c.name+'.')}}}
];
const QUESTS=[
 {id:'law',t:'Change Law',main:1,ic:'book',rw:{coins:10000,gems:50,xp:5},days:3,chk:()=>true},
 {id:'prem',t:'Build Premium Products Factory',goal:5,main:0,ic:'factory',rw:{wood:7500,concrete:21000,iron:2500,xp:2},prog:q=>S.bcnt.premium-q.base,base:()=>S.bcnt.premium},
 {id:'mfa',t:"Increase Ministry of Foreign Affairs' Funding",main:0,ic:'embassy',rw:{gems:5,xp:2},prog:()=>Object.values(S.fl).filter(f=>f.embassy).length>=1?1:0,goal:1},
 {id:'bread',t:'Collect Food',goal:100000,main:0,ic:'food',rw:{coins:5000,gems:10,xp:2},prog:q=>Math.max(0,Math.round(S.res.food-q.base)),base:()=>S.res.food},
 {id:'trade',t:'Sign a Trade Agreement',main:0,goal:1,ic:'trade',rw:{gems:15,xp:3},prog:()=>Object.values(S.fl).filter(f=>f.trade).length>=1?1:0},
 {id:'tanks',t:'Train 1,000 Tanks',main:0,goal:1000,ic:'tankic',rw:{iron:3000,gems:20,xp:3},prog:q=>S.trained.tank-q.base,base:()=>S.trained.tank},
 {id:'res',t:'Finish a Research Level',main:1,goal:1,ic:'atom',rw:{coins:20000,gems:25,xp:4},prog:q=>S.rdone-q.base,base:()=>S.rdone},
 {id:'conq',t:'Capture a Country',main:1,goal:1,ic:'helmet',rw:{gems:100,coins:50000,xp:10},prog:()=>Object.keys(S.cap).length>0?1:0}
];
/* ================= STATE ================= */
let S;
function newState(){
  const res={wood:66548,concrete:46440,oil:11406,iron:8062,rare:760,rubber:380,uranium:15,water:7200,salt:281,food:4000000,armor:0,barrel:0,engine:0};
  const bc={},bcnt={};BLD.forEach(b=>{bc[b.id]=b.start;bcnt[b.id]=b.start});
  const units={};UNITS.forEach(u=>units[u.id]=u.start);
  const rs={};Object.keys(RTREE).forEach(k=>{rs[k]=RTREE[k].rows.map(r=>r.map(()=>0))});
  rs.war[0][0]=5;rs.war[1][0]=1;rs.eco[0][0]=5;rs.eco[1][0]=1;rs.dip[1][0]=1;
  const relm={};Object.keys(CD).forEach(i=>{relm[i]=i===MY?100:(()=>{try{return relBase(MY,i)}catch(e){return REL0[i]!==undefined?REL0[i]:30+hash(i)%36}})()});
  return{day:0,coins:80000,gems:319,stars:49,xp:6,res,last:{},coinsLast:0,pop:332600000,pop0:332600000,popDelta:1300,units,trained:{tank:0},bc,bcnt,bq:{},q:[],rs,rcur:null,rdone:0,rbonus:0,rel:relm,fl:{},cap:{},relig:31,ideo:127,qs:{},log:[],speed:0,nukes:0,callBonus:0,sel:null,dep:'Washington',gift:0,over:null,mail:1,done:{},taxes:11,war:{}}
}
S=newState();
function fl(i){return S.fl[i]||(S.fl[i]={})}
function rel(i,d){const mul=d>0?1+rbonus('dip'):1;S.rel[i]=Math.max(0,Math.min(100,S.rel[i]+d*mul))}
function branchLv(k){return S.rs[k].reduce((a,r)=>a+r.reduce((x,y)=>x+y,0),0)}
function rbonus(k){return (branchLv(k)+(S.rbonus||0))*0.01}
function note(t){S.log.unshift({d:S.day,t});if(S.log.length>40)S.log.pop();toast(t)}
/* ================= FORMAT ================= */
function fmt(n){const a=Math.abs(n),s=n<0?'-':'';if(a>=1e9)return s+(a/1e9).toFixed(1).replace(/\.0$/,'')+'B';if(a>=1e6)return s+(a/1e6).toFixed(1).replace(/\.0$/,'')+'M';if(a>=1e3)return s+(a/1e3).toFixed(1).replace(/\.0$/,'')+'k';return s+(Math.round(a*100)/100).toString()}
function sgn(n,f){f=f||fmt;const v=Math.round(n);if(!v)return '<span style="color:#8a8a8a">0</span>';return v>0?'<span style="color:#2e9a3a">+'+f(v)+'</span>':'<span style="color:#d04a4a">-'+f(-v)+'</span>'}
function fc(n){return Math.round(n).toLocaleString('en-US')}
function dstr(){const d=new Date(Date.UTC(2025,10,24+S.day));const M=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];return d.getUTCDate()+' '+M[d.getUTCMonth()]+' '+d.getUTCFullYear()}
function armyPower(){let p=0;UNITS.forEach(u=>p+=S.units[u.id]*u.pw);return p}
function relFace(v){const w=relBand(v)[1];return v>=60?['smile',w]:v>=25?['angry',w]:['rage',w]}
/* ================= ECONOMY ================= */
S.baseLoad=0;S.baseLoad=elecGen()-19-BLD.filter(b=>b.cat!=='p').reduce((a,b)=>a+b.start*b.use,0);
function foodSurplus(){return Math.round(perDay().food)}
function bgems(b,q){return Math.max(1,Math.ceil(b.days*.8*Math.pow(q,.8)))}
/* jewel rush (DECISIONS #21): construction/training rush pays Gold, scaled by days and size; a shared 20-day cooldown keeps it rare */
function rushCost50(kind){if(kind==='build'){const b=BYID[BM.id];return Math.max(2,Math.ceil(b.days*1.5*Math.pow(BM.q,.8)))}return Math.max(2,Math.ceil(tuDays()*1.2*Math.pow(TU.q,.8)))}
function rushBlock50(){if(S.rushCd&&S.day<S.rushCd)return 'Rush crews are resting: available in '+(S.rushCd-S.day)+' days (last rush Day '+(S.rushCd-20)+', cooldown 20 days)';return null}
function canPay(cost){for(const r in cost){if((r==='coins'?S.coins:S.res[r])<cost[r])return false}return true}
/* pk85: a ledger of one-off payments, so the monthly letter can name what bent the month away from the daily rate */
(function(){try{window.__oo22=window.__oo22||[];var _p=pay;pay=function(c){try{if(c&&c.coins>0)window.__oo22.push({d:S.day||0,amt:Math.round(c.coins),l:window.__ooL||''})}catch(e){}return _p.apply(this,arguments)}}catch(e){}})();
function pay(cost){for(const r in cost){if(r==='coins')S.coins-=cost[r];else S.res[r]-=cost[r]}}
function give(rw){for(const r in rw){if(r==='coins')S.coins+=rw[r];else if(r==='gems')S.gems+=rw[r];else if(r==='xp')S.xp+=rw[r];else S.res[r]=(S.res[r]||0)+rw[r]}}
/* ================= TICK ================= */
function tickDay(){
  if(S.over)return;
  S.day++;S.last=Object.assign({},S.res);S.coinsLast=S.coins;S.popLast=S.pop;
  const pd=perDay();
  for(const r in pd){if(r==='coins')S.coins+=pd[r];else S.res[r]=(S.res[r]||0)+pd[r]}
  if(S.res.food<0){S.res.food=0}
  const fs=pd.food;const g=0.0000039*(fs>=0?1:-6);
  S.popDelta=Math.round(S.pop*g+(fs>=0?0:0));S.pop=Math.max(0,S.pop+S.popDelta);
  // relations drift
  for(const i in CD){if(i===MY)continue;const c=CD[i];let d=0;if(c.ide!==CD[MY].ide)d-=.0034;if(c.rel!==CD[MY].rel)d-=.0034;if(c.ide===CD[MY].ide&&c.rel===CD[MY].rel)d+=.0068;const f=S.fl[i]||{};if(f.embassy)d+=.02;if(f.pact)d+=.01;if(f.alliance)d+=.03;if(f.trade)d+=.015;if(f.sanction){d-=.05;c.coins=Math.max(0,c.coins*.998)}
    if(!S.cap[i])S.rel[i]=Math.max(0,Math.min(100,S.rel[i]+d*(d>0?1+rbonus('dip'):1)))}
  // queues
  const done=[];S.q.forEach(it=>{it.left--;if(it.left<=0)done.push(it)});
  S.q=S.q.filter(it=>it.left>0);done.forEach(finish);
  if(S.rcur){S.rcur.left--;if(S.rcur.left<=0)finishRes()}
  if(S.day%14===0){const c=Object.values(CD).filter(x=>x.iso!==MY&&!S.cap[x.iso]);const t=c[hash('w'+S.day)%c.length];t.army=Math.round(t.army*(1+((hash('a'+S.day)%7)-2)/100));S.log.unshift({d:S.day,t:t.name+' reshuffled its army.'})}
  if(S.day%10===0&&S.gift<10)S.gift++;
  gameEvents();checkEnd();updHUD();refreshOpen();drawMap();
}
function finish(it){
  if(it.t==='build'){S.bcnt[it.id]+=it.qty;S.bq[it.id]=(S.bq[it.id]||0)-it.qty;toast(BYID[it.id].n+' x'+it.qty+' built')}
  else if(it.t==='train'){S.units[it.id]+=it.qty;S.bq['u'+it.id]=(S.bq['u'+it.id]||0)-it.qty;if(it.id==='tank')S.trained.tank+=it.qty;toast(it.qty+' '+UBYID[it.id].n+' ready')}
  else if(it.t==='act'){const a=ACTS.find(x=>x.k===it.k),c=CD[it.iso];if(a.flag)fl(it.iso)[a.flag]=!it.off;
    if(a.eff)a.eff(c);if(a.k==='troops'){}toast(a.n+' done: '+c.name)}
  else if(it.t==='trade'){S.res[it.res]+=it.qty;toast(fc(it.qty)+' '+RNAME[it.res]+' arrived');try{inbox10({cat:'economy',iso:(it.iso&&CD[it.iso])?it.iso:undefined,title:'Delivery arrived: '+RNAME[it.res],from:'Trade ministry',body:'<p class="pt" style="font-size:12px">'+fc(it.qty)+' '+RNAME[it.res]+' arrived'+(it.iso&&CD[it.iso]?' from '+CD[it.iso].name:'')+' under your trade contract.</p>'})}catch(e){}}
  else if(it.t==='attack'){resolveAttack(it)}
  else if(it.t==='nuke'){S.nukes++;toast('A warhead is ready')}
  else if(it.t==='quest'){const q=S.qs[it.id];if(q)q.ready=true}
}
function finishRes(){const r=S.rcur;S.rs[r.b][r.r][r.c]++;S.rdone++;toast(RTREE[r.b].rows[r.r][r.c]+' level '+S.rs[r.b][r.r][r.c]);S.rcur=null}
/* ================= ACTIONS ================= */
function dist(iso){const a=CD[MY].m,b=CD[iso].m;return Math.hypot(a.cx-b.cx,a.cy-b.cy)}
function actDays(a,c){const d=a.days+(a.k==='troops'?Math.round(dist(c.iso)/150):0);return Math.max(1,Math.round(d*(1-Math.min(.5,rbonus('dip')))))}
function actCost(a,c){return a.k==='gift'?{coins:10000}:a.coins?{coins:a.coins}:{}}
function recount(){S.relig=0;S.ideo=0;Object.values(CD).forEach(c=>{if(c.iso===MY)return;if(c.rel===CD[MY].rel)S.relig++;if(c.ide===CD[MY].ide)S.ideo++});S.relig=Math.min(181,S.relig+31-base0.r);S.ideo=Math.min(181,S.ideo+127-base0.i)}
const base0={r:0,i:0};Object.values(CD).forEach(c=>{if(c.iso===MY)return;if(c.rel===CD[MY].rel)base0.r++;if(c.ide===CD[MY].ide)base0.i++});
function capture(c,peace){
  const rc0=S.rel[c.iso]||0;S.cap[c.iso]=1;S.pop+=Math.round(c.pop*.3);S.coins+=c.coins;S.rel[c.iso]=0;try{rlog22(c.iso,S.rel[c.iso]-rc0,'Your conquest of '+c.name)}catch(e){}c.army=Math.round(c.army*.2);
  const _w44=window._relWhy;window._relWhy='The world reacts to your conquest of '+c.name;try{Object.keys(CD).forEach(i=>{if(i!==c.iso&&i!==MY)rel(i,-(peace?2:4))})}finally{window._relWhy=_w44}
  note(c.name+' is now yours. '+fmt(Math.round(c.pop*.3))+' people joined.');
  S.stars+=3;checkEnd()}
function nuke(c){
  S.nukes--;S.cap[c.iso]=1;c.pop=Math.round(c.pop*.1);
  const _w45=window._relWhy;window._relWhy='Your nuclear strike on '+c.name;try{Object.keys(CD).forEach(i=>{if(i!==MY)rel(i,-40)})}finally{window._relWhy=_w45}
  let n=0;NUKERS.forEach(i=>{if(i!==c.iso&&!S.cap[i]&&S.rel[i]<45){n++;S.pop=Math.round(S.pop*.5)}});
  note('Nuclear strike on '+c.name+'. '+n+' states answered with missiles.');checkEnd()}
function vicState(){const caps=Object.keys(S.cap||{}).length;let fr=0,venus=false;try{venus=!!(S.sp35&&S.sp35.done&&S.sp35.done.venus);fr=(window.VIC35&&VIC35.frac)?VIC35.frac():spaceProg()}catch(e){try{fr=spaceProg()}catch(e2){}}return{caps:caps,relig:S.relig||0,ide:S.ideo||0,tot:Object.keys(CD).length-1,space:fr,venus:venus}}
function checkEnd(){
  if(S.over)return;
  if(S.pop<S.pop0/10){S.over='revolt';showEnd('revolt');return}
  const v=vicState();
  if(v.caps>=WIN.mil||v.relig>=WIN.rel||v.ide>=WIN.ide||v.venus){S.over='win';showEnd('win')}
}
function spaceProg(){const l=branchLv('space');return Math.min(1,l/20)}
function winP22(att,def){if(att<=0)return 0;if(def<=0)return 1;const a=att*.85,b=att*1.15,c=def*.85,d=def*1.15;if(a>=d)return 1;if(b<=c)return 0;let s=0;const N=500;for(let i=0;i<N;i++){const x=a+(b-a)*(i+.5)/N;const p=(x-c)/(d-c);s+=p<0?0:p>1?1:p}return s/N}
function resolveAttack(it){
  const c=CD[it.iso];let ap=0;UNITS.forEach(u=>ap+=(it.u[u.id]||0)*u.pw);
  const bonus=1+rbonus('war')+it.call;const att=ap*bonus*(.85+Math.random()*.3);const def=c.army*1.25*(.85+Math.random()*.3)*(fl(c.iso).alliance?1.3:1);
  const win=att>def;const lossF=win?Math.min(.8,def/att*.5):Math.min(.95,.45+def/att*.3);
  const lost={};UNITS.forEach(u=>{const n=it.u[u.id]||0;const l=Math.round(n*lossF);lost[u.id]=l;S.units[u.id]+=n-l});
  window._relWhy='Your attack on '+c.name;try{
  if(win)capture(c);else{c.army=Math.round(c.army*.92);rel(c.iso,-10)}
  }finally{window._relWhy=''}
  S.callBonus=0;S.war.last={win,iso:c.iso,lost,att:Math.round(att),def:Math.round(def)};
  showBattle(S.war.last);updHUD()}
