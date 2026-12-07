/*bld*/window.__B=(window.__B||[]);window.__B.push('ma3b.js@20261208130000');/*bld*/
/* ma3b.js (lane ma3b): four MA 3 screens built as parity, own art, own module.
   1 Laws grid + select dialog, 2 Government offices + hire dialog + pip service,
   3 Rankings list (Military Power), 4 Trade history.
   Rule: reproduce what the shots show, stub what they do not. Every stub carries PLACEHOLDER.
   State lives in S.ma3b and is created on first use, so old saves load untouched. */
(function(){
if(window.MA3B)return;
var MB=window.MA3B={};
function $q(s,r){return(r||document).querySelector(s)}
function st(){if(!S.ma3b)S.ma3b={laws:[],off:{},svc:{pips:10,set:0},th:[]};var m=S.ma3b;if(!m.laws)m.laws=[];if(!m.off)m.off={};if(!m.svc)m.svc={pips:10,set:0};if(!m.th)m.th=[];return m}
function K(n){return typeof fmt==='function'?fmt(n):String(Math.round(n))}
function C(n){return Math.round(n).toLocaleString('en-US')}
function mdy(day){var d=new Date(Date.UTC(2025,10,24+day));function z(n){return(n<10?'0':'')+n}return z(d.getUTCMonth()+1)+'-'+z(d.getUTCDate())+'-'+d.getUTCFullYear()}
function say(t){try{toast(t)}catch(e){}}

/* ---------------- styles ---------------- */
var css=''
+'#mb3{position:absolute;inset:0;z-index:88;display:none}#mb3.on{display:block}'
+'#mb3 .mbs{position:absolute;inset:0;background:#0005}'
+'#mb3 .mbp{position:absolute;left:8px;top:8px;bottom:8px;right:56px;background:linear-gradient(180deg,#e8d7b0,#d6c096);border:3px solid #b8912f;border-color:#d9b24f #8a6a1c #8a6a1c #d9b24f;border-radius:10px;box-shadow:0 0 0 1px #4a3410,inset 0 0 0 1px #fff3b8,inset 0 0 40px #8a5a1a66,0 10px 24px #000b;color:#4a3a1a;font-size:12px;overflow-y:auto;overflow-x:hidden;scrollbar-width:thin;scrollbar-color:#2f7471 #c9b27a}'
+'#mb3 .mbp::-webkit-scrollbar{width:9px}#mb3 .mbp::-webkit-scrollbar-thumb{background:#2f7471;border-radius:5px}#mb3 .mbp::-webkit-scrollbar-track{background:#c9b27a}'
/* the close button stays above an open dialog (.mbd is z-index 3 and is appended last), so the player
   always has a way out of a law/office dialog even when the dialog covers the panel. */
+'#mb3 .mbb{z-index:6}'
+'#mb3 .mbb{position:absolute;right:8px;top:12px;width:40px;height:40px;border-radius:50%;background:radial-gradient(#3f8a72,#1e5442);border:3px solid #c9a24a;box-shadow:0 0 0 1px #1a2e26,0 2px 4px #000a;display:flex;align-items:center;justify-content:center;color:#f6ead0;cursor:pointer}'
+'.mbt{display:flex;align-items:center;justify-content:center;gap:6px;min-height:24px;padding:2px 6px;background:linear-gradient(#4a9b98,#2f7471 55%,#1b5352);border-top:1px solid #bfe6e0;border-bottom:3px solid #164a4a;color:#fff;font-size:12px;text-shadow:0 1px 2px #0008;text-align:center;line-height:1.15}'
+'.mbg{display:grid;grid-template-columns:1fr 1fr;gap:0}'
+'.mbl{display:flex;gap:5px;align-items:center;padding:6px 5px;border-bottom:2px solid #b8912f88;cursor:pointer;min-width:0}.mbl:nth-child(odd){border-right:1px solid #b8912f66}'
+'.mbl .art{flex:none;width:clamp(44px,18vw,84px);height:clamp(44px,18vw,84px);position:relative}.mbl .art svg{width:100%;height:100%;display:block}'
+'.mbl .tx{min-width:0;font-size:11px;line-height:1.25}.mbl .tx div{margin:0 0 3px}'
+'.g{color:#1f7a2e;font-weight:700}.r{color:#b3261e;font-weight:700}.n{color:#6b6b60;font-weight:700}.mr{color:#7a1f1f;font-weight:700}'
+'.mbo{border:2px solid #8a6a1c;border-radius:5px;margin:4px;background:#f1e4c2;overflow:hidden;min-width:0;position:relative}'
+'.mbo .ban{position:relative;height:clamp(70px,20vw,72px)}.mbo .ban svg{width:100%;height:100%;display:block}'
+'.mbo .mbt{font-size:11px;min-height:26px;position:relative;padding-right:22px}.mbo .ii{position:absolute;right:3px;top:50%;margin-top:-8px;width:16px;height:16px;border-radius:50%;background:#e8d7b0;color:#1b5352;font-size:11px;font-weight:800;display:flex;align-items:center;justify-content:center;cursor:pointer}'
+'.mbo .pt{position:absolute;right:4px;bottom:4px;width:clamp(34px,11vw,52px);height:clamp(42px,13vw,62px);border:2px solid #8a6a1c;border-radius:3px;background:#2a3a3a;overflow:hidden;cursor:pointer}.mbo .pt svg{width:100%;height:100%;display:block}'
+'.mbo .hm{position:absolute;right:calc(clamp(34px,11vw,52px) + 8px);bottom:4px;width:26px;height:26px;border-radius:4px;background:linear-gradient(#3f8a72,#245443);border:2px solid #6fb2a0;display:flex;align-items:center;justify-content:center;cursor:pointer}.mbo .hm svg{width:18px;height:18px}'
+'.mbo .hi{position:absolute;left:4px;bottom:3px;right:calc(clamp(34px,11vw,52px) + 40px);font-size:10px;line-height:1.2;color:#fff;text-shadow:0 1px 2px #000}'
+'.mbo.wide{grid-column:1/3}.mbo.wide .ban{height:56px}.mbo .hi{font-size:9px}.mbo .chip{display:flex;align-items:center;justify-content:center;gap:4px;margin:4px auto;width:max-content;padding:2px 10px;border-radius:10px;background:#2f7471;color:#fff;font-weight:700;font-size:12px}'
+'.mbo .piplab{text-align:center;font-size:11px;font-weight:700;color:#3a4a2a;padding:0 0 2px}.mbo .piplab b{color:#1b5352;font-size:13px}.mbo .pips{max-width:640px;margin:0 auto;display:flex;flex-wrap:nowrap;justify-content:center;gap:3px;padding:0 6px 6px}.mbo .pips i{flex:1 1 0;max-width:26px;aspect-ratio:1;min-height:0;background:#1b4a4a;border:1px solid #0e2e2e;cursor:pointer}.mbo .pips i.f{background:linear-gradient(#f0c050,#b8802a);border-color:#8a6a1c}.mbo .pips i.cur{outline:2px solid #f6dc8a;outline-offset:1px}.mbo .pips.dim i.f{opacity:.45}.mbo .pipoff{display:inline-flex;align-items:center;justify-content:center;min-width:64px;height:40px;margin:0 0 8px;border-radius:7px;border:2px solid #6fb2a0;background:linear-gradient(#3f8a72,#245443);color:#fff;font-size:13px;cursor:pointer}.mbo .pips i.f{background:#e8a92a;border-color:#8a5a0e}'
+'.mbd{position:absolute;inset:0;background:#0007;display:flex;align-items:center;justify-content:center;padding:8px;z-index:3}'
+'.mbd .dg{position:relative;width:min(420px,100%);max-height:100%;display:flex;flex-direction:column;background:linear-gradient(180deg,#e8d7b0,#d6c096);border:3px solid #b8912f;border-radius:8px;box-shadow:0 10px 24px #000b,inset 0 0 40px #8a5a1a66;color:#4a3a1a;overflow:hidden}'
+'.mbd .dg .bd{overflow-y:auto;padding:6px}.mbd .ft{display:flex;gap:8px;justify-content:center;padding:6px}'
+'.mbd .b,.thb .b{display:inline-flex;align-items:center;justify-content:center;gap:5px;min-width:96px;height:40px;border-radius:7px;font-size:15px;color:#fff;cursor:pointer;border:3px solid #6fb2a0;background:linear-gradient(#3f8a72,#245443);box-shadow:0 0 0 2px #1a2e26;text-shadow:0 1px 2px #0008;padding:0 12px}'
+'.mbd .b.gold,.thb .b.gold{background:linear-gradient(#f0c050,#b8802a);border-color:#f6dc8a}.mbd .b.off{filter:grayscale(1);opacity:.55;pointer-events:none}'
+'.mbd .cost{display:flex;align-items:center;justify-content:center;gap:8px;margin:6px 0;font-size:15px;font-weight:700}.mbd .cost .pl{width:26px;height:26px;border-radius:5px;background:#2f7471;color:#fff;display:flex;align-items:center;justify-content:center;font-size:18px;opacity:.6}'
+'.tier{display:flex;gap:8px;align-items:center;padding:6px;border-bottom:2px solid #b8912f88}.tier .tp{position:relative;flex:none;width:52px;height:60px;border:2px solid #8a6a1c;border-radius:3px;overflow:hidden;background:#2a3a3a}.tier .tp svg{width:100%;height:100%;display:block}'
+'.tier .rn{position:absolute;left:0;top:0;min-width:18px;height:18px;padding:0 3px;font-size:11px;font-weight:800;color:#fff;display:flex;align-items:center;justify-content:center;border-bottom-right-radius:6px}'
+'.tier .tm{flex:1;min-width:0;font-size:12px;line-height:1.3}'
+'.mbh{display:flex;justify-content:space-between;align-items:center;gap:6px;min-height:28px;padding:3px 10px;background:linear-gradient(#4a9b98,#2f7471 55%,#1b5352);border-bottom:3px solid #164a4a;color:#fff;font-size:12px;position:sticky;top:0;z-index:2}'
+'.mbr{display:flex;align-items:center;gap:8px;padding:5px 8px;border-bottom:1px solid #b8912f77;min-height:36px}.mbr .nm{flex:1;min-width:0;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.mbr .nv{font-size:13px;font-weight:700;min-width:64px;text-align:right}.mbr.me{background:#f6e3a655;font-weight:800}'
+'.mbx{flex:none;width:30px;height:30px;border-radius:4px;background:linear-gradient(#3f8a72,#245443);border:2px solid #6fb2a0;display:flex;align-items:center;justify-content:center;cursor:pointer}.mbx svg{width:18px;height:18px}.mbx.dis{opacity:.35;pointer-events:none}'
+'.thn{text-align:center;padding:8px 10px 4px;font-size:12px}.thb{display:flex;gap:6px;padding:4px 8px 8px}.thb .b{flex:1;min-width:0;height:40px;font-size:13px;padding:0 4px;white-space:nowrap}'
+'.thh,.thr{display:grid;grid-template-columns:1.5fr 1fr 1fr .7fr;align-items:center;gap:4px;padding:4px 8px}.thh{background:linear-gradient(#4a9b98,#2f7471);color:#fff;font-size:12px}.thr{border-bottom:1px solid #b8912f77;min-height:40px;font-size:12px}'
+'.thr .dc{display:flex;flex-direction:column;gap:2px}.thr .dc b{font-size:12px}.thr .pg{height:4px;background:#8a8a7a;border-radius:2px;overflow:hidden;width:100%}.thr .pg i{display:block;height:100%;background:#2fa64a}.thr .pl{width:22px;height:22px;border-radius:4px;background:linear-gradient(#3f8a72,#245443);border:2px solid #6fb2a0;color:#fff;font-size:10px;display:flex;align-items:center;justify-content:center;cursor:pointer;flex:none}'
+'.thf{text-align:center;padding:4px;background:linear-gradient(#4a9b98,#2f7471);color:#fff;font-size:12px;margin-top:6px;cursor:default}'
+'.ctr{display:inline-flex;gap:6px;align-items:center;flex-wrap:wrap}'
+'.mbq{display:flex;gap:6px;padding:6px 8px;flex-wrap:wrap}.mbq .b{flex:1 1 0;min-width:0;height:40px;font-size:12px;padding:0 2px;white-space:nowrap;display:inline-flex;align-items:center;justify-content:center;border-radius:6px;border:2px solid #6fb2a0;background:linear-gradient(#3f8a72,#245443);color:#fff;cursor:pointer;text-shadow:0 1px 2px #0008}';
var sty=document.createElement('style');sty.textContent=css;document.head.appendChild(sty);

/* ---------------- frame ---------------- */
var root=document.createElement('div');root.id='mb3';root.innerHTML='<div class="mbs"></div><div class="mbp" id="mbp"></div><div class="mbb" id="mbb">'+(typeof ic==='function'?ic('x',18):'x')+'</div>';
(document.getElementById('app')||document.body).appendChild(root);
var panel=$q('#mbp',root),cur=null;
function close(){root.classList.remove('on');panel.innerHTML='';cur=null;var d=$q('.mbd',root);if(d)d.remove()}
function open(name,html){cur=name;panel.innerHTML=html;root.classList.add('on');panel.scrollTop=0;undialog();try{closeModal()}catch(e){}}
$q('#mbb',root).addEventListener('click',function(){var d=$q('.mbd',root);if(d){d.remove();return}close()});
$q('.mbs',root).addEventListener('click',function(){var d=$q('.mbd',root);if(d){d.remove();return}close()});
function dialog(inner){var d=$q('.mbd',root);if(d)d.remove();d=document.createElement('div');d.className='mbd';d.innerHTML='<div class="dg">'+inner+'</div>';d.addEventListener('click',function(e){if(e.target===d)d.remove()});root.appendChild(d);return d}
function undialog(){var d=$q('.mbd',root);if(d)d.remove()}
MB.close=close;MB.open=open;
/* Escape backs out one level: the open dialog first, then the panel. Caught on the way down so it
   cannot fall through to the game's own Escape handler, which closed the Government window underneath
   and left this panel and its backdrop standing (the Laws trap). */
document.addEventListener('keydown',function(e){
 if(e.key!=='Escape'||!root.classList.contains('on'))return;
 var d=$q('.mbd',root);
 if(d)d.remove();else close();
 e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
},true);

/* ---------------- art (own, drawn here) ---------------- */
function tile(bg1,bg2,inner){return '<svg viewBox="0 0 90 90"><rect x="2" y="2" width="86" height="86" rx="10" fill="'+bg1+'" stroke="#6b4a12" stroke-width="2"/><rect x="6" y="6" width="78" height="78" rx="8" fill="'+bg2+'" opacity=".55"/>'+inner+'</svg>'}
function arrow(col){return '<path d="M16 76c10 10 38 10 52 -4" fill="none" stroke="'+col+'" stroke-width="5" stroke-linecap="round"/><path d="M62 62l10 8-13 5z" fill="'+col+'"/>'}
var G_='#2fa64a',R_='#c8372a',T_='#2a9aa0';
var GL={
 chest:'<rect x="20" y="30" width="46" height="28" rx="4" fill="#8a5a22" stroke="#3a2408" stroke-width="2"/><rect x="20" y="30" width="46" height="9" rx="4" fill="#a8742e" stroke="#3a2408" stroke-width="2"/><circle cx="58" cy="26" r="9" fill="#f0c43a" stroke="#7a5a0a" stroke-width="2"/><path d="M58 21v10M54 26h8" stroke="#7a5a0a" stroke-width="2"/>',
 plaque:'<rect x="18" y="16" width="54" height="42" rx="4" fill="#9a6a2c" stroke="#3a2408" stroke-width="2"/><circle cx="45" cy="37" r="14" fill="none" stroke="#f4e8c0" stroke-width="3"/><path d="M45 23v28M45 37l-10 10M45 37l10 10" stroke="#f4e8c0" stroke-width="3" stroke-linecap="round"/>',
 crate:'<rect x="14" y="32" width="38" height="28" fill="#a8742e" stroke="#3a2408" stroke-width="2"/><path d="M14 32l38 28M52 32L14 60" stroke="#3a2408" stroke-width="2"/><circle cx="62" cy="30" r="10" fill="#f0c43a" stroke="#7a5a0a" stroke-width="2"/><path d="M58 30h8" stroke="#7a5a0a" stroke-width="2.4"/>',
 angry:'<circle cx="45" cy="38" r="22" fill="#f2c23a" stroke="#7a5a0a" stroke-width="2.4"/><path d="M31 30l12 6M59 30l-12 6" stroke="#4a1a0a" stroke-width="3.4" stroke-linecap="round"/><circle cx="36" cy="40" r="3" fill="#4a1a0a"/><circle cx="54" cy="40" r="3" fill="#4a1a0a"/><path d="M34 54q11-8 22 0" fill="none" stroke="#4a1a0a" stroke-width="3" stroke-linecap="round"/>',
 wall:'<g fill="#b8523a" stroke="#4a1a0a" stroke-width="1.8"><rect x="12" y="22" width="22" height="12"/><rect x="34" y="22" width="22" height="12"/><rect x="56" y="22" width="20" height="12"/><rect x="22" y="34" width="22" height="12"/><rect x="44" y="34" width="22" height="12"/><rect x="12" y="46" width="22" height="12"/><rect x="34" y="46" width="22" height="12"/></g><path d="M58 60l14-6 4 8-14 6z" fill="#c8c8c0" stroke="#3a3a3a" stroke-width="2"/>',
 pram:'<path d="M20 36h38a16 16 0 01-16 20H32a12 12 0 01-12-20z" fill="#d46a8a" stroke="#5a1a30" stroke-width="2"/><path d="M58 36c0-10-8-16-18-16" fill="none" stroke="#5a1a30" stroke-width="3"/><circle cx="28" cy="62" r="6" fill="#444" stroke="#111" stroke-width="2"/><circle cx="52" cy="62" r="6" fill="#444" stroke="#111" stroke-width="2"/>',
 gear:'<circle cx="45" cy="40" r="17" fill="#8a9298" stroke="#2a2e32" stroke-width="2.4"/><g stroke="#2a2e32" stroke-width="2.4" fill="#8a9298"><rect x="41" y="16" width="8" height="10"/><rect x="41" y="54" width="8" height="10"/><rect x="21" y="36" width="10" height="8"/><rect x="59" y="36" width="10" height="8"/></g><circle cx="45" cy="40" r="6" fill="#d8d8cc" stroke="#2a2e32" stroke-width="2"/>',
 vest:'<path d="M26 22l12 6h14l12-6 6 12-8 6v22H28V40l-8-6z" fill="#5a6a48" stroke="#1a2412" stroke-width="2.2"/><path d="M38 28v32M52 28v32" stroke="#1a2412" stroke-width="2"/>',
 wings:'<path d="M45 20l8 12H37z" fill="#e8c24a" stroke="#6a4a0a" stroke-width="2"/><path d="M12 36c14-2 24 2 33 14-8-2-18-2-33-14zM78 36c-14-2-24 2-33 14 8-2 18-2 33-14z" fill="#d8dce0" stroke="#3a3e44" stroke-width="2"/>',
 cuffs:'<circle cx="32" cy="46" r="13" fill="none" stroke="#9aa0a8" stroke-width="5"/><circle cx="58" cy="46" r="13" fill="none" stroke="#9aa0a8" stroke-width="5"/><path d="M44 36h2" stroke="#9aa0a8" stroke-width="5"/><circle cx="32" cy="46" r="13" fill="none" stroke="#2a2e32" stroke-width="1.2"/>',
 gas:'<circle cx="45" cy="36" r="17" fill="#5a6a48" stroke="#1a2412" stroke-width="2.2"/><circle cx="37" cy="34" r="6" fill="#bfe6e0" stroke="#1a2412" stroke-width="2"/><circle cx="53" cy="34" r="6" fill="#bfe6e0" stroke="#1a2412" stroke-width="2"/><rect x="39" y="44" width="12" height="14" rx="3" fill="#3a4430" stroke="#1a2412" stroke-width="2"/>',
 dozer:'<rect x="24" y="30" width="30" height="18" fill="#e8b02a" stroke="#4a3208" stroke-width="2.2"/><rect x="40" y="20" width="14" height="12" fill="#e8b02a" stroke="#4a3208" stroke-width="2.2"/><path d="M60 26v26l-6 4V26z" fill="#9aa0a8" stroke="#2a2e32" stroke-width="2"/><rect x="18" y="48" width="40" height="10" rx="5" fill="#333" stroke="#111" stroke-width="2"/>'};
function lawArt(g,bg,arr){return tile(bg[0],bg[1],GL[g]+(arr?arrow(arr):''))}

/* ---------------- 1. LAWS ---------------- */
/* PLACEHOLDER: names other than Full Mobilization and Flourishing Export Trade, and every cost other than those two, are ours (not on a shot). */
var LAWS=[
 {id:'export',n:'Flourishing Export Trade',art:'chest',bg:['#3a7a6a','#2a5a52'],arr:G_,fam:'trade',cost:300000,L:[['+20% to base selling price','g'],['+20% to base purchase price','r']],fx:{sell:.2,buy:.2}},
 {id:'peace',n:'Green Peace',art:'plaque',bg:['#6a8a4a','#4a6a32'],arr:R_,fam:'prod',cost:100000,L:[['+15% to the amount of food and resources produced','g'],['-20% to military goods production volume','r']],fx:{res:.15,mil:-.2}},
 {id:'cheap',n:'Open Market',art:'crate',bg:['#4a7a9a','#325a7a'],arr:T_,fam:'trade',cost:250000,L:[['-20% to base purchase price','g'],['-20% to base selling price','r']],fx:{sell:-.2,buy:-.2}},
 {id:'angry',n:'Hard Line',art:'angry',bg:['#8a5a3a','#6a3a22'],arr:G_,fam:'rel',cost:120000,L:[['International relations with all states improve by 0.015% per day','g'],['+10% chance of attack','r']],fx:{rel:.015,atk:.1}},
 {id:'wall',n:'Builders Decree',art:'wall',bg:['#7a4a3a','#5a3228'],arr:R_,fam:'build',cost:150000,L:[['Factory and mine construction time is reduced by 15%','g'],['-30% to military goods production volume','r']],fx:{cons:.15,mil:-.3}},
 {id:'pram',n:'Population Brake',art:'pram',bg:['#7a6a8a','#5a4a6a'],arr:null,fam:'birth',cost:60000,L:[['While the law is in effect, the birth rate will not exceed the death rate','n']],fx:{birth:1}},
 {id:'mil5',n:'War Footing I',art:'gear',bg:['#5a6a6a','#3a4a4a'],arr:null,fam:'mil',cost:50000,L:[['Military goods production speed +5%','g'],['Resource and food production speed -5%','r']],fx:{mil:.05,res:-.05}},
 {id:'mil15',n:'War Footing II',art:'vest',bg:['#5a6a4a','#3a4a32'],arr:null,fam:'mil',cost:90000,L:[['Military goods production speed +15%','g'],['Resource and food production speed -20%','r']],fx:{mil:.15,res:-.2}},
 {id:'mil25',n:'War Footing III',art:'wings',bg:['#4a5a7a','#324262'],arr:null,fam:'mil',cost:130000,L:[['Military goods production speed +25%','g'],['Resource and food production speed -30%','r']],fx:{mil:.25,res:-.3}},
 {id:'cuffs',n:'Iron Order',art:'cuffs',bg:['#6a6a6a','#4a4a4a'],arr:null,fam:'order',cost:160000,L:[["The president's ratings go up +100%",'g'],['The population will decrease by -3%','r']],fx:{appr:1,pop:-.03}},
 {id:'mil45',n:'War Footing IV',art:'gas',bg:['#5a6a3a','#3a4a22'],arr:null,fam:'mil',cost:170000,L:[['Military goods production speed +45%','g'],['Resource and food production speed -50%','r']],fx:{mil:.45,res:-.5}},
 {id:'mil50',n:'Full Mobilization',art:'dozer',bg:['#8a7a3a','#6a5a22'],arr:null,fam:'mil',cost:200000,L:[['Military goods production speed +50%','g'],['Resource and food production speed -60%','r']],fx:{mil:.5,res:-.6}}
];
MB.LAWS=LAWS;
function lawById(i){for(var k=0;k<LAWS.length;k++)if(LAWS[k].id===i)return LAWS[k]}
function lawActive(id){var a=st().laws;for(var i=0;i<a.length;i++)if(a[i].id===id&&a[i].e>S.day)return a[i]}
MB.mod=function(k){var t=0;st().laws.forEach(function(a){var l=lawById(a.id);if(l&&l.fx&&a.e>S.day&&l.fx[k])t+=l.fx[k]});return t};
MB.off=function(k){var h=st().off[k];return h&&h.pct?h.pct/100:0};
function openLaws(){
 var h='<div class="mbt" style="margin:6px 6px 0">Laws</div><div class="mbg">';
 LAWS.forEach(function(l,i){
  h+='<div class="mbl" onclick="MA3B.lawDlg('+i+')"><div class="art">'+lawArt(l.art,l.bg,l.arr)+'</div><div class="tx">'+l.L.map(function(x){return '<div class="'+x[1]+'">'+x[0]+'</div>'}).join('')+'</div></div>'});
 open('laws',h+'</div>')}
MB.openLaws=openLaws;
MB.lawDlg=function(i){
 var l=LAWS[i],have=S.coins,ok=have>=l.cost;
 var cost=ok?'<span>'+K(l.cost)+'</span>':'<span class="r">'+K(have)+' -'+K(l.cost)+'</span>';
 /* PLACEHOLDER: the + stepper is shown and inert; what it increments is not on any shot (L1, L5). */
 dialog('<div class="mbt" style="margin:6px">'+l.n+'</div><div class="bd"><div style="display:flex;gap:10px;align-items:center;justify-content:center"><div style="width:84px;height:84px">'+lawArt(l.art,l.bg,null)+'</div></div>'
  +'<div class="cost">'+(typeof ic==='function'?ic('coin',20):'')+cost+'<span class="pl">+</span></div>'
  +'<div style="text-align:center;font-size:13px">'+l.L.map(function(x){return '<div class="mr">'+x[0]+'</div>'}).join('')+'</div></div>'
  +'<div class="ft"><div class="b" onclick="MA3B.undialog()">Cancel</div><div class="b gold" onclick="MA3B.lawBuy('+i+')">'+(typeof ic==='function'?ic('clock',16):'')+' Select 365 d.</div></div>')};
MB.undialog=undialog;
MB.lawBuy=function(i){
 var l=LAWS[i];
 if(S.coins<l.cost){say('Not enough coins');return} /* PLACEHOLDER: refusal on a red cost line is not on a shot (L1). */
 S.coins-=l.cost;
 var m=st();m.laws=m.laws.filter(function(a){var o=lawById(a.id);return a.e>S.day&&!(o&&o.fam===l.fam)}); /* PLACEHOLDER: one law per family replaces the old one (L3). */
 m.laws.push({id:l.id,s:S.day,e:S.day+365});
 if(l.fx&&l.fx.pop)S.pop=Math.round(S.pop*(1+l.fx.pop)); /* Iron Order: the one-time population cut */
 undialog();try{updHUD()}catch(e){}
 say(l.n+' is in effect for 365 days')};

/* ---------------- 2. OFFICES ---------------- */
var HAM='<svg viewBox="0 0 24 24"><path d="M3 18l9-9 3 3-9 9z" fill="#cfd4d8" stroke="#1a2e26" stroke-width="1.4"/><rect x="11" y="3" width="10" height="6" rx="1" transform="rotate(45 16 6)" fill="#e8c24a" stroke="#1a2e26" stroke-width="1.4"/></svg>';
function emb(k){var e={
 house:'<path d="M20 60V38l14-10 14 10v22z" fill="#c8a878"/><path d="M60 60V30l12-8 12 8v30z" fill="#a88858"/>',
 bolt:'<path d="M40 14l-14 30h10l-6 22 22-30H40l8-22z" fill="#f4d23a" stroke="#7a5a0a" stroke-width="1.5"/>',
 crane:'<path d="M26 66V18h4v48zM26 20h46v4H26zM66 24v16" stroke="#e8b02a" stroke-width="4" fill="none"/><rect x="62" y="40" width="8" height="8" fill="#e8b02a"/>',
 coins:'<circle cx="38" cy="50" r="14" fill="#f0c43a" stroke="#7a5a0a" stroke-width="2"/><circle cx="58" cy="42" r="14" fill="#f4d23a" stroke="#7a5a0a" stroke-width="2"/><path d="M58 36v12" stroke="#7a5a0a" stroke-width="2.4"/>',
 bank:'<path d="M20 30l30-14 30 14z" fill="#d8d0b8" stroke="#4a4030" stroke-width="2"/><g fill="#e8e0c8" stroke="#4a4030" stroke-width="1.6"><rect x="26" y="34" width="8" height="26"/><rect x="42" y="34" width="8" height="26"/><rect x="58" y="34" width="8" height="26"/></g><rect x="20" y="60" width="62" height="6" fill="#d8d0b8" stroke="#4a4030" stroke-width="2"/>',
 star:'<path d="M50 14l8 18 20 2-15 13 5 20-18-10-18 10 5-20-15-13 20-2z" fill="#e8c24a" stroke="#6a4a0a" stroke-width="2"/>',
 tank:'<rect x="24" y="40" width="50" height="16" rx="6" fill="#5a6a48" stroke="#1a2412" stroke-width="2"/><rect x="38" y="30" width="22" height="12" fill="#6a7a58" stroke="#1a2412" stroke-width="2"/><path d="M60 35h22" stroke="#1a2412" stroke-width="4"/><rect x="20" y="54" width="58" height="10" rx="5" fill="#2a2a2a"/>',
 ship:'<path d="M18 52h64l-10 14H30z" fill="#6a7a8a" stroke="#1a2430" stroke-width="2"/><path d="M36 52V34h26v18M62 40h14" fill="#8a9aaa" stroke="#1a2430" stroke-width="2"/>',
 rocket:'<path d="M50 10c10 10 12 26 8 40H42c-4-14-2-30 8-40z" fill="#e8e8e8" stroke="#3a3e44" stroke-width="2"/><circle cx="50" cy="30" r="5" fill="#4a9ac0"/><path d="M42 50l-8 10 10-2zM58 50l8 10-10-2z" fill="#c8372a"/>',
 cross:'<rect x="38" y="20" width="24" height="48" fill="#e8e8e8" stroke="#8a2a2a" stroke-width="2"/><rect x="26" y="32" width="48" height="24" fill="#e8e8e8" stroke="#8a2a2a" stroke-width="2"/><path d="M50 28v32M34 44h32" stroke="#c8372a" stroke-width="7"/>'};
 return e[k]||''}
/* The card banners are long strips (a half card is about 10:1, the wide card 27:1) and the emblems are
   drawn in a 100x70 space, so covering the strip with that art showed a 3.7-of-70 slice: a red bar with
   the cross's arm smeared across it. The art is now composed for the strip: a 25:1 viewBox, the colour
   field and its ground band stretched past both edges, and the emblem whole at 85% of the strip height,
   centred so the crop on a narrow card never reaches it. preserveAspectRatio stays slice (cover). */
function banner(c1,c2,k){return '<svg viewBox="0 0 1000 40" preserveAspectRatio="xMidYMid slice"><rect x="-2000" y="0" width="5000" height="40" fill="'+c1+'"/><rect x="-2000" y="29" width="5000" height="11" fill="'+c2+'"/><g transform="translate(500 20) scale(.7) translate(-50 -44)">'+emb(k)+'</g></svg>'}
function sil(q){return '<svg viewBox="0 0 40 50"><rect width="40" height="50" fill="#33474a"/><circle cx="20" cy="17" r="8" fill="#0e1a1c"/><path d="M5 50c0-14 6-20 15-20s15 6 15 20z" fill="#0e1a1c"/>'+(q?'<text x="20" y="38" text-anchor="middle" font-size="26" font-weight="800" fill="#f4e8c0" stroke="#000" stroke-width=".6">?</text>':'')+'</svg>'}
/* PLACEHOLDER: only Chief of General Staff is on a shot with tiers. The other offices reuse its ladder (5, 10, 15, 50) with their own lever wording, ours. */
var OFF=[
 {k:'house',n:'Ministry of Housing',lever:'Population growth',c:['#6a8aa8','#4a6a58'],e:'house',hm:1,info:1},
 {k:'power',n:'Power Industry',lever:'Electricity output',c:['#4a6a8a','#3a4a58'],e:'bolt',hm:1},
 {k:'constr',n:'Minister of Construction',lever:'Construction speed',c:['#a88a58','#6a5a3a'],e:'crane'},
 {k:'comm',n:'Minister of Commerce',lever:'Selling price',c:['#8a7a4a','#5a5a32'],e:'coins'},
 {k:'fin',n:'Minister of Finance',lever:'Tax income',c:['#5a7a6a','#3a5a48'],e:'bank',fig:'fin'},
 {k:'bank',n:'Head of the Central Bank',lever:'Interest on loans to other states',c:['#7a6a8a','#4a4a62'],e:'bank'},
 {k:'cgs',n:'Chief of General Staff',lever:'Whole army attack and defense',c:['#6a7a5a','#3a4a32'],e:'star',fig:'gen'},
 {k:'land',n:'Land Forces Commander',lever:'Land units attack and defense',c:['#7a7a5a','#4a4a32'],e:'tank'},
 {k:'fleet',n:'Fleet Commander',lever:'Naval units attack and defense',c:['#4a7a9a','#2a4a6a'],e:'ship'},
 {k:'space',n:'Minister of Space Logistics',lever:'Space research speed',c:['#3a3a6a','#1a1a3a'],e:'rocket'}];
var TIER=[{r:'IV',pct:50,cost:0,col:'#d0902a',lock:1},{r:'III',pct:15,cost:1500,col:'#7a3aa8'},{r:'II',pct:10,cost:1000,col:'#2f8a4a'},{r:'I',pct:5,cost:500,col:'#2f6ab0'}];
MB.OFF=OFF;
var NAMES=['Idris Calder','Marek Voss','Tamsin Roe','Joaquin Prade','Lena Hartwig','Oskar Delmar','Noor Hadley','Silas Brandt','Ines Moreau','Kofi Lanham'];
function offBy(k){for(var i=0;i<OFF.length;i++)if(OFF[i].k===k)return OFF[i]}
function face(seed,sz){try{if(window.LEAD26&&LEAD26.face)return LEAD26.face({h:hash(seed)},sz||60)}catch(e){}return sil(0)}
function hiredName(o){try{if(o.fig&&window.P3CH&&P3CH.fig){var f=P3CH.fig(o.fig);if(f&&f.n)return f.n}}catch(e){}return NAMES[hash('mb'+o.k)%NAMES.length]}
function perDayAll(){var t=0,m=st();Object.keys(m.off).forEach(function(k){var h=m.off[k];if(h&&h.cost)t+=h.cost});if(m.svc.set)t+=m.svc.pips*70;return t}
MB.perDay=perDayAll;

function openOffices(){
 var m=st(),h='<div class="mbt" style="margin:6px 6px 0">Government</div><div class="mbg">';
 /* service card */
 h+='<div class="mbo wide"><div class="mbt">Emergency Services<span class="ii" onclick="MA3B.info(\'svc\')">i</span></div><div class="ban">'+banner('#8a5a5a','#5a3a3a','cross')+'</div>'
  +'<div class="chip">'+(typeof ic==='function'?ic('coin',16):'')+(m.svc.set?C(m.svc.pips*70)+' per day':'Free until you set it')+'</div>';
 var pv=m.svc.set?(m.svc.pips|0):0;
 h+='<div class="piplab">Funding <b>'+pv+'</b> of 20</div><div class="pips'+(m.svc.set?'':' dim')+'">';
 for(var p=1;p<=20;p++)h+='<i class="'+(p<=pv?'f':'')+(p===pv?' cur':'')+'" onclick="MA3B.pip('+p+')"></i>';
 h+='</div>'+(m.svc.set&&m.svc.pips>0?'<div style="text-align:center"><div class="pipoff" onclick="MA3B.pip(0)">Turn off</div></div>':'')+'</div>';
 OFF.forEach(function(o){
  var hi=m.off[o.k];
  h+='<div class="mbo"><div class="mbt">'+o.n+(o.info?'<span class="ii" onclick="MA3B.info(\''+o.k+'\')">i</span>':'')+'</div><div class="ban">'+banner(o.c[0],o.c[1],o.e)
   +(hi?'<div class="hi"><b>'+hiredName(o)+'</b><br>Tier '+hi.r+', '+C(hi.cost)+' per day</div>':'')+'</div>'
   +(o.hm?'<div class="hm" onclick="MA3B.build()">'+HAM+'</div>':'')
   +'<div class="pt" onclick="MA3B.hire(\''+o.k+'\')">'+(hi?face('mbp'+o.k,60):sil(1))+'</div>'
   +'<div style="height:'+'0'+'"></div></div>'});
 open('off',h+'</div>')}
MB.openOffices=openOffices;
MB.pip=function(n){var m=st();n=Math.max(0,Math.min(20,n|0));
 if(m.svc.set&&m.svc.pips===n&&n>0)n=0; /* tapping the selected pip again turns funding off */
 if(n===0){m.svc.pips=0;m.svc.set=1;openOffices();return}
 if(!m.svc.set||m.svc.pips===0){dialog('<div class="mbt" style="margin:6px">Emergency Services</div><div class="bd" style="text-align:center;font-size:13px;padding:14px">Funding '+n+' of 20 costs '+C(n*70)+' coins every day until you turn it off. It lowers deaths by '+Math.round(n/20*50)+'%.</div><div class="ft"><div class="b" onclick="MA3B.undialog()">Cancel</div><div class="b gold" onclick="MA3B.pipGo('+n+')">Fund</div></div>');return}
 m.svc.pips=n;m.svc.set=1;openOffices()};
MB.pipGo=function(n){var m=st();m.svc.pips=n;m.svc.set=1;undialog();openOffices()}; /* Emergency Services: cost 70 per pip per day is ours; effect = fewer deaths (negative popDelta cut by up to 50%) */
MB.info=function(k){var o=offBy(k);dialog('<div class="mbt" style="margin:6px">'+(o?o.n:'Emergency Services')+'</div><div class="bd" style="text-align:center;font-size:13px;padding:14px">'+(o?o.lever+': tiers I to III, 5%, 10% and 15%.':'Funding level in 20 steps. Tap a square to set it.')+'</div><div class="ft"><div class="b" onclick="MA3B.undialog()">Close</div></div>')}; /* G8 PLACEHOLDER: popup copy is not on a shot. */
MB.build=function(){try{close();openBuild()}catch(e){}}; /* G1 PLACEHOLDER: hammer opens the build dialog. */
MB.hire=function(k){
 var o=offBy(k),m=st(),cur=m.off[k],h='<div class="mbt" style="margin:6px">'+o.n+'</div><div class="bd" style="max-height:60vh">';
 TIER.forEach(function(t){
  var tx=o.k==='cgs'||1?o.lever+' +'+t.pct+'%':'';
  var on=cur&&cur.r===t.r;
  h+='<div class="tier"><div class="tp">'+face('mbt'+k+t.r,52)+'<span class="rn" style="background:'+t.col+'">'+t.r+'</span></div><div class="tm"><div><b>'+tx+'</b></div>'
   +(t.lock?'<div class="n">Not available in this build</div>':'<div>Cost: '+C(t.cost)+' coins per day</div>')+'</div>'
   +'<div class="b'+((t.lock||on)?' off':'')+'" onclick="MA3B.doHire(\''+k+'\',\''+t.r+'\')">'+(on?'Hired':(t.lock?'Locked':'Hire'))+'</div></div>'});
 dialog(h+'</div><div class="ft"><div class="b" onclick="MA3B.undialog()">Close</div>'+(cur?'<div class="b" onclick="MA3B.dismiss(\''+k+'\');MA3B.undialog()">Dismiss</div>':'')+'</div>')};
MB.doHire=function(k,r){
 var o=offBy(k),t=TIER.filter(function(x){return x.r===r})[0],m=st();
 if(!t||t.lock)return;
 /* G2 PLACEHOLDER: a second hire in one office replaces the first, no refund. First day is paid now. */
 if(S.coins<t.cost){say('Not enough coins');return}
 S.coins-=t.cost;m.off[k]={r:r,pct:t.pct,cost:t.cost,since:S.day};
 undialog();try{updHUD()}catch(e){}say(hiredName(o)+' is now '+o.n+' ('+t.r+')');openOffices()};
MB.dismiss=function(k){delete st().off[k];openOffices()};

/* ---------------- 3. RANKINGS ---------------- */
var FIST='<svg viewBox="0 0 24 24"><path d="M6 10c0-2 1-3 3-3h6c2 0 3 1 3 3v5c0 3-2 5-5 5H9c-2 0-3-2-3-4z" fill="#e8c24a" stroke="#4a3208" stroke-width="1.4"/><path d="M9 10v3M12 10v3M15 10v3" stroke="#4a3208" stroke-width="1.2"/></svg>';
var TANK='<svg viewBox="0 0 24 24"><rect x="3" y="12" width="16" height="6" rx="3" fill="#cfe0d4" stroke="#0e2e2e" stroke-width="1.2"/><rect x="8" y="8" width="8" height="5" fill="#cfe0d4" stroke="#0e2e2e" stroke-width="1.2"/><path d="M16 10h6" stroke="#cfe0d4" stroke-width="2"/></svg>';
/* R2: military power only; the header takes another metric by adding an entry here. */
var METRIC={name:'Military Power',icon:FIST,val:function(c){return c.army||0},act:'army'};
MB.openRank=function(){
 var list=Object.keys(CD).map(function(i){return CD[i]}).sort(function(a,b){return a.name<b.name?-1:a.name>b.name?1:0});
 var h='<div class="mbh"><span>&#9660; State</span><span style="display:flex;align-items:center;gap:4px">'+METRIC.name+'<span style="width:18px;height:18px;display:inline-block">'+METRIC.icon+'</span></span></div>';
 list.forEach(function(c){
  var me=c.iso===MY;
  h+='<div class="mbr'+(me?' me':'')+'">'+(typeof flag==='function'?flag(c.iso,30,20):'')+'<span class="nm">'+c.name+'</span><span class="nv">'+C(METRIC.val(c))+'</span><span class="mbx'+(me?' dis':'')+'" onclick="MA3B.rowAct(\''+c.iso+'\')">'+TANK+'</span></div>'});
 open('rank',h)};
/* R1 PLACEHOLDER: one action slot; on the military tab it opens the army view of that state. */
MB.rowAct=function(iso){if(iso===MY)return;try{close();openAttack(iso)}catch(e){say('Not available')}};

/* ---------------- 4. TRADE HISTORY ---------------- */
var TF='all';
function resIcon(r){try{if(typeof ic==='function')return ic(r,18)}catch(e){}return ''}
function rowFlag(iso){try{return flag(iso,28,18)}catch(e){return ''}}
function inflight(){return (S.q||[]).filter(function(x){return x.t==='trade'})}
MB.openHist=function(){
 var SH='<svg viewBox="0 0 30 34" style="position:absolute;left:2px;top:2px;width:30px;height:34px"><path d="M15 2l12 4v10c0 8-5 13-12 16C8 29 3 24 3 16V6z" fill="#2f7471" stroke="#c9a24a" stroke-width="2"/><circle cx="12" cy="16" r="5" fill="#4ac0e8" stroke="#1a3a4a" stroke-width="1.2"/><circle cx="19" cy="21" r="5" fill="#f0c43a" stroke="#7a5a0a" stroke-width="1.2"/></svg>';
 var m=st(),h=SH+'<div class="thn" style="padding-left:38px;padding-right:38px">The table features the products used in the past 180 days</div>'
  +'<div class="thb"><div class="b'+(TF==='buy'?' gold':'')+'" onclick="MA3B.tf(\'buy\')">Buy</div><div class="b'+(TF==='sell'?' gold':'')+'" onclick="MA3B.tf(\'sell\')">Sell</div><div class="b" onclick="MA3B.sellAll()">Sell Everything</div></div>'
  +'<div class="thh"><span>Date</span><span>Quantity</span><span>Cost</span><span>State</span></div>';
 if(TF!=='sell')inflight().forEach(function(it,i){
  var tot=Math.max(1,it.days||it.tot||it.left),pc=Math.max(4,Math.min(100,Math.round(100*(1-it.left/tot))));
  h+='<div class="thr"><div class="dc"><span><b class="g">Buy</b> '+it.left+' '+(typeof ic==='function'?ic('clock',12):'')+'</span><div class="pg"><i style="width:'+pc+'%"></i></div></div>'
   +'<span style="display:flex;align-items:center;gap:3px">'+K(it.qty)+' '+resIcon(it.res)+'</span><span>'+K(it.paid||it.qty*(RPRICE[it.res]||1))+'</span>'
   +'<span style="display:flex;align-items:center;gap:4px">'+rowFlag(it.iso)+'<span class="pl" onclick="MA3B.rush('+i+')">&#9654;</span></span></div>'});
 m.th.slice().reverse().forEach(function(x){
  if(S.day-x.d>180)return; /* T6 PLACEHOLDER: rows older than 180 days are hidden, not deleted. */
  if(TF==='buy'&&x.k!=='Buy')return;if(TF==='sell'&&x.k!=='Sell')return;
  h+='<div class="thr"><span><b class="'+(x.k==='Buy'?'g':'r')+'">'+x.k+'</b> '+mdy(x.d)+'</span>'
   +'<span style="display:flex;align-items:center;gap:3px">'+K(x.qty)+' '+resIcon(x.res)+'</span><span>'+K(x.cost)+'</span><span>'+(x.iso?rowFlag(x.iso):'')+'</span></div>'});
 h+='<div class="thf">&#9650; (i) Bonuses</div>'; /* T7 PLACEHOLDER: the drawer is not on a shot. */
 open('hist',h)};
MB.tf=function(k){TF=TF===k?'all':k;MB.openHist()}; /* T3: Buy and Sell filter. Tapping the active one clears it. */
MB.rush=function(i){var it=inflight()[i];if(!it)return;var gm=Math.max(2,Math.round((it.paid||1)/250));
 dialog('<div class="mbt" style="margin:6px">'+(RNAME[it.res]||'Delivery')+'</div><div class="bd" style="text-align:center;font-size:13px;padding:12px">'+it.left+' days left. Finish now for '+gm+' gems?</div><div class="ft"><div class="b" onclick="MA3B.undialog()">Cancel</div><div class="b gold" onclick="MA3B.rushDo('+i+','+gm+')">Instantly '+gm+'</div></div>')};
MB.rushDo=function(i,gm){var it=inflight()[i];if(!it){undialog();return}if(S.gems<gm){say('Not enough gems');return}
 S.gems-=gm;S.q=S.q.filter(function(x){return x!==it});finish(it);undialog();try{updHUD()}catch(e){}MB.openHist()}; /* T1: the play button expedites the delivery for gems. */
MB.sellAll=function(){
 var tot=0,ls=[];RES.forEach(function(r){var q=Math.floor(S.res[r[0]]||0);if(q>0){var v=Math.round(q*(RPRICE[r[0]]||0)*sellMult());tot+=v;ls.push([r[0],q,v])}});
 if(!ls.length){say('Nothing to sell');return}
 /* T2 PLACEHOLDER: sells every resource at the market price after a confirm; wording is ours. */
 dialog('<div class="mbt" style="margin:6px">Sell Everything</div><div class="bd" style="text-align:center;font-size:13px;padding:12px">Sell all stock for '+C(tot)+' coins?</div><div class="ft"><div class="b" onclick="MA3B.undialog()">Cancel</div><div class="b gold" onclick="MA3B.sellDo()">Sell</div></div>')};
MB.sellDo=function(){var m=st(),tot=0;RES.forEach(function(r){var q=Math.floor(S.res[r[0]]||0);if(q>0){var v=Math.round(q*(RPRICE[r[0]]||0)*sellMult());S.res[r[0]]-=q;S.coins+=v;tot+=v;m.th.push({d:S.day,k:'Sell',res:r[0],qty:q,cost:v})}});
 if(m.th.length>400)m.th=m.th.slice(-400);undialog();try{updHUD()}catch(e){}say('Sold for '+C(tot)+' coins');MB.openHist()};

/* ---------------- hooks: every law and tier moves a number the engine already tracks ---------------- */
var LAND={inf:1,can:1,apc:1,tank:1},NAVY={sub:1,ship:1,carr:1};
function shares(){var t=0,l=0,n=0;try{UNITS.forEach(function(u){var v=(S.units[u.id]||0)*u.pw;t+=v;if(LAND[u.id])l+=v;if(NAVY[u.id])n+=v})}catch(e){}return t?{l:l/t,n:n/t}:{l:0,n:0}}
function armyMult(){var sh=shares();return 1+MB.off('cgs')+MB.off('land')*sh.l+MB.off('fleet')*sh.n}
MB.armyMult=armyMult;
function sellMult(){return 1+MB.mod('sell')+MB.off('comm')}
MB.sellQuote=function(){var tot=0;RES.forEach(function(r){var q=Math.floor(S.res[r[0]]||0);if(q>0)tot+=Math.round(q*(RPRICE[r[0]]||0)*sellMult())});return tot};
(function(){var f=window.finish||finish;if(typeof f!=='function')return;
 window.finish=finish=function(it){var r=f.apply(this,arguments);try{if(it&&it.t==='trade'){var m=st();m.th.push({d:S.day,k:'Buy',res:it.res,qty:it.qty,cost:it.paid||Math.round(it.qty*(RPRICE[it.res]||1)),iso:it.iso});if(m.th.length>400)m.th=m.th.slice(-400)}}catch(e){}return r}})();
/* buy price: laws 1 and 3 */
(function(){var f=window.trPrice||trPrice;if(typeof f!=='function')return;window.trPrice=trPrice=function(){var p=f.apply(this,arguments);try{var b=MB.mod('buy');if(b)p=Math.round(p*(1+b)*100)/100}catch(e){}return p}})();
/* army power: Chief of General Staff (all), Land Forces (land units), Fleet Commander (ships) */
(function(){var f=window.armyPower||armyPower;if(typeof f!=='function')return;window.armyPower=armyPower=function(){var p=f.apply(this,arguments);try{p*=armyMult()}catch(e){}return p}})();
(function(){var f=window.myPow47;if(typeof f!=='function')return;window.myPow47=myPow47=function(){var p=f.apply(this,arguments);try{p*=armyMult();var a=MB.mod('atk');if(a)p/=1+a}catch(e){}return p}})(); /* law 4: the ultimatum check sees our defence 10% lower, so attacks come 10% more readily */
/* production: military goods (law families) and resources and food */
(function(){var f=window.perDay||perDay;if(typeof f!=='function')return;window.perDay=perDay=function(){var pd=f.apply(this,arguments);try{
  var mil=MB.mod('mil'),res=MB.mod('res'),fin=MB.off('fin');
  EQP.forEach(function(e){var k=e[0];if(mil&&pd[k]>0)pd[k]+=pd[k]*mil});
  RES.forEach(function(e){var k=e[0];if(!res)return;var prod=pd[k]+(k==='food'?S.pop/1e6*100:0);if(prod>0)pd[k]+=prod*res});
  if(fin&&pd.coins){var tax=S.taxes*(S.taxr||20)/20*(S.appr>70?1.05:1);pd.coins+=tax*fin}
 }catch(e){}return pd}})();
/* electricity: Power Industry */
(function(){var f=window.elecGen||elecGen;if(typeof f!=='function')return;window.elecGen=elecGen=function(){var g=f.apply(this,arguments);try{g*=1+MB.off('power')}catch(e){}return g}})();
/* ratings: Iron Order doubles the target the approval moves toward */
(function(){var f=window.apprTarget||apprTarget;if(typeof f!=='function')return;window.apprTarget=apprTarget=function(){var t=f.apply(this,arguments);try{var a=MB.mod('appr');if(a)t=Math.min(100,t*(1+a))}catch(e){}return t}})();
/* loans to other states: Head of the Central Bank adds to the 10% interest */
(function(){var f=window.loanTick||loanTick;if(typeof f!=='function')return;window.loanTick=loanTick=function(){var b=MB.off('bank');if(!b)return f.apply(this,arguments);
  var L=(S.loans||[]).filter(function(l){return !l.done&&S.day>=l.due}),c0=S.coins,exp=0,x=0;L.forEach(function(l){exp+=Math.round(l.amt*1.1);x+=l.amt*.1});
  var r=f.apply(this,arguments);if(L.length&&S.coins-c0>=exp-2)S.coins+=Math.round(x*b);return r}})();
function speedFor(it){var s=0;try{var b=BYID[it.id];s+=MB.off('constr');if(b&&(b.cat==='m'||b.cat==='w'||b.cat==='f'))s+=MB.mod('cons')}catch(e){}return s}
(function(){var f=window.tickDay||tickDay;if(typeof f!=='function')return;window.tickDay=tickDay=function(){
  try{(S.q||[]).forEach(function(it){if(it.t!=='build')return;var s=speedFor(it);if(!s)return;it._ac=(it._ac||0)+s;while(it._ac>=1&&it.left>1){it.left--;it._ac-=1}});
   var sp=MB.off('space');if(sp&&S.rpar&&S.rpar.space&&S.rpar.space.left>1)S.rpar.space.left=Math.max(1,S.rpar.space.left-sp)}catch(e){}
  var r=f.apply(this,arguments);try{daily()}catch(e){}return r}})();
function daily(){var m=st();
 /* Housing: more people join each day. Population brake: no growth. */
 var h=MB.off('house');if(h&&S.popDelta>0){var x=Math.round(S.popDelta*h);S.pop+=x;S.popDelta+=x}
 if(S.ma3b&&S.ma3b.svc&&S.ma3b.svc.set&&S.ma3b.svc.pips>0&&S.popDelta<0){var sv=Math.round(-S.popDelta*.5*S.ma3b.svc.pips/20);S.pop+=sv;S.popDelta+=sv}
 if(MB.mod('birth')&&S.popDelta>0){S.pop-=S.popDelta;S.popDelta=0}
 var rl=MB.mod('rel');if(rl&&S.rel)Object.keys(S.rel).forEach(function(i){if(i!==MY&&!(S.cap&&S.cap[i]))S.rel[i]=Math.min(100,S.rel[i]+rl)});
 if(!m.laws.length&&!Object.keys(m.off).length&&!m.svc.set)return;
 var keep=[];m.laws.forEach(function(a){if(a.e>S.day)keep.push(a);else{var l=lawById(a.id);say((l?l.n:'A law')+' has run its 365 days')}});m.laws=keep;
 Object.keys(m.off).forEach(function(k){var h=m.off[k];if(!h||h.since===S.day)return;if(S.coins>=h.cost)S.coins-=h.cost;else{delete m.off[k];say(offBy(k).n+' left: no coins for the salary')}});
 if(m.svc.set&&m.svc.pips>0){var c=m.svc.pips*70;if(S.coins>=c)S.coins-=c;else{m.svc.pips=0;say('Emergency Services funding stopped: no coins')}}}
/* entry points: one strip at the top of the Government panel (the hub strip is the fixed badge grid) */
(function(){var f=window.openGov||openGov;if(typeof f!=='function')return;
 window.openGov=openGov=function(){var r=f.apply(this,arguments);try{var b=document.querySelector('.sbody');if(b&&!b.querySelector('.mbq'))b.insertAdjacentHTML('afterbegin','<div class="mbq"><div class="b" onclick="MA3B.openLaws()">Laws</div><div class="b" onclick="MA3B.openOffices()">Offices</div><div class="b" onclick="MA3B.openRank()">Rankings</div><div class="b" onclick="MA3B.openHist()">Trades</div></div>')}catch(e){}return r}})();
})();
