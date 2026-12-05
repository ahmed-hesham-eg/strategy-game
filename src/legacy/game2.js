/* ================= LIVE ROUTES, EVENTS, START ================= */
let RT=[],CG=[];
const AMB0=[['CHN','DEU','iron','trade'],['BRA','CHN','food','trade'],['SAU','JPN','oil','trade'],['AUS','CHN','iron','trade'],['RUS','DEU','oil','trade'],['IND','ARE','salt','trade'],['GBR','FRA','','alliance'],['CHN','RUS','','alliance'],['RUS','UKR','','war'],['USA','CHN','','embargo']];
function wnews(t){S.log.unshift({d:S.day,t});if(S.log.length>40)S.log.pop();const s=document.querySelector('#wtick span');if(s){s.textContent='Day '+S.day+': '+t;s.classList.add('on');clearTimeout(window._wt);window._wt=setTimeout(()=>s.classList.remove('on'),6000)}}
function wpick(f){const L=Object.values(CD).filter(c=>c.iso!==MY&&!S.cap[c.iso]&&c.pop>5&&(!f||f(c)));return L[Math.floor(Math.random()*L.length)]}
function wnear(a,max){const L=Object.values(CD).filter(c=>c.iso!==MY&&!S.cap[c.iso]&&c.iso!==a.iso&&c.pop>3&&dist(c.iso)>0&&Math.hypot(c.m.cx-a.m.cx,c.m.cy-a.m.cy)<max);return L[Math.floor(Math.random()*L.length)]}
function wrel(w,a,b,k){return w.r.findIndex(x=>x.kind===k&&((x.a===a&&x.b===b)||(x.a===b&&x.b===a)))}
const PARTRES={};
function partnerRes(i){if(PARTRES[i])return PARTRES[i];const d=(CD[i].dep||[]).filter(x=>x!=='gold');const r=d.length?d[hash('pr'+i)%d.length]:'wood';return PARTRES[i]=(ICONS[r]?r:'wood')}
function landm(i){const m=CD[i].m,p=minv(m.cx,m.cy),lon=p[0],lat=p[1];
  if(lon<-30)return lat>=7.5?'NA':'SA';
  if(lon>110&&lat<-10)return 'OC';
  if(lon>-20&&lon<52&&lat<36&&!(lon>35&&lat>13.5))return 'AF';
  return 'EA'}
function buildRoutes(){const L=[];
  Object.keys(S.fl).forEach(i=>{const f=S.fl[i];if(S.cap[i]||!CD[i]||i===MY)return;if(f.trade)L.push({a:MY,b:i,res:partnerRes(i),kind:'trade'});if(f.sanction)L.push({a:MY,b:i,kind:'embargo'})});
  S.q.forEach(it=>{if(it.t==='trade'&&it.iso&&CD[it.iso]&&it.iso!==MY)L.push({a:it.iso,b:MY,res:it.res,kind:'trade'});if(it.t==='attack'&&it.iso&&CD[it.iso]){if(!it.tot)it.tot=it.left;L.push({a:MY,b:it.iso,kind:'army',pr:1-it.left/it.tot})}});
  W().r.forEach(r=>{if(CD[r.a]&&CD[r.b]&&!S.cap[r.a]&&!S.cap[r.b])L.push({a:r.a,b:r.b,res:r.res,kind:r.kind==='trade'?'amb':r.kind==='embargo'?'wemb':r.kind==='war'?'war':'ally'})});
  return L}
function bezAt(r,u){const v=1-u;return[v*v*r.x0+2*v*u*r.cx+u*u*r.x1,v*v*r.y0+2*v*u*r.cy+u*u*r.y1]}
function bezAng(r,u){const v=1-u;const dx=2*v*(r.cx-r.x0)+2*u*(r.x1-r.cx),dy=2*v*(r.cy-r.y0)+2*u*(r.y1-r.cy);return Math.atan2(dy,dx)}
function cargoSvg(r){const rs=r.res&&ICONS[r.res]?'<circle cx="0" cy="-10" r="5.6" fill="#fff8e0" stroke="#7a5a1a" stroke-width="1"/><svg x="-4.2" y="-14.2" width="8.4" height="8.4" viewBox="0 0 32 32" style="color:#4a3a1a;font-size:8px">'+ICONS[r.res]+'</svg>':'';
  let sh;
  if(r.kind==='army')sh='<path d="M-7 -4L5 0-7 4-4 0z" fill="#ff8a2a" stroke="#fff" stroke-width="1.1" stroke-linejoin="round"/>';
  else if(r.mode){sh='<path d="M-5 -4L5 0-5 4z" fill="#fff4cf" stroke="#4a3a1a" stroke-width="1" stroke-linejoin="round"/>'}
  else sh='<rect x="-8" y="-4.5" width="10" height="7" fill="#e8e0cc" stroke="#3a2a10" stroke-width=".9"/><path d="M2 -3h4l2 3v3H2z" fill="#c0392b" stroke="#3a2a10" stroke-width=".9"/><circle cx="-4" cy="3" r="1.7" fill="#222"/><circle cx="5" cy="3" r="1.7" fill="#222"/>';
  return '<g class="cg"><g class="cr">'+sh+'</g>'+(r.kind==='army'?'':rs)+'</g>'}
function routesSvg(k){RT=[];let o='<g pointer-events="none">';const L=buildRoutes();
  L.forEach(r=>{const A=CD[r.a].m,B=CD[r.b].m;const x0=V.x+A.cx*k,y0=V.y+A.cy*k,x1=V.x+B.cx*k,y1=V.y+B.cy*k;
    if((x0<-60&&x1<-60)||(x0>MW+60&&x1>MW+60)||(y0<-60&&y1<-60)||(y0>MH+60&&y1>MH+60))return;
    const dx=x1-x0,dy=y1-y0,len=Math.hypot(dx,dy)||1;let nx=dy/len,ny=-dx/len;if(ny>0){nx=-nx;ny=-ny}
    const bend=Math.min(len*.22,70);r.x0=x0;r.y0=y0;r.x1=x1;r.y1=y1;r.cx=(x0+x1)/2+nx*bend;r.cy=(y0+y1)/2+ny*bend;
    r.mode=(r.kind==='army'||r.kind==='war'||landm(r.a)===landm(r.b))?'land':'ship';
    const d='M'+x0.toFixed(1)+' '+y0.toFixed(1)+'Q'+r.cx.toFixed(1)+' '+r.cy.toFixed(1)+' '+x1.toFixed(1)+' '+y1.toFixed(1);
    const col=(r.kind==='embargo'||r.kind==='wemb'||r.kind==='war')?'#ff4a3a':r.kind==='army'?'#ff8a2a':r.kind==='ally'?'#8fe0ff':r.kind==='amb'?'#fff4cf':'#ffe27a';
    const w=(r.kind==='army'||r.kind==='war')?2.2:1.4,op=.8,dash=(r.kind==='embargo'||r.kind==='wemb')?'3 4':(r.kind==='army'||r.kind==='war')?'8 4':'none';
    o+='<path d="'+d+'" fill="none" stroke="#1d2a1c" stroke-opacity=".35" stroke-width="'+(w+2)+'"/><path d="'+d+'" fill="none" stroke="'+col+'" stroke-opacity="'+op+'" stroke-width="'+w+'" stroke-dasharray="'+dash+'" stroke-linecap="round"/>';
    const idx=RT.push(r)-1;o+='<path d="'+d+'" fill="none" stroke="transparent" stroke-width="16" data-rt="'+idx+'" style="pointer-events:stroke;cursor:pointer"/>';
    const mk=(m,svg)=>'<g transform="translate('+m[0].toFixed(1)+' '+m[1].toFixed(1)+')"><circle r="8" fill="#fff8e0" stroke="'+col+'" stroke-width="1.6"/>'+svg+'</g>';
    const ik=n=>'<svg x="-6" y="-6" width="12" height="12" viewBox="0 0 32 32">'+ICONS[n]+'</svg>';
    if(r.kind==='embargo'||r.kind==='wemb'){o+=mk(bezAt(r,.5),ik('nosanc'))}
    else if(r.kind==='ally'){o+=mk(bezAt(r,.5),ik('shake'))}
    else if(r.kind==='war'){o+=mk(bezAt(r,.5),ik('swords'));for(let j=0;j<2;j++)o+='<g class="cgm" data-r="'+idx+'" data-p="'+(j*.5)+'" data-d="'+(j?-1:1)+'" data-dur="4200">'+cargoSvg({kind:'army'})+'</g>'}
    else{const n=1;for(let j=0;j<n;j++)o+='<g class="cgm" data-r="'+idx+'" data-p="'+((r.kind==='army'?0:j*.5+((hash(r.a+r.b)%10)/10))%1).toFixed(2)+'" data-d="'+(j?-1:1)+'" data-dur="'+(r.kind==='army'?5000:Math.round(9000+len*18))+'">'+cargoSvg(r)+'</g>'}});
  return o+'</g>'}
function routesBind(){CG=[];document.querySelectorAll('#ov .cgm').forEach(e=>{CG.push({el:e,cr:e.querySelector('.cr'),r:+e.dataset.r,ph:+e.dataset.p,dir:+e.dataset.d,dur:+e.dataset.dur})});rtStep(performance.now(),1)}
let rtLast=0;
function rtStep(t,force){if(!force&&(document.hidden||t-rtLast<40))return;rtLast=t;
  for(let i=0;i<CG.length;i++){const c=CG[i],r=RT[c.r];if(!r)continue;let u=(t/c.dur+c.ph)%1;if(c.dir<0)u=1-u;const p=bezAt(r,u);let a=bezAng(r,u);if(c.dir<0)a+=Math.PI;
    let sx=1;const ca=Math.cos(a);if(ca<0&&r.kind!=='army'&&r.kind!=='war'){a+=Math.PI;sx=-1}
    c.el.setAttribute('transform','translate('+p[0].toFixed(1)+' '+p[1].toFixed(1)+')');
    if(c.cr)c.cr.setAttribute('transform','rotate('+(a*180/Math.PI).toFixed(0)+') scale('+sx+' 1)')}}
(function loop(t){requestAnimationFrame(loop);rtStep(t)})(0);
/* ---- game events that react to play ---- */
function evOpen(){return F2.style.display==='block'}
function evEnvoys(){if(S.coins<5000){toast('You need 5,000 coins to send envoys');return}S.coins-=5000;window._relWhy='You sent envoys to calm the region';try{Object.keys(CD).forEach(i=>{if(i!==MY&&!S.cap[i]&&S.rel[i]<55)rel(i,3)})}finally{window._relWhy=''}note('Envoys calmed the region: relations improved.');updHUD()}
function evGrain(){try{const def=Math.max(0,-foodSurplus());TR.q=Math.max(50000,Math.ceil(def*30/50000)*50000)}catch(e){}openTrade('food');toast('Grain comes by trade contract now: delivery takes a few days.')}
function evSpy(){S.xp+=2;note('Counter-intelligence tightened. +2 experience.');updHUD()}
function gameEvents(){const d=S.day;if(!d||S.over)return;if(d%3===0)worldTick();
  if(d%15===0){const n=Object.keys(S.fl).filter(i=>S.fl[i].trade&&!S.cap[i]&&i!==MY).length;if(n){const g=n*6000;S.coins+=g;note('Trade boom: '+n+' partner'+(n>1?'s':'')+' brought in '+fmt(g)+' coins.')}}
  Object.keys(S.fl).forEach(i=>{const f=S.fl[i];if(!CD[i]||i===MY)return;if(f.sanction){if(!f._sr)f._sr=d;else if(d-f._sr===6&&!S.cap[i]){window._relWhy=CD[i].name+' answered your sanctions with a trade ban';rel(i,-5);window._relWhy='';S.coins=Math.max(0,S.coins-3000);note(CD[i].name+' answered your sanctions with a trade ban (-3,000 coins).')}}else f._sr=0});
  const caps=Object.keys(S.cap);if(caps.length>(S._ncap||0)){S._ncap=caps.length;const c=CD[caps[caps.length-1]];
    if(!evOpen())infoModal('The world reacts','<p class="pt">The fall of '+c.name+' alarmed its neighbours. Several capitals demand an explanation.</p><p class="pt">Send envoys to calm the region, or ignore it and let relations cool.</p>','doc',['Send envoys (5,000)','evEnvoys()']);else note('Neighbours of '+c.name+' are alarmed.')}
  if(d%7===0&&foodSurplus()<0)if(!evOpen()&&!S.scene9&&d%21===0)infoModal('Food shortage','<p class="pt">Your people eat more than your farms produce. The population is shrinking.</p><p class="pt">Sign a grain contract in Trade (delivery takes a few days), or build farms and food plants.</p>','doc',['Buy 2M food (8,000)','evGrain()']);else note('Food shortage: the population is shrinking.');
  if(d%23===0){const r=['oil','iron','wood','concrete'][hash('ev'+d)%4],q=(1+hash('q'+d)%4)*1500;S.res[r]+=q;note('Discovery: '+fc(q)+' '+RNAME[r]+' found in your territory.')}
  if(d%31===0&&!evOpen()&&!S.scene9){const c=Object.values(CD).filter(x=>x.iso!==MY&&!S.cap[x.iso]&&S.rel[x.iso]<35)[0];if(c)infoModal('Spy ring uncovered','<p class="pt">Your security services caught agents from '+c.name+'. Tighten counter-intelligence?</p>','doc',['Tighten','evSpy()'])}
}
/* ---- start screen, fullscreen ---- */
function lockLand(){try{const o=screen.orientation;if(o&&o.lock){const p=o.lock('landscape');if(p&&p.catch)p.catch(()=>{});return}}catch(e){}
  try{const f=screen.lockOrientation||screen.webkitLockOrientation||screen.mozLockOrientation||screen.msLockOrientation;if(f)f.call(screen,'landscape')}catch(e){}}
function fsAsk(){if(window._fsAsk)return;window._fsAsk=1;try{const de=document.documentElement;const rq=de.requestFullscreen||de.webkitRequestFullscreen||de.mozRequestFullScreen||de.msRequestFullscreen;if(rq){const p=rq.call(de,{navigationUI:'hide'});if(p&&p.then)p.then(lockLand,lockLand);else lockLand()}else lockLand()}catch(e){try{lockLand()}catch(_){}}}
(function(){const s=$('#start');if(!s)return;if(ISTEST){s.style.display='none';return}
  s.style.backgroundImage='linear-gradient(#0d2a4acc,#0b1a2eee),url(assets/relief_bg.jpg)';
  $('#stbtn').addEventListener('click',startGame)})();
