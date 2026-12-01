/* p3_90_survey (lane 5): scan-only Arabic leak survey. Opens each surface through the game's own entry points with
   realistic state and reports the Latin-letter text it finds per surface. It never changes text, and it is not a fix. */
(function(){
if(!/^#p3t90/.test(location.hash))return;
setTimeout(async function(){
 const out={err:[],table:[],surfaces:0};
 const sl=function(ms){return new Promise(function(r){setTimeout(r,ms)})};
 /* allowed proper names and units are not leaks */
 const ALLOW=/^(USA|UK|UN|EU|GDP|ISO|AI|ID|XP|HP|km|cm|mm|kg|km2|m2|USD|EUR|EGP|M|k|K|B|G|T|bn|mn)$/;
 const vis=function(el){try{const s=getComputedStyle(el);if(s.display==='none'||s.visibility==='hidden'||parseFloat(s.opacity)===0)return false;const r=el.getBoundingClientRect();return r.width>0&&r.height>0}catch(e){return false}};
 const scan=function(root){
   const hits=[];if(!root)return hits;
   const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;
   while(n=w.nextNode()){
     const t=n.nodeValue;if(!t||!/[A-Za-z]{3,}/.test(t))continue;
     const p=n.parentElement;if(!p||!vis(p))continue;
     const words=(t.replace(/[\u0600-\u06FF]+/g,' ').match(/[A-Za-z][A-Za-z0-9]{2,}/g)||[]).filter(function(x){return !ALLOW.test(x)&&!/^[A-Z][A-Z0-9]{1,}$/.test(x)});
     words.forEach(function(x){hits.push(x)});
   }
   return hits};
 const last=function(){return [].slice.call(document.querySelectorAll('.dlg,.mdl')).pop()};
 const rec=function(name,hits,d){
   const uniq=Array.from(new Set(hits));
   let ttl='';try{ttl=d?(d.innerText||'').split('\n')[0].slice(0,22):''}catch(e){}
   out.table.push({s:name,open:d?1:0,t:ttl,n:hits.length,u:uniq.length,ex:uniq.slice(0,3)});
   out.surfaces++;
 };
 /* wait until the translation pass has settled: the dialog's text must stop changing for two checks */
 const settle=async function(){
   let prev='',same=0;
   for(let i=0;i<20;i++){
     await sl(150);
     const d=last();const t=d?(d.textContent||''):'';
     if(t===prev){if(++same>=2)return} else {same=0}
     prev=t;
   }
 };
 const go=async function(name,fn){
   try{const r=fn();if(r&&r.then)await r;await settle();
     const d=last();rec(name,scan(d||document.body),d);
     try{closeModal()}catch(e){}
     await sl(80);
   }catch(e){out.err.push(name+': '+(''+e.message).slice(0,60))}
 };
 try{
   PREF22.lang='ar';try{lang22()}catch(e){};await sl(400);
   S.name='T';S.pick=false;beginGame('DZA');closeModal();await sl(400);
   PREF22.lang='ar';try{lang22()}catch(e){};await sl(400);
   /* realistic state: an ally, a war, trade, mail */
   const isos=Object.keys(CD).filter(function(i){return i!==MY&&CD[i].m});
   const A=isos[0],W2=isos[1];
   try{fl(A).alliance=1;fl(A).embassy=1;fl(A).pact=1;fl(A).trade=1}catch(e){}
   try{fl(W2).embassy=1;S.rel[W2]=12}catch(e){}
   try{S.w47=S.w47||{};S.w47.wars=S.w47.wars||[];if(!S.w47.wars.some(function(x){return x.e===W2}))S.w47.wars.push({e:W2,since:S.day||1})}catch(e){}
   try{if(typeof plog44==='function'){plog44(A,'Allied with '+CD[A].name+' for protection.');plog44(A,'Signed a trade deal with '+CD[A].name+' for iron (a shortage).')}}catch(e){}
   /* first batch: the surfaces main asked for */
   await go('dossier(ally)',function(){openForeign3(A)});
   await go('dossier(war)',function(){openForeign3(W2)});
   await go('mail',function(){openMail()});
   await go('chronicle',function(){openChron9()});
   /* the real Country sheet screen has six tabs; openSheet only has 4 pages, so scan this one through openCountry34 */
   for(const tb of [['id','Country'],['vic','Victory'],['eco','Economy'],['cul','Culture'],['env','Environment'],['law','Law']]){
     await go('country sheet: '+tb[1],function(){openCountry34(tb[0])});
   }
   await go('rank',function(){openRank29()});
   await go('council',function(){openCouncil()});
   await go('gov',function(){openGov()});
   await go('treasury',function(){openTreasury()});
   await go('cabinet',function(){openCabinet16()});
   await go('leader',function(){openLeader26()});
   await go('quests',function(){openQuests()});
   await go('trade',function(){openTrade()});
   await go('war',function(){openWar47(W2)});
   await go('peace',function(){openPeace47(W2)});
   await go('settings',function(){openSet22()});
   await go('load',function(){openLoad50()});
   await go('menu',function(){openMenu()});
 }catch(e){out.err.push('x '+e.message)}
 out.total=out.table.reduce(function(a,b){return a+b.n},0);
 P3.report('P3T90',out);
},3000);
})();
