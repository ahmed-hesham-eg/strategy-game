/*bld*/window.__B=(window.__B||[]);window.__B.push('setup73.js@20261211900000');/*bld*/
/* MA 3 parity: the ATTACK SETUP screen, reshaped to Ahmed's own recording (catalogue
   MA3_AHMED_RECORDING_ATTACK_01, frames a_071 and a_075). Decision 78 in DECISIONS.md.
   SEEN in the footage and built to it: the two-sided header with both flags and names, a comparison bar
   with one marker, a row per unit type with a count field and an up-arrow, a green fill on a row that has
   a value, the cost printed in two currencies at once with gold red when unaffordable, the
   "Troop deployment point: <place>" footer with a Change button, and a confirmation whose two buttons are
   United Nations and Attack with no Cancel.
   OURS, named ours in DECISIONS: the per-type price table, the two fractions of that one sum, the gem rush
   price, what the deployment point actually does, and the Instantly button's shape. */
(function(){
if(window.SET73)return;window.SET73=1;
/* The shipped sheet pins an attack row to 42px on a phone while the unit art inside it is 52 and the
   up-arrow is 44, so every row overflowed its own box at 390. The art is capped to the row and the row is
   given back the height its contents need; a short landscape screen keeps the smaller row. */
try{var st=document.createElement('style');st.id='s73css';st.textContent=[
 'html body .atk div.urow{overflow:hidden}',
 'html body .atk div.urow .ua{max-height:100%;overflow:hidden}',
 /* the unit art is 52 tall and the short-screen row is 50, so the art's own box, its link, its svg and its
    image all hung 2px below the row. Every one of them is capped to the box that holds it. */
 'html body .atk div.urow .ua>*,html body .atk div.urow .ua a,html body .atk div.urow .ua svg,html body .atk div.urow .ua img{display:block;max-height:100%!important;overflow:hidden}',
 '@media (max-height:520px){html body .atk div.urow .ua{height:auto!important;max-height:46px!important;overflow:hidden}html body .atk div.urow .ua a,html body .atk div.urow .ua svg,html body .atk div.urow .ua img{height:46px!important;max-height:46px!important;width:auto!important}html body .atk div.urow .upbtn{max-height:44px;overflow:hidden}html body .atk div.urow .ua .a13c{height:46px!important;max-height:46px!important;overflow:hidden}html body .atk div.urow .ua .a13c svg{height:46px!important;max-height:46px!important}}',
 'html body .atk .ucols{overflow-y:auto}',
 'html body #f2 .mfoot .btn.s73b{height:44px!important;min-height:44px!important}',
 /* the forecast line under the odds (prem/p3.js #p3fc) is taller than the 32px the shipped sheet gives
    the odds box, so at a wide viewport it painted below the header's bottom border and over the first
    unit row. Both boxes now take the height their own content needs; nothing is clipped and nothing is
    painted outside the border at any width. */
 /* ref01's header is one photo banner: 93px of picture plus 8px of shadow, with the VS strip, the progress bar and
    an info button drawn on top. Our header is flat, and the frame's picture is an art call that is not being made
    here - what is matched is the GEOMETRY, so the roster starts where the frame's does. 81 here plus the 20px
    signer line under it puts the first card top at 101, which is exactly the frame's first card top, and the
    frame's own fifth card then clips against the footer plate by about 6px - parity, not a regression. */
 /* fix79 (G70, DECISIONS 312): the frame's own pixels put the plates at y13..92 with 9px of bare background under
    them and the roster's first card at 101, and ref01 carries no signed line in that strip (rows 93..100 are a
    light tan band with no glyphs at 6x). So the band takes the frame's 92 - 13 of sky plus the plates' 79 - and
    the signer line comes out of the flow into that sky, which leaves the 9px gap and keeps the first card at 101.
    243's 101 target still holds; its 81 + 20px signer arithmetic is what this replaces. */
 'html body .atk .ahd{height:92px!important;min-height:92px!important;align-items:center;padding-top:13px!important;margin-bottom:9px!important}',
 'html body .atk .ucols{margin-top:0!important;padding-top:0!important}',
 'html body .atk .p97sign{position:absolute!important;top:0!important;left:0!important;right:0!important;height:13px!important;border-bottom:0!important;padding:0 8px!important;font-size:10px!important;line-height:13px!important;opacity:.85}',
 /* 81px is the frame's geometry at a desktop width, where the odds line and its losses sub-line fit in two rows. On a
    phone they wrap to four and the box overflowed onto the signer line below it, so the attack-force line, the losses
    line and "Signed:" printed over each other. Under 700 the box grows to its content instead: the header is taller on
    a phone and nothing overlaps. The 101 measurement is a desktop measurement and is unchanged. */
 '@media (max-width:700px){html body .atk .ahd{height:auto!important;min-height:81px!important}}',
 'html body .atk .odds{height:auto!important;min-height:32px;padding-top:2px;padding-bottom:4px;overflow:visible}',
 /* ref01 measured: a unit card is 75 tall with a 5px gap under it, so nine rows sit in a 396px roster and the
    ninth is fully visible. Ours was a 68 card plus a 23 gap - the gap was the per-row Limit caption this file
    printed under every row, which ref01 does not have and which had no mechanic behind it. The caption is gone,
    the card takes the frame's 75, and the column gap is the frame's 5. */
 'html body .atk div.urow{height:75px!important;min-height:75px!important;max-height:75px!important;flex:none!important;margin:0!important;grid-template-rows:38px 26px!important}',
 'html body .atk .ucol{gap:5px!important}',
 /* ref01 draws a real draggable bar, 16 tall, with a gold knob; ours was a 10px track under an 18px thumb. The hit
    box was already 16, so this is the drawing catching up with the target. */
 'html body .atk .urow input[type=range]{height:16px!important}',
 'html body .atk .urow input[type=range]::-webkit-slider-runnable-track{height:16px!important;border-radius:8px;background:linear-gradient(#c9b077,#9d7f45);border:1px solid #7a6132}',
 'html body .atk .urow input[type=range]::-webkit-slider-thumb{width:20px!important;height:20px!important;margin-top:-3px!important;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ffe9a8,#d8a52a 60%,#a97c14);border:1px solid #7a5a10;box-shadow:0 1px 2px #0006}',
 '@media (max-width:480px){html body .atk div.urow{padding-left:2px;padding-right:2px}html body .atk div.urow .upbtn{width:26px;min-width:26px}}',
 '@media (max-width:500px){html body .atk div.urow .upbtn{width:26px;min-width:26px}}',
 '@media (max-height:520px){html body .atk div.urow .upbtn{min-height:0!important;height:36px!important;max-height:100%!important;align-self:center}}',
 '@media (max-height:520px){html body .atk div.urow{height:50px!important;min-height:50px!important;flex:none;grid-template-rows:1fr}html body .atk .urow input[type=range]{display:none}html body .atk .ucols{overflow-y:auto}}'
].join('');document.head.appendChild(st)}catch(e){}
var RA0=window.renderAttack;
var UP0=window.atUpd;
/* No captured copy of window.atGo is kept: the confirmation and Instantly used to call a GO0 snapshot taken when
   this script loaded, so a wrapper or an instrument installed on window.atGo afterwards never ran on a confirmed
   attack (a gate counting atGo calls read 0 while the order was really queued). Both call the live function, so
   the chain this script was written to preserve still runs and later patches are not bypassed. */
var AD0=window.atkDays;

/* ---------------- the cost: one sum, and four charges taken off it ----------------
   The price of a type is its combat value (UNITS[].pw), so sum = the nine counts x their prices is exactly the
   power the header prints, and every cost already shipping is unchanged. The unit's build price
   (UNITS[].coin) exists and is NOT used: at 40 coins for infantry the fractions would have to drop to a
   quarter of their size to keep attacks in range, which is a rebalance wearing a formula's clothes. Both the
   table and this reason are in DECISIONS.
   The line prints four figures and all four are really taken, in two places:
     atGo() -> pay():              coins = ceil(sum x 0.01), oil = ceil(sum x 0.002)
     the war47 wrapper, index.html:5719, after the order is queued:
                                   iron = ceil(p x 0.0005 x (1 + d/900))
                                   food = ceil(p x 0.001  x (1 + d/900))
                                   oil += ceil(p x 0.002  x (d/900))
   where p is the same attack power and d is the distance. So the oil on the line is the SUM of those two oil
   charges, not one share of the sum, which is why it reads 19,265 on a 3,082,900 sum and not 6,166. The gate
   compares every printed figure against what the treasury actually moves by, so the line cannot drift away
   from the charges. (An earlier version of this comment said the oil was simply ceil(sum x 0.002); the
   verifier measured the real charges and this comment now describes them.) */
function sumOf(){var s=0;UNITS.forEach(function(u){s+=(AT.u[u.id]||0)*(u.pw||0)});return s}

/* ---------------- the deployment point ----------------
   The footage shows a place with a Change button and does not say what it does. Ours: the army marches from
   the point you choose, so the arrival days and the gem price are computed from it. Default is your capital,
   which is what the engine did before this screen existed. */
function deployIso(){return (S.deploy73&&CD[S.deploy73])?S.deploy73:MY}
window.SET73={deployIso:deployIso,sum:sumOf,price:function(iso){return Math.max(1,atkDays(iso||AT.iso))},
  pick:pick,info:info,confirm:go,un:un,rush:rush,fill:fill};
window.atkDays=function(iso){
 try{if(deployIso()!==MY&&CD[deployIso()]&&CD[iso]){var a=CD[deployIso()].m,b=CD[iso].m;
  return Math.max(2,Math.min(12,Math.round(Math.hypot(a.cx-b.cx,a.cy-b.cy)/110)))}}catch(e){}
 return AD0.apply(this,arguments);
};

/* ---------------- decoration: everything the footage has that the screen did not ---------------- */
function rows(){return [].slice.call(document.querySelectorAll('.atk .urow'))}
function fill(){
 rows().forEach(function(r){
  var i=r.querySelector('.numin'),id=i&&i.getAttribute('id').replace(/^an_/,'');
  if(!i||!id)return;
  var have=Math.max(0,S.units[id]||0),v=Math.max(0,Math.min(have,+i.value||0));
  /* DECISIONS 244: ref40's green is a fill inside the groove, running from the groove's left edge to the knob,
     and its number box is plain cream (255,242,216). The green was ours, on the box; it is gone from the box and
     painted into the groove instead. One ratio drives both: the knob is placed by the input's own value/max, and
     --pf is that same ratio turned into the length the groove's gradient paints to, so the paint and the knob
     cannot disagree. --tw is the knob's width, declared once in prem/deploy75.css and read back here rather than
     kept as a second copy; (width - tw) is the knob's travel and half of it is where the knob's centre sits. */
  i.style.background='';i.style.backgroundImage='';i.style.backgroundColor='#fff2d8';
  var sl=r.querySelector('input[type="range"]');
  if(sl){
   var tw=parseFloat(getComputedStyle(sl).getPropertyValue('--tw'))||26;
   var W=sl.clientWidth||0,len=0;
   if(v>0&&have>0&&W>tw)len=Math.round(Math.min(1,v/have)*(W-tw)+tw/2);
   sl.style.setProperty('--pf',len+'px');
  }
  /* the ceiling is the army you own, so it is printed under the row and the step arrow dims at it; the
     green fill keeps its own meaning - a share of what you hold - and is not used as the ceiling signal */
  var uu=(typeof UBYID!=='undefined'&&UBYID[id])||null,top=v>=have,full=have>0&&v>=have,nb=r.querySelector('.upbtn');
  if(nb){if(top){nb.style.opacity='.45';nb.setAttribute('aria-disabled','true')}else{nb.style.opacity='';nb.removeAttribute('aria-disabled')}}
  /* one line per unit, keyed by the unit id and moved to follow its row: order73 re-sorts the rows after the
     first paint, and a line that only ever sat at its first position would drift to the top of the column */
  /* The per-row "Limit: N <unit> (all you have)" caption is gone: ref01 has no such line, nothing is refused at
     the ceiling and nothing is spent reaching it, so it was invention holding 23px of every row. The ceiling still
     works the same way - the count field is capped at what you hold and the step arrow dims at it, below. */
 });
}
function decorate(){
 var f=document.querySelector('.atk .afoot');if(!f)return;
 /* The "Troop deployment point: <place>" line and its Change button are gone from this screen: the deployment
    point is set in the army room, and printing it twice meant two controls for one setting, only one of which
    could be pressed at the start of a game. The point still governs this screen - atkDays() and the gem price
    both read deployIso() - it is simply no longer re-offered here. The two buttons that lived in that strip are
    OURS, not the frame's, and they do something: the gem rush and the cost explanation. They move into the
    footer beside Cancel and Attack rather than leaving with the strip. */
 var b=f.querySelector('#atgo');
 /* The Attack button asks before it pays: a real tap on it opens the confirmation. atGo() itself is left
    alone, so every test harness and gate that orders an attack by calling it still gets the plain chain. */
 if(b&&b.getAttribute('data-c73')!=='1'){b.setAttribute('data-c73','1');b.onclick=function(e){if(e&&e.preventDefault)e.preventDefault();go()}}
 fill();
 /* The signer line belongs to the screen, not to the moment an order is signed: signAttack() used to run only
    inside the openAttack wrapper, so the signer was invisible until the player had already committed. */
 try{if(window.P3CH2&&P3CH2.sign)P3CH2.sign()}catch(e){}
}
/* The recording's order, read row-wise across the two columns: Infantry, Cannons, APC, Tanks,
   Helicopters, Bombers, Submarines, Warships, Aircraft Carriers. The shipped sheet builds two
   columns (inf apc heli sub carr | can tank bomb ship), which reads in that order only while the
   two columns sit side by side; stacked on a phone it reads down the left column first. When the
   columns are stacked, the rows are re-ordered into one column in the recording's sequence, and
   when they are side by side they go back to the shipped two. */
var ORDL=['inf','apc','heli','sub','carr'],ORDR=['can','tank','bomb','ship'];
var ORDSEQ=['inf','can','apc','tank','heli','bomb','sub','ship','carr'];
function order73(){
 var uc=document.querySelector('.atk .ucols');if(!uc)return;
 var cs=uc.querySelectorAll('.ucol');if(cs.length!==2)return;
 var by={};[].forEach.call(uc.querySelectorAll('.urow'),function(r){var n=r.querySelector('input.numin');if(n)by[n.id.slice(3)]=r});
 var r0=cs[0].getBoundingClientRect(),r1=cs[1].getBoundingClientRect();
 var stacked=r1.top>r0.top+4;
 if(stacked){
  ORDSEQ.forEach(function(id){if(by[id])cs[0].appendChild(by[id])});
  cs[1].style.display='none';
 }else{
  cs[1].style.display='';
  ORDL.forEach(function(id){if(by[id])cs[0].appendChild(by[id])});
  ORDR.forEach(function(id){if(by[id])cs[1].appendChild(by[id])});
 }
 /* moving a row to the end of its column leaves its limit line behind, so put the lines back under their
    rows once the order is settled - this is the last thing that touches row order */
 try{fill()}catch(e){}
}
window.renderAttack=function(){RA0.apply(this,arguments);try{decorate();order73();fc73()}catch(e){console.log('set73',e)}};
/* the limit line and the dimmed arrow follow the quantity as it changes, not only when the screen renders */
(function(){try{var _a=atUpd;atUpd=function(){var r=_a.apply(this,arguments);try{fill()}catch(e){}return r}}catch(e){}})();
window.atUpd=function(){var r=UP0.apply(this,arguments);try{fill();order73();fc73()}catch(e){}return r};
/* The shipped odds line already says the win chance in a sentence ("Win chance: 100%, victory is certain."),
   so our forecast line must not say it again: it keeps the two things that sentence does not carry, the
   losses on each side and the days. The numbers still come from P3.forecast, so it is the same forecast,
   printed once. */
function fc73(){
 try{
  var e=document.getElementById('p3fc');if(!e)return;
  var f=window.P3&&P3.forecast?P3.forecast(AT.iso,AT.u):null;
  if(!f||f.none)return;
  var t='Losses '+Math.round(f.lossWin*100)+'% if you win / '+Math.round(f.lossLose*100)+'% if you lose &middot; '+f.days+' d';
  if(e.innerHTML!==t)e.innerHTML=t;
 }catch(x){}
}

/* ---------------- Change: pick the country the army marches from ---------------- */
function pick(){
 var mine=[MY].concat(Object.keys(S.cap||{}).filter(function(i){return i!==MY&&CD[i]}));
 var h='<div class="bn"><span>Troop deployment point</span></div><div class="mbody" style="max-height:56vh;overflow:auto">'
  +'<p class="pt" style="font-size:12px">Your army marches from here, so the arrival time and the rush price are counted from the point you pick.</p>'
  +mine.map(function(i){var on=i===deployIso();
    return '<div class="row" style="height:44px;margin-bottom:4px" onclick="SET73.set(\''+i+'\')"><span style="display:flex;align-items:center;gap:8px">'+flag(i,24,16)+'<b>'+CD[i].name+'</b>'+(i===MY?' (capital)':'')+'</span><span style="font-size:12px">'+atkDays(AT.iso)+' d.'+(on?' \u2713':'')+'</span></div>'}).join('')
  +'</div><div class="mfoot"><div class="btn green" style="height:44px;min-width:90px" onclick="closeModal()">Close</div></div>';
 fmodal(mdl(h,'min(460px,calc(100% - 16px))'));
}
window.SET73.set=function(i){
 if(!CD[i])return;
 S.deploy73=i;closeModal();renderAttack();
 toast('Troop deployment point: '+CD[i].name+' ('+Math.max(1,atkDays(AT.iso))+' days to '+CD[AT.iso].name+')');
};

/* ---------------- i: where the number comes from ---------------- */
function info(){
 var parts=UNITS.filter(function(u){return (AT.u[u.id]||0)>0});
 var s=sumOf();
 /* display:block, not the .mbody flex: as a flex container the body centred its single item, and with the grid
    taller than the 56vh the body allows, the first row of that item landed 17px above the body's own scroll origin -
    in the DOM, printed by every gate that read it, and invisible to the player because nothing can scroll above the
    origin. Measured on build 20261209500000: #p11band at y76.1 against #p11body's client top at 93 (DECISIONS 286). */
 var h='<div class="bn"><span>Attack cost</span></div><div class="mbody" id="p11body" style="max-height:56vh;overflow:auto"><div id="p11grid">'
  +(function(){var a=document.getElementById('atodds'),b=document.getElementById('p3fc'),t=[];
     if(a&&a.textContent.trim())t.push('<b>'+a.textContent.trim()+'</b>');
     if(b&&b.innerHTML.trim())t.push(b.innerHTML);
     /* the band carries no type in either of the frames (DECISIONS 236, 244): the force sentence and the losses
        line live here, behind the (i), instead of over the comparison bar */
     return t.length?'<p class="pt" id="p11band" style="font-size:11px">'+t.join(' ')+'</p>':''})()
  +'<p class="pt" style="font-size:11px">Two charges, both taken when the army marches: gold at 1% of the units you send times their values, and oil at 0.8975% of that same gold figure - the frame\'s own rate, 4,044 oil on 450,553 gold. No iron and no food comes off the stock.</p>'
  +'<div class="p11rows">'
  +(parts.length?parts.map(function(u){return '<div class="row" style="height:22px;font-size:11px;white-space:nowrap"><span>'+u.n+' '+fmt(AT.u[u.id])+' \u00d7 '+u.pw+' = '+fmt(AT.u[u.id]*u.pw)+'</span></div>'}).join('')
     +'<div class="row" style="height:22px;font-size:11px;white-space:nowrap"><b>Sum '+fmt(s)+'</b></div>'
     :'<p class="pt" style="font-size:12px">No units chosen yet.</p>')
  +(function(){var cs=atCost()||{},rows='';Object.keys(cs).forEach(function(k){rows+='<div class="row" style="height:22px;font-size:11px;white-space:nowrap"><span>'+k.charAt(0).toUpperCase()+k.slice(1)+' '+fc(cs[k])+'</span></div>'});return rows})()
  +'</div>'
  /* The thing that constrains this layout is the BODY's width, not the viewport's: at an 800 viewport the dialog is
     506 wide, so a viewport media query left three columns inside 498px and the paragraph became a ribbon of two or
     three words per line. #p11body is now the query container, so the layout stacks whenever the body itself is under
     560, whatever the window is doing. */
  +'<style>html body #p11body{container-type:inline-size;padding-bottom:12px}'
  /* .mbody is a row flex container with align-items:center, and a flex item sizes to its content: the grid was
     973 wide inside an 802 client and, being taller than the body, was centred so its first row sat above the scroll
     origin. width:100% + min-width:0 makes it the body's width, and align-self:flex-start takes it out of the
     centring, so the first row is the first thing in the scroll box at every size (DECISIONS 286). */
  +'html body #p11grid{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:start;gap:10px;width:100%;min-width:0;align-self:flex-start}'
  /* the two lines the band gave up are a full-width row above the columns, not a cell of them */
  +'html body #p11band{grid-column:1/-1;margin:0 0 6px}'
  /* .mbody pins display:flex, and a flex container centres its single item: with the grid taller than the body's
     56vh the first row lands above the body's scroll origin and nothing can scroll to it. Measured on the shipped
     build at 1600x720: the row at y76 against a client top at 93 (DECISIONS 286). The inline display:block lost to
     .mbody, so it is pinned here the way this sheet's other kit60 overrides are. */
  +'html body #p11body{display:block!important}'
  +'html body #p11grid>p{margin:0;min-width:0}html body #p11grid>.p11rows{min-width:0}'
  +'@container (max-width:560px){html body #p11grid{grid-template-columns:minmax(0,1fr)}}</style>'
  /* The BASE value of a type is the number MA 3 prints on its own unit card. Unit research raises it at runtime:
     tech22() in research22.js multiplies pw by 1 + the research per cent, so u.pw0 is the base and u.pw is the value
     in force. This paragraph states the base values and says so, because a list typed from u.pw would freeze whatever
     the researching player happened to hold and read wrong in every other save - which is exactly how the typed
     version came to say 2 and 23 while the row above it showed 2.4 and 23.92. */
  +'<p class="pt" id="p11prices" style="font-size:11px">The values are the ones MA 3 prints on its unit cards - Infantry 2, Cannons 23, APC 53, Helicopters 144, Bombers 257 - raised by unit research, so the rows show the value in force. Tanks is 91 here and the one frame we have reads 100 with a digit hidden, so we claim neither. The formula is ours: the footage does not show how MA 3 computes its cost, and there the cost rose while the troops fell. The frame\'s second figure carries an amber droplet and is charged here as oil, at the frame\'s own rate of 0.8975% of the gold figure.</p>'
  +'</div></div><div class="mfoot"><div class="btn green" style="height:44px;min-width:90px" onclick="closeModal()">Close</div></div>';
 fmodal(mdl(h,'min(480px,calc(100% - 16px))'));
 /* DECISIONS 286: the row that carries the band's two lines must be inside the panel's scroll box at scrollTop 0.
    The CSS above is not enough on its own - the sheet's .mbody rules and the flex centring they bring can leave the
    first row above the scroll origin - so the three properties that decide it are set on the nodes directly, where
    nothing in the cascade can take them back. */
 (function(){/* the LAST one: a panel that is still closing keeps its node, and getElementById would hand back that
  older panel while the one just built stayed as the cascade left it */
  var bs=document.querySelectorAll('#p11body'),pb=bs[bs.length-1];
  var gd=pb?pb.querySelector('#p11grid'):null,bd=pb?pb.querySelector('#p11band'):null;
  if(pb)pb.style.setProperty('display','block','important');
  if(gd){gd.style.width='100%';gd.style.minWidth='0';gd.style.alignSelf='flex-start'}
  if(bd){bd.style.gridColumn='1/-1';bd.style.margin='0 0 6px'}})();
}

/* ---------------- the map's alert pill on this screen ---------------- */
/* #alert10 is position:fixed at the top of the page, so with this sheet open it landed on the odds sub-line and
   covered its first words ("Losses 0% if you win ..."). While the sheet is open the pill is parked at the right end
   of the odds box on the sub-line's own row, and the sub-line gives up exactly the width the pill takes, so the two
   boxes cannot overlap at any width. The pill's style is restored verbatim when the sheet closes. */
function placeAlert11(){try{
 var el=document.getElementById('alert10'), atk=document.querySelector('.atk');
 if(!el)return;
 var shown=getComputedStyle(el).display!=='none';
 var od=atk?atk.querySelector('.odds'):null;
 var sub=null;if(od){var ch=od.children;for(var k=ch.length-1;k>=0;k--){if(ch[k].getBoundingClientRect().height>0){sub=ch[k];break}}if(!sub)sub=od}
 if(!shown||!od||!sub){
   if(el.getAttribute('data-p11')){el.setAttribute('style',el.getAttribute('data-p11'));el.removeAttribute('data-p11')}
   return}
 if(!el.getAttribute('data-p11'))el.setAttribute('data-p11',el.getAttribute('style')||'');
 var or_=od.getBoundingClientRect(), sr=sub.getBoundingClientRect();
 el.style.transform='none';el.style.left='auto';
 el.style.height='16px';el.style.minHeight='0';el.style.padding='0 6px';el.style.borderRadius='8px';
 el.style.font='700 10px system-ui,sans-serif';el.style.gap='3px';
 el.style.right=Math.round(window.innerWidth-or_.right+8)+'px';
 el.style.top=Math.round(sr.top+sr.height/2-el.offsetHeight/2)+'px';
 sub.style.marginRight=(el.offsetWidth+14)+'px';
}catch(e){}}
window.placeAlert11=placeAlert11;   /* the gate measures this placement directly */
try{var _auP11=window.atUpd;window.atUpd=function(){var r=_auP11.apply(this,arguments);placeAlert11();setTimeout(placeAlert11,0);return r}}catch(e){}
try{var _al11=window.alertUpd11;window.alertUpd11=function(){var r=_al11.apply(this,arguments);setTimeout(placeAlert11,0);return r}}catch(e){}
window.addEventListener('resize',function(){setTimeout(placeAlert11,0)});
window.addEventListener('load',function(){setTimeout(placeAlert11,60)});

/* ---------------- the confirmation: United Nations and Attack, no Cancel ---------------- */
function go(){
 if(!atPower()){toast('Send at least one unit');return}
 var c=CD[AT.iso],cs=atCost();
 if(!canPay({coins:cs.coins})){toast('Not enough coins for this attack');return}
 var h='<div class="bn"><span>Attack '+c.name+'?</span></div><div class="mbody" style="display:flex;gap:10px;align-items:flex-start">'
  +'<div style="flex:none;width:88px">'+unitArt(UBYID.inf.art,88,88)+'</div>'
  +'<div class="pt" style="font-size:12px;flex:1;min-width:0"><b>Are you sure you want to attack '+c.name+'?</b><br>'
  +'<span class="red">Invading another country without a UN resolution will significantly damage relations with all countries.</span></div></div>'
  +'<div class="mfoot"><div class="btn teal s73b" style="height:44px;flex:1;display:flex;align-items:center;justify-content:center" onclick="SET73.un()">United Nations</div>'
  +'<div class="btn gold s73b" style="height:44px;flex:1;display:flex;align-items:center;justify-content:center" onclick="SET73.send()">Attack</div></div>';
 fmodal(mdl(h,'min(460px,calc(100% - 16px))'));
}
function un(){closeModal();openNation('un')}
window.SET73.send=function(){closeModal();window.atGo.apply(window,arguments)};
/* Attack on the confirmation runs the whole chain that was there before, so every rule it already
   enforced (a reason for war, aggression, support) still runs after the player says yes. */

/* ---------------- Instantly: pay prestige and fight now ---------------- */
function rush(){
 var gm=window.SET73.price(),cs=atCost();
 if(!atPower()){toast('Send at least one unit');return}
 if(!canPay({coins:cs.coins})){toast('Not enough coins for this attack');return}
 if(S.gems<gm){toast('Not enough gems: Instantly needs '+gm+', you have '+Math.floor(S.gems));return}
 S.gems-=gm;window.atGo.apply(window,arguments);
 var it=S.q.filter(function(x){return x.t==='attack'&&x.iso===AT.iso}).pop();
 if(it){S.q=S.q.filter(function(x){return x!==it});it.left=0;resolveAttack(it)}
 updHUD();
}

/* ---------------- gate: the setup screen measured against the footage and against the engine ----------------
   #p3t73a opens the screen through renderAttack() (what openAttack does once the game's own "sign the order"
   step has passed), fills two unit rows, and measures: the header names, nine rows, the green fill, the
   deployment strip and its three buttons, the cost against the sum, the attack day and rush price, nothing
   spilling out of a row at three sizes, and the confirmation's two buttons with no Cancel. It then sends the
   attack and checks the engine really queued it and really charged. */
if(/^#p3t73a$/.test(location.hash)){setTimeout(function(){
 var out={err:[]};
 try{
  P3.testGame('EGY');var s=document.getElementById('start');if(s){s.style.display='none';s.classList.add('gone')}
  P3.st().tut={i:0,done:1};closeModal();[].forEach.call(document.querySelectorAll('.dlg'),function(d){d.remove()});
  S.hoff=1;S.speed=0;S.q=[];S.cbok47=1;UNITS.forEach(function(u){S.units[u.id]=u.start});
  AT={iso:'VEN',u:{}};window.renderAttack();atSet('inf',1361000);atSet('tank',4000);
  var el=document.querySelector('.atk');out.open=!!el;
  if(!el){out.err.push('the attack screen did not open');P3.report('#p3t73a',out);return}
  out.vw=innerWidth;out.vh=innerHeight;
  out.hdr=[].map.call(document.querySelectorAll('.atk .ahd .side span'),function(x){return x.textContent});
  if(out.hdr[0]!==CD[MY].name)out.err.push('the header prints "'+out.hdr[0]+'" instead of your own country');
  if(out.hdr[1]!==CD[AT.iso].name)out.err.push('the header prints "'+out.hdr[1]+'" instead of the target');
  out.rows=document.querySelectorAll('.atk .urow').length;
  if(out.rows!==9)out.err.push('the screen shows '+out.rows+' unit rows');
  var i1=document.getElementById('an_inf'),bg=i1?i1.style.backgroundImage:'';
  out.fill=bg.indexOf('76, 207, 90')>=0;
  if(!out.fill)out.err.push('the infantry row carries no green fill');
  var strip=document.getElementById('atdep73strip');out.strip=!!strip;
  if(!strip)out.err.push('no deployment strip');
  out.dep=(document.getElementById('atdep73')||{}).textContent;
  if(out.dep!==CD[MY].name)out.err.push('the deployment point reads '+out.dep);
  var bs=[].filter.call(document.querySelectorAll('#atdep73strip .btn'),function(b){return b.getBoundingClientRect().height>0});
  out.stripBtns=bs.map(function(b){var r=b.getBoundingClientRect();return Math.round(r.width)+'x'+Math.round(r.height)});
  bs.forEach(function(b){var r=b.getBoundingClientRect();if(r.height<44||r.width<44)out.err.push('a strip button is '+Math.round(r.width)+'x'+Math.round(r.height))});
  var sum=sumOf(),cs=atCost()||{};
  out.sum=sum;out.power=atPower();out.coins=cs.coins;
  if(sum!==atPower())out.err.push('the sum '+sum+' is not the power '+atPower());
  if(cs.coins!==Math.ceil(sum*.01))out.err.push('gold is '+cs.coins+' but 1% of the sum is '+Math.ceil(sum*.01));
  out.domCoins=Number(String((document.getElementById('atc1')||{}).textContent||'').replace(/[^0-9]/g,''));
  if(out.domCoins!==cs.coins)out.err.push('the cost line prints '+out.domCoins+' but the engine charges '+cs.coins);
  out.days=atkDays(AT.iso);out.rush=window.SET73.price();
  if(out.rush!==out.days)out.err.push('the rush price is '+out.rush+' for '+out.days+' days');
  /* nothing spills out of a row, at this size */
  var spill=[];
  [].forEach.call(document.querySelectorAll('.atk .urow'),function(r){var rr=r.getBoundingClientRect();
   [].forEach.call(r.children,function(c){var x=c.getBoundingClientRect();
    if(x.width&&(x.right>rr.right+1||x.bottom>rr.bottom+1||x.top<rr.top-1||x.left<rr.left-1))spill.push((c.className||c.tagName)+':'+Math.round(x.right-rr.right)+'/'+Math.round(x.bottom-rr.bottom)+'/top'+Math.round(rr.top-x.top))})});
  out.spill=spill.slice(0,3);if(spill.length)out.err.push('a row spills its own box: '+spill.slice(0,3).join(','));
  out.rowH=Math.round(document.querySelector('.atk .urow').getBoundingClientRect().height);
  var ob=document.querySelector('.atk .odds');
  if(ob){out.chanceN=((ob.textContent||'').match(/chance/gi)||[]).length;if(out.chanceN!==1)out.err.push('the odds box says "chance" '+out.chanceN+' times')}
  out.rowSpill=[];
  [].forEach.call(document.querySelectorAll('.atk .urow'),function(r){
   var rb=r.getBoundingClientRect();
   [].forEach.call(r.querySelectorAll('*'),function(e){
    var eb=e.getBoundingClientRect();
    if(eb.height>0&&eb.bottom>rb.bottom+.5)out.rowSpill.push((e.id||e.className||e.tagName)+' +'+Math.round(eb.bottom-rb.bottom)+'px');
   });
  });
  if(out.rowSpill.length)out.err.push('inside a row, '+out.rowSpill.slice(0,4).join(', ')+' paint below the row');
  var cand=[].filter.call(document.querySelectorAll('.atk div'),function(e){return /Losses[\s\S]*if you win[\s\S]*if you lose[\s\S]*\d\s*d\s*$/.test((e.textContent||'').trim())});
  var fcs=cand.filter(function(e){return !cand.some(function(o){return o!==e&&e.contains(o)})});
  out.fcN=fcs.length;
  if(fcs.length!==1)out.err.push(out.fcN+' elements carry the forecast line');
  var ahd=document.querySelector('.atk .ahd'),odb=document.querySelector('.atk .odds');
  if(fcs.length&&ahd&&odb){var fr=fcs[0].getBoundingClientRect(),or_=odb.getBoundingClientRect(),ar=ahd.getBoundingClientRect();
   out.fcBottom=Math.round(fr.bottom);out.oddsBottom=Math.round(or_.bottom);out.ahdBottom=Math.round(ar.bottom);
   if(fr.bottom>ar.bottom+.5)out.err.push('the forecast line is painted '+Math.round(fr.bottom-ar.bottom)+'px below the header box');
   if(fr.bottom>or_.bottom+.5)out.err.push('the forecast line is painted '+Math.round(fr.bottom-or_.bottom)+'px below the odds box');}
  var rr=[].map.call(document.querySelectorAll('.atk .urow'),function(r){var n=r.querySelector('input.numin'),b=r.getBoundingClientRect();return{id:n?n.id.slice(3):'?',t:Math.round(b.top),l:Math.round(b.left)}});
  rr.sort(function(a,b){return (a.t-b.t)||(a.l-b.l)});
  out.order=rr.map(function(x){return x.id});
  if(out.order.join(',')!=='inf,can,apc,tank,heli,bomb,sub,ship,carr')out.err.push('the rows read '+out.order.join(',')+' instead of the recording order');
  out.ucols=Math.round(document.querySelector('.atk .ucols').getBoundingClientRect().height);
  /* the confirmation */
  document.getElementById('atgo').click();
  var d=document.querySelector('#f2 .dlg');
  if(!d)out.err.push('the Attack button opened no confirmation');
  else{
   var bts=[].map.call(d.querySelectorAll('.btn'),function(b){var r=b.getBoundingClientRect();return{ t:(b.textContent||'').trim(),w:Math.round(r.width),h:Math.round(r.height)}});
   out.confirm=bts.map(function(b){return b.t+':'+b.w+'x'+b.h});
   if(bts.length!==2)out.err.push('the confirmation has '+bts.length+' buttons');
   if(!bts.some(function(b){return b.t==='United Nations'}))out.err.push('no United Nations button');
   if(!bts.some(function(b){return b.t==='Attack'}))out.err.push('no Attack button');
   if(/Cancel/.test(d.textContent))out.err.push('the confirmation carries a Cancel');
   out.red=/damage relations with all countries/.test(d.textContent);
   if(!out.red)out.err.push('the red warning is missing');
   bts.forEach(function(b){if(b.h<44)out.err.push('a confirmation button is '+b.h+' tall')});
   /* send it: the engine must really queue and really charge */
   var c0=S.coins,q0=S.q.length,r0={iron:S.res.iron||0,food:S.res.food||0,oil:S.res.oil||0};
   var num=function(x){return +(String(x).replace(/[^0-9]/g,'')||0)};
   var p1=document.getElementById('atc1'),p2=document.getElementById('atc2');
   var pn2=(p2?p2.textContent:'').match(/[0-9][0-9,]*/g)||[];
   out.printed={coins:num(p1?p1.textContent:''),iron:num(pn2[0]||0),food:num(pn2[1]||0),oil:num(pn2[2]||0)};
   var go=[].filter.call(d.querySelectorAll('.btn'),function(b){return (b.textContent||'').trim()==='Attack'})[0];
   if(go)go.click();
   out.queued=S.q.length-q0;out.charged=Math.round(c0-S.coins);
   if(out.queued!==1)out.err.push('Attack queued '+out.queued+' attacks');
   if(out.charged!==cs.coins)out.err.push('Attack charged '+out.charged+' but the line said '+cs.coins);
   out.paid={coins:out.charged,iron:Math.round(r0.iron-(S.res.iron||0)),food:Math.round(r0.food-(S.res.food||0)),oil:Math.round(r0.oil-(S.res.oil||0))};
   ['coins','iron','food','oil'].forEach(function(k){if(out.paid[k]!==out.printed[k])out.err.push('the line printed '+out.printed[k]+' '+k+' but the order took '+out.paid[k])});
   if(document.querySelector('#f2 .dlg'))out.err.push('the confirmation stayed open after Attack');
  }
 }catch(e){out.err.push('threw: '+e)}
 P3.report('#p3t73a',out);
},1500)}

/* ---------------- gate: the button, the climb and the confirmation's own chain ----------------
   #p3t73b answers the three faults reported against this screen with dispatched events, at whatever viewport the
   page is opened in:
   1. the unit up-button climbs to the whole army and STAYS there - it used to reset the row to 0 on the tap after
      full, so a player who tapped once too often sent nothing and the Attack button read unavailable;
   2. the unavailable button is dimmed by its own inline opacity, not forced back up to .8 by a stylesheet;
   3. a confirmed attack runs the LIVE window.atGo, so a gate that counts atGo calls sees the order go through
      (it used to call a snapshot taken when this script loaded, and every counter read 0 while the order queued).
   It also dispatches the eight event types the screen must still answer to and checks none of the rows spill. */
if(/^#p3t73b$/.test(location.hash)){setTimeout(function(){
 var out={err:[]};
 function tap(el,type){
  if(!el){out.err.push('nothing to tap for '+(type||'click'));return}
  el.dispatchEvent(new MouseEvent(type||'click',{bubbles:true,cancelable:true,view:window}))
 }
 function f2(){return document.getElementById('f2')}
 function f2title(){return ((f2().querySelector('.bn span')||{}).textContent||'')}
 function btn(re){var b=[].filter.call(f2().querySelectorAll('.mfoot .btn'),function(x){return re.test(x.textContent)});return b[0]}
 try{
  window.__n154=0;var G=window.atGo;window.atGo=function(){window.__n154++;return G.apply(this,arguments)};
  P3.testGame('EGY');var s=document.getElementById('start');if(s){s.style.display='none';s.classList.add('gone')}
  closeModal();[].forEach.call(document.querySelectorAll('.dlg'),function(d){d.remove()});
  S.hoff=1;S.speed=0;S.q=[];S.cbok47=1;S.coins=1e6;S.res.oil=1e6;S.units.inf=167501;
  AT={iso:'LBY',u:{}};window.renderAttack();
  var at=document.querySelector('.atk'),go1=document.getElementById('atgo');
  out.open=!!at;out.btn=!!go1;
  if(!at||!go1){out.err.push('the attack screen or its button did not render');P3.report('#p3t73b',out);return}
  out.vw=innerWidth;out.vh=innerHeight;
  /* 2. the unavailable button */
  atUpd();
  out.op0={inline:go1.style.opacity,computed:getComputedStyle(go1).opacity,sub:(go1.querySelector('.sub')||{}).textContent};
  if(out.op0.inline!=='0.5')out.err.push('an empty selection does not set the button to .5 (inline "'+out.op0.inline+'")');
  if(out.op0.computed!=='0.5')out.err.push('the stylesheet forces the unavailable button to '+out.op0.computed+' instead of .5');
  if(!/Pick units/.test(out.op0.sub||''))out.err.push('the empty button does not say "Pick units" (reads "'+out.op0.sub+'")');
  tap(go1);out.tap0={modal:f2().style.display,n:window.__n154,q:S.q.length};
  if(out.tap0.modal!=='none'||out.tap0.q!==0)out.err.push('a tap with no units opened something or queued an order');
  /* 1. the climb, ten taps to the whole army and one more that must not wrap */
  var up=at.querySelector('.urow .upbtn');
  var climb=[];
  for(var i=0;i<11;i++){tap(up);climb.push(AT.u.inf||0)}
  out.climb=climb;
  if(climb[9]!==167501)out.err.push('ten taps reach '+climb[9]+' instead of the whole 167501');
  if(climb[10]!==167501)out.err.push('the eleventh tap takes the row to '+climb[10]+' instead of staying at 167501');
  if(atPower()!==335002)out.err.push('the power reads '+atPower()+' instead of 335002 at the whole army');
  out.opFull={inline:go1.style.opacity,computed:getComputedStyle(go1).opacity};
  if(out.opFull.computed!=='1')out.err.push('a full army still reads '+out.opFull.computed+' opacity');
  var seen={},E=['pointerdown','pointerup','mousedown','mouseup','click','touchstart','touchend','keydown'];
  E.forEach(function(t){document.addEventListener(t,function(){seen[t]=(seen[t]||0)+1},true)});
  E.forEach(function(t){go1.dispatchEvent(new Event(t,{bubbles:true,cancelable:true}))});
  out.ev8=E.filter(function(t){return seen[t]}).length;
  if(out.ev8!==8)out.err.push('only '+out.ev8+' of the eight event types reached the screen');
  var q0=S.q.length,c0=S.coins;
  tap(go1);
  out.confirm={title:f2title(),n:window.__n154,q:S.q.length};
  if(!/^Attack /.test(out.confirm.title))out.err.push('the tap opened "'+out.confirm.title+'" instead of the confirmation');
  if(out.confirm.n!==0||out.confirm.q!==q0)out.err.push('the first tap already ran atGo or queued an order');
  tap(btn(/^Attack$/));
  out.send={n:window.__n154,q:S.q.length,iso:(S.q[S.q.length-1]||{}).iso,coins:c0-S.coins,modal:f2().style.display};
  if(out.send.n!==1)out.err.push('the confirmed Attack moved the atGo counter to '+out.send.n+' instead of 1');
  if(out.send.q!==q0+1)out.err.push('the confirmed Attack queued '+out.send.q+' orders instead of '+(q0+1));
  if(out.send.iso!=='LBY')out.err.push('the queued order is for '+out.send.iso);
  if(!(out.send.coins>0))out.err.push('the confirmed attack charged no coins');
  out.spill=0;
  [].forEach.call(document.querySelectorAll('.atk .urow,.atk .afoot,.atk .ucols'),function(r){
   if(r.scrollWidth>r.clientWidth+1)out.spill++
  });
  if(out.spill)out.err.push(out.spill+' row(s) spill past their box at '+innerWidth+'x'+innerHeight);
 }catch(e){out.err.push('threw: '+e)}
 P3.report('#p3t73b',out);
},1800)}

})();
