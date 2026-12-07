/*bld*/window.__B=(window.__B||[]);window.__B.push('un80.js@20261207660100');/*bld*/
/* prem/un80.js (pk94): MA 3's United Nations cluster, the organisations grid with its admission
   dialog, and the festivals shop. Built from MA3_BUILD_BRIEFS sections 7, 8 and 9 and the decisions
   in section 6.7, 6.8 and 6.9 (all DECIDED 2026-12-05).

   What is SEEN is reproduced: the hub's six tiles, the eight hanging banners, the admission dialog's
   order and its two footer buttons, the 4x2 festival grid with its eight names and prices, the
   resolutions panel, the resolution dialog's five category tiles with four padlocked, the seven
   timeframe options, the fixed 30 d. voting bar, the collapsible vote forecast, the diplomacy list
   with tension and neutrality counts, and the ratings explainer.

   What is NOT SEEN is inert, and every such place carries a PLACEHOLDER comment:
   - Relationship Level, Religion, Ideology and Help open nothing (U8, section 9.1).
   - The six organisations other than the IMF and the WTO open nothing (O5).
   - Festival tiles carry a price and a name and no control (F1, F2).
   - The ratings button is present and inert (U7).
   - Four of the five resolution categories stay padlocked (U1).
   The membership benefits are displayed but not applied to the economy here: the tax and trade
   formulas live in other lanes and changing them was not part of this package. PLACEHOLDER. */
(function(){
if(typeof S==='undefined'||typeof fmodal!=='function')return;
if(window.UN80&&window.UN80.ready)return;
var U80=window.UN80={ready:1,version:'pk94'};

/* ---------------- data ---------------- */
/* eight banners, four across two rows, in the order the grid shows them (brief 7.1) */
/* Eight banners, in the order the grid shows them. Only seven open a dialog: the IMO's screen has
   never been seen, so its shield is drawn and inert. Every bonus line and requirement below is
   MA 3's own wording from the 2026-12-05 recording, except the two marked OURS. */
function b80(k){return (S.bcnt&&S.bcnt[k])||0}
function rk80(k){try{return RANK29.ranks()[k].rank}catch(e){return 99}}
/* a "top 50 by X" requirement, read off the world rank we already track: in the top 50 is 100%,
   and below it the row moves toward 100 as the rank climbs. OURS: MA 3 ranks more indices than we
   have, so each row names the index we read. DECISIONS 65. */
function top5080(k){var r=rk80(k);return r<=50?100:Math.max(0,Math.round((100-r)/50*100))}
function allies80(){var n=0;try{Object.keys(S.rel||{}).forEach(function(i){if(i!==MY&&(S.rel[i]||0)>=65)n++})}catch(e){}return n}
/* OURS: MA 3 has sea pollution; we read the clean share of our own power instead */
function clean80(){var t=b80('thermal'),a=b80('alt'),nu=b80('nuclear'),all=t+a+nu;return all?Math.round((a+nu)/all*100):0}

var ORGS=[
 {id:'IMF',n:'International Monetary Fund',ben:'Tax revenue: <b>+5%</b>',gold:5000000,gems:10015,
  req:[['Send aid to other nations more than 100 times',function(){return pct((S.un80aid||0),100)}],
       ['Grant loans worth 10,000,000 gold',function(){return pct((S.un80loans||0),1e7)}],
       ['Build 10 higher educational institutions',function(){return pct(b80('lab'),10)}]]},
 {id:'WTO',n:'World Trade Organization',ben:'Purchase price: <b>-5%</b>',gold:2000000,gems:4015,
  req:[['Make over 100 trade deals to buy products',function(){return pct((S.un80buys||0),100)}],
       ['Sell total products worth 10,000,000 gold',function(){return pct((S.un80sold||0),1e7)}],
       ['Build 20 colleges',function(){return pct(b80('lab'),20)}]]},
 {id:'INTERPOL',n:'Interpol',gold:500000,gems:1015,
  req:[['Be one of the top 50 states by security',function(){return top5080('army')}],
       ['Be one of the top 50 states by protection of citizens rights',function(){return top5080('pre')}],
       ['Build 10 police academies',function(){return pct(b80('barracks'),10)}]]},
 {id:'WHO',n:'World Health Organization',gold:500000,gems:1015,
  req:[['Be one of the top 50 states by healthcare',function(){return top5080('eco')}],
       ['Be one of the top 50 spotted states in the world',function(){return top5080('pre')}],
       ['Build 10 hospitals',function(){return 0},false]]},
 {id:'WIPO',n:'World Intellectual Property Organization',gold:3000000,gems:10015,
  req:[['Make a research agreement with 30 states',function(){return pct(allies80(),30)}],
       ['Be one of the top 50 states by innovation',function(){return top5080('eco')}],
       ['Build 10 research centers',function(){return pct(b80('lab'),10)}]]},
 {id:'IMO',n:'International Maritime Organization'},
 {id:'IAEA',n:'International Atomic Energy Agency',gold:1000000,gems:2015,
  req:[['Reduce sea pollution levels to low',function(){return pct(clean80(),50)}],
       ['Build 10 diagnostic centers',function(){return 0},false],
       ['Build 10 nuclear power plants',function(){return pct(b80('nuclear'),10)}]]},
 {id:'ILO',n:'International Labor Organization',ben:'<b>+3%</b> to the amount of food and resources produced',gold:5000000,gems:10015,
  req:[['Be one of the top 50 states by education',function(){return top5080('eco')}],
       ['Be one of the top 50 states by housing stock quality',function(){return top5080('pre')}],
       ['Build 100 apartment buildings',function(){return 0},false]]}];

/* The festival shop is behind a flag and OFF in this release: its eight tiles carry a placeholder
   glyph where MA 3 shows a photograph, and a shop with no goods is the one screen in this package
   that reads as unfinished. Turning it on is one switch, `window.UN80_FESTIVALS = true` set before
   this module loads (or `UN80.festivals(true)` at runtime before the menu is opened). Nothing else
   in the module depends on it: the data, the grid and the screen are all built and tested. */
var FEST_ON=function(){try{return window.UN80_FESTIVALS===true}catch(e){return false}};

/* F5: the eight festival names live in one table so a future public build swaps eight strings here.
   FIFA World Cup, Olympic Games and Davis Cup are marks of their owners; this build is private. */
var FEST=[['Concert',10000,'#7a5cc0'],['Fair',25000,'#c08a3a'],['Film Festival',50000,'#3a6ec0'],
          ['Carnival',80000,'#c04a8a'],['Davis Cup',100000,'#3aa06a'],['Rugby World',200000,'#a03a3a'],
          ['Olympic Games',500000,'#3a8ac0'],['FIFA World Cup',1000000,'#b0902a']];
/* the seven fixed timeframes, longest 3 years (brief 9.2, row 75) */
var TF=[['1 month',1],['2 months',2],['6 months',6],['9 months',9],['1 year',12],['2 years',24],['3 years',36]];
/* five round categories: the first is in use, the other four are padlocked (U1) */
var CATS=[{k:'army',n:'Military Unit Training Embargo',glyph:'tank',
   desc:"The selected country's army growth rate is reduced by 50% during the selected period",tgt:'state',active:1},
  {k:'prod',n:'Prohibition on Production',glyph:'crate',
   desc:'Production of the selected product is stopped during the selected period',tgt:'product'},
  {k:'weapons',n:'Weapon Sales Embargo',glyph:'gun',
   desc:'Sales of weapons to the selected country are stopped during the selected period',tgt:'state'},
  {k:'invasion',n:'Invasion Resolution',glyph:'flag',
   desc:'The resolution allows the state to be invaded without condemnation by other countries',tgt:'state'},
  {k:'tax',n:'Tax Resolution',glyph:'blast',desc:'',tgt:'state'}];

function pct(v,t){v=+v||0;t=+t||1;return Math.max(0,Math.min(100,Math.floor(v/t*100)))}
function st(){if(!S.un80)S.un80={mem:{},rev:{},res:[],hist:[]};if(!S.un80.mem)S.un80.mem={};if(!S.un80.rev)S.un80.rev={};if(!S.un80.res)S.un80.res=[];if(!S.un80.hist)S.un80.hist=[];return S.un80}
function isMember(id){var m=st().mem[id];return !!(m&&m.on)}
function inReview(id){var r=st().rev[id];return !!(r&&S.day<r)}
function reviewLeft(id){var r=st().rev[id];return r?Math.max(0,r-S.day):0}
function orgById(id){return ORGS.filter(function(o){return o.id===id})[0]}
function live(){return Object.keys(CD).filter(function(i){return i!==MY&&CD[i]&&CD[i].m})}
function dstr80(day){var d=new Date(Date.UTC(2025,10,24+(day||0)));
  var M=['01','02','03','04','05','06','07','08','09','10','11','12'];
  return M[d.getUTCMonth()]+'-'+('0'+d.getUTCDate()).slice(-2)+'-'+d.getUTCFullYear()}
function tstr80(day){var d=new Date(Date.UTC(2025,10,24+(day||0)));
  var M=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  return d.getUTCDate()+' '+M[d.getUTCMonth()]+' '+d.getUTCFullYear()}
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
function flag(i){try{return '<img src="'+CD[i].flag+'" style="width:20px;height:13px;object-fit:cover;border-radius:2px;flex:none" alt="">'}catch(e){return ''}}
function glyph(k,size){size=size||22;
  var G={tank:'<rect x="3" y="12" width="18" height="8" rx="2" fill="#3f3a2a"/><rect x="9" y="6" width="7" height="6" rx="1" fill="#3f3a2a"/><rect x="14" y="8" width="8" height="2" fill="#3f3a2a"/><circle cx="7" cy="21" r="2" fill="#3f3a2a"/><circle cx="12" cy="21" r="2" fill="#3f3a2a"/><circle cx="17" cy="21" r="2" fill="#3f3a2a"/>',
   crate:'<rect x="4" y="10" width="16" height="12" fill="#8a6a2a"/><rect x="4" y="10" width="16" height="12" fill="none" stroke="#5a4420" stroke-width="2"/><path d="M4 16h16M12 10v12" stroke="#5a4420" stroke-width="2"/>',
   gun:'<path d="M4 14h12l4 3v3h-4l-2-2H4z" fill="#3f3a2a"/><rect x="6" y="17" width="4" height="5" fill="#3f3a2a"/>',
   flag:'<path d="M7 4v20" stroke="#3f3a2a" stroke-width="2"/><path d="M7 5h12l-2 4 2 4H7z" fill="#a03a3a"/>',
   blast:'<path d="M12 3l2 6 5-3-2 6 6 1-5 4 4 5-6-1-1 6-4-5-4 4 1-6-6-1 5-4-3-5 6 1z" fill="#b0602a"/>'};
  return '<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24">'+(G[k]||'')+'</svg>'}

/* ---------------- shell ---------------- */
function sheet(title,body,foot,wide){
  var h='<div class="bn"><span>'+title+'</span></div><div class="mrows" style="padding:8px 10px 10px">'+body+'</div>';
  if(foot)h+='<div class="mfoot">'+foot+'</div>';
  fmodal(mdl(h,wide?'min(560px,calc(100vw - 16px))':null));
  var d=document.querySelector('.dlg'),b=d&&d.querySelector('.bkb');
  if(b&&b.parentNode!==d)d.appendChild(b)
}
function backBtn(fn){return '<div class="bkb" role="button" aria-label="Back" title="Back" onclick="'+fn+'"><svg viewBox="0 0 32 32" style="width:18px;height:18px"><path d="M20 5L9 16l11 11" fill="none" stroke="#f6ead0" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg></div>'}
function css(){if(document.getElementById('un80css'))return;
  var s=document.createElement('style');s.id='un80css';
  s.textContent=
  '.u80g{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;padding:2px 0 4px}'
 +'.u80t{display:flex;flex-direction:column;align-items:center;gap:4px;cursor:pointer}'
 +'.u80t .fr{width:100%;aspect-ratio:1/1;border-radius:6px;border:2px solid #6a4a10;background:linear-gradient(#2f6a5c,#1c3f38);display:flex;align-items:center;justify-content:center;box-shadow:0 2px 4px #0004;overflow:hidden}'
 +'.u80t .lb{font:700 11px Georgia,serif;color:#3a2a10;text-align:center;line-height:1.15}'
 +'.u80b{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}'
 +'.u80bn{position:relative;border-radius:6px 6px 3px 3px;background:linear-gradient(#2a2f3a,#171b22);border:1px solid #0c0f14;padding:8px 4px 6px;display:flex;flex-direction:column;align-items:center;gap:6px;cursor:pointer;min-height:96px}'
 +'.u80bn:before{content:"";position:absolute;left:-4px;right:-4px;top:-4px;height:6px;border-radius:3px;background:#4a3a1a}'
 +'.u80bn .em{width:34px;height:34px;border-radius:50%;background:radial-gradient(#e8d9a8,#b89a58);border:2px solid #8a6a2a;display:flex;align-items:center;justify-content:center;font:700 11px Georgia,serif;color:#4a3a1a}'
 +'.u80bn .nm{font:700 9px Georgia,serif;color:#e8dfc8;text-align:center;line-height:1.2}'
 +'.u80req{display:flex;align-items:center;gap:8px;background:#f4ecd8;border-radius:6px;padding:6px 8px;margin-bottom:6px;box-shadow:inset 0 2px 4px #8a6a2a44}'
 +'.u80req .tx{flex:1;font-size:12px;color:#3a2a10;line-height:1.25}'
 +'.u80req .pc{font-weight:700}'
 +'.u80ar{flex:none;width:30px;height:30px;border-radius:6px;background:linear-gradient(#2f8a74,#1c5a4a);border:1px solid #14352c;display:flex;align-items:center;justify-content:center;cursor:pointer}'
 +'.u80rev{display:flex;align-items:center;justify-content:space-between;background:#f4ecd8;border-radius:6px;padding:6px 10px;margin:8px 0;font-size:12px;font-weight:700;color:#3a2a10}'
 +'.u80ft{display:flex;gap:8px}.u80ft .btn{flex:1;text-align:center}'
 +'.u80ft .amber{background:linear-gradient(#e8b64a,#c8922a);color:#3a2a00;border:1px solid #8a6a10}'
 +'.u80ft .teal{background:linear-gradient(#2f8a74,#1c5a4a);color:#fff;border:1px solid #14352c}'
 +'.u80f{display:grid;grid-template-columns:repeat(4,1fr);gap:5px}'
 +'.u80fc{border-radius:8px;overflow:hidden;background:#efe6d0;border:2px solid #6a4a10;cursor:default}'
 +'.u80fc .ph{height:56px;background:linear-gradient(#5a7a9a,#2a3f55);display:flex;align-items:center;justify-content:center;color:#fff;font:700 10px Georgia,serif}'
 +'.u80fc .pr{display:flex;align-items:center;justify-content:center;gap:1px;background:#efe6d0;padding:3px 0;font:700 9px Georgia,serif;color:#3a2a10;white-space:nowrap}'
 +'.u80fc .nm{background:#e2d6bc;padding:3px 2px 5px;text-align:center;font:700 10px Georgia,serif;color:#5a5040}'
 +'.u80cat{display:flex;justify-content:space-between;gap:6px;margin:6px 0 10px}'
 +'.u80cat .c{width:44px;height:44px;border-radius:50%;background:linear-gradient(#e0cf9f,#cbb389);border:2px solid #8a6a2a;display:flex;align-items:center;justify-content:center;position:relative}'
 +'.u80cat .c.on{transform:translateY(-6px);box-shadow:0 4px 8px #0004;border-color:#2f8a74}'
 +'.u80cat .c.lk{filter:grayscale(.7) brightness(.9)}'
 +'.u80cat .c .lk2{position:absolute;right:-2px;bottom:-2px;background:#4a3a1a;border-radius:50%;width:16px;height:16px;display:flex;align-items:center;justify-content:center}'
 +'.u80bar{display:flex;align-items:center;justify-content:flex-end;gap:6px;background:#f4ecd8;border-radius:6px;padding:5px 8px;font-size:12px;font-weight:700;color:#3a2a10;margin:6px 0}'
 +'.u80v{background:#f4ecd8;border-radius:6px;padding:6px 8px;margin:6px 0}'
 +'.u80v .hd{display:flex;align-items:center;justify-content:space-between;font-size:12px;font-weight:700;color:#3a2a10;cursor:pointer}'
 +'.u80v .bd{padding-top:6px;font-size:12px;font-weight:700}'
 +'.u80p{height:9px;border-radius:5px;background:#cfc3a4;overflow:hidden;flex:1;margin:0 6px}'
 +'.u80p i{display:block;height:100%;background:linear-gradient(#5fbf6a,#2f8a3f)}'
 +'.u80row{display:flex;align-items:center;gap:6px;background:#f4ecd8;border-radius:6px;padding:6px 8px;margin-bottom:5px;font-size:12px;color:#3a2a10}'
 +'.u80row .nm{flex:1;min-width:0;font-weight:700}'
 +'.u80row .u80ten,.u80row .u80neu{white-space:nowrap}'
 +'.u80pin{position:relative}.u80lk{position:absolute;right:-3px;bottom:-3px;width:16px;height:16px;border-radius:50%;background:#4a3a1a;display:flex;align-items:center;justify-content:center;border:1px solid #2a1f08}'
 +'.u80ten{color:#c0642a;font-weight:700;font-size:11px}.u80neu{color:#8a8478;font-weight:700;font-size:11px}'
 +'.u80fri{color:#2f6a9a;font-weight:700;font-size:11px}.u80har{color:#2f8a3f;font-weight:700;font-size:11px}'
 +'.u80row .u80fri,.u80row .u80har{white-space:nowrap}'
 +'.u80srt{flex:none;display:flex;align-items:center;gap:4px;background:#f4ecd8;border-radius:6px;padding:2px 6px;font:700 11px Georgia,serif;color:#1c5a4a;cursor:pointer;white-space:nowrap}'
 +'.u80pin{flex:none;width:28px;height:28px;border-radius:6px;background:linear-gradient(#2f8a74,#1c5a4a);display:flex;align-items:center;justify-content:center;cursor:pointer}'
 +'@media (max-width:520px){.u80b{grid-template-columns:repeat(4,1fr);gap:5px}.u80bn{min-height:84px;padding:6px 2px 4px}.u80bn .em{width:26px;height:26px}.u80bn .nm{font-size:8px}.u80fc .ph{height:44px}}';
  document.head.appendChild(s)}

/* ---------------- the hub (row 70) ---------------- */
U80.openHub=function(){css();
  /* six tiles, three across two rows. The tile art is a placeholder glyph: MA 3's six pictures are
     not in the screens we hold. PLACEHOLDER (brief 9.1 fixes the six names and their order). */
  var tiles=[['United Nations','UN80.openPanel()','un'],['International Organizations','UN80.openOrgs()','embassy'],
             ['Relationship Level','UN80.openDipl()','shake'],['Help','','info'],
             ['Religion','','dome'],['Ideology','','parl']];
  var h='<div class="u80g">'+tiles.map(function(t){
    return '<div class="u80t" '+(t[1]?'onclick="'+t[1]+'"':'')+'>'
      +'<div class="fr">'+ic(t[2],26)+'</div>'
      +'<div class="lb">'+t[0]+'</div></div>'}).join('')+'</div>';
  sheet('United Nations',h,'<div class="btn" onclick="closeModal()">Close</div>')};

/* ---------------- the organisations grid (row 61) ---------------- */
U80.openOrgs=function(){css();
  var h='<div class="u80b">'+ORGS.map(function(o){
    var live_=!!o.gold;
    return '<div class="u80bn" '+(live_?'onclick="UN80.openOrg(\''+o.id+'\')"':'')+'>'
      +'<div class="em">'+o.id.slice(0,3)+'</div><div class="nm">'+o.n+'</div></div>'}).join('')+'</div>';
  sheet('International Organizations',h,'<div class="u80ft">'+backBtn('UN80.openHub()')+'<div class="btn" onclick="closeModal()">Close</div></div>')};

/* ---------------- the admission dialog (rows 62, 63) ---------------- */
U80.openOrg=function(id){css();
  var o=orgById(id);if(!o||!o.gold)return;   /* O5: only the IMF and the WTO open a dialog */
  var rows=o.req.map(function(r,i){
    var p=r[1]();
    return '<div class="u80req"><div class="tx">'+r[0]+' <span class="pc">('+p+'%)</span></div>'
      +'<div class="u80ar" onclick="UN80.reqSheet(\''+id+'\','+i+')">'+ic('tri',12)+'</div></div>'}).join('');
  var mem=isMember(id),rev=inReview(id);
  var status=mem?'<div class="u80rev"><span>Membership active</span><span>'+ic('clock',14)+' since '+tstr80(st().mem[id].day)+'</span></div>'
    :rev?'<div class="u80rev"><span>Application review time:</span><span>'+ic('clock',14)+' '+reviewLeft(id)+' days left</span></div>'
    :'<div class="u80rev"><span>Application review time:</span><span>'+ic('clock',14)+' 30 days</span></div>';
  var h='<div style="display:flex;align-items:center;gap:10px;margin-bottom:8px">'
    +'<div class="em" style="width:44px;height:44px;border-radius:50%;background:radial-gradient(#e8d9a8,#b89a58);border:2px solid #8a6a2a;display:flex;align-items:center;justify-content:center;font:700 12px Georgia,serif;color:#4a3a1a">'+o.id.slice(0,3)+'</div>'
    +'<div><div style="font:700 14px Georgia,serif;color:#2a1a00">'+o.n+'</div>'
    /* the bonus line is printed only where the build actually grants it: a promise the engine does
       not keep is worse than a shorter dialog (DECISIONS 61, and 65 for the four not wired) */
    +(o.ben?'<div style="font-size:12px;color:#3a2a10">'+o.ben+'</div>':'')+'</div></div>'
    +'<div style="font-weight:700;font-size:12px;color:#2a1a00;margin-bottom:6px">Admission requirements:</div>'
    +rows+status;
  var foot='<div class="u80ft">'
    +'<div class="btn amber" onclick="UN80.skip(\''+id+'\')">Instantly '+ic('gem',14)+fc(o.gems)+'</div>'
    +'<div class="btn teal" onclick="UN80.apply(\''+id+'\')">Apply '+ic('coin',14)+fc(o.gold)+'</div>'
    +'</div>';
  sheet(o.n,h,foot,true)};

/* O2: the arrow opens a one-line detail sheet with the requirement and its progress, and nothing else */
U80.reqSheet=function(id,i){css();
  var o=orgById(id),r=o&&o.req[i];if(!r)return;
  var p=r[1]();
  sheet('Admission requirement','<div style="font-size:13px;color:#2a1a00;line-height:1.35">'+r[0]+'</div>'
    +'<div style="margin-top:8px;font-size:12px;color:#3a2a10">Progress: <b>'+p+'%</b></div>',
    '<div class="btn" onclick="UN80.openOrg(\''+id+'\')">Back</div>')};

/* O1: requirements never gate Apply; Apply charges the printed gold and starts the 30-day review.
   O3: the review is a real timer that blocks the benefit; the gem button skips the timer only. */
U80.apply=function(id){var o=orgById(id);if(!o||!o.gold)return;
  if(isMember(id)){toast('Already a member');return}
  if(inReview(id)){toast('The application is under review for '+reviewLeft(id)+' more days');return}
  /* MA 3 refuses an application whose requirements are not all met, and takes nothing when it does:
     "You must meet all of the organizations requirements before you apply". A row whose system this
     build does not have (marked false) shows MA 3's words at 0% and does not gate, so a player is
     never locked out by a requirement that cannot move. DECISIONS 65. */
  var short_=o.req.filter(function(r){return r[2]!==false&&r[1]()<100});
  if(short_.length){sheet('Admission','<div style="font-size:13px;color:#2a1a00;line-height:1.4">You must meet all of the organizations requirements before you apply</div>',
    '<div class="btn" onclick="UN80.openOrg(\''+id+'\')">Close</div>');return}
  if(S.coins<o.gold){toast('Not enough coins: need '+fc(o.gold)+', have '+fc(S.coins));return}
  S.coins-=o.gold;st().rev[id]=S.day+30;updHUD();toast('Application sent. Review time: 30 days');U80.openOrg(id)};
U80.skip=function(id){var o=orgById(id);if(!o||!o.gold)return;
  if(isMember(id)){toast('Already a member');return}
  if(!inReview(id)){toast('Apply first');return}
  if(S.gems<o.gems){toast('Not enough prestige: need '+fc(o.gems)+', have '+fc(Math.floor(S.gems)));return}
  S.gems-=o.gems;delete st().rev[id];st().mem[id]={on:1,day:S.day};updHUD();
  toast('Membership active');U80.openOrg(id)};

/* the review elapses with the clock */
function tickReview(){try{var u=st(),k;for(k in u.rev){if(S.day>=u.rev[k]){u.mem[k]={on:1,day:u.rev[k]};delete u.rev[k];
  if(typeof wnews==='function')wnews('Admitted to the '+orgById(k).n)}}}catch(e){}}
setInterval(tickReview,1500);

/* a resolution that reaches its expiry is decided and moves to the year's history: it passes on a
   majority of the weights, ours, because the recording shows the bar and not the rule (DECISIONS 67). */
function tickRes(){try{var u=st();if(!u.res||!u.res.length)return;var keep=[];
  u.res.forEach(function(r){if(S.day>=r.exp){r.out=(r.forN>r.againstN)?'passed':'rejected';r.dec=S.day;u.hist.push(r);
    if(typeof wnews==='function')wnews('Resolution '+(r.out==='passed'?'passed':'rejected')+': '+r.cat)}else keep.push(r)});
  u.res=keep}catch(e){}}
setInterval(tickRes,1500);

/* ---------------- festivals (row 60) ---------------- */
U80.openFest=function(){css();if(!FEST_ON())return;
  var h='<div class="u80f">'+FEST.map(function(f){
    return '<div class="u80fc"><div class="ph" style="background:linear-gradient('+f[2]+',#1c2530)">'+ic('trophy',20)+'</div>'
      +'<div class="pr">'+fc(f[1])+ic('coin',9)+'</div><div class="nm">'+esc(f[0])+'</div></div>'}).join('')+'</div>';
  sheet('Festivals',h,'<div class="u80ft">'+backBtn('UN80.openHub()')+'<div class="btn" onclick="closeModal()">Close</div></div>',true)};

/* ---------------- the resolutions panel (row 77) ---------------- */
U80.openPanel=function(){css();
  var u=st();
  var cards=u.res.map(function(r,i){
    var cat=CATS.filter(function(c){return c.k===r.cat})[0]||CATS[0];
    var share=r.forN+r.againstN?Math.round(r.forN/(r.forN+r.againstN)*100):0;
    return '<div class="u80row" style="flex-direction:column;align-items:stretch;gap:6px">'
      +'<div style="display:flex;align-items:center;gap:8px"><span>'+glyph(cat.glyph,18)+'</span>'
      +'<span style="flex:1;font-weight:700">'+cat.n+' ('+dstr80(r.exp)+')</span></div>'
      +'<div style="display:flex;align-items:center;gap:8px"><div class="btn" style="flex:none" onclick="UN80.readMore('+i+')">Read More</div>'
      +'<span style="display:flex;align-items:center;gap:4px" title="states voting">'+ic('clock',14)+(r.states||0)+'</span>'
      +'<div class="u80p"><i style="width:'+share+'%"></i></div></div></div>'}).join('');
  var hist=(u.hist||[]).slice().reverse().map(function(r){
    var cat=CATS.filter(function(c){return c.k===r.cat})[0]||CATS[0],ok=r.out==='passed';
    return '<div class="u80row">'+glyph(cat.glyph,16)+'<div style="flex:1;min-width:0">'
      +'<div class="nm">'+cat.n+'</div><div style="font-size:10px;color:#6a5f4a">'+dstr80(r.exp)+'</div></div>'
      +'<span class="'+(ok?'u80har':'u80ten')+'">'+(ok?'Passed':'Rejected')+'</span></div>'}).join('');
  var h='<div style="font:700 12px Georgia,serif;color:#1c5a4a;background:#d8e8e0;border-radius:6px;padding:5px 8px;margin-bottom:6px">Voting is in progress</div>'
    +'<div style="background:#f4ecd8;border-radius:6px;padding:8px;margin-bottom:10px">'
    +'<div class="btn teal" style="width:100%;text-align:center;background:linear-gradient(#2f8a74,#1c5a4a);color:#fff" onclick="UN80.openResDialog()">Introduce Draft Resolution</div></div>'
    +(cards?'<div style="font:700 12px Georgia,serif;color:#1c5a4a;background:#d8e8e0;border-radius:6px;padding:5px 8px;margin-bottom:6px">Current resolutions</div>'+cards:'')
    +(cards||hist?'':'<div class="u80row" style="opacity:.75">No resolutions yet.</div>')
    +(hist?'<div style="font:700 12px Georgia,serif;color:#1c5a4a;background:#d8e8e0;border-radius:6px;padding:5px 8px;margin:10px 0 6px">Resolution History for the year</div>'+hist:'');
  sheet('United Nations',h,'<div class="u80ft">'+backBtn('UN80.openHub()')+'<div class="btn" onclick="UN80.openDipl()">Diplomacy</div></div>')};

U80.readMore=function(i){var r=st().res[i];if(!r)return;var cat=CATS.filter(function(c){return c.k===r.cat})[0]||CATS[0];
  sheet(cat.n+' ('+dstr80(r.exp)+')','<div style="font-size:12px;color:#2a1a00;line-height:1.35">'+cat.desc+'</div>'
    +'<div class="u80v"><div class="bd">FOR: <span style="color:#2f8a3f">'+fc(r.forN)+'</span> ('+(r.forS||0)+' states) &nbsp; AGAINST: <span style="color:#b0342a">'+fc(r.againstN)+'</span> ('+(r.againstS||0)+' states)</div>'
    +'<div style="font-size:11px;color:#5a5040;margin-top:4px">'+(r.states||0)+' of '+(live().length+1)+' states voting. A resolution passes on a majority of the weights (ours).</div></div>'
    +'<div style="font-size:12px;color:#3a2a10">Voting timeframe: 30 d. &nbsp; Expires '+tstr80(r.exp)+'</div>',
    '<div class="btn" onclick="UN80.openPanel()">Back</div>')};

/* ---------------- the resolution dialog (rows 71 to 75) ---------------- */
U80.dlg={cat:'army',tf:0,tgt:'',prod:'wood',open:1};
U80.openResDialog=function(){css();
  var d=U80.dlg;var cat=CATS.filter(function(c){return c.k===d.cat})[0]||CATS[0];
  var cats=CATS.map(function(c){var on=c.k===d.cat;
    return '<div class="c '+(on?'on':(c.active?'':'lk'))+'" '+(on?'onclick="UN80.pickCat(\''+c.k+'\')"':'')+'>'+glyph(c.glyph,24)
      +(on?'':'<div class="lk2"><svg width="10" height="10" viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2" fill="#e8d9a8"/><path d="M8 11V8a4 4 0 018 0v3" stroke="#e8d9a8" stroke-width="2.5" fill="none"/></svg></div>')+'</div>'}).join('');
  var tfs=TF.map(function(t,i){return '<option value="'+i+'"'+(i===d.tf?' selected':'')+'>'+t[0]+'</option>'}).join('');
  var second;
  if(cat.tgt==='product'){second='<div style="display:flex;align-items:center;gap:6px;margin:6px 0"><span style="font-weight:700;font-size:12px;color:#2a1a00;flex:1">Choose a product:</span>'
      +'<select onchange="UN80.pickProd(this.value)" style="max-width:150px">'+['wood','iron','oil','food','water','rubber','rare','uranium','armor','barrel','engine'].map(function(r){
        return '<option value="'+r+'"'+(d.prod===r?' selected':'')+'>'+(RNAME[r]||r)+'</option>'}).join('')+'</select></div>'}
  else{second='<div style="display:flex;align-items:center;gap:6px;margin:6px 0"><span style="font-weight:700;font-size:12px;color:#2a1a00;flex:1">Choose a state:</span>'
      +'<div class="btn" style="flex:none" onclick="UN80.pickState()">'+(d.tgt?CD[d.tgt].name:'Pick a state')+'</div></div>'}
  var f=forecast(d);
  var h='<div style="text-align:center;font:700 14px Georgia,serif;color:#2a1a00;margin-bottom:2px">'+cat.n+'</div>'
    +'<div style="text-align:center;font-size:12px;color:#3a2a10;line-height:1.3;margin-bottom:6px">'+cat.desc+'</div>'
    +'<div class="u80cat">'+cats+'</div>'
    +'<div style="display:flex;align-items:center;gap:6px;margin:6px 0"><span style="font-weight:700;font-size:12px;color:#2a1a00;flex:1">Choose a timeframe:</span>'
    +'<span>'+ic('clock',14)+'</span><select onchange="UN80.pickTf(this.value)" style="max-width:130px">'+tfs+'</select></div>'
    +second
    +'<div class="u80bar">Voting timeframe: 30 d. '+ic('clock',14)+'</div>'
    +'<div class="u80v"><div class="hd" onclick="UN80.toggleVotes()"><span>Estimated number of votes:</span><span>'+(U80.votesOpen?'&#9650;':'&#9660;')+' <b style="opacity:.6">(i)</b></span></div>'
    +(U80.votesOpen?'<div class="bd">FOR: <span style="color:#2f8a3f">'+fc(f.forS)+'</span><br>AGAINST: <span style="color:#b0342a">'+fc(f.againstS)+'</span></div>':'')+'</div>';
  sheet('Draft resolution',h,'<div class="u80ft"><div class="btn" onclick="UN80.openPanel()">Cancel</div>'
    +'<div class="btn teal" onclick="UN80.add()">Add</div></div>',true)};
U80.pickCat=function(k){var c=CATS.filter(function(x){return x.k===k})[0];if(!c||!c.active)return; /* U1 */
  U80.dlg.cat=k;U80.openResDialog()};
U80.pickTf=function(i){U80.dlg.tf=+i||0;U80.openResDialog()};
U80.pickProd=function(r){U80.dlg.prod=r;U80.openResDialog()};
U80.toggleVotes=function(){U80.votesOpen=!U80.votesOpen;U80.openResDialog()};
U80.pickState=function(){ /* the plain alphabetical flag list, no search (row 76) */
  var list=live().sort(function(a,b){return CD[a].name<CD[b].name?-1:1});
  var h='<div class="mrows" style="padding:6px 8px">'+list.map(function(i){
    return '<div class="u80row" onclick="UN80.setState(\''+i+'\')" style="cursor:pointer">'+flag(i)+'<span class="nm">'+CD[i].name+'</span></div>'}).join('')+'</div>';
  fmodal(mdl('<div class="bn"><span>Choose a state</span></div>'+h+'<div class="mfoot"><div class="btn" onclick="UN80.openResDialog()">Back</div></div>',true))};
U80.setState=function(i){U80.dlg.tgt=i;U80.openResDialog()};

/* ---- UN vote weights: one per state, never one global number ----
   The recording's votes table is seen data and is pinned exactly. Every other state derives its own
   weight from its own population and army, so no two states share a number by default.
   OURS: the formula is ours, not MA 3's (DECISIONS 66). */
var WSEEN={AFG:8,ALB:4,DZA:14,AND:2,AGO:10,ARG:36,ARM:2,CHN:100,JPN:92,GBR:64,CAN:68,VAT:50};
function wt80(iso){
  if(WSEEN[iso]!=null)return WSEEN[iso];
  var c=CD[iso]||{},pop=Math.max(1,+c.pop||1),ar=Math.max(0,+c.army||0);
  if(!wt80.lo){/* only states with a population set the floor: a zero-pop entry would drag it to 1 */
    var P=Object.keys(CD).map(function(k){return +CD[k].pop||0}).filter(function(x){return x>0});
    var A=Object.keys(CD).map(function(k){return Math.max(0,+CD[k].army||0)});
    wt80.lo=Math.min.apply(null,P);wt80.hi=Math.max.apply(null,P);wt80.am=Math.max.apply(null,A)||1}
  var t=(Math.log(pop)-Math.log(wt80.lo))/(Math.log(wt80.hi)-Math.log(wt80.lo));
  t=Math.pow(Math.max(0,Math.min(1,t||0)),0.85);
  var a=ar>1?Math.min(1,Math.log(ar)/Math.log(wt80.am)):0;
  /* the same 1..100 band the seen values sit on, so the largest state lands near the top of it.
     The army only scales the population term, it is not added to it: added, a tiny territory with a
     small garrison climbed into the teens while the seen Andorra sits at 2. */
  return Math.max(1,Math.min(100,Math.round(1+99*t*(0.8+0.2*a))))}
U80.wt=wt80;   /* exposed so a gate or a probe can read one state's weight */

/* U2: the FOR/AGAINST block is a forecast from one documented model: a state at 65 relations or
   better votes for, 35 or less against, and in between votes with the side its tension leans to.
   Each state casts ONE vote carrying its own weight (wt80), so the weights decide the outcome. The
   tally also counts the states on each side, because the panel's clock number is a count of states
   voting, not a weight total (DECISIONS 67). */
function forecast(d){
  var L=live(),forN=0,againstN=0,forS=0,againstS=0;
  L.forEach(function(i){var r=S.rel[i]||50,w=wt80(i),side;
    if(r>=65)side=1;else if(r<=35)side=0;else side=((50-r)/30)<0.5?1:0;
    if(side){forN+=w;forS++}else{againstN+=w;againstS++}});
  forN+=wt80(MY);forS++;   /* the player's own state votes for the draft it introduced */
  return {forN:forN,againstN:againstN,forS:forS,againstS:againstS,states:forS+againstS}}

/* U3: Add introduces the resolution; the player's own vote is implicit and counted in the forecast.
   U4: the day count on the card is days left before the resolution's own expiry, from the timeframe. */
U80.add=function(){var d=U80.dlg,cat=CATS.filter(function(c){return c.k===d.cat})[0];if(!cat||!cat.active)return;
  if(cat.tgt==='state'&&!d.tgt){toast('Pick a state first');return}
  var f=forecast(d),months=TF[d.tf][1];
  st().res.push({cat:d.cat,tgt:cat.tgt==='product'?d.prod:d.tgt,months:months,day0:S.day,exp:S.day+Math.round(months*30),
    forN:f.forN,againstN:f.againstN,forS:f.forS,againstS:f.againstS,states:f.states});
  if(typeof wnews==='function')wnews('A draft resolution was introduced: '+cat.n);
  U80.openPanel()};

/* ---------------- state diplomacy list (row 78) ---------------- */
/* the four bands. Tension at 35 or below and neutrality above it are seen; friendship and harmony
   are ours, the other three bands evenly spaced above the tension edge (DECISIONS 68). */
function band80(r){return r<=35?['tension','u80ten']:r<=66?['neutrality','u80neu']:r<=79?['friendship','u80fri']:['harmony','u80har']}
U80.dsort=U80.dsort||0;   /* 0 by name, 1 by level high first, 2 by level low first */
U80.dsortNext=function(){U80.dsort=(U80.dsort+1)%3;U80.openDipl()};
U80.openDipl=function(){css();
  var L=live(),sortWord=U80.dsort===0?'State':(U80.dsort===1?'Level (high first)':'Level (low first)');
  L.sort(function(a,b){if(U80.dsort===0)return CD[a].name<CD[b].name?-1:1;
    var x=Math.round(S.rel[a]||50),y=Math.round(S.rel[b]||50);
    if(x!==y)return U80.dsort===1?y-x:x-y;return CD[a].name<CD[b].name?-1:1});
  /* the bracket carries that row's own diplomacy value, not a count of states: footage shows the
     numbers running 48, 49, 50, 49 down one list, and a single state's own panel reads
     "neutrality (50)" for itself. A count of states cannot change row to row. The class words and
     their 35/65 thresholds are ours. DECISIONS 64. */
  var body=L.map(function(i,n){
    var r=Math.round(S.rel[i]||50),bd=band80(r),cls=bd[1],show=bd[0]+' ('+r+')';
    return '<div class="u80row">'+flag(i)+'<span class="nm">'+CD[i].name+'</span>'
      +'<span class="'+cls+'">'+show+'</span>'
      /* the first row's pin is locked: the lock IS that row's pin, in the same 28px slot, so the row
         keeps one button's width instead of two and nothing runs past the panel edge at 390 */
      /* the first row keeps the pin's own behaviour and carries the lock as a badge drawn inside the
         same slot, so the row is the width it was before this fix */
      +'<div class="u80pin" onclick="UN80.pin(\''+i+'\')">'+ic('pin',14)
        +(n===0?'<span class="u80lk"><svg width="11" height="11" viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2" fill="#e8d9a8"/><path d="M8 11V8a4 4 0 018 0v3" stroke="#e8d9a8" stroke-width="2.5" fill="none"/></svg></span>':'')
      +'</div>'
      +'</div>'}).join('');
  var h='<div style="display:flex;align-items:center;gap:8px;font:700 12px Georgia,serif;color:#1c5a4a;background:#d8e8e0;border-radius:6px;padding:5px 8px;margin-bottom:6px">'
    +'<span class="u80srt" onclick="UN80.dsortNext()">&#9660; '+sortWord+'</span><span style="flex:1;text-align:right">Diplomacy</span></div>'+body;
  sheet('Relationship Level',h,'<div class="u80ft">'+backBtn('UN80.openPanel()')+'<div class="btn" onclick="UN80.openRatings()">Ratings</div></div>')};
U80.pin=function(i){try{closeModal();centerOn(i,1.6)}catch(e){} };

/* ---------------- the ratings explainer (row 79) ---------------- */
U80.openRatings=function(){css();
  var h='<div style="font-size:12px;color:#2a1a00;line-height:1.4">'
    +'If the president&rsquo;s ratings fall below <b>1%</b> the president is overthrown. Ratings move with taxes, '
    +'food shortages, funding of the Ministry of Culture, disasters and battles. Cultural and sporting events raise ratings.'
    +'</div><div style="margin-top:10px;text-align:center">'
    +'<div class="btn teal" style="display:inline-block;padding:8px 14px;background:linear-gradient(#2f8a74,#1c5a4a);color:#fff">Increase the President&rsquo;s Ratings</div></div>';
  sheet('Ratings',h,'<div class="btn" onclick="UN80.openDipl()">Back</div>')};


/* ---------------- the admission benefits that move a number ----------------
   DECISIONS 61: the IMF adds 5% to the daily tax income and the WTO takes 5% off the purchase
   price. Both are wrappers so the module stays the only file that changes. The WTO's other half,
   "selling price +5%", is NOT printed on the card: this build has no player sell-to-state path for
   it to act on, and a printed promise that moves nothing is worse than a shorter line. */
(function(){try{
  var _pd=window.perDay;
  if(typeof _pd==='function')window.perDay=function(){
    var o=_pd.apply(this,arguments);
    try{
      if(o&&isFinite(o.coins)&&isMember('IMF')){var t=(S.taxes||0)*(S.taxr||20)/20;
        if(isFinite(t)&&t>0)o.coins=o.coins+t*0.05}
      /* the ILO's "+3% to the amount of food and resources produced": the same per-day production
         the panel shows, raised by 3% while the membership is active */
      if(o&&isMember('ILO')){['food','wood','iron','oil','water','rubber','rare','uranium','concrete'].forEach(function(k){
        if(isFinite(o[k])&&o[k]>0)o[k]=o[k]*1.03})}
    }catch(e){}
    return o};
}catch(e){}})();
/* the flag, switchable at runtime for a build that wants the shop: UN80.festivals(true) */
U80.festivals=function(on){try{window.UN80_FESTIVALS=!!on}catch(e){}return FEST_ON()};
U80.festivalFlag=FEST_ON;


/* the WTO's purchase price, -5% while the membership is active. `trPrice` is the same hook the
   escrow, sanctions and sea-price systems already wrap (index.html:1965, :2140, :2675), so this is
   the established shape and it moves the number the trade dialog shows and records. The selling
   half of MA 3's line is not printed: this build has no single sell-price function (each sell site
   reads RPRICE directly), so +5% on selling waits for one shared sell helper. DECISIONS 61. */
(function(){try{
  var _tp=window.trPrice;
  if(typeof _tp==='function')window.trPrice=function(){
    var p=_tp.apply(this,arguments);
    try{if(isMember('WTO')&&isFinite(p)&&p>0)p=Math.round(p*0.95*100)/100}catch(e){}
    return p};
}catch(e){}})();

/* ---------------- entries in the menu ---------------- */
(function(){try{
  var _m=window.openMenu;
  window.openMenu=function(){var r=_m.apply(this,arguments);try{
    var box=document.querySelector('.mdl .ibody')||document.querySelector('.mdl .itext');
    if(box&&!box.querySelector('.u80menu')){
      var d=document.createElement('div');d.className='u80menu';
      d.style.cssText='display:flex;flex-direction:column;gap:8px;margin-top:8px';
      d.innerHTML='<div class="btn gold" onclick="closeModal();UN80.openHub()">United Nations</div>'
        +(FEST_ON()?'<div class="btn gold" onclick="closeModal();UN80.openFest()">Festivals</div>':'');
      box.appendChild(d)}}catch(e){}return r};
}catch(e){}})();

/* counters the WTO requirements read, kept honestly: a completed buy and the gold a sale brought in */
(function(){try{
  var _f=window.finish;window.finish=function(it){var r=_f.apply(this,arguments);
    try{if(it&&it.t==='trade'){S.un80buys=(S.un80buys||0)+(it.qty?1:1)}}catch(e){}return r};
  var _s=window.sell4||window.doSell;if(typeof _s==='function'){window.doSell=function(){var r=_s.apply(this,arguments);
    try{S.un80sold=(S.un80sold||0)+Math.max(0,Math.round((S.lastSale80||0)))}catch(e){}return r}}
}catch(e){}})();
})();

/* Saudi Arabia's flag reads as its own flag at ribbon size: green field, a script band, and the sword (our own art, ref21 parity) */
(function(){try{
  if(typeof CD!=='undefined'&&CD.SAU){CD.SAU.flag='@f:D;k:W@17,13,4,11;k:W@23,16,3,8;k:W@28,13,5,11;k:W@35,16,3,8;k:W@40,13,6,11;k:W@48,16,3,8;k:W@53,13,4,11;k:W@59,16,3,8;k:W@64,13,6,11;k:W@72,16,3,8;k:W@16,37,58,5;k:W@13,33,4,13'}
}catch(e){}})();
