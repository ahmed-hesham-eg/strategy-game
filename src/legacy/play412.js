/* audit C: 1-year typical-player playtest (hash #play1y) */
if(location.hash==='#play1y')setTimeout(async()=>{const out={err:[]},o={};window.addEventListener('error',e=>out.err.push('win '+e.message));try{S.name='T';S.pick=false;beginGame('EGY');closeModal();S.speed=0;S.hoff=1;const _i=infoModal;infoModal=function(){};const _t=toast;
 const ids=['sawmill','thermal','farm','mine'].filter(x=>BYID[x]);o.ids=ids;let built=0;
 for(let n=1;n<=365;n++){
  if(n%10===1){S.coins=Math.max(S.coins,50000);ids.forEach(id=>{try{BM={id,q:1};const c0=(S.bld&&JSON.stringify(S.bld).length)||0;doBuild(0);built++}catch(e){out.err.push('build '+e)}})}
  if(n===5){try{doRes(0,0,0)}catch(e){out.err.push('res '+e)}}
  if(n===30){try{const c='FRA';sign44(MY,c,'pact',300);sign44(MY,'DEU','trade',300);o.treaties=allies11(MY).length}catch(e){out.err.push('treaty '+e)}}
  if(n===120){try{const t=live44().filter(i=>i!==MY&&relBase(MY,i)<50)[0];newWar47(t,'att','test');o.war=t}catch(e){out.err.push('war '+e)}}
  if(n===200){try{await svSave(true);const d=S.day;await svLoad();o.saveLoad=[d,S.day]}catch(e){out.err.push('save '+e)}}
  S.appr=Math.max(S.appr,40);tickDay();if(S.over){out.err.push('game over '+S.over);S.over=0}
  if(n%60===0){const bad=[S.coins,S.pop,S.appr,S.units&&S.units.inf].filter(v=>v!==undefined&&!isFinite(v));if(bad.length)out.err.push('nan d'+n)}}
 o.day=S.day;o.coins=Math.round(S.coins);o.pop=S.pop;o.built=built;o.mi=S.mi;if(S.day<300)out.err.push('days not advancing '+S.day);
 const bad=Object.keys(CD).filter(i=>!isFinite(CD[i].pop)||!isFinite(CD[i].army));if(bad.length)out.err.push('country nan')}catch(e){out.err.push(String(e)+(e.stack||'').slice(0,240))}
 const p=document.createElement('pre');p.textContent='AUDIT '+JSON.stringify({err:out.err.slice(0,8)})+'\nPLAY '+JSON.stringify(o);document.body.appendChild(p)},1500);
