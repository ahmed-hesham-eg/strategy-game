/* ===== FIX ROUND 50: layout and look fixes ===== */
(function(){const st=document.createElement('style');st.id='fix50css';st.textContent=
/* 4. news strip floats over the map instead of taking a black row */
'#newsbar{position:absolute!important;left:0;right:0;bottom:42px;height:22px!important;background:transparent!important;border-top:0!important;pointer-events:none!important;z-index:95;padding:0 10px!important;align-items:center!important}'+
'#newsbar:has(span.on){background:linear-gradient(transparent,#0b1620b0 40%)!important;pointer-events:auto!important}'+
'#newsbar span{text-shadow:0 1px 2px #000}'+
'';document.head.appendChild(st)})();
/* 2. start economy never negative */
(function(){const _b=beginGame;beginGame=function(){const r=_b.apply(this,arguments);try{
  let g=0;while(perDay().coins<45&&g++<12){const net=perDay().coins;S.taxes=Math.round(S.taxes+Math.max(10,(45-net)*1.15))}
  S.savedBy50=2;S.bcnt=S.bcnt||{};if(!S.bcnt.lab)S.bcnt.lab=1;
  S.startNet50=Math.round(perDay().coins);updHUD()}catch(e){window.ERR50=''+e}return r}})();
/* income and expense tooltip (popover under the money counter) */
function incomeTip22(){try{
  let t=document.getElementById('inc50');if(t){t.remove();return}
  const tx=S.taxes*(S.taxr||20)/20*(S.appr>70?1.05:1),up=upkeep18(),X=ex(),ip=X.debt*.0004*(1+X.rate/10),tot=perDay().coins,oth=tot-tx+up+ip;
  const L=(n,v,h)=>'<div class="r"><span>'+n+(h?'<small>'+h+'</small>':'')+'</span><b style="color:'+(v>=0?'#2e7d32':'#b3261e')+'">'+(v>=0?'+':'-')+fmt(Math.abs(Math.round(v)))+'</b></div>';
  t=document.createElement('div');t.id='inc50';
  t.innerHTML='<h4>Money per day</h4><div class="s">Income</div>'+L('Taxes',tx,'rate '+(S.taxr||20)+'% on your economy')+(oth>0?L('Other items (balancing figure)',oth):'')+'<div class="s">Expenses</div>'+L('Army upkeep',-up,'soldiers and equipment')+L('Loan interest',-ip,'on your debt')+(oth<0?L('Other items (balancing figure)',oth):'')+'<hr>'+L('Net per day',tot)+'<p>Treasury: '+fmt(S.coins)+'. Raise taxes in State affairs, or trade and build to earn more.</p>';
  document.body.appendChild(t);setTimeout(()=>document.addEventListener('pointerdown',function f(e){if(!t.contains(e.target)){t.remove();document.removeEventListener('pointerdown',f)}}),50)}catch(e){}}
(function(){const st=document.createElement('style');st.textContent='#inc50{position:fixed;top:38px;right:70px;z-index:99990;width:min(270px,92vw);max-height:80vh;overflow:auto;background:#fff8e0;color:#2a2418;border:2px solid #b8912f;border-radius:10px;padding:8px 12px;font:13px/1.35 Georgia,serif;box-shadow:0 6px 18px #000a}#inc50 h4{margin:0 0 4px;font-size:15px}#inc50 .s{font-weight:bold;color:#7a5a1a;margin-top:6px;font-size:12px;text-transform:uppercase;letter-spacing:.5px}#inc50 .r{display:flex;justify-content:space-between;gap:12px}#inc50 small{display:block;color:#6a5a40;font-size:10px}#inc50 p{margin:6px 0 0;font-size:11px;color:#5a4a30}#inc50 hr{margin:5px 0;border:0;border-top:1px solid #b8912f}';document.head.appendChild(st)})();
/* 5. visible scroll hint on every scrolling panel + visible scrollbar */
(function(){const st=document.createElement('style');st.textContent=
'#app ::-webkit-scrollbar{width:9px;height:9px}#app ::-webkit-scrollbar-track{background:#0003;border-radius:5px}#app ::-webkit-scrollbar-thumb{background:#b8912f;border-radius:5px;border:1px solid #4a3410}'+
'.sh50{position:fixed;z-index:99980;pointer-events:none;display:flex;align-items:flex-end;justify-content:center;background:linear-gradient(transparent,#3a2a0ccc);transition:opacity .25s}'+
'.sh50 span{margin-bottom:3px;background:#b8912f;color:#2a1a00;font:bold 11px Georgia,serif;border-radius:10px;padding:1px 10px;box-shadow:0 1px 3px #0008}';document.head.appendChild(st);
const M=new Map();
function cand(){const out=[];document.querySelectorAll('#f1 *,#f2 *,#fl *,#pickbar').forEach(e=>{if(!(e instanceof HTMLElement))return;if(e.scrollHeight<=e.clientHeight+6||e.clientHeight<60)return;const o=getComputedStyle(e).overflowY;if(o!=='auto'&&o!=='scroll')return;const r=e.getBoundingClientRect();if(r.width<80||r.height<60)return;out.push(e)});return out}
function tUp(){const v=e=>{if(!e)return false;const c=getComputedStyle(e),r=e.getBoundingClientRect();return c.display!=='none'&&c.visibility!=='hidden'&&+c.opacity>.05&&r.width>200&&r.height>150&&!e.classList.contains('gone')};return v(document.getElementById('start'))||v(document.getElementById('menu60'))||v(document.getElementById('intro60'))}
function upd(){try{const cs=tUp()?[]:cand();const set=new Set(cs);
  M.forEach((h,e)=>{if(!set.has(e)||!document.body.contains(e)){h.remove();M.delete(e)}});
  cs.forEach(e=>{let h=M.get(e);if(!h){h=document.createElement('div');h.className='sh50';h.innerHTML='<span>&#9660; Scroll for more</span>';document.body.appendChild(h);M.set(e,h)}
   const r=e.getBoundingClientRect(),left=e.scrollTop+e.clientHeight<e.scrollHeight-6;h.style.left=r.left+'px';h.style.width=(r.width-(e.offsetWidth-e.clientWidth))+'px';const ft=e.querySelector('.mfoot,.afoot,.dfoot')||(e.nextElementSibling&&e.nextElementSibling.getBoundingClientRect().top>=r.bottom-2?e.nextElementSibling:null),bt=(ft&&ft.getBoundingClientRect().height>0&&ft.getBoundingClientRect().top>r.top+40)?Math.min(r.bottom,ft.getBoundingClientRect().top):r.bottom;h.style.height='34px';h.style.top=(bt-(bt===r.bottom?34:40))+'px';let cov=false;try{const pr=h.getBoundingClientRect(),t=document.elementFromPoint(pr.left+pr.width/2,Math.max(0,pr.bottom-12));cov=!!(t&&t!==h&&!e.contains(t)&&!t.contains(e))}catch(x){}h.style.opacity=(left&&!cov)?1:0})}catch(e){}}
setInterval(upd,250);document.addEventListener('scroll',upd,true)})();
/* 6. AI world: alliance cooldown (no break-and-remake churn) and army growth cap */
(function(){
 const CDN=()=>{const A=A44();return A.cd50||(A.cd50={prev:{},until:{}})};
 const _s=sign44;sign44=function(a,b,kind,days,why){
  if(kind==='alliance'&&a!==MY&&b!==MY){const c=CDN(),k=a<b?a+'-'+b:b+'-'+a;if((c.until[k]||0)>S.day)return false;
   const g=CDN().g||(CDN().g={});if((g[a]||0)>S.day||(g[b]||0)>S.day)return false;days=Math.round((days||300)*2.2)}
  return _s.call(this,a,b,kind,days,why)};
 function watch(){const c=CDN(),cur={};(W().r||[]).forEach(x=>{if(x.kind==='alliance'){const k=x.a<x.b?x.a+'-'+x.b:x.b+'-'+x.a;cur[k]=1}});
  for(const k in c.prev)if(!cur[k]){c.until[k]=S.day+540;const [a,b]=k.split('-');c.g=c.g||{};c.g[a]=S.day+120;c.g[b]=S.day+120}
  c.prev=cur}
 function cap(){const yrs=S.day/365;const w=(W().r||[]),war={};w.forEach(x=>{if(x.kind==='war'){war[x.a]=1;war[x.b]=1}});
  for(const i in CD){const c=CD[i];if(!c||!isFinite(c.army))continue;if(c.a0===undefined)c.a0=c.army;
   const lim=c.a0*(2.4+.25*yrs)*(war[i]?2:1);if(c.army>lim)c.army=lim}}
 const _t=tickDay;tickDay=function(){const r=_t.apply(this,arguments);try{if(S.rcur)S.rcur.left=Math.round(S.rcur.left*1000)/1000;if(S.rcur2)S.rcur2.left=Math.round(S.rcur2.left*1000)/1000;if(S.day%10===0)watch();if(S.day%5===0)cap()}catch(e){window.ERR50b=''+e}return r}})();
/* ===== SAVE / LOAD rewrite (the old 44k size limit silently dropped every save after about day 100) ===== */
SV.ver=SV.ver; SV.max=3000000; SV.hist=SV.hist||[];
function ls50(k,v){try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v);return true}catch(e){SV.err='storage: '+(e&&e.message||e);return false}}
function fmtDate50(){try{return (typeof dstr==='function'?dstr():'')||''}catch(e){return ''}}
function esc50(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;')}
/* three manual slots + one autosave per country, so a second country never overwrites the first */
function mkeys50(n){return ['ws_save_m'+n,'ws_meta_m'+n]}
function akeys50(iso){return ['ws_save_a_'+iso,'ws_meta_a_'+iso]}
(function mig50(){try{
  const leg=ls50('ws_save_m');if(leg){if(!ls50('ws_save_m1')){ls50('ws_save_m1',leg);const lm=ls50('ws_meta_m');if(lm)ls50('ws_meta_m1',lm)}ls50('ws_save_m',null);ls50('ws_meta_m',null)}
  const la=ls50('ws_save');if(la){let lm=null;try{lm=JSON.parse(ls50('ws_meta')||'null')}catch(e){}
    if(lm&&CD[lm.my]){if(!ls50('ws_save_a_'+lm.my)){ls50('ws_save_a_'+lm.my,la);ls50('ws_meta_a_'+lm.my,ls50('ws_meta')||'{}')}ls50('ws_save',null);ls50('ws_meta',null)}}
}catch(e){}})();
function keys50(slot){if(slot==='auto')return (typeof MY!=='undefined'&&CD[MY])?akeys50(MY):null;const n=+slot;return (n>=1&&n<=3)?mkeys50(n):null}
/* batch1: one-way Arabic -> English save migration. prem/mig59.js (the map) loads only when a save actually contains Arabic. No lookbehind, no named groups (Safari). */
const AR59=/[\u0600-\u06FF]/;
let _mig59p=null;
function ensureMig59(){if(window.MIG59)return Promise.resolve(true);if(_mig59p)return _mig59p;
  _mig59p=new Promise(res=>{try{const sc=document.createElement('script');sc.src='prem/mig59.js?v='+(window.BUILD50||'');sc.onload=()=>res(true);sc.onerror=()=>{window.ERRMIG59='mig59 load failed';res(false)};document.head.appendChild(sc)}catch(e){res(false)}});return _mig59p}
const MIGX59={'\u0642\u0627\u0626\u062f':'Commander','\u0627\u0644\u0642\u0627\u0626\u062f':'Commander'};
const _migRe59=[];const _migSub59=[];
let _cnA59=null,_cnRe59=null,_cnRe59v=null;
function migStr59(s){
  const M=window.MIG59;if(!M||typeof s!=='string')return s;
  if(M.exact[s])return M.exact[s];
  if(!AR59.test(s))return s;
  if(!_cnRe59){const N=M.names||{};_cnA59=Object.keys(N).filter(function(k){return /^[A-Z]/.test(N[k])&&k.length>2}).sort(function(a,b){return b.length-a.length});
    const alt=_cnA59.map(function(k){return k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}).join('|');
    _cnRe59=new RegExp('(^|[^\\u0600-\\u06FF])(\\u0648?)('+alt+')(?![\\u0600-\\u06FF])','g')}
  const keep=[];
  let t=s.replace(_cnRe59,function(m,p,w,n){keep.push(M.names[n]);return p+w+'\uE000'+(keep.length-1)+'\uE001'});
  t=migCore59(t);
  return keep.length?t.replace(/\uE000(\d+)\uE001/g,function(m,i){return keep[+i]||m}):t}
function migCore59(s){
  const M=window.MIG59;if(!M)return s;
  if(M.exact[s])return M.exact[s];
  s=s.replace(/[\u200E\u200F\u2066-\u2069\u202A-\u202E]/g,'').replace(/[\u0660-\u0669]/g,c=>String(c.charCodeAt(0)-1632));
  if(AR59.test(s)&&s.indexOf(' of ')>0)s=s.replace(/([^<>]{8,}) of ([^<>]{8,})/g,function(m,h,t){return h.indexOf(t)>=0?h:m});
  if(MIGX59[s])return MIGX59[s];
  if(M.exact[s])return M.exact[s];
  if(!AR59.test(s))return s;
  if(M.sub&&AR59.test(s)){for(let i=0;i<M.sub.length&&M.sub[i].pre;i++){const e=M.sub[i];let re=_migSub59[i];if(re===undefined){try{re=new RegExp(e[0],'g')}catch(er){re=null}_migSub59[i]=re}
    if(!re)continue;s=s.replace(re,function(){const a=arguments;let out=e[1];for(let k=0;k<e[2].length;k++){let tok=a[k+1]||'';if(AR59.test(tok))tok=(M.names&&M.names[tok])||migStr59(tok);out=out.split('{'+e[2][k]+'}').join(tok)}return out})}
    if(!AR59.test(s))return s}
  const T=M.tpl;
  for(let i=0;i<T.length;i++){const e=T[i];if(e[1]==='{n} of {n}')continue;let re=_migRe59[i];if(re===undefined){try{re=new RegExp('^(?:'+e[0]+')$')}catch(er){re=null}_migRe59[i]=re}
    if(!re)continue;const m=s.match(re);if(!m)continue;let out=e[1];const dupN=e[2].some((x,q)=>e[2].indexOf(x)!==q);for(let k=0;k<e[2].length;k++){let tok=m[k+1]||'';if(AR59.test(tok))tok=(M.names&&M.names[tok])||migStr59(tok);if(dupN)out=out.replace('{'+e[2][k]+'}',function(){return tok});else out=out.split('{'+e[2][k]+'}').join(tok)}return out}
  if(M.sub){const N=M.names||{};for(let i=0;i<M.sub.length;i++){const e=M.sub[i];let re=_migSub59[i];if(re===undefined){try{re=new RegExp(e[0],'g')}catch(er){re=null}_migSub59[i]=re}
    if(!re)continue;s=s.replace(re,function(){const a=arguments;let out=e[1];for(let k=0;k<e[2].length;k++){let tok=a[k+1]||'';if(AR59.test(tok))tok=N[tok]||migStr59(tok);out=out.split('{'+e[2][k]+'}').join(tok)}return out})}}
  if(AR59.test(s)){const N2=M.names||{};s=s.replace(/[\u0600-\u06FF][\u0600-\u06FF\u064B-\u0652\u0640 ]*[\u0600-\u06FF]|[\u0600-\u06FF]/g,function(r){var t2=r.trim();return N2[r]||N2[t2]||(t2.indexOf(' ')>0?(M.exact[r]||M.exact[t2]):'')||r})}
  return s}
function migWalk59(o,dep){
  if(o===null||o===undefined)return o;
  if(typeof o==='string')return migStr59(o);
  if(typeof o!=='object'||dep>24)return o;
  if(Array.isArray(o)){for(let i=0;i<o.length;i++)o[i]=migWalk59(o[i],dep+1);return o}
  for(const k in o){const v=o[k];if(typeof v==='string')o[k]=migStr59(v);else if(v&&typeof v==='object')migWalk59(v,dep+1)}
  return o}
svSave=async function(force,slot){slot=slot||'auto';
  if(!S||S.pick||!S.missions||!S.name)return {ok:false,err:'no game'};
  const keys=keys50(slot);if(!keys)return {ok:false,err:'bad slot'};
  let w=0;while(SV.busy&&w++<40)await new Promise(r=>setTimeout(r,50));
  SV.busy=true;
  try{if(S.over){if(slot==='auto'){ls50(keys[0],null);ls50(keys[1],null);SV.last=''}return {ok:false,err:'game over'}}
    try{const a=S.away27||{};const n={at:Date.now(),day:S.day,coins:S.coins,pop:CD[MY].pop};S.away27={at:n.at,day:n.day,coins:n.coins,pop:n.pop,d0:a.d0!=null?a.d0:n.day,c0:a.c0!=null?a.c0:n.coins,p0:a.p0!=null?a.p0:n.pop}}catch(e){}
    const j=JSON.stringify(svSnap());if(slot==='auto'&&j===SV.last&&!force)return {ok:true,same:true};
    const e=await svEnc(j);if(e.length>SV.max){SV.err='Save too large ('+e.length+')';return {ok:false,err:SV.err}}
    if(!ls50(keys[0],e)){pruneAutos50(true);if(!ls50(keys[0],e)){SV.err='storage full';storageWarn50();return {ok:false,err:SV.err}}}
    const meta={day:S.day,my:MY,name:CD[MY].name,coins:Math.round(S.coins),at:Date.now(),date:fmtDate50(),size:e.length};
    ls50(keys[1],JSON.stringify(meta));
    const back=ls50(keys[0]);if(back!==e){SV.err='save did not stick';return {ok:false,err:SV.err}}
    if(slot==='auto'){SV.last=j;pruneAutos50()}SV.saves++;SV.err='';return {ok:true,meta}}
  catch(er){SV.err=String(er&&er.message||er);return {ok:false,err:SV.err}}finally{SV.busy=false}};
async function loadK50(keys){if(!keys)return null;const t=ls50(keys[0]);if(!t)return null;const txt=await svDec(t);let d=JSON.parse(txt);if(d&&d.v===1){d.S=d.S||{};d.S.free=1;d.v=2}if(!d||d.v!==SV.ver||!CD[d.my])return null;if(AR59.test(txt)){await ensureMig59();if(window.MIG59)d=migWalk59(d,0)}return d}
async function load50(slot){return loadK50(keys50(slot))}
function autoKeysAll50(){const out=[];try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.indexOf('ws_save_a_')===0){const iso=k.slice(10);if(CD[iso])out.push(akeys50(iso))}}}catch(e){}return out}
/* batch1 item 3: cap stored autosaves, clean up old ones, warn clearly when storage is full. Manual slots are never pruned. */
SV.capAuto=8;
function pruneAutos50(force){try{const all=autoKeysAll50().map(k=>({k,m:metaK50(k)})).filter(x=>x.m);all.sort((a,b)=>(a.m.at||0)-(b.m.at||0));const over=all.length-(force?SV.capAuto-1:SV.capAuto);
  for(let i=0;i<over&&i<all.length;i++){ls50(all[i].k[0],null);ls50(all[i].k[1],null)}}catch(e){}}
let _storWarned50=false;
function storageWarn50(){if(_storWarned50)return;_storWarned50=true;try{infoModal('Storage is full','<p class="pt">The game could not save because this browser\'s storage is full. Old autosaves were cleaned up, but it is still full. Free some site data in your browser settings, then save again. Your current game keeps running.</p>','man')}catch(e){window.__storWarn50=1}}
svLoad=async function(){let best=null,lab='',bestKey=-1;
  const pickK=async(keys,label)=>{try{const d=await loadK50(keys);if(!d)return;const m=metaK50(keys);const k=m&&typeof m.at==='number'?m.at:d.S.day;if(!best||k>bestKey){best=d;lab=label;bestKey=k;best.__meta50=m}}catch(e){}};
  for(const n of [1,2,3])await pickK(mkeys50(n),'Slot '+n);
  for(const keys of autoKeysAll50())await pickK(keys,'Autosave');
  if(best)best.__slot50=lab;return best};
function metaK50(keys){try{return JSON.parse(ls50(keys[1])||'null')}catch(e){return null}}
function meta50(slot){const keys=keys50(slot);return keys?metaK50(keys):null}
function when50(m){if(!m)return 'empty';const d=new Date(m.at);let dt=m.date;try{dt=dd10(m.day)}catch(e){}return 'Day '+m.day+(dt?' ('+dt+')':'')+', saved '+d.getDate()+' '+['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][d.getMonth()]+' '+d.getFullYear()+', '+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')}
window.svSaveSlot=function(n){const m=meta50(n);
  if(m){infoModal('Overwrite slot '+n+' (Day '+m.day+', '+esc50(m.name||m.my)+')?','<p class="pt">Slot '+n+' holds '+esc50(m.name||m.my)+', day '+m.day+'. Overwrite it with '+esc50(CD[MY].name)+', day '+S.day+'?</p>','man',['Overwrite','svSaveSlot2('+n+')']);try{const cb=document.querySelector('.mdl .mfoot .btn');if(cb&&/Close/.test(cb.textContent))cb.textContent='Cancel'}catch(e){}return}
  svSaveSlot2(n)};
window.svSaveSlot2=async function(n){const r=await svSave(true,n);
  if(r&&r.ok){setTimeout(()=>toast('Saved to slot '+n+' (day '+S.day+')'),350);setTimeout(()=>{try{const m=meta50(n);if(!m||m.at!==r.meta.at)toast('Slot '+n+' was changed by another window after saving. Save again.')}catch(e){}},1500)}else toast('Could not save: '+((r&&r.err)||'unknown error'));
  try{if(document.getElementById('sv50'))openLoad50('save')}catch(e){}};
saveNow22=async function(){openLoad50('save')};
async function doLoadK50(keys){try{const d=await loadK50(keys);if(!d){toast('That slot is empty.');return}SV.pending=d;closeModal();svContinue();try{S.away27=null}catch(e){}}catch(e){toast('Could not load: '+(e&&e.message||e))}}
window.doLoad50=function(n){doLoadK50(mkeys50(n))};
window.doLoadA50=function(iso){doLoadK50(akeys50(iso))};
function openLoad50(mode){mode=mode||'load';
  const row=(title,m,saveN,loadFn)=>{return '<div style="margin:6px 0;padding:6px 8px;border:1px solid #b8912f;border-radius:8px;background:#fff8e0"><b>'+title+'</b><div style="font-size:12px;color:#5a4a30">'+when50(m)+(m?', '+esc50(m.name||m.my)+', treasury '+fmt(m.coins)+' '+ic('coin',14):'')+'</div>'+(saveN?'<div class="btn green" style="margin-top:4px" onclick="svSaveSlot('+saveN+')">Save here</div>':'')+(m&&loadFn?'<div class="btn green" style="margin-top:4px" onclick="'+loadFn+'">Load this</div>':'')+'</div>'};
  let h='<div id="sv50">';
  for(const n of [1,2,3])h+=row('Slot '+n,meta50(n),mode==='save'?n:0,'doLoad50('+n+')');
  let autos=[];for(const keys of autoKeysAll50()){const m=metaK50(keys);if(m)autos.push(m)}
  autos.sort((a,b)=>(b.at||0)-(a.at||0));
  for(const m of autos)h+=row('Autosave: '+esc50(m.name||m.my),m,0,"doLoadA50('"+m.my+"')");
  if(!autos.length)h+='<div style="font-size:12px;color:#5a4a30;margin:6px 0">No autosaves yet. The game autosaves every 15 seconds per country.</div>';
  h+='<p class="pt" style="font-size:11px">Loading replaces your current game. Save first if you want to keep it.</p></div>';
  infoModal(mode==='save'?'Save game':'Load game',h,'man')}
loadNow22=function(){openLoad50('load')};
(function(){const _om=openMenu;openMenu=function(){const r=_om.apply(this,arguments);try{let nMan=0;for(const n of [1,2,3])if(meta50(n))nMan++;const aa=meta50('auto');const g=document.querySelector('.dlg [style*="grid-template-columns"]');if(g&&!g.querySelector('.sv50cap')){const c=document.createElement('div');c.className='sv50cap';c.style.cssText='grid-column:1/-1;font-size:11px;line-height:1.2;text-align:center;color:#5a4a30;margin:-2px 0 2px';c.textContent=(nMan?nMan+' of 3 manual slots used':'No manual saves yet')+'  |  '+autoSum50();g.insertBefore(c,g.firstChild);[...g.children].forEach(b=>{if((b.getAttribute('onclick')||'')==='newGame()')b.setAttribute('onclick','confirmNew50()')})}}catch(e){}return r}})();
window.confirmNew50=function(){infoModal('Start a new game?','<p class="pt">This ends the current game. Your saved slots stay untouched. Start a new game anyway?</p>','man',['Yes, new game','enterPick()'])};
setInterval(async()=>{try{if(ISTEST&&!/svt/.test(location.hash))return;if(!S||S.pick||!S.missions||S.over)return;const r=await svSave(false,'auto');
  if(r&&!r.ok&&r.err&&window.__svErrShown!==r.err){window.__svErrShown=r.err;toast('Autosave failed: '+r.err)}
  if(r&&r.ok){window.__svErrShown='';if(S.day>0&&!document.querySelector('.dlg,.mdl')&&!(typeof F1!=='undefined'&&F1.style.display!=='none'&&F1.innerHTML)&&!(typeof FL!=='undefined'&&FL.style.display!=='none'&&FL.innerHTML))toast('Autosaved, day '+S.day)}}catch(e){}},15000);
/* save migration: fill any field that an older save lacks from a fresh state, and clean non-finite numbers */
(function(){const _r=svRestore;svRestore=function(d){
  try{if(d&&d.S&&CD[d.my]&&!d.S.savedBy50){const keep=MY;MY=d.my;const fresh=newState();MY=keep;
    const fill=(a,b,dep)=>{for(const k in b){if(a[k]===undefined){a[k]=JSON.parse(JSON.stringify(b[k]))}else if(dep<2&&a[k]&&b[k]&&typeof a[k]==='object'&&typeof b[k]==='object'&&!Array.isArray(a[k])&&!Array.isArray(b[k]))fill(a[k],b[k],dep+1);else if(typeof a[k]==='number'&&!isFinite(a[k])&&typeof b[k]==='number')a[k]=b[k]}};
    fill(d.S,fresh,0)}}catch(e){window.ERRMIG=''+e}
  const r=_r.apply(this,arguments);try{S.savedBy50=2;S.rs50=0;setSpeed(0);updHUD()}catch(e){}return r}})();
/* auto-pause while any dialog or full panel is open; resume the saved speed when all are closed */
(function(){
function chip(){try{const e=document.getElementById('pz50');if(e)e.remove()}catch(e){}}
function titleUp(){try{const vis=e=>{if(!e)return false;const c=getComputedStyle(e),r=e.getBoundingClientRect();return c.display!=='none'&&c.visibility!=='hidden'&&+c.opacity>.05&&r.width>200&&r.height>150&&!e.classList.contains('gone')};return vis(document.getElementById('start'))||vis(document.getElementById('menu60'))||vis(document.getElementById('intro60'))}catch(e){return false}}
function overlayOpen(){try{
  if(titleUp())return false;
  if(document.querySelector('.dlg,.mdl'))return true;
  if(typeof F1!=='undefined'&&F1.style.display!=='none'&&F1.innerHTML)return true;
  if(typeof FL!=='undefined'&&FL.style.display!=='none'&&FL.innerHTML)return true;
  return false}catch(e){return false}}
window.decisionOpen50=function(){try{return !!(F2&&F2.innerHTML&&/pick(9|Mail11)\(/.test(F2.innerHTML))}catch(e){return false}};
window.STdue50=function(){try{return !!(window.P3S&&P3S.due&&P3S.due())}catch(e){return null}};
window.evalPause50=function(){try{
  if(!S||S.pick||!S.missions||S.over||titleUp()){if(S&&S.rs50&&titleUp()){const s=S.rs50;S.rs50=0;window.__apr50=0;resume50(s)}chip();return}
  const pm=(window.PREF22&&PREF22.pause)||'dec';
  const ov=(window.anyWin50?anyWin50():overlayOpen());const dec=ov&&decisionOpen50();
  const want=ov&&!window.__noap&&(pm==='always'||(pm==='dec'&&dec));
  if(want){if(S.speed>0){const again=!!S.rs50;S.rs50=S.speed;window.__apr50=dec?'decision':'window';setSpeed(0);if(again)toast('Time is paused while '+(dec?'a decision':'a window')+' is open. Close it to resume.')}}
  else if(S.rs50){window._free50=(window._free50||0)+1;if(window._free50>=2){window._free50=0;const s=S.rs50;S.rs50=0;window.__apr50=0;resume50(s)}}
  if(ov)window._free50=0;
  chip()}catch(e){}};
setInterval(window.evalPause50,250);
})();
/* keep scroll position when an open panel is re-rendered by a game tick */
(function(){
const saved={};
const keyOf=sb=>{const m=sb.closest('.mdl,.dlg,.layer,.flr')||document.body;const t=m.querySelector('.bn,.ttl,h2,h3');return (m.id||m.className)+'|'+(t?t.textContent.slice(0,40):'')};
document.addEventListener('scroll',e=>{const t=e.target;if(t&&t.classList&&(t.classList.contains('sbody')||t.classList.contains('ibody'))&&t.scrollTop>0){saved[keyOf(t)]=t.scrollTop;saved.last=t.scrollTop}else if(t&&t.classList&&(t.classList.contains('sbody')||t.classList.contains('ibody'))){saved[keyOf(t)]=0}},true);
let busy=0;
new MutationObserver(()=>{if(busy)return;busy=1;requestAnimationFrame(()=>{busy=0;try{document.querySelectorAll('.sbody,.ibody').forEach(sb=>{const v=saved[keyOf(sb)];if(v>0&&sb.scrollTop===0&&!sb.__rs50){sb.__rs50=1;sb.scrollTop=v}})}catch(e){}})}).observe(document.body,{childList:true,subtree:true});
})();
/* windows: top-level windows replace each other; Escape closes the top one only */
(function(){
['openNews','openMail','openQuests','openMenu','openSet22','openTreasury'].forEach(n=>{
 const f=window[n]||(typeof eval(n)==='function'?eval(n):null);if(!f)return;
 const w=function(){try{if(F1&&F1.style.display!=='none'&&F1.innerHTML)closeMain();closeModal()}catch(e){}return f.apply(this,arguments)};
 try{window[n]=w;eval(n+'=w')}catch(e){}
});
document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;try{if(F2&&F2.innerHTML){closeModal()}else if(F1&&F1.style.display!=='none'&&F1.innerHTML){closeMain()}else return;e.preventDefault()}catch(x){}});
})();
/* a paused game must not tick: some code sets S.speed=0 without stopping the timer */
setInterval(()=>{try{if(S&&S.speed===0&&window._tm){clearInterval(window._tm);window._tm=null}}catch(e){}},200);
/* new game: Builder counts only buildings the player adds; the announced first mission is accepted for the player */
(function(){const _b=beginGame;beginGame=function(){const r=_b.apply(this,arguments);try{
  S.bstart=Object.values(S.bcnt).reduce((a,c)=>a+c,0);S.a0={al:Object.keys(S.fl).filter(i=>S.fl[i].alliance).length,em:Object.keys(S.fl).filter(i=>S.fl[i].embassy).length};
  try{const G=S.g29||(S.g29={});RANK29.goals().forEach(g=>{if(g.ok)G[g.k]='start'})}catch(e){}
  const dlg=document.querySelector('.dlg');const txt=dlg?dlg.textContent:'';
  const off=MCAT().filter(d=>d.when()).sort((a,b)=>a.tier-b.tier);
  const d=off.find(x=>txt.indexOf(x.t)>=0)||off[0];
  if(d&&!(S.mAct||[]).some(x=>x.id===d.id)){S.mAct=S.mAct||[];const m={id:d.id,t:d.t,ic:d.ic,tier:d.tier,k:d.k,a:d.a,n:d.n,rw:mrw(d.tier)};m.base=mbase(m);S.mAct.push(m)}
 }catch(e){window.ERRFM=''+e}return r}})();
/* mails that need the player's attention also show a toast, so a timed decision or border warning never passes silently */
(function(){const _i=inbox10;inbox10=function(m){const r=_i.apply(this,arguments);try{if(m&&(m.ev||/^(Deadline passed|Tension eased|FINAL warning|Warning:|Decision expired)/.test(m.title||'')))toast('New mail: '+m.title)}catch(e){}return r}})();
/* Send Troops: a visible outcome (toast + mail + war-room line) and a marching status while underway */
(function(){const _f=finish;finish=function(it){let r0;const tr=it&&it.t==='act'&&it.k==='troops';try{if(tr)r0=S.rel[it.iso]}catch(e){}const r=_f.apply(this,arguments);
 try{if(tr){const c=CD[it.iso],d=Math.round((S.rel[it.iso]||0)-(r0||0)),now=Math.round(S.rel[it.iso]||0);const txt='Your troops reached '+c.name+', held a show of strength and are back home. Relations '+(d>=0?'+':'')+d+' (now '+now+'). Your reputation did not change.';
  S.lastTr50={d:S.day,iso:it.iso,txt};toast('Troops back from '+c.name+': relations '+(d>=0?'+':'')+d);
  inbox10({cat:'military',title:'Show of strength in '+c.name,from:'General staff',iso:it.iso,body:'<p class="pt" style="font-size:12px">'+txt+'</p>'})}}catch(e){}return r}})();
(function(){const _w=openWar47;openWar47=function(){const r=_w.apply(this,arguments);try{const it=document.querySelector('#f2 .itext');if(!it)return r;let h='';
 (S.q||[]).filter(x=>x.t==='act'&&x.k==='troops').forEach(x=>{h+='<div style="border:1px solid #9a7a2a;border-radius:8px;padding:6px;margin:6px 0;font-size:12px"><b>Troops marching to '+CD[x.iso].name+'</b> (show of strength): arrives in '+Math.max(1,Math.ceil(x.left))+' days</div>'});
 if(S.lastTr50)h+='<div style="font-size:12px;margin:6px 0"><b>Last event, day '+S.lastTr50.d+':</b> '+S.lastTr50.txt+'</div>';
 if(h)it.insertAdjacentHTML('beforeend',h)}catch(e){}return r}})();
/* research: the tree header refreshes the moment a research starts, and says when a power shortage slows the labs */
(function(){const _d=doRes;doRes=function(){const r=_d.apply(this,arguments);try{if(window.NEXT23)NEXT23.paint()}catch(e){}try{if(document.querySelector('.branch')&&typeof renderBranch==='function')setTimeout(renderBranch,0)}catch(e){}return r};
 window.r43hdr=function(){try{const R=rate42(),h=document.querySelector('.bhd');if(!h)return;const em=h.querySelector('em'),LONG=' \u00B7 Labs at half speed: power shortage',slow=R.r>0&&R.pw<1;
  if(em){let t=em.textContent.split(LONG).join('');if(slow)t+=LONG;if(em.textContent!==t)em.textContent=t}
  let m=h.querySelector('.hsm');
  if(!slow){if(m)m.remove();return}
  if(!m){m=document.createElement('b');m.className='hsm';m.textContent='\u26a1 half speed';m.title='Power shortage: labs at half speed';m.style.cssText='display:inline-block;white-space:nowrap;font-size:11px;font-weight:700;color:#ffb4a4;margin-left:8px;flex:none';const sp=h.querySelector('span');if(sp&&sp.nextSibling)h.insertBefore(m,sp.nextSibling);else h.appendChild(m)}
  m.style.display=(em&&em.getClientRects().length)?'none':'inline-block'}catch(e){}};
window.r43live=function(force){try{const h=document.querySelector('.bhd');if(!h||typeof RB==='undefined'||!document.querySelector('.bnode[data-n]'))return;const R=rate42(),a=(S.rpar&&S.rpar[RB])||null,key=[R.r,R.pw,RB,S.day,a?a.left:'',S.bcnt.lab].join('|');if(!force&&key===window.__r43k)return;window.__r43k=key;
  const slow=R.r>0&&R.pw<1;
  document.querySelectorAll('.bnode[data-n]').forEach(function(el){const m=/(\d+)-(\d+)/.exec(el.getAttribute('data-n')||'');if(!m)return;const r=+m[1],c=+m[2];if(nlv(RB,r,c)>=5)return;const cos=el.querySelector('.bcos');if(!cos)return;const run=a&&a.r===r&&a.c===c;
    const svg=cos.querySelector('svg');const txt=(run?realLeft50(a)+' d':effDays(RB,r,c))+'';
    let t=cos.querySelector('.r43t');if(!t){t=document.createElement('span');t.className='r43t';[].slice.call(cos.childNodes).forEach(function(n){if(n!==svg)cos.removeChild(n)});cos.appendChild(t)}
    if(t.textContent!==txt)t.textContent=txt;
    let b=cos.querySelector('.pwm');if(slow&&!b){b=document.createElement('i');b.className='pwm';b.title='Power shortage: half speed';b.style.cssText='font-style:normal;color:#a81818;margin-left:2px';b.textContent='\u26a1';cos.appendChild(b)}else if(!slow&&b)b.remove()});
  r43hdr()}catch(e){}};
window.r43dlg=function(){try{const d=window.__r43d,pt=document.querySelector('.mbody .pt');if(!d||!pt||!pt.querySelector('.r43dt'))return;const R=rate42();const ra=(S.rpar&&S.rpar[d.b])||null;const run=ra&&ra.r===d.r&&ra.c===d.c?ra:null;const real=R.r>0?(run?realLeft50(run):effDays(d.b,d.r,d.c)):0;
 if(run){const bs=[].slice.call(pt.querySelectorAll('b')).filter(function(x){return /^Researching now/.test(x.textContent)});const L=realLeft50(run),pg=run.total?Math.round((1-run.left/run.total)*100):0,rt='Researching now: '+L+' d left ('+pg+'%)';
  if(bs.length){bs.slice(1).forEach(function(x){const p=x.previousSibling;x.remove();if(p&&p.nodeName==='BR')p.remove()});const k=bs[0];if(k.textContent!==rt)k.textContent=rt;k.style.color='#0b5a2a'}
  else pt.insertAdjacentHTML('beforeend','<b style="color:#0b5a2a">'+rt+'</b>')}
 const tt=real?real+' days':'needs a Research Lab';const e1=pt.querySelector('.r43dt');if(e1.textContent!==tt)e1.textContent=tt;
 const sp=R.r?'x'+(Math.round(R.r*100)/100)+' (labs x'+R.lab.toFixed(2)+', scientists x'+R.sci.toFixed(1)+', power x'+R.pw+', funding x'+R.fund.toFixed(1)+(R.cb>0?', science focus x'+(1+R.cb).toFixed(2):'')+')':'0, build a lab';const e2=pt.querySelector('.r43ds');if(e2&&e2.textContent!==sp)e2.textContent=sp;
 const e3=pt.querySelector('.r43dp');const w=(R.r&&R.pw<1)?'<b style="color:#a81818">Power shortage: research runs at half speed until electricity covers demand.</b><br>':'';if(e3&&(!!e3.firstChild)!==!!w)e3.innerHTML=w;
 const x=real?real+' d.':'no lab';document.querySelectorAll('.mfoot .btn.green .sub').forEach(function(e){const l=e.lastChild;if(l&&l.nodeType===3){if(l.nodeValue!==x)l.nodeValue=x}else e.appendChild(document.createTextNode(x))})}catch(e){}};
const _b=renderBranch;renderBranch=function(){const r=_b.apply(this,arguments);try{window.__r43k=null;r43hdr();r43live(1)}catch(e){}return r};
try{setInterval(function(){r43live();r43dlg()},700)}catch(e){}
const _td43=tickDay;tickDay=function(){const r=_td43.apply(this,arguments);try{r43live();r43dlg()}catch(e){}return r};
})();
(function(){const _t=tickDay;tickDay=function(){const d0=S.rdone;const r=_t.apply(this,arguments);try{if(S.rdone!==d0){if(document.querySelector('.branch')&&typeof renderBranch==='function')renderBranch();else if(document.querySelector('.rcard')&&typeof openResearch==='function'&&!document.querySelector('.dlg'))openResearch()}else if(document.querySelector('.rcard')&&!document.querySelector('.branch,.mdl')&&typeof openResearch==='function'){const q=document.querySelector('.rstat'),sc=q&&q.scrollTop;openResearch()}}catch(e){}return r}})();
(function(){const _om=openMail;openMail=function(){const r=_om.apply(this,arguments);const go=function(){try{const m=(S.inbox10||[])[S.msel11];if(!m||!m.body)return;let iso=null;const t=m.title||'';for(const k in CD)if(t.indexOf(CD[k].name)>=0&&(!iso||CD[k].name.length>CD[iso].name.length))iso=k;if(!iso||iso===MY||!/Open their country/.test(m.body))return;const hit=[...document.querySelectorAll('p,div')].filter(e=>!e.children.length&&/Open their country/.test(e.textContent)).pop()||[...document.querySelectorAll('p')].filter(e=>/Open their country/.test(e.innerHTML)).pop();if(!hit||hit.querySelector('.oc50'))return;if(!document.querySelector('.oc50'))hit.insertAdjacentHTML('afterend','<div style="margin:10px 0 4px;display:flex"><div class="btn green oc50" style="display:flex;min-width:150px" onclick="closeModal();openSheet(\''+iso+'\',0)">Open country</div></div>')}catch(e){}};go();setTimeout(go,150);setTimeout(go,500);return r}})();
(function(){if(typeof mAccept!=='function')return;const _ma=mAccept;mAccept=function(id){const n0=(S.mAct||[]).length;const r=_ma.apply(this,arguments);try{const m=(S.mAct||[])[n0];if(m&&m.k==='build'&&m.base>0&&!/ more /.test(m.t))m.t=m.t.replace(/^Build (\d+) /,'Build $1 more ');if(m&&m.k==='build'&&m.base>0&&document.querySelector('.mdl,.dlg'))openQuests()}catch(e){}return r}})();
function autoSum50(){const a=[];try{autoKeysAll50().forEach(k=>{const m=metaK50(k);if(m)a.push(m)})}catch(e){}return a.length?'Autosaves: '+a.length+' (latest day '+Math.max.apply(null,a.map(m=>m.day||0))+')':'No autosave yet'}
setTimeout(()=>{try{svInit()}catch(e){}},900);setTimeout(()=>{try{svInit()}catch(e){}},2500);
(function(){try{if(typeof law16!=='function'||typeof LAWS==='undefined')return;
const st=document.createElement('style');st.textContent='.rfl .btn.red{background:#7a1414!important;color:#fff!important;text-shadow:none!important;border-color:#4a0a0a!important}';document.head.appendChild(st);
const fx=function(l){const a=[];if(l.k==='consc')a.push('army +0.2% a day');if(l.appr)a.push('approval '+(l.appr>0?'+':'')+l.appr);if(l.mil)a.push('military mood '+(l.mil>0?'+':'')+l.mil);if(l.wrk)a.push('workers '+(l.wrk>0?'+':'')+l.wrk);if(l.biz)a.push('business '+(l.biz>0?'+':'')+l.biz);if(l.rel)a.push('faith groups '+(l.rel>0?'+':'')+l.rel);if(l.coin)a.push('income '+(l.coin>0?'+':'')+(Math.round(l.coin*400)/10)+'%');if(l.pop)a.push('population grows');return a.join(', ')};
window.lawFx50=fx;
LAWS.forEach(l=>{if(l.k==='consc')l.d='Compulsory service. Army grows 0.2% a day, lower mood.'});
const _l=law16;law16=function(k){const g=g16(),was=!!g.laws[k];const r=_l.apply(this,arguments);try{const l=LAWS.find(x=>x.k===k);if(l&&!!g.laws[k]!==was)toast((g.laws[k]?'Law passed: '+l.n+'. ':'Law repealed: '+l.n+'. Effects removed. ')+(g.laws[k]?fx(l)+'.':''))}catch(e){}return r};
const _t=tickDay;tickDay=function(){const r=_t.apply(this,arguments);try{if(typeof S!=='undefined'&&S.conscr&&MY&&!S.over&&S.units)S.units.inf=Math.round(S.units.inf*1.002)}catch(e){}return r}}catch(e){}})();
(function(){try{
const _rs=renderSheet;renderSheet=function(){const r=_rs.apply(this,arguments);try{const iso=SH&&SH.iso;(S.q||[]).forEach(q=>{if(q.t!=='act'||q.iso!==iso||q.off||q.k==='embassy')return;const el=document.querySelector('.acard[onclick="actClick(\''+q.k+'\')"]');if(!el||el.querySelector('.ip50'))return;el.style.position='relative';el.insertAdjacentHTML('beforeend','<div class="ip50" style="position:absolute;left:0;right:0;bottom:0;padding:2px 4px;background:#14602a!important;color:#fff!important;text-shadow:none!important;font-size:11px;font-weight:700;text-align:center;border-radius:0 0 6px 6px;pointer-events:none">In progress, '+Math.max(1,Math.ceil(q.left))+' d left</div>')})}catch(e){}return r};
const _up=unPropose;unPropose=function(){pickCountry('Sanction which country?',iso=>{const X=ex();if(X.prop50){toast('A proposal is already waiting for a vote.');return}const U=UNIT();if(!nspend(U))return;X.prop50={iso,vote:S.day+7};inbox10({cat:'diplomacy',title:'UN proposal filed: sanctions on '+CD[iso].name,from:'UN Security Council',body:'<p class="pt" style="font-size:12px">Your proposal to sanction '+CD[iso].name+' is on the Council agenda. The vote is in 7 days (day '+X.prop50.vote+'). Votes follow world opinion of you.</p>'});toast('Proposal filed. The Council votes in 7 days.');updHUD();try{openNation()}catch(e){}})};
const _t=tickDay;tickDay=function(){const r=_t.apply(this,arguments);try{const X=ex(),p=X.prop50;if(p&&S.day>=p.vote&&!X.un){X.prop50=null;const c=CD[p.iso];X.un={iso:p.iso,t:'Impose UN sanctions on '+c.name};unVote(1);const w=W().r.some(x=>x.kind==='embargo'&&x.a==='USA'&&x.b===p.iso);inbox10({cat:'diplomacy',title:w?'UN resolution passed: '+c.name:'UN resolution failed: '+c.name,from:'UN Security Council',body:'<p class="pt" style="font-size:12px">'+(w?'The Council voted for sanctions on '+c.name+'. Their trade routes end for now.':'The vote on '+c.name+' did not reach a majority. Nothing changes.')+'</p>'})}}catch(e){}return r};
const _oc=openCouncil;openCouncil=function(){const r=_oc.apply(this,arguments);try{const p=ex().prop50;if(p){const el=[...document.querySelectorAll('.pt')].find(e=>/No vote now/.test(e.textContent));if(el)el.innerHTML='<b>Pending:</b> your proposal to sanction '+CD[p.iso].name+'. Vote on day '+p.vote+' ('+Math.max(0,p.vote-S.day)+' days left).'}}catch(e){}return r}
}catch(e){}})();
/* fix50: trade delivery days are capped to a sensible number; the dialog shows days, current stock and stock after delivery */
trDays=function(){const d=dist(TR.iso)||0;return Math.max(2,Math.min(30,Math.round(d/150)))};
(function(){const _r=renderTrade;renderTrade=function(){_r.apply(this,arguments);try{const m=document.querySelector('.mrows');if(!m||m.querySelector('.tr50'))return;const have=Math.floor(S.res[TR.res]||0),q=Math.max(1,Math.floor(TR.q||1)),dd=trDays();
 m.insertAdjacentHTML('afterbegin','<div class="row tr50"><span>Delivery:</span><span class="rv">'+dd+' days</span></div><div class="row tr50"><span>Your stock of '+(RNAME[TR.res]||TR.res)+':</span><span class="rv">'+fmt(have)+' &rarr; '+fmt(have+q)+' after delivery</span></div>')}catch(e){}}})();
/* fix50: unaffordable actions: grey buttons plus a red "Not enough" line that names what is missing */
function gate50(cost,sel){try{const miss=[];for(const r in cost){const have=r==='coins'?S.coins:S.res[r]||0;if(have<cost[r])miss.push('Not enough '+(r==='coins'?'coins':(RNAME[r]||r))+' (need '+fmt(Math.ceil(cost[r]))+', have '+fmt(Math.floor(have))+')')}
 if(!miss.length)return;const bs=[...document.querySelectorAll('#f2 .btn.two,#f1 .btn.two')].filter(b=>/^(runAct|doBuild|doTrade|doTrain)\(/.test(b.getAttribute('onclick')||''));if(!bs.length||document.querySelector('.un50'))return;
 bs.forEach(b=>{b.style.filter='grayscale(1)';b.style.opacity='.55';b.setAttribute('aria-disabled','true');b._miss50=miss.join('. ')});
 const p=bs[0].parentNode;p.insertAdjacentHTML('beforebegin','<div class="un50" style="color:#b01818;font-weight:700;font-size:12px;text-align:center;padding:4px 8px;background:#fbe9e7;border-radius:6px;margin:4px 8px">'+miss.join('. ')+'</div>')}catch(e){}}
if(!window._grey50){window._grey50=1;document.addEventListener('click',function(e){try{const t=e.target&&e.target.closest?e.target.closest('.btn.two[aria-disabled="true"]'):null;if(t&&t._miss50){e.preventDefault();e.stopPropagation();toast(t._miss50)}}catch(_){}},true)}
window.gateRun50=function(){try{if(document.querySelector('.un50'))return;const b=[...document.querySelectorAll('#f2 .btn.two,#f1 .btn.two')].map(x=>x.getAttribute('onclick')||'').find(x=>/^(runAct|doBuild|doTrade|doTrain)\(/.test(x));if(!b)return;
 if(b[2]==='B'){gate50(bmCost())}else if(/^doBuild/.test(b))gate50(bmCost());else if(/^doTrade/.test(b))gate50({coins:trPrice()});else if(/^doTrain/.test(b))gate50(tuCost());else{const m=/runAct\('([^']+)',(\d)/.exec(b);if(m){const a=ACTS.find(x=>x.k===m[1]),c=CD[SH.iso];gate50(m[2]==='1'?{}:actCost(a,c))}}
 try{const rb=[...document.querySelectorAll('#f2 .btn.two,#f1 .btn.two')].find(x=>/^(doBuild|doTrain)\(1\)/.test(x.getAttribute('onclick')||''));
  if(rb&&!rb.getAttribute('aria-disabled')){const rk=/^doBuild/.test(rb.getAttribute('onclick'))?'build':'train';
   const msg=rushBlock50()||(((S.res.gold||0)<rushCost50(rk))?'Not enough gold: need '+rushCost50(rk)+', have '+Math.floor(S.res.gold||0):null);
   if(msg){rb.style.filter='grayscale(1)';rb.style.opacity='.55';rb.setAttribute('aria-disabled','true');rb._miss50=msg}}}catch(e){}}catch(e){}};setInterval(function(){gateRun50()},300);(function(){let t=0;const mo=new MutationObserver(function(){clearTimeout(t);t=setTimeout(function(){gateRun50()},30)});['f1','f2'].forEach(function(id){const el=document.getElementById(id);if(el)mo.observe(el,{childList:true,subtree:true})})})();
/* fix50: build missions count every plant finished after acceptance, even if the building counter was rebased or reset */
(function(){const _p=mprog;mprog=function(m){let v=_p.apply(this,arguments);try{if(m&&m.k==='build'&&m.got>v)v=m.got}catch(e){}return v};
 const _f=finish;finish=function(it){const r=_f.apply(this,arguments);try{if(it&&it.t==='build')(S.mAct||[]).forEach(m=>{if(m&&m.k==='build'&&m.a===it.id)m.got=(m.got||0)+(it.qty||0)})}catch(e){}return r};
 const _b=doBuild;doBuild=function(inst){const id=BM&&BM.id,q=BM&&BM.q,n0=S.bcnt[id]||0;const r=_b.apply(this,arguments);try{if(inst&&(S.bcnt[id]||0)>n0)(S.mAct||[]).forEach(m=>{if(m&&m.k==='build'&&m.a===id)m.got=(m.got||0)+q})}catch(e){}return r}})();
/* fix50: the first two tutorial builds (power plants, farms) must be affordable from the starting stock in every country */
(function(){const _b=beginGame;beginGame=function(){const r=_b.apply(this,arguments);try{if(S&&!S._st50&&(S.day||0)<=1){S._st50=1;const need={};['thermal','farm'].forEach(id=>{const n=hn(id),c=BYID[id].cost;for(const x in c)need[x]=(need[x]||0)+c[x]*n});for(const x in need)if(x!=='coins'&&(S.res[x]||0)<need[x])S.res[x]=need[x]}}catch(e){}return r}})();
/* fix50: resuming after a panel closes must not tick an extra day (setSpeed ticks once) */
window.resume50=function(n){S.speed=n;clearInterval(window._tm);if(n)window._tm=setInterval(tickDay,n===1?dayMs():fastMs());updHUD()};
/* fix50: relation checks use the rounded number the header shows, and the reason says how to raise relations */
(function(){ACTS.forEach(a=>{const o=a.need;if(typeof o!=='function'||a._n50)return;a._n50=1;a.need=function(c){const v=S.rel[c.iso];let r;S.rel[c.iso]=Math.round(v);try{r=o.apply(this,arguments)}finally{S.rel[c.iso]=v}
  const m=r&&/^Relations must be at least (\d+)/.exec(r);if(m)return 'Relations must be at least '+m[1]+' (now '+Math.round(v)+'). '+((typeof SH!=='undefined'&&SH.pg===2)?'Send Gift or Improve Relations here, or do a Send Troops visit.':'Open the Gifts tab on this sheet for Send Gift or Improve Relations, or do a Send Troops visit.');return r}})})();
/* fix50: tapping the red border-crisis chip explains the warning */
document.addEventListener('click',function(e){const t=e.target&&e.target.closest&&e.target.closest('#ten27');if(!t||!t._x||t._x.k!=='ten')return;e.stopImmediatePropagation();e.preventDefault();try{const y=t._x,c=CD[y.iso];infoModal('Border crisis: '+c.name,'<p class="pt">'+c.name+' has moved troops near your border and is warning you. Relations are '+Math.round(S.rel[y.iso])+'. Raise them to 45 or more within '+y.l+' days (gifts, Improve Relations, a pact or an embassy) and the crisis ends.</p><p class="pt">If the days run out with relations still low, relations fall by 10 and a later crisis can lead to war.</p><div class="btn green" style="margin:6px auto;width:60%;text-align:center" onclick="closeModal();openLeader26(\''+y.iso+'\')">Talk to their leader</div>','doc')}catch(x){}},true);
/* fix50: Declare war is reachable from the first page of every country sheet, next to the Trade button */
setInterval(function(){try{if(typeof SH==='undefined'||!SH||!SH.iso||SH.iso===MY||S.cap[SH.iso])return;const t=[...document.querySelectorAll('.btn.gold')].find(x=>/tradeWith50/.test(x.getAttribute('onclick')||''));if(!t||t.parentNode.querySelector('.war50'))return;const p=t.parentNode;p.style.display='flex';p.style.gap='6px';t.style.flex='1';
 p.insertAdjacentHTML('beforeend','<div class="btn war50" style="flex:1;text-align:center;background:linear-gradient(#b02a2a,#7a1414);color:#fff" onclick="actClick(\'attack\')">Declare war on '+CD[SH.iso].name+'</div>')}catch(e){}},400);
/* fix50: deployment point only offers the player's own capital and captured capitals; no US list, no stray hammer button */
(function(){try{
function depList50(){const l=[];try{l.push(CD[MY].cap)}catch(e){}try{Object.keys(S.cap||{}).forEach(i=>{if(S.cap[i]&&CD[i]&&CD[i].cap&&l.indexOf(CD[i].cap)<0)l.push(CD[i].cap)})}catch(e){}return l}
chDep=function(){const o=depList50();if(o.length<2){toast('Your capital is the only gathering point. Capture a state to add more.');return}S.dep=o[(o.indexOf(S.dep)+1)%o.length];toast('Troops now gather in '+S.dep);renderArmy()};
const _ra=renderArmy;renderArmy=function(){try{const o=depList50();if(o.length&&o.indexOf(S.dep)<0)S.dep=o[0]}catch(e){}const r=_ra.apply(this,arguments);return r};
}catch(e){window.ERRDEP50=''+e}})();
/* fix50: war unit screen: Cancel returns to the country sheet, says nothing was declared, and clears the reputation OK flag */
(function(){try{const _ra=renderAttack;renderAttack=function(){const r=_ra.apply(this,arguments);try{const iso=AT.iso;document.querySelectorAll('.afoot .btn').forEach(b=>{if(b.textContent.trim()==='Cancel'){b.setAttribute('onclick',"S.cbok47=0;S._atpass47=0;closeMain();openSheet('"+iso+"',0);toast('War not declared. No reputation or relations penalty applied.')")}})}catch(e){}return r}}catch(e){window.ERRATK50=''+e}})();
/* fix50: country-select map fits every playable country (Japan, New Zealand) on wide screens */
(function(){try{const _ep=enterPick;enterPick=function(){const r=_ep.apply(this,arguments);try{measure();if(MW>=800){const ys=mproj(0,-42)[1]-mproj(0,64)[1];const k=Math.max(.1,Math.min(.2,(MW-50)/6060,(MH-80)/ys));V.k=k;V.x=MW/2-mproj(26,20)[0]*k;V.y=(MH-70)/2-((mproj(0,-42)[1]+mproj(0,64)[1])/2)*k;clampV();drawMap()}}catch(e){}return r}}catch(e){window.ERRPK50=''+e}})();
/* fix50: the flag badge shows the whole flag (stars, canton) instead of cropping its sides */
setInterval(function(){try{const s=document.querySelector('#flagw svg');if(s&&s.getAttribute('preserveAspectRatio')!=='xMidYMid meet'){s.setAttribute('preserveAspectRatio','xMidYMid meet');s.style.transform='scale(.92)'}}catch(e){}},500);
/* fix50: on the country-select map a tap on a flag marker picks that country (tiny islands like Japan have almost no area to hit) */
(function(){try{let d0=null;const m=document.getElementById('map');if(!m)return;
m.addEventListener('pointerdown',function(e){d0=[e.clientX,e.clientY]},true);
m.addEventListener('pointerup',function(e){try{if(!S||!S.pick||!d0||Math.hypot(e.clientX-d0[0],e.clientY-d0[1])>6)return;const g=document.elementsFromPoint(e.clientX,e.clientY).map(x=>x.closest&&x.closest('g[data-i]')).find(x=>x);if(!g)return;const i=g.getAttribute('data-i');if(CD[i]&&S.sel!==i){e.stopPropagation();selectStart(i)}}catch(x){}},true)}catch(e){window.ERRFT50=''+e}})();
/* fix50: war screen shows the real full cost and why Attack is blocked, arrows add a step, honest labels */
(function(){try{
/* One currency, because one is what this screen charges. The iron, food and oil this used to return were the
   figures the four-currency line printed and the supplies the old refusal demanded; both are gone. */
function need50w(){const p=atPower(),cs=atCost();return{p:p,coins:cs.coins}}
const _au=atUpd;atUpd=function(){_au.apply(this,arguments);try{const n=need50w(),have={coins:S.coins},short=[];
 /* the short list is what dims the Attack button, so it must be built from the one currency that is charged:
    gold. It used to be built by walking coins, iron, food and oil, and with those charges gone that walk would
    have marked an attack unaffordable for supplies the screen no longer takes. */
 if(n.p&&n.coins>have.coins)short.push('gold');
 const c1=$('#atc1'),c2=$('#atc2');
 if(c1)c1.innerHTML='<span style="'+(short.length?'color:#b01818;font-weight:700':'')+'">'+ic('coin',18)+fc(n.coins)+(short.length?' (have '+fc(have.coins)+')':'')+'</span>';
 if(c2)c2.innerHTML='';
 const sp=(c1&&c1.parentNode)?c1.parentNode:null;if(sp){sp.style.fontSize='12px'}
 const od=$('#atodds');if(od)od.textContent=n.p?'Sent force '+fmt(n.p*(1+rbonus('war')+S.callBonus))+' vs their whole army '+fmt(CD[AT.iso].army*1.25):'Pick units to send';
 const go=$('#atgo');if(go){const off=!n.p||short.length;go.style.opacity=off?'.5':'';go.title=!n.p?'Pick at least one unit':short.length?'Short of '+short.join(', '):''}
 }catch(e){}};
const _ra2=renderAttack;renderAttack=function(){const r=_ra2.apply(this,arguments);try{document.querySelectorAll('.upbtn').forEach(b=>{const m=/atSet\('(\w+)',/.exec(b.getAttribute('onclick')||'');if(m){const id=m[1];b.setAttribute('onclick',"atSet('"+id+"',Math.min(S.units['"+id+"'],(AT.u['"+id+"']||0)+Math.max(1,Math.ceil(S.units['"+id+"']*.1))))")}});atUpd()}catch(e){}return r};
}catch(e){window.ERRWAR50=''+e}})();

(function(){try{const st=document.createElement('style');st.textContent='body:has(.atk) #toast{top:8px!important;bottom:auto!important;max-width:70%!important;white-space:normal!important}';document.head.appendChild(st)}catch(e){}})();
(function(){try{const st=document.createElement('style');st.textContent='.sbody>.ugrid{margin-top:10px}';document.head.appendChild(st)}catch(e){}})();
/* fix50 (tester 8): at war the sheet offers peace, ceasefire has a price and can be refused, hint names real tiles, sheet pages reachable, camera stays on the target */
(function(){try{
setInterval(function(){try{if(typeof SH==='undefined'||!SH||!SH.iso||SH.iso===MY||S.pick)return;const t=[...document.querySelectorAll('.btn.gold')].find(x=>/tradeWith50/.test(x.getAttribute('onclick')||''));if(!t)return;const p=t.parentNode;
 if(!p.parentNode.querySelector('.pg50')){const nm=[['Diplomacy',0],['Hostile',1],['Gifts',2]];p.insertAdjacentHTML('afterend','<div class="pg50" style="display:flex;gap:6px;justify-content:center;margin:4px 0">'+nm.map(function(x){return '<span class="btn '+(SH.pg===x[1]?'gold':'green')+'" style="font-size:11px;height:22px;line-height:20px;min-height:0;padding:0 10px" onclick="sheetPage('+x[1]+')">'+x[0]+'</span>'}).join('')+'</div>')}
 const atw=typeof war47of==='function'&&war47of(SH.iso);const w=p.querySelector('.war50');
 if(atw&&!t._tw50){t._tw50=1;t.textContent='Trade is stopped while at war';t.style.opacity='.5';t.style.filter='grayscale(.8)';t.setAttribute('onclick',"toast('Trade is stopped while at war')")}
 if(atw&&w&&!w._pc50){w._pc50=1;w.textContent='Offer peace to '+CD[SH.iso].name;w.setAttribute('onclick',"openPeace47('"+SH.iso+"')");w.style.background='linear-gradient(#2a7a3a,#175024)'}
 if(atw&&!p.parentNode.querySelector('.atw50'))p.insertAdjacentHTML('beforebegin','<div class="atw50" style="text-align:center;margin:2px 0"><span style="background:#8a0c0c;color:#fff;border-radius:10px;padding:1px 10px;font:700 11px system-ui">At war</span></div>')}catch(e){}},400);
const _pc=peace47;peace47=function(i,k){try{if(k==='cease'){const r=war47of(i),w=w47();if(r){const strong=r.role==='att'?r.front<10:r.occ>=40;const losing=r.role==='att'?r.front<30:r.occ>=20;
 if(strong&&S.day-r.d0<20){const why=CD[i].name+' refused. They are winning and not tired of war yet. Try after '+(function(n){const d=new Date(Date.UTC(2025,10,24+n));return (function(z){return z(d.getUTCMonth()+1)+'-'+z(d.getUTCDate())+'-'+d.getUTCFullYear()})(function(n){return(n<10?'0':'')+n})})(r.d0+20)+' or when the front moves.';try{const pp=document.querySelector('.mdl .pt');if(pp){pp.innerHTML='<b style="color:#a81818">'+why+'</b>'}}catch(e){}toast(why);return}
 if(losing){const fee=Math.round(S.coins*.08);S.coins-=fee;w.rep=Math.max(0,w.rep-5);setTimeout(function(){toast('Ceasefire signed. You paid '+fmt(fee)+' coins and lost 5 reputation.')},300)}}}}catch(e){}const rr=_pc.apply(this,arguments);try{if(k==='cease'&&!war47of(i))setTimeout(function(){toast('Ceasefire signed. The war with '+CD[i].name+' is over.')},400)}catch(e){}try{setTimeout(function(){if(typeof SH!=='undefined'&&SH&&SH.iso===i&&document.querySelector('.sheet'))renderSheet()},80)}catch(e){}return rr};
const _ra2=resolveAttack;resolveAttack=function(it){const enemyBefore=it&&CD[it.iso]?CD[it.iso].army:0;const r=_ra2.apply(this,arguments);try{if(it&&it.iso&&CD[it.iso]&&!S.pick){centerOn(it.iso,Math.max(V.k,.6));const L=(S.war&&S.war.last)||{},rw=war47of(it.iso),nm=CD[it.iso].name;const sent=Object.keys(it.u||{}).filter(function(k){return it.u[k]}).map(function(k){return fmt(it.u[k])+' '+k}).join(', ');
 let lossUnits=0,lossPower=0;UNITS.forEach(function(u){const n=(L.lost&&L.lost[u.id])||0;lossUnits+=n;lossPower+=n*u.pw});const enemyLoss=Math.max(0,enemyBefore-CD[it.iso].army);
 inbox10({cat:'military',title:(L.win?'Battle won at ':'Battle lost at ')+nm,from:'General staff',iso:it.iso,body:'<p class="pt" style="font-size:12px">'+(L.win?'Your troops won.':'Your attack was repelled.')+' Sent: '+sent+'. Front '+(rw?rw.front:0)+'%. Surviving troops return to your army.</p>'+(window._atf50?'<p class="pt" style="font-size:12px">Your force: '+window._atf50+' vs their defence: '+window._atd50+'</p>':'')+'<p class="pt" style="font-size:12px">Your losses: strength '+fmt(Math.round(lossPower*(window._atq50||1)))+' ('+fmt(lossUnits)+' units). Enemy losses: strength '+fmt(enemyLoss)+'.</p>'});
 toast((L.win?'Battle won at ':'Battle lost at ')+nm+'. See the report in your inbox.')}}catch(e){}return r};
setInterval(function(){try{if(!S||S.pick||!S.w47)return;S.w47.wars.forEach(function(r){if(S.day-(r.last||r.d0)>=10&&r._rem50!==r.last){r._rem50=r.last;toast('No battle with '+CD[r.e].name+' for 10 days. Send troops or offer peace.')}})}catch(e){}},3000);
const _ag=atGo;atGo=function(){const iso=AT&&AT.iso;const r=_ag.apply(this,arguments);try{if(iso&&CD[iso]&&!S.pick)setTimeout(function(){centerOn(iso,Math.max(V.k,.6))},50)}catch(e){}return r};
}catch(e){window.ERRTS50=''+e}})();
(function(){try{const st=document.createElement('style');st.textContent='.bcard .lk{right:28px;top:3px;white-space:nowrap;font-size:10px}';document.head.appendChild(st)}catch(e){}})();
/* fix50 (tester 8 s27 / tester 7 / Japan s14): trade tab, embassy tile, aid result, attack button */
(function(){try{
 const st=document.createElement('style');st.textContent='.bgrid{padding-top:6px}.bcard.lk22 .bchip{height:auto!important;min-height:20px;padding:1px 2px}.btabs{overflow-y:auto;overflow-x:hidden;max-height:100%}.btab{min-height:40px}body .sh50{margin-top:0!important}#rlegend{flex-wrap:wrap;max-width:calc(100vw - 110px);justify-content:flex-end}';document.head.appendChild(st);
 const _rs=renderSheet;renderSheet=function(){const r=_rs.apply(this,arguments);try{document.querySelectorAll('.acard').forEach(function(el){const l=el.querySelector('div[onclick*="actClick(\'embassy\')"]');if(l&&el.getAttribute('onclick')&&el.getAttribute('onclick').indexOf("'embassy'")<0){el.setAttribute('onclick',"actClick('embassy')");el.style.cursor='pointer'}})}catch(e){}return r};
 const _au2=atUpd;atUpd=function(){const r=_au2.apply(this,arguments);try{const go=$('#atgo'),sub=go&&go.querySelector('.sub');if(go&&sub&&AT&&AT.iso){const off=go.style.opacity==='0.5'||go.style.opacity==='.5';const t=go.title||'';if(off&&/^Short of/.test(t))sub.innerHTML=t.replace('Short of ','Need ');else if(off)sub.innerHTML='Pick units';else sub.innerHTML=ic('clock',14)+atkDays(AT.iso)+' d.';go.style.filter=off?'grayscale(.6)':'none'}}catch(e){}return r};
 const A=ACTS.find(a=>a.k==='aid');if(A&&!A._f50){A._f50=1;const e0=A.eff;A.eff=function(c){const b=S.coins;const r=e0.apply(this,arguments);try{const g=Math.round(S.coins-b);if(g>0)inbox10({cat:'diplomacy',title:'Aid received from '+c.name,from:'Foreign office',iso:c.iso,body:'<p class="pt" style="font-size:12px">'+c.name+' sent you '+fmt(g)+' coins. Relations with them fell a little.</p>'})}catch(x){}return r}}
}catch(e){window.ERRAID50=''+e}})();
/* pk82 self test: no double-tap-zoom window on the controls, and pinch-zoom left alone */
if(location.hash==='#touch82')setTimeout(function(){const out={err:[]};try{
 P3.testGame('EGY');try{closeModal()}catch(e){};S.hoff=1;S.speed=0;try{P3TUT.never()}catch(e){};try{closeModal()}catch(e){}
 var st=document.getElementById('start');if(st)st.style.display='none';
 setTimeout(function(){try{
  var bad=[],n=0;
  ['#nav .rb22','#bl .qb','#br .qb','.btn','input','select','[onclick]'].forEach(function(sel){
   [].slice.call(document.querySelectorAll(sel)).slice(0,6).forEach(function(e){
    if(!e.getClientRects().length)return;n++;
    var cs=getComputedStyle(e);var ta=cs.touchAction||cs.webkitTouchAction||'';
    if(ta!=='manipulation')bad.push(sel+' -> '+ta);
   });
  });
  if(n<6)out.err.push('only '+n+' controls were on screen to check');
  bad.slice(0,8).forEach(function(x){out.err.push('a control can still hold a tap for a double-tap: '+x)});
  console.log('TOUCH82 '+JSON.stringify(out));
 }catch(e){console.log('TOUCH82 '+JSON.stringify({err:[String(e&&e.message)]}))}},1200);
}catch(e){console.log('TOUCH82 '+JSON.stringify({err:[String(e&&e.message)]}))}},1200);

/* pk78 self test: the player's real start path, then every nav button's title must match the action it carries, each wears its own icon, and each visible one is really on screen (sampled twice, so a later repaint cannot slip past) */
if(location.hash==='#nav78')setTimeout(function(){
 const LBY={'openQuests()':'Leader and missions','openNation()':'Leader and politics','openGov()':'Government','openBuild()':'Construction','openArmy()':'Military','openEmbassy()':'Diplomacy','openResearch()':'Research'};
 const errs=[];
 function sample(tag){try{
  const bs=[].slice.call(document.querySelectorAll('#nav .rb22'));
  if(bs.length!==6)errs.push(tag+': the nav has '+bs.length+' buttons');
  const seen={},icons={};
  bs.forEach(function(b,i){const k=(b.getAttribute('onclick')||'').trim();const want=LBY[k];
   if(!want){errs.push(tag+': button '+i+' carries an unknown action '+k);return}
   if(b.title!==want)errs.push(tag+': button '+i+' ('+k+') is titled "'+b.title+'" not "'+want+'"');
   if(seen[want])errs.push(tag+': two nav buttons are titled '+want);seen[want]=1;
   const sv=b.querySelector('svg');const g=sv?sv.innerHTML.trim():'';
   if(!g)errs.push(tag+': button '+i+' has no icon');
   if(icons[g]!==undefined)errs.push(tag+': buttons '+i+' and '+icons[g]+' share one icon');
   icons[g]=i;
   try{if(typeof ICONS!=='undefined'&&ICONS.coin&&g===String(ICONS.coin).trim())errs.push(tag+': button '+i+' wears the coin icon')}catch(e){}
   if(k==='openArmy()')return;
   const q=b.getBoundingClientRect();
   if(!q.width||!q.height){errs.push(tag+': button '+i+' ('+k+') is not on screen');return}
   const hit=document.elementFromPoint(q.left+q.width/2,q.top+q.height/2);
   if(!hit||!(hit===b||b.contains(hit)))errs.push(tag+': button '+i+' ('+k+') is covered by '+(hit?hit.tagName+'.'+(hit.className||''):'nothing'));
  });
  if(!seen['Research'])errs.push(tag+': no nav button is titled Research');
  const sd=document.getElementById('start');
  if(sd&&getComputedStyle(sd).display!=='none')errs.push(tag+': the start screen is still covering the nav');
 }catch(e){errs.push(tag+': '+String(e&&e.message))}}
 try{document.getElementById('stbtn').click()}catch(e){errs.push('the start button threw '+String(e&&e.message))}
 setTimeout(function(){
  try{const nm=document.getElementById('nm');if(nm)nm.value='Gate';
   const ng=document.getElementById('nmgo');if(ng)ng.click();else errs.push('no Continue button in the name step');
   P3.testGame('EGY');try{closeModal()}catch(e){};S.hoff=1;S.speed=0;if(typeof setNav==='function')setNav(null);
   try{P3TUT.never()}catch(e){};try{closeModal()}catch(e){}
  }catch(e){errs.push('boot: '+String(e&&e.message))}
  setTimeout(function(){sample('right after the game starts');setTimeout(function(){sample('after 1.6s of play');console.log('NAV78 '+JSON.stringify({err:errs}))},1600)},1400);
 },350);
},1200);

/* pk77 self test: whole speech row is the hit target, first tap on New Game lands, fullscreen asks once on the map */
if(location.hash==='#speech77')setTimeout(function(){const out={err:[]};try{
 const de=document.documentElement;let fsN=0;const rq0=de.requestFullscreen;de.requestFullscreen=function(){fsN++;return Promise.reject(new Error('no'))};
 const sb=document.getElementById('stbtn');
 if(!sb)out.err.push('no start button');
 else{if(sb.classList.contains('wait'))out.err.push('the start button is dead at load');
  sb.click();if(!document.getElementById('start').classList.contains('s2'))out.err.push('the first tap on the start button did not open the name step');
  if(fsN!==0)out.err.push('the menu tap still asks for fullscreen ('+fsN+')')}
 const pb=document.getElementById('pbNew');
 if(pb){pb.click();if(fsN!==0)out.err.push('the prem60 New Game button still asks for fullscreen ('+fsN+')')}else out.err.push('prem60 New Game button not found');
 const m=document.getElementById('map');
 try{m.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,clientX:100,clientY:100,pointerId:7}))}catch(e){out.err.push('map tap threw '+e.message)}
 if(fsN!==1)out.err.push('the first map tap asked for fullscreen '+fsN+' times');
 try{m.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,clientX:120,clientY:120,pointerId:8}))}catch(e){}
 if(fsN!==1)out.err.push('the map kept asking for fullscreen ('+fsN+')');
 try{de.requestFullscreen=rq0}catch(e){}
 P3.testGame('EGY');closeModal();S.hoff=1;S.speed=0;S.coins=Math.max(S.coins,S.mu*10);
 openGov();
 const rows=[].slice.call(document.querySelectorAll('.row'));
 const r=rows.filter(function(x){return /^Give a speech/.test(x.textContent.replace(/\s+/g,' ').trim())})[0];
 if(!r)out.err.push('no speech row in the Government panel');
 else{const oc=r.getAttribute('onclick')||'';
  if(oc.indexOf('giveSpeech')<0)out.err.push('the row itself is not the hit target');
  const a0=S.appr;r.click();if(Math.round(S.appr)<=Math.round(a0))out.err.push('clicking the row did not give the speech');
  const a1=S.appr;r.click();if(S.appr-a1>1)out.err.push('one tap on the row fired the speech twice')}
 console.log('SPEECH77 '+JSON.stringify(out));
}catch(e){console.log('SPEECH77 '+JSON.stringify({err:[String(e&&e.message)]}))}},1500);

/* fix74: budget rows. The old residual row residual is split into buildings and the remainder, and the one-time peace payment gets its own row. */
window.bud74=function(oth){
 const rows=[];let B=0;try{const m=1+rbonus('eco')+.04*(S.min?S.min.eco:0),e=prodF();BLD.filter(b=>b.out&&b.out.coins).forEach(b=>{B+=(S.bcnt[b.id]||0)*b.out.coins*m*e});B=Math.round(B)}catch(x){B=0}
 const M=oth-B;
 const dv=n=>{const s=fmt(n),q=/^(-?[\d.]+)([kMB]?)$/.exec(s);return q?Math.round(parseFloat(q[1])*({'':1,k:1e3,M:1e6,B:1e9})[q[2]]):NaN};
 const ok=B!==0&&dv(B)+dv(M)===dv(oth);
 if(ok){rows.push(['Buildings and mines',B]);rows.push(['Laws, cabinet and sanctions',M])}else rows.push(['Other items (balancing figure)',oth]);
 return rows};
window.peacePay74=function(){try{const L=S.lastWarEnd;if(L&&L.coins>0&&S.day-L.d<=30&&CD[L.iso])return{t:'One time, not per day: peace payment from '+CD[L.iso].name+', day '+L.d,v:L.coins}}catch(x){}return null};
window.peaceRow74=function(p,cls){const d=document.createElement('div');d.className=cls;d.dataset.b50='1';d.style.cssText='opacity:.9;border-top:1px dashed #b8912f;margin-top:4px;padding-top:4px;font-style:italic';d.innerHTML='<span style="padding-left:12px;font-size:12px">'+p.t+'</span><span class="rv" style="font-size:12px;color:#2e7d32">+'+Math.round(p.v).toLocaleString('en-US')+'</span>';return d};
/* fix50 (tester 6 s14): Budget rows refresh on every slider change and list every cost that goes into the net */
(function(){try{
 function bud50(){try{if(S.ntab&&S.ntab!=='bud')return;const rows=[].slice.call(document.querySelectorAll('.sbody .row'));const f=re=>rows.find(r=>r.firstChild&&re.test(r.firstChild.textContent||''));
  const rt=f(/^Tax collected per day/),rn=f(/^Net income per day/);if(!rt||!rn)return;
  const X=ex(),net=Math.round(perDay().coins),tax=Math.round(S.taxes*(S.taxr||20)/20*(S.appr>70?1.05:1)),mc=Math.round(S.mu*Object.values(S.min).reduce((a,b)=>a+b,0)),ip=Math.round(X.debt*.0004*(1+X.rate/10)),up=Math.round(typeof upkeep18==='function'?upkeep18():0),cor=Math.round(corCoins()),oth=net+mc+up+ip-tax-cor;
  const sp=(r,t,c)=>{const v=r.querySelector('.rv');if(v){v.textContent=t;if(c)v.style.color=c}};
  sp(rt,'+'+fmt(tax));sp(rn,(net>=0?'+':'')+fmt(net),net<0?'#c0392b':'#2e7d32');
  rows.forEach(r=>{if(r.dataset.b50)r.remove()});
  const mk=(l,v)=>{const d=document.createElement('div');d.className='row';d.dataset.b50='1';d.style.opacity='.9';d.innerHTML='<span style="padding-left:12px;font-size:12px">'+l+'</span><span class="rv" style="font-size:12px;color:'+(v<0?'#a81818':'#2e7d32')+'">'+(v>0?'+':'')+fmt(v)+'</span>';return d};
  let at=rn;bud74(oth).concat([['Corruption ('+p410().cor+'%)',cor],['Ministries',-mc],['Army upkeep',-up],['Debt interest',-ip]]).forEach(a=>{const d=mk(a[0],a[1]);at.after(d);at=d});const pp=peacePay74();if(pp){const d=peaceRow74(pp,'row');at.after(d)}
 }catch(e){window.ERRBUD50=''+e}}
 const _on=openNation;openNation=function(){const r=_on.apply(this,arguments);bud50();return r};
 const _tp=taxPrev12;taxPrev12=function(){const r=_tp.apply(this,arguments);bud50();return r};
}catch(e){window.ERRBUD50=''+e}})();
/* fix50 (Algeria s26): attack screen shows the same two numbers the battle uses (our sent force with readiness/morale, their defending force with allies and treaty bonus) and the bar matches */
(function(){try{
 const _au3=atUpd;atUpd=function(){const r=_au3.apply(this,arguments);try{const iso=AT.iso,c=CD[iso],p=atPower();if(!p){return r}
  const m=(typeof mod18==='function')?mod18():1;let add=0;try{allies11(iso).forEach(i=>{if(i!==MY&&CD[i]&&!S.cap[i]&&(S.rel[i]||50)<75)add+=(CD[i].army||0)*CFG16.enemyAllyShare})}catch(e){}
  const att=p*(1+rbonus('war')+S.callBonus+(m-1)),def=(c.army+add)*1.25*(fl(iso).alliance?1.3:1);
  const wp=(typeof winP22==='function')?winP22(att,def):0;window._atwp50=wp;
  window._atq50=att/p;window._atf50=fmt(att>=1000?att:Math.round(att));window._atd50=fmt(def>=1000?def:Math.round(def));const od=$('#atodds');if(od)od.textContent='Your attack force '+fmt(att>=1000?att:Math.round(att))+' vs defending force '+fmt(def>=1000?def:Math.round(def))+' (each swings 15% by luck). Win chance: '+Math.round(wp*100)+'%'+(wp>=1?', victory is certain':wp<=0?', no chance to win':'')+'.';
  /* FIX53ay: defender allies can change during the march; say what is counted and who could join (words only, win chance untouched) */
  try{let jb=document.getElementById('atjoin');const cur=[...allies11(iso)].filter(i=>i!==MY&&CD[i]&&!S.cap[i]&&(S.rel[i]||50)<75&&(CD[i].army||0)>0);const have=new Set(allies11(iso));const sh=(typeof CFG16!=='undefined'&&CFG16.enemyAllyShare)||.2;
   const cand=Object.values(CD).filter(x=>x.iso!==MY&&x.iso!==iso&&!S.cap[x.iso]&&(x.army||0)>0&&(S.rel[x.iso]||50)<75&&!have.has(x.iso)&&((relBase(iso,x.iso)>=74&&x.pop>1e6)||(allies44(iso).length<2&&relBase(iso,x.iso)>=58&&allies44(x.iso).length<5&&P44(x)>P44(c)*1.2))).sort((a,b)=>b.army-a.army);
   const top=cand[0],fm=(fl(iso).alliance?1.3:1);const flip=top&&att>def&&def+top.army*sh*1.25*fm>att*1.25;
   if(od&&(cur.length||flip)){if(!jb){jb=document.createElement('div');jb.id='atjoin';const ft0=document.querySelector('.afoot');if(!ft0)return r;jb.style.cssText='flex:none;font:600 11px/1.3 system-ui,sans-serif;text-align:center;padding:2px 10px;background:#f3e8cc;color:#5a3b10;border-top:1px solid #b8912f';ft0.parentNode.insertBefore(jb,ft0)}
    jb.textContent='';if(cur.length){const l1=document.createElement('div');l1.textContent='Allies counted: '+cur.map(i=>CD[i].name).join(', ')+'.';jb.appendChild(l1)}if(flip){const l2=document.createElement('div');l2.textContent='More allies may join before arrival, for example '+top.name+'. Not counted in the odds.';jb.appendChild(l2)}}
   else if(jb)jb.remove()}catch(e){window.ERRATK50=(window.ERRATK50||'')+' join:'+e}
  const bar=$('#atbar');if(bar)bar.style.width=Math.round(att/(att+def||1)*100)+'%'}catch(e){window.ERRATK50=''+e}return r};
}catch(e){window.ERRATK50=''+e}})();
/* FIX53bd: scrolling sheets (own-country sheet): the sticky Close bar stuck 36px above the sheet bottom (the sheet's own padding-bottom), floating over the content; pin it to the real bottom edge. Children-only observer plus delayed re-checks, so the sheet's own layout script is not disturbed */
(function(){try{function fx(){document.querySelectorAll('.dlg.mdl>.mfoot').forEach(f=>{const d=f.parentNode,p=parseFloat(getComputedStyle(d).paddingBottom)||0;const v=p?('-'+p+'px'):'';if(f.style.bottom!==v)f.style.bottom=v})}
 let t=0;new MutationObserver(()=>{if(t)return;t=1;[80,500,1300].forEach(ms=>setTimeout(()=>{fx();t=0},ms))}).observe(document.body,{childList:true,subtree:true});window.addEventListener('resize',fx)}catch(e){window.ERRMF53=''+e}})();

/* fix50 (lane 6): the Govt panel is hidden while the War room is open on top of it, and comes back when it closes */
(function(){try{
 const un=()=>{try{if(F1._h50){F1.style.visibility='';F1._h50=0}}catch(e){}};
 const _ow=openWar47;openWar47=function(){const r=_ow.apply(this,arguments);try{if(F1&&F1.style.display!=='none'&&F1.innerHTML){F1.style.visibility='hidden';F1._h50=1}}catch(e){}return r};
 const _cm=closeModal;closeModal=function(){un();return _cm.apply(this,arguments)};
 const _fs=fshow;fshow=function(){un();return _fs.apply(this,arguments)};
}catch(e){window.ERRWR50=''+e}})();
/* fix50 (tester 8): ministers say what a level change costs (upkeep per day, no one-off price) */
(function(){try{
 const _g=govSet;govSet=function(k,d){const b=S.min[k];const r=_g.apply(this,arguments);try{if(S.min[k]!==b){const m=MIN.find(x=>x[0]===k);toast(m[1]+' level '+S.min[k]+'. No one-off price; upkeep '+(d>0?'rises':'falls')+' by '+fmt(S.mu)+' coins a day (ministries now cost '+fmt(S.mu*Object.values(S.min).reduce((a,c)=>a+c,0))+' a day).')}}catch(e){}return r};
}catch(e){window.ERRMIN50=''+e}})();
/* fix50 (tester 6): sanctions/war/embargo end standing deals; blocked partner never swapped silently; Lift Sanctions text */
(function(){try{
 window.endBlockedDeals50=function(){try{const T=t15();let n=0;for(let i=T.deals.length-1;i>=0;i--){const d=T.deals[i],why=blocked15(d.iso);if(why){T.deals.splice(i,1);n++;note('Standing deal with '+CD[d.iso].name+' ended. '+why+'.');toast('Standing deal with '+CD[d.iso].name+' ended')}}return n}catch(e){return 0}};
 const _t=tickDay;tickDay=function(){const r=_t.apply(this,arguments);try{if(MY&&!S.over)endBlockedDeals50()}catch(e){}try{if(window.NEXT23&&MY&&!S.over)updHUD()}catch(e){}return r};
 const _r=openTradeReport15;openTradeReport15=function(){try{endBlockedDeals50()}catch(e){}return _r.apply(this,arguments)};
 window.tradeWith50=function(iso){const why=blocked15(iso);if(why){toast(CD[iso].name+' is blocked: '+why.replace(/^You have sanctions on .*/,'your sanctions are on. Lift them from the country sheet first')+'. Trade not opened.');return}TR.iso=iso;openTrade()};
 const _m=openActModal;openActModal=function(a,c,off){const r=_m.apply(this,arguments);try{if(off&&a.k==='sanction'){const nodes=[...document.querySelectorAll('.mpad,.dlg .pt')].filter(e=>e.children.length===0&&e.textContent===a.info);if(nodes[0])nodes[0].textContent='Lift your sanctions on '+c.name+'. Trade with them can start again and relations stop falling because of the sanctions. Standing deals that were ended stay ended.'}}catch(e){}return r};
}catch(e){window.ERRSAN50=''+e}})();
/* fix50: toasts stay visible while a dialog is open (they were hidden, so blocked actions looked like silent no-ops). They sit at the very top, over the status bar, never over dialog buttons. */
(function(){try{const st=document.createElement('style');st.textContent='html body.dlgopen28 #toast{display:block!important;top:4px!important;bottom:auto!important;z-index:99999!important;max-width:86%!important;white-space:normal!important;box-shadow:0 2px 8px #000a}';document.head.appendChild(st)}catch(e){}})();
/* fix50 (tester 8): Non-Aggression Pact is locked for an existing ally */
(function(){try{const p=ACTS.find(a=>a.k==='pact');if(p&&!p.p50){p.p50=1;const n0=p.need;p.need=function(c){try{if((S.fl[c.iso]||{}).alliance&&!(S.fl[c.iso]||{}).pact)return 'Already allied. An alliance already covers this.'}catch(e){}return n0.apply(this,arguments)}}}catch(e){window.ERRPACT50=''+e}})();
/* fix50 (tester 8): Destroy Embassy / Leave Alliance tiles read as actions: small red badge instead of a full-tile red X */
(function(){try{const st=document.createElement('style');st.textContent='.acard.dead .th:after{content:"\\00d7"!important;inset:auto!important;top:4px!important;right:4px!important;left:auto!important;bottom:auto!important;width:20px!important;height:20px!important;border-radius:50%!important;background:#c42a2a!important;color:#fff!important;font:700 15px/19px sans-serif!important;text-align:center!important;opacity:1!important;box-shadow:0 1px 3px #0008}';document.head.appendChild(st)}catch(e){}})();
/* fix50 (tester 8): a click that lands right as a dialog closes cannot hit Declare war on the sheet under it */
(function(){try{let t=0;const _c=closeModal;closeModal=function(){t=Date.now();return _c.apply(this,arguments)};const _f=fmodal;fmodal=function(){t=Date.now();return _f.apply(this,arguments)};
 document.addEventListener('click',function(e){try{const b=e.target.closest&&e.target.closest('.btn.red,.btn');if(b&&/^Declare war on/.test((b.textContent||'').trim())&&Date.now()-t<550){e.stopPropagation();e.preventDefault()}}catch(x){}},true)}catch(e){window.ERRGRD50=''+e}})();
/* lane1: timed/instant action handlers never fail silently: show a toast and log the error */
(function(){try{['doTrade','runAct','doBuild','doTrain'].forEach(function(n){var f=window[n];if(typeof f!=='function'||f.__safe50)return;var g=function(){try{return f.apply(this,arguments)}catch(e){try{window.ERRACT50=(window.ERRACT50||[]);window.ERRACT50.push(n+': '+(e&&e.message));console.error('action '+n+' failed',e);toast('That did not go through. Try again.')}catch(x){}}};g.__safe50=1;window[n]=g})}catch(e){}})();
/* lane1: no new pact or alliance while at war with that country */
(function(){try{ACTS.forEach(function(a){if((a.k!=='pact'&&a.k!=='alliance')||typeof a.need!=='function'||a._w50)return;a._w50=1;var o=a.need;a.need=function(c){try{if(typeof war47of==='function'&&war47of(c.iso)&&!(fl(c.iso)||{})[a.flag])return 'Not while at war'}catch(e){}return o.apply(this,arguments)}})}catch(e){}})();
/* fix50: attack screen warns when the sent force is under about half of the defence */
(function(){try{const _au9=atUpd;atUpd=function(){const r=_au9.apply(this,arguments);try{const c=CD[AT.iso],p=atPower()*(1+rbonus('war')+S.callBonus),d=c.army*1.25,e=document.getElementById('atodds');if(e&&p>0&&p<d*.5){e.style.color='#8a1208';e.style.fontWeight='700'}else if(e){e.style.color='';e.style.fontWeight=''}}catch(x){}return r}}catch(e){}})();
/* fix50: attack screen, force vs defence next to the Attack button (red under half), arrow adds 10% of stock */
/* The force this line shows is the fight's number - power times the war and call bonuses - so it can differ from
   the power the charge is taken from (100 infantry is power 240 and a charge of 3, while this line reads 226 once
   the bonuses apply). The difference is real: the bonuses apply to the fight, not to the power the charge is
   computed from. Do not "fix" it by swapping in atPower() here. */
(function(){try{const _au8=atUpd;atUpd=function(){const r=_au8.apply(this,arguments);try{const od=document.getElementById('atodds'),ft=document.querySelector('.afoot'),go=document.getElementById('atgo');if(od&&ft&&go){let e=document.getElementById('atf50');if(!e){e=document.createElement('div');e.id='atf50';e.style.cssText='flex:1;font:700 13px system-ui,sans-serif;text-align:center;padding:0 6px;line-height:1.25';ft.insertBefore(e,ft.querySelector('.btn.teal')||go)}
const m=/(?:Sent|Your attack) force (\S+) vs defending force (\S+)/.exec(od.textContent);const p=atPower();if(!p||!m){e.textContent='Pick units to send';e.style.color=''}else{const c=CD[AT.iso],pw=p*(1+rbonus('war')+S.callBonus),d=c.army*1.25,low=pw<d*.5;e.textContent='Your force: '+m[1]+' vs their defence: '+m[2]+(low?'. Likely to lose.':'');e.style.color=low?'#c0291a':'#1f5a2a'}}}catch(x){}return r};
document.addEventListener('click',function(ev){try{const u=ev.target.closest&&ev.target.closest('.upbtn');if(!u||!document.querySelector('.atk'))return;const mm=/atSet\('(\w+)'/.exec(u.getAttribute('onclick')||'');if(!mm)return;ev.stopImmediatePropagation();ev.preventDefault();const id=mm[1],st=S.units[id]||0,cur=AT.u[id]||0,step=Math.max(1,Math.ceil(st*.1));atSet(id,Math.min(st,cur+step))}catch(x){}},true)}catch(e){}})();
/* fix50: country card header keeps the relations chip on the same row (no wrap, no 9px jump), army stat explains itself */
(function(){try{const _rs9=renderSheet;renderSheet=function(){const r=_rs9.apply(this,arguments);try{const st=document.querySelector('.sheet .stats,.mdl .stats');if(st&&st.querySelector('.emb33')){st.style.flexWrap='nowrap';st.style.gap='6px';st.style.justifyContent='center';[...st.children].forEach(function(x){x.style.marginRight='0';x.style.flex='0 1 auto';x.style.whiteSpace='nowrap'});const el=st.querySelector('.emb33');if(el)el.style.padding='0 6px'}}catch(e){}return r}}catch(e){}})();
/* fix50: Hostile tab tile reads "Attack" while already at war with that country */
(function(){try{const _rs8=renderSheet;renderSheet=function(){try{const a=ACTS.find(x=>x.k==='attack');if(a&&SH&&SH.iso){if(!a.n0)a.n0=a.n;a.n=(typeof war47of==='function'&&war47of(SH.iso))?'Attack':a.n0}}catch(e){}return _rs8.apply(this,arguments)}}catch(e){}})();
/* fix50: a tap that hits nothing opens the nearest country within about 20px (small countries and moving flags) */
(function(){try{const m=document.getElementById('map');if(!m||m.n50)return;m.n50=1;let dx=0,dy=0;m.addEventListener('pointerdown',function(e){dx=e.clientX;dy=e.clientY},true);
m.addEventListener('click',function(e){try{if(Math.abs(e.clientX-dx)>6||Math.abs(e.clientY-dy)>6)return;if(e.target.closest&&e.target.closest('[data-i],[data-rt]'))return;
const pts=[];[8,14,20].forEach(function(r){for(let a=0;a<8;a++)pts.push([e.clientX+r*Math.cos(a*Math.PI/4),e.clientY+r*Math.sin(a*Math.PI/4)])});
for(const p of pts){const els=document.elementsFromPoint(p[0],p[1]);if(els[0]&&els[0].id!=='map'&&!m.contains(els[0]))continue;const t=els.map(function(x){return x.closest&&x.closest('[data-i]')}).find(Boolean);if(t){e.stopImmediatePropagation();e.preventDefault();onCountry(t.dataset.i);return}}}catch(x){}},true)}catch(e){}})();
/* fix50 (Arabic): the date reads day, month, year from the right */
(function(){try{if(document.getElementById('date50css'))return;const st=document.createElement('style');st.id='date50css';st.textContent='html.arfont #date{direction:rtl;unicode-bidi:isolate}';document.head.appendChild(st)}catch(e){}})();
/* fix50: on a tall screen the welcome dialog covers the map centre, so the country sits in the upper part of the map after start */
(function(){try{const _bg7=beginGame;beginGame=function(){const r=_bg7.apply(this,arguments);const up=function(){try{if(window.innerHeight>window.innerWidth*1.2&&typeof MY!=='undefined'&&CD[MY]&&CD[MY].m&&!S.pick&&document.querySelector('.dlg,.mdl')){const m=CD[MY].m;V.y=MH*.2-m.cy*V.k;clampV();drawMap()}}catch(e){}};[100,700,1500].forEach(function(t){setTimeout(up,t)});return r}}catch(e){}})();
/* fix50: Next chip wraps to two lines on portrait instead of ellipsis */
(function(){const s=document.createElement('style');s.textContent='@media (max-width:600px) and (orientation:portrait){#next23{width:max-content;max-width:74vw;height:auto;min-height:21px;padding:3px 9px 3px 5px;white-space:normal;border-radius:12px}#next23 span{white-space:normal;overflow:visible;text-overflow:clip;line-height:1.2;display:block}}';document.head.appendChild(s)})();
/* fix50: every war end leaves an inbox mail (cause + consequence) and a result line in the war room */
(function(){try{const _e=end47;end47=function(i,how){const had=w47().wars.some(x=>x.e===i);_e.apply(this,arguments);if(!had)return;try{const h=String(how),n=CD[i].name;S.lastWarEnd={iso:i,d:S.day,how:h};if(!/^you lost|^they asked/.test(h)){const why=/faded/.test(h)?'There was no fighting for 70 days, so the war faded out. No treaty was signed.':/truce|ceasefire/.test(h)?'A ceasefire was agreed.':'Terms: '+h+'.';inbox10({cat:'military',title:'The war with '+n+' is over',from:'General staff',iso:i,body:'<p class="pt" style="font-size:12px">'+why+' Trade and diplomacy with '+n+' are open again, and war exhaustion will fade.</p>'})}}catch(e){}};
if(typeof openWar18==='function'){const _o=openWar18;openWar18=function(){_o.apply(this,arguments);try{const L=S.lastWarEnd;if(!L)return;const el=[...document.querySelectorAll('.sub')].find(x=>x.textContent==='Last battle');if(el)el.insertAdjacentHTML('beforebegin','<div class="sub">Last war</div><div class="rfl"><span style="flex:1">'+CD[L.iso].name+' (day '+L.d+')</span><b style="color:#2a2418;text-align:right">'+String(L.how).replace(/^./,function(c){return c.toUpperCase()})+'</b></div>')}catch(e){}}}}catch(e){}})();
/* fix50: long names in the trade dropdowns wrap instead of clipping */
(function(){const s=document.createElement('style');s.textContent='.mdl .sel{height:auto!important;min-height:30px;padding-top:3px!important;padding-bottom:3px!important;line-height:1.15!important;overflow:visible!important}';document.head.appendChild(s)})();
/* embassy/treaty completion mail + Arabic "5 d." bidi (lane1) */
(function(){try{
const st=document.createElement('style');st.textContent='.btn .sub,.btn.two .sub{direction:ltr;unicode-bidi:isolate}#atgo{min-width:132px;height:auto;min-height:44px}#atgo .sub{font-size:12px;white-space:nowrap}#atgo[style*="opacity"] .sub{color:#7a1a10;font-weight:700}';document.head.appendChild(st);
const _f=finish;finish=function(it){const a=it&&it.t==='act'&&!it.off&&['embassy','pact','alliance','trade','research'].includes(it.k);let had=0,rf=0;
 if(a){const A=ACTS.find(x=>x.k===it.k);had=A&&A.flag?!!fl(it.iso)[A.flag]:0;rf=S.refus||0}
 const r=_f.apply(this,arguments);
 try{if(a&&(S.refus||0)<=rf){const A2=ACTS.find(x=>x.k===it.k);if(A2&&A2.flag&&!had&&fl(it.iso)[A2.flag]){S.log.unshift({d:S.day,t:A2.n+' done: '+CD[it.iso].name+'.'});if(S.log.length>40)S.log.pop()}}}catch(e){}
 try{if(a&&(S.refus||0)>rf){const A=ACTS.find(x=>x.k===it.k),c=CD[it.iso];const ref=true;const rc=it.cost||(window._ra51&&window._ra51.cost)||{};let rfd=0;for(const r in rc){if(r==='coins')S.coins+=rc[r];else S.res[r]+=rc[r];rfd=1}const rg=(window._ra51&&window._ra51.gm)||0;if(rg){S.gems+=rg;rfd=1}try{updHUD()}catch(e){}
  /* F4: when the P3 finish-wrapper is present it posts the single refusal letter (with refund line) - post here only as fallback */
  if(!(window.P3&&P3.inbox)){try{toast(c.name+' refused. Coins refunded')}catch(e){}
  inbox10({cat:'diplomacy',title:ref?(c.name+' refused: '+A.n):(A.n+' done: '+c.name),from:'Foreign office',iso:it.iso,body:'<p class="pt" style="font-size:12px">'+(ref?(c.name+' refused your '+A.n+'. '+(typeof refuseWhy==='function'?refuseWhy(it.k,it.iso):'')+' Your coins were refunded.'):(A.n+' with '+c.name+' is complete.'))+'</p>'})}}}catch(e){console.log('mail51',e)}
 return r}}catch(e){console.log('blk51',e)}})();
(function(){try{
const _ra=runAct;runAct=function(k,off,inst){const a=ACTS.find(x=>x.k===k);let cost={},gm=0;try{if(!off&&a){cost=Object.assign({},actCost(a,CD[SH.iso]));gm=inst?Math.max(1,Math.ceil(actDays(a,CD[SH.iso])*.7)):0}}catch(e){}
 window._ra51={cost:cost,gm:gm};const n=S.q.length;try{return _ra.apply(this,arguments)}finally{if(S.q.length>n)S.q[S.q.length-1].cost=cost;window._ra51=null}};
const _oa=openActModal;openActModal=function(a,c,off){const r=_oa.apply(this,arguments);try{const k=typeof a==='string'?a:(a&&a.k);if(!off&&['embassy','pact','alliance','trade','research'].includes(k)){const iso=(typeof c==='string'?c:(c&&c.iso))||SH.iso;const p=Math.round(acceptChance(k,iso)*100);const m=document.querySelector('.dlg .mpad,.mdl .mpad');if(m&&!m.querySelector('.odd51'))m.insertAdjacentHTML('beforeend','<div class="odd51" style="margin-top:4px;font-weight:700">Chance they accept: about '+p+'%. If they refuse, your coins are returned.</div>')}}catch(e){}return r};
}catch(e){console.log('ra51',e)}})();

/* hint banner clears the top HUD in portrait; Next chip hides while the banner shows (lane1) */
(function(){try{const s=document.createElement('style');s.textContent='body:has(#hint.on) #next23{display:none!important}';document.head.appendChild(s)}catch(e){}})();




(function(){try{const st=document.createElement('style');st.textContent='html.ar .dlg .pt,html.ar .dlg .itext,html.ar .dlg .bn span,html.ar .dlg [style*=Georgia] div,html.ar .dlg [style*=Georgia] b,html.ar .dlg p,html.ar .dlg small,html.ar .dlg .sub,html.ar .dlg .rfl>span:first-child,html.ar #toast,html.ar #newsbar span,html.ar #wtick span{unicode-bidi:plaintext}';document.head.appendChild(st)}catch(e){}})();
/* build number: shown on the start screen and in the Menu; set by tests/bump.sh from the service worker version */
window.BUILD50='20261206140000';
(function(){
 const st=()=>{const s=document.querySelector('#start .stc');if(s&&!document.getElementById('bld50')){const d=document.createElement('div');d.id='bld50';d.style.cssText='margin-top:6px;font:11px system-ui;opacity:.7;text-align:center';d.textContent='Build '+BUILD50;s.appendChild(d)}};
 st();setTimeout(st,500);setTimeout(st,2000);
 const _om=openMenu;openMenu=function(){const r=_om.apply(this,arguments);try{const c=document.querySelector('.dlg .sv50cap');if(c&&!c.querySelector('.b50')){const b=document.createElement('div');b.className='b50';b.style.cssText='opacity:.75;margin-top:2px';b.textContent='Build '+BUILD50;c.appendChild(b)}}catch(e){}return r};
})();
/* "Lithuania · Lithuania": a country whose capital has the same name shows the name once */
(function(){const fix=()=>{try{document.querySelectorAll('.dlg .bn span,.dlg .bn,.dlg .ttl').forEach(e=>{if(e.children.length)return;const m=/^(.+?)\s*[·•]\s*(.+)$/.exec(e.textContent);if(m&&m[1].trim().toLowerCase()===m[2].trim().toLowerCase())e.textContent=m[1].trim()})}catch(x){}};
new MutationObserver(()=>requestAnimationFrame(fix)).observe(document.body,{childList:true,subtree:true});})();
/* inbox: Mark all read (decisions that still need an answer stay in the list, only the unread flag is cleared) */
window.markAllRead50=function(){try{(S.inbox10||[]).forEach(m=>{m.read=1});updHUD();openMail();toast('All messages marked as read')}catch(e){}};
(function(){const add=()=>{try{const d=[...document.querySelectorAll('.dlg .btn')].find(b=>(b.getAttribute('onclick')||'')==='delMail11()');if(d&&!document.querySelector('.mr50')){const b=document.createElement('div');b.className='btn green mr50';b.textContent='Mark all read';b.setAttribute('onclick','markAllRead50()');d.parentNode.insertBefore(b,d)}}catch(x){}};
new MutationObserver(()=>requestAnimationFrame(add)).observe(document.body,{childList:true,subtree:true});})();
/* menu caption refreshes right after a manual save */
(function(){const _s=saveNow22;saveNow22=async function(){const r=await _s.apply(this,arguments);try{const c=document.querySelector('.dlg .sv50cap');if(c){const mm=meta50('man'),aa=meta50('auto');const t=(mm?'Manual save: day '+mm.day:'No manual save yet')+'  |  '+(aa?'Autosave: day '+aa.day:'No autosave yet');const b=c.querySelector('.b50');c.textContent=t;if(b)c.appendChild(b)}}catch(e){}return r}})();
/* trade: default partner must be usable; Max no longer spends everything */
(function(){const _ot=openTrade;openTrade=function(r){try{if(!CD[TR.iso]||S.cap[TR.iso]||blocked15(TR.iso)){const adj=(window.ADJ22||{})[MY]||[];const ok=i=>i!==MY&&CD[i]&&!S.cap[i]&&!blocked15(i);let pick=adj.find(ok);if(!pick)pick=Object.keys(CD).filter(ok).sort((a,b)=>((S.rel||{})[b]||0)-((S.rel||{})[a]||0))[0];if(pick)TR.iso=pick}}catch(e){}return _ot.apply(this,arguments)};
trMax=function(){const half=S.coins*0.5;TR.q=Math.max(1,Math.floor(half/(trPrice()/TR.q)));renderTrade();toast('Quantity set so the deal costs at most half your coins. Type a number for more.')};})();
/* settings: show which option is selected */
(function(){const st=document.createElement('style');st.textContent='.btn.sel50{box-shadow:0 0 0 3px #f2c14e,0 0 10px #f2c14e88 !important;filter:brightness(1.15)}.btn.sel50::before{content:"\\2713  "}';document.head.appendChild(st);
const mark=()=>{try{document.querySelectorAll('.dlg .btn[onclick*="pref22("]').forEach(b=>{const m=/pref22\('([a-z]+)','([^']+)'\)/.exec(b.getAttribute('onclick')||'');if(!m)return;let cur=(PREF22||{})[m[1]];if((m[1]==='sfx'||m[1]==='mus')&&!cur)cur=(PREF22||{}).snd||'off';const on=String(cur)===m[2]||(cur===undefined&&m[1]==='lang'&&m[2]==='en');b.classList.toggle('sel50',!!on)});document.querySelectorAll('.dlg #setsc .btn[onclick*="pref22("]').forEach(b=>{const m=/pref22\('([a-z]+)',(?:'([^']*)'|(\d))\)/.exec(b.getAttribute('onclick')||'');if(!m)return;const P=PREF22||{};if(m[1]==='cb')b.classList.add('sel50');else if(m[1]==='size')b.classList.toggle('sel50',(P.size||'')===m[2]);else if(m[1]==='dig')b.classList.toggle('sel50',(P.dig||'en')===m[2])});document.querySelectorAll('.dlg #rf60 .btn,.dlg .l4hap .btn').forEach(b=>b.classList.toggle('sel50',b.classList.contains('green')));const vr=document.querySelector('#setsc input[type=range]');if(vr){const so=(PREF22||{}).sfx||(PREF22||{}).snd||'off',mo=(PREF22||{}).mus||(PREF22||{}).snd||'off',off=so!=='on'&&mo!=='on';vr.disabled=off;vr.style.opacity=off?'.35':'';if(vr.previousSibling)vr.previousSibling.style&&(vr.previousSibling.style.opacity=off?'.5':'')}}catch(e){}};
new MutationObserver(()=>requestAnimationFrame(mark)).observe(document.body,{childList:true,subtree:true});})();
/* research time: one number everywhere = base days divided by the real lab speed */
window.realDays50=function(b,r,c){try{const R=rate42();const base=Math.max(1,Math.round(rcost(b,r,c)*(1-(typeof cut==='function'?cut():0))));return R.r>0?Math.max(1,Math.ceil(base/R.r-1e-9)):'-'}catch(e){return '-'}};
window.effDays=function(b,r,c){const v=realDays50(b,r,c);return typeof v==='number'?v:Math.max(1,Math.round(rcost(b,r,c)*(1-(typeof cut==='function'?cut():0))))};
window.realLeft50=function(x){try{const R=rate42();return R.r>0?Math.max(0,Math.ceil(x.left/R.r)):Math.ceil(x.left)}catch(e){return Math.ceil(x.left)}};



/* RTL base for the deploy footer note (lane1) */
(function(){try{const st=document.createElement('style');st.textContent='html.ar .cost>div,html.ar #atf50{direction:rtl;unicode-bidi:plaintext}';document.head.appendChild(st)}catch(e){}})();
/* re-render the start-picker dossier when the language changes (lane1) */
(function(){const w=()=>{const f=window.lang22;if(!f||f._pk53)return;const g=function(){const r=f.apply(this,arguments);try{if(S&&S.pick&&S.sel&&document.querySelector('#dos60 .pn,.pn .hd')){const t=setTimeout(()=>{try{selectStart(S.sel)}catch(e){}},30)}}catch(e){}return r};g._pk53=1;window.lang22=g;try{lang22=g}catch(e){}};w();setTimeout(w,1500);setTimeout(w,4000)})();
/* real capitals for the generated minor states whose capital was the country name (lane1) */
(function(){try{const X={"ZWE":["Harare"],"ZMB":["Lusaka"],"VUT":["Port Vila"],"URY":["Montevideo"],"FSM":["Palikir"],"MHL":["Majuro"],"MNP":["Saipan"],"VIR":["Charlotte Amalie"],"GUM":["Hagatna"],"ASM":["Pago Pago"],"PRI":["San Juan"],"SGS":["King Edward Point"],"IOT":["Diego Garcia"],"SHN":["Jamestown"],"PCN":["Adamstown"],"AIA":["The Valley"],"FLK":["Stanley"],"CYM":["George Town"],"BMU":["Hamilton"],"VGB":["Road Town"],"TCA":["Cockburn Town"],"MSR":["Plymouth"],"JEY":["Saint Helier"],"GGY":["Saint Peter Port"],"IMN":["Douglas"],"UGA":["Kampala"],"TKM":["Ashgabat"],"TTO":["Port of Spain"],"TON":["Nukualofa"],"TGO":["Lome"],"TLS":["Dili"],"TJK":["Dushanbe"],"TWN":["Taipei"],"CHE":["Bern"],"SWZ":["Mbabane"],"SUR":["Paramaribo"],"LKA":["Sri Jayawardenepura Kotte"],"-99":["Hargeisa"],"SLB":["Honiara"],"SVK":["Bratislava"],"SVN":["Ljubljana"],"SGP":["Singapore"],"SLE":["Freetown"],"SYC":["Victoria"],"SRB":["Belgrade"],"SEN":["Dakar"],"STP":["Sao Tome"],"SMR":["San Marino"],"WSM":["Apia"],"VCT":["Kingstown"],"LCA":["Castries"],"KNA":["Basseterre"],"RWA":["Kigali"],"QAT":["Doha"],"PRT":["Lisbon"],"PRY":["Asuncion"],"PNG":["Port Moresby"],"PAN":["Panama City"],"PLW":["Ngerulmud"],"NIC":["Managua"],"NIU":["Alofi"],"NLD":["Amsterdam"],"ABW":["Oranjestad"],"CUW":["Willemstad"],"NPL":["Kathmandu"],"NRU":["Yaren"],"NAM":["Windhoek"],"MOZ":["Maputo"],"ESH":["Laayoune"],"MNE":["Podgorica"],"MDA":["Chisinau"],"MCO":["Monaco"],"MUS":["Port Louis"],"MRT":["Nouakchott"],"MLT":["Valletta"],"MDV":["Male"],"MWI":["Lilongwe"],"MDG":["Antananarivo"],"MKD":["Skopje"],"LUX":["Luxembourg"],"LTU":["Vilnius"],"LIE":["Vaduz"],"LBR":["Monrovia"],"LSO":["Maseru"],"LVA":["Riga"],"KGZ":["Bishkek"],"KWT":["Kuwait City"],"CS-KM":["Pristina"],"KIR":["Tarawa"],"JAM":["Kingston"],"PSE":["Ramallah"],"IRL":["Dublin"],"ISL":["Reykjavik"],"HUN":["Budapest"],"HND":["Tegucigalpa"],"HTI":["Port-au-Prince"],"GUY":["Georgetown"],"GNB":["Bissau"],"GIN":["Conakry"],"GTM":["Guatemala City"],"GRD":["Saint George's"],"GEO":["Tbilisi"],"GMB":["Banjul"],"GAB":["Libreville"],"GUF":["Cayenne"],"SPM":["Saint-Pierre"],"WLF":["Mata-Utu"],"MAF":["Marigot"],"BLM":["Gustavia"],"PYF":["Papeete"],"NCL":["Noumea"],"ATF":["Port-aux-Francais"],"ALD":["Mariehamn"],"FJI":["Suva"],"EST":["Tallinn"],"ERI":["Asmara"],"GNQ":["Malabo"],"SLV":["San Salvador"],"ECU":["Quito"],"DOM":["Santo Domingo"],"DMA":["Roseau"],"DJI":["Djibouti"],"GRL":["Nuuk"],"FRO":["Torshavn"],"DNK":["Copenhagen"],"CZE":["Prague"],"CYN":["North Nicosia"],"CYP":["Nicosia"],"HRV":["Zagreb"],"CIV":["Yamoussoukro"],"CRI":["San Jose"],"COG":["Brazzaville"],"COM":["Moroni"],"MAC":["Macao"],"HKG":["Hong Kong"],"CPV":["Praia"],"KHM":["Phnom Penh"],"BDI":["Gitega"],"BFA":["Ouagadougou"],"BGR":["Sofia"],"BRN":["Bandar Seri Begawan"],"BWA":["Gaborone"],"BIH":["Sarajevo"],"BTN":["Thimphu"],"BEN":["Porto-Novo"],"BLZ":["Belmopan"],"BEL":["Brussels"],"BRB":["Bridgetown"],"BHR":["Manama"],"BHS":["Nassau"],"IOA":["West Island"],"HMD":["Heard Island"],"NFK":["Kingston"],"ATC":["None (territory)"],"ARM":["Yerevan"],"ATG":["Saint John's"],"AND":["Andorra la Vella"],"ALB":["Tirana"],"KAS":["Siachen"],"SXM":["Philipsburg"],"AUT":["Vienna"],"COK":["Avarua"],"LAO":["Vientiane"],"AZE":["Baku"]};window.CAPAR53={};let n=0;(function fx(){try{if(typeof CD==='undefined'||!CD.USA){if(n++<40)setTimeout(fx,250);return}for(const k in X){const c=CD[k];if(c&&(c.cap===c.name||c.cap===c.n))c.cap=X[k][0]}}catch(e){}})()}catch(e){}})();
/* fix53u: toast sizes to its text and clears when a dialog opens */
(function(){try{const st=document.createElement('style');st.textContent='#toast{width:max-content!important;min-width:0!important}';document.head.appendChild(st);const go=()=>{const f=document.getElementById('f2');if(!f){setTimeout(go,300);return}new MutationObserver(()=>{try{if(f.firstChild&&f.style.display!=='none'){const t=document.getElementById('toast');if(t&&!t._k53)t.classList.remove('on')}}catch(e){}}).observe(f,{childList:true})};go()}catch(e){}})();
/* fix53u: hover titles and aria labels follow the language */
setInterval(function(){try{if(!document.documentElement.classList.contains('ar')||!window.AR4tu)return;document.querySelectorAll('[title],[aria-label]').forEach(function(e){['title','aria-label'].forEach(function(a){var v=e.getAttribute(a);if(!v||!/[A-Za-z]{3}/.test(v)||e.dataset['t53'+a]===v)return;var q=window.AR4tu(v);if(q&&q!==v){e.setAttribute(a,q);e.dataset['t53'+a]=q}})})}catch(x){}},400);
