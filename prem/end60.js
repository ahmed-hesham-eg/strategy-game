/*bld*/window.__B=(window.__B||[]);window.__B.push('end60.js@20261207150000');/*bld*/
/* end60.js: lane 2 item 8. Victory / defeat screen with art, key-moment timeline and score. */
(function(){
'use strict';
if(typeof ISTEST!=='undefined'&&ISTEST&&!/end60/.test(location.hash))return;
const C=window.PCFG,E=window.PDATA.end,T=window.T60;
function allies(){try{return Object.values(S.fl||{}).filter(f=>f&&(f.ally||f.alliance||f.pact)).length}catch(e){return 0}}
function researched(){try{let n=0;Object.values(S.rdone||{}).forEach(r=>r.forEach&&r.forEach(row=>row.forEach&&row.forEach(v=>{if(v)n++})));return n}catch(e){return 0}}
function stats(win){const k=C.score,caps=Object.keys(S.cap||{}).length,a=allies(),r=researched(),pop=(S.pop||0)/1e6;
  const sc=Math.round((S.day||0)*k.perDay+pop*k.perMPop+(S.coins||0)/1e5*k.perCoin100k+caps*k.perCapture+a*k.perAlly+r*k.perResearch+(win?k.winBonus:0));
  return{score:Math.max(0,sc),rows:[[T('Days in office'),S.day||0],[T('Population'),fmt(S.pop||0)],[T('Treasury'),fc(S.coins||0)],[T('Countries captured'),caps],[T('Allies'),a],[T('Research cards'),r]]}}
function moments(){const L=[];(S.chron||[]).slice().reverse().forEach(c=>L.push([c.d,c.t]));
  if(L.length<C.score.timelineMax)(S.log||[]).slice().reverse().filter(c=>/war|alliance|pact|treaty|captur|launch|reached|coup|nuclear|election|reform|ceasefire|sanction/i.test(c.t)&&!/agreed to sell/i.test(c.t)).forEach(c=>{if(L.length<C.score.timelineMax*2)L.push([c.d,c.t])});
  const seen={},out=[];L.forEach(x=>{if(!seen[x[1]]){seen[x[1]]=1;out.push(x)}});
  const n=C.score.timelineMax;if(out.length>n){const step=(out.length-1)/(n-1);return Array.from({length:n},(_,i)=>out[Math.round(i*step)])}return out}
function esc(s){return String(s).replace(/[&<>]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[m]))}
function show(k){const win=k==='win',e=E[win?'win':'revolt'],st=stats(win),tl=moments();
  let o=document.getElementById('end60');if(o)o.remove();o=document.createElement('div');o.id='end60';o.className=win?'win':'lose';
  o.innerHTML='<div class="im" style="background-image:url(assets/ui/'+e.img+'.webp)"></div><div class="sh"></div><div class="pn"><div class="ti">'+T(e.title)+'</div><div class="su">'+T(e.sub)+'</div>'+
   '<div class="cols"><div class="tl"><b>'+T('Key moments')+'</b>'+(tl.length?tl.map(m=>'<div class="ev"><i></i><span>'+T('Day')+' '+m[0]+'</span> '+esc(m[1])+'</div>').join(''):'<div class="ev"><i></i>'+T('Your rule was short and quiet.')+'</div>')+'</div>'+
   '<div class="sc"><div class="big"><small>'+T('SCORE')+'</small><span id="sc60">0</span></div>'+st.rows.map(r=>'<div class="r"><span>'+r[0]+'</span><b>'+r[1]+'</b></div>').join('')+'</div></div>'+
   '<div class="bt"><div class="pb60" onclick="newGame()">'+T('New Game')+'</div><div class="pb60 dk" onclick="document.getElementById(\'end60\').remove()">'+T('Keep looking')+'</div></div></div>';
  document.body.appendChild(o);requestAnimationFrame(()=>o.classList.add('on'));
  const t0=performance.now(),TT=window.reduced60&&reduced60()?1:C.score.tickMs,el=o.querySelector('#sc60');
  (function f(){const p=Math.min(1,(performance.now()-t0)/TT),e2=1-Math.pow(1-p,3);el.textContent=Math.round(st.score*e2).toLocaleString('en-US');if(p<1)requestAnimationFrame(f)})()}
window.openEnd60=show;
const _se=showEnd;window.showEnd=showEnd=function(k){try{show(k)}catch(e){window.ERR60e=''+e;return _se.apply(this,arguments)}};
})();
