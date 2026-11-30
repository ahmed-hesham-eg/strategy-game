/* kit60.js: lane 2 item 3. Window animations, ghost close, number tick and flash, parallax. */
(function(){
'use strict';
if(typeof ISTEST!=='undefined'&&ISTEST&&!/kit60/.test(location.hash))return;
const K=window.PCFG.kit,R=()=>window.reduced60&&window.reduced60();
document.documentElement.style.setProperty('--wms',K.winMs+'ms');document.documentElement.style.setProperty('--fms',K.flashMs+'ms');
/* open animation: only when a container goes from no dialog to a dialog (a refresh keeps its dialog, so it never replays) */
['f2','fl','f1'].forEach(id=>{const c=document.getElementById(id);if(!c)return;let had=false;
  new MutationObserver(()=>{const d=c.querySelector('.dlg'),has=!!d;if(has&&!had){d.classList.add('in60');const o=c.querySelector('.ov');if(o)o.classList.add('in60');setTimeout(()=>{d.classList.remove('in60');if(o)o.classList.remove('in60')},K.winMs+60)}had=has}).observe(c,{childList:true})});
/* close animation: a ghost copy fades out while the real dialog goes away at once, so nothing waits on it */
function ghost(id){const c=document.getElementById(id),d=c&&c.querySelector('.dlg');if(!d)return;const r=d.getBoundingClientRect();if(r.width<10)return;
  const g=d.cloneNode(true);g.classList.remove('in60');g.classList.add('ghost60');g.style.cssText+=';left:'+r.left+'px;top:'+r.top+'px;width:'+r.width+'px;height:'+r.height+'px;margin:0';
  document.body.appendChild(g);setTimeout(()=>g.remove(),K.closeMs+40)}
const _cmn=closeMain;window.closeMain=closeMain=function(){try{ghost('fl')}catch(e){}return _cmn.apply(this,arguments)};
const _cm=closeModal;window.closeModal=closeModal=function(){try{ghost('f2')}catch(e){}return _cm.apply(this,arguments)};
/* numbers tick up and down, with a brief flash */
const KEYS=[['gems',()=>S.gems,fc],['iron',()=>S.res.iron,fmt],['wood',()=>S.res.wood,fmt],['pop',()=>S.pop,fmt],['coins',()=>S.coins,fmt]];
const st=KEYS.map(()=>({disp:null,tgt:null,until:0,dir:0}));let raf=0;
function nodeOf(i){const c=document.querySelectorAll('#topin .cnt')[i];if(!c)return null;for(const n of c.childNodes)if(n.nodeType===3&&n.nodeValue.trim())return {c,n};return null}
function paint(){let busy=false;const now=performance.now();
  KEYS.forEach((k,i)=>{const s=st[i];if(s.tgt==null)return;const o=nodeOf(i);
    if(s.disp!==s.tgt){const d=s.tgt-s.disp;s.disp=Math.abs(d)<Math.max(1,Math.abs(s.tgt)*.0004)?s.tgt:s.disp+d*K.tickEase;busy=true}
    if(o){const t=k[2](Math.round(s.disp));if(o.n.nodeValue!==t)o.n.nodeValue=t;
      const want=now<s.until?(s.dir>0?'up60':'dn60'):'';if(want&&!o.c.classList.contains(want))o.c.classList.add(want)}});
  raf=busy?requestAnimationFrame(paint):0}
function onHud(){if(typeof S==='undefined'||!S||S.pick||!S.res||R())return;
  const n=document.querySelectorAll('#topin .cnt').length;if(n!==5)return;const now=performance.now();
  KEYS.forEach((k,i)=>{let v;try{v=+k[1]()}catch(e){return}if(!isFinite(v))return;const s=st[i];
    if(s.tgt==null||Math.abs(v-s.tgt)>Math.max(1e9,1)*1e8){s.tgt=v;s.disp=v;return}
    if(v!==s.tgt){if(Math.abs(v-s.tgt)>=Math.max(2,Math.abs(s.tgt)*K.flashPct)){s.until=now+K.flashMs;s.dir=v>s.tgt?1:-1}s.tgt=v}});
  paint();if(!raf)raf=requestAnimationFrame(paint)}
const _uh=updHUD;window.updHUD=updHUD=function(){const r=_uh.apply(this,arguments);try{onHud()}catch(e){window.ERR60k=''+e}return r};
/* parallax on big illustrations inside dialogs */
let px=0,py=0,pr=0;
function par(){pr=0;document.querySelectorAll('.dlg .char img,.dlg .char svg,.dlg .a13 img').forEach(e=>{e.classList.add('par60');e.style.transform='translate('+(px*K.parallaxPx).toFixed(1)+'px,'+(py*K.parallaxPx).toFixed(1)+'px) scale(1.06)'})}
document.addEventListener('pointermove',e=>{if(R())return;px=(e.clientX/innerWidth-.5)*2;py=(e.clientY/innerHeight-.5)*2;if(!pr)pr=requestAnimationFrame(par)},{passive:true});
if(window.DeviceOrientationEvent)window.addEventListener('deviceorientation',e=>{if(R()||e.gamma==null)return;px=Math.max(-1,Math.min(1,e.gamma/25));py=Math.max(-1,Math.min(1,((e.beta||45)-45)/25));if(!pr)pr=requestAnimationFrame(par)},{passive:true});
})();
/* tutorial highlight: a pulsing ring on the control the current hint talks about */
(function(){
 const ring=document.createElement('div');ring.id='hl60';document.body.appendChild(ring);
 const TG=[()=>document.querySelectorAll('#nav .rb22')[3],()=>document.querySelectorAll('#nav .rb22')[3],()=>document.querySelectorAll('#bl .qb')[3],()=>document.getElementById('bplay'),null];
 function upd(){try{const h=document.getElementById('hint'),i=(typeof S!=='undefined'&&S.hi)||0;let t=null;
   if(h&&h.classList.contains('on')&&TG[i])t=TG[i]();
   if(t){const b=t.getBoundingClientRect(),s=Math.max(b.width,b.height)+14;ring.style.left=(b.left+b.width/2-s/2)+'px';ring.style.top=(b.top+b.height/2-s/2)+'px';ring.style.width=s+'px';ring.style.height=s+'px';ring.classList.add('on')}else ring.classList.remove('on')}catch(e){}}
 setInterval(upd,500);
})();

/* fix2: Welcome dialog shows the leader portrait instead of the generic medal */
(function(){try{var _i=window.infoModal||infoModal;if(!_i)return;var w=function(t){var r=_i.apply(this,arguments);try{if(/^Welcome/.test(t)&&window.portrait60){var ch=document.querySelector('#f2 .mdl .ibody .char');var p=window.portrait60(MY);if(ch&&p)ch.innerHTML='<div style="width:100%;height:100%;background:url(assets/prem/leader'+p.n+'.webp) center/cover"></div>'}}catch(e){}return r};infoModal=w}catch(e){}})();

/* fix4: HUD counters get a name (tooltip, and a tap toast for the coin counter) so the HUD coin is not mistaken for the country budget */
(function(){try{
  var T=function(a,b){return window.T60?window.T60(a):a};
  var names=[['Prestige','Prestige: your standing in the world'],null,null,['Population','Population: tap for the rules'],['Treasury','Treasury: coins you can spend now. The small number is coins per day.']];
  function tag(){var all=document.querySelectorAll('#hudr .cnt,#hudl .cnt,#f1 .cnt');var top=document.querySelector('#hud, #topbar');
    var l=[].slice.call(document.querySelectorAll('.cnt'));if(l.length<5)return;var f=l.slice(0,5);
    f.forEach(function(e,i){var n=names[i];if(!n||e.dataset.n60)return;e.dataset.n60=1;e.title=T(n[1]);e.setAttribute('aria-label',T(n[1]));
      if(i===4&&!e.getAttribute('onclick'))e.addEventListener('click',function(){try{toast(T(n[1]))}catch(x){}})})}
  new MutationObserver(tag).observe(document.body,{childList:true,subtree:true});tag();
}catch(e){}})();

/* fix6b: short labels for the ribbon buttons (shown on narrow screens by CSS, always kept as data) */
(function(){try{var L=['Leader','Economy','Govt','Build','Army','World'];
  function lab(){document.querySelectorAll('#nav .rb22').forEach(function(e,i){if(L[i]&&e.dataset.l60!==(window.T60?T60(L[i]):L[i]))e.dataset.l60=window.T60?T60(L[i]):L[i]})}
  new MutationObserver(lab).observe(document.getElementById('nav')||document.body,{childList:true,subtree:true});lab()}catch(e){}})();

/* fix6b: toasts show as a readable banner above the bottom bar, not in the tiny news line */
(function(){try{var T=null;
  window.toast=toast=function(t){var e=document.getElementById('toast');if(!e)return;e.textContent=t;e.classList.add('on');clearTimeout(T);T=setTimeout(function(){e.classList.remove('on')},3200)}}catch(e){}})();

/* fix6c: when the screen size changes (rotate, resize), re-measure the map and keep the player's country in view */
(function(){try{var t=null,mw=document.getElementById('mapw');if(!mw||!window.ResizeObserver)return;
  new ResizeObserver(function(){clearTimeout(t);t=setTimeout(function(){try{
    var r=mw.getBoundingClientRect();if(r.width<10)return;
    measure();if(typeof MY!=='undefined'&&MY&&CD[MY]&&!S.pick)centerOn(MY,V.k)}catch(e){}},150)}).observe(mw)}catch(e){}})();

/* fix6c: only one "Scroll for more" chip at a time (the one inside the list) */
(function(){try{setInterval(function(){document.querySelectorAll('.sh50[data-h60]').forEach(function(e){e.removeAttribute('data-h60')});
  var l=[].slice.call(document.querySelectorAll('.sh50')).filter(function(e){return e.getClientRects().length>0&&getComputedStyle(e).opacity>0.05});
  if(l.length<2)return;l.sort(function(a,b){return a.getBoundingClientRect().bottom-b.getBoundingClientRect().bottom});
  for(var i=1;i<l.length;i++)l[i].setAttribute("data-h60",1)},120)}catch(e){}})();
/* fix7: the "Scroll for more" pill is tappable and scrolls the pane under it */
(function(){try{document.addEventListener('click',function(ev){var sp=ev.target&&ev.target.closest&&ev.target.closest('.sh50 span');if(!sp)return;
  var chip=sp.parentNode,r=chip.getBoundingClientRect(),prev=chip.style.display;chip.style.display='none';
  var el=document.elementFromPoint(r.left+r.width/2,r.top-10);chip.style.display=prev;
  while(el&&el!==document.body){var o=getComputedStyle(el).overflowY;if((o==='auto'||o==='scroll')&&el.scrollHeight>el.clientHeight+4)break;el=el.parentNode}
  if(el&&el!==document.body)el.scrollBy({top:Math.max(60,el.clientHeight*.7),behavior:'smooth'});ev.stopPropagation()},true)}catch(e){}})();
/* fix10: country dialogs show the flag centred, cropped to a square (was a tall portrait crop) */
(function(){try{setInterval(function(){document.querySelectorAll('.mdl .char>svg[viewBox="0 0 200 300"]').forEach(function(s){
  if(s.getAttribute('data-f10')||!s.querySelector('svg.fl'))return;s.setAttribute('data-f10',1);
  s.setAttribute('viewBox','0 75 200 170');s.setAttribute('preserveAspectRatio','xMidYMid slice')})},250)}catch(e){}})();
/* fix11: wheel anywhere on an open dialog (header, footer, scroll pill, padding) scrolls its main pane */
(function(){try{function can(e,dy){var o=getComputedStyle(e).overflowY;if(o!=='auto'&&o!=='scroll')return false;if(e.scrollHeight<=e.clientHeight+4)return false;return dy>0?e.scrollTop+e.clientHeight<e.scrollHeight-1:e.scrollTop>0}
  document.addEventListener('wheel',function(ev){var t=ev.target;if(!t||!t.closest)return;var d=t.closest('.dlg,.mdl,.sh50');if(!d||ev.ctrlKey)return;
   for(var e=t;e&&e!==document.body;e=e.parentNode){if(e.nodeType===1&&can(e,ev.deltaY))return}
   var best=null,bh=0;document.querySelectorAll('.dlg *,.mdl *').forEach(function(e){if(can(e,ev.deltaY)&&e.clientHeight>bh){best=e;bh=e.clientHeight}});
   if(best){best.scrollTop+=ev.deltaY;ev.preventDefault()}},{passive:false,capture:true})}catch(e){}})();
