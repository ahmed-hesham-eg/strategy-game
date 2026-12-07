/*bld*/window.__B=(window.__B||[]);window.__B.push('res71.js@20261208150000');/*bld*/
/* MA 3 parity: the battle RESULT screen.
   Lane ma3-spy-nuclear, base 01d68af (pk94 + the staged tap-target fix). Decisions 71-75 in DECISIONS.md.
   Shape from watched gameplay (briefs 10.5, evidence log 01, video szae-RwOaH4): VICTORY with a medal badge
   over a photo, a two-sided header with both flags and both names, "Experience: n" with an up arrow, two
   columns "<Country> - Losses" each a two-across grid of unit cards (icon, a large number, a red number),
   and three buttons: Retreat, Plunder, Annex.
   SEEN: the layout, the words, the per-type card shape, the three button labels, and the reading that the
   large number is what is still standing and the red one is the loss.
   OURS, named as ours in DECISIONS: what Experience buys and how much a battle awards, what each of the
   three buttons does, the medal art, and the defender's per-unit breakdown (MA 3's shot shows one side's
   army; our engine stores the defender as a single power number, so the counts are derived from it and the
   losses follow the army the engine actually took away - see defUnits() below). */
(function(){
if(window.RES71)return;window.RES71=1;

/* ---------------- the splash art ----------------
   The war splash (moment('war',...), index.html:7833) paints lane 4's own image and, when that file is
   missing, a flat black card. Ahmed's recording shows the army on a battlefield, so the war splash takes
   assets/war/battle_ground.webp, darkened, with the title, the line and "Tap to continue" untouched and no
   button anywhere: it stays a splash, not a second result screen. Scoped to the art the splash itself asked
   for (moment_war), so the victory, treaty and election splashes keep the art they ship with. */
try{
 var sst=document.createElement('style');sst.id='r71splash';
 sst.textContent='#l4mom[data-mk=war]{background-color:#000!important;background-image:linear-gradient(rgba(0,0,0,.42),rgba(0,0,0,.8)),url(assets/war/battle_ground.webp)!important;background-size:cover!important;background-position:center!important;background-repeat:no-repeat!important}'
  +'#l4mom[data-mk=war]>div:first-child>img{opacity:0!important}';
 document.head.appendChild(sst);
 var tagMom=function(){
  var d=document.getElementById('l4mom');if(!d||d.getAttribute('data-mk'))return;
  var im=d.querySelector('img'),src=im?(im.getAttribute('src')||''):'';
  d.setAttribute('data-mk',/moment_war/.test(src)?'war':'other');
 };
 try{new MutationObserver(tagMom).observe(document.body,{childList:true,subtree:true})}catch(e){}
 tagMom();
}catch(e){console.log('r71 splash',e)}
var SB0=window.showBattle;

/* ---------------- the defender's per-unit army ----------------
   The engine keeps a defender as one number, CD[iso].army (a power total). A result screen that prints a
   card per unit type needs counts, so this splits that power into types by a fixed doctrine, remembers the
   split in S.du71 so losses stick across battles, and re-scales it when the AI's army grows or shrinks. */
/* the shares a state's army power is spread over, before that state's own mix is applied. The mix is ours
   and has to be: the engine keeps one power number per state, so any per-type breakdown is invented. It is
   per state, not one table for the world, so two different states do not print identical cards. */
var BASE={inf:.45,can:.10,apc:.12,tank:.12,heli:.08,bomb:.05,sub:.02,ship:.05,carr:.01};
var MIX={};
function mixFor(iso){
 var h=2166136261,i,c;
 for(i=0;i<iso.length;i++){h^=iso.charCodeAt(i);h=(h*16777619)>>>0}
 var w={},s=0;
 UNITS.forEach(function(u,k){
  var j=(((h>>>(k*3))&7)+.5)/8;      /* 0.06 to 0.94, the same for a state every time */
  w[u.id]=BASE[u.id]*(.5+j);         /* half to one and a half times its base share */
  s+=w[u.id];
 });
 UNITS.forEach(function(u){w[u.id]=w[u.id]/s});
 return w;
}
function mix(iso){return MIX[iso]||(MIX[iso]=mixFor(iso))}
function store(){S.du71=S.du71||{};return S.du71}
function powOf(d){var p=0;UNITS.forEach(function(u){p+=(d[u.id]||0)*u.pw});return p}
function seed71(power,iso){var d={},w=mix(iso);UNITS.forEach(function(u){d[u.id]=Math.max(0,Math.round(power*(w[u.id]||0)/u.pw))});return d}
function defUnits(iso,power){
 var st=store(),d=st[iso];
 if(!d){d=st[iso]=seed71(power,iso)}
 else{
  var p=powOf(d);
  if(power>0&&p>0&&Math.abs(p-power)/power>.05){var f=power/p;UNITS.forEach(function(u){d[u.id]=Math.max(0,Math.round((d[u.id]||0)*f))})}
  else if(power<=0){UNITS.forEach(function(u){d[u.id]=0})}
 }
 return d;
}
/* The handover split. defUnits() keeps a state's cached split while it is within 5% of the power it is asked
   for, which is right on the battle screens (the defender's cards must not jump between two screens) and
   wrong for an occupation, where the units handed over ARE the whole army: a cached split could put up to
   5% more power in the player's hands than the state's card reads. This always re-scales to the power it is
   given and closes the rounding with the cheapest unit type, so the joined army is worth the defender's own
   number, to within one unit of infantry. */
function defUnitsExact(iso,power){
 var st=store(),d=st[iso]||seed71(power,iso),p=powOf(d);
 if(power<=0){UNITS.forEach(function(u){d[u.id]=0})}
 else if(p!==power){
  var f=power/p;
  UNITS.forEach(function(u){d[u.id]=Math.max(0,Math.round((d[u.id]||0)*f))});
  var small=null;UNITS.forEach(function(u){if(!small||u.pw<small.pw)small=u});
  var gap=power-powOf(d);
  if(small&&gap){d[small.id]=Math.max(0,(d[small.id]||0)+Math.round(gap/(small.pw||1)))}
 }
 st[iso]=d;return d;
}

/* ---------------- our own art ---------------- */
function medal(s){
 var h=s||40;
 return '<svg viewBox="0 0 64 64" width="'+h+'" height="'+h+'" style="filter:drop-shadow(0 2px 4px rgba(0,0,0,.65))">'
  +'<path d="M20 1 L32 27 L17 31 Z" fill="#a8281e"/><path d="M44 1 L32 27 L47 31 Z" fill="#1f4a8a"/>'
  +'<circle cx="32" cy="41" r="18" fill="#e2ac26" stroke="#7a5608" stroke-width="2"/>'
  +'<circle cx="32" cy="41" r="13" fill="#f7d75f" stroke="#c99a1e" stroke-width="1.5"/>'
  +'<path d="M32 31 l3.3 6.8 7.4 1-5.4 5.2 1.3 7.4-6.6-3.5-6.6 3.5 1.3-7.4-5.4-5.2 7.4-1z" fill="#8a6410"/></svg>';
}
function upArrow(){return '<svg viewBox="0 0 14 14" width="10" height="10" style="flex:none"><path d="M7 1 L13 12 L1 12 Z" fill="#1a7a2a"/></svg>'}

/* ---------------- the screen ---------------- */

/* ---------------- one icon per unit type ----------------
   The army screen draws each unit from its photo art, and at a card's size nine photographs of military
   hardware read as the same tank. These are flat silhouettes instead: one shape per type, unmistakable at
   30px, drawn here in the game's own ink colour. Nothing is a placeholder box. */
var ICON71={
 inf:'<circle cx="15" cy="7.5" r="3.6" fill="#3a2c12"/><path d="M11.4 12h7.2l1.6 8h-2.4l-.6 5h-2l-.6-5h-1.2l-.6 5h-2l.6-5h-2.4z" fill="#3a2c12"/><path d="M17 13.5l9-4" stroke="#6b4a1a" stroke-width="1.8" stroke-linecap="round"/>',
 can:'<path d="M13 21L28 8" stroke="#3a2c12" stroke-width="3" stroke-linecap="round"/><path d="M24 6h7v5h-7z" fill="#3a2c12"/><path d="M8 24h14" stroke="#6b4a1a" stroke-width="2.2" stroke-linecap="round"/><circle cx="15" cy="22" r="3.4" fill="#3a2c12"/><circle cx="23" cy="22" r="3.4" fill="#3a2c12"/>',
 apc:'<path d="M5 20l3-8h30l4 8z" fill="#3a2c12"/><path d="M18 8h9v4h-9z" fill="#6b4a1a"/><circle cx="12" cy="22" r="3.2" fill="#3a2c12"/><circle cx="20" cy="22" r="3.2" fill="#3a2c12"/><circle cx="30" cy="22" r="3.2" fill="#3a2c12"/><circle cx="38" cy="22" r="3.2" fill="#3a2c12"/>',
 tank:'<rect x="5" y="18" width="36" height="6" rx="3" fill="#3a2c12"/><rect x="8" y="13.5" width="30" height="4.5" fill="#3a2c12"/><rect x="17" y="8.5" width="12" height="5.5" rx="1" fill="#3a2c12"/><rect x="28" y="10" width="16" height="2.6" fill="#6b4a1a"/>',
 heli:'<ellipse cx="19" cy="16" rx="9.5" ry="5.5" fill="#3a2c12"/><rect x="27" y="14.2" width="14" height="2.6" fill="#3a2c12"/><path d="M40 10l2 6h-4z" fill="#6b4a1a"/><path d="M5 7.5h30" stroke="#3a2c12" stroke-width="2.2" stroke-linecap="round"/><path d="M19 7.5v3.5" stroke="#3a2c12" stroke-width="2"/><path d="M11 23.5h17" stroke="#6b4a1a" stroke-width="2" stroke-linecap="round"/>',
 bomb:'<path d="M4 22l22-9 18 6-18 4z" fill="#3a2c12"/><path d="M14 15.5l10 2" stroke="#6b4a1a" stroke-width="1.6"/><circle cx="26" cy="16" r="2.2" fill="#f8efd8"/>',
 sub:'<ellipse cx="24" cy="17" rx="17" ry="5.2" fill="#3a2c12"/><rect x="20" y="9" width="8" height="6" rx="1.4" fill="#3a2c12"/><path d="M24 9V4.5" stroke="#6b4a1a" stroke-width="2" stroke-linecap="round"/><path d="M7 17h3M38 17h3" stroke="#f8efd8" stroke-width="1.4"/>',
 ship:'<path d="M3 17h42l-6 7H10z" fill="#3a2c12"/><rect x="17" y="9.5" width="11" height="7.5" rx="1" fill="#3a2c12"/><path d="M22.5 9.5V4.5" stroke="#6b4a1a" stroke-width="2" stroke-linecap="round"/><path d="M31 12.5h6" stroke="#6b4a1a" stroke-width="2" stroke-linecap="round"/>',
 carr:'<path d="M2 15.5h44l-3 6H5z" fill="#3a2c12"/><rect x="31" y="8.5" width="7" height="7" fill="#3a2c12"/><path d="M8 13.5l6-2" stroke="#6b4a1a" stroke-width="1.8" stroke-linecap="round"/><path d="M18 13.5l6-2" stroke="#6b4a1a" stroke-width="1.8" stroke-linecap="round"/>'
};
function icon71(id){
 var g=ICON71[id]||ICON71.inf;
 return '<svg class="r71ic" viewBox="0 0 48 28" width="46" height="26" preserveAspectRatio="xMidYMid meet" style="display:block">'+g+'</svg>';
}
/* a seven-figure count has to fit a half-width card at 390, so the number steps down a point per digit */
function fsFor(t,base){var n=String(t).length;return n>=9?base-3:(n>=8?base-2:(n>=7?base-1:base))}
function cardHTML(side,id,n,stand,lost){
 var u=UBYID[id];if(!u)return '';
 return '<div class="r71card" data-side="'+side+'" data-u="'+id+'" style="box-sizing:border-box;width:calc(50% - 2px);border:1px solid #8a6b22;border-radius:6px;background:linear-gradient(#f8efd8,#e9d7ae);padding:3px 1px 2px;display:flex;flex-direction:column;align-items:center;min-width:0;overflow:hidden">'
  +'<div style="height:'+(window.RES71h&&window.RES71h<600?22:26)+'px;display:flex;align-items:center;justify-content:center">'+icon71(id)+'</div>'
  +'<div class="r71big" style="font:700 '+fsFor(fc(stand),12)+'px/1.2 system-ui,-apple-system,sans-serif;white-space:nowrap;color:#3a2c12">'+fc(stand)+'</div>'
  +'<div class="r71red" style="font:700 '+fsFor(lost>0?'-'+fc(lost):'0',11)+'px/1.2 system-ui,-apple-system,sans-serif;white-space:nowrap;color:'+(lost>0?'#c01818':'#8a7a5a')+'">'+(lost>0?'-'+fc(lost):'0')+'</div>'
  +'</div>';
}
/* flex, not grid: a rule in the shipped stylesheet forces every grid inside .dlg to one column
   (html body .dlg div[style*="display:grid"]{grid-template-columns:1fr!important}), so a two-across
   card grid has to be built out of flex items with a half-width basis. */
function colHTML(side,name,rows){
 var h='<div class="r71col" data-side="'+side+'" style="flex:1 1 0;min-width:0">'
  +'<div class="r71ch" style="font:700 10.5px/1.2 system-ui,-apple-system,sans-serif;text-align:center;margin-bottom:3px;color:#5a4520">'+name+' - Survivors / lost</div>'
  +'<div class="r71grid" style="display:flex;flex-wrap:wrap;gap:4px;align-content:flex-start">';
 if(!rows.length)h+='<div class="r71none" style="width:100%;font-size:10.5px;opacity:.7;text-align:center;padding:8px 0">No units</div>';
 rows.forEach(function(x){h+=cardHTML(side,x.id,x.n,x.stand,x.lost)});
 return h+'</div></div>';
}
function btnHTML(k,label,on,why,sub){
 return '<div class="btn '+(on?'green':'')+' r71btn" data-k="'+k+'" style="box-sizing:border-box;flex:1 1 0;min-width:0;height:44px;min-height:44px!important;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.1;padding:0 3px;font-size:12px;text-align:center;'+(on?'':'opacity:.5;background:#8a8070;color:#2a2418;cursor:default;filter:grayscale(.6)')+'" onclick="RES71.finish(\''+k+'\')" title="'+(why||label)+'">'
  +'<span class="lbl">'+label+'</span>'
  +(sub?'<span class="sub" style="font:700 8.5px/1.1 system-ui,-apple-system,sans-serif;margin-top:2px;white-space:nowrap">'+sub+'</span>':'')+'</div>';
}
/* ---------------- the loot (G4, 2026-12-07) ----------------
   Ahmed's decision: a won war offers either looting the country's resources or occupying it. Plunder used to
   carry off 15% of their treasury and nothing else, so the resources half of that choice did not exist and
   "loot their resources" was not modelled anywhere. A state's stock in our units is real22(iso,res) - the
   same number the player's own starting stock is built from - so plunder takes 15% of it, the same share as
   the treasury. The equipment rows (armour, barrels, engines) are left out: they are military stock and a
   separate lane owns their caps this round. DECISIONS #78. */
var RESL=['wood','concrete','oil','iron','rare','rubber','uranium','water','salt','food'];
function lootOf(iso,share){
 var c=CD[iso]||{},k=share||.15,o={coins:Math.round((c.coins||0)*k),res:{},n:0};
 RESL.forEach(function(r){
  var st=0;try{st=real22(iso,r)||0}catch(e){}
  var q=st>0?Math.round(st*k):0;
  if(q>0){o.res[r]=q;o.n++}
 });
 return o;
}
function lootLine(o,top){
 var a=Object.keys(o.res).map(function(r){return{r:r,q:o.res[r]}}).sort(function(x,y){return y.q-x.q});
 var n=top||3,s=a.slice(0,n).map(function(x){return fmt(x.q)+' '+RNAME[x.r]}).join(' &middot; ');
 if(a.length>n)s+=' and '+(a.length-n)+' more';
 return s;
}
function show(){
 try{[].forEach.call(document.querySelectorAll('#r71'),function(e){try{e.remove()}catch(x){}})}catch(e){}
 var R=S.res71;if(!R)return null;
 var c=CD[R.iso]||{name:R.iso},me=CD[R.my]||{name:R.my};
 var L=lootOf(R.iso,.15);
 var live=war47of(R.iso),front=live?(live.front||0):0,occ=live?(live.occ||0):0;
 var docw=window.RES71w||document.documentElement.clientWidth||window.innerWidth||500;
 var doch=window.RES71h||window.innerHeight||800;
 var narrow=docw<520,short=doch<600;
 var bh=short?78:(narrow?86:104);
 var annexOn=front>=100;
 var h='<div class="dlg" id="r71" style="box-sizing:border-box;width:min(560px,calc(100% - 12px))!important;max-height:calc(100% - 4px)!important;padding:0;overflow:hidden;display:flex;flex-direction:column">'
  +'<div id="r71top" style="position:relative;flex:none;height:'+bh+'px;overflow:hidden;border-bottom:2px solid #8a6b22;background:#2b3a2a">'
  +'<img src="assets/war/battle_ground.webp" alt="" onerror="this.style.display=\'none\'" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:saturate(.92) brightness(.8)">'
  +'<div style="position:absolute;inset:0;background:linear-gradient(rgba(0,0,0,.05),rgba(0,0,0,.45))"></div>'
  +'<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px">'
  +medal(bh>96?42:(short?28:34))
  +'<div id="r71title" style="font:800 '+(short?19:(narrow?21:25))+'px/1 system-ui,-apple-system,sans-serif;letter-spacing:3px;color:#fff;text-shadow:0 2px 7px rgba(0,0,0,.85)">'+(R.win?'VICTORY':'DEFEAT')+'</div>'
  +'</div></div>'
  +'<div id="r71head" style="flex:none;display:flex;align-items:center;gap:6px;padding:6px 9px 1px">'
  +'<div style="flex:1 1 0;min-width:0;display:flex;align-items:center;gap:5px">'+flag(R.my,24,16)+'<span id="r71nameA" style="font:700 11.5px/1.2 system-ui,-apple-system,sans-serif;min-width:0;overflow:hidden;text-overflow:ellipsis">'+me.name+'</span></div>'
  +'<span style="flex:none;font:800 10.5px/1 system-ui,-apple-system,sans-serif;opacity:.65">VS</span>'
  +'<div style="flex:1 1 0;min-width:0;display:flex;align-items:center;gap:5px;justify-content:flex-end"><span id="r71nameB" style="font:700 11.5px/1.2 system-ui,-apple-system,sans-serif;text-align:right;min-width:0;overflow:hidden;text-overflow:ellipsis">'+c.name+'</span>'+flag(R.iso,24,16)+'</div>'
  +'</div>'
  +'<div id="r71xp" style="flex:none;display:flex;align-items:center;justify-content:flex-end;gap:4px;padding:0 10px 4px;font:700 11px/1.2 system-ui,-apple-system,sans-serif;color:#4a3a1a">'
  +'<span>Ex: '+R.xp+'</span>'+upArrow()+'<span style="font-weight:400;opacity:.6">&middot; total '+S.xp+'</span></div>'
  +'<div id="r71cols" style="flex:1 1 auto;min-height:0;overflow-y:auto;overflow-x:hidden;display:flex;gap:6px;padding:0 9px 3px;align-items:flex-start">'
  +colHTML('us',me.name,R.mine)+colHTML('them',c.name,R.theirs)+'</div>'
  +'<div id="r71note" style="flex:none;padding:1px 10px 4px;font:400 10px/1.25 system-ui,-apple-system,sans-serif;opacity:.72;text-align:center">'
  +(front>=100?'Their defence has collapsed: plunder their stores, or annex the country and keep it.<br>':'')
  +'Front '+front+'% &middot; Occupied '+occ+'% &middot; War exhaustion '+(R.exh||0)+'%</div>'
  +(R.win?'<div id="r71loot" style="flex:none;padding:2px 10px 3px;font:400 10px/1.3 system-ui,-apple-system,sans-serif;text-align:center;opacity:.9">Plunder carries off '+fmt(L.coins)+' coins'+(L.n?' and '+lootLine(L,3):'')+'</div>':'')
  +'<div id="r71btns" style="flex:none;display:flex;gap:6px;padding:0 9px 5px">'
  +btnHTML('retreat','Retreat',true,'Pull out. The war ends and nothing changes hands.')
  +btnHTML('plunder','Plunder',!!R.win,R.win?'Carry off 15% of their treasury and of their stores. The war ends.':'You lost this battle: there is nothing to carry off.',R.win?'':'after a defeat')
  +btnHTML('annex','Annex',annexOn,annexOn?'Take the country: its whole treasury and 30% of its people join you.':'Their defence has not collapsed yet (front '+front+'% of 100%).',annexOn?('+'+fmt(Math.round((c.pop||0)*.3))+' people'):'front '+front+'% of 100%')
  +'</div>'
  /* the door between two battles (DECISIONS #56): Retreat and Plunder both end the war, so a won battle used to
     be the end of it and the front the player had earned was thrown away. This fourth control closes the screen
     and nothing else - the war record keeps its front, so the next attack continues the same war. It sits under
     the three on its own row: those three are the reference screen's, and a fourth in that row would squeeze
     them at 390. */
  +(live?'<div id="r71fight" class="btn r71btn" data-k="fight" style="box-sizing:border-box;flex:none;margin:0 9px 9px;height:40px;min-height:40px!important;display:flex;align-items:center;justify-content:center;gap:5px;padding:0 6px;background:#4a4a38;font:700 11.5px/1 system-ui,-apple-system,sans-serif;text-align:center" onclick="RES71.finish(\'fight\')" title="Close this screen and keep the war running at its current front, so you can attack again.">Fight on<span style="font:400 10px/1 system-ui,-apple-system,sans-serif;opacity:.8">&middot; the war goes on at front '+front+'%</span></div>':'')
  +'</div></div>';
 var f=document.getElementById('f2');
 if(!f)return null;
 /* data-keep: a tap on the scrim must not close this screen (fix33 in kit60 reads it); the three buttons
    are the only exits, on touch and on desktop alike. */
 f.innerHTML='<div class="ov dim" id="r71ov" data-keep="1">'+h+'</div>';
 f.style.display='block';
 return document.getElementById('r71');
}

/* ---------------- the three buttons ---------------- */
/* S.res71 means "a decision the game is holding and the player has not answered". The moment a choice is
   applied the record goes, so it cannot outlive its own war - Retreat ends the war, and a record left behind
   would be a pending decision with no war to fight it in - and a stale one is never offered again. */
function answered(R,k){R.done=k;try{if(S.res71===R)S.res71=null}catch(e){}}
function finish(k){
 var R=S.res71;if(!R)return;
 var iso=R.iso,c=CD[iso];
 if(!c){answered(R,'gone');closeModal();return}
 if(k==='plunder'&&!R.win){
  toast('You lost this battle. There is nothing to carry off; pull out with Retreat.');
  return;
 }
 if(k==='annex'){
  var live=war47of(iso),front=live?(live.front||0):0;
  if(front<100){toast('Annex needs their defence to collapse: the front is at '+front+'% of 100%.');return}
  answered(R,'annex');
  if(typeof peace47==='function'){peace47(iso,'land')}
  updHUD();return;
 }
 if(k==='fight'){
  /* nothing but the exit: no end47, no capture, no stores. The war record keeps its front, which is the whole
     point of the control - the next battle continues this war instead of starting at 0. */
  var w0=war47of(iso);
  answered(R,'fight');
  closeModal();updHUD();
  toast('Fighting on: the war with '+c.name+' continues at front '+(w0?(w0.front||0):0)+'%.');
  return;
 }
 if(k==='retreat'){
  if(war47of(iso)){end47(iso,'you pulled back')}
  P3.inbox('military','Withdrawn from '+c.name,'You pulled your army back. The war is over and nothing changed hands.',iso,'General staff');
  toast('Retreat: the war with '+c.name+' is over. Nothing changed hands.');
 }
 else if(k==='plunder'){
  var L=lootOf(iso,.15),take=L.coins,got=[];
  if(take>0){c.coins=Math.max(0,(c.coins||0)-take);S.coins=(S.coins||0)+take}
  Object.keys(L.res).forEach(function(r){S.res[r]=(S.res[r]||0)+L.res[r];got.push(fmt(L.res[r])+' '+RNAME[r])});
  if(war47of(iso)){end47(iso,'you plundered them')}
  P3.inbox('military','Plundered '+c.name,'Your army carried off '+fmt(take)+' coins'+(got.length?' and '+got.join(', '):'')+' from '+c.name+'. The war is over and no land changed hands.',iso,'General staff');
  toast('Plundered '+fmt(take)+' coins'+(got.length?' and '+got.length+' kinds of stores':'')+' from '+c.name+'.');
 }
 answered(R,k);closeModal();updHUD();
}

/* ---------------- build the result from a battle ---------------- */
/* A "War declared on X / Tap to continue" splash is created during the battle and sits at z-index 9000, so
   it covered this screen and ate the first tap. The splash now plays first and the result follows it, so the
   first tap a player makes on a button is a real tap on the button. */
var pendingShow=null,pendingTimer=null;
function whenClear(fn){
 var mom=document.getElementById('l4mom');
 if(!mom){fn();return}
 var done=false;
 function go(){
  if(done)return;done=true;pendingShow=null;
  if(pendingTimer){clearTimeout(pendingTimer);pendingTimer=null}
  try{fn()}catch(e){console.log('res71 show',e)}
 }
 pendingShow=go;
 var mo=null;
 try{mo=new MutationObserver(function(){if(!document.getElementById('l4mom')){try{mo.disconnect()}catch(e){}go()}});mo.observe(document.body,{childList:true,subtree:true})}catch(e){}
 pendingTimer=setTimeout(function(){try{if(mo)mo.disconnect()}catch(e){}go()},9000);
}
function flush(){var f=pendingShow;if(f){try{f()}catch(e){console.log('res71 flush',e)}}}
function build(it,before){
 var iso=it&&it.iso,c=iso&&CD[iso];if(!c)return null;
 var L=(S.war&&S.war.last)||{};
 var win=!!L.win,after=Math.max(0,c.army||0);
 var ratio=before>0?Math.max(0,Math.min(1,after/before)):0;
 var d=defUnits(iso,before),mine=[],theirs=[];
 UNITS.forEach(function(u){
  var b=d[u.id]||0;
  if(b>0){var s=Math.round(b*ratio);if(s>b)s=b;theirs.push({id:u.id,n:b,stand:s,lost:b-s});d[u.id]=s}
  else d[u.id]=0;
  var n=(it.u&&it.u[u.id])||0;
  if(n>0){var l=(L.lost&&L.lost[u.id])||0;if(l>n)l=n;if(l<0)l=0;mine.push({id:u.id,n:n,stand:n-l,lost:l})}
 });
 var att=L.att||0,def=L.def||0;
 var q=att>0?Math.max(0,Math.min(1,(att-def)/att)):0;
 var xp=win?Math.round(60+40*q):Math.round(20+15*q);
 if(xp>0)give({xp:xp});
 var r=war47of(iso);
 S.res71={iso:iso,my:MY,win:win,xp:xp,att:Math.round(att),def:Math.round(def),mine:mine,theirs:theirs,
  front:r?(r.front||0):0,occ:r?(r.occ||0):0,exh:Math.round((w47()&&w47().exh)||0),day:S.day,done:null};
 /* the war system's own "Battle won at X" report is in #f2 by now. Clear it before the result screen is
    deferred, or it sits under the war-declared splash and shows through while the splash fades in. The old
    card is then never on screen: the splash plays, and this screen is the only thing that follows it. */
 try{closeModal()}catch(e){}
 /* a lane may hold this screen for a beat before it opens: the battle screen (prem/battle73.js) plays
    here and calls show() when it is done. It returns true only when it has taken the screen over. */
 try{if(window.BAT73&&typeof window.BAT73.hold==='function'&&window.BAT73.hold(show))return S.res71}catch(e){console.log('res71 hold',e)}
 whenClear(show);
 /* A modal that opens over the result must not take the choice away. The "While you were away" briefing
    fires 900ms after a save is continued and writes straight into #f2, so a battle that resolves in that
    window used to lose its result screen with the war still running and the front at 100. While the
    result is undecided, a missing screen is put back; it stops the moment a button is chosen. */
 try{
  if(S.res71&&!S.res71.done){
   if(S.res71.wd)clearInterval(S.res71.wd);
   var tries=0;
   S.res71.wd=setInterval(function(){
    var R2=S.res71;
    if(!R2||R2.done){try{clearInterval(R2.wd)}catch(e){}return}
    if(++tries>10){try{clearInterval(R2.wd)}catch(e){}return}
    var e=document.getElementById('r71');
    if(!e||/ghost/.test(e.className)){try{show()}catch(x){}}
   },700);
  }
 }catch(e){}
 return S.res71;
}

/* ---------------- coming back to a decision the game is still holding ----------------
   A battle resolves, the result screen is a choice, and the player reloads before answering. The record is in
   the save, but nothing on the load path looked at it: the choice was gone for good while the state kept it.
   Two doors lead back now. resume() re-opens the screen from the record, and the "While you were away" panel
   offers it as a button (index.html, waits27). watchResume() is the second door for the case where that panel
   does not appear: a bounded watch after a continue, which opens the screen itself as soon as nothing else has
   the floor - it waits rather than opening over the briefing, because a dialog opened over this one used to be
   exactly how the decision got lost in the first place. */
function resume(){
 var R=(typeof S!=='undefined')?S.res71:null;
 if(!R||R.done)return false;
 if(document.getElementById('r71'))return true;
 try{return !!show()}catch(e){console.log('res71 resume',e);return false}
}
var resumeTimer=null,resumeTries=0;
function watchResume(){
 try{if(resumeTimer)clearInterval(resumeTimer)}catch(e){}
 resumeTries=0;
 resumeTimer=setInterval(function(){
  var R=(typeof S!=='undefined')?S.res71:null;
  if(!R||R.done||document.getElementById('r71')||++resumeTries>70){clearInterval(resumeTimer);resumeTimer=null;return}
  var f2=document.getElementById('f2');
  if(f2&&f2.children.length)return;   /* the away briefing has the floor: wait for the player to close it */
  resume();
 },700);
}
(function(){
 try{
  if(typeof window.svContinue!=='function')return;
  var _sc=window.svContinue;
  window.svContinue=function(){var r=_sc.apply(this,arguments);try{watchResume()}catch(e){}return r};
 }catch(e){}
})();

/* the wrapper: after every other resolveAttack wrapper has run, replace the war47 report with this screen.
   It stays out of the way when a test has stubbed showBattle out (the 1000-run probability gates). */
var _ra=resolveAttack;
resolveAttack=function(it){
 var iso=it&&it.iso,c=iso&&CD[iso];
 var before=c?(c.army||0):0;
 var out=_ra.apply(this,arguments);
 try{if(iso&&c&&!S.pick&&(window.showBattle===SB0||window.RES71force))build(it,before)}catch(e){console.log('res71',e)}
 return out;
};

/* the three buttons are the only way out: Escape and any other close path are refused while it is open */
(function(){
 try{
  window.addEventListener('keydown',function(e){
   if(!e||e.key!=='Escape')return;
   if(S.res71&&!S.res71.done&&document.getElementById('r71')){e.stopPropagation();e.preventDefault()}
  },true);
 }catch(e){}
 try{
  var _cm=window.closeModal;
  window.closeModal=function(){
   if(S.res71&&!S.res71.done&&document.getElementById('r71'))return;
   return _cm.apply(this,arguments);
  };
 }catch(e){}
 try{
  /* closeMain is the path the scrim's own handler takes (kit60 fix33); it empties #f2 directly, so it needs
     the same guard as closeModal or a tap on the dark edge closes the screen without going through either. */
  var _cmn=window.closeMain;
  window.closeMain=function(){
   if(S.res71&&!S.res71.done&&document.getElementById('r71'))return;
   return _cmn.apply(this,arguments);
  };
 }catch(e){}
})();

/* ---------------- the test hook: a harness that reached the dialog with its own hands ----------------
   The attack dialog's own button does not start a battle by itself. It opens the confirmation, the
   confirmation's Attack runs the war-reason check, and a country with no casus belli asks once more before
   the order is queued. A harness that taps the dialog button and stops has ordered nothing yet, so nothing
   resolves and no result screen can appear. This hook does the part that is timing, not choice: it finds the
   attack order the player already queued against iso, takes it out of the queue and runs the engine's own
   resolveAttack on it - the call a day tick makes when the order comes due - so the battle happens and the
   result screen follows exactly as it does for a player. It orders nothing itself and refuses when no order
   is waiting. RES71.resolveQueued('VEN') -> {ok,iso,units,screen,win}. */
function resolveQueued(iso){
 iso=iso||(window.AT&&window.AT.iso);
 var it=null,i,x;
 for(i=S.q.length-1;i>=0;i--){x=S.q[i];if(x&&x.t==='attack'&&(!iso||x.iso===iso)){it=x;break}}
 if(!it)return {ok:false,why:'no attack order is queued'+(iso?' against '+iso:'')};
 S.q=S.q.filter(function(y){return y!==it});
 it.left=0;
 resolveAttack(it);
 return {ok:true,iso:it.iso,units:it.u||{},screen:!!document.getElementById('r71'),win:!!(S.res71&&S.res71.win)};
}

window.RES71={flush:flush,mix:mix,build:build,show:show,finish:finish,resume:resume,defUnits:defUnits,defUnitsExact:defUnitsExact,resolveQueued:resolveQueued,state:function(){return S.res71},demo:function(w){shot71(w?1:0)}};

/* ---------------- screenshot hooks (no assertions) ---------------- */
function shot71(win){
 try{
  P3.testGame('EGY');var s=document.getElementById('start');if(s){s.style.display='none';s.classList.add('gone')}
  P3.st().tut={i:0,done:1};closeModal();S.hoff=1;S.speed=0;
  S.p3.story.nextDay=99999;S.d24next=99999;S.calm50=0;S.scene9=null;S.cbok47=1;S.q=[];
  var iso='VEN';UNITS.forEach(function(u){S.units[u.id]=u.start});
  if(!win){CD[iso].army=Math.round(CD[iso].army*40)}
  AT.iso=iso;AT.u={inf:120000,tank:9000,apc:6000,can:1200,heli:800,bomb:300};
  atGo();
  var it=S.q.filter(function(x){return x.t==='attack'})[0];
  if(it){S.q=S.q.filter(function(x){return x!==it});it.left=0;resolveAttack(it)}
 }catch(e){console.log('res71shot',e)}
}
if(/^#r71v$/.test(location.hash))setTimeout(function(){shot71(1)},2600);
if(/^#r71d$/.test(location.hash))setTimeout(function(){shot71(0)},2600);

/* ---------------- gate: a real attack, then the screen measured against the engine ----------------
   #p3t71a runs one attack through atGo() (the real button path) and then checks, in the DOM:
   the title, both flags, the experience number, every card's two numbers against engine state, the three
   buttons (labels, size, live/off), and that each button moves a real number. */
function fight(iso,send){
 S.cbok47=1;S.q=S.q.filter(function(x){return x.t!=='attack'});
 AT.iso=iso;AT.u={};
 Object.keys(send).forEach(function(k){AT.u[k]=Math.max(0,Math.min(S.units[k]||0,Math.floor(send[k]||0)))});
 atGo();
 var it=S.q.filter(function(x){return x.t==='attack'})[0];
 if(!it)return {err:'no attack queued'};
 S.q=S.q.filter(function(x){return x!==it});it.left=0;
 var home={};UNITS.forEach(function(u){home[u.id]=S.units[u.id]});
 resolveAttack(it);
 var mom=document.getElementById('l4mom');
 var covered=!!document.getElementById('r71');
 var old=document.querySelector('#f2 .dlg');   /* the war system's "Battle won at X" report */
 if(mom){try{mom.click()}catch(e){}try{mom.remove()}catch(e){}}
 RES71.flush();
 return {it:it,home:home,mom:!!mom,covered:covered,old:old?String(old.textContent||'').replace(/\s+/g,' ').slice(0,40):''};
}
if(/^#p3t71a$/.test(location.hash)){setTimeout(function(){
 var out={err:[]};
 try{
  P3.testGame('EGY');var s=document.getElementById('start');if(s){s.style.display='none';s.classList.add('gone')}
  P3.st().tut={i:0,done:1};closeModal();S.hoff=1;S.speed=0;
  S.p3.story.nextDay=99999;S.d24next=99999;S.calm50=0;S.scene9=null;S.q=[];
  var iso='VEN';UNITS.forEach(function(u){S.units[u.id]=u.start});
  var xp0=S.xp;
  var f=fight(iso,{inf:120000,tank:9000,apc:6000,can:1200,heli:800,bomb:300});
  if(f.err){out.err.push(f.err)}
  out.splash=f.mom;out.splashCovered=f.covered;out.oldCard=f.old;
  if(f.old)out.err.push('the war report "'+f.old+'" was still on screen under the splash');
  if(f.covered)out.err.push('the result screen was already open underneath the war-declared splash');
  if(f.mom&&!document.getElementById('r71'))out.err.push('the result screen did not open after the splash was dismissed');
  var el=document.getElementById('r71'),R=S.res71||{};
  out.open=!!el;out.win=!!R.win;out.iso=R.iso;
  if(!el){out.err.push('the result screen did not open after an attack')}
  else{
   /* --- title, flags, experience --- */
   var bx=function(e){var r=e.getBoundingClientRect();return [Math.round(r.width),Math.round(r.height),Math.round(r.left),Math.round(r.top)]};
   out.vw=window.innerWidth;out.vh=window.innerHeight;
   out.dlg=bx(el);out.ov=bx(document.getElementById('r71ov'));
   var _f2=document.getElementById('f2'),_cs=getComputedStyle(el);
   out.f2=_f2?bx(_f2):null;out.css=[_cs.width,_cs.maxWidth,_cs.flexBasis,_cs.flexShrink,el.style.width.slice(0,40)];out.ovpad=getComputedStyle(document.getElementById('r71ov')).padding;
   var cw=el.querySelector('#r71cols');out.cols=bx(cw);out.grid=getComputedStyle(cw).gridTemplateColumns;
   out.col1=bx(el.querySelectorAll('.r71col')[0]);out.col2=bx(el.querySelectorAll('.r71col')[1]);
   out.card=bx(el.querySelector('.r71card'));
   var t=document.getElementById('r71title');
   out.title=t?t.textContent:'';
   if(out.title!==(R.win?'VICTORY':'DEFEAT'))out.err.push('the title is '+out.title);
   var fl=[].slice.call(el.querySelectorAll('#r71head svg.fl'));
   out.flags=fl.length;if(fl.length!==2)out.err.push('the header carries '+fl.length+' flags');
   var xpEl=document.getElementById('r71xp');
   out.xpText=xpEl?xpEl.textContent.replace(/\s+/g,' ').trim():'';
   out.xp=R.xp;out.xpTotal=S.xp;out.xpGain=S.xp-xp0;
   if(out.xpGain!==R.xp)out.err.push('experience moved '+out.xpGain+' but the screen says '+R.xp);
   if(!xpEl||xpEl.textContent.indexOf('Ex: '+R.xp)<0)out.err.push('the experience line does not print the award');
   if(!xpEl||xpEl.textContent.indexOf('total '+S.xp)<0)out.err.push('the experience line does not print the total');
   if(xpEl&&!xpEl.querySelector('svg'))out.err.push('the experience line has no up arrow');
   /* --- every card, both sides, against engine state --- */
   var cards=[].slice.call(el.querySelectorAll('.r71card')),bad=[];
   out.cards=cards.length;out.mineN=R.mine.length;out.theirsN=R.theirs.length;
   if(cards.length!==R.mine.length+R.theirs.length)out.err.push('the DOM shows '+cards.length+' cards for '+(R.mine.length+R.theirs.length)+' unit types');
   cards.forEach(function(cd){
    var id=cd.getAttribute('data-u'),side=cd.getAttribute('data-side');
    var bigEl=cd.querySelector('.r71big'),redEl=cd.querySelector('.r71red');
    if(!bigEl||!redEl){bad.push(id+':no-numbers');return}
    var big=Number(String(bigEl.textContent).replace(/[^0-9]/g,''));
    var red=Number(String(redEl.textContent).replace(/[^0-9]/g,''));
    var src=side==='us'?R.mine.filter(function(x){return x.id===id})[0]:R.theirs.filter(function(x){return x.id===id})[0];
    if(!src){bad.push(id+':not-in-state');return}
    if(big!==src.stand)bad.push(id+':big '+big+'!='+src.stand);
    if(red!==src.lost)bad.push(id+':red '+red+'!='+src.lost);
    if(side==='us'){
     if(S.units[id]!==f.home[id]+big)bad.push(id+':engine '+S.units[id]+'!=home '+f.home[id]+'+'+big);
     if(f.it.u[id]!==big+red)bad.push(id+':sent '+f.it.u[id]+'!=standing '+big+'+lost '+red);
    }else{
     if((S.du71[iso]||{})[id]!==big)bad.push(id+':defender state '+((S.du71[iso]||{})[id])+'!='+big);
    }
    var r=cd.getBoundingClientRect();
    if(r.width<40)bad.push(id+':card '+Math.round(r.width)+'px wide');
    if(cd.scrollWidth>cd.clientWidth+1)bad.push(id+':text overflows its card');
    var inn=cd.clientWidth-2;
    if(bigEl.getBoundingClientRect().width>inn+.5)bad.push(id+':the count '+bigEl.textContent+' is wider than its card');
    if(redEl.getBoundingClientRect().width>inn+.5)bad.push(id+':the loss '+redEl.textContent+' is wider than its card');
   });
   out.bad=bad;if(bad.length)out.err.push('cards disagree with the engine: '+bad.slice(0,4).join(' | '));
   /* one distinct icon per unit type: every card carries an svg and no two types share a drawing */
   var sigs={},noart=[];
   cards.forEach(function(cd){var id=cd.getAttribute('data-u'),sv=cd.querySelector('svg.r71ic');
    if(!sv){noart.push(id);return}
    var g=sv.innerHTML.replace(/\s+/g,'');
    if(g.length<40)noart.push(id);
    if(!sigs[id])sigs[id]=g;else if(sigs[id]!==g)out.err.push('the same unit type draws two icons: '+id)});
   var dupes=[],seen={};
   Object.keys(sigs).forEach(function(id){var g=sigs[id];if(seen[g])dupes.push(seen[g]+'='+id);else seen[g]=id});
   out.icons=Object.keys(sigs).length;out.iconDupes=dupes;out.iconMissing=noart;
   if(noart.length)out.err.push('cards with no icon: '+noart.join(','));
   if(dupes.length)out.err.push('two unit types share one icon: '+dupes.join(','));
   /* the defender's counts must add up to the army the engine left them */
   var dp=0;UNITS.forEach(function(u){dp+=((S.du71[iso]||{})[u.id]||0)*u.pw});
   out.defPower=Math.round(dp);out.defArmy=Math.round(CD[iso].army);
   if(CD[iso].army>0&&Math.abs(dp-CD[iso].army)/CD[iso].army>.03)out.err.push('the defender cards add to '+Math.round(dp)+' but their army is '+Math.round(CD[iso].army));
   /* --- the three reference buttons (the fourth control under them is checked in #g4c) --- */
   var btns=[].slice.call(el.querySelectorAll('#r71btns .r71btn'));
   out.btnN=btns.length;
   out.btns=btns.map(function(b){var r=b.getBoundingClientRect();return b.getAttribute('data-k')+':'+Math.round(r.width)+'x'+Math.round(r.height)});
   if(btns.length!==3)out.err.push('there are '+btns.length+' buttons');
   var labels=btns.map(function(b){var l=b.querySelector('.lbl');return l?l.textContent:b.textContent}).join(',');
   out.labels=labels;
   if(labels!=='Retreat,Plunder,Annex')out.err.push('the button labels are '+labels);
   btns.forEach(function(b){var r=b.getBoundingClientRect();if(r.height<40)out.err.push(b.getAttribute('data-k')+' is '+Math.round(r.height)+'px tall');if(r.width<40)out.err.push(b.getAttribute('data-k')+' is '+Math.round(r.width)+'px wide')});
   var br=document.getElementById('r71btns');
   if(br&&br.scrollWidth>br.clientWidth+1)out.err.push('the button row overflows');
   if(el.scrollWidth>el.clientWidth+1)out.err.push('the dialog overflows sideways at this width');
   var ch=[].slice.call(el.querySelectorAll('.r71ch'));
   out.heads=ch.map(function(e){return Math.round(e.getBoundingClientRect().height)});
   if(ch.some(function(e){return e.scrollWidth>e.clientWidth+1}))out.err.push('a column header is clipped');
   /* --- Annex is off below a collapsed front, and moves no number --- */
   var cap0=Object.keys(S.cap).length,coins0=S.coins,pop0=S.pop;
   var annex=btns.filter(function(b){return b.getAttribute('data-k')==='annex'})[0];
   out.front=R.front;
   var sub=annex?annex.querySelector('.sub'):null;
   out.annexSub=sub?sub.textContent:'';
   if(R.front<100&&!sub)out.err.push('the Annex button carries no reason while it is off');
   if(R.front<100&&sub&&sub.textContent.indexOf(R.front+'%')<0)out.err.push('the Annex reason does not print the front ('+out.annexSub+')');
   if(R.front<100){
    annex.click();
    out.annexOffCap=Object.keys(S.cap).length;
    if(out.annexOffCap!==cap0)out.err.push('Annex took the country below a collapsed front');
    if(S.coins!==coins0||S.pop!==pop0)out.err.push('Annex moved a number while it was off');
   }
   /* --- Retreat: the war ends, nothing changes hands --- */
   closeModal();
   S.units.inf=UBYID.inf.start;UNITS.forEach(function(u){if(!S.units[u.id])S.units[u.id]=u.start});
   var f2=fight(iso,{inf:120000,tank:9000,apc:6000,can:1200,heli:800,bomb:300});
   if(f2.err)out.err.push('second battle: '+f2.err);
   var c2=Object.keys(S.cap).length,co2=S.coins,po2=S.pop,war0=!!war47of(iso);
   var rbtn=[].slice.call(document.querySelectorAll('.r71btn')).filter(function(b){return b.getAttribute('data-k')==='retreat'})[0];
   out.warBefore=war0;if(!rbtn)out.err.push('no Retreat button after the second battle');else rbtn.click();
   out.warAfter=!!war47of(iso);
   if(!war0)out.err.push('the attack did not start a war');
   if(out.warAfter)out.err.push('Retreat left the war running');
   if(Object.keys(S.cap).length!==c2)out.err.push('Retreat took land');
   if(S.pop!==po2)out.err.push('Retreat moved the population');
   out.retreatCoins=S.coins-co2;
   /* --- Plunder: exactly 15% of their treasury, and the war ends --- */
   S.units.inf=UBYID.inf.start;
   var f3=fight(iso,{inf:120000,tank:9000,apc:6000,can:1200,heli:800,bomb:300});
   if(f3.err)out.err.push('third battle: '+f3.err);
   var theirCoins=CD[iso].coins||0,co3=S.coins,c3=Object.keys(S.cap).length;
   var pbtn=[].slice.call(document.querySelectorAll('.r71btn')).filter(function(b){return b.getAttribute('data-k')==='plunder'})[0];
   if(!pbtn)out.err.push('no Plunder button after the third battle');else pbtn.click();
   out.plunderMoved=S.coins-co3;out.plunderWant=Math.round(theirCoins*.15);
   out.theirCoinsAfter=Math.round(CD[iso].coins||0);
   if(out.plunderMoved!==out.plunderWant)out.err.push('Plunder moved '+out.plunderMoved+' but 15% of their treasury is '+out.plunderWant);
   if(Math.round(CD[iso].coins||0)!==Math.round(theirCoins-out.plunderWant))out.err.push('their treasury did not fall by the plunder');
   if(war47of(iso))out.err.push('Plunder left the war running');
   if(Object.keys(S.cap).length!==c3)out.err.push('Plunder took land');
   /* --- Annex at a collapsed front: the existing territory path --- */
   S.units.inf=UBYID.inf.start;
   var f4=fight(iso,{inf:120000,tank:9000,apc:6000,can:1200,heli:800,bomb:300});
   if(f4.err)out.err.push('fourth battle: '+f4.err);
   var r4=war47of(iso);if(r4)r4.front=100;
   RES71.show();
   var atb=document.querySelector('.r71btn[data-k=annex]');
   out.annexTip=atb?(atb.getAttribute('title')||''):'';
   if(/has not collapsed/.test(out.annexTip))out.err.push('the Annex tooltip still says the defence has not collapsed with the front at 100');
   var mA=RES71.mix(iso),mB=RES71.mix(iso==='VEN'?'BRA':'VEN'),sameMix=true;
   UNITS.forEach(function(u){if(Math.abs(mA[u.id]-mB[u.id])>1e-9)sameMix=false});
   out.mixSame=sameMix;
   if(sameMix)out.err.push('two states share one defender mix, so their cards would print the same numbers');
   out.mixA=[Math.round(mA.inf*100),Math.round(mA.tank*100),Math.round(mA.heli*100)];
   out.mixB=[Math.round(mB.inf*100),Math.round(mB.tank*100),Math.round(mB.heli*100)];
   var abtn=[].slice.call(document.querySelectorAll('.r71btn')).filter(function(b){return b.getAttribute('data-k')==='annex'})[0];
   var c4=Object.keys(S.cap).length,p4=S.pop,co4=S.coins;
   if(!abtn)out.err.push('no Annex button after the fourth battle');else abtn.click();
   out.annexCap=!!S.cap[iso];out.annexPop=S.pop-p4;out.annexCoins=S.coins-co4;
   if(!out.annexCap)out.err.push('Annex at a collapsed front did not take the country');
   if(Object.keys(S.cap).length!==c4+1)out.err.push('Annex did not add one captured country');
   if(war47of(iso))out.err.push('Annex left the war running');
   if(!(S.pop>p4))out.err.push('Annex moved no people');
   /* --- a defeat: only Retreat is live, and the reason is on the button --- */
   S.units.inf=UBYID.inf.start;
   var fd=fight(iso,{inf:400});
   if(fd.err)out.err.push('defeat battle: '+fd.err);
   out.defeat=!!(S.res71&&!S.res71.win);
   if(!out.defeat)out.err.push('the small force did not lose, so the defeat case is untested');
   var dp=[].slice.call(document.querySelectorAll('.r71btn')).filter(function(b){return b.getAttribute('data-k')==='plunder'})[0];
   out.defeatPlunder=dp?(dp.querySelector('.sub')||{textContent:''}).textContent:'';
   if(!dp)out.err.push('no Plunder button on a defeat');
   else{
    if(!dp.querySelector('.sub'))out.err.push('Plunder carries no reason after a defeat');
    var co5=S.coins,cap5=Object.keys(S.cap).length,w5=!!war47of(iso);
    dp.click();
    if(S.coins!==co5)out.err.push('Plunder moved coins after a defeat');
    if(!!war47of(iso)!==w5)out.err.push('Plunder ended the war after a defeat');
    if(!document.getElementById('r71'))out.err.push('Plunder closed the screen after a defeat');
   }
   /* --- Escape, and any other close, is refused while the result is open --- */
   var rbtn5=document.querySelector('.r71btn[data-k=retreat]');
   if(rbtn5){
    try{window.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true,cancelable:true}))}catch(e){}
    out.escapeKept=!!document.getElementById('r71');
    if(!out.escapeKept)out.err.push('Escape dismissed the result screen');
    try{closeModal()}catch(e){}
    out.closeKept=!!document.getElementById('r71');
    if(!out.closeKept)out.err.push('closeModal dismissed the result screen');
    var ov6=document.getElementById('r71ov');
    if(ov6){try{ov6.click()}catch(e){}}
    out.scrimKept=!!document.getElementById('r71');
    if(!out.scrimKept)out.err.push('a tap on the scrim dismissed the result screen');
    try{closeMain()}catch(e){}
    out.closeMainKept=!!document.getElementById('r71');
    if(!out.closeMainKept)out.err.push('closeMain dismissed the result screen');
   }else out.err.push('no Retreat button on a defeat');
  }
  /* --- the three sizes the lane has to hold, measured by constraining the overlay to that exact box.
     headless Chrome will not open a window under 500 CSS px, so the size is applied to the overlay
     (#f2 is the full viewport, so .ov{inset:0} is the viewport) and everything is re-measured. --- */
  var sizes=[[390,844],[390,477],[844,477]];
  out.sizes=[];
  sizes.forEach(function(sz){
   try{
    var W=sz[0],H=sz[1];
    window.RES71w=W;window.RES71h=H;RES71.show();
    var ov=document.getElementById('r71ov');
    if(!ov){out.err.push('no overlay for the '+W+'x'+H+' pass');return}
    ov.style.left='0';ov.style.top='0';ov.style.right='auto';ov.style.bottom='auto';
    ov.style.width=W+'px';ov.style.height=H+'px';ov.style.padding='0';
    var e2=document.getElementById('r71');
    var box=function(e){var r=e.getBoundingClientRect();return [Math.round(r.width),Math.round(r.height),Math.round(r.left),Math.round(r.top),Math.round(r.bottom),Math.round(r.right)]};
    var row={size:W+'x'+H,dlg:box(e2)};
    var vr=e2.getBoundingClientRect();
    if(vr.height>H+.5)out.err.push('at '+W+'x'+H+' the dialog is '+Math.round(vr.height)+'px tall');
    if(vr.right>W+.5||vr.left<-.5)out.err.push('at '+W+'x'+H+' the dialog runs outside the width ('+Math.round(vr.left)+'..'+Math.round(vr.right)+')');
    var bn=document.getElementById('r71btns');
    if(bn){var br=bn.getBoundingClientRect();row.btnsBottom=Math.round(br.bottom);
     if(br.bottom>vr.bottom+.5)out.err.push('at '+W+'x'+H+' the buttons fall outside the dialog');
     if(br.bottom>H+.5)out.err.push('at '+W+'x'+H+' the buttons are below the screen');
     if(br.top<0)out.err.push('at '+W+'x'+H+' the buttons are above the screen')}
    var fg=e2.querySelector('#r71fight');
    row.fight=fg?box(fg):null;
    if(!fg)out.err.push('at '+W+'x'+H+' there is no Fight on control on the result screen');
    else{var fr2=fg.getBoundingClientRect();
     if(fr2.bottom>vr.bottom+.5)out.err.push('at '+W+'x'+H+' the Fight on control falls outside the dialog');
     if(fr2.bottom>H+.5)out.err.push('at '+W+'x'+H+' the Fight on control is below the screen')}
    var nb=[].slice.call(e2.querySelectorAll('.r71btn'));
    row.btns=nb.map(function(b){var r=b.getBoundingClientRect();return Math.round(r.width)+'x'+Math.round(r.height)});
    nb.forEach(function(b){var r=b.getBoundingClientRect();
     if(r.height<40)out.err.push('at '+W+'x'+H+' '+b.getAttribute('data-k')+' is '+Math.round(r.height)+'px tall');
     if(r.width<40)out.err.push('at '+W+'x'+H+' '+b.getAttribute('data-k')+' is '+Math.round(r.width)+'px wide')});
    var cl=[].slice.call(e2.querySelectorAll('.r71card'));
    row.cards=cl.length;row.card=cl.length?box(cl[0]):null;
    cl.forEach(function(cd){
     var inn=cd.clientWidth-2;
     [].slice.call(cd.querySelectorAll('.r71big,.r71red')).forEach(function(e){
      if(e.getBoundingClientRect().width>inn+.5)out.err.push('at '+W+'x'+H+' '+cd.getAttribute('data-u')+' number '+e.textContent+' is wider than its card')});
     if(cd.getBoundingClientRect().right>W+.5)out.err.push('at '+W+'x'+H+' a card runs past the screen')});
    var cols=e2.querySelector('#r71cols');
    row.cols=box(cols);
    row.scroll=[cols.scrollHeight,cols.clientHeight];
    if(cols.scrollWidth>cols.clientWidth+1)out.err.push('at '+W+'x'+H+' the columns overflow sideways');
    var heads=[].slice.call(e2.querySelectorAll('.r71ch'));
    row.heads=heads.map(function(e){return Math.round(e.getBoundingClientRect().height)});
    heads.forEach(function(e){if(e.scrollWidth>e.clientWidth+1)out.err.push('at '+W+'x'+H+' a column header is clipped')});
    var nm=[].slice.call(e2.querySelectorAll('#r71nameA,#r71nameB,#r71xp'));
    nm.forEach(function(e){if(e.scrollWidth>e.clientWidth+1)out.err.push('at '+W+'x'+H+' the header line clips '+e.textContent.slice(0,16))});
    if(e2.scrollWidth>e2.clientWidth+1)out.err.push('at '+W+'x'+H+' the dialog overflows sideways');
    out.sizes.push(row);
   }catch(e){out.err.push('the '+sz.join('x')+' pass threw: '+(e&&e.message||e))}
  });
  window.RES71w=null;window.RES71h=null;
 }catch(e){out.err.push(String(e&&e.stack||e).slice(0,600))}
 P3.report('P3T71A',out);
},2000)}

/* ---------------- gate G4-a: the victory choice, and loot that actually moves ----------------
   One real attack through atGo(), then the screen is read: the loot line on a win, the collapsed-front
   line, the Annex button's people count, a real click on Plunder with every store checked against 15% of
   real22, and a modal opened over the result (the "While you were away" briefing does exactly this) with
   the choice checked to come back and stay tappable. Run at 1920, 1280 and 390. */
if(/^#g4a$/.test(location.hash))setTimeout(function(){
 var out={err:[]};
 function box(e){if(!e)return null;var r=e.getBoundingClientRect();return[Math.round(r.width),Math.round(r.height),Math.round(r.left),Math.round(r.top),Math.round(r.bottom),Math.round(r.right)]}
 function hitOf(el){var r=el.getBoundingClientRect();return document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)}
 /* a tap is what the browser would deliver at the button's centre: the topmost element there must be the
    button itself, or something is on top of it, and then the click is dispatched at that point */
 function tap(el,label){
  var r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
  var hit=document.elementFromPoint(x,y);
  var ok=!!hit&&(hit===el||el.contains(hit));
  if(!ok)out.err.push('something is on top of '+(label||el.getAttribute('data-k'))+': '+(hit?(hit.id||hit.className||hit.tagName):'nothing'));
  el.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,clientX:x,clientY:y,button:0}));
  return ok;
 }
 function report(){
  out.vw=innerWidth;out.vh=innerHeight;
  var pre=document.createElement('pre');pre.textContent='AUDIT '+JSON.stringify(out);document.body.appendChild(pre);
 }
 function start(){P3.testGame('EGY');var s=document.getElementById('start');if(s){s.style.display='none';s.classList.add('gone')}
  P3.st().tut={i:0,done:1};closeModal();S.hoff=1;S.speed=0;
  S.p3.story.nextDay=99999;S.d24next=99999;S.calm50=0;S.scene9=null;S.q=[];S.cbok47=1}
 function army(){UNITS.forEach(function(u){S.units[u.id]=u.start});S.units.inf=UBYID.inf.start}
 try{
  start();
  var iso='VEN';army();CD[iso].army=1;
  var f=fight(iso,{inf:120000,tank:9000,apc:6000,can:1200,heli:800,bomb:300});
  if(f.err)out.err.push('attack: '+f.err);
  var el=document.getElementById('r71');
  if(!el)out.err.push('no result screen after a won battle');
  else{
   out.dlg=box(el);
   if(el.scrollWidth>el.clientWidth+1)out.err.push('the dialog overflows sideways at '+innerWidth);
   var loot=document.getElementById('r71loot');
   out.lootText=loot?String(loot.textContent).replace(/\s+/g,' ').slice(0,220):'';
   if(!loot)out.err.push('no loot line on a win');
   var want=lootOf(iso,.15),keys=Object.keys(want.res).sort(function(a,b){return want.res[b]-want.res[a]});
   out.want={coins:want.coins,n:keys.length,top:keys.slice(0,3).map(function(r){return r+':'+want.res[r]})};
   if(!want.coins)out.err.push('the defeated state has no treasury, so the coins half is untested');
   if(!keys.length)out.err.push('the defeated state has no stock, so the resources half is untested');
   if(loot){
    if(out.lootText.indexOf(fmt(want.coins))<0)out.err.push('the loot line does not print the coins ('+fmt(want.coins)+')');
    keys.slice(0,3).forEach(function(r){if(out.lootText.indexOf(fmt(want.res[r]))<0)out.err.push('the loot line does not name '+r+' '+fmt(want.res[r]))});
    if(keys.length>3&&out.lootText.indexOf('and '+(keys.length-3)+' more')<0)out.err.push('the loot line does not count the rest ('+(keys.length-3)+')');
   }
   var before={},co0=S.coins,their0=CD[iso].coins||0;
   RESL.forEach(function(r){before[r]=S.res[r]||0});
   var pb=el.querySelector('.r71btn[data-k=plunder]');
   if(!pb)out.err.push('no Plunder button');
   else{
    out.pbtn=box(pb);
    tap(pb,'plunder');
    /* kit60 leaves a fading ghost clone of the dialog behind for the close animation; it is not the screen */
    var after=document.getElementById('r71');
    out.after=after?String(after.className):'gone';
    if(after&&!/ghost/.test(after.className))out.err.push('Plunder left the screen open');
    if(document.getElementById('f2')&&getComputedStyle(document.getElementById('f2')).display!=='none')out.err.push('Plunder left the modal layer showing');
    var bad=[];
    keys.forEach(function(r){var d=(S.res[r]||0)-before[r];if(d!==want.res[r])bad.push(r+' +'+d+' != '+want.res[r])});
    out.resBad=bad;
    if(bad.length)out.err.push('Plunder did not move the stores: '+bad.join(', '));
    out.coinsMoved=S.coins-co0;out.coinsWant=Math.round(their0*.15);
    if(out.coinsMoved!==out.coinsWant)out.err.push('Plunder moved '+out.coinsMoved+' coins, not '+out.coinsWant);
    if(war47of(iso))out.err.push('Plunder left the war running');
   }
  }
  /* the war won: the choice is stated, Annex is live, and it names the people it brings */
  closeModal();army();CD[iso].army=1;
  var f2=fight(iso,{inf:120000,tank:9000,apc:6000,can:1200,heli:800,bomb:300});
  if(f2.err)out.err.push('second attack: '+f2.err);
  var r=war47of(iso);if(!r)out.err.push('the second attack started no war');
  else{
   r.front=100;RES71.show();
   var e2=document.getElementById('r71');
   var note=document.getElementById('r71note');
   out.note=note?String(note.textContent).replace(/\s+/g,' ').slice(0,200):'';
   if(!/collapsed/.test(out.note))out.err.push('the screen does not say their defence has collapsed at front 100');
   var ab=e2?e2.querySelector('.r71btn[data-k=annex]'):null;
   if(!ab)out.err.push('no Annex button at front 100');
   else{
    out.annexSub=(ab.querySelector('.sub')||{textContent:''}).textContent;
    var popWant=fmt(Math.round((CD[iso].pop||0)*.3));
    if(out.annexSub.indexOf(popWant)<0)out.err.push('the Annex button does not name the people it brings ('+popWant+'), it says "'+out.annexSub+'"');
    var p0=S.pop,c0=Object.keys(S.cap).length;
    tap(ab,'annex');
    out.annexCap=!!S.cap[iso];out.annexPeople=S.pop-p0;
    if(!out.annexCap)out.err.push('Annex at front 100 did not take the country');
    if(Object.keys(S.cap).length!==c0+1)out.err.push('Annex did not add one captured country');
    if(war47of(iso))out.err.push('Annex left the war running');
   }
   if(e2&&e2.scrollWidth>e2.clientWidth+1)out.err.push('the dialog overflows sideways with the collapse line');
  }
  /* a modal that opens over the result must not swallow the choice */
  closeModal();army();
  var iso2='COL';CD[iso2].army=1;
  var f3=fight(iso2,{inf:120000,tank:9000,apc:6000,can:1200,heli:800,bomb:300});
  if(f3.err)out.err.push('third attack: '+f3.err);
  var r3=war47of(iso2);if(!r3)out.err.push('the third attack started no war');
  else{
   r3.front=100;RES71.show();
   out.beforeModal=!!document.getElementById('r71');
   /* exactly what away27 does: write a briefing into the modal layer over whatever is there */
   fmodal(mdl('<div class="bn"><span>While you were away</span></div><div class="mpad" style="padding:8px 12px"><div class="pt" style="font-size:13px">You were away for <b>3 hours</b>.</div></div><div class="mfoot"><div class="btn green" onclick="closeModal()">Continue</div></div>','min(520px,calc(100% - 16px))'));
   out.coveredNow=!!document.getElementById('r71');
   setTimeout(function(){
    try{
     var back=document.getElementById('r71');
     out.backAfterModal=back?String(back.className):'gone';
     if(!back||/ghost/.test(back.className))out.err.push('a modal opened over the result and the choice did not come back');
     else{
      var pb2=back.querySelector('.r71btn[data-k=annex]');
      out.annexHit=pb2?(hitOf(pb2)===pb2||pb2.contains(hitOf(pb2))):false;
      if(!out.annexHit)out.err.push('the choice came back but its Annex button is not the topmost element');
     }
    }catch(e){out.err.push('swallow check: '+(e&&e.message||e))}
    report();
   },1900);
   return;
  }
 }catch(e){out.err.push(String(e&&e.stack||e).slice(0,400))}
 report();
},2000)

/* ---------------- gate: the door between two battles ----------------
   #g4c wins a battle, then leaves the result screen by the fourth control and checks, in the DOM and in the
   engine, that the screen closed, that the war is still running with the same front, that nothing changed
   hands, and that a second battle is reachable with the front carried into it. */
if(/^#g4c$/.test(location.hash))setTimeout(function(){
 var out={err:[]};
 function box(e){if(!e)return null;var r=e.getBoundingClientRect();return[Math.round(r.width),Math.round(r.height),Math.round(r.left),Math.round(r.top),Math.round(r.bottom),Math.round(r.right)]}
 function tap(el,label){
  var r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
  var hit=document.elementFromPoint(x,y);
  if(!hit||!(hit===el||el.contains(hit)))out.err.push('something is on top of '+(label||el.getAttribute('data-k'))+': '+(hit?(hit.id||hit.className||hit.tagName):'nothing'));
  el.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,clientX:x,clientY:y,button:0}));
 }
 function report(){out.vw=innerWidth;out.vh=innerHeight;var pre=document.createElement('pre');pre.textContent='AUDIT '+JSON.stringify(out);document.body.appendChild(pre)}
 function start(){P3.testGame('EGY');var s=document.getElementById('start');if(s){s.style.display='none';s.classList.add('gone')}
  P3.st().tut={i:0,done:1};closeModal();S.hoff=1;S.speed=0;
  S.p3.story.nextDay=99999;S.d24next=99999;S.calm50=0;S.scene9=null;S.q=[];S.cbok47=1}
 function army(){UNITS.forEach(function(u){S.units[u.id]=u.start});S.units.inf=UBYID.inf.start}
 var SEND={inf:120000,tank:9000,apc:6000,can:1200,heli:800,bomb:300};
 try{
  start();var iso='VEN';army();CD[iso].army=1;
  var f=fight(iso,SEND);
  if(f.err)out.err.push('attack: '+f.err);
  var el=document.getElementById('r71');
  if(!el)out.err.push('no result screen after a won battle');
  else{
   var have={};
   [].forEach.call(el.querySelectorAll('.r71btn'),function(b){var l=b.querySelector('.lbl')||b;have[b.getAttribute('data-k')]=String(l.textContent).replace(/\s+/g,' ').trim()});
   out.labels=have;
   ['retreat','plunder','annex','fight'].forEach(function(k){if(!have[k])out.err.push('no '+k+' control on the result screen')});
   if(have.fight&&have.fight.indexOf('Fight on')<0)out.err.push('the fourth control reads "'+have.fight+'"');
   var fb=el.querySelector('.r71btn[data-k=fight]');
   if(fb){
    out.fbtn=box(fb);
    if(out.fbtn[1]<34)out.err.push('the Fight on control is only '+out.fbtn[1]+'px tall');
    var rr=fb.getBoundingClientRect(),dr=el.getBoundingClientRect();
    if(rr.right>dr.right+1||rr.left<dr.left-1)out.err.push('the Fight on control sits outside the dialog');
    if(rr.bottom>dr.bottom+1)out.err.push('the Fight on control hangs below the dialog');
   }
   var w=war47of(iso),front0=w?(w.front||0):-1;
   if(!w)out.err.push('no war record before the tap');
   if(front0<0||front0>=100)out.err.push('the won battle left the front at '+front0+', so the war is not the one this gate needs');
   var co0=S.coins,po0=S.pop,cap0=Object.keys(S.cap).length,army0=CD[iso].army,res0={};
   RESL.forEach(function(x){res0[x]=S.res[x]||0});
   if(fb)tap(fb,'fight');
   var after=document.getElementById('r71');
   out.after=after?String(after.className):'gone';
   if(after&&!/ghost/.test(after.className))out.err.push('Fight on left the screen open');
   var f2=document.getElementById('f2');
   if(f2&&getComputedStyle(f2).display!=='none')out.err.push('Fight on left the modal layer showing');
   var w2=war47of(iso);out.warAfter=!!w2;
   if(!w2)out.err.push('Fight on ended the war');
   out.front={before:front0,after:w2?(w2.front||0):null};
   if(w2&&(w2.front||0)!==front0)out.err.push('Fight on changed the front '+front0+' -> '+(w2.front||0));
   out.moved={coins:S.coins-co0,pop:S.pop-po0,cap:Object.keys(S.cap).length-cap0,army:CD[iso].army-army0};
   if(out.moved.coins||out.moved.pop||out.moved.cap||out.moved.army)out.err.push('Fight on moved a number: '+JSON.stringify(out.moved));
   var bad=[];RESL.forEach(function(x){if((S.res[x]||0)!==res0[x])bad.push(x)});
   if(bad.length)out.err.push('Fight on moved stores: '+bad.join(','));
   if(!out.err.length){
    army();CD[iso].army=1;
    var f3=fight(iso,SEND);
    if(f3.err)out.err.push('second attack: '+f3.err);
    var e3=document.getElementById('r71');
    if(!e3)out.err.push('the second battle opened no result screen');
    else{
     var w3=war47of(iso);out.front2=w3?(w3.front||0):null;
     if(!w3)out.err.push('the second battle lost the war record');
     else if((w3.front||0)<=front0)out.err.push('the front did not carry into the second battle ('+front0+' -> '+(w3.front||0)+')');
     var rb=e3.querySelector('.r71btn[data-k=retreat]');
     if(rb){tap(rb,'retreat');if(war47of(iso))out.err.push('Retreat after Fight on did not end the war')}
     else out.err.push('no Retreat on the second screen');
    }
   }
  }
 }catch(e){out.err.push(String(e&&e.stack||e).slice(0,400))}
 report();
},2000)

})();
