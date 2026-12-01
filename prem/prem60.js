/* prem60.js: premium feel pass, lane 2 (UI). Item 1: menu, intro, country screen, loading. Loaded after the game script. */
(function(){
'use strict';
const C=window.PCFG,D=window.PDATA,$=s=>document.querySelector(s);
const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
const A='assets/prem/';
/* ---------- reduced effects ---------- */
function weak(){try{return (navigator.hardwareConcurrency||8)<=C.weakDeviceCores||(navigator.deviceMemory||8)<=C.weakDeviceMemGB}catch(e){return false}}
function reduced(){try{const v=localStorage.getItem('ws_reduce60');if(v==='1')return true;if(v==='0')return false}catch(e){}return weak()}
function applyReduce(){document.documentElement.classList.toggle('reduce60',reduced())}
window.setReduce60=function(on){try{localStorage.setItem('ws_reduce60',on?'1':'0')}catch(e){}try{if(window.PREF22){PREF22.reduce=!!on;localStorage.setItem('ws_pref',JSON.stringify(PREF22))}}catch(e){}applyReduce()};
window.reduced60=reduced;applyReduce();
/* ---------- helpers ---------- */
const T=window.T60;
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
/* fix58: Arabic country name for the Continue label; mirrors the game's own lookup (AR22.D, Intl region names via AR22.I3, AR4.n) */
const ARN60={};
function arName60(en){const l=String(en).toLowerCase();const d=window.AR22&&AR22.D;if(d){for(const k in d)if(k.toLowerCase()===l)return d[k]}if(!(l in ARN60)){ARN60[l]=en;try{const dn=new Intl.DisplayNames(['ar'],{type:'region'});for(const i in CD){if(CD[i].name&&CD[i].name.toLowerCase()===l){const a2=window.AR22&&AR22.I3&&AR22.I3[i];if(a2){const a=dn.of(a2);if(a&&a!==a2)ARN60[l]=a}break}}}catch(e){}}if(ARN60[l]===en&&window.AR4&&AR4.n&&AR4.n[l])return AR4.n[l];return ARN60[l]}
function preload(list){list.forEach(u=>{const i=new Image();i.src=u})}
/* ================= MAIN MENU ================= */
const start=$('#start');
if(!start||typeof ISTEST!=='undefined'&&ISTEST&&!/prem60/.test(location.hash))return;
const menu=el('div','',
 '<div class="bg" style="background-image:url('+A+'menu_bg.webp);--drift:'+C.menuDriftSec+'s;--ds:'+C.menuDriftScale+'"></div><div class="shade"></div>'+
 '<div class="col"><div class="logo"><div class="l1" data-t="The Grand Game of Nations">The Grand Game of Nations</div><div class="l2" data-t="WORLD STRATEGY">'+D.title+'</div><div class="orn"></div><div class="tag" data-t="Lead a nation. Write its history.">'+D.tag+'</div></div>'+
 '<div class="btns"><div class="pb60 off" id="pbCont"></div><div class="pb60" id="pbNew" data-t="New Game">New Game</div><div class="pb60 dk" id="pbSet" data-t="Settings">Settings</div></div>'+
 '<div class="nameBox"><label for="nm60" data-t="Your name">Your name</label><input id="nm60" maxlength="20" placeholder="Commander" autocomplete="off"><div class="pb60" id="pbGo" data-t="Begin">Begin</div><div class="pb60 dk" id="pbBack" data-t="Back">Back</div></div></div>'+
 '<div class="ver" id="ver60"></div>');
menu.id='menu60';start.appendChild(menu);
function lang60(){menu.querySelectorAll('[data-t]').forEach(e=>{e.textContent=T(e.dataset.t)});menu.classList.toggle('rtl60',ar60());const i=menu.querySelector('#nm60');if(i)i.placeholder=T('Commander');const v=$('#ver60');if(v&&v.dataset.b)v.textContent=T('Build')+' '+v.dataset.b;const c=$('#pbCont');if(c)try{const d=typeof SV!=='undefined'&&SV.pending;if(d){let sm;if(ar60()){sm=arName60(CD[d.my].name)+'، '+T('Day')+' \u2066'+d.S.day+'\u2069'+(d.__slot50?' ('+String(d.__slot50).replace(/^autosave$/,T('autosave')).replace(/^manual slot (\d+)$/,T('manual slot')+' $1')+')':'')}else{sm=CD[d.my].name+', '+T('Day').toLowerCase()+' '+d.S.day+(d.__slot50?' ('+d.__slot50+')':'')}c.innerHTML=T('Continue')+'<small>'+sm+'</small>'}}catch(e){}}
window.lang60=lang60;lang60();setTimeout(lang60,900);
preload([A+'intro1.webp']);
try{const m=/VERSION="?(\d+)/.exec('');$('#ver60').textContent='v'+(window.GAME_VER||'')}catch(e){}
try{const v=$('#ver60');if(v){v.dataset.b=window.BUILD50||'';v.textContent=T('Build')+' '+(window.BUILD50||'')}}catch(e){}
function fs(){try{startGame&&0}catch(e){}const de=document.documentElement;try{const rq=de.requestFullscreen||de.webkitRequestFullscreen;if(rq){const p=rq.call(de,{navigationUI:'hide'});if(p&&p.then)p.then(lockLand,lockLand);else lockLand()}else lockLand()}catch(e){try{lockLand()}catch(_){}}}
$('#pbNew').addEventListener('click',()=>{fs();menu.classList.add('nm');setTimeout(()=>{const i=$('#nm60');try{i.value=localStorage.getItem('ws_name')||''}catch(e){}i.focus()},60)});
$('#pbBack').addEventListener('click',()=>menu.classList.remove('nm'));
function go(){const v=($('#nm60').value||'').trim().slice(0,20)||T('Commander');$('#nm').value=v;menu.classList.remove('nm');intro(()=>{nameDone()})}
$('#pbGo').addEventListener('click',go);$('#nm60').addEventListener('keydown',e=>{if(e.key==='Enter')go()});
$('#pbSet').addEventListener('click',()=>{start.classList.add('mod');try{openSet22()}catch(e){}watchModal()});
function watchModal(){const f=document.getElementById('f2');if(!f)return;const t=setInterval(()=>{if(!f.querySelector('.dlg')){start.classList.remove('mod');lang60();clearInterval(t)}},250)}
/* continue button appears when a save exists */
(function(){let n=0;const t=setInterval(()=>{n++;try{if(typeof SV!=="undefined"&&SV.pending){const b=$('#pbCont');b.classList.remove('off');lang60();b.onclick=()=>{loadFx(()=>svContinue(),true)};clearInterval(t)}}catch(e){}if(n>40)clearInterval(t)},150)})();
/* ================= INTRO ================= */
function intro(done){
  const root=el('div','');root.id='intro60';root.style.setProperty('--fade',C.introFadeSec+'s');root.style.setProperty('--kb',(C.introSceneSec+C.introFadeSec)+'s');root.style.setProperty('--ks',C.introKenBurns);
  const sc=D.intro.map(x=>{const d=el('div','sc');d.style.backgroundImage='url('+A+x[0]+'.webp)';root.appendChild(d);return d});
  const tx=el('div','tx');root.appendChild(tx);const bar=el('div','bar');root.appendChild(bar);const sk=el('div','sk',T('Skip'));root.appendChild(sk);
  start.appendChild(root);preload(D.intro.map(x=>A+x[0]+'.webp'));
  const total=D.intro.length*C.introSceneSec*1000;let i=-1,tm=0,fin=false,t0=0;
  function end(){if(fin)return;fin=true;clearTimeout(tm);root.classList.remove('on');setTimeout(()=>{root.remove()},500);done()}
  function step(){i++;if(i>=sc.length){end();return}
    sc.forEach((s,k)=>{s.classList.remove('on','kb');if(k===i){void s.offsetWidth;s.classList.add('on','kb')}});
    tx.classList.remove('on');setTimeout(()=>{tx.textContent=T(D.intro[i][1]);tx.classList.add('on')},350);
    tm=setTimeout(step,C.introSceneSec*1000)}
  sk.addEventListener('click',end);
  requestAnimationFrame(()=>{root.classList.add('on');t0=performance.now();step();
    (function f(){if(fin)return;bar.style.width=Math.min(100,(performance.now()-t0)/total*100)+'%';requestAnimationFrame(f)})()});
  window.skipIntro60=end;
}
/* ================= LOADING ================= */
function loadFx(fn,keepStart){
  let L=$('#load60');if(!L){L=el('div','','<div class="im"></div><div class="bx"><div class="ld">'+T('Loading')+'</div><div class="tp"></div><div class="pg"><i></i></div></div>');L.id='load60';document.body.appendChild(L)}
  L.querySelector('.ld').textContent=T('Loading');const img=D.loadImgs[Math.floor(Math.random()*D.loadImgs.length)];L.querySelector('.im').style.backgroundImage='url('+A+img+'.webp)';
  const tp=L.querySelector('.tp'),bar=L.querySelector('.pg i');let ti=Math.floor(Math.random()*D.tips.length);
  const show=()=>{tp.style.opacity=0;setTimeout(()=>{tp.textContent=T(D.tips[ti%D.tips.length]);tp.style.opacity=1;ti++},300)};show();
  const tt=setInterval(show,C.loadTipMs);bar.style.width='4%';L.classList.add('on');
  const t0=performance.now();
  setTimeout(()=>{bar.style.width='55%';requestAnimationFrame(()=>requestAnimationFrame(()=>{
    try{fn()}catch(e){window.ERR60=''+e}
    bar.style.width='92%';
    const left=Math.max(250,C.loadMinMs-(performance.now()-t0));
    setTimeout(()=>{bar.style.width='100%';setTimeout(()=>{L.classList.remove('on');clearInterval(tt)},260)},left)}))},60);
}
window.loadFx60=loadFx;
/* ================= CAMERA EASING ================= */
let camRaf=0;
function ease(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2}
function camTo(tk,tx,ty,ms){cancelAnimationFrame(camRaf);if(reduced()||!ms){V.k=tk;V.x=tx;V.y=ty;clampV();drawMap();return}
  const k0=V.k,x0=V.x,y0=V.y,t0=performance.now();
  (function f(){const p=Math.min(1,(performance.now()-t0)/ms),e=ease(p);
    const k=k0*Math.pow(tk/k0,e);const sx=(k0===tk)?1:0;
    /* keep the target point fixed while zooming: interpolate in world coordinates */
    V.k=k;V.x=x0+(tx-x0)*e;V.y=y0+(ty-y0)*e;clampV();drawMap();if(p<1)camRaf=requestAnimationFrame(f)})()}
window.camTo60=camTo;
function focus(iso,k,frac){const m=CD[iso].m;const pw=Math.min(340,MW*.48);const aw=MW-pw,cx=(frac===0?MW:aw)/2;const cy=MH/2;const fit=Math.min(aw*C.camFit/Math.max(1,m.w),MH*C.camFit/Math.max(1,m.h));const kk=Math.max(C.camMinK,Math.min(C.camMaxK,k?Math.min(k,fit):fit));
  const x=cx-m.cx*kk,y=cy-m.cy*kk;camTo(kk,x,y,C.camMs)}
window.focus60=focus;
/* ================= COUNTRY SELECTION ================= */
const dos=el('div','','');dos.id='dos60';$('#app').appendChild(dos);
function pct(arr,v){let n=0;for(const x of arr)if(x<=v)n++;return n/arr.length}
let POP=null,ARM=null,RAT=null;
function lists(){if(POP)return;const a=Object.values(CD);POP=a.map(c=>c.pop);ARM=a.map(c=>c.army);RAT=a.map(c=>c.army/Math.max(1,c.pop))}
function word(tbl,v){for(const r of tbl)if(v>=r[0])return r[1];return tbl[tbl.length-1][1]}
function resWords(c){const R=C.res,st=(window.STOCK22||{})[c.iso]||{},dep=c.dep||[],rich=[],short=[];
  const MAP={oil:'oil',wood:'wood',iron:'iron',rare:'rare earths',uranium:'uranium',gold:'gold',rubber:'rubber',concrete:'concrete'};
  dep.forEach(k=>{if(MAP[k]&&rich.length<3)rich.push(MAP[k])});
  const oilC=st.oilC||0,oilP=st.oilP||0;
  if(!dep.includes('oil')&&oilC>=C.res.minOilMt&&oilP<oilC*R.oilShortRatio)short.push('oil');
  if(st.foodP!=null){const pc=st.foodP/Math.max(1,c.pop);if(pc<R.foodShortT)short.push('food')}
  if(st.woodP!=null){const pc=st.woodP/Math.max(1,c.pop);if(pc<R.woodShortT&&c.pop>5e6&&!dep.includes('wood'))short.push('wood')}
  return{rich:rich.slice(0,3),short:short.slice(0,2)}}
/* fix66: the army word blends 70% absolute rank with 30% army-per-head (formula unchanged). When the blend lands in a higher tier than the absolute rank alone, the per-head component is what lifted it, so the word says the basis ("Strong for its size" / قوي نسبةً لحجمه). Otherwise the plain tier word. */
const ARMW60=['Token','Weak','Average','Strong','Elite'];
function armAbs60(n){return n>=2e6?'Elite':n>=5e5?'Strong':n>=1e5?'Average':n>=2e4?'Weak':'Token'}
function armWord60(c){const b=armAbs60(c.army),bi=ARMW60.indexOf(b),ph=ARMW60.indexOf(word(C.army,pct(RAT,c.army/Math.max(1,c.pop))));
  return ph>=bi+2&&bi<ARMW60.length-1?ARMW60[bi+1]+' for its size':b}
function arName(i){try{if(ar60()&&AR22&&AR22.I3&&AR22.I3[i]){const r=new Intl.DisplayNames(['ar'],{type:'region'}).of(AR22.I3[i]);if(r&&r!==AR22.I3[i])return r}}catch(e){}if(ar60()&&window.AR4tu){try{const q=AR4tu(CD[i].name);if(q&&/[\u0600-\u06ff]/.test(q))return q}catch(e){}}return CD[i].name}
function nl(L){return (L||[]).map(x=>x.iso?arName(x.iso):x.name).join(ar60()?'، ':', ')}
function plain(c){const w=resWords(c);const AND=ar60()?' و':' '+T('and')+' ';const nm=x=>T(x);const j=a=>a.length>1?a.slice(0,-1).map(nm).join(ar60()?'، ':', ')+AND+nm(a[a.length-1]):nm(a[0]);
  const sep=ar60()?'، ':', ',end='.';
  if(w.rich.length&&w.short.length)return T('Rich in')+' '+j(w.rich)+sep+T('Short of').toLowerCase()+' '+j(w.short)+end;
  if(w.rich.length)return T('Rich in')+' '+j(w.rich)+end;if(w.short.length)return T('Short of')+' '+j(w.short)+end;return T('Balanced resources, no big strengths.')}
function difficulty(c,t){lists();const F=C.diff,w=resWords(c);let s=F.base;
  s+=Math.min(F.hostileMax,t.rivals.length)*F.rival+Math.min(5,t.allies.length)*F.ally;
  s+=pct(ARM,c.army)*F.armyPct+pct(POP,c.pop)*F.econPct;
  if(w.short.includes('food'))s+=F.foodShort;if(w.short.includes('oil'))s+=F.oilShort;
  const lv=s<F.easy?0:s<F.normal?1:s<F.hard?2:3;return{score:s,lv}}
window.difficulty60=function(i){const c=CD[i],p=profile(i);lists();return{d:difficulty(c,p.t),r:p.t.rivals.length,a:p.t.allies.length,ap:pct(ARM,c.army),ep:pct(POP,c.pop),w:resWords(c).short.join('/')}};
function resLine(c){const d=(c.dep||[]).map(x=>T(RNAME[x]||(x.charAt(0).toUpperCase()+x.slice(1))));return d.length?d.slice(0,5).join(ar60()?'، ':', '):T('No major deposits')}
const _profile60=profile;profile=function(iso){const p=_profile60(iso),c=CD[iso];
  if(c&&!(typeof STORY!=='undefined'&&STORY[iso])){lists();const aw=armWord60(c);const am=/^(\w+)( for its size)?$/.exec(aw);
    const pb=am&&{Elite:'an elite army',Strong:'a strong army',Average:'a modest army',Weak:'a small army',Token:'a token army'}[am[1]];
    const ph=pb?pb+(am[2]||''):null;
    if(ph)p.text=p.text.replace(/a (?:large|small|modest) army(?: for its size)?/,ph)}
  return p};
function portrait(iso){const L=LEAD26.leader(iso);const P=L.g==='f'?[2,4,7]:[1,3,5,6,8];return{L,n:P[(L.h>>>4)%P.length]}}window.portrait60=portrait;
function dossier(i){const c=CD[i];if(!c)return;lists();const p=profile(i),t=p.t,df=difficulty(c,t),{L,n}=portrait(i);
  const econ=word(C.econ,c.pop),arm=armWord60(c);
  const stars=[0,1,2,3].map(k=>'<u class="'+(k<=df.lv?'on':'')+'"></u>').join('');
  dos.innerHTML='<div class="pn"><div class="hd"><div class="fl">'+flag(i,44,29)+'</div><div><b>'+c.name+'</b><span>'+p.title+'</span></div></div>'+
   '<div class="sc"><div class="ld"><div class="pt" style="background-image:url('+A+'leader'+n+'.webp)"></div><div class="lt"><b>'+L.name+'</b>'+L.title+'<br><span style="color:#7a5a1a">'+L.p.n+': '+L.p.d+'</span></div></div>'+
   '<div class="tagl">'+plain(c)+'</div>'+
   '<div class="ds"><i>'+T('Economy')+'</i><span>'+T(econ)+(ar60()?'، ':', ')+fmt(c.pop)+' '+T('people')+(ar60()?'، ':', ')+(function(){try{if(S&&S.pick)return T('Start coins')+' '+fc(Math.round(50000+40000*Math.min(1,Math.max(.004,Math.pow(c.pop/332.6e6,.85))*1.5)));if(c.iso===MY)return T('Your coins')+' '+fc(S.coins)}catch(e){}return T('Country budget')+' '+fc(c.coins)})()+'</span><i>'+T('Army')+'</i><span>'+T(arm)+(ar60()?'، ':', ')+fmt(c.army)+' '+T('soldiers')+(ar60()?' (\u0643\u0644 \u0627\u0644\u0623\u0641\u0631\u0639)':' (all branches)')+'</span><i>'+T('Resources')+'</i><span>'+resLine(c)+'</span></div>'+
   '<div class="df d'+df.lv+'"><b>'+T('Difficulty')+': '+T(D.diffName[df.lv])+'</b><span class="st">'+stars+'</span></div><div style="font-size:11px;opacity:.85">'+T(D.diffNote[df.lv])+'</div>'+
   '<div class="rl"><b>'+T('Allies')+':</b> '+(nl(t.allies.slice(0,3))||T('none'))+'. <b>'+T('Rivals')+':</b> '+(nl(t.rivals.slice(0,3))||T('none'))+'.</div></div>'+
   '<div class="go"><div class="pb60" id="pbStart">'+(ar60()?'ابدأ بدور ':'Start as ')+arName(i)+'</div></div></div>';
  dos.classList.add('on');$('#app').classList.add('pick60');
  const b=dos.querySelector('.go');if(b)b.addEventListener('click',()=>loadFx(()=>{dos.classList.remove('on');$('#app').classList.remove('pick60');beginGame(i)}));
  const pb=$('#pickbar');pb.classList.add('hold60')}
const _sel=selectStart;
window.selectStart=selectStart=function(i){_sel(i);try{dossier(i);focus(i,C.camZoomSel)}catch(e){window.ERR60=''+e}};
const _ep=enterPick;
window.enterPick=enterPick=function(){_ep.apply(this,arguments);dos.classList.remove('on');$('#app').classList.add('pick60');const pb=$('#pickbar');pb.classList.remove('hold60')};
const _bg=beginGame;
window.beginGame=beginGame=function(){dos.classList.remove('on');$('#app').classList.remove('pick60');$('#pickbar').classList.remove('hold60');return _bg.apply(this,arguments)};
/* glow on the selected country */
const _pm=paintMap;
window.paintMap=paintMap=function(){_pm();try{document.querySelectorAll('path.cp.sel60').forEach(p=>p.classList.remove('sel60'));if(S.pick&&S.sel){const p=document.querySelector('.cp[data-i="'+S.sel+'"]');if(p){p.classList.add('sel60');p.setAttribute('fill-opacity','.25');p.style.fillOpacity='.25'}}}catch(e){}};
/* settings: reduced effects switch */
const _os=window.openSet22;
window.openSet22=function(){_os.apply(this,arguments);try{const body=document.querySelector('#f2 .dlg');if(!body||body.querySelector('#rf60'))return;
  const on=reduced();const w=el('div','','<div style="margin:10px 0 4px"><b>'+T('Visual effects')+'</b></div><div id="rf60" style="display:flex;gap:8px"><div class="btn '+(on?'teal':'green')+'" onclick="setReduce60(false);openSet22()">'+T('Full')+'</div><div class="btn '+(on?'green':'teal')+'" onclick="setReduce60(true);openSet22()">'+T('Reduced')+'</div></div><div style="font-size:11px;opacity:.75;margin-top:3px">'+T('Reduced turns off slow camera drift and heavy animation. Recommended for older phones.')+'</div>');
  const host=body.querySelector('.ibody,.itext,.sbody')||body;host.appendChild(w)}catch(e){}};
})();
