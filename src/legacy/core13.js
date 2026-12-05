// Phase 1.5: illustration assets loaded by id from assets/<folder>/<id>.webp. Missing files never break the game.
window.ASSETS13={base:'assets/',
// game building id -> asset id (add a row here when you add a building or a new image)
bld:{thermal:'thermal_plant',hydro:'hydro_plant',nuclear:'nuclear_plant',alt:'solar_farm',sawmill:'sawmill',concrete:'concrete_plant',derrick:'oil_derrick',iron:'iron_mine',rare:'rare_earth_factory',rubber:'rubber_factory',uranium:'uranium_mine',gold:'gold_mine',farm:'farm',water:'water_factory',armor:'arms_factory',barrel:'arms_factory',engine:'vehicle_factory',bakery:'bakery',foodproc:'food_processing',meat:'meat_plant',sugar:'sugar_mill',refinery:'refinery',bank:'bank',port:'port',shipyard:'shipyard',railhub:'rail_hub',lab:'research_lab',barracks:'barracks',airbase:'airbase',embassy:'embassy',premium:'premium',fish:'fish',salt:'salt'},
// type badge shown on catalog cards: symbol key per building id, ring colour per category
badge:{thermal:'flame',hydro:'drop',nuclear:'atom',alt:'sun',sawmill:'saw',concrete:'cube',derrick:'derrick',iron:'pick',rare:'gem',rubber:'ring',uranium:'rad',gold:'coin',premium:'star',farm:'wheat',fish:'fish',salt:'crystal',water:'drop',armor:'shield',barrel:'barrel',engine:'gear'},
ring:{p:'#2f7fb8',m:'#8a5a22',f:'#3f8f3a',w:'#9a3a2a'}};
function assetUrl13(folder,id,small){return ASSETS13.base+folder+'/'+id+(small?'_s':'')+'.webp'}
// generic image box: dark gradient placeholder until the file loads, removed again if the file is missing
function assetImg13(folder,id,o){o=o||{};const u=assetUrl13(folder,id,o.small);
 return '<div class="a13 '+(o.cls||'')+'"><img alt="" loading="lazy" decoding="async" src="'+u+'" onload="this.parentNode.classList.add(\'ok\')" onerror="this.remove()" style="object-fit:'+(o.fit||'cover')+'"></div>'}
(function(){const st=document.createElement('style');st.textContent='.a13{position:relative;width:100%;height:100%;background:linear-gradient(135deg,#1b2630,#2d3a3f 55%,#3a3226)}.a13 img{position:absolute;inset:0;width:100%;height:100%;opacity:0}.a13.ok img{opacity:1}.a13.ok{background:none}'
 +'.a13b{position:relative;width:100%;height:100%}.a13b>svg{width:100%!important;height:100%!important;display:block}.a13b>img{position:absolute;left:0;top:0;width:100%;height:100%;object-fit:contain;object-position:50% 100%;opacity:0;pointer-events:none}.a13b.ok>img{opacity:1}.a13b.ok>svg{visibility:hidden}'
 +'.tbadge{position:absolute;left:3px;top:20px;width:22px;height:22px;border-radius:50%;background:#f6ecd0;border:2px solid var(--rc,#8a5a22);box-shadow:0 1px 2px #0006;display:flex;align-items:center;justify-content:center;z-index:2}.tbadge svg{width:15px;height:15px}'
 +'.mth.bart,.mth .a13b{background:#e8dcc0}';document.head.appendChild(st)})();
// building art: the old drawing stays underneath and shows until the image has loaded (or if it is missing)
const _bArt13=bArt;
bArt=function(id,w,h){const base=_bArt13(id,w,h),a=ASSETS13.bld[id];if(!a)return base;
 return '<div class="a13b"'+'>'+base+'<img alt="" decoding="async" src="'+assetUrl13('buildings',a,w<150)+'" onload="var i=this,p=i.parentNode;(i.decode?i.decode():Promise.resolve()).then(function(){p.classList.add(\'ok\')},function(){p.classList.add(\'ok\')})" onerror="this.remove()"></div>'};
const BSYM13={flame:'<path d="M12 3c1 4 5 6 5 11a5 5 0 0 1-10 0c0-3 2-4 3-6 1 2 2 2 2 2 0-3 0-5 0-7z" fill="#d9531e"/>',
drop:'<path d="M12 3c3 5 6 8 6 12a6 6 0 0 1-12 0c0-4 3-7 6-12z" fill="#2f86c4"/>',
atom:'<g fill="none" stroke="#2f7fb8" stroke-width="1.8"><ellipse cx="12" cy="12" rx="9" ry="3.5"/><ellipse cx="12" cy="12" rx="9" ry="3.5" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9" ry="3.5" transform="rotate(120 12 12)"/></g><circle cx="12" cy="12" r="2" fill="#d9531e"/>',
sun:'<circle cx="12" cy="12" r="4.5" fill="#f2b82a"/><g stroke="#f2b82a" stroke-width="2" stroke-linecap="round"><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/></g>',
saw:'<circle cx="12" cy="12" r="6" fill="none" stroke="#7a5a2a" stroke-width="2.4" stroke-dasharray="2.2 1.6"/><circle cx="12" cy="12" r="1.6" fill="#7a5a2a"/>',
cube:'<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z" fill="#b8a98a" stroke="#6a5a3a" stroke-width="1.4"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9" fill="none" stroke="#6a5a3a" stroke-width="1.4"/>',
derrick:'<path d="M12 3L6 21M12 3l6 18M8.5 12h7M7.5 16h9" fill="none" stroke="#2a2a2a" stroke-width="2" stroke-linecap="round"/>',
pick:'<path d="M4 10c4-5 12-5 16 0M12 7v14" fill="none" stroke="#6a4a22" stroke-width="2.4" stroke-linecap="round"/>',
gem:'<path d="M12 20L3 9l4-5h10l4 5z" fill="#7a4fb0" stroke="#4a2f70" stroke-width="1.2"/>',
ring:'<circle cx="12" cy="12" r="7" fill="none" stroke="#2a2a2a" stroke-width="3.4"/>',
rad:'<circle cx="12" cy="12" r="9" fill="none" stroke="#6a9a1a" stroke-width="1.8"/><circle cx="12" cy="12" r="2.4" fill="#6a9a1a"/><g stroke="#6a9a1a" stroke-width="3" stroke-linecap="round"><path d="M12 5v3M5.9 15.5l2.6-1.5M18.1 15.5L15.5 14"/></g>',
coin:'<circle cx="12" cy="12" r="8.5" fill="#f2c24a" stroke="#8a6a10" stroke-width="1.4"/><circle cx="12" cy="12" r="5" fill="none" stroke="#8a6a10" stroke-width="1.4"/>',
star:'<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.3 6L12 16.4 6.6 19.4l1.3-6L3.4 9.3l6-.7z" fill="#e0a82a" stroke="#8a6a10" stroke-width="1"/>',
wheat:'<g fill="#d8a82a" stroke="#8a6a10" stroke-width=".8"><path d="M12 21V8" stroke-width="1.6"/><ellipse cx="9" cy="8" rx="2" ry="3.4" transform="rotate(-25 9 8)"/><ellipse cx="15" cy="8" rx="2" ry="3.4" transform="rotate(25 15 8)"/><ellipse cx="9" cy="13" rx="2" ry="3.4" transform="rotate(-25 9 13)"/><ellipse cx="15" cy="13" rx="2" ry="3.4" transform="rotate(25 15 13)"/><ellipse cx="12" cy="5" rx="1.8" ry="3"/></g>',
fish:'<ellipse cx="10.5" cy="12" rx="7" ry="4.2" fill="#4f9ac0"/><path d="M17 12l5-4v8z" fill="#4f9ac0"/><circle cx="7.5" cy="11" r=".9" fill="#fff"/>',
crystal:'<path d="M12 2l7 10-7 10-7-10z" fill="#d8e4ea" stroke="#6a8a9a" stroke-width="1.4"/><path d="M5 12h14M12 2v20" stroke="#6a8a9a" stroke-width="1"/>',
shield:'<path d="M12 3l7 3v6c0 5-3 8-7 9-4-1-7-4-7-9V6z" fill="#8a3a2a" stroke="#4a1a10" stroke-width="1.2"/>',
barrel:'<path d="M2 12h20" stroke="#3a3a3a" stroke-width="4.5" stroke-linecap="round"/><rect x="3" y="14" width="9" height="5" rx="1" fill="#6a6a6a"/>',
gear:'<circle cx="12" cy="12" r="5" fill="none" stroke="#4a4a4a" stroke-width="2.6"/><g stroke="#4a4a4a" stroke-width="3" stroke-linecap="round"><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/></g>'};
function badge13(id){const k=ASSETS13.badge[id],b=BYID[id];if(!k||!b)return '';
 return '<div class="tbadge" style="--rc:'+(ASSETS13.ring[b.cat]||'#8a5a22')+'"><svg viewBox="0 0 24 24">'+(BSYM13[k]||'')+'</svg></div>'}
const _rb13=renderBuild;renderBuild=function(){_rb13();try{document.querySelectorAll('.bcard').forEach(c=>{const m=/openBuildModal\('(\w+)'\)/.exec(c.getAttribute('onclick')||'');if(!m)return;const p=c.querySelector('.pcard2');if(p&&!p.querySelector('.tbadge'))p.insertAdjacentHTML('beforeend',badge13(m[1]))})}catch(e){}};
/* ---- Phase 1.5 fixes: sticky build buttons, deposit gate, compact catalog with scroll hint ---- */
(function(){const st=document.createElement('style');st.textContent=
 '.mdl>.sbody{flex:1;min-height:0;overflow-y:auto;padding:0 0 4px;touch-action:pan-y}.mdl>.mfoot{flex:none;padding:6px 10px 8px;background:linear-gradient(#d6c096cc,#d6c096);border-top:1px solid #b8912f66}'
 +'.btn.dis{filter:grayscale(1);opacity:.5;pointer-events:none}.nodep13{margin:4px 12px 6px;padding:6px 10px;border:1px solid #a84a3a;background:#f3d9cf;color:#7a2418;border-radius:5px;font-size:13px;line-height:1.25}'
 +'.bgrid{gap:6px}.pcard2 .bart{width:54%!important}.pcard2{padding:2px 4px 3px}.bchip{height:19px;margin-top:2px}.bname{margin-top:2px;min-height:0!important;line-height:1.1}.bcard .stk{line-height:13px;margin-top:1px}'
 +'.bwrap{position:relative}.bwrap .sbody{scrollbar-width:thin;scrollbar-color:#b8912f #0000}.bwrap .sbody::-webkit-scrollbar{width:7px}.bwrap .sbody::-webkit-scrollbar-thumb{background:#b8912f;border-radius:4px}.bwrap .sbody::-webkit-scrollbar-track{background:#6a4a1a22;border-radius:4px}'
 +'.shint{position:absolute;left:46px;right:10px;bottom:0;height:26px;pointer-events:none;display:flex;align-items:flex-end;justify-content:center;background:linear-gradient(#d6c0960,#d6c096e6);z-index:3}.shint.off{opacity:0}.shint svg{width:22px;height:14px;margin-bottom:2px;filter:drop-shadow(0 1px 1px #0005)}';
 document.head.appendChild(st)})();
const _rbm13=renderBM;renderBM=function(){_rbm13();try{const m=document.querySelector('#f2 .mdl');if(!m||m.querySelector(':scope>.sbody'))return;
 const bn=m.querySelector(':scope>.bn'),ft=m.querySelector(':scope>.mfoot');if(!bn||!ft)return;
 const wrap=document.createElement('div');wrap.className='sbody';let n=bn.nextSibling;while(n&&n!==ft){const nx=n.nextSibling;wrap.appendChild(n);n=nx}m.insertBefore(wrap,ft);
 const id=BM&&BM.id;if(id&&!hasDep12(id)){const dep=RNAME[BDEP10[id]]||BDEP10[id];
  const rows=wrap.querySelectorAll('.mrows .row');if(rows[0])rows[0].remove();
  wrap.insertAdjacentHTML('afterbegin','<div class="nodep13">Cannot build: your country has no '+dep+' deposit. Buy '+dep.toLowerCase()+' from other countries instead.</div>');
  ft.querySelectorAll('.btn').forEach(b=>{b.classList.add('dis');b.style.pointerEvents='auto';b.setAttribute('onclick',"toast('Cannot build: your country has no "+dep+" deposit')")})}
 }catch(e){}};
function shint13(){const w=document.querySelector('.bwrap');if(!w)return;const sb=w.querySelector('.sbody');if(!sb)return;let h=w.querySelector('.shint');
 if(!h){h=document.createElement('div');h.className='shint';h.innerHTML='<svg viewBox="0 0 22 14"><path d="M2 2l9 9 9-9" fill="none" stroke="#7a5a10" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';w.appendChild(h);sb.addEventListener('scroll',shint13)}
 const g=sb.firstElementChild,need=(g?g.offsetTop+g.offsetHeight:sb.scrollHeight)+4;h.classList.toggle('off',need-sb.scrollTop-sb.clientHeight<6)}
const _rb13b=renderBuild;renderBuild=function(){_rb13b();try{shint13();[60,250,700].forEach(t=>setTimeout(shint13,t))}catch(e){}};
