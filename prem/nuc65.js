/*bld*/window.__B=(window.__B||[]);window.__B.push('nuc65.js@20261206260000');/*bld*/
/* MA 3 parity: Nuclear Program (three cards), the Espionage dialog and the Hire spies dialog.
   Lane ma3-spy-nuclear, base aefe354 (pk93). Decisions 65-70 in DECISIONS.md.
   Shape comes from catalogue rows 13, 15, 16, 17. Numbers that the shots do not show are ours and
   are named as ours in DECISIONS 68; nothing here is copied from MA 3's balance. */
(function(){
if(window.NUC65)return;window.NUC65=1;
const IC=function(n,s,st){return ic(n,s,st)};
function S65(){S.spies65=S.spies65||{n:0,last:0,ops:[]};S.spies65.ops=S.spies65.ops||[];return S.spies65}
function spyPrice(){return 4000+1500*(S.spyLv||0)}
function spyAct(){try{return ACTS.filter(function(x){return x.k==='spy'})[0]}catch(e){return null}}
/* the perk that makes espionage free is actCost's word, so the operation asks actCost first */
function spyFree(iso){
 try{const a=spyAct(),c=CD[iso];if(!a||!c)return false;const o=actCost(a,c);return !!(o&&o.coins===0)}catch(e){return false}
}
function opCost(q,iso){return spyFree(iso)?0:1500*Math.max(1,q|0)}
function opGems(q,iso){const c=opCost(q,iso);return c===0?0:Math.max(1,Math.round(c/2500))}
function opDays(){return 3}
const EQ={iso:null,obj:'troops',q:1};
const HQ={q:1,iso:null};
function coin(n){return IC('coin',14)+' '+fmt(n)}
function card(art,title,body,ah){
 return '<div style="border:1px solid #8a6b22;border-radius:8px;overflow:hidden;margin-bottom:6px;background:linear-gradient(#f8efd8,#e9d7ae)">'
  +'<div style="height:'+(ah||64)+'px;overflow:hidden;border-bottom:1px solid #8a6b22">'+art+'</div>'
  +'<div style="padding:6px 8px"><div style="font-weight:700;font-size:12.5px;margin-bottom:2px">'+title+'</div>'+body+'</div></div>';
}
/* our own art, same flat style as the military posters */
function missileArt(){
 return '<svg viewBox="0 0 210 96" preserveAspectRatio="xMidYMid slice" style="width:100%;height:100%;display:block">'
  +'<rect width="210" height="96" fill="#2b3a2a"/><rect y="70" width="210" height="26" fill="#3d4a33"/>'
  +'<g transform="translate(105 48) rotate(-28)"><rect x="-7" y="-34" width="14" height="52" rx="7" fill="#d8d4c8" stroke="#4a4438"/>'
  +'<path d="M-7 18 L0 34 L7 18 Z" fill="#b8b2a4" stroke="#4a4438"/><path d="M-7 -34 L0 -46 L7 -34 Z" fill="#b02a22" stroke="#4a4438"/>'
  +'<rect x="-9" y="4" width="18" height="7" fill="#8a8a92"/></g>'
  +'<circle cx="40" cy="26" r="10" fill="#e8e2d2" opacity=".35"/><circle cx="168" cy="20" r="14" fill="#e8e2d2" opacity=".22"/></svg>';
}
function cloudArt(){
 return '<svg viewBox="0 0 210 96" preserveAspectRatio="xMidYMid slice" style="width:100%;height:100%;display:block">'
  +'<rect width="210" height="96" fill="#3a2a22"/><rect y="72" width="210" height="24" fill="#4a3527"/>'
  +'<g transform="translate(105 40)"><path d="M-4 34 L0 4 L4 34 Z" fill="#e0d6c0"/>'
  +'<circle cx="0" cy="-6" r="16" fill="#f0e6cf"/><circle cx="-22" cy="6" r="13" fill="#e6d9bd"/><circle cx="22" cy="6" r="13" fill="#e6d9bd"/>'
  +'<circle cx="-12" cy="-22" r="12" fill="#f6eeda"/><circle cx="12" cy="-22" r="12" fill="#f6eeda"/><circle cx="0" cy="-30" r="10" fill="#fbf5e6"/></g>'
  +'<circle cx="34" cy="18" r="12" fill="#ffb060" opacity=".25"/><circle cx="176" cy="14" r="16" fill="#ffb060" opacity=".18"/></svg>';
}
function banner(art,err,h){
 return '<div style="position:relative;height:'+(h||86)+'px;overflow:hidden;border-bottom:1px solid #8a6b22">'+art
  +(err?'<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(60,20,10,.55);color:#ffe9c9;font-weight:700;font-size:13px;text-align:center;padding:0 10px">'+err+'</div>':'')
  +'</div>';
}
/* ---------------- 1. nuclear program ---------------- */
function nuclear(){
 const n=S.nukes||0;
 const wide=(window.innerWidth||0)>=700&&(window.innerHeight||0)<620;
 const ah=wide?112:64;
 let h='<div class="bn"><span>Nuclear Program</span></div><div class="sbody" style="padding:7px;max-height:calc(100vh - '+(wide?'132':'250')+'px);overflow:auto;overscroll-behavior:contain">';
 if(wide)h+='<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;align-items:start">';
 h+=card(poster('nuke',4),'Nuclear Program',
  '<div class="pt" style="font-size:12px">Warheads ready: <b>'+n+'</b>. A warhead costs 20 uranium, 50 rare earth metals and 100,000 coins, and takes 20 days.</div>'
  +'<div class="btn gold" style="width:100%;margin-top:7px;min-height:40px;display:flex;align-items:center;justify-content:center" onclick="NUC65.build()">Build a warhead</div>',ah);
 h+=card(missileArt(),'ICBM',
  '<div style="display:flex;align-items:center;gap:8px"><div id="n65icbm" style="flex:1;border:1px solid #8a6b22;border-radius:6px;padding:5px 10px;font-size:16px;font-weight:700;text-align:center;background:#fdf6e4">'+n+'</div>'
  +'<div style="flex:none;opacity:.85">'+IC('rocket',26)+'</div></div>'
  +'<div class="pt" style="font-size:11px;opacity:.8;margin-top:4px">Warheads loaded and ready to fly. One launch uses one.</div>',ah);
 const can=n>0;
 h+=card(cloudArt(),'Nuclear War',
  '<div class="pt" style="font-size:12px">A strike destroys the target. Every nuclear power that does not trust you fires back.</div>'
  +(can?'<div class="btn red" style="width:100%;margin-top:7px;min-height:40px;display:flex;align-items:center;justify-content:center" onclick="NUC65.launch()">Launch</div>'
       :'<div class="btn" style="width:100%;margin-top:7px;min-height:40px;display:flex;align-items:center;justify-content:center;opacity:.55" onclick="toast(\'You need a warhead first. Build one in Nuclear Program.\')">No warhead ready</div>'),ah);
 if(wide)h+='</div>';
 h+='</div>';
 fmodal(mdl(h,'min(560px,calc(100% - 16px))'));
}
function build(){try{buildNuke();closeModal();nuclear()}catch(e){toast('Could not start the warhead')}}
function launch(){
 if((S.nukes||0)<1){toast('You need a warhead first.');return}
 pickCountry('Launch at which country?',function(iso){closeModal();setTimeout(function(){try{openActModal(ACTS.find(function(x){return x.k==='nuke'}),CD[iso])}catch(e){toast('The launch is not ready')}},80)});
}
/* ---------------- 2. espionage ---------------- */
const OBJ=[['troops','Troops'],['factories','Factories'],['resources','Resources']];
function objLabel(k){const o=OBJ.filter(function(x){return x[0]===k})[0];return o?o[1]:'Troops'}
function esp(iso){
 const c=CD[iso];if(!c)return;
 if(EQ.iso!==iso){EQ.iso=iso;EQ.q=1}
 const s=S65(),q=Math.max(1,EQ.q|0),cost=opCost(q,iso),gm=opGems(q,iso);
 const short=s.n<q, broke=(S.coins||0)<cost, noGem=(S.gems||0)<gm;
 const shrt=(window.innerHeight||0)<560;
 let h='<div class="bn"><span>'+c.name+'</span></div>';
 h+=banner(poster('spy',1),short?'Spies - not enough spies':'',shrt?58:86);
 h+='<div class="sbody" style="padding:7px;max-height:calc(100vh - '+(shrt?186:250)+'px);overflow:auto;overscroll-behavior:contain">'
  +'<div class="pt" style="font-size:12px;margin-bottom:7px">Gather intelligence about this state\'s army</div>'
  +'<div style="font-size:11px;font-weight:700;opacity:.8;margin-bottom:3px">Operation Objective</div>'
  +'<select id="n65obj" onchange="NUC65.setObj(this.value)" style="width:100%;min-height:38px;font-size:13px;border:1px solid #8a6b22;border-radius:6px;background:#fdf6e4;color:#3a2a10;padding:0 8px">'
  +OBJ.map(function(o){return '<option value="'+o[0]+'"'+(EQ.obj===o[0]?' selected':'')+'>'+o[1]+'</option>'}).join('')+'</select>'
  +'<div style="font-size:11px;font-weight:700;opacity:.8;margin:8px 0 3px">Number of spies</div>'
  +'<div style="display:flex;align-items:center;gap:6px">'
  +'<div style="flex:1;border:1px solid #8a6b22;border-radius:6px;background:#fdf6e4;display:flex;align-items:center;min-height:44px"><input id="n65q" type="number" min="1" max="99" value="'+q+'" oninput="NUC65.setQ(this.value)" style="flex:1;min-width:0;border:0;background:transparent;font-size:15px;font-weight:700;text-align:center;color:#3a2a10;outline:none">'
  +'<div onclick="NUC65.bump(1)" style="flex:none;display:flex;align-items:center;justify-content:center;width:44px;height:44px;border-left:1px solid #8a6b22;cursor:pointer;font-size:13px">&#9650;</div></div>'
  +'<div class="btn teal" style="flex:none;height:44px;min-height:44px!important;min-width:56px;display:flex;align-items:center;justify-content:center;padding:0 10px" onclick="NUC65.bump(10)">+10</div></div>'
  +'<div style="display:flex;align-items:center;gap:6px;margin-top:8px;font-size:12px"><span>Spies: <b>'+s.n+'</b> '+IC('user',15)+'</span>'
  +'<div class="btn teal" style="height:44px;min-height:44px!important;min-width:56px;display:flex;align-items:center;justify-content:center;padding:0 12px" onclick="NUC65.hire(\''+iso+'\')">Hire</div></div>'
  +'<div style="font-size:12px;margin-top:8px">Cost: <b>'+(cost===0?'Free, satellites':coin(cost))+'</b></div>'
  +'<div style="display:flex;gap:7px;margin-top:'+(shrt?'6':'9')+'px">'
  +'<div class="btn gold" style="flex:1;min-height:40px;display:flex;align-items:center;justify-content:center;'+(short||noGem?'opacity:.5':'')+'" onclick="NUC65.run(1)">Instantly'+(gm?(' '+IC('gem',13)+gm):'')+'</div>'
  +'<div class="btn green" style="flex:1;min-height:40px;display:flex;align-items:center;justify-content:center;'+(short||broke?'opacity:.5':'')+'" onclick="NUC65.run(0)">Hire</div>'
  +'</div>'
  +(shrt?'':'<div class="pt" style="font-size:10.5px;opacity:.75;margin-top:6px">A hired operation runs for '+opDays()+' days. The more agents you send, the more likely one is caught.</div>')
  +'</div>';
 fmodal(mdl(h,'min(460px,calc(100% - 16px))'));
}
function setObj(v){EQ.obj=v;esp(EQ.iso)}
function setQ(v){const n=Math.max(1,Math.min(99,Math.floor(+v||1)));EQ.q=n;const c=CD[EQ.iso];const s=S65();
 const el=document.getElementById('n65q');if(el&&+el.value!==n)el.value=n;
 const cost=opCost(n);const dlg=document.querySelector('.dlg');if(dlg){const t=dlg.querySelectorAll('div');}
 esp(EQ.iso)}
function bump(d){EQ.q=Math.max(1,Math.min(99,(EQ.q|0)+d));esp(EQ.iso)}
function run(instant){
 const s=S65(),iso=EQ.iso,c=CD[iso];if(!c)return;
 const q=Math.max(1,EQ.q|0),cost=opCost(q,iso),gm=opGems(q,iso);
 if(s.n<q){toast('Spies - not enough spies');return}
 if(instant){if((S.gems||0)<gm){toast('Not enough gems');return}
  S.gems-=gm;s.n-=q;updHUD();closeModal();resolve({iso:iso,obj:EQ.obj,n:q,instant:1});return}
 if((S.coins||0)<cost){toast('Not enough coins');return}
 S.coins-=cost;s.n-=q;s.ops.push({iso:iso,obj:EQ.obj,n:q,left:opDays()});updHUD();closeModal();
 note('Operation against '+c.name+' started: '+objLabel(EQ.obj).toLowerCase()+', '+q+' spies, '+opDays()+' days.');
 toast('Agents sent. Report in '+opDays()+' days.');
}
/* ---------------- 3. hire spies ---------------- */
function hire(iso){
 HQ.iso=iso||EQ.iso;HQ.q=Math.max(1,HQ.q|0);
 const p=spyPrice(),d=p-4000,s=S65(),tot=p*HQ.q;
 let h='<div class="bn"><span>'+IC('user',15)+' Spies</span></div><div class="sbody" style="padding:10px">'
  +'<div style="display:flex;align-items:center;gap:8px;border:1px solid #8a6b22;border-radius:8px;padding:7px 9px;background:#fdf6e4">'
  +'<div style="flex:1;font-size:15px;font-weight:700">'+coin(tot)+(d>0?'<span style="color:#a81818;font-size:12px;font-weight:700;margin-left:6px">-'+fmt(d)+'</span>':'')+'</div>'
  +'<div class="btn teal" style="flex:none;width:44px;height:44px;min-width:44px!important;min-height:44px!important;display:flex;align-items:center;justify-content:center;padding:0" onclick="NUC65.hbump(1)">+</div></div>'
  +'<div style="font-size:11px;font-weight:700;opacity:.8;margin:9px 0 3px">Quantity</div>'
  +'<div style="display:flex;align-items:center;gap:6px">'
  +'<div style="flex:1;border:1px solid #8a6b22;border-radius:6px;background:#fdf6e4;display:flex;align-items:center;min-height:44px"><input type="number" min="1" max="99" value="'+HQ.q+'" oninput="NUC65.hset(this.value)" style="flex:1;min-width:0;border:0;background:transparent;font-size:15px;font-weight:700;text-align:center;color:#3a2a10;outline:none">'
  +'<div onclick="NUC65.hbump(1)" style="flex:none;display:flex;align-items:center;justify-content:center;width:44px;height:44px;border-left:1px solid #8a6b22;cursor:pointer;font-size:13px">&#9650;</div></div>'
  +'<div class="btn teal" style="flex:none;height:44px;min-height:44px!important;min-width:56px;display:flex;align-items:center;justify-content:center;padding:0 10px" onclick="NUC65.hbump(10)">+10</div></div>'
  +'<div style="display:flex;gap:7px;margin-top:10px">'
  +'<div class="btn" style="flex:1;min-height:40px;display:flex;align-items:center;justify-content:center" onclick="NUC65.hclose()">Cancel</div>'
  +'<div class="btn green" style="flex:1;min-height:40px;display:flex;align-items:center;justify-content:center" onclick="NUC65.hireDo()">Hire</div></div>'
  +'<div class="pt" style="font-size:10.5px;opacity:.75;margin-top:7px">You have '+s.n+' spies. The price rises with your spy network level, so a wider network costs more per agent.</div>'
  +'</div>';
 fmodal(mdl(h,'min(420px,calc(100% - 16px))'));
}
function hset(v){HQ.q=Math.max(1,Math.min(99,Math.floor(+v||1)));hire(HQ.iso)}
function hbump(d){HQ.q=Math.max(1,Math.min(99,(HQ.q|0)+d));hire(HQ.iso)}
function hclose(){if(EQ.iso)esp(EQ.iso);else closeModal()}
function hireDo(){
 const s=S65(),p=spyPrice(),q=HQ.q,tot=p*q;
 if((S.coins||0)<tot){toast('Not enough coins');return}
 S.coins-=tot;s.n+=q;s.last=p;updHUD();
 note(q+' spies hired for '+fmt(tot)+' coins.');
 toast('Hired '+q+' spies');
 if(EQ.iso)esp(EQ.iso);else closeModal();
}
/* ---------------- the operation's report ---------------- */
function report(op){
 const c=CD[op.iso];if(!c)return{short:'nothing',long:'nothing'};
 if(op.obj==='factories'){
  const f=Math.max(2,Math.round((c.army||0)/6000));
  return{short:'about '+f+' arms factories.',
   long:'Our agents put '+c.name+'\'s arms industry at about '+f+' factories, enough to keep '+fmt(c.army||0)+' power in the field. The count is an estimate: two of the sites could not be entered.'};
 }
 if(op.obj==='resources'){
  const k=c.coins||0;
  return{short:'about '+fmt(k)+' coins in the treasury.',
   long:'Their treasury holds about '+fmt(k)+' coins. The figure comes from two clerks we pay in '+c.name+', so treat it as close, not exact.'};
 }
 return{short:fmt(c.army||0)+' power.',
  long:'Their army stands at '+fmt(c.army||0)+' power. It will show on the map and on their card.'};
}
function resolve(op){
 const c=CD[op.iso];if(!c)return;
 const risk=Math.min(.5,.05*op.n*(1-0.1*(S.spyLv||0)));
 if(Math.random()<risk){
  window._relWhy='Your agents were caught in '+c.name;
  try{rel(op.iso,-8)}catch(e){}
  window._relWhy='';
  note('Your agents were caught in '+c.name+'. Relations fell.');
  try{inbox10({cat:'military',tab:'int',iso:op.iso,title:'Agents caught in '+c.name,from:'Intelligence',body:'<p class="pt" style="font-size:12px">The operation failed. '+c.name+' caught our agents and relations fell by 8.</p>'})}catch(e){}
  return;
 }
 const r=report(op);
 try{fl(op.iso).spied=S.day}catch(e){}
 note('Espionage report: '+c.name+' fields '+r.short);
 try{inbox10({cat:'military',tab:'int',iso:op.iso,title:'Espionage report: '+c.name,from:'Intelligence',body:'<p class="pt" style="font-size:12px">'+r.long+'</p>'})}catch(e){}
}
function opsTick(){
 const s=S65();if(!s.ops.length)return;
 const done=[];
 s.ops.forEach(function(o){o.left--;if(o.left<=0)done.push(o)});
 s.ops=s.ops.filter(function(o){return o.left>0});
 done.forEach(function(o){try{resolve(o)}catch(e){}});
}
/* ---------------- the warhead is spent when the strike is ordered ---------------- */
/* The strike only decrements S.nukes when its 6-day action completes (index.html nuke()), so without
   a reservation the card kept saying 1 and a second launch could be ordered on the same warhead, and
   the arsenal could end at -1. The order now takes the warhead, and the completion's own decrement is
   cancelled by the hold counter, so the count can never go below zero. */
function nukeHold(){S.nuke65hold=S.nuke65hold||0;return S.nuke65hold}
const _runAct=window.runAct;
window.runAct=function(k,off,inst){
 if(k==='nuke'){
  const a=ACTS.filter(function(x){return x.k==='nuke'})[0];
  const c=CD[SH&&SH.iso];
  if((S.nukes||0)<1){toast('No warhead ready. Build one in Nuclear Program.');return}
  if(inst&&c&&a){const gm=Math.max(1,Math.ceil(actDays(a,c)*.7));if((S.gems||0)<gm){toast('Not enough prestige');return}}
  S.nukes=(S.nukes||0)-1;S.nuke65hold=nukeHold()+1;
  try{return _runAct.apply(this,arguments)}catch(e){S.nukes=(S.nukes||0)+1;S.nuke65hold=Math.max(0,nukeHold()-1);throw e}
 }
 return _runAct.apply(this,arguments);
};
const _nuke=window.nuke;
window.nuke=function(){
 if(nukeHold()>0){S.nuke65hold=nukeHold()-1;S.nukes=(S.nukes||0)+1}
 const r=_nuke.apply(this,arguments);
 if((S.nukes||0)<0)S.nukes=0;
 return r;
};

/* ---------------- wiring: the military menu and the country sheet ---------------- */
const _milGo=window.milGo;
window.milGo=function(i){
 if(i===1){pickCountry('Spy on which country?',function(iso){esp(iso)});return}
 if(i===4){nuclear();return}
 return _milGo.apply(this,arguments);
};
const _nukeModal=window.nukeModal;
window.nukeModal=function(){nuclear()};
const _actModal=window.openActModal;
window.openActModal=function(a,c,off){
 if(a&&a.k==='spy'){esp(c.iso);return}
 return _actModal.apply(this,arguments);
};
try{if(window.P3&&P3.onDay)P3.onDay(opsTick)}catch(e){}
window.NUC65={nuclear:nuclear,esp:esp,hire:hire,run:run,setObj:setObj,setQ:setQ,bump:bump,hset:hset,hbump:hbump,hireDo:hireDo,hclose:hclose,build:build,launch:launch,opsTick:opsTick,spyPrice:spyPrice,opCost:opCost,opGems:opGems,state:S65};
/* ---------------- gate: one warhead, two launches, and the satellite perk ---------------- */
if(/^#p3t65c$/.test(location.hash)){setTimeout(function(){
 const out={err:[]};
 try{
  P3.testGame('EGY');P3.st().tut={i:0,done:1};closeModal();S.hoff=1;S.speed=0;
  S.p3.story.nextDay=99999;S.d24next=99999;S.calm50=0;S.scene9=null;
  S.nukes=1;S.nuke65hold=0;S.coins=400000;S.gems=300;S.q=[];
  SH.iso='IND';
  runAct('nuke',0,0);
  out.afterFirst=S.nukes;out.q1=S.q.filter(function(x){return x.k==='nuke'}).length;
  if(out.afterFirst!==0)out.err.push('the warhead was not spent when the strike was ordered');
  if(out.q1!==1)out.err.push('the strike was not queued');
  runAct('nuke',0,0);
  out.afterSecond=S.nukes;out.q2=S.q.filter(function(x){return x.k==='nuke'}).length;
  if(out.q2!==1)out.err.push('a second strike was queued on one warhead');
  if(out.afterSecond!==0)out.err.push('the arsenal moved on a refused launch');
  try{nuke(CD.IND)}catch(e){}
  out.afterResolve=S.nukes;out.hold=S.nuke65hold||0;
  if(out.afterResolve<0)out.err.push('the arsenal went negative');
  if(out.afterResolve!==0)out.err.push('the completion spent a second warhead');
  if(out.hold!==0)out.err.push('the hold counter did not clear');
  const _ac=actCost;actCost=function(){return {coins:0}};
  out.perkFree=opCost(3,'IND');out.perkGems=opGems(3,'IND');
  actCost=_ac;
  if(out.perkFree!==0)out.err.push('the free-espionage perk does not reach the operation price');
  out.normalCost=opCost(3,'IND');
  if(out.normalCost!==4500)out.err.push('the operation price is not 1500 per spy');
  esp('IND');
  const hs=[].slice.call(document.querySelectorAll('div')).filter(function(e){return e.textContent==='Hire'&&/NUC65.hire/.test(e.getAttribute('onclick')||'')})[0];
  out.hireH=hs?Math.round(hs.getBoundingClientRect().height):0;
  if(out.hireH<40)out.err.push('the inline Hire is '+out.hireH+'px tall');
  const box=function(el){const r=el.getBoundingClientRect();return [Math.round(r.width),Math.round(r.height)]};
  const pick=function(txt,fn){return [].slice.call(document.querySelectorAll('div')).filter(function(e){return e.textContent===txt&&new RegExp(fn).test(e.getAttribute('onclick')||'')})[0]};
  out.esp10=pick('+10','NUC65.bump')?box(pick('+10','NUC65.bump')):null;
  if(!out.esp10||out.esp10[1]<40)out.err.push('the espionage +10 is '+(out.esp10?out.esp10.join('x'):'missing'));
  hire('IND');
  out.plus=pick('+','NUC65.hbump')?box(pick('+','NUC65.hbump')):null;
  out.h10=pick('+10','NUC65.hbump')?box(pick('+10','NUC65.hbump')):null;
  if(!out.plus||out.plus[0]<40||out.plus[1]<40)out.err.push('the hire + button is '+(out.plus?out.plus.join('x'):'missing'));
  if(!out.h10||out.h10[1]<40)out.err.push('the hire +10 is '+(out.h10?out.h10.join('x'):'missing'));
 }catch(e){out.err.push(String(e&&e.message||e))}
 P3.report('P3T65C',out);
},1800)}

/* ---------------- gate: the real buttons, not the functions ---------------- */
if(/^#p3t65b$/.test(location.hash)){setTimeout(function(){
 const out={err:[]};
 try{
  P3.testGame('EGY');P3.st().tut={i:0,done:1};closeModal();S.hoff=1;S.speed=0;
  S.p3.story.nextDay=99999;S.d24next=99999;S.calm50=0;S.scene9=null;S.nukes=1;S.coins=400000;S.gems=200;
  const _s=document.getElementById('start');if(_s){_s.style.display='none';_s.classList.add('gone')}
  openMil();
  const tiles=[].slice.call(document.querySelectorAll('.pster'));
  out.tiles=tiles.length;
  out.f2len=(document.getElementById('f2')||{}).innerHTML?document.getElementById('f2').innerHTML.length:0;
  out.pg=document.querySelectorAll('.pgrid').length;out.allpster=document.querySelectorAll('.pster').length;
  out.f2disp=(document.getElementById('f2')||{}).style?document.getElementById('f2').style.display:'?';
  const nucTile=tiles[4];if(nucTile){nucTile.click();out.nucTap=/ICBM/.test(document.body.innerText)}
  if(!out.nucTap)out.err.push('the Nuclear Program tile does not open the new screen');
  closeModal();openMil();
  const spyTile=[].slice.call(document.querySelectorAll('.pster'))[1];
  if(spyTile){spyTile.click();
   const rows=[].slice.call(document.querySelectorAll('.row'));
   out.pickRows=rows.length;
   const fr=rows[0];
   if(fr){out.pickName=(fr.innerText||'').split('\n')[0];fr.click();
    const t=document.body.innerText;
    out.espTap=(t.match(/Gather intelligence about this state/)||['none'])[0];
    out.espHasObj=!!document.getElementById('n65obj');
    if(!out.espHasObj)out.err.push('the Espionage action does not open the new dialog');
    const hire=[].slice.call(document.querySelectorAll('div')).filter(function(e){return e.textContent==='Hire'&&/NUC65.hire/.test(e.getAttribute('onclick')||'')})[0];
    out.hireBtn=!!hire;if(hire){hire.click();out.hireOpen=/Quantity/.test(document.body.innerText);if(!out.hireOpen)out.err.push('the inline Hire opens nothing')}
   }else out.err.push('the country picker listed no rows');
  }else out.err.push('no Espionage tile');
 }catch(e){out.err.push(String(e&&e.message||e))}
 P3.report('P3T65B',out);
},1800)}

/* ---------------- screenshot hooks (no assertions) ---------------- */
function shot(kind){try{P3.testGame('EGY');var _s=document.getElementById('start');if(_s){_s.style.display='none';_s.classList.add('gone')};P3.st().tut={i:0,done:1};closeModal();S.hoff=1;S.speed=0;
 S.p3.story.nextDay=99999;S.d24next=99999;S.calm50=0;S.scene9=null;S.nukes=2;S.spyLv=1;S.coins=500000;S.gems=300;
 S65().n=0;if(kind==='n')nuclear();else if(kind==='e'){EQ.iso=null;esp('FRA')}else if(kind==='h'){EQ.iso='FRA';hire('FRA')}
}catch(e){console.log('n65shot',e)}}
if(/^#n65n$/.test(location.hash))setTimeout(function(){shot('n')},2600);
if(/^#n65e$/.test(location.hash))setTimeout(function(){shot('e')},2600);
if(/^#n65h$/.test(location.hash))setTimeout(function(){shot('h')},2600);
/* ---------------- gate ---------------- */
if(/^#p3t65a$/.test(location.hash)){setTimeout(function(){
 const out={err:[]};
 try{
  P3.testGame('EGY');P3.st().tut={i:0,done:1};closeModal();S.hoff=1;S.speed=0;
  S.p3.story.nextDay=99999;S.d24next=99999;S.calm50=0;S.scene9=null;
  S.nukes=2;S.spyLv=0;S.coins=500000;S.gems=300;
  nuclear();
  const t=document.querySelector('#f2 .dlg')?document.querySelector('#f2 .dlg').innerText:'';
  out.nuc=(t.match(/Nuclear Program/)||[])[0]?'ok':'missing';
  out.icbm=(t.match(/ICBM/)||[])[0]?'ok':'missing';
  out.war=(t.match(/Nuclear War/)||[])[0]?'ok':'missing';
  out.count=/2/.test(t);
  if(out.nuc!=='ok'||out.icbm!=='ok'||out.war!=='ok')out.err.push('a nuclear card is missing');
  const n0=S.nukes;try{S.nukes=0;nuclear();const t2=document.querySelector('#f2 .dlg').innerText;out.locked=/No warhead ready/.test(t2);if(!out.locked)out.err.push('launch is lit with no warhead');S.nukes=n0}catch(e){out.err.push('no-warhead state threw '+e.message)}
  esp('FRA');
  const e1=document.querySelector('#f2 .dlg');const et=e1?e1.innerText:'';
  out.title=(et.split('\n')[0]||'').slice(0,24);
  out.sub=/Gather intelligence about this state/.test(et);
  out.objsel=!!document.getElementById('n65obj')&&document.getElementById('n65obj').options.length===3;
  out.errBanner=/Spies - not enough spies/.test(et);
  if(!out.sub)out.err.push('the subtitle is missing');
  if(!out.objsel)out.err.push('the objective dropdown does not carry three options');
  if(!out.errBanner)out.err.push('the banner does not say spies are short');
  const c0=S.coins,g0=S.gems;
  hire('FRA');
  const h1=document.querySelector('#f2 .dlg');const ht=h1?h1.innerText:'';
  out.hq=/Quantity/.test(ht);out.hplus=/\+10/.test(ht);
  if(!out.hq||!out.hplus)out.err.push('the hire dialog is missing a field');
  HQ.q=3;hireDo();
  out.spies=S65().n;if(out.spies!==3)out.err.push('hiring 3 spies left '+out.spies);
  out.spent=c0-S.coins;if(out.spent!==3*spyPrice())out.err.push('the hire charged '+out.spent);
  esp('FRA');EQ.q=2;run(1);
  out.instantSpies=S65().n;out.gemSpent=g0-S.gems;
  if(out.instantSpies!==1)out.err.push('an instant operation used the wrong number of spies');
  if(!(out.gemSpent>0))out.err.push('an instant operation charged no gems');
  hire('FRA');HQ.q=2;hireDo();esp('FRA');EQ.q=2;const c1=S.coins;run(0);
  out.queued=S65().ops.length;if(out.queued!==1)out.err.push('a hired operation did not queue');
  if(S.coins>=c1)out.err.push('a hired operation charged nothing');
  const op=S65().ops[0];if(op){op.left=1;opsTick();out.resolved=S65().ops.length===0;if(!out.resolved)out.err.push('the operation never resolves')}
  out.inbox=(S.inbox10||[]).filter(function(m){return /Espionage report|Agents caught/.test(m.title||'')}).length;
  if(!out.inbox)out.err.push('the operation wrote no report');
 }catch(e){out.err.push(String(e&&e.message||e))}
 P3.report('P3T65A',out);
},1700)}
})();
