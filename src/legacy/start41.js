/* 4.1 Start from zero: no research, no advanced buildings, labs 0, nukes only for real nuclear states, first-30-days chain */
const NUC41=['USA','RUS','CHN','GBR','FRA','IND','PAK','PRK','ISR'];
(function(){const _b=beginGame;beginGame=function(iso){const r=_b.apply(this,arguments);try{
 const adv=BLD.filter(b=>b.id!=='port'&&b.id!=='spaceport'&&!UL22.unlOK('bld',b.id)).map(b=>b.id);adv.forEach(id=>{S.bcnt[id]=0});
 S.bcnt.lab=0;S.rdone=S.rdone&&typeof S.rdone==='object'&&!Array.isArray(S.rdone)?{}:(Array.isArray(S.rdone)?[]:S.rdone);
 try{if(!LL.has(MY))S.bcnt.port=2;else{S.bcnt.port=0;S.bcnt.shipyard=0}}catch(e){}
 for(const b in S.rs)S.rs[b]=S.rs[b].map(row=>row.map(()=>0));S.rcur=null;S.rcur2=null;S.rdone=0;try{tech22()}catch(e){}
 S.nukes=NUC41.indexOf(MY)>=0?3:0;
 /* pk134: the starting lab is intended - fix50 sets S.bcnt.lab=1 after this wrapper - so the power
    top-up loops below must count its 5 power use. Left at 0 they topped the grid up without it and
    Malta ended at use 37 against gen 35. */
 S.bcnt.lab=1;
 let use=0;BLD.filter(b=>b.cat!=='p').forEach(b=>use+=(S.bcnt[b.id]||0)*b.use);let gen=0;BLD.filter(b=>b.cat==='p').forEach(b=>gen+=(S.bcnt[b.id]||0)*b.elec);
 while(gen<use*1.1+4){S.bcnt.thermal++;gen+=5}
 S.baseLoad=0;const spare=Math.max(3,Math.round(gen*.03));S.baseLoad=gen-use-spare;S.labor0=use*1.22;
 {let g=0;while(elecGen()<elecUse()*1.03+1&&g++<200)S.bcnt.thermal++}
 S.start41={day:0,adv:adv.length};
 const k=Math.max(2,Math.min(4,Math.round(2*Math.sqrt(S.s||1))));
 S.missions.unshift({t:'Build '+k+' Farms so nobody goes hungry',ic:'food',k:'build',a:'farm',n:k,rw:{coins:8000,gems:8,xp:2}});
 for(let i=0;i<5&&i<S.missions.length;i++)S.missions[i].t='First 30 days '+(i+1)+'/5: '+S.missions[i].t;
 startMission();
 updHUD()}catch(e){console.log('st41',e)}return r}})();
(function(){const _t=tickDay;tickDay=function(){_t();try{if(!S.start41||S.start41.done||S.day<30)return;S.start41.done=1;const ok=S.mi>=5;if(ok){S.gems+=20;S.xp+=5}
 inbox10({cat:'home',title:ok?'First 30 days done: well started':'First 30 days are over',from:'Prime minister',body:'<p class="pt" style="font-size:12px">'+(ok?'You finished the starter plan. Bonus: +20 prestige.':'The starter plan is over. Keep following your missions at your own pace.')+'</p>'})}catch(e){}}})();
if(location.hash==='#start41')setTimeout(()=>{const out={err:[]},o={};try{['EGY','USA','MLT','CHN','ISR','DEU'].forEach(i=>{S.name='T';S.pick=false;beginGame(i);closeModal();const bad=BLD.filter(b=>b.id!=='port'&&b.id!=='spaceport'&&!UL22.unlOK('bld',b.id)&&S.bcnt[b.id]>0).map(b=>b.id);const rd=rcards22();o[i]={nukes:S.nukes,lab:S.bcnt.lab,bad:bad.join(),rd,gen:elecGen(),use:Math.round(elecUse()),food:Math.round(S.res.food),m0:S.missions[0].t};if(bad.length)out.err.push(i+' adv '+bad);if(S.bcnt.lab!==1)out.err.push('lab');if(rd)out.err.push('research');if((NUC41.indexOf(i)>=0)!==(S.nukes>0))out.err.push('nukes '+i);if(!(S.res.food>0)||!(S.coins>0))out.err.push('nostart '+i);if(elecGen()<elecUse())out.err.push('power '+i)});
 S.day=29;tickDay();tickDay();if(!S.start41.done)out.err.push('no30')}catch(e){out.err.push(String(e))}
 const p=document.createElement('pre');p.textContent='AUDIT '+JSON.stringify({err:out.err})+'\nSTART41 '+JSON.stringify(o);document.body.appendChild(p)},1500);
