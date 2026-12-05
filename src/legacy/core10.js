function dd10(d){const x=new Date(Date.UTC(2025,10,24+(d||0)));function z(n){return(n<10?'0':'')+n}return z(x.getUTCMonth()+1)+'-'+z(x.getUTCDate())+'-'+x.getUTCFullYear()}
/* systems/events.js : data-driven event director, inbox, news feed, tooltips, change arrows. */
/* ---- category icons (symbolic, no people) ---- */
(function(){const D='#2a2a30',s=c=>'fill="'+c+'" stroke="'+D+'" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"',n='fill="none" stroke="'+D+'" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"';
 const X={
 bolt:'<path d="M56 6L22 54h24l-6 40 38-52H52z" '+s('#f3c23a')+'/>',
 cross:'<path d="M38 10h24v28h28v24H62v28H38V62H10V38h28z" '+s('#f6efd8')+'/><path d="M44 30h12v14h14v12H56v14H44V56H30V44h14z" fill="#c8102e"/>',
 flame:'<path d="M50 6c4 18 26 28 26 52a26 26 0 0 1-52 0c0-14 8-20 12-30 6 8 8 12 14 14 0-14-6-22 0-36z" '+s('#e8751a')+'/><path d="M50 50c8 8 12 14 12 24a12 12 0 0 1-24 0c0-8 8-14 12-24z" '+s('#f6c43a')+'/>',
 book:'<path d="M10 20c14-6 28-6 40 4 12-10 26-10 40-4v62c-14-6-28-6-40 4-12-10-26-10-40-4z" '+s('#f6efd8')+'/><path d="M50 24v62" '+n+'/><path d="M20 38h22M20 50h22M58 38h22M58 50h22" '+n+'/>',
 scale:'<path d="M50 12v66M22 82h56M18 30h64" '+n+'/><path d="M10 54l12-24 12 24a12 8 0 0 1-24 0zM66 54l12-24 12 24a12 8 0 0 1-24 0z" '+s('#d8b880')+'/>',
 wheat:'<path d="M50 90V30" '+n+'/><g '+s('#e8c860')+'><ellipse cx="38" cy="34" rx="7" ry="13" transform="rotate(-25 38 34)"/><ellipse cx="62" cy="34" rx="7" ry="13" transform="rotate(25 62 34)"/><ellipse cx="36" cy="54" rx="7" ry="13" transform="rotate(-25 36 54)"/><ellipse cx="64" cy="54" rx="7" ry="13" transform="rotate(25 64 54)"/><ellipse cx="50" cy="16" rx="7" ry="13"/></g>',
 flood:'<path d="M8 36q15-16 30 0t30 0t24 0M8 58q15-16 30 0t30 0t24 0M8 80q15-16 30 0t30 0t24 0" '+n+'/>',
 news:'<rect x="12" y="16" width="76" height="68" rx="4" '+s('#f6efd8')+'/><path d="M22 30h56M22 44h26M22 56h26M22 68h56M56 44h22v18H56z" '+n+'/>',
 gears:'<circle cx="50" cy="50" r="24" '+s('#9aa4ac')+'/><circle cx="50" cy="50" r="9" fill="#2a2a30"/><path d="M50 12v14M50 74v14M12 50h14M74 50h14M23 23l10 10M67 67l10 10M77 23L67 33M33 67L23 77" '+n+'/>'};
 const CATG={economy:'trade',military:'war',politics:'sov',energy:'bolt',disaster:'flame',health:'cross',diplomacy:'dip',media:'news',crisis:'attack'};
 const CATBG={economy:['#b8883a','#f0d890'],military:['#5a3a2a','#c8886a'],politics:['#3a5a8a','#a8c8e8'],energy:['#2a3a5a','#d8c060'],disaster:['#4a2a1a','#d88a3a'],health:['#2a6a6a','#a8dcd0'],diplomacy:['#2f6a9a','#a8d0ea'],media:['#4a4a52','#cfd6dc'],crisis:['#6a1a1a','#d86a4a']};
 Object.keys(X).forEach(k=>{window.GLY[k]=X[k]});window.CATG10=CATG;
 Object.keys(CATBG).forEach(c=>{const k='cat_'+c;window.GLY[k]=window.GLY[CATG[c]];window.SYMBGC[k]=CATBG[c];ACT_ART[k]=g=>window.SYMBG(k,g,184,92)+'<g transform="translate(46 4) scale(.84)">'+window.GLY[k]+'</g>'});
 ['bolt','cross','flame','book','scale','wheat','news','gears'].forEach(k=>{ICONS['x_'+k]='<g transform="scale(.32)">'+X[k]+'</g>'});
 Object.keys(CATG).forEach(c=>{ICONS['c_'+c]='<g transform="scale(.32)">'+window.GLY[CATG[c]]+'</g>'});
 ['e2_flood','e2_dam_crack'].forEach(id=>{window.GLY['cat_'+id]=X.flood;window.SYMBGC['cat_'+id]=CATBG.disaster;ACT_ART['cat_'+id]=g=>window.SYMBG('cat_'+id,g,184,92)+'<g transform="translate(46 4) scale(.84)">'+window.GLY['cat_'+id]+'</g>';ICONS['c_'+id]='<g transform="scale(.32)">'+X.flood+'</g>'});
})();
const CATNAME10={economy:'Economy',military:'Military',politics:'Politics',energy:'Energy',disaster:'Disaster',health:'Health and education',diplomacy:'Diplomacy',media:'Media',crisis:'International crisis'};
/* ---- world-state readings ---- */
function ctx10(){const I=agenda9();if(!I)return null;const me=CD[MY],rel=I.rel;const N=I.near;
 const c={I,me,rel,day:S.day,coins:S.coins,appr:S.appr,tok:{me:me.name,rival:I.rival&&I.rival.iso,patron:I.patron&&I.patron.iso,nb:N[(S.day>>3)%Math.max(1,N.length)]&&N[(S.day>>3)%N.length].iso,nb2:N[(S.day>>3)+1<N.length?(S.day>>3)+1:0]&&N[((S.day>>3)+1)%N.length].iso}};
 c.who={rival:I.rival,patron:I.patron,nb:CD[c.tok.nb],nb2:CD[c.tok.nb2]};
 const pk=S.peak10||(S.peak10={});Object.keys(S.res).forEach(r=>{if(S.res[r]>(pk[r]||0))pk[r]=S.res[r]});
 c.short=[];Object.keys(pk).forEach(r=>{if(['coins','gems'].includes(r))return;if(pk[r]>0&&S.res[r]<pk[r]*CFG10.lowResFrac&&(r==='food'||r==='oil'||r==='wood'||r==='iron'||r==='concrete'))c.short.push(r)});
 c.needRes=I.need&&c.short.includes(I.need)?I.need:(c.short[0]||I.need);
 const wars=(S.world&&S.world.r||[]).filter(x=>x.kind==='war'),ns=new Set(N.map(q=>q.iso));c.warNear=wars.some(x=>ns.has(x.a)||ns.has(x.b));
 c.income=Math.max(1,perDay().coins);c.coinsDays=S.coins/c.income;
 return c}
const COND10={
 appr:(v,c)=>rng10(c.appr,v),coins:(v,c)=>rng10(S.coins,v),coinsDays:(v,c)=>rng10(c.coinsDays,v),day:(v,c)=>rng10(S.day,v),tax:(v)=>rng10(S.taxr||20,v),pop:(v)=>rng10(S.pop,v),
 armyRatio:(v,c)=>{const w=c.who[v.who];if(!w)return false;return rng10(w.army/Math.max(1,c.me.army),v)},
 rel:(v,c)=>{const w=c.who[v.who];if(!w)return false;return rng10(c.rel(w.iso),v)},
 rel2:(v,c)=>COND10.rel(v,c),
 elec:(v)=>{const g=elecGen(),u=elecUse();return v==='deficit'?u>g:v==='tight'?(u<=g&&u>g*.88):false},
 short:(v,c)=>v==='any'?c.short.length>0:c.short.includes(v),
 need:(v,c)=>!!c.I.need===!!v,give:(v,c)=>!!c.I.give===!!v,
 war:(v,c)=>v==='near'?c.warNear:!c.warNear,
 flag:(v)=>!!(S.fl10&&S.fl10[v]),noflag:(v)=>!(S.fl10&&S.fl10[v]),
 min:(v)=>rng10(S.min&&S.min[v.key]!==undefined?S.min[v.key]:1,v),
 custom:(v,c)=>!!v(c)};
function rng10(x,v){return (v.lt===undefined||x<v.lt)&&(v.gt===undefined||x>v.gt)}
function ok10(ev,c){if(!ev.when)return true;for(const k in ev.when){const f=COND10[k];if(!f)continue;let r=false;try{r=f(ev.when[k],c)}catch(e){r=false}if(!r)return false}return true}
function tok10(t,tk){return String(t||'').replace(/\{(\w+)\}/g,(m,k)=>{if(k==='res')return RESN9[tk.res]||tk.res||'supplies';if(k==='give')return RESN9[tk.give]||'goods';const v=tk[k];if(!v&&/^(rival|patron|nb|nb2)$/.test(k))return'a neighbour';return CD[v]?CD[v].name:(v||k)})}
/* ---- pick one event from the real state ---- */
function pickEvent10(){const c=ctx10();if(!c)return null;const last=S.last10||(S.last10={}),q=S.chain10||(S.chain10=[]);
 let due=q.findIndex(x=>x.due<=S.day);let ev=null,tk=null;
 if(due>=0){const x=q.splice(due,1)[0];ev=EVENTS.find(e=>e.id===x.id);tk=x.tok}
 if(!ev){const L=EVENTS.filter(e=>!e.chainOnly&&last[e.id]===undefined&&ok10(e,c));if(!L.length)return null;
  let tot=0;L.forEach(e=>tot+=e.weight||1);let r=Math.random()*tot;for(const e of L){r-=e.weight||1;if(r<=0){ev=e;break}}ev=ev||L[0];
  tk={me:MY,rival:c.tok.rival,patron:c.tok.patron,nb:c.tok.nb,nb2:c.tok.nb2,res:c.needRes,give:c.I.give}}
 if(!ev)return null;last[ev.id]=S.day;return{id:ev.id,tk,d0:S.day}}
/* ---- build a card from an id plus bound names (survives save and load) ---- */
function card10(it){const ev=EVENTS.find(e=>e.id===it.id);if(!ev)return null;const tk=it.tk||{};
 return{ev,tk,title:tok10(ev.title,tk),text:tok10(ev.text,tk),cat:ev.cat}}
function amt10(f){return Math.max(CFG10.minCost,Math.round(Math.abs(f)*S.coins/100)*100)}
function pv10(o,tk){const P=[],g=(t,c)=>P.push('<span style="color:'+c+';display:inline-block;unicode-bidi:isolate">'+(/^[+-][0-9]/.test(t)?'<bdi dir="ltr">'+t+'</bdi>':t)+'</span>'),G='#17701f',R='#a81818',A='#7a4e00';
 if(o.cost&&o.cost.coins)g('Cost '+fmt(amt10(o.cost.coins)),R);const f=o.fx||{};
 if(f.coins)g((f.coins>0?'+':'-')+fmt(amt10(f.coins)),f.coins>0?G:R);
 if(f.prestige)g('Prestige '+(f.prestige>0?'+':'')+f.prestige,f.prestige>0?G:R);
 if(f.appr)g('Mood '+(f.appr>0?'+':'')+f.appr,f.appr>0?G:R);
 if(f.army)g('Army '+(f.army>0?'+':'')+(Math.round(f.army*1000)/10)+'%',f.army>0?G:R);
 if(f.taxr)g('Tax rate '+(f.taxr>0?'+':'')+f.taxr,A);
 if(f.rel)for(const k in f.rel){const v=f.rel[k];if(!v)continue;const nm=k==='region'?'neighbours':(CD[tk[k]]?CD[tk[k]].name:k);g('Relations with '+nm+' '+(v>0?'+':'')+v,v>0?G:R)}
 if(f.min)for(const k in f.min)g(({hea:'Health',edu:'Education',eco:'Economy',def:'Defense',for:'Foreign',sec:'Security'}[k]||k)+' ministry '+(f.min[k]>0?'+':'')+f.min[k],G);
 if(f.res)for(const k in f.res)g((RESN9[k]||k)+' stock '+(f.res[k]>0?'+':'')+Math.round(f.res[k]*100)+'%',f.res[k]>0?G:R);
 if(o.go)g('Opens the trade screen',A);
 return P.join(' &middot; ')||'<span style="opacity:.7">No direct effect</span>'}
function fx10(o,it){const f=o.fx||{},tk=it.tk||{};
 if(f.coins)S.coins+=(f.coins>0?1:-1)*amt10(f.coins);if(S.coins<0)S.coins=0;
 if(f.prestige)S.gems+=f.prestige;
 if(f.appr)S.appr=Math.max(0,Math.min(100,S.appr+f.appr));
 if(f.army){const me=CD[MY];me.army=Math.max(1000,Math.round(me.army*(1+f.army)))}
 if(f.taxr)S.taxr=Math.max(5,Math.min(40,(S.taxr||20)+f.taxr));
 if(f.rel)for(const k in f.rel){const v=f.rel[k];if(k==='region'){(ident9().near||[]).forEach(c=>relEv22(c.iso,v))}else if(CD[tk[k]]){const i=tk[k];relEv22(i,v)}}
 if(f.min&&S.min)for(const k in f.min)S.min[k]=Math.max(0,Math.min(10,(S.min[k]||0)+f.min[k]));
 if(f.res){const pk=S.peak10||{};for(const k in f.res)S.res[k]=Math.max(0,S.res[k]+Math.round((pk[k]||1000)*f.res[k]))}
 if(f.flag){(S.fl10||(S.fl10={}))[f.flag]=S.day}if(f.clearflag&&S.fl10)delete S.fl10[f.clearflag];
 if(o.next){(S.chain10||(S.chain10=[])).push({id:o.next.id,due:S.day+o.next.days,tok:tk})}}
/* ---- inbox ---- */
function inbox10(m){const b=S.inbox10||(S.inbox10=[]);m.d=m.d===undefined?S.day:m.d;m.read=0;b.unshift(m);if(b.length>CFG10.maxInbox)b.pop();badge10()}
function badge10(){const el=document.querySelector('#hudl .fb');if(!el)return;let n=(S.inbox10||[]).filter(m=>!m.read).length;let b=el.querySelector('.bdg');if(!b){b=document.createElement('i');b.className='bdg';el.appendChild(b)}b.textContent=n>99?'99+':n;b.style.display=n?'block':'none'}
function openMail(){const b=S.inbox10||[];let h='<div class="bn"><span>Inbox</span></div><div class="ibody" style="flex-direction:column;overflow:auto;max-height:calc(100% - 90px);padding:6px 10px"><div class="itext" style="max-height:none;overflow:visible">';
 if(!b.length)h+='<p class="pt" style="font-size:12px">No messages yet. Advisers, neighbours and offers will write here.</p>';
 b.slice(0,30).forEach((m,i)=>{const open=m.ev&&S.scene9&&S.scene9.id===m.ev;h+='<div onclick="mailOpen10('+i+')" style="display:flex;gap:8px;align-items:center;padding:6px;margin:0 0 5px;border-radius:8px;background:'+(m.read?'rgba(255,255,255,.35)':'rgba(255,255,255,.7)')+';cursor:pointer;border:1px solid rgba(120,90,30,.35)"><span style="flex:none">'+ic('c_'+m.cat,34)+'</span><div style="flex:1;min-width:0"><div style="font-size:12px;font-weight:'+(m.read?'400':'700')+'">'+m.title+'</div><div style="font-size:11px;opacity:.75">'+m.from+' &middot; '+dd10(m.d)+(open?' &middot; <b style="color:#9a5a00">needs an answer</b>':'')+'</div></div>'+(m.read?'':'<i style="width:9px;height:9px;border-radius:50%;background:#c8102e;flex:none"></i>')+'</div>'});
 h+='</div></div><div class="mfoot"><div class="btn green" onclick="closeModal()">Close</div></div>';fmodal(mdl(h,'min(560px,calc(100% - 16px))'))}
function mailOpen10(i){const m=(S.inbox10||[])[i];if(!m)return;m.read=1;badge10();if(m.ev&&S.scene9&&S.scene9.id===m.ev){openScene9();return}
 if(m.body){let h='<div class="bn"><span>'+m.title+'</span></div><div class="ibody" style="flex-direction:column;overflow:auto;max-height:calc(100% - 90px)"><div class="itext" style="max-height:none;overflow:visible">'+m.body+'</div></div><div class="mfoot"><div class="btn green" onclick="openMail()">Back</div></div>';fmodal(mdl(h,'min(560px,calc(100% - 16px))'))}else openMail()}
/* ---- scene card ---- */
function setNB9(){const nb=document.getElementById('newsbar');if(!nb)return;const sp=nb.querySelector('span');if(S.scene9&&sp){const c=card10(S.scene9);if(c){sp.textContent=c.title+'. Tap here or open the Inbox.';sp.classList.add('on')}}}
function openScene9(){const it=S.scene9;if(!it){openChron9();return}const c=card10(it);if(!c){S.scene9=null;return}
 const ev=c.ev,tk=c.tk||{};
 /* fixed decision-window layout: (a) header with category icon, title, sender and date - (b) what happened - (c) why now - (d) what it means for you - (e) up to 3 adviser opinions - (f) options with costs and effects always visible - (g) why-link with the recorded cause */
 const from=ev.from||CATNAME10[c.cat]||'Your office';
 let h='<div class="bn"><span style="display:flex;align-items:center;gap:6px;min-width:0">'+ic('c_'+c.cat,22)+'<span>'+c.title+'</span></span><span style="font-size:11px;font-weight:400;opacity:.85;flex:none;margin-inline-start:auto;padding-inline-start:8px;padding-inline-end:26px;max-width:46%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+from+' &middot; '+dd10(it.d0)+'</span></div>';
 h+='<div class="ibody" style="flex-direction:column;gap:6px;overflow:auto;max-height:calc(100% - 90px)">';
 const _ah=(window.innerHeight||800)<420?42:78;
 h+='<div style="height:'+_ah+'px;border-radius:8px;overflow:hidden;border:2px solid #b8912f;flex:none;display:flex;justify-content:center;background:#2a3a4a;position:relative"><div style="width:'+(_ah*2)+'px;height:'+_ah+'px">'+actThumb(c.ev.art||evArt13(c.ev.id,c.cat),_ah-1).replace('slice','meet')+'</div><span style="position:absolute;left:6px;bottom:4px;font-size:11px;color:#fff;text-shadow:0 1px 2px #000">'+CATNAME10[c.cat]+'</span></div>';
 h+='<div class="itext" style="max-height:none;overflow:visible"><p class="pt" style="font-size:12px">'+c.text+'</p>';
 const why=tk.whyE||'';
 if(why)h+='<p class="pt" style="font-size:12px"><b>Why now:</b> '+why+' <span style="background:#5a3f12;color:#f6e7c6;border-radius:6px;padding:0 9px;min-height:34px;line-height:1.15;font-weight:700;cursor:pointer;white-space:nowrap;display:inline-flex;align-items:center" onclick="whyChain9()">Why is this happening? &#8250;</span></p>';
 if(ev.mean)h+='<p class="pt" style="font-size:12px"><b>What it means for you:</b> '+tok10(ev.mean,tk)+'</p>';
 const AORD=({economy:['fin','ppl','war'],military:['war','for','fin'],politics:['ppl','for','fin'],energy:['fin','ppl','war'],disaster:['ppl','fin','war'],health:['ppl','fin','war'],diplomacy:['for','fin','war'],media:['ppl','spy','for'],crisis:['for','war','fin']})[c.cat]||['war','fin','for'];
 let shown=0;const sn9={};for(const k of AORD.concat(['war','fin','for','spy','ppl'])){if(shown>=3)break;if(sn9[k])continue;sn9[k]=1;if(ev.adv&&ev.adv[k]){h+=adv9(k,tok10(ev.adv[k],tk));shown++}}
 h+='</div></div><div class="mfoot" style="flex-wrap:wrap;gap:6px">';
 ev.opts.forEach((o,i)=>{const nx=o.next?(((EVENTS.find(x=>x.id===o.next.id)||{}).title)||''):'';
  h+='<div class="btn '+(i?'green':'gold')+'" style="flex:1;min-width:150px;flex-direction:column;line-height:1.25;padding:4px 8px;height:auto" onclick="pick9('+i+')"><b style="font-size:12px">'+tok10(o.t,tk)+'</b><span style="font-size:11px;font-weight:700;background:rgba(255,248,224,.95);border-radius:6px;padding:2px 6px;margin-top:3px;text-shadow:none">'+pv10(o,tk)+(nx?' &middot; <span style="color:#7a4e00">Later: '+tok10(nx,tk)+'</span>':'')+'</span></div>'});
 h+='</div>';fmodal(mdl(h,'min(640px,calc(100% - 16px))'))}
window.whyChain9=function(){try{const it=S.scene9;if(!it)return;const c=card10(it);if(!c)return;const tk=c.tk||{};
 let b='<p class="pt"><b>'+c.title+'</b></p>';
 b+='<p class="pt">'+(tk.whyE||'No single cause was recorded. The story director raised this matter because its conditions were met.')+'</p>';
 b+='<p class="pt">Your Chronicle keeps the story so far; the Inbox keeps every letter about it.</p>';
 infoModal('Why is this happening?',b)}catch(e){console.log('why9',e)}};
function pick9(i){const it=S.scene9;if(!it)return;const c=card10(it);const o=c&&c.ev.opts[i];if(!o)return;
 if(o.cost&&o.cost.coins&&S.coins<amt10(o.cost.coins)){toast('Not enough money');return}
 if(o.cost&&o.cost.coins){var _oc=amt10(o.cost.coins);try{(window.__oo22=window.__oo22||[]).push({d:S.day||0,amt:Math.round(_oc),l:c.title||''})}catch(e){}S.coins-=_oc}window._relWhy='Your decision: '+c.title;try{fx10(o,it)}finally{window._relWhy=''}if(c.ev&&c.ev.next){(S.chain10||(S.chain10=[])).push({id:c.ev.next.id,due:S.day+c.ev.next.days,tok:it.tk})}if(o.log)chron9(tok10(o.log,it.tk));
 const ib=(S.inbox10||[]).find(m=>m.ev===it.id);if(ib){ib.read=1;ib.body='<p class="pt">You chose: <b>'+tok10(o.t,it.tk)+'</b>.</p><p class="pt" style="font-size:12px">'+pv10(o,it.tk)+'</p>';ib.ev=null}
 wnews(tok10(o.log||c.title,it.tk));S.scene9=null;closeModal();S.agenda9=null;agenda9();badge10();if(o.go&&S.res)setTimeout(()=>openTrade(it.tk.res||(ident9()||{}).need),60);updHUD()}
/* ---- weekly director + treasurer report ---- */
window.scene9Lapse22=function(){try{const it=S.scene9;if(!it)return CFG10.expireDays;const b=(window.P3S&&window.P3S.byId)?window.P3S.byId(it.id):null;if(b)return b.lapse||14;
  try{if(it.seen&&window.P3S&&P3S.due&&P3S.due()){const q=(window.P3&&P3.st)?P3.st().story:null;const hs=(q&&q.holdSince!=null)?q.holdSince:S.day;return Math.max(1,(hs+10)-it.d0)}}catch(e){}
 }catch(e){}return CFG10.expireDays};
window.isStory9=function(){try{const it=S.scene9;return !!(it&&window.P3S&&window.P3S.byId&&window.P3S.byId(it.id))}catch(e){return false}};
/* F3: a hold-forever decision (unseen, or a story chapter with no due successor) never shows a countdown - the deadline UI only appears when a real expiry path is armed */
window.decHold9=function(){try{const it=S.scene9;return !!(it&&!it.seen)}catch(e){return false}};
const _td10=tickDay;tickDay=function(){snap10();_td10();if(S.over||!MY)return;try{
 if(S.scene9&&!isStory9()&&S.day-S.scene9.d0>=CFG10.expireDays){const c=card10(S.scene9);if(c)chron9('You let the matter of "'+c.title+'" pass.');const ib=(S.inbox10||[]).find(m=>m.ev===S.scene9.id);if(ib){ib.ev=null;ib.body='<p class="pt">No answer was given. The matter passed.</p>'}if(c)inbox10({cat:'politics',title:'Decision expired: '+c.title,from:'Your office',body:'<p class="pt" style="font-size:12px">You did not answer in time, so the matter passed. No option was applied and nothing changed.</p>'});S.scene9=null}
 if(S.day>=7&&S.day>=(S.d24next||0)&&!S.scene9){const it=pickEvent10();if(it){const c=card10(it);S.scene9=it;S.lastWk9=S.day;try{S.d24next=S.day+(11+(hash('d24'+S.day)%6))}catch(e){}inbox10({cat:c.cat,title:c.title,from:CATNAME10[c.cat],ev:it.id});wnews(c.title+'. Tap this bar or open the Inbox.')}else{try{S.d24next=S.day+5}catch(e){}}}
 if(S.day>=CFG10.reportEveryDays&&S.day%CFG10.reportEveryDays===0&&S.lastRp10!==S.day){S.lastRp10=S.day;try{updHUD()}catch(e){}const pd=perDay(),g=Math.round(elecGen()),u=Math.round(elecUse());
  inbox10({cat:'economy',title:'Treasurer: monthly report',from:'Treasurer',body:'<p class="pt" style="font-size:12px">Treasury: <b>'+fmt(S.coins)+'</b>. Income per day: <b>'+fmt(Math.round(pd.coins))+'</b>.</p><p class="pt" style="font-size:12px">Power: '+g+' made, '+u+' used'+(u>g?' (<b style="color:#b02020">short</b>)':'')+'. Mood: '+Math.round(S.appr)+'%. Tax rate: '+(S.taxr||20)+'.</p>'+((ctx10()||{short:[]}).short.length?'<p class="pt" style="font-size:12px;color:#b02020">Short of: '+ctx10().short.map(r=>RESN9[r]||r).join(', ')+'.</p>':'')})}
 if(S.scene9)setNB9();badge10();arrows10()}catch(e){console.log('ev10',e)}};
/* ---- change arrows and tooltips ---- */
function snap10(){S.snap10x={coins:S.coins,pop:S.pop,iron:S.res.iron,wood:S.res.wood,gems:S.gems,appr:S.appr,pw:elecGen()-elecUse()}}
function arrows10(){const a=S.snap10x;if(!a)return;S.chg10={coins:Math.sign(Math.round(S.coins-a.coins)),pop:Math.sign(Math.round(S.pop-a.pop)),iron:Math.sign(Math.round(S.res.iron-a.iron)),wood:Math.sign(Math.round(S.res.wood-a.wood)),gems:Math.sign(Math.round(S.gems-a.gems)),appr:Math.sign(Math.round(S.appr-a.appr)),pw:Math.sign(Math.round((elecGen()-elecUse())-a.pw))};decor10()}
const TIPS10=()=>{const pd=perDay(),I=ident9()||{};return[
 ['gem','Prestige','Standing of your government. Earned by playing: missions, good choices, a calm country and power. Speeds up building and research. Cannot be bought.'],
 ['iron','Iron','Raw metal for factories and arms. Mines make +'+fmt(Math.round(pd.iron||0))+' a day from '+(S.bcnt.iron||0)+' mine'+(S.bcnt.iron===1?'':'s')+', and industry and the army use it. Stock now '+fmt(S.res.iron)+'.'],
 ['wood','Wood','Used in building. Lumber camps make +'+fmt(Math.round(pd.wood||0))+' a day from '+(S.bcnt.sawmill||0)+' camp'+(S.bcnt.sawmill===1?'':'s')+'. Stock now '+fmt(S.res.wood)+'.'],
 ['head','Population','People of your country: '+fmt(S.pop)+' ('+fc(S.pop)+'). Grows with food, health and good mood. Supplies workers and soldiers.'],
 ['coin','Treasury','Money: '+fmt(S.coins)+' ('+fc(S.coins)+'). Income '+(pd.coins>=0?'+':'-')+fmt(Math.abs(Math.round(pd.coins)))+' per day. Taxes, trade and exports add. Buildings, army and aid spend it.']]};
function decor10(){try{const cs=document.querySelectorAll('#topin .cnt'),T=TIPS10(),ch=S.chg10||{};const keys=['gems','iron','wood','pop','coins'];
 cs.forEach((e,i)=>{if(!T[i])return;e.setAttribute('data-tip',i);e.querySelectorAll('.chg').forEach(x=>x.remove());const v=ch[keys[i]];if(v){const m=document.createElement('em');m.className='chg '+(v>0?'up':'dn');m.textContent=v>0?'\u25B2':'\u25BC';e.appendChild(m)}});
 const sc=document.querySelectorAll('#stat .sc'),ST=[['bolt','Electricity','Power made / power used. If use is higher, mines and factories slow down and people get angry.','pw'],['head','Workers','Share of jobs that have workers. Falls when population or health spending is too low.',null],['smile','Mood','Approval among the people. Food, power, jobs, taxes and your decisions move it. Below 40% expect protests.','appr']];
 sc.forEach((e,i)=>{if(!ST[i])return;e.setAttribute('data-stip',i);e.querySelectorAll('.chg').forEach(x=>x.remove());const v=ST[i][3]?ch[ST[i][3]]:0;if(v){const m=document.createElement('em');m.className='chg '+(v>0?'up':'dn');m.textContent=v>0?'\u25B2':'\u25BC';e.appendChild(m)}})}catch(e){}}
const _uh10=updHUD;updHUD=function(){_uh10();decor10();badge10()};
(function(){const tip=document.createElement('div');tip.id='tip10';tip.style.cssText='position:fixed;z-index:99998;display:none;max-width:240px;background:#fff8e0;color:#2a2418;border:2px solid #b8912f;border-radius:8px;padding:7px 9px;font:12px/1.3 Georgia,serif;box-shadow:0 4px 12px rgba(0,0,0,.45);pointer-events:none';document.body.appendChild(tip);
 let tm=null,shown=0;
 const show=(el,x,y)=>{let d=null;if(el.dataset.tip!==undefined){const t=TIPS10()[+el.dataset.tip];d=t}else if(el.dataset.stip!==undefined){const t=[['bolt','Electricity','Power made / used: '+Math.round(elecGen())+' / '+Math.round(elecUse())+'. If use is higher, mines and factories slow down and people get angry.'],['head','Workers','Share of jobs that have workers: '+Math.round(laborF()*100)+'%. Falls when population or health spending is too low.'],['smile','Mood','Approval: '+Math.round(S.appr)+'%. Food, power, jobs, taxes and your decisions move it. Below 40% expect protests.']][+el.dataset.stip];d=t}
  if(!d)return;tip.innerHTML='<div style="display:flex;gap:6px;align-items:center;margin-bottom:3px"><span>'+ic(d[0],18)+'</span><b>'+d[1]+'</b></div>'+d[2];tip.style.display='block';const r=el.getBoundingClientRect();let lx=Math.max(4,Math.min(innerWidth-250,r.left)),ly=r.bottom+6;if(ly+90>innerHeight)ly=Math.max(4,r.top-100);tip.style.left=lx+'px';tip.style.top=ly+'px';shown=Date.now()};
 const hide=()=>{tip.style.display='none'};
 document.addEventListener('mouseover',e=>{const el=e.target.closest&&e.target.closest('[data-tip],[data-stip]');if(el)show(el)});document.addEventListener('mouseout',e=>{if(e.target.closest&&e.target.closest('[data-tip],[data-stip]'))hide()});
 document.addEventListener('touchstart',e=>{const el=e.target.closest&&e.target.closest('[data-tip],[data-stip]');if(!el)return;tm=setTimeout(()=>{show(el);setTimeout(hide,3200)},380)},{passive:true});
 document.addEventListener('touchend',()=>{clearTimeout(tm)},{passive:true});document.addEventListener('touchmove',()=>{clearTimeout(tm)},{passive:true});
 document.addEventListener('click',e=>{if(Date.now()-shown<700&&e.target.closest&&e.target.closest('[data-tip],[data-stip]')){e.stopPropagation();e.preventDefault();return}},true)})();
(function(){const st=document.createElement('style');st.textContent='.chg{font-style:normal;font-size:10px;margin-left:2px;font-weight:bold}.chg.up{color:#4ade50}.chg.dn{color:#ff6a5a}#stat .sc .chg.up{color:#2e9a3a}#stat .sc .chg.dn{color:#d03020}#hudl .fb{position:relative}.bdg{position:absolute;right:-2px;top:-2px;min-width:16px;height:16px;border-radius:8px;background:#c8102e;color:#fff;font:bold 11px/16px sans-serif;text-align:center;border:1.5px solid #fff;font-style:normal;display:none}.ncat{display:flex;gap:7px;align-items:center;margin:0 0 5px}';document.head.appendChild(st)})();
/* ---- news feed with category icons, newsbar tap, chronicle button ---- */
function newsCat10(t){return/war|army|troops|border|military|weapons|arms|spy|agents/i.test(t)?'military':/alliance|embassy|summit|vote|envoy|mediat|refugee|relations/i.test(t)?'diplomacy':/oil|power|grid|blackout|fuel/i.test(t)?'energy':/tax|trade|sold|bought|loan|deal|embargo|boycott|budget|treasury|orders/i.test(t)?'economy':/press|paper|media/i.test(t)?'media':/protest|rally|minister|strike|people/i.test(t)?'politics':'crisis'}
function openNews(){const L=S.log.slice(0,18);let h='<div class="bn"><span>News</span></div><div class="ibody" style="flex-direction:column;overflow:auto;max-height:calc(100% - 90px);padding:6px 10px"><div class="itext" style="max-height:none;overflow:visible">';
 if(!L.length)h+='<p class="pt" style="font-size:12px">No news yet. Press play.</p>';L.forEach(x=>{const c=newsCat10(x.t);h+='<div class="ncat"><span style="flex:none">'+ic('c_'+c,26)+'</span><div style="font-size:12px;line-height:1.3"><span style="opacity:.6;font-size:11px">'+dd10(x.d)+'</span><br>'+x.t+'</div></div>'});
 h+='</div></div><div class="mfoot"><div class="btn green" onclick="closeModal()">Close</div><div class="btn gold" onclick="openMail()">Inbox</div><div class="btn gold" onclick="openChron9()">Chronicle</div></div>';fmodal(mdl(h,'min(560px,calc(100% - 16px))'))}
(function(){const nb=document.getElementById('newsbar');if(nb){nb.style.pointerEvents='auto';nb.style.cursor='pointer';nb.addEventListener('click',()=>{if(S.pick||S.over)return;S.scene9?openScene9():openChron9()})}})();
