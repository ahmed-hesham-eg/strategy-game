/* ================= EXTRAS: budget, central bank, elections, spies, refugees, UN, disasters, black market ================= */
function ex(){if(!S.x)S.x={debt:0,infl:2.4,rate:3,pidx:1,nextElec:S.day+120,camp:0,spy:0,ref:0,rpol:'open',un:null,unNext:S.day+90,sanc:0,dis:null,pan:null,disNext:S.day+80,bm:0,prop:0,elecs:0,wins:0,hist:[]};return S.x}
function UNIT(){const p=perDay().coins;return Math.max(2000,Math.round(Math.abs(p)*30/500)*500)}
Object.assign(ICONS,{
 bank:'<defs><linearGradient id="bk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6e6a8"/><stop offset="1" stop-color="#c8a050"/></linearGradient></defs><path d="M2 12L16 3l14 9z" fill="url(#bk)" stroke="#5a4210" stroke-width="1.8" stroke-linejoin="round"/><rect x="5" y="14" width="4" height="10" fill="url(#bk)" stroke="#5a4210" stroke-width="1.5"/><rect x="14" y="14" width="4" height="10" fill="url(#bk)" stroke="#5a4210" stroke-width="1.5"/><rect x="23" y="14" width="4" height="10" fill="url(#bk)" stroke="#5a4210" stroke-width="1.5"/><rect x="2" y="25" width="28" height="4" rx="1" fill="url(#bk)" stroke="#5a4210" stroke-width="1.5"/><circle cx="16" cy="9" r="2" fill="#a06a10"/>',
 ballot:'<rect x="5" y="12" width="22" height="16" rx="2" fill="#e8ecf2" stroke="#2a3a52" stroke-width="1.8"/><rect x="9" y="9" width="14" height="4" fill="#9aa8bc" stroke="#2a3a52" stroke-width="1.6"/><path d="M13 3l8 7-4 1-7-7z" fill="#e8b830" stroke="#5a4210" stroke-width="1.4" stroke-linejoin="round"/><path d="M10 20l4 4 8-8" fill="none" stroke="#2e8a3a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>',
 virus:'<circle cx="16" cy="16" r="8" fill="#7ac84a" stroke="#285a10" stroke-width="1.8"/><g stroke="#285a10" stroke-width="2" stroke-linecap="round"><path d="M16 3v5M16 24v5M3 16h5M24 16h5M7 7l3.5 3.5M21.5 21.5L25 25M25 7l-3.5 3.5M10.5 21.5L7 25"/></g><circle cx="13" cy="14" r="1.6" fill="#285a10"/><circle cx="19" cy="18" r="1.6" fill="#285a10"/>',
 refugee:'<circle cx="11" cy="8" r="4" fill="#d9a77a" stroke="#4a2a14" stroke-width="1.6"/><path d="M4 28c0-8 3-11 7-11s7 3 7 11z" fill="#4a7ab0" stroke="#1d3a5a" stroke-width="1.6"/><circle cx="23" cy="14" r="3" fill="#d9a77a" stroke="#4a2a14" stroke-width="1.4"/><path d="M18 28c0-6 2-9 5-9s5 3 5 9z" fill="#c8603a" stroke="#5a2a14" stroke-width="1.4"/>',
 un:'<circle cx="16" cy="16" r="13" fill="#4a9ad8" stroke="#1d4a7a" stroke-width="2"/><g fill="none" stroke="#fff" stroke-width="1.6"><circle cx="16" cy="16" r="9"/><path d="M16 7v18M7 16h18M9 10c4 3 10 3 14 0M9 22c4-3 10-3 14 0"/></g>',
 quake:'<path d="M2 24l6-8 4 5 5-10 4 7 4-5 5 11z" fill="#8a6a42" stroke="#3a2610" stroke-width="1.8" stroke-linejoin="round"/><path d="M14 4l-3 7h4l-3 8" fill="none" stroke="#d03a2a" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
 mask:'<path d="M4 8c8-3 16-3 24 0v8c0 7-5 11-12 11S4 23 4 16z" fill="#2a2a32" stroke="#000" stroke-width="1.8"/><path d="M8 13l5 2-5 2zM24 13l-5 2 5 2z" fill="#f2d060"/><path d="M11 22q5 3 10 0" fill="none" stroke="#f2d060" stroke-width="1.8" stroke-linecap="round"/>',
 mega:'<path d="M4 12h6l12-8v24l-12-8H4z" fill="#e8b830" stroke="#5a4210" stroke-width="1.8" stroke-linejoin="round"/><path d="M25 10c3 3 3 9 0 12M28 7c5 5 5 13 0 18" fill="none" stroke="#c8603a" stroke-width="2" stroke-linecap="round"/>'});
const NTABS=[['bud','Budget','coin'],['bank','Bank','bank'],['elec','Election','ballot'],['spy','Spies','eye'],['ref','Refugees','refugee'],['un','UN','un'],['cri','Crises','quake'],['bm','Underworld','mask']];
function nbtn(txt,fn,cls,disabled){return '<div class="btn sm '+(cls||'green')+'" onclick="'+fn+'">'+txt+'</div>'}
function nrow(t,r,cl){return '<div class="row"><span>'+t+'</span><span class="rv"'+(cl?' style="color:'+cl+'"':'')+'>'+r+'</span></div>'}
function nspend(c){if(S.coins<c){toast('Not enough coins ('+fmt(c)+' needed)');return false}S.coins-=c;return true}
function openNation(tab){tab=tab||S.ntab||'bud';S.ntab=tab;const X=ex(),U=UNIT();let h='<div class="bn"><span>State affairs</span></div><div class="ntabs">';
  NTABS.forEach(t=>{h+='<div class="nt'+(t[0]===tab?' on':'')+'" onclick="openNation(\''+t[0]+'\')">'+ic(t[2],22)+'<span>'+t[1]+'</span></div>'});h+='</div><div class="sbody">';
  const pd=perDay(),inc=pd.coins;
  if(tab==='bud'){const mc=S.mu*Object.values(S.min).reduce((a,b)=>a+b,0),ip=Math.round(X.debt*.0004*(1+X.rate/10));
    h+=nrow('Tax collected per day','+'+fmt(Math.round(S.taxes*(S.taxr||20)/20*(S.appr>70?1.05:1))))+nrow('Net income per day (after all costs)',(inc>=0?'+':'')+fmt(inc),inc<0?'#c0392b':'#2e7d32')+nrow('Tax rate '+S.taxr+'% (tax income x'+(S.taxr/20).toFixed(2)+')','<span>'+nbtn('-','taxSet(-2);openNation()')+' '+nbtn('+','taxSet(2);openNation()')+'</span>')+nrow('Ministries cost per day',fmt(mc))+nrow('Debt',fmt(X.debt),X.debt>S.taxes*400?'#c0392b':'')+nrow('Interest per day',fmt(ip))
    +nrow('Borrow '+fmt(U*3)+' coins',nbtn('Borrow','borrow('+U*3+')','gold'))+nrow('Repay '+fmt(U*3),nbtn('Repay','repay('+U*3+')'))+nrow('Trade / Market',nbtn('Open','openTrade()','gold'))
    +'<p class="pt">High taxes bring money but cut approval. Debt costs interest every day and drags approval when it grows beyond 400 days of tax income.</p>'}
  if(tab==='bank'){h+=nrow('Inflation',X.infl.toFixed(1)+'%',X.infl>6?'#c0392b':'#2e7d32')+nrow('Price level (trade costs)','x'+X.pidx.toFixed(2))+nrow('Policy interest rate',X.rate.toFixed(1)+'%<span> '+nbtn('-','setRate(-.5)')+' '+nbtn('+','setRate(.5)')+'</span>')
    +nrow('Print money (+'+fmt(U*4)+' coins now, the amount grows with your economy; inflation +1.5)',nbtn('Print','printMoney('+U*4+')','gold'))
    +'<p class="pt">A high rate cools inflation but makes debt dearer and cuts production a little. Low rates and printing push prices up. Above 6% inflation people get angry.</p>'}
  if(tab==='elec'){const left=X.nextElec-S.day;h+=nrow('Next election in',left+' days')+nrow('Approval now',Math.round(S.appr)+'%')+nrow('Opposition',S.opp+'% of seats')+nrow('Campaign boost (+'+Math.round(X.camp)+')',nbtn('Run ads '+fmt(U),'campaign('+U+')','gold'))+nrow('Elections won / held',X.wins+' / '+X.elecs)
    +'<p class="pt">You win if approval plus campaign boost is at least 50. Losing a vote cuts every ministry by one level and drops approval to 45. Keep people fed, powered and employed.</p>'}
  if(tab==='spy'){h+=nrow('Spy network level',X.spy+' / 5')+nrow('Counter-intelligence','Foreign sabotage chance x'+Math.pow(.85,X.spy).toFixed(2))+nrow('Sabotage success bonus','+'+(X.spy*6)+'%')+nrow('Upgrade network '+fmt(U*(X.spy+1)),X.spy<5?nbtn('Upgrade','spyUp('+U*(X.spy+1)+')','gold'):'Max')
    +nrow('Place an agent in a country',nbtn('Choose','spyAgent()','teal'))+'<p class="pt">Agents report army, relations and alliances. A strong network stops foreign saboteurs and helps your own.</p>'}
  if(tab==='ref'){const w=W().r.filter(x=>x.kind==='war').map(x=>CD[x.a].name+' vs '+CD[x.b].name).join(', ')||'none';h+=nrow('Refugees in your country',fmt(X.ref*1000))+nrow('Wars around the world',w)+nrow('Border policy',X.rpol==='open'?'Open':'Closed')+nrow('Switch policy',nbtn(X.rpol==='open'?'Close border':'Open border','rpolSwap()','gold'))
    +'<p class="pt">Open border: refugees add workers and population, but cost food and upset some voters. Closed border: calmer streets, worse relations with their home countries.</p>'}
  if(tab==='un'){h+=nrow('Sanctions on you',X.sanc>0?X.sanc+' days left':'none',X.sanc>0?'#c0392b':'#2e7d32');
    if(X.un)h+='<div class="sub">Open vote</div><p class="pt"><b>'+X.un.t+'</b></p>'+nrow('Support',nbtn('Yes','unVote(1)','gold')+' '+nbtn('No','unVote(-1)')+' '+nbtn('Abstain','unVote(0)','teal'));
    else h+=nrow('Next session in',X.unNext-S.day>1e6?'No session scheduled':Math.max(0,X.unNext-S.day)+' days');
    h+=nrow('UN Security Council',nbtn('Open','openCouncil()','gold'));h+=nrow('Propose sanctions on a rival ('+fmt(U)+')',nbtn('Propose','unPropose()','teal'))+'<p class="pt">Votes follow world opinion of you. Backing a sanction on someone costs their friendship. Fight a war carelessly and the UN may sanction you.</p>'}
  if(tab==='cri'){const d=X.dis,p=X.pan;h+=nrow('Disaster',d&&d.left>0?d.n+' ('+d.left+' d.)':'none',d&&d.left>0?'#c0392b':'#2e7d32')+nrow('Pandemic',p&&p.left>0?'Active, labor -'+Math.round(p.sev*100)+'% ('+p.left+' d.)':'none',p&&p.left>0?'#c0392b':'#2e7d32')+nrow('Emergency fund relief '+fmt(U*2),nbtn('Spend','relief('+U*2+')','gold'))+nrow('Vaccine program '+fmt(U*3),nbtn('Fund','vaccine('+U*3+')','teal'))
    +'<p class="pt">Floods, droughts, earthquakes and outbreaks hit at random. Health ministry level and relief spending shorten them.</p>'}
  if(tab==='bm'){h+=nrow('Black market stock deals',nbtn('Smuggle oil out','smuggle()','gold')+' '+nbtn('Buy scarce goods','bmBuy()','teal'))+nrow('Propaganda at home ('+fmt(U)+')',nbtn('Broadcast','propHome('+U+')','gold'))+nrow('Propaganda abroad ('+fmt(U)+')',nbtn('Pick country','propAbroad()','teal'))+nrow('Corruption',Math.round(X.bm)+'%',X.bm>40?'#c0392b':'')
    +'<p class="pt">Smuggled goods pay 40% more but police may raid you (fine x2). Black market buying costs 1.8x with no sanctions limits. Propaganda lifts approval for a while, but too much feeds corruption.</p>'}
  fshow('nation',dlg(h+'</div>',{cls:'natdlg',w:'min(700px,calc(100% - 16px))'}),{group:'quest',tab:1,re:()=>openNation(tab)})}
function borrow(a){const X=ex();X.debt+=a;S.coins+=a;updHUD();openNation()}
function repay(a){const X=ex();a=Math.min(a,X.debt);if(!a||!nspend(a))return;X.debt-=a;updHUD();openNation()}
function setRate(d){const X=ex();X.rate=Math.max(0,Math.min(20,X.rate+d));openNation()}
function printMoney(a){const X=ex();S.coins+=a;X.infl+=1.5;note('Printed '+fmt(a)+' coins. Prices will rise.');updHUD();openNation()}
function campaign(c){if(!nspend(c))return;ex().camp+=6;S.appr=Math.min(100,S.appr+1);updHUD();openNation()}
function spyUp(c){const X=ex();if(X.spy>=5||!nspend(c))return;X.spy++;S.spyLv=X.spy;note('Spy network upgraded to level '+X.spy+'.');updHUD();openNation()}
function spyAgent(){pickCountry('Place an agent where?',iso=>{const U=UNIT();if(!nspend(Math.round(U*.4)))return;const c=CD[iso],al=W().r.filter(x=>(x.a===iso||x.b===iso)&&x.kind==='alliance').map(x=>CD[x.a===iso?x.b:x.a].name),wr=W().r.filter(x=>(x.a===iso||x.b===iso)&&x.kind==='war').length;
  infoModal('Agent report: '+c.name,'<p class="pt">Army '+fmt(c.army)+', population '+fmt(c.pop)+'.<br>Relations with you: '+Math.round(S.rel[iso])+'%.<br>Allies: '+(al.join(', ')||'none')+'.<br>At war: '+(wr?'yes':'no')+'.<br>Raid chance on your sabotage: '+Math.round((1-sabChance(iso))*100)+'%.</p>','doc');fl(iso).spied=S.day;updHUD()})}
function rpolSwap(){const X=ex();X.rpol=X.rpol==='open'?'closed':'open';openNation()}
function unVote(v){const X=ex();const u=X.un;if(!u)return;const c=CD[u.iso];let yes=0,tot=0;Object.values(CD).forEach(k=>{if(k.iso===MY)return;const w=Math.sqrt(k.pop/1e6);tot+=w;const r=relBase(k.iso,u.iso);if(r<45)yes+=w});const pass=yes/tot>.5;
  if(v===1){window._relWhy='You voted for the UN sanctions on '+c.name;rel(u.iso,-14);window._relWhy='';note('You voted for the sanctions on '+c.name+'.')}else if(v===-1){window._relWhy='You voted against the UN sanctions on '+c.name;rel(u.iso,6);window._relWhy='';S.appr-=0}
  if(pass){const w=W();w.r=w.r.filter(x=>x.kind!=='trade'||(x.a!==u.iso&&x.b!==u.iso));w.r.push({a:'USA',b:u.iso,kind:'embargo',res:'oil',left:120});popup('UN resolution passed','<p class="pt">Sanctions on '+c.name+' pass. All their trade routes end for now.</p>')}else popup('UN resolution failed','<p class="pt">The vote on '+c.name+' did not reach a majority.</p>');
  X.un=null;X.unNext=S.day+45;updHUD();drawMap()}
function unPropose(){pickCountry('Sanction which country?',iso=>{const U=UNIT();if(!nspend(U))return;ex().un={iso,t:'Impose UN sanctions on '+CD[iso].name};unVote(1)})}
function relief(c){if(!nspend(c))return;const X=ex();if(X.dis)X.dis.left=Math.max(0,X.dis.left-8);S.appr=Math.min(100,S.appr+2);updHUD();openNation()}
function vaccine(c){if(!nspend(c))return;const X=ex();if(X.pan)X.pan.left=Math.max(0,X.pan.left-14);openNation()}
function smuggle(){const X=ex();if(S.res.oil<500){toast('Need 500 oil');return}S.res.oil-=500;const v=Math.round(500*RPRICE.oil*1.4*X.pidx);if(Math.random()<.3*(1-.2*S.min.sec)){const f=v*2;S.coins=Math.max(0,S.coins-f);X.bm+=4;note('Police raided the smuggling. Fine: '+fmt(f)+' coins.')}else{S.coins+=v;X.bm+=3;note('Smuggled oil sold for '+fmt(v)+' coins.')}updHUD();openNation()}
function bmBuy(){const X=ex();const p=Math.round(2000*RPRICE.iron*1.8*X.pidx);if(!nspend(p))return;S.res.iron+=2000;X.bm+=2;note('2,000 iron bought on the black market for '+fmt(p)+'.');updHUD();openNation()}
function propHome(c){if(!nspend(c))return;const X=ex();S.appr=Math.min(100,S.appr+5);X.prop+=10;X.bm+=1;note('State media lifted approval by 5.');updHUD();openNation()}
function propAbroad(){pickCountry('Run propaganda in which country?',iso=>{if(!nspend(UNIT()))return;window._relWhy='Your propaganda campaign in '+CD[iso].name;rel(iso,7);window._relWhy='';ex().bm+=1;note('Your campaign improved opinion in '+CD[iso].name+'.');updHUD();drawMap()})}
/* ---- daily wiring ---- */
const _pd2=perDay;perDay=function(){const o=_pd2(),X=ex();o.coins-=X.debt*.0004*(1+X.rate/10);if(X.sanc>0)o.coins*=.85;if(X.dis&&X.dis.left>0&&X.dis.k==='drought')o.food-=X.dis.f*(o.food+S.pop/1e6*100);if(X.rpol==='open')o.food-=X.ref*.4;if(X.rate>8)o.coins*=1-.01*(X.rate-8);return o};
const _lh2=laborHave;laborHave=function(){const X=ex();return _lh2()*(X.pan&&X.pan.left>0?1-X.pan.sev:1)*(X.rpol==='open'?1+Math.min(.08,X.ref/4000):1)};
const _at2=apprTarget;apprTarget=function(){const X=ex();let t=_at2();if(X.infl>6)t-=(X.infl-6)*1.2;if(X.debt>S.taxes*400)t-=4;if(X.rpol==='open')t-=Math.min(6,X.ref/300);if(X.pan&&X.pan.left>0)t-=5;if(X.dis&&X.dis.left>0)t-=3;if(X.sanc>0)t-=3;t+=Math.min(6,X.prop*.4)-Math.min(8,X.bm*.08);return Math.max(0,Math.min(100,t))};
const _tp2=trPrice;trPrice=function(){return Math.round(_tp2()*ex().pidx*(ex().sanc>0?1.25:1)*100)/100};
const _sc2=sabChance;sabChance=function(i){return Math.min(.9,_sc2(i)+ex().spy*.06)};
const _ie2=innerEvents;innerEvents=function(){const f=_ie2;const X=ex();
  if(S.bo&&S.bo.left>0&&S.bo.fsab===undefined){S.bo.fsab=1;if(Math.random()<1-Math.pow(.85,X.spy)+0){S.bo.left=1;note('Your counter-intelligence limited a sabotage.')}}
  f();extraTick()};
function extraTick(){const X=ex(),d=S.day;if(S.over)return;
  X.infl+=((2+(S.coins<5000?1.2:0)-(X.rate-3)*.18)-X.infl)*.04;X.infl=Math.max(-1,Math.min(30,X.infl));X.pidx*=1+X.infl/100/365*6;X.pidx=Math.min(3,X.pidx);X.prop=Math.max(0,X.prop-.1);X.bm=Math.max(0,X.bm-.08);X.camp=Math.max(0,X.camp-.05);
  if(X.sanc>0)X.sanc--;if(X.dis&&X.dis.left>0)X.dis.left--;if(X.pan&&X.pan.left>0)X.pan.left--;
  if(S.coins<0){S.coins=0}
  // refugees
  const wars=W().r.filter(x=>x.kind==='war');wars.forEach(w=>{[w.a,w.b].forEach(i=>{const m=CD[i].m,my=CD[MY].m;if(Math.hypot(m.cx-my.cx,m.cy-my.cy)<1100&&Math.random()<.2){X.ref+=Math.round(CD[i].pop/1e6*.6+4)}})});
  if(S.refugeesIn){X.ref+=S.refugeesIn/1000;S.refugeesIn=0}
  if(X.rpol==='open'&&X.ref>0){const a=Math.min(X.ref,3);X.ref-=a*.3;S.pop+=Math.round(a*300)}else X.ref*=.97;
  if(S.appr<30&&S.pop>1e6)S.pop-=Math.round(S.pop*.0001);
  // disasters
  if(d>=X.disNext){X.disNext=d+70+Math.floor(Math.random()*80);const r=Math.random(),h=S.min.hea;
    if(r<.3){X.dis={k:'drought',n:'Drought',left:20,f:.45};popup('Drought','<p class="pt">Crops are failing. Food output falls 45% for about 20 days. Use relief funds or buy grain.</p>')}
    else if(r<.52){const c=Math.round(UNIT()*.8);S.coins=Math.max(0,S.coins-c);X.dis={k:'flood',n:'Flood',left:8,f:.2};popup('Flood','<p class="pt">Rivers burst. Repairs cost '+fmt(c)+' coins and people are upset.</p>')}
    else if(r<.7){const c=Math.round(UNIT());S.coins=Math.max(0,S.coins-c);S.bo={left:6,loss:.12};X.dis={k:'quake',n:'Earthquake',left:6,f:0};popup('Earthquake','<p class="pt">A strong quake damages power lines (-12% power for 6 days) and costs '+fmt(c)+' coins in repairs.</p>')}
    else if(r<.88&&!(X.pan&&X.pan.left>0)){X.pan={left:34-h*4,sev:Math.max(.08,.28-h*.06)};popup('Outbreak','<p class="pt">A new virus spreads. Workers fall ill: labor drops '+Math.round(X.pan.sev*100)+'% for '+X.pan.left+' days. A higher Health level and a vaccine program shorten it.</p>')}
    else{X.dis={k:'fire',n:'Wildfire',left:5,f:0};S.res.wood=Math.round(S.res.wood*.9);popup('Wildfire','<p class="pt">Forests burned. You lost 10% of your wood.</p>')}}
  // UN
  if(!X.un&&d>=X.unNext){const hs=Object.values(CD).filter(c=>c.iso!==MY&&!S.cap[c.iso]&&c.army>1e6&&S.rel[c.iso]<35);const t=hs.length?hs[Math.floor(Math.random()*hs.length)]:null;if(t){X.un={iso:t.iso,t:'Sanctions on '+t.name+' for aggression'};popup('UN Security Council','<p class="pt">A vote is open: <b>'+X.un.t+'</b>. Decide in State affairs.</p>')}X.unNext=d+90}
  if(S.cap&&Object.keys(S.cap).length>(X.caps||0)){X.caps=Object.keys(S.cap).length;if(Math.random()<.6){X.sanc=40;popup('UN sanctions','<p class="pt">The world condemns your conquest. Trade costs rise 25% and income falls 15% for 40 days.</p>')}}
  // elections
  if(d>=X.nextElec){X.elecs++;X.nextElec=d+120;const sc=S.appr+X.camp;X.camp=0;if(sc>=50){X.wins++;S.appr=Math.min(100,S.appr+4);S.opp=Math.max(5,100-Math.round(sc));popup('Election won','<p class="pt">You won with a score of '+Math.round(sc)+'. Opposition: '+Math.max(5,100-Math.round(sc))+'% of seats.</p>')}else{Object.keys(S.min).forEach(k=>S.min[k]=Math.max(0,S.min[k]-1));S.appr=45;popup('Election lost','<p class="pt">Your coalition fell. Every ministry loses one level and approval resets to 45. Rebuild trust.</p>')}}
  }
/* ---- econ modal extras and HUD button ---- */
const _em0=econModal;econModal=function(){_em0();const X=ex();const el=document.querySelector('#f2 .sbody');if(el){const add='<div class="sub">Macro</div>'+nrow('Inflation',X.infl.toFixed(1)+'%')+nrow('Debt',fmt(X.debt))+nrow('Refugees',fmt(X.ref*1000))+(X.pan&&X.pan.left>0?nrow('Pandemic','labor -'+Math.round(X.pan.sev*100)+'%','#c0392b'):'')+(X.dis&&X.dis.left>0?nrow('Disaster',X.dis.n,'#c0392b'):'')+(X.sanc>0?nrow('UN sanctions',X.sanc+' d.','#c0392b'):'');el.insertAdjacentHTML('beforeend',add)}};
(function(){const hl=$('#hudl');if(hl)hl.insertAdjacentHTML('beforeend','<div class="fb" onclick="openNation()">'+ic('state',28)+'</div>')})();
