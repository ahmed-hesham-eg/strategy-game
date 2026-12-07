/*bld*/window.__B=(window.__B||[]);window.__B.push('kit60.js@20261208150000');/*bld*/
/* kit60.js: lane 2 item 3. Window animations, ghost close, number tick and flash, parallax. */
(function(){
'use strict';
if(typeof ISTEST!=='undefined'&&ISTEST&&!/kit60/.test(location.hash))return;
const K=window.PCFG.kit,R=()=>window.reduced60&&window.reduced60();
document.documentElement.style.setProperty('--wms',K.winMs+'ms');document.documentElement.style.setProperty('--fms',K.flashMs+'ms');
/* open animation: only when a container goes from no dialog to a dialog (a refresh keeps its dialog, so it never replays) */
['f2','fl','f1'].forEach(id=>{const c=document.getElementById(id);if(!c)return;let had=false;
  new MutationObserver(()=>{const d=c.querySelector('.dlg'),has=!!d;if(has&&!had){d.classList.add('in60');const o=c.querySelector('.ov');if(o)o.classList.add('in60');setTimeout(()=>{d.classList.remove('in60');if(o)o.classList.remove('in60')},K.winMs+60)}had=has}).observe(c,{childList:true})});
/* close animation: a ghost copy fades out while the real dialog goes away at once, so nothing waits on it */
function ghost(id){const c=document.getElementById(id),d=c&&c.querySelector('.dlg');if(!d)return;const r=d.getBoundingClientRect();if(r.width<10)return;
  const g=d.cloneNode(true);g.classList.remove('in60');g.classList.add('ghost60');g.style.cssText+=';left:'+r.left+'px;top:'+r.top+'px;width:'+r.width+'px;height:'+r.height+'px;margin:0';
  document.body.appendChild(g);setTimeout(()=>g.remove(),K.closeMs+40)}
const _cmn=closeMain;window.closeMain=closeMain=function(){try{ghost('fl')}catch(e){}return _cmn.apply(this,arguments)};
const _cm=closeModal;window.closeModal=closeModal=function(){try{ghost('f2')}catch(e){}return _cm.apply(this,arguments)};
/* numbers tick up and down, with a brief flash */
const KEYS=[['gems',()=>S.gems,fc],['iron',()=>S.res.iron,fmt],['wood',()=>S.res.wood,fmt],['pop',()=>S.pop,fmt],['coins',()=>S.coins,fmt]];
const st=KEYS.map(()=>({disp:null,tgt:null,until:0,dir:0}));let raf=0;
function nodeOf(i){const c=document.querySelectorAll('#topin .cnt')[i];if(!c)return null;for(const n of c.childNodes)if(n.nodeType===3&&n.nodeValue.trim())return {c,n};return null}
function paint(){let busy=false;const now=performance.now();
  KEYS.forEach((k,i)=>{const s=st[i];if(s.tgt==null)return;const o=nodeOf(i);
    if(s.disp!==s.tgt){const d=s.tgt-s.disp;s.disp=Math.abs(d)<Math.max(1,Math.abs(s.tgt)*.0004)?s.tgt:s.disp+d*K.tickEase;busy=true}
    if(o){const t=k[2](Math.round(s.disp));if(o.n.nodeValue!==t)o.n.nodeValue=t;
      const want=now<s.until?(s.dir>0?'up60':'dn60'):'';if(want&&!o.c.classList.contains(want))o.c.classList.add(want)}});
  raf=busy?requestAnimationFrame(paint):0}
function onHud(){if(typeof S==='undefined'||!S||S.pick||!S.res||R())return;
  const n=document.querySelectorAll('#topin .cnt').length;if(n!==5)return;const now=performance.now();
  KEYS.forEach((k,i)=>{let v;try{v=+k[1]()}catch(e){return}if(!isFinite(v))return;const s=st[i];
    if(s.tgt==null||Math.abs(v-s.tgt)>Math.max(1e9,1)*1e8){s.tgt=v;s.disp=v;return}
    if(v!==s.tgt){if(Math.abs(v-s.tgt)>=Math.max(2,Math.abs(s.tgt)*K.flashPct)){s.until=now+K.flashMs;s.dir=v>s.tgt?1:-1}s.tgt=v}});
  paint();if(!raf)raf=requestAnimationFrame(paint)}
const _uh=updHUD;window.updHUD=updHUD=function(){const r=_uh.apply(this,arguments);try{onHud()}catch(e){window.ERR60k=''+e}return r};
/* parallax on big illustrations inside dialogs */
let px=0,py=0,pr=0;
function par(){pr=0;document.querySelectorAll('.dlg .char img,.dlg .char svg,.dlg .a13 img').forEach(e=>{e.classList.add('par60');e.style.transform='translate('+(px*K.parallaxPx).toFixed(1)+'px,'+(py*K.parallaxPx).toFixed(1)+'px) scale(1.06)'})}
document.addEventListener('pointermove',e=>{if(R())return;px=(e.clientX/innerWidth-.5)*2;py=(e.clientY/innerHeight-.5)*2;if(!pr)pr=requestAnimationFrame(par)},{passive:true});
if(window.DeviceOrientationEvent)window.addEventListener('deviceorientation',e=>{if(R()||e.gamma==null)return;px=Math.max(-1,Math.min(1,e.gamma/25));py=Math.max(-1,Math.min(1,((e.beta||45)-45)/25));if(!pr)pr=requestAnimationFrame(par)},{passive:true});
})();
/* tutorial highlight: a pulsing ring on the control the current hint talks about */
(function(){
 const ring=document.createElement('div');ring.id='hl60';document.body.appendChild(ring);
 const TG=[()=>document.querySelectorAll('#nav .rb22')[3],()=>document.querySelectorAll('#nav .rb22')[3],()=>document.querySelector('#bl .qb[onclick="openResearch()"]'),()=>document.getElementById('bplay'),null];
 function upd(){try{const h=document.getElementById('hint'),i=(typeof S!=='undefined'&&S.hi)||0;let t=null;
   if(h&&h.classList.contains('on')&&TG[i])t=TG[i]();else if(!document.body.classList.contains('dlgopen28')&&window.NEXT23&&(!h||!h.classList.contains('on'))){var g=window.NEXT23.pick(),a=g&&g.a||'';var M={'openBuild()':()=>document.querySelectorAll('#nav .rb22')[3],'openArmy()':()=>document.querySelectorAll('#nav .rb22')[4],'openEmbassy()':()=>document.querySelectorAll('#nav .rb22')[5],'openTreasury()':()=>document.querySelectorAll('#nav .rb22')[1],'openResearch()':()=>document.querySelectorAll('#bl .qb')[4],'openQuests()':()=>document.querySelectorAll('#bl .qb')[3]};if(M[a]&&/^(Start|Power|Food|Too many|Your army)/.test(g.t))t=M[a]()}
   if(t){const b=t.getBoundingClientRect(),nav=!!(t.closest&&t.closest('#nav')),s=Math.max(b.width,b.height)+(nav?2:14);ring.classList.toggle('nav60',nav);ring.style.left=(b.left+b.width/2-s/2)+'px';ring.style.top=(b.top+b.height/2-s/2)+'px';ring.style.width=s+'px';ring.style.height=s+'px';ring.classList.add('on')}else{ring.classList.remove('on');ring.classList.remove('nav60')}}catch(e){}}
 setInterval(upd,500);
})();

/* fix2: Welcome dialog shows the leader portrait instead of the generic medal */
(function(){try{var _i=window.infoModal||infoModal;if(!_i)return;var w=function(t){var r=_i.apply(this,arguments);try{if(/^Welcome/.test(t)&&window.portrait60){var ch=document.querySelector('#f2 .mdl .ibody .char');var p=window.portrait60(MY);if(ch&&p)ch.innerHTML='<div style="width:100%;height:100%;background:url(assets/prem/leader'+p.n+'.webp) center/cover"></div>'}}catch(e){}return r};infoModal=w}catch(e){}})();

/* fix4: HUD counters get a name (tooltip, and a tap toast for the coin counter) so the HUD coin is not mistaken for the country budget */
(function(){try{
  var T=function(a,b){return window.T60?window.T60(a):a};
  var names=[['Gems','Gems: your standing in the world'],null,null,['Population','Population: tap for the rules'],['Treasury','Treasury: coins you can spend now. The small number is coins per day.']];
  function tag(){var all=document.querySelectorAll('#hudr .cnt,#hudl .cnt,#f1 .cnt');var top=document.querySelector('#hud, #topbar');
    var l=[].slice.call(document.querySelectorAll('.cnt'));if(l.length<5)return;var f=l.slice(0,5);
    f.forEach(function(e,i){var n=names[i];if(!n||e.dataset.n60)return;e.dataset.n60=1;e.title=T(n[1]);e.setAttribute('aria-label',T(n[1]));
      if(i===4&&!e.getAttribute('onclick'))e.addEventListener('click',function(){try{toast(T(n[1]))}catch(x){}})})}
  new MutationObserver(tag).observe(document.body,{childList:true,subtree:true});tag();
}catch(e){}})();

/* fix6b: short labels for the ribbon buttons (shown on narrow screens by CSS, always kept as data) */
(function(){try{var LBY={'openQuests()':'Leader and missions','openNation()':'Leader and politics','openGov()':'Government','openBuild()':'Construction','openArmy()':'Military','openEmbassy()':'Diplomacy','openResearch()':'Research'};
  function lab(){document.querySelectorAll('#nav .rb22').forEach(function(e){var k=(e.getAttribute('onclick')||'').trim();var L=LBY[k];if(!L)return;if(e.dataset.l60!==(window.T60?T60(L):L)){e.dataset.l60=window.T60?T60(L):L;e.title=e.dataset.l60}})}
  new MutationObserver(lab).observe(document.getElementById('nav')||document.body,{childList:true,subtree:true});lab();
  /* fix51: language can change (or the flow can set it) without touching #nav, so also re-check on html/body attribute changes, clicks, and a slow timer */
  try{new MutationObserver(lab).observe(document.documentElement,{attributes:true,attributeFilter:['lang','dir','class']})}catch(e){}
  document.addEventListener('click',function(){setTimeout(lab,60);setTimeout(lab,600)},true);setInterval(lab,800)}catch(e){}})();

/* fix6b: toasts show as a readable banner above the bottom bar, not in the tiny news line */
(function(){try{var T=null;
  window.toast=toast=function(t){var e=document.getElementById('toast');if(!e)return;e.textContent=t;e.classList.add('on');clearTimeout(T);T=setTimeout(function(){e.classList.remove('on')},3200)}}catch(e){}})();

/* fix6c: when the screen size changes (rotate, resize), re-measure the map and keep the player's country in view */
(function(){try{var t=null,mw=document.getElementById('mapw');if(!mw||!window.ResizeObserver)return;
  new ResizeObserver(function(){clearTimeout(t);t=setTimeout(function(){try{
    var r=mw.getBoundingClientRect();if(r.width<10)return;
    measure();if(typeof MY!=='undefined'&&MY&&CD[MY]&&!S.pick)centerOn(MY,V.k)}catch(e){}},150)}).observe(mw)}catch(e){}})();

/* fix6c: only one "Scroll for more" chip at a time (the one inside the list) */
(function(){try{setInterval(function(){document.querySelectorAll('.sh50[data-h60]').forEach(function(e){e.removeAttribute('data-h60')});
  var l=[].slice.call(document.querySelectorAll('.sh50')).filter(function(e){return e.getClientRects().length>0&&getComputedStyle(e).opacity>0.05});
  if(l.length<2)return;l.sort(function(a,b){return a.getBoundingClientRect().bottom-b.getBoundingClientRect().bottom});
  for(var i=1;i<l.length;i++)l[i].setAttribute("data-h60",1)},120)}catch(e){}})();
/* fix7: the "Scroll for more" pill is tappable and scrolls the pane under it */
(function(){try{document.addEventListener('click',function(ev){var sp=ev.target&&ev.target.closest&&ev.target.closest('.sh50 span');if(!sp)return;if(Date.now()-(window.__c31||0)<800){ev.stopPropagation();return}
  var chip=sp.parentNode,r=chip.getBoundingClientRect(),prev=chip.style.display;chip.style.display='none';
  var el=document.elementFromPoint(r.left+r.width/2,r.top-10);chip.style.display=prev;
  while(el&&el!==document.body){var o=getComputedStyle(el).overflowY;if((o==='auto'||o==='scroll')&&el.scrollHeight>el.clientHeight+4)break;el=el.parentNode}
  if(el&&el!==document.body)el.scrollBy({top:Math.max(60,el.clientHeight*.7),behavior:'smooth'});ev.stopPropagation()},true)}catch(e){}})();
/* fix63: the floating "Scroll for more" pill overlays the bottom 34px of a scrolling pane, so the last row renders beneath it. Reserve that strip as bottom padding on panes that already overflow (they are height-capped, so the padding cannot grow them); the last row then scrolls fully clear of the pill. */
(function(){try{setInterval(function(){
 document.querySelectorAll('#f1 *,#f2 *,#fl *,#pickbar').forEach(function(e){
  if(!(e instanceof HTMLElement))return;
  var o=getComputedStyle(e).overflowY;if(o!=='auto'&&o!=='scroll')return;
  if(e.clientHeight<60||e.getBoundingClientRect().width<80)return;
  var on=!!e.dataset.pb63,pad=on?36:0;
  var need=e.scrollHeight-pad>e.clientHeight+6;
  if(need&&!on){e.dataset.pb63='1';e.style.paddingBottom='36px'}
  else if(!need&&on){delete e.dataset.pb63;e.style.paddingBottom=''}
 })},400)}catch(e){}})();
/* fix10: country dialogs show the flag centred, cropped to a square (was a tall portrait crop) */
(function(){try{setInterval(function(){document.querySelectorAll('.mdl .char>svg[viewBox="0 0 200 300"]').forEach(function(s){
  if(s.getAttribute('data-f10')||!s.querySelector('svg.fl'))return;s.setAttribute('data-f10',1);
  s.setAttribute('viewBox','0 75 200 170');s.setAttribute('preserveAspectRatio','xMidYMid slice')})},250)}catch(e){}})();
/* fix11: wheel anywhere on an open dialog (header, footer, scroll pill, padding) scrolls its main pane */
(function(){try{function can(e,dy){var o=getComputedStyle(e).overflowY;if(o!=='auto'&&o!=='scroll')return false;if(e.scrollHeight<=e.clientHeight+4)return false;return dy>0?e.scrollTop+e.clientHeight<e.scrollHeight-1:e.scrollTop>0}
  document.addEventListener('wheel',function(ev){var t=ev.target;if(!t||!t.closest)return;var d=t.closest('.dlg,.mdl,.sh50');if(!d||ev.ctrlKey)return;
   for(var e=t;e&&e!==document.body;e=e.parentNode){if(e.nodeType===1&&can(e,ev.deltaY))return}
   var best=null,bh=0;document.querySelectorAll('.dlg *,.mdl *').forEach(function(e){if(can(e,ev.deltaY)&&e.clientHeight>bh){best=e;bh=e.clientHeight}});
   if(best){best.scrollTop+=ev.deltaY;ev.preventDefault()}},{passive:false,capture:true})}catch(e){}})();
/* fix12: "Choose a country" list with search, Neighbours / Rivals / Allies chips and relations */
(function(){try{
  var NEAR_D=900,SEA_V=55;
  var P2C60={},CV60={},SV60={};
  function path2(iso){if(!(iso in P2C60)){try{var mm=MAP.find(function(x){return x.id===iso});P2C60[iso]=mm&&mm.d?new Path2D(mm.d):null}catch(e){P2C60[iso]=null}}return P2C60[iso]}
  function cverts(iso){if(!CV60[iso]){var mm=MAP.find(function(x){return x.id===iso});var v=mm&&mm.d?verts(mm.d):[];var st=Math.max(1,Math.floor(v.length/140)),o=[];for(var i=0;i<v.length;i+=st)o.push(v[i]);CV60[iso]=o}return CV60[iso]}
  /* land border: polygons actually meet (closest vertices ~touch, or one reaches inside the other) */
  function touchOK(a,b){try{var A=cverts(a),Bv=cverts(b),m=1e18;
    for(var i=0;i<A.length;i++)for(var j=0;j<Bv.length;j++){var dx=A[i][0]-Bv[j][0],dy=A[i][1]-Bv[j][1],q=dx*dx+dy*dy;if(q<m)m=q}
    if(m<=6.25)return true;
    var cv=window.__pkcv||(window.__pkcv=document.createElement('canvas').getContext('2d'));var P=path2(b);
    if(P)for(var i2=0;i2<A.length;i2++)if(cv.isPointInPath(P,A[i2][0],A[i2][1],'evenodd'))return true;
    P=path2(a);
    if(P)for(var j2=0;j2<Bv.length;j2++)if(cv.isPointInPath(P,Bv[j2][0],Bv[j2][1],'evenodd'))return true;
   }catch(e){}return false}
  /* sea neighbour: closest polygon vertices within SEA_V and the strait between them crosses no third country */
  function seaOK(iso){var key=MY+'_'+iso;if(key in SV60)return SV60[key];var r=0;try{
    var A=cverts(MY),Bv=cverts(iso),bi=-1,bj=-1,bd2=1e18;
    for(var i=0;i<A.length;i++)for(var j=0;j<Bv.length;j++){var dx=A[i][0]-Bv[j][0],dy=A[i][1]-Bv[j][1],q=dx*dx+dy*dy;if(q<bd2){bd2=q;bi=i;bj=j}}
    if(bi>=0){var d=Math.sqrt(bd2);
      if(d<=SEA_V){var x0=A[bi][0],y0=A[bi][1],x1=Bv[bj][0],y1=Bv[bj][1];
        var cv=window.__pkcv||(window.__pkcv=document.createElement('canvas').getContext('2d'));var blocked=false;
        for(var t=1;t<12&&!blocked;t++){var x=x0+(x1-x0)*t/12,y=y0+(y1-y0)*t/12;
          for(var k=0;k<MAP.length;k++){var id2=MAP[k].id;if(id2===MY||id2===iso||!CD[id2])continue;var mc=CD[id2].m;if(!mc)continue;
            if(Math.abs(mc.cx-x)>220||Math.abs(mc.cy-y)>220)continue;var P=path2(id2);if(P&&cv.isPointInPath(P,x,y,'evenodd')){blocked=true;break}}}
        if(!blocked)r=d}}
   }catch(e){}SV60[key]=r;return r}
  function relWord(v){return v>=75?['Allied','#17701f']:v>=60?['Friendly','#3a7a1f']:v>=42?['Neutral','#7a5a00']:v>=25?['Tense','#a8541a']:['Hostile','#8a0c0c']}
  var BD60={};
  function verts(d){var out=[],x=0,y=0,t=d.match(/[MmLlHhVvZz]|-?\d+(?:\.\d+)?/g)||[],i=0,c='M';while(i<t.length){var k=t[i];if(/[A-Za-z]/.test(k)){c=k;i++;if(c==='z'||c==='Z')continue}
      if(c==='M'||c==='L'){x=+t[i];y=+t[i+1];i+=2}else if(c==='m'||c==='l'){x+=+t[i];y+=+t[i+1];i+=2}else if(c==='h'){x+=+t[i];i++}else if(c==='H'){x=+t[i];i++}else if(c==='v'){y+=+t[i];i++}else if(c==='V'){y=+t[i];i++}else i++;
      out.push([x,y]);if(c==='M')c='L';if(c==='m')c='l'}return out}
  function borders(iso){if(BD60[iso])return BD60[iso];try{var G=7,grid={};MAP.forEach(function(m){if(!m.d||!CD[m.id])return;verts(m.d).forEach(function(p){var k=Math.round(p[0]/G)+'_'+Math.round(p[1]/G);(grid[k]=grid[k]||{})[m.id]=1})});
      var mine=MAP.find(function(m){return m.id===iso});if(!mine)return null;var res={},seen={};
      verts(mine.d).forEach(function(p){var cx=Math.round(p[0]/G),cy=Math.round(p[1]/G);for(var a=-1;a<=1;a++)for(var b=-1;b<=1;b++){var g=grid[(cx+a)+'_'+(cy+b)];if(g)for(var o in g)if(o!==iso&&!seen[o]){seen[o]=1;var c=CD[o],mm=CD[iso].m;res[o]=Math.hypot(c.m.cx-mm.cx,c.m.cy-mm.cy)}}});
      Object.keys(res).forEach(function(o){if(!touchOK(iso,o))delete res[o]});
      if(!Object.keys(res).length)return null;BD60[iso]=res;return res}catch(e){return null}}
  function sets(){var s={near:{},riv:{},ally:{}};try{var L=Object.values(CD),m=CD[MY].m,bd=borders(MY);L.forEach(function(c){if(c.iso===MY||!c.m)return;var d=Math.hypot(c.m.cx-m.cx,c.m.cy-m.cy);if(bd&&bd[c.iso]!==undefined)s.near[c.iso]=bd[c.iso];else if(d<NEAR_D){if(!bd){s.near[c.iso]=d}else{var sd=seaOK(c.iso);if(sd)s.near[c.iso]=sd}}
     var v=S.rel[c.iso];if(v!==undefined&&v<=30)s.riv[c.iso]=1;var f=(S.fl||{})[c.iso]||{};if(f.alliance||v>=72)s.ally[c.iso]=1});
     var t=relTable(MY);t.rivals.forEach(function(x){s.riv[x.iso]=1});t.allies.forEach(function(x){s.ally[x.iso]=1})}catch(e){}return s}
  var st={q:'',f:''};
  function rows(list,SS){var h='';if(!list.length)return '<p style="padding:10px;font-size:13px;margin:0">'+'No country matches.'+'</p>';
    list.forEach(function(c){var v=Math.round(S.rel[c.iso]||0),w=relWord(v);
      h+='<div class="row clk" onclick="closeModal();_pk(\''+c.iso+'\')"><span style="display:flex;align-items:center;gap:8px;min-width:0">'+flag(c.iso,24,16)+'<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+c.name+'</span></span><span style="display:flex;align-items:center;gap:8px;flex:none"><b style="font-size:11px;color:'+w[1]+'">'+w[0]+' '+v+'</b><span style="font-size:12px;opacity:.85">'+ic('arm',14)+' '+fmt(c.army)+'</span></span></div>'});return h}
  var _pc=pickCountry;
  pickCountry=function(title,cb,filter){try{
    window._pk=cb;st={q:'',f:''};var SS=sets();
    var base=Object.values(CD).filter(function(c){return c.iso!==MY&&!S.cap[c.iso]&&(!filter||filter(c))});
    /* no default chip: the search must find ANY country; chips stay opt-in */function list(){var q=st.q.trim().toLowerCase();var l=base.filter(function(c){return(!q||c.name.toLowerCase().indexOf(q)>=0)&&(!st.f||(st.f==='near'?SS.near[c.iso]!==undefined:st.f==='riv'?SS.riv[c.iso]:SS.ally[c.iso]))});
      if(st.f==='near')l.sort(function(a,b){return SS.near[a.iso]-SS.near[b.iso]});else if(st.f==='riv')l.sort(function(a,b){return(S.rel[a.iso]||0)-(S.rel[b.iso]||0)});else l.sort(function(a,b){return b.pop-a.pop});
      return l.slice(0,60)}
    var chips=[['near','Neighbours'],['riv','Rivals'],['ally','Allies']];
    function chipHtml(){return chips.map(function(c){var on=st.f===c[0];return '<span data-f60="'+c[0]+'" style="padding:3px 10px;border-radius:12px;border:1px solid #9a7a2a;font:700 12px Georgia,serif;cursor:pointer;background:'+(on?'#b8912f':'rgba(255,255,255,.55)')+';color:'+(on?'#fff8e0':'#3a2a10')+'">'+c[1]+'</span>'}).join('')}
    var h='<div class="bn"><span>'+title+'</span></div><div id="pkbar60" style="flex:none;padding:6px 10px 2px;display:flex;flex-direction:column;gap:6px"><input id="pkq60" placeholder="'+'Search country'+'" autocomplete="off" style="height:32px;border-radius:7px;border:1px solid #9a7a2a;background:#fbf4dc;padding:0 10px;font:14px Georgia,serif;color:#2a1a05;outline:none"><div id="pkch60" style="display:flex;gap:6px;flex-wrap:wrap">'+chipHtml()+'</div></div><div class="sbody" id="pkl60" style="height:min(400px,calc(100vh - 230px));flex:none">'+rows(list(),SS)+'</div>';
    fmodal(mdl(h,'min(440px,calc(100% - 16px))'));
    var q=document.getElementById('pkq60'),ch=document.getElementById('pkch60'),lb=document.getElementById('pkl60');
    function redraw(){lb.innerHTML=rows(list(),SS);ch.innerHTML=chipHtml();lb.scrollTop=0}
    if(q)q.addEventListener('input',function(){st.q=q.value;redraw()});
    if(ch)ch.addEventListener('click',function(e){var f=e.target&&e.target.getAttribute&&e.target.getAttribute('data-f60');if(!f)return;st.f=st.f===f?'':f;redraw()})
  }catch(e){window.ERRPK60=''+e;return _pc.apply(this,arguments)}}
}catch(e){window.ERRPK60=''+e}})();
/* fix28b: the pick-a-country box ("Declare war on which country?", "Attack which country?") keeps one
   position and one height across its filter states. Its list #pkl60 carries height:min(400px,100vh-230px)
   inline so the dialog is a fixed box with a scrolling list; ui70's rule for a dialog body that carries
   an inline height (.dlg.mdl>.sbody[style*="height"]{height:auto!important;flex:1 1 auto!important})
   turned that into an auto height, so the list grew and shrank with the filtered rows and the centred
   dialog moved under the cursor - measured on 20261208020000 at 800x720: y5 with 60 rows, y182 with the
   seven neighbours, y74 with the thirteen rivals, y236 with the four allies, 231px between states. The
   list keeps its own fixed height again, so the box and the chips stay where the player aimed. */
(function(){try{var st=document.createElement('style');st.id='pkfix60';
 st.textContent='html body .dlg.mdl>.sbody#pkl60{height:min(400px,calc(100vh - 230px))!important;flex:0 0 auto!important;min-height:0!important}';
 document.head.appendChild(st)}catch(e){window.ERRPK60F=''+e}})();
/* fix13: cost rows read as "Cost: 5k" with the balance smaller beside it, red only when short */
(function(){try{
  function hv(r){return r==='coins'?S.coins:r==='gems'?S.gems:(S.res[r]||0)}
  costRows=function(cost){var h='';for(var r in cost){var c=cost[r],have=hv(r),short=c>have;
    var icon=ic(r==='coins'?'coin':r==='gems'?'gem':r,20);
    h+='<div class="crow"><span class="ci">'+icon+'</span><span class="cv">'
      +'<b>'+fmt(have)+'</b> <span class="'+(short?'red':'')+'" style="font-weight:700;color:#b01818">-'+fmt(c)+'</span>'
      +'</span><span class="plus" onclick="openTrade(\''+r+'\')">+</span></div>'}
    return h}}catch(e){}})();

/* fix13: spell out the trade unit beside the price */
(function(){try{var _rt=renderTrade;renderTrade=function(){var r=_rt.apply(this,arguments);document.querySelectorAll('.mrows .rv>span').forEach(function(e){if(/\/ unit\)/.test(e.textContent))e.textContent=e.textContent.replace(' / unit)',' per unit)')});return r}}catch(e){}})();
/* fix15: country flag art has no portrait padding; keep treasury amount and coin together */
(function(){try{setInterval(function(){
 document.querySelectorAll('.mdl .char>svg:not(.flag15)').forEach(function(s){var f=s.querySelector('svg.fl');if(!f)return;var n=f.cloneNode(true);n.classList.add('flag15');n.style.cssText='width:100%;height:100%;display:block';n.setAttribute('preserveAspectRatio','xMidYMid meet');s.replaceWith(n)});
 document.querySelectorAll('#sv50>div>div').forEach(function(e){if(e.dataset.inline15)return;var icon=e.querySelector('svg.ic');if(!icon)return;var t=icon.previousSibling;if(!t||t.nodeType!==3)return;var match=/treasury\s+[^,]+$/i.exec(t.nodeValue);if(!match)return;var span=document.createElement('span');span.style.whiteSpace='nowrap';span.textContent=match[0];t.nodeValue=t.nodeValue.slice(0,match.index);e.insertBefore(span,icon);span.appendChild(icon);e.dataset.inline15=1})
},200)}catch(e){}})();
/* fix16: the round Leader button opens the leader and politics panel; Missions keeps its own button */
(function(){try{function fix(){var n=document.querySelector('#nav .rb22');if(!n||n.dataset.lb16)return;n.dataset.lb16=1;n.setAttribute('onclick','openNation()');n.title=window.T60?T60('Leader and politics'):'Leader and politics'}
 setInterval(fix,300);new MutationObserver(fix).observe(document.body,{childList:true,subtree:true})}catch(e){}})();
/* fix16: tapping the Scroll-for-more pill scrolls its panel instead of hitting the button under it */
(function(){try{document.addEventListener('pointerdown',function(e){var c=e.target&&e.target.closest&&e.target.closest('.sh50');if(!c)return;e.preventDefault();e.stopPropagation();window.__c31=Date.now();
  var r=c.getBoundingClientRect(),under=document.elementsFromPoint(r.left+r.width/2,r.top-6);
  for(var i=0;i<under.length;i++){var n=under[i];while(n&&n!==document.body){var o=getComputedStyle(n).overflowY;if((o==='auto'||o==='scroll')&&n.scrollHeight>n.clientHeight+4){n.scrollBy({top:Math.max(60,n.clientHeight*.75),behavior:'smooth'});return}n=n.parentNode}}},{capture:true})}catch(e){}})();
/* fix17: Menu gets a Trade row (market and country picker in one tap) */
(function(){try{var _om=openMenu;openMenu=function(){var r=_om.apply(this,arguments);try{var g=document.querySelector('.mdl [style*="grid-template-columns"]');if(g&&!g.querySelector('.tr17')){var b=document.createElement('div');b.className='btn green tr17';b.textContent=window.T60?T60('Trade / Market'):'Trade / Market';b.setAttribute('onclick','closeModal();openTrade()');g.insertBefore(b,g.firstChild)}}catch(e){}return r}}catch(e){}})();
/* fix18: an inbox row always opens the message it shows, even when new mail arrives; drag scrolls dialog panes; the Paused chip resumes */
(function(){try{
 function bindRows(){var rows=document.querySelectorAll('#f2 [onclick^="mailPick11("],#f2 [onclick^="mailOpen10("]');rows.forEach(function(e){if(e.dataset.m18)return;var m=/^mail(?:Pick11|Open10)\((\d+)\)$/.exec(e.getAttribute('onclick')||'');if(!m)return;var msg=(S.inbox10||[])[+m[1]];if(!msg)return;e.dataset.m18=1;e.setAttribute('onclick','');e.addEventListener('click',function(ev){ev.stopPropagation();var i=(S.inbox10||[]).indexOf(msg);if(i<0)return;if(typeof mailPick11==='function')mailPick11(i);else if(typeof mailOpen10==='function')mailOpen10(i)})})}
 var _om=openMail;openMail=function(){var r=_om.apply(this,arguments);try{bindRows();setTimeout(bindRows,120)}catch(e){}return r};
 setInterval(bindRows,400);
 var dg=null;
 document.addEventListener('pointerdown',function(e){if(e.button!==0||!e.target.closest)return;if(e.target.closest('.btn,.xb,input,select,textarea,.qb,.rb22,.sh50'))return;var d=e.target.closest('.dlg');if(!d)return;var n=e.target;while(n&&n!==d){var o=getComputedStyle(n).overflowY;if((o==='auto'||o==='scroll')&&n.scrollHeight>n.clientHeight+4){dg={el:n,x:e.clientX,y:e.clientY,top:n.scrollTop};return}n=n.parentNode}},{capture:true});
 document.addEventListener('pointermove',function(e){if(!dg)return;var dy=e.clientY-dg.y;if(Math.abs(dy)>3){dg.el.scrollTop=dg.top-dy;e.preventDefault()}},{capture:true});
 document.addEventListener('pointerup',function(){dg=null},{capture:true});
 setInterval(function(){var e=document.getElementById('pz50');if(!e||e.dataset.p21)return;e.dataset.p21=1;e.style.pointerEvents='none';e.style.cursor='default';e.title='The game is paused while this panel is open';e.onclick=null},400);
}catch(e){}})();
/* fix19: the scroll pill never sits under a dialog footer */
(function(){try{setInterval(function(){document.querySelectorAll('.sh50').forEach(function(c){var x=c.getBoundingClientRect();if(!x.width)return;var f=null;document.querySelectorAll('.dlg .mfoot').forEach(function(e){var r=e.getBoundingClientRect();if(r.width&&Math.abs(r.left-x.left)<40&&Math.abs(r.right-x.right)<40)f=e});if(!f)return;var fr=f.getBoundingClientRect();var over=Math.round(x.bottom-(fr.top-2));c.style.transform=over>0?'translateY(-'+over+'px)':''})},300)}catch(e){}})();
/* fix20: a scrolling pane leaves room for its scroll pill so the pill never covers the last lines */
(function(){try{setInterval(function(){document.querySelectorAll('.dlg .sbody,.dlg .mbody,.dlg .mrows,.dlg .ucols,.dlg .agrid').forEach(function(p){var o=getComputedStyle(p).overflowY;if(o!=='auto'&&o!=='scroll')return;if(p.scrollHeight<=p.clientHeight+4)return;if(p.dataset.pad20)return;p.dataset.pad20=1;p.style.paddingBottom='38px'})},600)}catch(e){}})();
/* fix22: Menu always opens at the top, with its first row clear of the header */
(function(){try{var _om=openMenu;openMenu=function(){var r=_om.apply(this,arguments);try{var d=document.querySelector('.dlg');if(d){var n=d;while(n){var o=getComputedStyle(n).overflowY;if((o==='auto'||o==='scroll')&&n.scrollHeight>n.clientHeight+2){n.scrollTop=0;break}n=n.parentNode===document.body?null:n.parentNode}
  var g=d.querySelector('[style*="grid-template-columns"]');if(g)g.style.paddingTop='4px'}}catch(e){}return r}}catch(e){}})();
/* fix23: save-slot caption, one date format, no negative zero, pill never over text */
(function(){try{
 function fixCap(){var box=document.querySelector('#sv50');if(!box)return;var c=box.querySelector('.sv50cap');if(!c){c=document.createElement('div');c.className='sv50cap';c.style.cssText='font-size:11px;line-height:1.25;text-align:center;color:#5a4a30;margin:0 0 4px';box.insertBefore(c,box.firstChild)}
  var man=0;for(var n=1;n<=3;n++){try{if(meta50(n))man++}catch(e){}}
  var autos=[];try{autoKeysAll50().forEach(function(k){var m=metaK50(k);if(m)autos.push(m)})}catch(e){}
  var t=(man?man+' of 3 manual slots used':'No manual saves yet')+'  |  '+(autos.length?('Autosaves: '+autos.length+' (latest day '+Math.max.apply(null,autos.map(function(m){return m.day||0}))+')'):'No autosave yet');
  if(c.textContent.trim()!==t)c.textContent=t}
 function fixDates(){/* disabled: MA3 parity keeps one numeric MM-DD-YYYY date format everywhere */}
 function fixNegZero(){document.querySelectorAll('.dlg,#fl,#f1,.branch').forEach(function(e){var w=document.createTreeWalker(e,NodeFilter.SHOW_TEXT,null);while(w.nextNode()){var tn=w.currentNode;if(tn.nodeValue&&tn.nodeValue.indexOf('-0%')>=0)tn.nodeValue=tn.nodeValue.replace(/-0%/g,'0%')}})}
 setInterval(function(){try{fixCap();fixDates();fixNegZero();
  document.querySelectorAll('.dlg *').forEach(function(p){if(p.dataset.pad23)return;var o=getComputedStyle(p).overflowY;if(o!=='auto'&&o!=='scroll')return;if(p.scrollHeight<=p.clientHeight+4)return;p.dataset.pad23=1;p.style.paddingBottom='38px'})}catch(e){}},700);
}catch(e){}})();
/* fix24: State affairs always renders the remembered tab instead of opening blank */
(function(){try{var _on=openNation;
 function live(){return document.querySelector('#f2 .dlg:not(.ghost60),#fl .dlg:not(.ghost60),#f1 .dlg:not(.ghost60)')}
 function empty(d){var b=d&&d.querySelector('.sbody');return !!b&&!(b.innerText||'').trim()}
 openNation=function(tab){var r=_on.apply(this,arguments);try{var tk=tab||(typeof S!=='undefined'&&S.ntab)||'bud';
  setTimeout(function(){var d=live();if(!d)return;try{d.scrollTop=0;d.scrollLeft=0;var sc=d.querySelector('.sbody');if(sc){sc.scrollTop=0;sc.scrollLeft=0}var tb=d.querySelector('.ntabs');if(tb)tb.scrollLeft=0}catch(e){}
   if(!empty(d))return;try{_on.call(null,tk)}catch(e){}
   setTimeout(function(){var d2=live();if(!d2||!empty(d2))return;var t=d2.querySelector('.ntabs .nt[onclick*="\''+tk+'\'"]');if(t)t.click()},160)},120)}catch(e){}return r}}catch(e){}})();

/* fix26: keep the State affairs panel and its tab strip at the left edge on every open and tab switch */
(function(){try{setInterval(function(){var d=document.querySelector('#f2 .dlg:not(.ghost60),#fl .dlg:not(.ghost60)');if(!d||!d.querySelector('.ntabs'))return;
 if(d.scrollLeft)d.scrollLeft=0},500)}catch(e){}})();
/* fix27: the scroll pill only appears for real overflow and never over an action row */
(function(){try{
 function paneUnder(c){var r=c.getBoundingClientRect();var els=document.elementsFromPoint(r.left+r.width/2,r.top-6)||[];
  for(var i=0;i<els.length;i++){var n=els[i];while(n&&n.nodeType===1&&n!==document.body){var o=getComputedStyle(n).overflowY;if((o==='auto'||o==='scroll')&&n.scrollHeight>n.clientHeight+2)return n;n=n.parentNode}}return null}
 function footOf(d){var f=d.querySelectorAll('.mfoot,.afoot');for(var i=0;i<f.length;i++){var r=f[i].getBoundingClientRect();if(r.height>0)return r}return null}
 setInterval(function(){document.querySelectorAll('.sh50').forEach(function(c){var p=paneUnder(c);if(!p){c.style.visibility='hidden';return}
  var pad=parseFloat(getComputedStyle(p).paddingBottom)||0;
  var real=p.scrollHeight-p.clientHeight-pad;
  var d=p.closest('.dlg');var f=d?footOf(d):null;var cr=c.getBoundingClientRect();
  var overFoot=f&&cr.bottom>f.top-2&&cr.top<f.bottom+2;
  c.style.visibility=(real>10&&!overFoot)?'visible':'hidden'})},260)}catch(e){}})();
/* fix28: hide the ticker while a dialog is open, and give Treasury a coin icon */
(function(){try{
 setInterval(function(){var open=!!document.querySelector('#f2 .dlg,#fl .dlg,#f1 .dlg');document.body.classList.toggle('dlgopen28',open)},300);
}catch(e){}})();
/* fix31: a mouse/pen drag that starts on a button still scrolls the panel (the click is dropped only if the pointer really moved) */
(function(){try{var g=null,swallow=0;
 document.addEventListener('pointerdown',function(e){g=null;if(e.button!==0||e.pointerType==='touch'||!e.target.closest)return;var b=e.target.closest('.btn,.cap,.acard,.crow');if(!b||e.target.closest('.xb,input,select,textarea,.sh50'))return;var d=b.closest('.dlg');if(!d)return;var n=b.parentNode;while(n&&n!==d.parentNode){var o=getComputedStyle(n).overflowY;if((o==='auto'||o==='scroll')&&n.scrollHeight>n.clientHeight+4){g={el:n,y:e.clientY,top:n.scrollTop,moved:0};return}n=n.parentNode}},true);
 document.addEventListener('pointermove',function(e){if(!g)return;var dy=e.clientY-g.y;if(g.moved||Math.abs(dy)>8){g.moved=1;g.el.scrollTop=g.top-dy;e.preventDefault()}},true);
 document.addEventListener('pointerup',function(){if(g&&g.moved){swallow=Date.now()}g=null},true);
 document.addEventListener('click',function(e){if(swallow&&Date.now()-swallow<400){swallow=0;e.stopPropagation();e.preventDefault()}},true);
}catch(e){}})();
/* fix31: reserve the strip under a scrolling pane for its pill */
(function(){try{
 function paneUnder(c){var r=c.getBoundingClientRect();var els=document.elementsFromPoint(r.left+r.width/2,r.top-6)||[];
  for(var i=0;i<els.length;i++){var n=els[i];while(n&&n.nodeType===1&&n!==document.body){var o=getComputedStyle(n).overflowY;if((o==='auto'||o==='scroll')&&n.scrollHeight>n.clientHeight+2)return n;n=n.parentNode}}return null}
 setInterval(function(){document.querySelectorAll('.sh50').forEach(function(c){if(!c.getClientRects().length)return;var p=paneUnder(c);if(!p||p.dataset.r31)return;if(!p.closest('.dlg'))return;p.dataset.r31=1;p.style.marginBottom='32px'})},200)}catch(e){}})();
/* fix32: shrink the Start button text until it fits on one line */
(function(){try{setInterval(function(){var b=document.getElementById('pbStart');if(!b||!b.getClientRects().length)return;var key=b.textContent+'|'+b.clientWidth;if(b.dataset.fit32===key)return;b.style.fontSize='';b.style.whiteSpace='nowrap';var fs=parseFloat(getComputedStyle(b).fontSize)||19;var n=0;while(b.scrollWidth>b.clientWidth+1&&fs>13&&n++<30){fs-=1;b.style.fontSize=fs+'px'}if(b.scrollWidth>b.clientWidth+1){b.style.whiteSpace='normal'}b.dataset.fit32=b.textContent+'|'+b.clientWidth},250)}catch(e){}})();
/* fix33 (pk84): a tap on the scrim while a panel is open closes that panel and nothing else. It used to look for the bar icon under the scrim and click it 30ms later, so one finger press closed the open panel and opened another screen. The click now stops at the scrim. */
(function(){try{document.addEventListener('click',function(ev){var t=ev.target;if(!t||!t.classList||!t.classList.contains('ov'))return;
  if(t.getAttribute('data-keep')){ev.stopPropagation();ev.preventDefault();return}
  ev.stopPropagation();ev.preventDefault();try{closeModal()}catch(e){}try{closeMain()}catch(e){}},true)}catch(e){}})();
/* pk123 (DECISIONS 131): the "Paused, press Play" pill (#pz33) is gone. It sat in the bottom bar region,
   where MA3 (ref36) has nothing, and the pause button already shows the paused state. Not relocated. */
/* fix34: on the country picker, a tap that lands just outside a country (ocean or a gap, up to 22px away) picks the nearest one, so small countries are easy to hit */
(function(){try{document.addEventListener('click',function(ev){
  if(typeof S==='undefined'||!S||!S.pick)return;var t=ev.target;if(!t||!t.closest||!t.closest('#map'))return;if(t.classList&&t.classList.contains('cp'))return;
  if(t.closest('#dos60,#pickbar,.btn,#top,#bot'))return;
  var best=null;for(var r=6;r<=22&&!best;r+=4){for(var a=0;a<8;a++){var x=ev.clientX+Math.cos(a*Math.PI/4)*r,y=ev.clientY+Math.sin(a*Math.PI/4)*r;var e=document.elementFromPoint(x,y);if(e&&e.classList&&e.classList.contains('cp')&&e.dataset.i){best=e;break}}}
  if(best){ev.stopPropagation();ev.preventDefault();try{onCountry(best.dataset.i)}catch(e){}}},true)}catch(e){}})();
/* fix35: the picture on a power plant popup shows that plant (it showed one shared "energy" picture with a dam on every plant) */
(function(){try{var SP={thermal:'thermal_plant',hydro:'hydro_plant',nuclear:'nuclear_plant',alt:'solar_farm'};var _o=renderBM;
 renderBM=function(){var r=_o.apply(this,arguments);try{var id=BM&&BM.id,f=SP[id];if(!f)return r;var d=document.querySelector('#f2 .mdl .l4cat');if(!d)return r;var im=d.querySelector('img');if(!im)return r;
  d.style.background='radial-gradient(ellipse at 50% 60%,#6b5230,#2a1f12)';im.style.cssText='width:100%;height:100%;object-fit:contain;display:block';im.src='assets/buildings/'+f+'.webp'}catch(e){}return r}}catch(e){}})();
/* fix35: Build tab captions + tooltips */
(function(){try{var _rb=renderBuild;var L=['Power','Industry','Food','Military','Trade','Chains'];
renderBuild=function(){var r=_rb.apply(this,arguments);try{document.querySelectorAll('.bdlg .btab').forEach(function(t,i){if(t.dataset.cap35||!L[i])return;t.dataset.cap35=1;t.title=L[i];t.setAttribute('aria-label',L[i])})}catch(e){}return r}}catch(e){}})();
/* fix35b: label the Max button in the quantity row */
(function(){try{var _r=renderBM;renderBM=function(){var x=_r.apply(this,arguments);try{document.querySelectorAll('#f2 .mdl [onclick*="bmMax"]').forEach(function(b){b.title='Max: build as many as you can afford';b.setAttribute('aria-label','Max');b.classList.add('max35');b.innerHTML='Max'})}catch(e){}return x}}catch(e){}})();
/* fix37: research card says if speed is slower/faster (English only; Arabic translator matches the original text) */
(function(){try{var _n=nodeClick;nodeClick=function(){var r=_n.apply(this,arguments);try{if(window.PREF22&&PREF22.lang==='ar')return r;var pt=document.querySelector('.mbody .pt');if(!pt)return r;var m=pt.innerHTML.match(/<b>Speed:<\/b> x([\d.]+) \(/);if(m){var v=+m[1],w=v<0.995?'slower than normal':(v>1.005?'faster than normal':'normal');pt.innerHTML=pt.innerHTML.replace(m[0],'<b>Speed:</b> x'+m[1]+', '+w+' (')}}catch(e){}return r}}catch(e){}})();
/* fix38: Resources modal opened over Research added its "Storage limits" list to the Research pane. Move it into the modal. */
(function(){try{var _o=openRes;openRes=function(){var sb=document.querySelectorAll('.sbody'),first=sb[0],n=first?first.children.length:0;var r=_o.apply(this,arguments);try{var all=document.querySelectorAll('.sbody'),last=all[all.length-1];if(first&&last&&first!==last&&document.body.contains(first)&&first.children.length>n){var add=[].slice.call(first.children,n);add.forEach(function(e){last.appendChild(e)})}}catch(e){}return r}}catch(e){}})();
/* fix39: research panels are not on the bottom bar (no Army highlight); short header on narrow screens */
(function(){try{
 function fix(){try{setNav(null);if(window.innerWidth<=480&&!(window.PREF22&&PREF22.lang==='ar')){var em=document.querySelector('.bhd em');if(em&&!em.dataset.s39){em.dataset.s39=1;em.textContent=em.textContent.replace(/Labs busy: (\d) of (\d)/,'Labs $1/$2').replace(/Lab 2 opens after 8 different cards/,'Lab 2 after 8 cards')}}}catch(e){}}
 var _a=openResearch;openResearch=function(){var r=_a.apply(this,arguments);fix();return r};
 var _b=renderBranch;renderBranch=function(){var r=_b.apply(this,arguments);fix();return r};
}catch(e){}})();
/* fix40: short lock reason on narrow screens so the Embassy/action tiles stay small */
(function(){try{ACTS.forEach(function(a){var o=a.need;if(typeof o!=='function'||a._n40)return;a._n40=1;a.need=function(){var r=o.apply(this,arguments);try{if(r&&window.innerWidth<=480&&!(window.PREF22&&PREF22.lang==='ar')){var m=/^Relations must be at least (\d+) \(now (\d+)\)/.exec(r);if(m)return 'Needs relations '+m[1]+' (now '+m[2]+')'}}catch(e){}return r}})}catch(e){}})();
/* fix41: shorter "Open an embassy first" tile text on narrow screens (display only) */
(function(){try{var _r=renderSheet;renderSheet=function(){var r=_r.apply(this,arguments);try{if(window.innerWidth<=480&&!(window.PREF22&&PREF22.lang==='ar')){var w=document.createTreeWalker(document.querySelector('.dlg')||document.body,NodeFilter.SHOW_TEXT),n;while(n=w.nextNode()){if(/Open an embassy first/.test(n.nodeValue))n.nodeValue=n.nodeValue.replace('Open an embassy first','Embassy first')}}}catch(e){}return r}}catch(e){}})();
/* fix45: narrow screens: locked build cards say "Research first" (the plant name is already under the card) */
(function(){try{var _rb=renderBuild;renderBuild=function(){var r=_rb.apply(this,arguments);try{if(window.innerWidth<=480&&!(window.PREF22&&PREF22.lang==='ar')){document.querySelectorAll('.bchip span').forEach(function(e){if(/^Research: /.test(e.textContent))e.textContent='Research first'})}}catch(x){}return r}}catch(e){}})();
/* fix47: Conscription row shows its effect numbers (read from the LAWS data) */
(function(){try{var _oc=openCabinet16;openCabinet16=function(){var r=_oc.apply(this,arguments);try{if(!(window.PREF22&&PREF22.lang==='ar')){var l=LAWS.find(function(x){return x.k==='consc'});document.querySelectorAll('.rfl').forEach(function(row){var b=row.querySelector('b');if(!b||b.textContent!=='Conscription'||row.querySelector('.law47fx'))return;var s=[];var sg=function(v){return (v>0?'+':'')+v};s.push('Army +0.2% a day');if(l.appr)s.push('approval '+sg(l.appr));if(l.wrk)s.push('workers '+sg(l.wrk));if(l.biz)s.push('business '+sg(l.biz));var d=document.createElement('span');d.className='law47fx';d.textContent=s.join(', ');b.parentNode.appendChild(d)})}}catch(x){}return r}}catch(e){}})();
/* fix49: switching language while Settings is open over the title screen retranslates the title (tagline, headings, buttons) at once */
(function(){try{var _p=pref22;pref22=function(k,v){var r=_p.apply(this,arguments);try{if(k==='lang'&&typeof window.lang60==='function'){window.lang60();setTimeout(window.lang60,60)}}catch(x){}return r}}catch(e){}})();
/* fix50: Settings: the "123" choice is drawn by CSS so Arabic digit mode cannot turn it into Arabic digits */
(function(){try{var _o=openSet22;openSet22=function(){var r=_o.apply(this,arguments);try{document.querySelectorAll('.dlg .btn[onclick*="pref22(\'dig\',\'en\')"]').forEach(function(b){b.textContent='';b.classList.add('dg47en')})}catch(x){}return r}}catch(e){}})();

/* fix52: the "My routes only" chip is placed under the deposits chip (left side), clear of the map labels, borders and the right icon column. It is kept in place by measuring, so it follows any layout. */
(function(){try{function place(){/* pkl138b: the chip now lives in #mapw beside #dep34, so both are measured in map space and the
  hidden #tlbtn is out of the chain */var c=document.querySelector('#mapw>.rtc3'),d=document.getElementById('dep34');if(!c)return;
  var l=d?d.offsetLeft:62,t=d?d.offsetTop+(d.offsetHeight||0)+8:116;
  if(c.dataset.p60!==l+','+t){c.dataset.p60=l+','+t;c.style.left=l+'px';c.style.top=t+'px'}}
  setInterval(place,400);window.addEventListener('resize',place);place()}catch(e){}})();
/* fix53: the army/relations legend sits just above the news ticker (measured), so the ticker and bottom bar never clip it. */
(function(){try{function lift(){var g=document.getElementById('rlegend'),n=document.getElementById('newsbar');if(!g||!n||getComputedStyle(g).display==='none')return;
  var nr=n.getBoundingClientRect();if(!nr.height)return;var top=nr.top,pz=document.getElementById('pz33');if(pz&&pz.offsetHeight&&getComputedStyle(pz).display!=='none'){var pr=pz.getBoundingClientRect();if(pr.top<top)top=pr.top}var b=Math.round(innerHeight-top+6);if(g.dataset.l53!==String(b)){g.dataset.l53=b;g.style.setProperty('bottom',b+'px','important');g.style.setProperty('top','auto','important')}}
  setInterval(lift,300);window.addEventListener('resize',lift)}catch(e){}})();

/* fix53: tips and toasts never linger. They clear on a tap elsewhere, on a tab change, and when a dialog opens (a toast fired after the dialog is open still shows, so errors inside dialogs stay visible). */
(function(){try{function clr(){var t=document.getElementById('toast');if(t)t.classList.remove('on');var p=document.getElementById('tip10');if(p)p.style.display='none'}
  document.addEventListener('pointerdown',function(e){if(e.target&&e.target.closest&&e.target.closest('#toast'))return;clr()},true);
  var n0=0;setInterval(function(){var n=document.querySelectorAll('#f1 .dlg,#f2 .dlg,#fl .dlg').length;if(n>n0)clr();n0=n},120);
  var rs=window.renderSheet;if(typeof rs==='function'){window.renderSheet=renderSheet=function(){clr();return rs.apply(this,arguments)}}}catch(e){}})();
/* fix64: on the two-row portrait top bar (fix61 band, 381-480px) the natural flex wrap splits 4+1 and the lone pill on row 2 looks like a mistake. A zero-height full-width break before the 4th counter forces a deliberate 3+2 split; both rows stay centered via the fix61 justify-content. CSS gates the break to the band, so other sizes are untouched. */
(function(){try{
  function br(){var t=document.querySelector('#topin');if(!t)return;
    var c=t.querySelectorAll(':scope>.cnt'),old=t.querySelector('.br64');
    if(c.length<4){if(old)old.remove();return}
    if(old)return;
    var b=document.createElement('i');b.className='br64';b.setAttribute('aria-hidden','true');
    t.insertBefore(b,c[3].previousSibling||c[3])}
  var _u2=updHUD;updHUD=function(){var r=_u2.apply(this,arguments);try{br()}catch(e){}return r};
  setInterval(br,500);window.addEventListener('resize',br);br()
}catch(e){}})();
/* fix58 (pk119): on the country picker a tap selects the country under the finger, and a tap in a gap
   selects the nearest one by distance. pk116 fix34 walked 8 angles per ring from 6px out, took the first
   .cp it met in scan order, and only ran when the tap missed every .cp. Both halves went wrong: a route
   line drawn over a country swallowed the tap (a tap on Denmark selected Germany), and inside a ring,
   scan order beat distance (a tap 2px from Sweden selected Finland 6px away). Now the tap asks
   elementsFromPoint first, so an overlay no longer hides the country under it, and a gap tap searches 32
   angles at 1px steps from 1px to the cap and takes the country met at the smallest radius. Defended
   cap: 22px, the same reach fix34 had, so a tap in open ocean still selects nothing. A pointer that
   moved more than 8px is a pan, not a tap, and is left to the map. */
(function(){try{
 var CAP=22,ANG=32,down=null,moved=0;
 function isoAt(x,y){var st=document.elementsFromPoint(x,y)||[];for(var i=0;i<st.length;i++){var e=st[i];
  if(!e||!e.dataset||!e.dataset.i||!e.closest)continue;if(!e.closest('#map'))continue;return e.dataset.i}return null}
 function near(x,y){var best=null,bd=1e9;
  for(var r=1;r<=CAP;r++){var hit=0;
   for(var k=0;k<ANG;k++){var q=k*2*Math.PI/ANG;var iso=isoAt(Math.round(x+Math.cos(q)*r),Math.round(y+Math.sin(q)*r));
    if(!iso)continue;hit=1;if(r<bd){bd=r;best=iso}}
   if(hit&&r>=bd+2)break}
  return best}
 /* The tap gate. enterPick's pin sets PKSET=1 synchronously, so the picker is open to taps the moment it is
    framed. This watcher only takes the flag away when the view actually moves - a pan, a pinch, any write to
    V - and gives it back once V has been still for 120ms. It never clears the flag on a sample where nothing
    moved, so a settled picker stays open: the old three-tick rule cleared it, which is how a settled picker
    read false for over a second, and re-opened it between two frames of a running zoom. */
 var lk=null,chg=0;
 setInterval(function(){try{
  if(typeof V==='undefined'||!V)return;
  var k=Math.round(V.k*1e4),x=Math.round(V.x*100),y=Math.round(V.y*100),now=Date.now();
  if(!lk){lk=[k,x,y];chg=now;return}
  if(lk[0]!==k||lk[1]!==x||lk[2]!==y){lk=[k,x,y];chg=now;window.PKSET=0;return}
  if(now-chg>=120)window.PKSET=1;
 }catch(e){}},30);
 function onMap(el){return !!(el&&el.closest&&el.closest('#map')&&!el.closest('#pickbar,.btn,#top,#bot,#dos60'))}
 /* the transform and the map box, as they were when the finger went down */
 function snapV(){try{if(typeof V==='undefined'||!V)return null;return{k:V.k,x:V.x,y:V.y}}catch(e){return null}}
 function mapRect(){try{var m=document.getElementById('map');if(!m)return null;var r=m.getBoundingClientRect();return{l:r.left,t:r.top}}catch(e){return null}}
 /* #world carries translate(V.x,V.y) scale(V.k) and measure() sets the viewBox to the map's own CSS size,
    so one map unit is one CSS pixel: the inverse is exact, no matrix needed. The projection goes into the
    frame the DOM is PAINTED at, read from #world's own transform, not into V: paintMap is rAF-throttled, so
    V can be one or two frames ahead of the geometry a hit test actually sees, and projecting into V while
    the DOM still shows the old frame moves the point into a country the finger was never over (measured:
    Denmark's box still 28.2px wide while V.k had already left 0.2, and the tap resolved to Algeria). */
 function paintedV(){
  try{
   var w=document.getElementById('world');if(!w)return null;
   var t=w.getAttribute('transform')||'';
   var m=/translate\(\s*([-\d.eE+]+)[ ,]+([-\d.eE+]+)\s*\)\s*scale\(\s*([-\d.eE+]+)\s*\)/.exec(t);
   if(!m)return null;
   var o={x:+m[1],y:+m[2],k:+m[3]};
   return (isFinite(o.x)&&isFinite(o.y)&&isFinite(o.k)&&o.k>0)?o:null;
  }catch(e){return null}
 }
 /* fix59 (G22 at 1280x800): the click-time frame is the wrong thing to read, because there is more than one
    of it. #world's transform attribute is written by paintMap in its own rAF, while the geometry a hit test
    sees also moves with the map's viewBox (measure() writes that synchronously on a resize) and with any CSS
    transform above the svg. In the frame a click lands in, those can disagree: measured at 1280x800 the
    attribute still read scale 0.2 while the geometry had already moved on, so the fix58 conversion saw
    kDown === kPaint, concluded nothing had moved, and let the tap resolve in the new frame - CAN under a
    finger that went down on the USA. No reading of the click-time frame can be trusted for this, so the tap
    stops asking for one: the finger is turned into a map point once, at pointerdown, with the world's own
    screen CTM (the same matrix the browser hit-tests with at that moment), and the country is then decided by
    the map itself - which polygon contains that point - with no transform in the question at all. A tap in a
    gap walks its ring in map units, so the 22px reach stays 22px of the frame the finger went down in. */
 function worldCTM(){try{var w=document.getElementById('world');return (w&&w.getScreenCTM)?w.getScreenCTM():null}catch(e){return null}}
 function mapPoint(x,y){
  try{
   var M=worldCTM();if(!M)return null;
   var p=new DOMPoint(x,y).matrixTransform(M.inverse());
   return (isFinite(p.x)&&isFinite(p.y))?[p.x,p.y]:null;
  }catch(e){return null}
 }
 function cpList(){try{return [].slice.call(document.querySelectorAll('#world path.cp'))}catch(e){return[]}}
 function bbOf(p){
  if(p.__bb===undefined){try{var b=p.getBBox();p.__bb=[b.x,b.y,b.x+b.width,b.y+b.height]}catch(e){p.__bb=null}}
  return p.__bb;
 }
 function isoInMap(mx,my){
  var L=cpList();
  for(var i=L.length-1;i>=0;i--){var p=L[i];if(!p.isPointInFill)continue;
   try{if(p.isPointInFill(new DOMPoint(mx,my)))return p.dataset.i}catch(e){}}
  return null;
 }
 function nearInMap(mx,my,k){
  var L=cpList(),bb=L.map(bbOf);
  function hit(x,y){
   for(var i=L.length-1;i>=0;i--){var b=bb[i];if(!b)continue;
    if(x<b[0]||x>b[2]||y<b[1]||y>b[3])continue;
    try{if(L[i].isPointInFill(new DOMPoint(x,y)))return L[i].dataset.i}catch(e){}}
   return null}
  var kk=Math.max(.02,k||.2),step=1/kk,cap=22/kk,best=null,bd=1e9;
  for(var r=step;r<=cap;r+=step){var got=0;
   for(var a=0;a<32;a++){var q=a*2*Math.PI/32,iso=hit(mx+Math.cos(q)*r,my+Math.sin(q)*r);
    if(!iso)continue;got=1;if(r<bd){bd=r;best=iso}}
   if(got&&r>=bd+2*step)break}
  return best;
 }
 function aim(d,x,y){
  try{
   if(!d||!d.vk||!d.mr)return [x,y];
   var v=paintedV()||(typeof V!=='undefined'?V:null);if(!v)return [x,y];
   var mx=(d.x-d.mr.l-d.vk.x)/d.vk.k, my=(d.y-d.mr.t-d.vk.y)/d.vk.k;
   if(!isFinite(mx)||!isFinite(my))return [x,y];
   var cx=d.mr.l+mx*v.k+v.x, cy=d.mr.t+my*v.k+v.y;
   window.FIX58AIM={aimX:+cx.toFixed(1),aimY:+cy.toFixed(1),clickX:x,clickY:y,
                    kDown:+d.vk.k.toFixed(5),kPaint:+v.k.toFixed(5),
                    kNow:(typeof V!=='undefined'&&V)?+V.k.toFixed(5):null,
                    src:(d.mp?'map':'frame'),mp:d.mp?[+d.mp[0].toFixed(2),+d.mp[1].toFixed(2)]:null,
                    moved:(Math.abs(cx-x)>0.5||Math.abs(cy-y)>0.5)};
   return [cx,cy];
  }catch(e){return [x,y]}
 }
 /* A press is remembered from pointerdown, not from the click. pk119 made #start vanish the moment the picker
    opens, and a press that began on the start screen is retargeted onto the map when it is released: the
    synthesized click then lands on the map at the release point and used to select whatever country was
    under it (G16, measured on the live pk119 build - a press held on the start card at 573,288 selected
    Canada, 211px away from the finger). A click only counts if the press that produced it began on the map
    and began after the picker opened. */
 /* pk124 (G22): the frame the tap was AIMED at. fix50's pointerup handler on #map (index.html) calls
    selectStart -> focus -> camTo the moment the finger lifts, so on the picker the camera starts moving to
    the country under the finger between pointerdown and click; the click's hit test then ran against the
    zoomed frame, found no country path under the finger and fell through to the 22px ring walk, which
    returned Sweden for a tap on Denmark (4 of 14 reps at 390x844 (196,285) on pk123, and Denmark's own box
    redrawn 28.2x22.4 -> 275.9x219.2 between the two events). The tap now resolves against the transform
    recorded at pointerdown: the finger is turned into a map point with that frame, and the map point is
    projected into the frame that is on screen now, so the country that was under the finger is the one
    asked for however far the camera has moved since. Nothing changes when the frame did not move.
    window.FIX58AIM keeps the last conversion so a gate can see it. */
 document.addEventListener('pointerdown',function(ev){
  down={x:ev.clientX,y:ev.clientY,t:Date.now(),onMap:onMap(ev.target),
        pick:!!(typeof S!=='undefined'&&S&&S.pick),vk:snapV(),mr:mapRect(),
        mp:mapPoint(ev.clientX,ev.clientY)};moved=0},true);
 document.addEventListener('pointermove',function(ev){if(!down)return;if(Math.hypot(ev.clientX-down.x,ev.clientY-down.y)>8)moved=1},true);
 window.addEventListener('click',function(ev){
  if(typeof S==='undefined'||!S||!S.pick)return;
  var t=ev.target;if(!t||!t.closest||!t.closest('#map'))return;
  if(t.closest('#pickbar,.btn,#top,#bot,#dos60'))return;
  /* pk119: once the tap is ours it stops here, whatever happens next. It used to return and let fix34's
     document listener run the old ring walk, so a tap on a moving map still selected a country - a gate
     that hands the tap to the code it replaces is not a gate. Nothing is selected unless the framing has
     settled, so a moving map selects nothing at all. */
  var d=down;down=null;
  ev.stopPropagation();ev.preventDefault();
  if(!d||!d.onMap||!d.pick)return;  /* the press did not begin on the map, or began before the picker opened */
  if(Date.now()-d.t>4000)return;    /* a stale record, not this click's press */
  if(moved)return;             /* a pan, not a tap */
  if(!window.PKSET)return;     /* the map is still moving */
  var pt=aim(d,ev.clientX,ev.clientY);
  /* the country is decided in map space, from the point the finger went down on; the client-space pair below
     is only the fallback for a press whose map point could not be recorded */
  var iso=null;
  if(d.mp){try{iso=isoInMap(d.mp[0],d.mp[1])||nearInMap(d.mp[0],d.mp[1],d.vk?d.vk.k:.2)}catch(e){}}
  if(!iso)iso=isoAt(pt[0],pt[1])||near(pt[0],pt[1]);
  if(!iso)return;
  try{onCountry(iso)}catch(e){}
 },true)}catch(e){}})();
