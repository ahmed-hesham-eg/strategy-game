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
  d+='<rect x="-3000" y="-3000" width="13200" height="12000" fill="#0d3a66"/><g id="world"><image href="data:image/jpeg;base64,'+window.RELIEF+'" x="0" y="-501.94" width="7200" height="4633.37" preserveAspectRatio="none"/>';
  MAP.forEach(m=>{d+='<path class="cp" data-i="'+m.id+'" d="'+m.d+'" fill="#000" fill-opacity=".001" stroke="#ffffff" stroke-opacity=".8" stroke-width="1" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>'});
  d+='</g><g id="ov"></g>';svg.innerHTML=d;
  V.k=Math.max(.22,MW/1546*.45);const [mx,my]=mproj(-42,34);V.x=MW/2-mx*V.k;V.y=MH/2-my*V.k;clampV();drawMap()}
function clampV(){const w=7200*V.k;V.x=Math.min(100,Math.max(MW-w-100,V.x));const top=mproj(0,83)[1]*V.k;V.y=Math.min(-top+60,Math.max(MH-mproj(0,-58)[1]*V.k-4,V.y))}
let drawQ=0;function drawMap(){if(drawQ)return;drawQ=requestAnimationFrame(()=>{drawQ=0;paintMap()})}
function paintMap(){
  const k=V.k;$('#world').setAttribute('transform','translate('+V.x+' '+V.y+') scale('+k+')');
  let o='';
  // own / captured outlines
  const w=$('#world');
  if(k<.9)SEA.forEach(s=>{const [x,y]=mproj(s[1],s[2]);const sx=V.x+x*k,sy=V.y+y*k;if(sx<-200||sx>MW+200||sy<0||sy>MH+20)return;const fs=Math.round(Math.max(11,Math.min(18,16*k*1.8)));o+='<text x="'+sx+'" y="'+sy+'" font-size="'+fs+'" font-style="italic" fill="#f2f7fc" stroke="#2a5f8f" stroke-width="'+(fs*.1).toFixed(1)+'" paint-order="stroke" fill-opacity=".92" text-anchor="middle" letter-spacing="'+(fs*.18)+'" font-family="Georgia,serif" pointer-events="none">'+s[0]+'</text>'});
  const LY=labelLayout();
  if(!(CUR&&CUR.o.full))o+=labels6(k);
  o=routesSvg(k)+o;$('#ov').innerHTML=o;routesBind();
  // outlines
  document.querySelectorAll('.cp').forEach(p=>{const i=p.dataset.i;const me=i===MY&&!S.pick;if(S.cmode&&!S.pick){const cc=cmColor(i);p.setAttribute('fill',cc);p.setAttribute('fill-opacity',i===MY?'.3':'.55');p.setAttribute('stroke',i===MY?'#1f5fe0':'#1d3a5a');p.setAttribute('stroke-width',me?3:1.8);return}
    if(S.rmode&&!S.pick){const v=i===MY?100:(S.rel[i]!==undefined?S.rel[i]:40);const col=i===MY?'#3a8bff':v>=75?'#0b6e27':v>=60?'#3fae45':v>=42?'#d9d36a':v>=25?'#f09a3a':'#d03626';p.setAttribute('fill',col);p.setAttribute('fill-opacity',S.cap[i]?'.3':'.62');p.setAttribute('stroke',i===MY?'#1f5fe0':'#1d3a5a');p.setAttribute('stroke-width',me?3:1.2);return}
    p.setAttribute('stroke',me?'#d9b45a':S.cap[i]?'#ffd24a':S.pick&&S.sel===i?'#ffd24a':'#ffffff');p.setAttribute('stroke-opacity',me||S.cap[i]||(S.pick&&S.sel===i)?1:.8);p.setAttribute('fill',me?'#d9b45a':S.cap[i]?'#ffd24a':S.pick&&S.sel===i?'#ffd24a':'#000');p.setAttribute('fill-opacity',me?'.28':S.cap[i]?'.22':S.pick&&S.sel===i?'.35':'.001');p.setAttribute('stroke-width',me||S.cap[i]||(S.pick&&S.sel===i)?2.6:1);})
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
function doBuild(inst){const b=BYID[BM.id],cost=bmCost(),gm=bgems(b,BM.q);if(!canPay(cost)){const sh=Object.keys(cost).filter(r=>(r==='coins'?S.coins:S.res[r])<cost[r]).map(r=>'Need '+fmt(cost[r])+' '+(r==='coins'?'coins':RNAME[r]||r)+', have '+fmt(Math.floor(r==='coins'?S.coins:S.res[r]||0)));toast(sh.join('. ')+'. Tap + to buy more.');return}if(inst&&S.gems<gm){toast('Not enough prestige');return}
  pay(cost);if(inst){S.gems-=gm;S.bcnt[b.id]+=BM.q;toast(b.n+' x'+BM.q+' built')}else{S.q.push({t:'build',id:b.id,qty:BM.q,left:b.days});S.bq[b.id]=(S.bq[b.id]||0)+BM.q;toast(b.n+' started: '+b.days+' days')}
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
  if(inst){S.gems-=gm;S.res[TR.res]+=TR.q;toast(fc(TR.q)+' '+RNAME[TR.res]+' bought')}else{S.q.push({t:'trade',res:TR.res,qty:TR.q,left:dd,iso:TR.iso});toast('Contract signed: delivery in '+dd+' days')}closeModal();updHUD();refreshOpen()}
/* ================= INFO MODAL ================= */
function popRules(){infoModal('Population','<p class="pt">If the population declines by more than ten times, the game ends with a revolt.</p><p class="pt">To increase the birth rate: keep taxes low, keep a food surplus, and raise funding for healthcare, law enforcement and environmental safety.</p><p class="pt">Annexing territory is the fastest way to grow your population.</p><p class="pt">Now: '+fc(S.pop)+' people, '+(S.popDelta>=0?'+':'')+fc(S.popDelta)+' a day. '+(foodSurplus()>=0?'Food surplus: ':'Food deficit: ')+fc(Math.abs(foodSurplus()))+' a day.</p>','man',['Resources','openRes(0)'])}
/* relief detail tiles: finer terrain loads as you zoom in */
(function(){const T={2:{c:4,r:3,w:1800,h:1545,u:1},3:{c:6,r:4,w:1200,h:1158.667,u:1.5},4:{c:8,r:6,w:900,h:900,u:2.5}},Y0=-501.94,H=4633.37;
 function lvl(){const e=V.k*(window.devicePixelRatio||1);return e>1.7?4:e>.9?3:e>.42?2:1}
 window.reliefTiles=function(){try{const L=lvl(),w=document.getElementById('world');if(!w)return;let g=document.getElementById('rtiles');if(!g){g=document.createElementNS('http://www.w3.org/2000/svg','g');g.id='rtiles';const im=w.querySelector('image');im.after(g)}
  ['2','3','4'].forEach(n=>{let q=document.getElementById('rt'+n);if(!q){q=document.createElementNS('http://www.w3.org/2000/svg','g');q.id='rt'+n;g.appendChild(q)}q.style.display=(+n<=L&&L>1)?'':'none'});
  if(L<2)return;const x0=-V.x/V.k-20,x1=(MW-V.x)/V.k+20,y0=-V.y/V.k-20,y1=(MH-V.y)/V.k+20;
  for(let n=Math.max(2,L-1);n<=L;n++){const t=T[n],q=document.getElementById('rt'+n);for(let r=0;r<t.r;r++)for(let c=0;c<t.c;c++){const X=c*t.w,Y=Y0+r*t.h,Wd=t.w,Ht=(r===t.r-1)?(Y0+H-Y):t.h;if(X>x1||X+Wd<x0||Y>y1||Y+Ht<y0)continue;const id='rt_'+n+'_'+c+'_'+r;if(document.getElementById(id))continue;const im=document.createElementNS('http://www.w3.org/2000/svg','image');im.id=id;im.setAttribute('x',X);im.setAttribute('y',Y);im.setAttribute('width',Wd+.6);im.setAttribute('height',Ht+.6);im.setAttribute('preserveAspectRatio','none');im.style.opacity=0;im.style.transition='opacity .3s';im.addEventListener('load',()=>{im.style.opacity=1});im.setAttribute('href','relief/L'+n+'_'+c+'_'+r+'.jpg');q.appendChild(im)}}}catch(e){window.RTERR=''+e}};
 let lk='';setInterval(()=>{try{if(typeof V==='undefined'||!document.getElementById('world'))return;const k=[V.k,V.x|0,V.y|0].join();if(k===lk)return;lk=k;reliefTiles()}catch(e){}},250)})();
if(location.hash==='#tiles22')setTimeout(()=>{try{S.name='T';S.pick=false;beginGame('EGY');closeModal();centerOn('EGY',2.4);setTimeout(()=>{const a=[...document.querySelectorAll('#rtiles image')];const pre=document.createElement('pre');pre.textContent='TILES22 '+JSON.stringify({dpr:window.devicePixelRatio,n:a.length,ok:a.filter(i=>i.style.opacity==='1').length,ids:a.map(i=>i.id),err:window.RTERR,t0:window.RT0,g:!!document.getElementById('rtiles'),w:!!document.getElementById('world'),k:V.k,x:V.x,y:V.y,mw:MW});document.body.appendChild(pre)},3000)}catch(e){document.body.innerHTML='<pre>TILES22ERR '+e+'</pre>'}},1500);
if(location.hash==='#start22')setTimeout(()=>{try{const o={};['USA','EGY','KEN','CHN'].forEach(k=>{S.name='T';S.pick=false;beginGame(k);closeModal();o[k]=Object.assign({},S.res)});const pre=document.createElement('pre');pre.textContent='START22 '+JSON.stringify(o);document.body.appendChild(pre)}catch(e){document.body.innerHTML='<pre>START22ERR '+e+'</pre>'}},1500);
