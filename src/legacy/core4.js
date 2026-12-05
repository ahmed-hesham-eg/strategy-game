/* ===== CORE 4: clearer icons, calm toast, day-1 hints, popup limiter ===== */
Object.assign(ICONS,{
rubber:'<path d="M16 4C8 4 3 9 3 16s5 12 13 12 13-5 13-12S24 4 16 4zm0 7a5 5 0 110 10 5 5 0 010-10z" fill="#3a3a3e" fill-rule="evenodd" stroke="#111" stroke-width="1.800"/><path d="M16 4v3M16 25v3M4 12l3 1M25 19l3 1M4 20l3-1M25 13l3-1M8 6l2 2M24 26l-2-2M24 6l-2 2M8 26l2-2" stroke="#7c7c84" stroke-width="1.400"/><circle cx="16" cy="16" r="2" fill="#9a9aa0"/>',
salt:'<path d="M9 12h14l-1 16H10z" fill="#e8f1f6" stroke="#4a5d68" stroke-width="2"/><path d="M8 12l1-4h14l1 4z" fill="#9aa7ae" stroke="#4a5d68" stroke-width="2"/><circle cx="13" cy="5" r="1" fill="#4a5d68"/><circle cx="16" cy="4" r="1" fill="#4a5d68"/><circle cx="19" cy="5" r="1" fill="#4a5d68"/><path d="M12 18h8M12 23h8" stroke="#b9c8d0" stroke-width="1.600"/>',
embassy:'<path d="M3 15l10-6 10 6z" fill="#e8e4dc" stroke="#4a4a52" stroke-width="2"/><path d="M5 16h3v10H5zM11.500 16h3v10h-3zM18 16h3v10h-3z" fill="#e8e4dc" stroke="#4a4a52" stroke-width="2"/><path d="M3 27h20" stroke="#4a4a52" stroke-width="2.200"/><path d="M26 28V3" stroke="#4a4a52" stroke-width="2"/><path d="M26.500 4h4v7h-4z" fill="#c0392b" stroke="#6a1a12" stroke-width="1.400"/>',
parl:'<path d="M5 14q0-9 11-9t11 9z" fill="#d8d4cc" stroke="#4a4a52" stroke-width="2"/><path d="M16 5V2" stroke="#4a4a52" stroke-width="2"/><path d="M4 15h24v3H4z" fill="#e8e4dc" stroke="#4a4a52" stroke-width="2"/><path d="M7 19h3v7H7zM14.500 19h3v7h-3zM22 19h3v7h-3z" fill="#e8e4dc" stroke="#4a4a52" stroke-width="2"/><path d="M3 27h26" stroke="#4a4a52" stroke-width="2.400"/>',
bank:'<path d="M3 12l13-8 13 8z" fill="#e8e4dc" stroke="#4a4a52" stroke-width="2"/><path d="M6 14h4v10H6zM22 14h4v10h-4z" fill="#e8e4dc" stroke="#4a4a52" stroke-width="2"/><circle cx="16" cy="19" r="5" fill="#f3c23a" stroke="#8a5a10" stroke-width="1.800"/><path d="M14 19h4M16 17v4" stroke="#8a5a10" stroke-width="1.400"/><path d="M3 26h26" stroke="#4a4a52" stroke-width="2.400"/>',
rocket:'<circle cx="16" cy="16" r="6" fill="#d9a066" stroke="#6a4a22" stroke-width="2"/><ellipse cx="16" cy="16" rx="13" ry="4" transform="rotate(-25 16 16)" fill="none" stroke="#5b6b8a" stroke-width="2"/><circle cx="26" cy="7" r="1.600" fill="#5b6b8a"/><circle cx="5" cy="25" r="1.200" fill="#5b6b8a"/>',
mega:'<path d="M4 12h6l10-6v20l-10-6H4z" fill="#f2b230" stroke="#7a5410" stroke-width="2"/><path d="M23 11q4 5 0 10M26 8q7 8 0 16" fill="none" stroke="#7a5410" stroke-width="2" stroke-linecap="round"/>'
});
(function(){const st=document.createElement('style');st.textContent=
'#toast{top:auto!important;bottom:50px!important;left:50%!important;max-width:42%!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:13px;padding:5px 12px;border-width:1px;background:#2b2531!important}'+
'#hint{position:absolute;left:50%;top:40px;transform:translateX(-50%);z-index:190;display:none;align-items:center;gap:10px;max-width:62%;background:#fdf6e3;color:#3b2f1c;border:2px solid #b8912f;border-radius:10px;padding:6px 10px;font-size:13px;line-height:1.3;box-shadow:0 2px 8px #0006}#hint.on{display:flex}#hint b{white-space:nowrap;background:#b8912f;color:#fff;border-radius:6px;padding:4px 10px;font-size:12px}';
document.head.appendChild(st)})();
/* toast: wait for the last one, stay longer, never stack */
(function(){const nb=document.createElement('div');nb.id='newsbar';nb.innerHTML='<span></span>';const bot=document.getElementById('bot');bot.parentNode.insertBefore(nb,bot);
 const st=document.createElement('style');st.textContent='#newsbar{flex:none;height:24px;display:flex;align-items:flex-start;padding-top:3px!important;box-sizing:border-box;justify-content:center;background:#1b1620;border-top:1px solid #c9a24a;z-index:95;position:relative;padding:0 10px}#newsbar span{color:#f1dc8c;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;opacity:.0;transition:opacity .4s}#newsbar span.on{opacity:1}#toast{display:none!important}#app.fullmode #toast{display:block!important;position:fixed;left:50%;top:44px;transform:translateX(-50%);z-index:120}#app.fullmode #newsbar,#app.picking #newsbar{display:none!important}';document.head.appendChild(st)})();
toast=function(t){const e=document.querySelector('#newsbar span');if(e){e.textContent=t;e.classList.add('on')}const t2=document.getElementById('toast');if(t2){t2.textContent=t;t2.classList.add('on')}clearTimeout(toastT);toastT=setTimeout(()=>{if(e)e.classList.remove('on');if(t2)t2.classList.remove('on')},4200)};
/* popup limiter: none in the first 20 days, then at most one per 6 days */
(function(){const p0=popup;popup=function(t,b,btn){const d=S.day||0;if(d<20||(S._lastPop!=null&&d-S._lastPop<6)){note(t+'.');return}if(IMP.test(t)&&!evOpen())S._lastPop=d;p0(t,b,btn)}})();
/* day-1 hints */
function hb(id){if(!S._hb)S._hb={};const cur=(S.bcnt[id]||0)+(S.bq[id]||0);if(S._hb[id]===undefined)S._hb[id]=cur;return cur-S._hb[id]}
function pwNeed(){try{const s=surplus();if(s>=0)return 0;return Math.max(1,Math.ceil(-s/(BYID.thermal.elec||1)))}catch(e){return 0}}
function hn(a){try{const m=(S.mAct||[]).find(x=>x&&x.a===a)||MCAT().find(x=>x.a===a);if(m&&m.n)return m.n}catch(e){}return S.s>.5?4:2}
function need50(i){try{const id=i===0?'thermal':i===1?'farm':null;if(!id)return'';const c=BYID[id].cost,m=[];for(const r in c)if((r==='coins'?S.coins:S.res[r]||0)<c[r])m.push(fmt(c[r])+' '+(RNAME[r]||r));return m.length?' You need '+m.join(' and ')+' for one. Buy it in Trade, or build a Concrete Plant or Iron Mine first.':''}catch(e){return''}}
const HINTS=[
 ['Start with power. Open Build (factory icon, bottom bar) and build 2 Thermal Power Plants.',()=>hb('thermal')>=hn('thermal')],
 ['Next, people need food. Build 2 Farms the same way.',()=>hb('farm')>=hn('farm')],
 ['Open Missions (checklist icon, bottom left). It lists your next step and its reward.',()=>S._qopen],
 ['Press play (bottom right) to let time run. The slow speed is fine. Pause any time.',()=>S.day>=2],
 ['Wait for buildings to finish. Embassies and deals come later, when your neighbours trust you.',()=>S.day>=6]];
(function(){const d=document.createElement('div');d.id='hint';(document.getElementById('app')||document.body).appendChild(d);
 const oq=openQuests;openQuests=function(){if(typeof S!=='undefined')S._qopen=1;return oq.apply(this,arguments)};
 d.innerHTML='<span></span><b onclick="hintNext()">Got it</b>';
 window.hintNext=function(){if(typeof S!=='undefined'){const i=S.hi||0;if(HINTS[i]&&HINTS[i][1]())S.hi=i+1;else{S._hz=S.day||0;S._hd=i}}hintTick()};
 window.hintTick=function(){try{if(typeof S==='undefined'||!S.bcnt||S.pick||(S.day||0)>14||S.hoff){d.classList.remove('on');return}hb('thermal');hb('farm');const i=S.hi||0;if(i>=HINTS.length||S._hd===i||(S._hz!=null&&(S.day||0)<=S._hz&&!HINTS[i][1]())){d.classList.remove('on');return}
  if(HINTS[i][1]()){S.hi=i+1;S._hz=null;return hintTick()}
  if(F1.style.display==='block'||FL.style.display==='block'||F2.style.display==='block'||(typeof evOpen==='function'&&evOpen())||document.getElementById('start').style.display==='block'){d.classList.remove('on');return}
  d.firstChild.textContent=(function(t){try{const g=hn;return t.replace(/build 2 Thermal Power Plants/,'build '+g('thermal')+(g('thermal')===1?' Thermal Power Plant':' Thermal Power Plants')).replace(/Build 2 Farms/,'Build '+g('farm')+' Farms')}catch(e){return t}})(HINTS[i][0])+need50(i);d.classList.add('on')}catch(e){}};
 setInterval(hintTick,1200)})();
wnews=function(t){S.log.unshift({d:S.day,t});if(S.log.length>40)S.log.pop();const e=document.querySelector('#newsbar span');e.textContent='Day '+S.day+': '+t;e.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>e.classList.remove('on'),6000)};
(function(){const st=document.createElement('style');st.textContent='#wtick{display:none!important}';document.head.appendChild(st)})();
Object.assign(ICONS,{
tasks:'<rect x="6" y="4" width="20" height="25" rx="3" fill="#f4ecd6" stroke="#5b4a22" stroke-width="2"/><rect x="11" y="2" width="10" height="5" rx="2" fill="#b8912f" stroke="#5b4a22" stroke-width="1.600"/><path d="M9.500 13l2 2 3.500-4M9.500 20l2 2 3.500-4" fill="none" stroke="#2e7d32" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M17 13h6M17 20h6" stroke="#8a7a52" stroke-width="2" stroke-linecap="round"/>',
state:'<path d="M3 13h26v14H3z" fill="#7a5a2a" stroke="#3a2a10" stroke-width="2"/><path d="M11 13V9a2 2 0 012-2h6a2 2 0 012 2v4" fill="none" stroke="#3a2a10" stroke-width="2"/><path d="M3 19h26" stroke="#3a2a10" stroke-width="1.600"/><rect x="13" y="17" width="6" height="5" rx="1" fill="#f3c23a" stroke="#3a2a10" stroke-width="1.400"/>'});
[['#bl [onclick="openQuests()"]','tasks'],['#hudl [onclick="openNation()"]','state']].forEach(p=>{const b=document.querySelector(p[0]);const sv=b&&b.querySelector('svg');if(sv)sv.innerHTML=ICONS[p[1]]});
