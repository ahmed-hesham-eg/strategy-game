/* 4.12 AI-only 5-year simulation report (test module, hash #sim412) */
if(location.hash==='#sim412')setTimeout(()=>{const out={err:[]},o={};try{S.name='T';S.pick=false;beginGame('EGY');closeModal();S.speed=0;S.hoff=1;const _i=infoModal;infoModal=function(){};
 const ks=Object.keys(CD),st0={};ks.forEach(i=>st0[i]={pop:CD[i].pop,army:CD[i].army,coins:CD[i].coins||0});
 let wars=new Set(),alls=new Set(),warLog=[],allyPeak=0,y={};const seenW=new Set(),seenA=new Set();let brokenA=0,prevA=new Set();
 for(let n=1;n<=1825;n++){S.appr=Math.max(S.appr,60);tickDay();if(S.over){S.over=0}
  if(n%15===0){const cur=new Set();W().r.forEach(x=>{const k=x.kind+':'+x.a+'-'+x.b;if(x.kind==='war'){if(!seenW.has(k)){seenW.add(k);warLog.push(x.a+' vs '+x.b+' d'+n+' '+((x.why||x.cb||'')+'').slice(0,40))}}if(x.kind==='alliance'){cur.add(k);seenA.add(k)}});prevA.forEach(k=>{if(!cur.has(k))brokenA++});prevA=cur;allyPeak=Math.max(allyPeak,cur.size)}
  if(n%365===0)y['y'+n/365]=ks.filter(i=>CD[i].pop<st0[i].pop*.5).length}
 o.wars=seenW.size;o.warsSample=warLog.slice(0,6);o.alliancesFormed=seenA.size;o.alliancesBroken=brokenA;o.allyPeak=allyPeak;o.collapsedByYear=y;
 const A=A44();o.nukeStates=ks.filter(i=>(CD[i].nuke||0)>0||(A.nuke&&A.nuke[i])).length;
 const ratio=ks.map(i=>CD[i].army/Math.max(1000,st0[i].army));ratio.sort((a,b)=>a-b);o.armyRatio={min:+ratio[0].toFixed(2),med:+ratio[ratio.length>>1].toFixed(2),max:+ratio[ratio.length-1].toFixed(2)};
 const pr=ks.map(i=>CD[i].pop/st0[i].pop).sort((a,b)=>a-b);o.popRatio={min:+pr[0].toFixed(2),med:+pr[pr.length>>1].toFixed(2),max:+pr[pr.length-1].toFixed(2)};
 const bad=ks.filter(i=>!isFinite(CD[i].pop)||!isFinite(CD[i].army)||CD[i].army<0||CD[i].pop<0||!isFinite(CD[i].coins||0));o.bad=bad.slice(0,5);if(bad.length)out.err.push('bad values '+bad.length);
 const stuck=ks.filter(i=>CD[i].pop===st0[i].pop&&CD[i].army===st0[i].army).length;o.stuck=stuck;if(stuck>ks.length*.5)out.err.push('stuck '+stuck);
 const dead=live44().length;o.live=dead;o.total=ks.length;if(dead<ks.length*.7)out.err.push('too many dead');
 const top=top49().slice(0,3).map(x=>x[0]+':'+Math.round(x[1]));o.top=top;
 if(o.wars>ks.length*2)out.err.push('too many wars');if(o.wars===0)out.err.push('no wars');if(o.alliancesFormed===0)out.err.push('no alliances');
 o.armyTop=ks.map(i=>[i,Math.round(st0[i].army),Math.round(CD[i].army),Math.round(CD[i].army0||0),!!S.cap[i]]).sort((a,b)=>b[2]/Math.max(1000,b[1])-a[2]/Math.max(1000,a[1])).slice(0,3);if(o.armyRatio.max>20)out.err.push('army runaway');
}catch(e){out.err.push(String(e)+(e.stack||'').slice(0,240))}
 const p=document.createElement('pre');p.textContent='AUDIT '+JSON.stringify({err:out.err})+'\nSIM412 '+JSON.stringify(o);document.body.appendChild(p)},1500);
