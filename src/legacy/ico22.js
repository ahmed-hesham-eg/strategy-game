/* 1.11 icon audit: every dialog gets its own icon, no generic flask or shield. */
(function(){
/* extra icons this round */
ICONS.crowd='<circle cx="10" cy="10" r="4.6" fill="#d9a77a" stroke="#4a2a14" stroke-width="1.6"/><path d="M2 26c.6-6 3.6-8 8-8s7.4 2 8 8z" fill="#8a6a54" stroke="#4a2a14" stroke-width="1.6"/><circle cx="22" cy="9" r="4.2" fill="#e0b48a" stroke="#4a2a14" stroke-width="1.6"/><path d="M15 25c.5-5.4 3.2-7.2 7-7.2s6.5 1.8 7 7.2z" fill="#7a5c48" stroke="#4a2a14" stroke-width="1.6"/>';
ICONS.dome='<path d="M16 4c-6 2-9 7-9 13h18c0-6-3-11-9-13z" fill="#e8e4dc" stroke="#4a4a52" stroke-width="2"/><path d="M16 4v13" stroke="#4a4a52" stroke-width="1.4"/><rect x="5" y="17" width="22" height="3" fill="#cfcac0" stroke="#4a4a52" stroke-width="1.6"/><path d="M8 20h3v7H8zM14.5 20h3v7h-3zM21 20h3v7h-3z" fill="#e8e4dc" stroke="#4a4a52" stroke-width="1.6"/><rect x="5" y="27" width="22" height="3" fill="#cfcac0" stroke="#4a4a52" stroke-width="1.6"/>';
ICONS.seal='<circle cx="16" cy="13" r="9" fill="#e8c24a" stroke="#6a4a10" stroke-width="2"/><circle cx="16" cy="13" r="5.6" fill="none" stroke="#8a5a10" stroke-width="1.4"/><path d="M16 9.4l1.6 3.2 3.4.4-2.5 2.4.6 3.4L16 17.2l-3.1 1.6.6-3.4-2.5-2.4 3.4-.4z" fill="#8a5a10"/><path d="M10 21l-2 9 4-2.4 4 2.4 4-2.4 4 2.4-2-9z" fill="#b8452a" stroke="#5a1a10" stroke-width="1.6"/>';
ICONS.factory2='<path d="M3 28V13l8 5v-5l8 5v-5l8 5v10z" fill="#8a7a5a" stroke="#3a2f1a" stroke-width="2"/><rect x="21" y="3" width="5" height="10" fill="#8a8e96" stroke="#2a2c30" stroke-width="1.6"/><circle cx="9" cy="22" r="2" fill="#f4d45a"/><circle cx="17" cy="22" r="2" fill="#f4d45a"/>';

var MAP=[
 [/Needs research|Needs study/i,'book'],
 [/Treasury|Money per day|Coins|Income/i,'coin'],
 [/Trade report|Trade|Deal|Contract/i,'tradeship'],
 [/Population|People|Census/i,'crowd'],
 [/Resources|Stock|Deposit/i,'crate'],
 [/Mail|Inbox|Message/i,'env'],
 [/News|Chronicle|Report of the day/i,'news'],
 [/Settings|Options/i,'gear'],
 [/Menu/i,'seal'],
 [/Quests|Mission/i,'medal'],
 [/Research|Laboratory|Lab\b|Study/i,'flask'],
 [/Arsenal|Army|Troops|Barracks/i,'tankic'],
 [/Attack|Battle|War room|Warfare|Victory|Defeat|Combat/i,'swords'],
 [/Space/i,'rocket'],
 [/Nuclear|Reactor|Atom/i,'atom'],
 [/Captured|Occupied/i,'skull'],
 [/Espionage|Spy|Intelligence/i,'eye'],
 [/Sabotage/i,'bomb'],
 [/Advisor|Council/i,'shake'],
 [/Food|Hunger|Famine/i,'food'],
 [/Bonuses|Bonus|Prestige|Stars/i,'star'],
 [/Achievement|Trophy|Honour|History/i,'trophy'],
 [/Government|Cabinet|Parliament|Faction|Law/i,'dome'],
 [/Build|Construction|Works/i,'hammer'],
 [/Diplomacy|Relations|Embassy|Treaty/i,'hand'],
 [/Encyclopedia|Encyclopaedia|Archive|Glossary/i,'book'],
 [/Start a new game|New Game|Welcome/i,'seal'],
 [/World reacts|Reaction|World/i,'env'],
 [/Power|Electric|Energy/i,'bolt'],
 [/Water|River|Dam/i,'water'],
 [/Port|Harbour|Ship|Fleet/i,'tradeship'],
 [/Air Base|Aircraft|Plane|Jet/i,'rocket'],
 [/Police|Order|Unrest|Strike/i,'shield'],
 [/Health|Hospital|Doctor/i,'cross'],
 [/Educat|School|University/i,'book'],
 [/Agent report|Agent/i,'book'],
 [/Portrait|Leader|Commander/i,'soldier']
];
/* one more: a soldier bust for leader and agent dialogs */
ICONS.soldier='<circle cx="16" cy="11" r="6" fill="#d9a77a" stroke="#4a2a14" stroke-width="1.8"/><path d="M8 9c0-5 16-5 16 0z" fill="#5a6a4a" stroke="#2a3a24" stroke-width="1.6"/><path d="M4 30c1-8 6-11 12-11s11 3 12 11z" fill="#5a6a4a" stroke="#2a3a24" stroke-width="1.8"/><path d="M12 22h8" stroke="#2a3a24" stroke-width="1.6"/>';

var FALLBACK='seal';
function pick(kind,title){
  var t=String(title==null?'':title);
  for(var i=0;i<MAP.length;i++){ if(MAP[i][0].test(t)) return MAP[i][1]; }
  if(kind==='x') return 'info';
  return FALLBACK;
}
/* a country dialog shows that country's own flag, a unit dialog shows that unit */
function special(title){
  var t=String(title==null?'':title);if(!t)return null;
  try{
    for(var iso in CD){ if(CD[iso]&&CD[iso].name===t&&typeof flag==='function'){ return {k:'flag:'+iso,svg:'<g transform="translate(25 110)">'+flag(iso,150,100)+'</g>'} } }
  }catch(e){}
  try{
    for(var id in UBYID){ var u=UBYID[id]; if(u&&u.n===t&&typeof unitArt==='function'){ return {k:'unit:'+id,svg:'<rect x="12" y="100" width="176" height="112" rx="8" fill="#d8c07a" opacity=".10"/><g transform="translate(4 116) scale(1.6)">'+UNIT_ART[u.art]+'</g>'} } }
  }catch(e){}
  return null;
}
charSVG=function(kind,title){
  var sp=special(title);
  var k=sp?sp.k:pick(kind,title);
  (window.ICO22LOG=window.ICO22LOG||[]).push([String(title==null?'':title),k]);
  var g=sp?sp.svg:('<g transform="translate(36 88) scale(4.1)">'+(ICONS[k]||ICONS[FALLBACK])+'</g>');
  return '<svg viewBox="0 0 200 300" style="width:100%;height:100%;display:block"><defs><linearGradient id="cb22i" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c6a74"/><stop offset="1" stop-color="#16303a"/></linearGradient></defs><rect width="200" height="300" fill="url(#cb22i)"/><circle cx="152" cy="54" r="38" fill="#d8c07a" opacity=".16"/><g>'+g+'</g><rect x="26" y="236" width="148" height="2" fill="#d8c07a" opacity=".35"/></svg>';
};
infoModal=function(title,body,kind,btn){
  return fmodal(mdl('<div class="bn"><span>'+title+'</span></div><div class="ibody"><div class="char">'+charSVG(kind,title)+'</div><div class="itext">'+body+'</div></div><div class="mfoot"><div class="btn green" onclick="closeModal()">Close</div>'+(btn?'<div class="btn gold" onclick="closeModal();'+btn[1]+'">'+btn[0]+'</div>':'')+'</div>','min(560px,calc(100% - 16px))'));
};
})();
/* test: open every dialog, record which icon it shows, flag anything generic */
if(location.hash==='#ico22'){setTimeout(function(){
 var out={err:[],rows:[],generic:[],none:[]};
 window.addEventListener('error',function(e){out.err.push(String(e.message))});
 try{
  S.name='T';S.pick=false;beginGame('EGY');closeModal();S.hoff=1;S.coins=5e5;
  var steps=[
   ['Treasury',function(){openTreasury()}],
   ['TradeReport',function(){openTradeReport15()}],
   ['Population',function(){popRules()}],
   ['Mail',function(){openMail()}],
   ['News',function(){openNews()}],
   ['Menu',function(){openMenu()}],
   ['Settings',function(){openSet22()}],
   ['Space',function(){openRocket()}],
   ['Nuclear',function(){nukeModal()}],
   ['Arsenal',function(){openArsenal()}],
   ['Captured',function(){milGo(3)}],
   ['Advisors',function(){openChat()}],
   ['Bonuses',function(){openBonus()}],
   ['Unit:tank',function(){infoUnit('tank')}],
   ['Country:FRA',function(){cmInfo('FRA')}],
   ['Victory',function(){openVictory()}],
   ['Quests',function(){openQuests()}],
   ['Build',function(){openBuild()}],
   ['Research',function(){openResearch()}],
   ['Army',function(){openArmy()}],
   ['Trade',function(){TR.iso='DEU';openTrade()}]
  ];
  var i=0;
  function fin(){
   out.generic=out.rows.filter(function(r){return r[1]==='info'}).map(function(r){return r[0]});
   out.seal=out.rows.filter(function(r){return r[1]==='seal'}).map(function(r){return r[0]});
   try{out.iconCount=Object.keys(ICONS).length;out.emptyIcons=Object.keys(ICONS).filter(function(k){return !ICONS[k]||String(ICONS[k]).length<20})}catch(e){out.err.push('icons '+e)}
   out.none=out.rows.filter(function(r){return r[1]==='NONE'}).map(function(r){return r[0]});
   var pre=document.createElement('pre');pre.id='auditout';
   pre.textContent='AUDIT '+JSON.stringify(out);document.body.appendChild(pre);
  }
  function next(){
   if(i>=steps.length){fin();return}
   var st=steps[i++];window.ICO22LOG=[];
   try{st[1]()}catch(e){out.err.push(st[0]+': '+e)}
   setTimeout(function(){
    var lg=window.ICO22LOG||[];
    out.rows.push([st[0],lg.length?lg[lg.length-1][1]:'NONE']);
    try{closeModal()}catch(e){}
    setTimeout(next,60);
   },220);
  }
  next();
 }catch(e){out.err.push('main '+e)}
},1200)}
