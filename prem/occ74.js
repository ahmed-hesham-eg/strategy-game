/*bld*/window.__B=(window.__B||[]);window.__B.push('occ74.js@20261208040000');/*bld*/
/* occ74.js - G4 stage 2: occupation.
   Ahmed's decision, 2026-12-07: "when I win a war I get options: either loot that country's resources, or
   occupy the land, and then the map turns to me, its production, its resources and its army become mine,
   and so on." Stage 1 (pk137) put the choice on the battle result screen and made loot move the stores.
   This stage is the occupation itself: the country's stores, its army and its production become the
   player's, and its former owner stops being an independent rival anywhere in the game.

   The seam is capture(c, peace) - the one function that takes a country, called by Annex at a collapsed
   front, by Demand Annexation and by a nuclear strike. Wrapping it means every path that takes a country
   takes it whole, instead of only the annex button.

   THE FLAG: OCC74.off() restores the old capture exactly (30% of the people, the whole treasury, the map
   mark, the army cut to a fifth); OCC74.on() is the default. The gate proves both behaviours. The treasury
   was always taken whole - capture() does S.coins+=c.coins - so the flag changes nothing about it.

   THE NUMBERS, none of them in the reference (it shows no conquest screen at all):
   - stores: 100% of real22(iso,res), the game's own per-country stock - the same number stage 1 loots 15%
     of. Alternative rejected: 50%, which would leave half a country's stores unreachable forever, since
     an occupied country never comes back as a seller.
   - army: their whole power, converted to units by RES71.defUnitsExact - the split the battle result screen
     already prints for the defender, re-scaled to the card's own number so the units that join are worth
     what the card reads and not up to 5% more (defUnits keeps a cached split within 5% of the power it is
     asked for, which is right on the battle screens and wrong for a handover).
   - production: real22(iso,res)/365 per day per resource, i.e. a country's stock is read as one year of
     its output - the reading the game's own starting stock already assumes. Alternative rejected: 1% of
     the stock a day, which is 3.6x more and would let one conquest out-produce the whole home economy.
   - people: unchanged, the 30% capture() has always given. Ahmed named production, resources and army,
     not people, and moving it would be a balance change he did not ask for. DECISIONS #45-48. */
(function(){
if(window.OCC74)return;
var RESL=['wood','concrete','oil','iron','rare','rubber','uranium','water','salt','food'];
function stock(iso,r){try{var v=real22(iso,r);return isFinite(v)&&v>0?Math.round(v):0}catch(e){return 0}}
function occ(){S.occ=S.occ||{};return S.occ}
function isOn(){return window.OCC74off!==1}
function prodOf(iso){var o={};RESL.forEach(function(r){var q=stock(iso,r);if(q>0)o[r]=q/365});return o}
var CAP0=window.capture;
window.capture=function(c,peace){
 if(!c||!c.iso||!isOn())return CAP0.apply(this,arguments);
 var iso=c.iso,name=c.name||(CD[iso]&&CD[iso].name)||iso;
 var stores={},army={},power=Math.round(c.army||0),people=Math.round((c.pop||0)*.3),coins=Math.round(c.coins||0);
 /* 1. the stores, all of them */
 RESL.forEach(function(r){var q=stock(iso,r);if(q>0){S.res[r]=(S.res[r]||0)+q;stores[r]=q}});
 /* 2. the army, as the units the result screen already showed them holding */
 try{
  var u=(window.RES71&&RES71.defUnitsExact)?RES71.defUnitsExact(iso,power):null;
  if(u)UNITS.forEach(function(x){var n=Math.round(u[x.id]||0);if(n>0){S.units[x.id]=(S.units[x.id]||0)+n;army[x.id]=n}});
 }catch(e){console.log('occ74 army',e)}
 /* 3. the production, recorded so perDay() pays it every day from now on */
 var prod=prodOf(iso);
 occ()[iso]={day:S.day,name:name,prod:prod,stores:stores,army:army,power:power};
 /* 4. the country itself: people, treasury, the map mark, relations - capture() as it stands */
 var r=CAP0.apply(this,arguments);
 /* 5. the former owner is no longer an actor: no war, no treaties, no trade route, nothing in a queue */
 try{if(typeof end47==='function'&&war47of(iso))end47(iso,'you took the country')}catch(e){}
 try{S.fl[iso]={}}catch(e){}
 try{var W_=W();if(W_&&W_.r)W_.r=W_.r.filter(function(x){return x.a!==iso&&x.b!==iso})}catch(e){}
 try{S.q=(S.q||[]).filter(function(x){return !x||x.iso!==iso})}catch(e){}
 try{S.rel[iso]=0}catch(e){}
 /* 6. tell the player exactly what arrived, once, in a letter that stays */
 try{
  var rows=[];
  rows.push('<div class="row"><span>People who joined you</span><span>'+fmt(people)+'</span></div>');
  rows.push('<div class="row"><span>Treasury taken</span><span>'+fmt(coins)+'</span></div>');
  var sl=Object.keys(stores).sort(function(a,b){return stores[b]-stores[a]}).slice(0,6).map(function(k){return fmt(stores[k])+' '+RNAME[k]});
  if(sl.length)rows.push('<div class="row"><span>Stores taken</span><span>'+sl.join(', ')+'</span></div>');
  var au=Object.keys(army).map(function(k){return fmt(army[k])+' '+UBYID[k].n});
  if(au.length)rows.push('<div class="row"><span>Their army, now yours</span><span>'+au.join(', ')+'</span></div>');
  var pr=Object.keys(prod).sort(function(a,b){return prod[b]-prod[a]}).slice(0,4).map(function(k){return fmt(Math.round(prod[k]))+' '+RNAME[k]+' a day'});
  if(pr.length)rows.push('<div class="row"><span>Production now yours</span><span>'+pr.join(', ')+'</span></div>');
  inbox10({cat:'military',title:'Occupied: '+name,from:'General staff',iso:iso,
   body:'<p class="pt" style="font-size:12px">'+name+' is yours. Its land is on your map, and what it held is yours:</p>'+rows.join('')});
 }catch(e){console.log('occ74 letter',e)}
 return r;
};
/* the production is paid by the daily tick, which reads perDay() - so it is added there, once */
var PD0=window.perDay;
window.perDay=function(){
 var o=PD0.apply(this,arguments),L=occ();
 for(var iso in L){var p=L[iso].prod||{};for(var r in p)o[r]=(o[r]||0)+p[r]}
 return o;
};
window.OCC74={
 on:function(){window.OCC74off=0},
 off:function(){window.OCC74off=1},
 isOn:isOn,
 list:function(){var L=occ();return Object.keys(L).map(function(k){return L[k]})},
 rate:function(iso){return (occ()[iso]||{}).prod||{}},
 prodOf:prodOf,
 stock:stock
};

/* ---------------- gate G4-b: occupation ----------------
   Two countries, one with the flag off and one with it on, through capture() itself - the function Annex,
   Demand Annexation and a nuclear strike all call. Asserts the stores, the army, the production and the
   removal of the former owner, and that the flag-off path is exactly today's capture. Run at 1920, 1280
   and 390; the old-save test (#svt:EGY) is run beside it. */
if(/^#g4b$/.test(location.hash))setTimeout(function(){
 var out={err:[]},RES=['wood','concrete','oil','iron','rare','rubber','uranium','water','salt','food'];
 function snapRes(){var o={};RES.forEach(function(r){o[r]=S.res[r]||0});return o}
 function snapUnits(){var o={};UNITS.forEach(function(u){o[u.id]=S.units[u.id]||0});return o}
 function near(a,b){return Math.abs(a-b)<=Math.max(2,Math.abs(b)*.001)}
 try{
  P3.testGame('EGY');var st=document.getElementById('start');if(st){st.style.display='none';st.classList.add('gone')}
  P3.st().tut={i:0,done:1};closeModal();S.hoff=1;S.speed=0;S.q=[];S.cbok47=1;
  S.p3.story.nextDay=99999;S.d24next=99999;S.calm50=0;S.scene9=null;
  /* ---- the flag off: exactly today's capture, stores untouched ---- */
  var off='COL';OCC74.off();
  var r0=snapRes(),u0=snapUnits(),cap0=Object.keys(S.cap).length;
  window.capture(CD[off],true);
  var moved=[];
  RES.forEach(function(r){var d=(S.res[r]||0)-r0[r];if(d) moved.push(r+' +'+d)});
  out.flagOffStores=moved;
  if(moved.length)out.err.push('with the flag off, capture moved stores: '+moved.join(', '));
  if(!S.cap[off])out.err.push('with the flag off, capture did not take the country');
  if(Object.keys(S.cap).length!==cap0+1)out.err.push('with the flag off, capture did not add one captured country');
  if(!S.occ||!S.occ[off])out.ok='flag off records nothing';
  if(S.occ&&S.occ[off])out.err.push('with the flag off, an occupation was still recorded');
  /* ---- the flag on ---- */
  OCC74.on();
  var iso='VEN',c=CD[iso];
  var army0=Math.round(c.army||0),people=c.pop||0,coins=Math.round(c.coins||0);
  var r1=snapRes(),u1=snapUnits(),p1=perDay(),war0=null;
  /* a war in progress against them, a treaty, a trade route and a queued order: all four must be settled */
  try{S.cbok47=1;var w=newWar47(iso,'att','test');war0=!!war47of(iso)}catch(e){out.err.push('could not start a war: '+e)}
  try{S.fl[iso]={trade:1,alliance:1,pact:1}}catch(e){}
  try{W().r.push({a:MY,b:iso,kind:'trade',res:'oil',left:50})}catch(e){}
  try{S.q.push({t:'trade',iso:iso,res:'oil',qty:1,left:5})}catch(e){}
  /* a split cached 4.9% above the card - the verifier's over-credit - must not inflate the handover */
  try{S.du71=S.du71||{};S.du71[iso]=RES71.defUnits(iso,Math.round(army0*1.049))}catch(e){out.err.push('could not cache a split: '+e)}
  out.cachedAbove=Math.round((function(){var p=0;UNITS.forEach(function(u){p+=(S.du71[iso][u.id]||0)*u.pw});return p})());
  window.capture(c,true);
  /* stores: 100% of real22 */
  var bad=[];
  RES.forEach(function(r){var want=0;try{want=Math.round(real22(iso,r)||0)}catch(e){}
   if(want>0){var d=(S.res[r]||0)-r1[r];if(!near(d,want))bad.push(r+' +'+d+' != '+want)}});
  out.storesBad=bad;out.storesN=RES.filter(function(r){var v=0;try{v=real22(iso,r)||0}catch(e){}return v>0}).length;
  if(bad.length)out.err.push('the stores did not all move: '+bad.join(', '));
  /* army: the whole power, in the units the result screen splits it into */
  var du=RES71.defUnitsExact(iso,army0),ub=[],addP=0;
  UNITS.forEach(function(u){var want=Math.round(du[u.id]||0),got=(S.units[u.id]||0)-u1[u.id];
   if(want!==got)ub.push(u.id+' +'+got+' != '+want);addP+=got*u.pw});
  out.armyBad=ub;out.armyAdded=Math.round(addP);out.armyWas=army0;
  if(ub.length)out.err.push('their army did not all join: '+ub.join(', '));
  /* exact, not approximate: the units that join are the defender's own power, to within one infantryman.
     The HUD reads higher than this on purpose - armyPower() carries the player's own multipliers. */
  if(army0>0&&Math.abs(addP-army0)>1)out.err.push('the units that joined add to '+Math.round(addP)+' but their army was '+army0+' (the handover has to be exact to within one unit)');
  out.armyExact=Math.abs(addP-army0);
  /* production: the occupied output is in perDay(), isolated by emptying the record for one call, and the
     day tick is shown to read perDay() while the record is live (index.html:1207 pays every row perDay returns) */
  var keep=S.occ;S.occ={};var pNo=perDay();S.occ=keep;var pWith=perDay(),pbad=[];
  RES.forEach(function(r){var want=Math.round(OCC74.rate(iso)[r]||0);var got=Math.round((pWith[r]||0)-(pNo[r]||0));
   if(want>0&&!near(got,want))pbad.push(r+' +'+got+' != '+want)});
  out.prodBad=pbad;
  if(pbad.length)out.err.push('the production is not in perDay: '+pbad.join(', '));
  var seen=null,PD=window.perDay;
  window.perDay=function(){var o=PD.apply(this,arguments);if(o&&o.wood!=null)seen=o;return o};
  try{tickDay()}catch(e){out.err.push('tickDay threw: '+e)}
  window.perDay=PD;
  out.tickRead=!!seen;out.prodWood=Math.round(OCC74.rate(iso).wood||0);
  if(!seen)out.err.push('the day tick never read perDay(), so the occupied production is not paid');
  else if(out.prodWood>0&&(seen.wood||0)<out.prodWood)out.err.push('the tick read perDay with '+(Math.round(seen.wood))+' wood, less than the occupied '+out.prodWood);
  /* the country: people, treasury, the map, and the rival gone */
  out.cap=!!S.cap[iso];
  if(!out.cap)out.err.push('the country was not taken');
  out.people=S.pop;out.recorded=!!(S.occ&&S.occ[iso]);
  if(!out.recorded)out.err.push('no occupation was recorded');
  if(war0&&war47of(iso))out.err.push('the war against them is still running');
  if(S.fl[iso]&&(S.fl[iso].trade||S.fl[iso].alliance||S.fl[iso].pact))out.err.push('their treaties survive');
  try{if(W().r.some(function(x){return x.a===iso||x.b===iso}))out.err.push('a world route still involves them')}catch(e){}
  try{if((S.q||[]).some(function(x){return x&&x.iso===iso}))out.err.push('an order against them is still queued')}catch(e){}
  /* the letter says what arrived */
  var mail=(S.inbox10||[]).filter(function(m){return m.title==='Occupied: '+CD[iso].name})[0];
  out.letter=!!mail;out.letterTxt=mail?String(mail.body).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').slice(0,200):'';
  if(!mail)out.err.push('no letter names the occupation');
  else{
   if(mail.body.indexOf('Production now yours')<0)out.err.push('the letter does not name the production');
   if(mail.body.indexOf('Their army, now yours')<0)out.err.push('the letter does not name the army');
   if(mail.body.indexOf('Stores taken')<0)out.err.push('the letter does not name the stores');
  }
 }catch(e){out.err.push(String(e&&e.stack||e).slice(0,400))}
 /* the documented hook: it resolves a queued order and refuses when nothing is queued */
 out.hook=typeof RES71.resolveQueued;
 try{var hb=RES71.resolveQueued('BRA');if(!hb||hb.ok)out.err.push('resolveQueued accepted a country with no queued order')}
 catch(e){out.err.push('resolveQueued threw: '+e)}
 out.vw=innerWidth;out.vh=innerHeight;
 var pre=document.createElement('pre');pre.textContent='AUDIT '+JSON.stringify(out);document.body.appendChild(pre);
},2000)
})();
