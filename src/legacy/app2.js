/* ================= SHELL ================= */

let CUR=null;
function refreshOpen(){if(CUR&&CUR.o.re)CUR.o.re()}
function panel(x,y,w,h,inner,cls){return '<div class="panel '+(cls||'')+'" style="left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px">'+inner+'</div>'}
function xb(x,y,fn){return '<div class="xbtn" style="left:'+x+'px;top:'+y+'px" onclick="'+(fn||'closeMain()')+'">'+ic('x',26)+'</div>'}
let toastT;function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>e.classList.remove('on'),2600)}
function chip(icon,txt,extra){return '<span style="display:inline-flex;align-items:center;gap:4px;'+(extra||'')+'">'+ic(icon,26)+txt+'</span>'}
/* ================= NAV ================= */
const MAINNAV=[['shake','openEmbassy()'],['helmet','openArmy()'],['tradeship','openTrade()'],['factory','openBuild()'],['flask','openResearch()'],['swords','openMil()'],['trophy','openVictory()']];
const GROUPS={dip:[['shake',0],['swords',1],['gift',2],['book',3],['smile',4]],mil:[['swords','openMil()'],['helmet','openArmy()'],['crate','openArsenal()']],quest:[['book','openQuests()'],['trophy','openVictory()'],['gear','openMenu()']]};
/* ================= HUD ================= */
function tri(r){const d=S.last[r]!==undefined?S.res[r]-S.last[r]:0;return d>=0?ic('tria',16):ic('tri',16)}
/* ================= MAP ================= */
const V={x:0,y:0,k:.5};
const CLIM=c=>{const lat=c.lat,lon=c.lon;if(lat>62)return 'tun';if(lat>10&&lat<34&&lon>-18&&lon<62)return 'des';if(lat>30&&lat<48&&lon>50&&lon<110)return 'ste';if(Math.abs(lat)<14&&lon>-85)return 'trop';if(lat<-18&&lat>-35&&lon>112&&lon<150)return 'des';return 'tem'};
function buildMap(){
  const svg=$('#map');let d='<defs>';
  const G={des:['#e2c488','#c8a062'],tem:['#9ab55e','#6f9440'],trop:['#6aa653','#3f8434'],tun:['#d9dfc8','#aab59a'],ste:['#cdbb7e','#a99a58']};
  for(const k in G)d+='<linearGradient id="g_'+k+'" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="'+G[k][0]+'"/><stop offset="1" stop-color="'+G[k][1]+'"/></linearGradient>';
  d+='<radialGradient id="sea" cx=".4" cy=".5" r=".9"><stop offset="0" stop-color="#2a76a8"/><stop offset="1" stop-color="#174a76"/></radialGradient><pattern id="wv" width="40" height="22" patternUnits="userSpaceOnUse"><path d="M0 11q10-8 20 0t20 0" fill="none" stroke="#ffffff22" stroke-width="1.5"/></pattern><pattern id="tx" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="3" cy="4" r="1" fill="#00000014"/><circle cx="10" cy="10" r="1.2" fill="#ffffff22"/></pattern></defs>';
  d+='<rect x="-3000" y="-3000" width="13200" height="12000" fill="#3a6a84"/><clipPath id="landclip">'+MAP.map(function(m){return '<path d="'+m.d+'"/>'}).join('')+'</clipPath>'+'<g id="world" style="will-change:transform"><rect x="-3000" y="-3000" width="13200" height="12000" fill="#3a6a84"/><image id="seaov" href="assets/map/seaov_lo.webp" x="0" y="-501.94" width="7200" height="4633.37" preserveAspectRatio="none" style="pointer-events:none"/><image id="seaov2" href="" x="0" y="-501.94" width="7200" height="4633.37" preserveAspectRatio="none" style="pointer-events:none" opacity="0"/><g id="shelf">'+MAP.map(function(m){return '<path d="'+m.d+'" fill="none" stroke="#a9d2e2" stroke-opacity=".30" stroke-width="7" stroke-linejoin="round"/>'}).join('')+'</g><g clip-path="url(#landclip)" id="landlay"><image id="landlo" href="assets/map/landlow.jpg" x="0" y="-501.94" width="7200" height="4633.37" preserveAspectRatio="none"/><g id="landhi" style="display:none"></g><image id="landsoft" href="assets/map/landbake.jpg" x="0" y="-501.94" width="7200" height="4633.37" preserveAspectRatio="none" style="display:none" opacity="0"/></g>'+'<g clip-path="url(#landclip)" id="coastedge">'+MAP.map(function(m){return '<path d="'+m.d+'" fill="none" stroke="#4a3719" stroke-opacity=".30" stroke-width="1.1" stroke-linejoin="round"/>'}).join('')+'</g>';
  MAP.forEach(m=>{d+='<path class="cp" data-i="'+m.id+'" d="'+m.d+'" fill="#000" fill-opacity=".001" stroke="#ffffff" stroke-opacity="1" stroke-width=".75" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>'});
  d+='</g><g id="ov"></g>';svg.innerHTML=d;
  V.k=Math.max(.22,MW/1546*.45);const [mx,my]=mproj(-42,34);V.x=MW/2-mx*V.k;V.y=MH/2-my*V.k;clampV();drawMap()}
function clampV(){const w=7200*V.k;V.x=Math.min(100,Math.max(MW-w-100,V.x));const top=mproj(0,83)[1]*V.k;V.y=Math.min(-top+60,Math.max(MH-mproj(0,-58)[1]*V.k-4,V.y))}
let drawQ=0;function drawMap(){if(drawQ)return;drawQ=requestAnimationFrame(()=>{drawQ=0;paintMap()})}
function paintMap(){if(window.__lk!==undefined&&window.__lk!==V.k){clearTimeout(window.__rt);window.__rt=setTimeout(function(){var im=document.querySelector('#landlay image');if(im){im.style.opacity='0.999';requestAnimationFrame(function(){im.style.opacity=''})}},150)}window.__lk=V.k;try{var _st=document.querySelector('#start');if(window.loadLand&&(!_st||_st.classList.contains('gone')||getComputedStyle(_st).display==='none'))window.loadLand();}catch(e){}try{var _hi=document.getElementById('landhi'),_lo=document.getElementById('landlo');if(_hi&&_lo){var _w=V.k>=0.9;if(_w&&!_hi.childNodes.length){for(var _j=0;_j<4;_j++)for(var _i=0;_i<4;_i++){var _t=document.createElementNS('http://www.w3.org/2000/svg','image');var _yb=[0,1158,2316,3475,4633],_xb=[0,1800,3600,5400,7200];_t.setAttribute('href','assets/map/lt_'+_i+'_'+_j+'.jpg');_t.setAttribute('x',_xb[_i]);_t.setAttribute('y',(-501.94+_yb[_j]).toFixed(2));_t.setAttribute('width',_xb[_i+1]-_xb[_i]);_t.setAttribute('height',_yb[_j+1]-_yb[_j]);_t.setAttribute('preserveAspectRatio','none');_t.addEventListener('load',function(){window.__lt=(window.__lt||0)+1;if(window.__lt>=16){try{paintMap()}catch(e){}}});_hi.appendChild(_t)}}var _all=(window.__lt||0)>=16;if(_w!==(_hi.style.display!=='none')){_hi.style.display=_w?'':'none'}var _lh=_w&&_all;if(_lh!==(_lo.style.display==='none')){_lo.style.display=_lh?'none':''}}var _s1=document.getElementById('seaov'),_s2=document.getElementById('seaov2');if(_s1&&_s2){var _u=Math.max(0,Math.min(1,(V.k-1)/2));if(_u>0&&!_s2.getAttribute('href')&&!window.__s2){window.__s2=1;var _im2=new Image();_im2.onload=function(){_s2.setAttribute('href','assets/map/seaov2.png')};_im2.src='assets/map/seaov2.png'}_s1.setAttribute('opacity',(1-_u).toFixed(3));_s2.setAttribute('opacity',(_u).toFixed(3))}var _sf=document.getElementById('landsoft');if(_sf){var _o=Math.max(0,Math.min(1,(V.k-1.8)/1.2))*.75;if(_o>.01){if(_sf.style.display==='none')_sf.style.display='';_sf.setAttribute('opacity',_o.toFixed(3))}else if(_sf.style.display!=='none')_sf.style.display='none'}}catch(e){}
  const k=V.k;$('#world').setAttribute('transform','translate('+V.x+' '+V.y+') scale('+k+')');
  let o='';
  // own / captured outlines
  const w=$('#world');
  if(k<.9)SEA.forEach(s=>{const [x,y]=mproj(s[1],s[2]);const sx=V.x+x*k,sy=V.y+y*k;if(sx<-200||sx>MW+200||sy<0||sy>MH+20)return;const fs=Math.round(Math.max(10,Math.min(14,12*k*1.8)));o+='<text x="'+sx+'" y="'+sy+'" font-size="'+fs+'" fill="#ffffff" stroke="rgba(12,32,44,.92)" stroke-width="'+(fs*.1).toFixed(1)+'" paint-order="stroke" fill-opacity=".92" text-anchor="middle" letter-spacing="'+(fs*.18)+'" font-family="system-ui,sans-serif" pointer-events="none">'+s[0]+'</text>'});
  const LY=labelLayout();
  if(!(CUR&&CUR.o.full))o+=labels6(k);
  o=routesSvg(k)+o;$('#ov').innerHTML=o;routesBind();
  // outlines
  document.querySelectorAll('.cp').forEach(p=>{const i=p.dataset.i;const me=i===MY&&!S.pick;if(S.cmode&&!S.pick){const cc=cmColor(i);p.setAttribute('fill',cc);p.setAttribute('fill-opacity',i===MY?'.3':'.55');p.setAttribute('stroke',i===MY?'#1f5fe0':'#1d3a5a');p.setAttribute('stroke-width',me?3:1.8);return}
    if(S.rmode&&!S.pick){const v=i===MY?100:(S.rel[i]!==undefined?S.rel[i]:40);const col=i===MY?'#3a8bff':v>=75?'#0b6e27':v>=60?'#3fae45':v>=42?'#d9d36a':v>=25?'#f09a3a':'#d03626';p.setAttribute('fill',col);p.setAttribute('fill-opacity',S.cap[i]?'.3':'.62');p.setAttribute('stroke',i===MY?'#1f5fe0':'#1d3a5a');p.setAttribute('stroke-width',me?3:1.2);return}
    p.setAttribute('stroke',me?'#d9b45a':S.cap[i]?'#ffd24a':S.pick&&S.sel===i?'#ffd24a':'#ffffff');p.setAttribute('stroke-opacity',1);p.setAttribute('fill',me?'#d9b45a':S.cap[i]?'#ffd24a':S.pick&&S.sel===i?'#ffd24a':'#000');p.setAttribute('fill-opacity',me?'.15':S.cap[i]?'.22':S.pick&&S.sel===i?'.35':'.001');p.setAttribute('stroke-width',me||S.cap[i]||(S.pick&&S.sel===i)?2.6:.75);})
}
(function(){const m=$('#map');const P={};let drag=false,start=null,pinch=0;
  function pt(e){const r=m.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]}
  m.addEventListener('pointerdown',e=>{if(window.fsAsk)fsAsk();P[e.pointerId]=pt(e);drag=false;start=pt(e);pinch=0;if(Object.keys(P).length===2){const a=Object.values(P);pinch=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1])}});
  m.addEventListener('pointermove',e=>{if(!P[e.pointerId])return;const n=pt(e),o=P[e.pointerId];const ids=Object.keys(P);
    if(ids.length===2&&pinch){P[e.pointerId]=n;const a=Object.values(P);const d=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]);zoomAt((a[0][0]+a[1][0])/2,(a[0][1]+a[1][1])/2,d/pinch);pinch=d;drag=true;return}
    if(!drag&&Math.hypot(n[0]-start[0],n[1]-start[1])<8)return;drag=true;V.x+=n[0]-o[0];V.y+=n[1]-o[1];P[e.pointerId]=n;clampV();drawMap()});
  const up=e=>{delete P[e.pointerId];pinch=0};m.addEventListener('pointerup',up);m.addEventListener('pointercancel',up);m.addEventListener('pointerleave',up);
  m.addEventListener('click',e=>{if(drag){drag=false;return}const rt=e.target.closest('[data-rt]');if(rt){routeInfo(+rt.dataset.rt);return}const t=e.target.closest('[data-i]');if(t)onCountry(t.dataset.i)});
  m.addEventListener('wheel',e=>{e.preventDefault();const p=pt(e);zoomAt(p[0],p[1],e.deltaY<0?1.15:1/1.15)},{passive:false});
})();
function zoomAt(px,py,f){const nk=Math.max(.13,Math.min(3.2,V.k*f));f=nk/V.k;V.x=px-(px-V.x)*f;V.y=py-(py-V.y)*f;V.k=nk;clampV();drawMap()}
function centerOn(iso,k){const m=CD[iso].m;V.k=k||V.k;V.x=MW/2-m.cx*V.k;V.y=MH/2-m.cy*V.k;clampV();drawMap()}
function onCountry(i){if(S.pick){selectStart(i);return}if(i===MY){toast('Your country: '+CD[MY].name+', '+CD[MY].cap);return}S.sel=i;if(S.cap[i]){toast(CD[i].name+' is a captured territory');return}openSheet(i,0)}
/* ================= COUNTRY SHEET ================= */
let SH={iso:'EGY',pg:0};
function openEmbassy(){if(S.sel&&!S.cap[S.sel])openSheet(S.sel,0);else pickCountry('Choose a country',i=>openSheet(i,0))}
function openSheet(iso,pg){SH={iso,pg:pg||0};S.sel=iso;renderSheet()}
function sheetPage(p){SH.pg=p;renderSheet()}
function actClick(k){const a=ACTS.find(x=>x.k===k),c=CD[SH.iso];if(a.special==='attack'){openAttack(SH.iso);return}
  const dead=a.flag&&fl(SH.iso)[a.flag];const err=dead?null:a.need(c);if(err){toast(err);return}openActModal(a,c,!!dead)}
function runAct(k,off,inst){const a=ACTS.find(x=>x.k===k),c=CD[SH.iso];const cost=off?{}:actCost(a,c);const dd=actDays(a,c),gm=Math.max(1,Math.ceil(dd*.7));
  if(!canPay(cost)){toast('Not enough coins');return}if(inst&&S.gems<gm){toast('Not enough prestige');return}
  pay(cost);const it={t:'act',k,iso:SH.iso,off:!!off,left:dd};closeModal();
  if(inst){S.gems-=gm;finish(it)}else{S.q.push(it);toast(a.n+' under way: '+dd+' days')}updHUD();renderSheet()}
/* ================= PICKERS ================= */
function pickRes(r){closeModal();TR.res=r;renderTrade()}
/* ================= BUILDINGS ================= */
let BC='p';
function openBuild(){renderBuild()}
function prodLine(c){const pd=perDay();let s=[];const seen={};BLD.filter(b=>b.cat===c&&b.out).forEach(b=>{for(const r in b.out)if(!seen[r]){seen[r]=1;s.push(ic(r==='coins'?'coin':r,24)+' '+fmt(pd[r]||0))}});return s.slice(0,3).join('&nbsp; ')}
function openBonus(){infoModal('Bonuses','<p class="pt">Economy research: +'+Math.round(rbonus('eco')*100)+'% production on every building.</p><p class="pt">Diplomacy research: +'+Math.round(rbonus('dip')*100)+'% on relations you gain and shorter diplomatic actions.</p><p class="pt">Warfare research: +'+Math.round(rbonus('war')*100)+'% attack power.</p><p class="pt">Research contracts signed: '+S.rbonus+' (+1% each to every branch).</p>','doc')}
let BM={id:'thermal',q:1};
function openBuildModal(id){BM={id,q:1};renderBM()}
function bmCost(){const b=BYID[BM.id],c={};for(const r in b.cost)c[r]=b.cost[r]*BM.q;return c}
function bmUpd(){renderBM();const e=$('#bmq');if(e){e.focus();e.setSelectionRange(e.value.length,e.value.length)}}
function bmMax(){const b=BYID[BM.id];let n=999;for(const r in b.cost)n=Math.min(n,Math.floor(S.res[r]/b.cost[r]));BM.q=Math.max(1,n);renderBM()}
function doBuild(inst){const b=BYID[BM.id],cost=bmCost(),gm=bgems(b,BM.q);if(!canPay(cost)){const sh=Object.keys(cost).filter(r=>(r==='coins'?S.coins:S.res[r])<cost[r]).map(r=>'Need '+fmt(cost[r])+' '+(r==='coins'?'coins':RNAME[r]||r)+', have '+fmt(Math.floor(r==='coins'?S.coins:S.res[r]||0)));toast(sh.join('. ')+'. Tap + to buy more.');return}if(inst){const _rb=rushBlock50();if(_rb){toast(_rb);return}const _rg=rushCost50('build');if((S.res.gold||0)<_rg){toast('Not enough gold: need '+_rg+', have '+Math.floor(S.res.gold||0)+' (rush costs 1.5 gold per build-day, more for larger orders)');return}}
  pay(cost);if(inst){S.res.gold-=rushCost50('build');S.rushCd=S.day+20;S.bcnt[b.id]+=BM.q;toast(b.n+' x'+BM.q+' built (rushed)')}else{S.q.push({t:'build',id:b.id,qty:BM.q,left:b.days});S.bq[b.id]=(S.bq[b.id]||0)+BM.q;toast(b.n+' started: '+b.days+' days')}
  closeModal();updHUD();refreshOpen()}
/* ================= TRADE ================= */
let TR={res:'wood',iso:null,q:1};
function openTrade(r){if(r&&RPRICE[r])TR.res=r;if(!TR.iso||!CD[TR.iso]||S.cap[TR.iso]){const nb=Object.keys(CD).filter(i=>i!==MY&&!S.cap[i]).sort((a,b)=>dist(a)-dist(b));TR.iso=nb[0]||'CAN'}renderTrade()}
function trPrice(){let p=RPRICE[TR.res]*(1.08/1.08);const f=fl(TR.iso);if(f.trade)p*=.85;p*=1+(50-S.rel[TR.iso])/500;return Math.round(p*TR.q*100)/100}
function trDays(){return Math.max(2,Math.round(dist(TR.iso)/45))}
function trUpd(){renderTrade();const e=$('#trq');if(e){e.focus();e.setSelectionRange(e.value.length,e.value.length)}}
function trMax(){TR.q=Math.max(1,Math.floor(S.coins/(trPrice()/TR.q)));renderTrade()}
function pickTrade(){pickCountry('Trade partner',i=>{TR.iso=i;renderTrade()},c=>fl(c.iso).embassy||true)}
function doTrade(inst){const p=trPrice(),dd=trDays(),gm=Math.max(2,Math.round(p/250));if(S.coins<p){toast('Not enough coins');return}if(inst&&S.gems<gm){toast('Not enough prestige');return}S.coins-=p;
  S.q.push({t:'trade',res:TR.res,qty:TR.q,left:dd,iso:TR.iso});toast('Contract signed: delivery in '+dd+' days');closeModal();updHUD();refreshOpen()}
/* ================= INFO MODAL ================= */
function popRules(){infoModal('Population','<p class="pt">If the population declines by more than ten times, the game ends with a revolt.</p><p class="pt">To increase the birth rate: keep taxes low, keep a food surplus, and raise funding for healthcare, law enforcement and environmental safety.</p><p class="pt">Annexing territory is the fastest way to grow your population.</p><p class="pt">Now: '+fc(S.pop)+' people, '+(S.popDelta>=0?'+':'')+fc(S.popDelta)+' a day. '+(foodSurplus()>=0?'Food surplus: ':'Food deficit: ')+fc(Math.abs(foodSurplus()))+' a day.</p>','man',['Resources','openRes(0)'])}
window.reliefTiles=function(){};
if(location.hash==='#tiles22')setTimeout(()=>{try{S.name='T';S.pick=false;beginGame('EGY');closeModal();centerOn('EGY',2.4);setTimeout(()=>{const a=[...document.querySelectorAll('#rtiles image')];const pre=document.createElement('pre');pre.textContent='TILES22 '+JSON.stringify({dpr:window.devicePixelRatio,n:a.length,ok:a.filter(i=>i.style.opacity==='1').length,ids:a.map(i=>i.id),err:window.RTERR,t0:window.RT0,g:!!document.getElementById('rtiles'),w:!!document.getElementById('world'),k:V.k,x:V.x,y:V.y,mw:MW});document.body.appendChild(pre)},3000)}catch(e){document.body.innerHTML='<pre>TILES22ERR '+e+'</pre>'}},1500);
if(location.hash==='#start22')setTimeout(()=>{try{const o={};['USA','EGY','KEN','CHN'].forEach(k=>{S.name='T';S.pick=false;beginGame(k);closeModal();o[k]=Object.assign({},S.res)});const pre=document.createElement('pre');pre.textContent='START22 '+JSON.stringify(o);document.body.appendChild(pre)}catch(e){document.body.innerHTML='<pre>START22ERR '+e+'</pre>'}},1500);
