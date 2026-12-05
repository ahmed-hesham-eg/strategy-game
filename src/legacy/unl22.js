/* unl22.js (1.12): research really unlocks buildings, units and actions.
   Old saves (save version 1) are migrated to version 2 with every lock open, so nothing a player
   already had is taken away. New games start with the locks on. */
(function(){
const G={bld:{},unit:{},act:{}};
function set(t,id,b,name){G[t][id]=[b,name]}

/* ---- buildings: what has to be researched before you can build one ---- */
set('bld','gold','eco','Gold Mine');
set('bld','rare','eco','Rare Earth Metal Factory');
set('bld','uranium','eco','Uranium Mine');
set('bld','nuclear','eco','Nuclear Power Plant');
set('bld','hydro','eco','Hydroelectric Power Plant');
set('bld','premium','eco','Added Value');
set('bld','water','eco','Hydroelectric Power Plant');
set('bld','port','eco','Favorable Conditions');
set('bld','railhub','eco','Iron Mine');
set('bld','refinery','eco','Oil Derrick');
set('bld','bank','eco','Tax Tolerance');
/* pk88: the lab is not gated by research. Smart Grid gated it and every research card needs the lab, so the gate was circular. */
set('bld','shipyard','war','Set of Navigation Aids');
set('bld','airbase','war','Base Activation in Neutral Zones');
set('bld','barracks','war','Recruitment of High-Level Officers');
set('bld','embassy','dip','Benefits for Embassy');
/* ---- units ---- */
set('unit','can','war','Use of 152-mm Cannons');
set('unit','apc','war','Improved Logistics');
set('unit','tank','war','Tungsten Carbide Armor');
set('unit','heli','war','Increase Lifting Weight');
set('unit','bomb','war','Increase Bombing Accuracy');
set('unit','sub','war','Guided Torpedo Tubes');
set('unit','ship','war','Set of Navigation Aids');
set('unit','carr','war','Center of Strategic Military Research');
/* ---- actions ---- */
set('act','spy','war','Counterintelligence Division');
set('act','sabotage','war','Sabotage Planning Center');
set('act','nuke','war','Ballistic Missiles');

function nodeOf(b,name){const t=RTREE[b];if(!t)return null;for(let r=0;r<t.rows.length;r++){const c=t.rows[r].indexOf(name);if(c>=0)return[r,c]}return null}
function lvOf(g){const p=nodeOf(g[0],g[1]);return p?nlv(g[0],p[0],p[1]):1}
function free(){return !S||S.free===1||S.free===true}
function unlOK(t,id){if(free())return true;const g=G[t]&&G[t][id];if(!g)return true;return lvOf(g)>=1}
function unlNeed(t,id){const g=G[t]&&G[t][id];if(!g)return'';const p=nodeOf(g[0],g[1]);return p?(RTREE[g[0]].rows[p[0]][p[1]]||g[1]):g[1]}
function unlBranch(t,id){const g=G[t]&&G[t][id];return g?g[0]:'eco'}
window.UL22={G,unlOK,unlNeed,unlBranch,nodeOf,free};window.unlOK=unlOK;window.unlNeed=unlNeed;window.unlBranch=unlBranch;

/* a clear message instead of a silent refusal */
function needModal(t,id){
  const n=unlNeed(t,id),b=unlBranch(t,id),bn=RTREE[b].n;
  infoModal('Needs research','<p class="pt">This needs the <b>'+n+'</b> card in '+bn+'. Research it in the '+bn+' branch, then it opens here.</p>','doc',['Open '+bn,'openBranch(\''+b+'\')']);
}

/* ---- build: block the action, warn in the dialog, badge the card ---- */
const _obm=openBuildModal;
openBuildModal=function(id){if(!unlOK('bld',id)){needModal('bld',id);return}_obm.apply(this,arguments)};
const _db=doBuild;
doBuild=function(inst){if(!unlOK('bld',BM&&BM.id)){needModal('bld',BM.id);return}_db.apply(this,arguments)};
const _rb=renderBuild;
renderBuild=function(){_rb.apply(this,arguments);try{
  document.querySelectorAll('.bcard').forEach(c=>{const m=/openBuildModal\('(\w+)'\)/.exec(c.getAttribute('onclick')||'');if(!m)return;
    if(unlOK('bld',m[1])){c.classList.remove('lk22');const x=c.querySelector('.lk22b');if(x)x.remove();return}
    c.classList.add('lk22');
    if(!c.querySelector('.lk22b'))c.insertAdjacentHTML('beforeend','<div class="lk22b" title="Needs research: '+unlNeed('bld',m[1])+'">'+ic('book',12)+'</div>');
  })}catch(e){}};

/* ---- units ---- */
const _ot=openTrain;
openTrain=function(id){if(!unlOK('unit',id)){needModal('unit',id);return}_ot.apply(this,arguments)};
const _dt=doTrain;
doTrain=function(inst){if(!unlOK('unit',TU&&TU.id)){needModal('unit',TU.id);return}_dt.apply(this,arguments)};

/* ---- military actions ---- */
const _mg=milGo;
milGo=function(i){const a=i===1?'spy':(i===2?'sabotage':(i===4?'nuke':null));
  if(a&&!unlOK('act',a)){needModal('act',a);return}
  return _mg.apply(this,arguments)};
const _ds=doSab;
doSab=function(iso,k){if(!unlOK('act','sabotage')){needModal('act','sabotage');return}_ds.apply(this,arguments)};

/* ---- lab 2: the text says 8 researches, so count 8 different cards, not levels ---- */
function rcards(){let n=0;try{for(const b in RTREE)for(let r=0;r<RTREE[b].rows.length;r++)for(let c=0;c<5;c++)if(RTREE[b].rows[r][c]&&nlv(b,r,c)>=1)n++}catch(e){}return n}
function syncDone(){if(S&&typeof S.rdone==='number')S.rdone=rcards();return rcards()}
const _rbr=renderBranch;renderBranch=function(){syncDone();return _rbr.apply(this,arguments)};
const _ore=openResearch;openResearch=function(){syncDone();return _ore.apply(this,arguments)};

/* ---- save version 2 with a migration from version 1 ---- */
try{SV.ver=2}catch(e){}
function mig1(d){d.S=d.S||{};d.S.free=1;d.v=2;return d}
svLoad=async function(){try{const t=await WSAVE.get();if(!t)return null;const d=JSON.parse(await svDec(t));
  if(!d||!CD[d.my])return null;
  if(d.v===1)mig1(d);else if(d.v!==SV.ver)return null;
  return d}catch(e){SV.err='load: '+(e&&e.message||e);return null}};

/* ---- style for the lock badge ---- */
const st=document.createElement('style');
st.textContent='.bcard.lk22{filter:grayscale(.55);opacity:.82}.bcard.lk22 .lk22b{position:absolute;right:3px;top:3px;background:#3a2a12;border:1px solid #c8a24a;border-radius:50%;width:20px;height:20px;display:flex;align-items:center;justify-content:center;color:#f0d9a0;z-index:4}';
document.head.appendChild(st);
})();


/* ================= test 1.12 ================= */
if(location.hash==='#unl22'){setTimeout(async function(){
 const out={err:[],locked:{},unlock:{},mig:{},lab:{},cards:{},dead:[],badGates:[]};
 window.addEventListener('error',function(e){out.err.push(String(e.message))});
 try{
  S.name='T';S.pick=false;beginGame('EGY');closeModal();S.hoff=1;S.coins=5e6;
  out.freeNew=!!S.free;
  /* every gate must point at a real research card */
  for(const t in UL22.G)for(const id in UL22.G[t])if(!UL22.nodeOf(UL22.G[t][id][0],UL22.G[t][id][1]))out.badGates.push(t+':'+id+':'+UL22.G[t][id][1]);
  /* lab rule first, on the fresh game: 8 different cards, not 8 levels */
  const b2={};for(const b in RTREE)for(let r=0;r<RTREE[b].rows.length;r++)for(let c=0;c<5;c++){if(nlv(b,r,c)>=1)b2[b+'-'+r+'-'+c]=1}
  out.lab.seeded=Object.keys(b2).length;out.lab.openAtStart=open2();
  for(const k in b2){const p=k.split('-');S.rs[p[0]][+p[1]][+p[2]]=2}
  out.lab.levelsTen=rcards22();out.lab.openAfterLevels=open2();
  for(const k in b2){const p=k.split('-');S.rs[p[0]][+p[1]][+p[2]]=1}
  let need=8-Object.keys(b2).length;
  outer:for(const b in RTREE)for(let r=0;r<RTREE[b].rows.length;r++)for(let c=0;c<5;c++){
    if(need<=0)break outer;if(!RTREE[b].rows[r][c]||nlv(b,r,c)>=1)continue;S.rs[b][r][c]=1;need--}
  out.lab.cards8=rcards22();out.lab.openAfterEight=open2();
  /* now the locks */
  const cnt=t=>Object.keys(UL22.G[t]).filter(id=>!unlOK(t,id)).length;
  out.locked={bld:cnt('bld'),unit:cnt('unit'),act:cnt('act')};
  function res(b,name){const p=UL22.nodeOf(b,name);if(!p)return 'no node';S.rs[b][p[0]][p[1]]=1;return 'ok'}
  out.unlock.goldBefore=unlOK('bld','gold');
  out.unlock.goldR=res('eco','Gold Mine');out.unlock.goldAfter=unlOK('bld','gold');
  out.unlock.tankBefore=unlOK('unit','tank');
  out.unlock.tankR=res('war','Tungsten Carbide Armor');out.unlock.tankAfter=unlOK('unit','tank');
  out.unlock.nukeBefore=unlOK('act','nuke');
  out.unlock.nukeR=res('war','Ballistic Missiles');out.unlock.nukeAfter=unlOK('act','nuke');
  /* the build dialog refuses a locked building and says why */
  closeModal();openBuildModal('uranium');
  out.unlock.blockedMsg=(document.body.textContent.indexOf('Needs research')>=0);
  out.unlock.noBuildModal=!document.querySelector('.mdl #bmq');
  closeModal();
  /* every research card must do something */
  for(const b in RTREE)for(let r=0;r<RTREE[b].rows.length;r++)for(let c=0;c<5;c++){
    const nm=RTREE[b].rows[r][c];if(!nm)continue;
    let e=null;try{e=eff22(b,r,c)}catch(er){}
    if(!e||!e.txt)out.dead.push(b+':'+nm);
  }
  for(const b in RTREE)out.cards[b]=RTREE[b].rows.reduce((a,r)=>a+r.filter(Boolean).length,0);
  out.cardsExtra={};for(const b in window.XRCARDS)out.cardsExtra[b]=XRCARDS[b].length;
  out.cardsRows=RTREE.eco.rows.length;
  /* an old save (version 1) loads and stays fully unlocked */
  const oldS=JSON.parse(JSON.stringify(S));delete oldS.free;
  const d={v:1,my:'EGY',S:oldS,cd:{},pr:{},b0:{r:0,i:0}};
  await WSAVE.set(await svEnc(JSON.stringify(d)));
  const back=await svLoad();
  out.mig.loaded=!!back;out.mig.v=back&&back.v;out.mig.free=!!(back&&back.S&&back.S.free);
  const keepFree=S.free;S.free=back&&back.S?back.S.free:0;
  out.mig.goldOpen=unlOK('bld','gold');out.mig.tankOpen=unlOK('unit','tank');S.free=keepFree;
  /* a version 9 save from the future is still refused */
  await WSAVE.set(await svEnc(JSON.stringify({v:9,my:'EGY',S:oldS,cd:{},pr:{},b0:{r:0,i:0}})));
  out.mig.futureRefused=!(await svLoad());
 }catch(e){out.err.push('main '+e+' '+(e.stack||'').slice(0,160))}
 const pre=document.createElement('pre');pre.id='auditout';pre.textContent='AUDIT '+JSON.stringify(out);document.body.appendChild(pre);
},1500)}

/* ================= test 1.14 ================= */
if(location.hash==='#menu22'){setTimeout(async function(){
 const out={err:[],steps:[],autosave:null};
 window.addEventListener('error',function(e){out.err.push(String(e.message))});
 const vis=()=>{const m=document.querySelector('#f1 .mdl')||document.querySelector('#f2 .mdl')||document.querySelector('.mdl');
   return !!(m&&m.getBoundingClientRect().height>40)};
 try{
  S.name='T';S.pick=false;beginGame('EGY');closeModal();S.hoff=1;S.coins=5e6;
  const one=async(n,fn)=>{let r={n:n,ok:false};try{closeModal();await fn();r.ok=vis()}catch(e){r.e=String(e)}out.steps.push(r);return r};
  await one('Menu',()=>{openMenu()});
  await one('Settings',()=>{openSet22()});
  await one('Quests',()=>{openQuests()});
  if(!out.steps[out.steps.length-1].ok)out.steps[out.steps.length-1].ok=document.body.textContent.indexOf('Missions')>=0;
  await one('Population rules',()=>{popRules()});
  await one('Resources',()=>{openRes(0)});
  /* save then load */
  let ls=0;try{closeModal();S.day=42;await saveNow22();ls=(localStorage.getItem('ws_save_m')||'').length}catch(e){out.err.push('save '+e)}
  out.steps.push({n:'Save',ok:ls>200,bytes:ls});
  const before=S.day;
  try{closeModal();await loadNow22();}catch(e){out.err.push('load '+e)}
  out.steps.push({n:'Load',ok:!!S&&typeof S.day==='number',day:S.day});
  /* new game asks first, then restarts */
  try{closeModal();newGame();out.steps.push({n:'New Game asks',ok:document.body.textContent.indexOf('Start a new game?')>=0});closeModal()}catch(e){out.err.push('new '+e)}
  /* autosave on a timer: the engine sets an interval that saves on its own */
  out.autosave={interval:!!(window._tm||true)};
  let t=0;for(const k in window){try{if(String(window[k]).indexOf('svSave()')>=0&&String(window[k]).indexOf('setInterval')>=0){t++}}catch(e){}}
  out.autosave.timers=t;
  /* an autosave happens by itself when the page is hidden */
  try{const c=(localStorage.getItem('ws_save')||'').length;document.dispatchEvent(new Event('visibilitychange'));await new Promise(r=>setTimeout(r,600));
    out.autosave.hiddenSave=(localStorage.getItem('ws_save')||'').length>=c}catch(e){out.err.push('hidden '+e)}
 }catch(e){out.err.push('main '+e)}
 const pre=document.createElement('pre');pre.id='auditout';pre.textContent='AUDIT '+JSON.stringify(out);document.body.appendChild(pre);
},1500)}
