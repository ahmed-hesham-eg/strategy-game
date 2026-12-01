/* ---------- batch 2: the player never hits the storage quota ----------
   Autosave payloads live in IndexedDB (large quota). localStorage keeps the small metas, the three manual slots
   (unchanged format, so a rollback to the audit baseline still opens them), and one rollback mirror of the current
   country's latest autosave. Nothing is removed from localStorage until the IndexedDB copy reads back identical.
   The full-storage warning stays as a last resort for manual slots. */
const IDB50=(function(){
 let dbp=null;
 function db(){if(dbp)return dbp;dbp=new Promise(function(res,rej){try{const r=indexedDB.open('ws50',1);
  r.onupgradeneeded=function(){r.result.createObjectStore('a')};
  r.onsuccess=function(){res(r.result)};r.onerror=function(){dbp=null;IDB50.dead=true;rej(r.error)}}catch(e){IDB50.dead=true;rej(e)}});return dbp}
 function tx(d,mode,fn){return new Promise(function(res,rej){const t=d.transaction('a',mode);const q=fn(t.objectStore('a'));t.oncomplete=function(){res(q&&q.result!==undefined?q.result:true)};t.onerror=function(){rej(t.error)}})}
 return{
  ok:function(){return !!window.indexedDB},
  put:function(k,v){return db().then(function(d){return tx(d,'readwrite',function(s){return s.put(v,k)})})},
  get:function(k){return db().then(function(d){return tx(d,'readonly',function(s){return s.get(k)})}).then(function(v){return v===true||v===undefined?null:v})},
  del:function(k){return db().then(function(d){return tx(d,'readwrite',function(s){return s.delete(k)})})}
 }})();
function autoKeysAll50ls(){const out=[];try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.indexOf('ws_save_a_')===0)out.push(k)}}catch(e){}return out}
/* autosaves are found by their metas; the payloads may be in IndexedDB only */
autoKeysAll50=function(){const out=[];try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.indexOf('ws_meta_a_')===0){const iso=k.slice(10);if(CD[iso])out.push(akeys50(iso))}}}catch(e){}return out};
const _loadK93=loadK50;
loadK50=async function(keys){if(!keys)return null;
 if(keys[0].indexOf('ws_save_a_')===0&&IDB50.ok()&&!IDB50.dead){
  try{let t=await IDB50.get(keys[0]);if(!t)t=ls50(keys[0]);if(!t)return null;
   const txt=await svDec(t);let d=JSON.parse(txt);if(d&&d.v===1){d.S=d.S||{};d.S.free=1;d.v=2}
   if(!d||d.v!==SV.ver||!CD[d.my])return null;if(AR59.test(txt)){await ensureMig59();if(window.MIG59)d=migWalk59(d,0)}return d}catch(e){IDB50.dead=true}}
 return _loadK93.apply(this,arguments)};
const _prune93=pruneAutos50;
pruneAutos50=function(force){try{const all=autoKeysAll50().map(function(k){return{k:k,m:metaK50(k)}}).filter(function(x){return x.m});all.sort(function(a,b){return(a.m.at||0)-(b.m.at||0)});const over=all.length-(force?SV.capAuto-1:SV.capAuto);
 for(let i=0;i<over&&i<all.length;i++){ls50(all[i].k[0],null);ls50(all[i].k[1],null);try{IDB50.del(all[i].k[0])}catch(e){}}}catch(e){}};
const _svSave93=svSave;
svSave=async function(force,slot){slot=slot||'auto';
 if(slot!=='auto'||!IDB50.ok()||IDB50.dead)return _svSave93.apply(this,arguments);
 if(!S||S.pick||!S.missions||!S.name)return{ok:false,err:'no game'};
 const keys=keys50(slot);if(!keys)return{ok:false,err:'bad slot'};
 let w=0;while(SV.busy&&w++<40)await new Promise(function(r){setTimeout(r,50)});
 SV.busy=true;
 try{
  if(S.over){try{await IDB50.del(keys[0])}catch(e){}ls50(keys[0],null);ls50(keys[1],null);SV.last='';return{ok:false,err:'game over'}}
  try{const a=S.away27||{};const n={at:Date.now(),day:S.day,coins:S.coins,pop:CD[MY].pop};S.away27={at:n.at,day:n.day,coins:n.coins,pop:n.pop,d0:a.d0!=null?a.d0:n.day,c0:a.c0!=null?a.c0:n.coins,p0:a.p0!=null?a.p0:n.pop}}catch(e){}
  const j=JSON.stringify(svSnap());if(j===SV.last&&!force)return{ok:true,same:true};
  const e=await svEnc(j);if(e.length>SV.max){SV.err='Save too large ('+e.length+')';return{ok:false,err:SV.err}}
  await IDB50.put(keys[0],e);
  const back=await IDB50.get(keys[0]);if(back!==e){SV.err='save did not stick';return{ok:false,err:SV.err}}
  const meta={day:S.day,my:MY,name:CD[MY].name,coins:Math.round(S.coins),at:Date.now(),date:fmtDate50(),size:e.length};
  ls50(keys[1],JSON.stringify(meta));
  /* rollback mirror: the current country's latest autosave also stays in localStorage; older mirrors go */
  try{ls50(keys[0],e);autoKeysAll50ls().forEach(function(k){if(k!==keys[0])ls50(k,null)})}catch(e2){}
  SV.last=j;pruneAutos50();SV.saves++;SV.err='';return{ok:true,meta}}
 catch(er){/* IndexedDB failed (private-mode style): fall back to the old localStorage path so saving still works */
  IDB50.dead=true;SV.busy=false;return _svSave93.apply(this,arguments)}finally{SV.busy=false}};
/* one-time move of existing localStorage autosave payloads into IndexedDB, removed only after a verified read-back */
(async function(){if(!IDB50.ok())return;try{const ls=autoKeysAll50ls();if(!ls.length)return;
 let keep=null,kAt=-1;ls.forEach(function(k){const m=metaK50(['x',k.replace('ws_save_a_','ws_meta_a_')]);if(m&&typeof m.at==='number'&&m.at>kAt){kAt=m.at;keep=k}});
 for(const k of ls){const v=ls50(k);if(v==null)continue;await IDB50.put(k,v);const back=await IDB50.get(k);if(back===v&&k!==keep)ls50(k,null)}}catch(e){console.log('idb mig',e)}})();
/* long games on browsers without CompressionStream exceed the old 44k guard; the stores can hold much more now */
SV.max=400000;
