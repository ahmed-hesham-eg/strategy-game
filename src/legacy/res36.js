/* res36.js (3.6): research screen status on each branch card (what is running, days left, progress, lab dots)
   and REAL unlocks for named Diplomacy and Space cards. */
(function(){
function find(b,name){const R=RTREE[b].rows;for(let r=0;r<R.length;r++)for(let c=0;c<5;c++)if(R[r][c]===name)return[r,c];return null}
function L(b,name){try{const p=find(b,name);return p?nlv(b,p[0],p[1]):0}catch(e){return 0}}
window.rnode36=L;
const U={
 dip:{
  'Benefits for Embassy':'Embassies cost 5% less per level (up to 25%).',
  'Negotiator':'Pacts, alliances and trade deals cost 5% less per level.',
  'International Relations':'Relations with countries where you have an embassy grow by +0.01 a day per level.',
  'Cultural Influence':'+1 prestige every 60 days per level.',
  'Trust-Based Relations':'Relations with your allies grow by +0.02 a day per level.',
  'Rule of Law':'Crime target falls by 3 points per level (see Law and crime).'},
 space:{
  'Rocket Fuel Research':'Space missions cost 5% less per level (up to 25%).',
  'Orbital Satellites':'Espionage is free: you see every rival army through satellites.',
  'Launch Pad Upgrade':'Unlocks building the Spaceport (orbital launch).',
  'Lunar Survey':'Unlocks the Moon mission (moon base).',
  'Mars Lander':'Unlocks the Mars mission.',
  'Venus Probe':'Unlocks the Venus mission.'}};
window.UNLOCK36=U;
/* ---- diplomacy effects ---- */
const _ac=actCost;
actCost=function(a,c){const o=_ac.apply(this,arguments);try{if(o&&o.coins&&a){let m=1;
  if(a.k==='embassy')m-=Math.min(.25,.05*L('dip','Benefits for Embassy'));
  if(a.k==='pact'||a.k==='alliance'||a.k==='trade')m-=Math.min(.25,.05*L('dip','Negotiator'));
  if(a.k==='spy'&&L('space','Orbital Satellites')>=1)return Object.assign({},o,{coins:0});
  if(m<1)return Object.assign({},o,{coins:Math.round(o.coins*m)})}}catch(e){}return o};
window.RL36=function(){return 3*L('dip','Rule of Law')};
const _td=tickDay;
tickDay=function(){const r=_td.apply(this,arguments);
  try{if(!MY||S.over||!S.day||S.pick)return r;
   const ir=L('dip','International Relations'),tr=L('dip','Trust-Based Relations'),ci=L('dip','Cultural Influence');
   if(ir||tr){const al=(function(){try{return[...allies11(MY)]}catch(e){return[]}})();
     for(const i in CD){if(i===MY||(S.cap&&S.cap[i])||S.rel[i]===undefined)continue;const f=S.fl&&S.fl[i]||{};if(ir&&f.embassy)S.rel[i]=Math.min(100,S.rel[i]+.01*ir);if(tr&&al.indexOf(i)>=0)S.rel[i]=Math.min(100,S.rel[i]+.02*tr)}}
   if(ci&&S.day%60===0)S.gems=(S.gems||0)+ci;
   if(L('space','Orbital Satellites')>=1&&S.day%30===0){for(const i in CD){if(i!==MY&&S.fl&&S.fl[i]!==undefined||true){try{fl(i).spied=S.day}catch(e){}}}}
  }catch(e){console.log('res36',e)}
  return r};
/* ---- space gates (vic35 reads these) ---- */
window.SPGATE36={port:function(){return L('space','Launch Pad Upgrade')>=1},moon:function(){return L('space','Lunar Survey')>=1},mars:function(){return L('space','Mars Lander')>=1},venus:function(){return L('space','Venus Probe')>=1},
  disc:function(){return Math.min(.25,.05*L('space','Rocket Fuel Research'))}};
/* ---- card status ---- */
const _or=openResearch;
openResearch=function(){const r=_or.apply(this,arguments);
  try{const keys=Object.keys(RTREE),cards=document.querySelectorAll('.rcard');
   const two=(S.rdone||0)>=8;
   cards.forEach(function(el,i){const k=keys[i];if(!k||el.querySelector('.rs36'))return;
     const runs=[S.rcur,S.rcur2].filter(function(x){return x&&x.b===k});
     let st='';
     if(runs.length){const x=runs[0],nm=RTREE[k].rows[x.r][x.c],pg=x.total?Math.round((1-x.left/x.total)*100):0;
       st='<div style="font-size:10px;font-weight:700;color:#0b5a2a;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+Math.max(0,Math.ceil(x.left/(rate42().r||1)))+' d left &middot; '+pg+'%</div><div style="height:5px;border-radius:3px;background:rgba(0,0,0,.2);overflow:hidden"><div style="height:100%;width:'+pg+'%;background:#2a8a3a"></div></div>'}
     else st='<div style="font-size:11px;opacity:.75">Nothing running here</div>';
     const dots=[0,1].map(function(n){const used=n===0?S.rcur:S.rcur2,open=n===0||two;const mine=used&&used.b===k;return'<i title="Lab '+(n+1)+(open?'':' (locked)')+'" style="display:inline-block;width:10px;height:10px;border-radius:50%;margin-left:3px;border:2px solid #fff;background:'+(!open?'#777':mine?'#2ecc40':used?'#e0a020':'#cfd8dc')+'"></i>'}).join('');
     el.style.position='relative';
     el.insertAdjacentHTML('beforeend','<div class="rs36" style="position:absolute;left:0;right:0;bottom:0;padding:2px 6px 3px;background:rgba(243,230,191,.95);border-radius:0 0 8px 8px;box-sizing:border-box'+(runs.length?'':';display:none')+'">'+st+'</div><div class="rd36" style="position:absolute;right:5px;top:5px;background:rgba(0,0,0,.45);border-radius:8px;padding:2px 4px;line-height:0">'+dots+'</div>')});
  }catch(e){console.log('res36 card',e)}
  return r};
/* ---- unlock text in the card dialog ---- */
const _nc=nodeClick;
nodeClick=function(r,c){const x=_nc.apply(this,arguments);
  try{const nm=RTREE[RB].rows[r][c],u=U[RB]&&U[RB][nm];if(u){const t=document.querySelector('.mdl .pt');if(t)t.insertAdjacentHTML('beforeend','<br><b style="color:#0b5a2a">Unlocks per level: '+u+'</b>')}}catch(e){}
  return x};
if(location.hash==='#res36'){setTimeout(function(){
 var out={err:[],cards:0,status:0,dots:0,embCut:0,negCut:0,irRel:0,ciPres:0,trRel:0,rlCrime:0,spyFree:0,gates:0,unlockTxt:0,runShown:0};
 window.addEventListener('error',function(e){out.err.push(String(e.message))});
 try{
  S.name='T';S.pick=false;beginGame('EGY');closeModal();S.hoff=1;S.coins=5e6;
  openResearch();out.cards=document.querySelectorAll('.rcard').length;out.status=document.querySelectorAll('.rs36').length;out.dots=document.querySelectorAll('.rd36 i').length;closeModal();
  var A=function(k){return ACTS.find(function(x){return x.k===k})},c=CD.FRA;
  var e0=actCost(A('embassy'),c).coins,p0=actCost(A('pact'),c).coins,s0=actCost(A('spy'),c).coins;
  var set=function(b,n,v){var p=find(b,n);S.rs[b][p[0]][p[1]]=v};
  set('dip','Benefits for Embassy',2);set('dip','Negotiator',4);out.embCut=actCost(A('embassy'),c).coins<e0?1:0;out.negCut=actCost(A('pact'),c).coins<p0?1:0;
  set('space','Orbital Satellites',1);out.spyFree=(s0>0&&actCost(A('spy'),c).coins===0)?1:0;
  set('dip','International Relations',3);fl('FRA').embassy=true;S.rel.FRA=50;for(var i=0;i<3;i++)tickDay();out.irRel=S.rel.FRA>50?1:0;
  fl('FRA').alliance=true;set('dip','Trust-Based Relations',3);S.rel.FRA=40;var t0=S.rel.FRA;tickDay();out.trRel=S.rel.FRA>t0?1:0;set('dip','Cultural Influence',2);var g0=S.gems;S.day=59;tickDay();out.ciPres=S.gems>g0?1:0;
  set('dip','Rule of Law',2);out.rlCrime=RL36()===6?1:0;
  out.gates=(!SPGATE36.port()&&!SPGATE36.moon())?1:0;set('space','Launch Pad Upgrade',1);set('space','Lunar Survey',1);out.gates=(out.gates&&SPGATE36.port()&&SPGATE36.moon()&&!SPGATE36.mars())?1:0;
  RB='dip';var p=find('dip','Negotiator');nodeClick(p[0],p[1]);out.unlockTxt=document.body.innerText.indexOf('Unlocks per level')>=0?1:0;closeModal();
  S.rcur={b:'dip',r:0,c:0,left:10,total:20};openResearch();out.runShown=document.body.innerText.indexOf('10 days left')>=0?1:0;closeModal();
 }catch(e){out.err.push(e.message)}
 console.log('AUDIT '+JSON.stringify(out));console.log('RES36 '+JSON.stringify(out));
},1400)}
})();
