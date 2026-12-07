/*bld*/window.__B=(window.__B||[]);window.__B.push('fix3.js@20261207233607');/*bld*/
(function(){try{
var st=document.createElement('style');st.id='fix3css';
st.textContent=''
+'.armydlg .dep{padding:3px 8px}.armydlg .dep .btn{min-height:0!important;height:28px!important;line-height:28px!important;padding-top:0!important;padding-bottom:0!important}.armydlg .sbody,.govdlg .sbody{padding-bottom:16px!important}.dlg.mdl .itext{padding-bottom:14px}.dlg.mdl{max-height:296px!important}.dlg.mdl .ibody{min-height:0;flex:1 1 auto}'
+'.dlg .stats .rl{white-space:nowrap!important;filter:none;font-weight:700;font-size:12.5px;flex:0 0 auto}'
;document.head.appendChild(st);
/* routes: visible "My routes only" / "All routes" chip on the trade-layer button (default: my routes only) */
try{(function(){var st2=document.createElement('style');st2.textContent='#mapw>.rtc3{position:absolute;left:62px;top:116px;z-index:29;white-space:nowrap;font:700 11px system-ui,sans-serif;padding:3px 8px;border-radius:10px;background:#fdf6e3;color:#3b2f1c;border:1.5px solid #b8912f;box-shadow:0 1px 3px #0006;pointer-events:none}#mapw>.rtc3.on{background:#ffe27a}';document.head.appendChild(st2);
/* pkl138b: the chip lived inside #tlbtn, which m1css hides at every width, so it was never once drawn. It now
   lives in #mapw, where the map draws, under the deposits chip; kit60's place() keeps it there. */
function sync(){var b=document.getElementById('tlbtn');var host=document.getElementById('mapw')||b;if(!host)return;
 var c=host.querySelector(':scope>.rtc3');if(!c){c=document.createElement('span');c.className='rtc3';host.appendChild(c)}
 var on=!!(typeof S!=='undefined'&&S&&S.rlayer);var t=on?'All routes':'My routes only';if(c.textContent!==t)c.textContent=t;
 if(c.classList.contains('on')!==on)c.classList.toggle('on',on);
 if(b)b.title=on?'Showing all world routes. Tap to show only mine.':'Showing only my routes. Tap to show all.'}
if(typeof toggleTl==='function'&&!toggleTl.f3){var _t3=toggleTl;toggleTl=function(){var r=_t3.apply(this,arguments);try{sync()}catch(e){}return r};toggleTl.f3=1}
setInterval(sync,700);sync()})()}catch(e){window.ERR3f=''+e}
/* country-select map: flags and label boxes are tiny, so a tap within ~22px of a flag picks the nearest flag */
try{(function(){var m=document.getElementById('map');if(!m||m.f3tap)return;m.f3tap=1;var dn=null,moved=false;
m.addEventListener('pointerdown',function(e){dn=[e.clientX,e.clientY];moved=false},true);
m.addEventListener('pointermove',function(e){if(dn&&Math.hypot(e.clientX-dn[0],e.clientY-dn[1])>8)moved=true},true);
m.addEventListener('click',function(e){try{if(typeof S==='undefined'||!S||!S.pick||moved||e.target.closest('[data-rt]'))return;var best=null,bd=1e9;var R=22;document.querySelectorAll('#ov [data-i]').forEach(function(g0){var f=g0.querySelector(':scope>svg'),lb=g0.querySelector(':scope>rect'),d=1e9;if(f){var r=f.getBoundingClientRect();if(r.width)d=Math.hypot(e.clientX-(r.left+r.right)/2,e.clientY-(r.top+r.bottom)/2)}if(lb){var q=lb.getBoundingClientRect();if(q.width){var dx=Math.max(q.left-e.clientX,0,e.clientX-q.right),dy=Math.max(q.top-e.clientY,0,e.clientY-q.bottom);d=Math.min(d,Math.hypot(dx,dy)+8)}}if(d<=R&&d<bd){bd=d;best=g0.dataset.i}});
 if(best){e.stopImmediatePropagation();e.preventDefault();onCountry(best)}}catch(x){window.ERR3f=''+x}},true)})()}catch(e){window.ERR3f=''+e}

/* world edge: never show the void past the map's left/right edge */
try{if(typeof clampV==='function'&&!clampV.f3){var _cv3=clampV;clampV=function(){_cv3.apply(this,arguments);try{var w=7200*V.k;V.x=w>=MW?Math.min(0,Math.max(MW-w,V.x)):(MW-w)/2}catch(e){window.ERR3f=''+e}};clampV.f3=1}}catch(e){window.ERR3f=''+e}
/* flags stay fixed: no wave animation on map flags */
try{var stf=document.createElement('style');stf.id='f3flagfix';stf.textContent='#ov g[data-i]>svg{animation:none!important;transform:none!important}';document.head.appendChild(stf)}catch(e){window.ERR3f=''+e}
/* routes: by default only the 6 busiest trade routes; cargo icons hidden when zoomed out (k<.4) */
try{if(typeof buildRoutes==='function'&&!buildRoutes.f3){var _br3=buildRoutes;buildRoutes=function(){var L=_br3.apply(this,arguments);try{if(!S.rlayer){var sel=S.sel&&S.sel!==MY&&!S.pick?S.sel:null;var tr=L.filter(function(r){return r.kind!=='war'&&r.kind!=='army'&&!(sel&&(r.a===sel||r.b===sel))});if(tr.length>6){var val=function(r){var o=r.a===MY?r.b:r.a;return CD[o]?CD[o].coins||CD[o].pop||0:0};tr.sort(function(a,b){return val(b)-val(a)});var drop=tr.slice(6);L=L.filter(function(r){return drop.indexOf(r)<0})}}}catch(e){window.ERR3f=''+e}return L};buildRoutes.f3=1}}catch(e){window.ERR3f=''+e}
try{if(typeof routesBind==='function'&&!routesBind.f3){var _rb3b=routesBind;routesBind=function(){var o=_rb3b.apply(this,arguments);try{if(V.k<.4&&typeof CG!=='undefined')CG.forEach(function(c){var r=RT[c.r];if(r&&r.kind!=='army'&&r.kind!=='war')c.el.style.display='none'})}catch(e){window.ERR3f=''+e}return o};routesBind.f3=1}}catch(e){window.ERR3f=''+e}

/* routes: lighter lines by default (thin, low opacity); war/army keep full weight */
try{if(typeof routesSvg==='function'&&!routesSvg.f3){var _rs3=routesSvg;routesSvg=function(k){var o=_rs3.apply(this,arguments);try{o=o.split('stroke-opacity=".8" stroke-width="1.4"').join('stroke-opacity=".5" stroke-width="1"').split('stroke-opacity=".35" stroke-width="3.4"').join('stroke-opacity=".18" stroke-width="2.4"')}catch(e){window.ERR3f=''+e}return o};routesSvg.f3=1}}catch(e){window.ERR3f=''+e}

/* the completion mail names the card and level */
try{if(typeof inbox10==='function'&&!inbox10.f3){var _ib3=inbox10;window.mail3=function(n,l){_ib3({cat:'economy',tab:'res',title:'Research complete: '+n+', level '+l+'/5',from:'Ministry of Science',body:'<p class="pt" style="font-size:12px">'+n+' reached level '+l+' of 5. New options may be open in the Research screen.</p>'})};inbox10=function(m){if(m&&m.title==='Research complete')return;return _ib3.apply(this,arguments)};inbox10.f3=1}}catch(e){window.ERR3f=''+e}
try{if(typeof doRes==='function'&&!doRes.f3){var _dr3=doRes;doRes=function(r,c,inst){var b0=RB,l0=inst?S.rs[RB][r][c]:0;var o=_dr3.apply(this,arguments);try{if(inst&&S.rs[b0][r][c]>l0)mail3(RTREE[b0].rows[r][c],S.rs[b0][r][c])}catch(e){window.ERR3f=''+e}return o};doRes.f3=1}}catch(e){window.ERR3f=''+e}

/* research modal: progress line for the running card; inbox note when research completes */
try{if(typeof nodeClick==='function'&&!nodeClick.f3){var _nc3=nodeClick;nodeClick=function(r,c){var o=_nc3.apply(this,arguments);try{var run=[S.rcur,S.rcur2].filter(function(x){return x&&x.b===RB&&x.r===r&&x.c===c})[0];var pt=document.querySelector('.mdl .pt');if(run&&pt){var left=Math.max(1,Math.ceil(run.left)),pg=run.total?Math.round((1-run.left/run.total)*100):0;var busy=pt.querySelector('.red');if(busy)busy.outerHTML='<b style="color:#0b5a2a">Researching now: '+left+' d left ('+pg+'%)</b>';else pt.insertAdjacentHTML('beforeend','<b style="color:#0b5a2a">Researching now: '+left+' d left ('+pg+'%)</b>')}}catch(e){window.ERR3f=''+e}return o};nodeClick.f3=1}}catch(e){window.ERR3f=''+e}
try{if(typeof tickDay==='function'&&!tickDay.f3){var _td3=tickDay;tickDay=function(){var a=S.rcur,b2=S.rcur2;var o=_td3.apply(this,arguments);try{[[a,S.rcur],[b2,S.rcur2]].forEach(function(p){if(p[0]&&!p[1]&&p[0]!==p[1]&&typeof note==='function'){var nm3=RTREE[p[0].b].rows[p[0].r][p[0].c],lv3=S.rs[p[0].b][p[0].r][p[0].c];mail3(nm3,lv3);note('Research complete: '+nm3+', level '+lv3+'/5.')}})}catch(e){window.ERR3f=''+e}return o};tickDay.f3=1}}catch(e){window.ERR3f=''+e}

/* item 4: locked power plants show "Locked", not a 0 output; State affairs net income whole numbers; empty-tab guard */
try{if(typeof renderBuild==='function'&&!renderBuild.f3b){var _rbd3=renderBuild;renderBuild=function(){var r=_rbd3.apply(this,arguments);try{document.querySelectorAll('.bcard.lk22').forEach(function(c){var m=/openBuildModal\('(\w+)'\)/.exec(c.getAttribute('onclick')||'');var id=m&&m[1];if(id&&S.bcnt&&S.bcnt[id]>0){c.classList.remove('lk22');var bb=c.querySelector('.lk22b');if(bb)bb.remove();return}var t=c.querySelector('.bchip');if(t&&!t.dataset.f3){t.dataset.f3=1;var nd='';try{nd=id&&window.unlNeed?unlNeed('bld',id):''}catch(e){}t.innerHTML='<span style="font-weight:700;color:#f0d9a0;font-size:10px;line-height:1.1;display:block;white-space:normal">'+(nd?'Research: '+nd:'Locked')+'</span>';t.title=nd?'Needs research: '+nd:'Needs research'}})}catch(e){window.ERR3f=''+e}return r};renderBuild.f3b=1}}catch(e){window.ERR3f=''+e}
try{if(typeof openNation==='function'&&!openNation.f3){var _on3=openNation;openNation=function(){var r=_on3.apply(this,arguments);try{var sb=document.querySelector('.dlg .sbody');if(sb){var rows=sb.querySelectorAll('span,div');for(var i=0;i<rows.length;i++){var e=rows[i];if(e.children.length===0&&/^[+-]?\d+\.\d+$/.test(e.textContent.trim())&&/Net income per day/.test(e.parentNode.textContent)){var v=Math.round(parseFloat(e.textContent));e.textContent=(v>0?'+':'')+v}}
 if(!sb.textContent.trim()){var d=document.querySelector('.dlg .ntabs .nt.on');if(S.ntab==='cab'&&typeof openCabinet16==='function')openCabinet16()}}}catch(e){window.ERR3f=''+e}return r};openNation.f3=1}}catch(e){window.ERR3f=''+e}

/* next-step hint follows real research progress (S.rdone is a number, the old check never saw it) */
try{if(typeof updHUD==='function'&&!updHUD.f3){var _uh3=updHUD;updHUD=function(){var r=_uh3.apply(this,arguments);try{var el=document.getElementById('next23');if(el&&/first research/.test(el.textContent)){var n=typeof S.rdone==='number'?S.rdone:0;if(n>0||S.rcur||S.rcur2){el.innerHTML='<i>&gt;</i><span><b>Next:</b> All calm. Grow your economy.</span>';el.dataset.k='All calm. Grow your economy.';el.onclick=function(){openTreasury()}}}}catch(e){window.ERR3f=''+e}return r};updHUD.f3=1}}catch(e){window.ERR3f=''+e}

/* labs: one wording everywhere, "idle" or "busy", whole days */
try{if(typeof openResearch==='function'&&!openResearch.f3b){var _or3b=openResearch;openResearch=function(){var r=_or3b.apply(this,arguments);try{var el=document.querySelector('.rstat');if(el){var t=el.textContent;t=t.replace(/Lab 2 opens at 8 researches \(/,'Lab 2 opens after 8 different cards (').replace(/Lab (\d) idle/g,'Lab $1: idle').replace(/Lab (\d): (?!idle)/g,'Lab $1: busy, ').replace(/\((\d*\.?\d+) d\.\)/g,function(m,x){return '('+Math.max(1,Math.ceil(+x))+' d.)'});el.textContent=t}}catch(e){window.ERR3f=''+e}return r};openResearch.f3b=1}}catch(e){window.ERR3f=''+e}
try{if(typeof renderBranch==='function'&&!renderBranch.f3){var _rb3=renderBranch;renderBranch=function(){var r=_rb3.apply(this,arguments);try{var em=document.querySelector('.bhd em');if(em)em.textContent=em.textContent.replace(/Labs (\d)\/(\d)/,'Labs busy $1 of $2')}catch(e){window.ERR3f=''+e}return r};renderBranch.f3=1}}catch(e){window.ERR3f=''+e}

/* research: card totals count real cards (37), not 8 rows x 5 */
try{if(typeof openResearch==='function'&&!openResearch.f3){var _or3=openResearch;openResearch=function(){var r=_or3.apply(this,arguments);try{var ks=Object.keys(RTREE);document.querySelectorAll('.rcard').forEach(function(el,i){var k=ks[i];if(!k)return;var tot=0;RTREE[k].rows.forEach(function(rw){rw.forEach(function(n){if(n)tot++})});var rc=el.querySelector('.rcost');if(!rc)return;var m=/^(\d+)\/\d+ cards/.exec(rc.textContent);if(m){rc.textContent=m[1]+'/'+tot+' cards';var pi=el.querySelector('.pbar i');if(pi)pi.style.width=Math.min(100,Math.round(+m[1]/tot*100))+'%'}})}catch(e){window.ERR3f=''+e}return r};openResearch.f3=1}}catch(e){window.ERR3f=''+e}

/* neighbour logic: the tension chain (tens27) and rival-leader mail (lead26) picked counterparts
   from the strongest armies worldwide, so distant states (Cyprus for Argentina) used neighbour
   templates. Now the chain picks a land neighbour (ADJ22) or, failing that, a nearby state
   (the relTable "near" radius, 900 map px). Leader mail keeps its global pool, but a non-neighbour
   hawk no longer claims a shared border or neighbour status (uses the fox's wording instead,
   which is already translated). Chain mechanics, cadence and strings are unchanged. */
try{if(typeof tickDay==='function'&&!tickDay.f3geo&&window.TENS27){
var H3=function(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}h^=h>>>15;h=Math.imul(h,2246822507);h^=h>>>13;h=Math.imul(h,3266489909);h^=h>>>16;return h>>>0};
var adj3=function(i){return ((window.ADJ22||{})[MY]||[]).indexOf(i)>=0};
var near3=function(i){try{return adj3(i)||Math.hypot(CD[i].m.cx-CD[MY].m.cx,CD[i].m.cy-CD[MY].m.cy)<900}catch(e){return false}};
var _td3g=tickDay;
tickDay=function(){
  var pend27=null,pend26=false;
  try{
    if(typeof MY!=='undefined'&&MY&&typeof S!=='undefined'&&S&&typeof CD!=='undefined'&&CD[MY]&&!S.over&&!S.pick&&S.day){
      /* tens27 picks when the next day reaches S.t27next; give it a geographical pick before its global one */
      var t=S.t27;
      if((!t||t.done)&&S.t27next&&S.day+1>=S.t27next&&(typeof evOpen!=='function'||!evOpen())){
        var pool=Object.keys(CD).filter(function(i){return i!==MY&&!(S.cap&&S.cap[i])&&CD[i].army&&S.rel[i]<35});
        var ns=pool.filter(adj3);
        if(!ns.length)ns=pool.filter(function(i){return !adj3(i)&&near3(i)});
        if(ns.length){ns.sort(function(a,b){return CD[b].army-CD[a].army});var ids=ns.slice(0,6);pend27=ids[Math.floor(Math.random()*ids.length)];
          S.t27={iso:pend27,d0:S.day+1,dl:20,st:1}}
        else S.t27next=S.day+11}
      /* lead26 mails when the next day reaches S.l26next; pre-empt its schedule and send the mail here */
      if(window.LEAD26&&S.l26next&&S.day+1>=S.l26next){pend26=true;S.l26next=S.day+15+H3('n26'+(S.day+1))%13}
    }
  }catch(e){console.log('geo3',e)}
  var r=_td3g.apply(this,arguments);
  try{
    if(pend27&&S.t27&&S.t27.iso===pend27&&S.t27.d0===S.day&&!S.over){
      var c=CD[pend27];S.t27log=(S.t27log||0)+1;
      inbox10({cat:'diplomacy',title:'Warning: '+c.name+' gathers troops',from:'Foreign office',body:'<p class="pt" style="font-size:12px">Our scouts report troops moving to the border of '+c.name+'. You have 20 days. Raise relations above 45 with a gift, a pact or an embassy, or they will fall further.</p>'});
      wnews('Warning: '+c.name+' gathers troops. 20 days.')}
    if(pend26&&!S.over){
      var ids26=Object.keys(CD).filter(function(i){return i!==MY&&!(S.cap&&S.cap[i])&&CD[i].army}).sort(function(a,b){return CD[b].army-CD[a].army}).slice(0,12);
      if(ids26.length){
        var iso=ids26[H3('p26'+S.day)%ids26.length],L=LEAD26.leader(iso),m=LEAD26.mood(iso);
        var fk=(S.fl&&S.fl[iso])||{},known=(typeof metMe26==='function'?metMe26(iso):(adj3(iso)||Object.keys(fk).some(function(k){return fk[k]})||(S._wd&&S._wd[iso]!==undefined))),hostile=m.r<35&&known;
        var line;
        if(hostile)line=(L.p.k!=='hawk'||adj3(iso))?L.p.ch:'Friends can change. Be careful whom you trust.';
        else if(!known||m.r<35)line='We have not dealt with you before. Let us see what kind of partner you will be.';
        else line=(L.p.k!=='hawk'||near3(iso))?L.p.fr:'We would like to keep you close. For now.';
        inbox10({cat:'diplomacy',title:hostile?'Challenge from '+CD[iso].name:'Message from '+CD[iso].name,from:L.title+' '+L.name,
          body:'<p class="pt" style="font-size:12px">'+line+'</p><p class="pt" style="font-size:12px">Attitude: <b>'+m.t+'</b>. Open their country to answer.</p>'});
        S.l26log=(S.l26log||0)+1}
    }
  }catch(e){console.log('geo3',e)}
  return r};
tickDay.f3geo=1}}catch(e){window.ERR3f=''+e}

/* leader modal quote: same neighbour gating as the leader mail - a far hawk no longer claims a shared
   border or neighbour status, and an unmet far country is asked to be a partner, not a neighbour.
   Substitute lines are the game's own strings, already translated in ar4. */
try{if(typeof openLeader26==='function'&&!openLeader26.f3){var _ol26=openLeader26;openLeader26=function(iso){
  var r=_ol26.apply(this,arguments);
  try{
    if(typeof MY!=='undefined'&&MY&&iso&&iso!==MY&&typeof CD!=='undefined'&&CD[iso]&&CD[MY]){
      var adj=((window.ADJ22||{})[MY]||[]).indexOf(iso)>=0;
      var near=adj||Math.hypot(CD[iso].m.cx-CD[MY].m.cx,CD[iso].m.cy-CD[MY].m.cy)<900;
      var q=document.querySelector('div[style*="e8dcb8"] i');
      if(q){var t=q.textContent||'';
        if(!adj&&t.indexOf('test your border')>=0)q.textContent='"Friends can change. Be careful whom you trust."';
        else if(!near&&t.indexOf('strong neighbour is a fair neighbour')>=0)q.textContent='"We would like to keep you close. For now."';
        else if(!near&&t.indexOf('Show us what kind of neighbour you will be')>=0)q.textContent='"We have not dealt with you before. Let us see what kind of partner you will be."'}
    }
  }catch(e){window.ERR3f=''+e}
  return r};openLeader26.f3=1}}catch(e){window.ERR3f=''+e}

}catch(e){window.ERR3f=''+e}})();
