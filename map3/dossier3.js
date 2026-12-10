/*bld*/window.__B=(window.__B||[]);window.__B.push('dossier3.js@20261211700000');/*bld*/
/* lane 3: dossier3.js. Extends the Country dossier (openCountry34, st34.js) without touching it.
   Adds: richer Country tab (world ranks, neighbours, relations, wars), a Charts tab (history of the
   last days recorded this session, kept in memory only so the save format is untouched) and a Production
   chain tab (producers -> resource stock and net per day -> what it is needed for). */
(function(){
'use strict';
var H=[],last=-1;
function snap(){try{if(typeof S==='undefined'||!S||!MY||S.day==null||S.day===last)return;last=S.day;
  var pd=perDay();H.push({d:S.day,coins:S.coins,pop:S.pop,army:CD[MY].army||0,appr:S.appr||0,inc:pd.coins||0});if(H.length>400)H.shift()}catch(e){}}
function hookTick(){if(typeof tickDay==='function'&&!tickDay.d3){var _t=tickDay;tickDay=function(){var r=_t.apply(this,arguments);snap();return r};tickDay.d3=1}}
function esc(s){return String(s).replace(/[<>&]/g,'')}
function row(t,v){return'<div style="display:flex;justify-content:space-between;gap:8px;font-size:12px;margin:2px 0"><span>'+t+'</span><b>'+v+'</b></div>'}
function head(t){return'<div style="font:800 12px system-ui;margin:8px 0 3px;color:#5a3d0a;border-bottom:1px solid #b8912f">'+t+'</div>'}
function rank(key){var l=Object.keys(CD).filter(function(i){return !S.cap[i]||i===MY});l.sort(function(a,b){return (CD[b][key]||0)-(CD[a][key]||0)});return l.indexOf(MY)+1+' of '+l.length}
function neigh(){var o=[];try{var a=window.ADJ22||null;if(a&&a[MY])o=a[MY].slice(0,8)}catch(e){}return o}
function overview(){
  var h='';h+=head('World standing');
  h+=row('Population rank',rank('pop'))+row('Army rank',rank('army'));
  try{var al=[],wr=[];for(var i in CD){if(i===MY||S.cap[i])continue;if(typeof allies11==='function'&&allies11(MY).has&&allies11(MY).has(i))al.push(i)}
   (S.w47&&S.w47.wars||[]).forEach(function(r){wr.push(r.e)});
   h+=head('Diplomacy');h+=row('Allies',al.length?al.map(function(i){return esc(CD[i].name)}).slice(0,6).join(', ')+(al.length>6?' +'+(al.length-6):''):'none');
   h+=row('At war with',wr.length?wr.map(function(i){return esc(CD[i].name)}).join(', '):'nobody');
   var rl=Object.keys(CD).filter(function(i){return i!==MY&&!S.cap[i]&&S.rel[i]!==undefined}).sort(function(a,b){return S.rel[b]-S.rel[a]});
   if(rl.length){h+=row('Best relations',rl.slice(0,3).map(function(i){return esc(CD[i].name)+' '+Math.round(S.rel[i])}).join(', '));h+=row('Worst relations',rl.slice(-3).reverse().map(function(i){return esc(CD[i].name)+' '+Math.round(S.rel[i])}).join(', '))}
  }catch(e){}
  var nb=neigh();if(nb.length)h+=row('Neighbours',nb.map(function(i){return CD[i]?esc(CD[i].name):i}).join(', '));
  h+=head('Economy now');var pd=perDay();h+=row('Treasury',fmt(S.coins))+row('Net per day',(pd.coins>=0?'+':'-')+fmt(Math.abs(Math.round(pd.coins))))+row('Approval',Math.round(S.appr||0)+'%');
  return h}
function spark(title,key,col,fmtf){
  var pts=H.map(function(p){return p[key]}),n=pts.length;
  var w=250,h=54,body;
  if(n<2)body='<text x="'+w/2+'" y="'+h/2+'" text-anchor="middle" font-size="10" fill="#7a5a1a">history builds as days pass</text>';
  else{var mn=Math.min.apply(0,pts),mx=Math.max.apply(0,pts);if(mx===mn){mx+=1;mn-=1}
    var d=pts.map(function(v,i){return(i?'L':'M')+(4+i/(n-1)*(w-8)).toFixed(1)+' '+(h-6-(v-mn)/(mx-mn)*(h-12)).toFixed(1)}).join('');
    body='<path d="'+d+'L'+(w-4)+' '+(h-2)+'L4 '+(h-2)+'Z" fill="'+col+'" fill-opacity=".18"/><path d="'+d+'" fill="none" stroke="'+col+'" stroke-width="2" stroke-linejoin="round"/>'}
  var cur=pts.length?pts[n-1]:null,first=n>1?pts[0]:null;
  var delta=(cur!=null&&first!=null)?(cur-first):0;
  return'<div style="margin:4px 0"><div style="display:flex;justify-content:space-between;font-size:12px"><b>'+title+'</b><span>'+(cur!=null?fmtf(cur):'-')+(n>1?' <span style="color:'+(delta>=0?'#2a8a3a':'#b3261e')+'">('+(delta>=0?'+':'-')+fmtf(Math.abs(delta))+')</span>':'')+'</span></div><svg viewBox="0 0 '+w+' '+h+'" preserveAspectRatio="none" style="width:100%;height:54px;background:rgba(255,255,255,.35);border-radius:6px">'+body+'</svg></div>'}
function charts(){snap();
  return '<div style="font-size:11px;opacity:.8">Last '+H.length+' day'+(H.length===1?'':'s')+' this session</div>'
   +spark('Treasury','coins','#b8860b',fmt)+spark('Income per day','inc','#2a8a3a',function(v){return fmt(Math.round(v))})
   +spark('Population','pop','#1f5fe0',fmt)+spark('Army','army','#b3261e',fmt)+spark('Approval','appr','#7a3ab3',function(v){return Math.round(v)+'%'})}
function prod(){
  var pd=perDay(),m=1;var h='<div style="font-size:11px;opacity:.8;margin-bottom:2px">Producers, then stock and net per day, then what the resource is needed for.</div>';
  RES.forEach(function(rr){var id=rr[0],nm=rr[1];
    var prods=BLD.filter(function(b){return b.out&&b.out[id]&&(S.bcnt[b.id]||0)>0});
    var needs=BLD.filter(function(b){return b.cost&&b.cost[id]}).slice(0,4);
    var net=pd[id]||0,stock=(S.res&&S.res[id]!=null)?S.res[id]:null;
    var cover=(net<0&&stock!=null)?Math.floor(stock/-net)+' days left':(net>0?'growing':'flat');
    h+='<div style="margin:4px 0;padding:4px 6px;background:rgba(255,255,255,.35);border-radius:8px;font-size:11px">'
     +'<div style="display:flex;justify-content:space-between;font-size:12px"><b>'+nm+'</b><span>'+(stock!=null?fmt(Math.round(stock)):'-')+' <span style="color:'+(net>=0?'#2a8a3a':'#b3261e')+'">'+(net>=0?'+':'-')+fmt(Math.abs(Math.round(net)))+'/day</span></span></div>'
     +'<div>From: '+(prods.length?prods.map(function(b){return esc(b.n)+' x'+S.bcnt[b.id]}).join(', '):'<i>no producer built</i>')+'</div>'
     +'<div>Needed for: '+(needs.length?needs.map(function(b){return esc(b.n)}).join(', ')+(BLD.filter(function(b){return b.cost&&b.cost[id]}).length>4?'...':''):'<i>trade only</i>')+'</div>'
     +'<div style="opacity:.75">'+cover+'</div></div>'});
  return h}

function dash(){snap();var pd=perDay(),h='';
  function card(t,v,sub,col){return'<div style="flex:1;min-width:0;background:rgba(255,255,255,.55);border:1px solid #b8912f;border-radius:8px;padding:4px 6px"><div style="font-size:10px;opacity:.75">'+t+'</div><div style="font:800 15px system-ui;color:'+(col||'#2a1c05')+'">'+v+'</div><div style="font-size:10px;opacity:.75">'+sub+'</div></div>'}
  var inc=pd.coins||0,mood=Math.round(S.appr||0);
  h+='<div style="display:flex;gap:4px;margin-bottom:4px">'+card('Treasury',fmt(S.coins),(inc>=0?'+':'-')+fmt(Math.abs(Math.round(inc)))+' per day',inc>=0?'#2a8a3a':'#b3261e')
    +card('People',fmt(Math.round(S.pop)),'rank '+rank('pop'))+card('Army',fmt(Math.round(CD[MY].army||0)),'rank '+rank('army'))+card('Approval',mood+'%',mood>=70?'calm':mood>=45?'uneasy':'unrest',mood>=45?'#2a8a3a':'#b3261e')+'</div>';
  h+=head('Resources (bar: days of cover when falling, stock vs 30 days of output when growing)');
  RES.forEach(function(rr){var id=rr[0],net=pd[id]||0,st=(S.res&&S.res[id])||0,w=0,col='#8a8a8a',tag='';
    if(st<=0){tag='empty'}
    else if(net<0){var d=st/-net;w=Math.min(1,d/60);col=d<10?'#b3261e':'#c98a1a';tag=Math.floor(d)+' days left'}
    else if(net>0){w=Math.min(1,st/(30*net));col='#2a8a3a';tag='growing'}
    else{tag='no production'}
    h+='<div style="display:flex;align-items:center;gap:6px;font-size:11px;margin:2px 0"><span style="width:84px">'+rr[1]+'</span><div style="flex:1;height:8px;border-radius:4px;background:rgba(0,0,0,.15);overflow:hidden"><div style="height:100%;width:'+Math.round(w*100)+'%;background:'+col+'"></div></div><span style="width:132px;text-align:right">'+fmt(Math.round(st))+' <span style="color:'+(net<0?'#b3261e':net>0?'#2a8a3a':'#777')+'">'+(net>=0?'+':'-')+fmt(Math.abs(Math.round(net)))+'</span> <span style="opacity:.7">'+tag+'</span></span></div>'});
  try{var top=Object.keys(CD).filter(function(i){return i!==MY&&!S.cap[i]}).sort(function(a,b){return(CD[b].army||0)-(CD[a].army||0)}).slice(0,5);
   h+=head('Strongest armies abroad');top.forEach(function(i){var r=Math.round(S.rel[i]!==undefined?S.rel[i]:50);h+=row(esc(CD[i].name)+' <span style="opacity:.7">(relations '+r+')</span>',fmt(Math.round(CD[i].army||0)))})}catch(e){}
  return h}
function patch(tab){
  var md=document.querySelector('.mdl');if(!md)return;
  var left=md.querySelector('div[style*="width:128px"]'),right=md.querySelector('div[style*="max-height:178px"]');if(!left||!right)return;
  right.style.maxHeight='200px';left.style.maxHeight='200px';left.style.overflowY='auto';left.querySelectorAll('.btn').forEach(function(b){b.style.height='22px';b.style.lineHeight='22px'});
  var add=[['dash','Dashboard'],['charts','Charts'],['prod','Production chain']];
  add.forEach(function(a){var b=document.createElement('div');b.className='btn '+(tab===a[0]?'green':'teal');b.style.cssText='font-size:12px;height:22px;line-height:22px;padding:0 6px;white-space:nowrap';b.textContent=a[1];b.onclick=function(){openCountry34(a[0])};left.appendChild(b)});
  if(tab==='charts'||tab==='prod'||tab==='dash'){left.querySelectorAll('.btn.green').forEach(function(b){if(b.textContent!=='Charts'&&b.textContent!=='Production chain'&&b.textContent!=='Dashboard')b.className='btn teal'});right.innerHTML=tab==='charts'?charts():tab==='dash'?dash():prod()}
  else if(tab==='id'||tab==null)right.insertAdjacentHTML('beforeend',overview())}

/* ---- foreign country dossier ---- */
function frank(iso,key){var l=Object.keys(CD).filter(function(i){return !S.cap[i]||i===iso});l.sort(function(a,b){return (CD[b][key]||0)-(CD[a][key]||0)});return l.indexOf(iso)+1+' of '+l.length}
function foreign(iso){
  var c=CD[iso];if(!c)return;var r=Math.round(S.rel[iso]!==undefined?S.rel[iso]:50),h='';
  var me=0;try{me=armyPower()}catch(e){}var pc=me?Math.round(100*me/(me+(c.army||1))):50;
  var ally=false,war=false,theirAl=[],trade=[];
  try{ally=allies11(MY).has(iso)}catch(e){}
  try{war=!!((S.w47&&S.w47.wars||[]).some(function(x){return x.e===iso}))}catch(e){}
  try{theirAl=Array.from(allies11(iso)).filter(function(i){return i!==iso&&CD[i]}).slice(0,6)}catch(e){}
  try{(W().r||[]).forEach(function(x){if(x.kind==='trade'||x.res){if(x.a===iso&&x.b===MY||x.b===iso&&x.a===MY)trade.push(x)}})}catch(e){}
  try{if(fl(iso).trade)trade.push({mine:1})}catch(e){}
  try{(S.q||[]).forEach(function(x){if(x.t==='trade'&&x.iso===iso)trade.push(x)})}catch(e){}
  try{if(typeof t15==='function')(t15().deals||[]).forEach(function(x){if(x.iso===iso)trade.push(x)})}catch(e){}
  var L={name:'',title:''};try{L=(window.LEAD26&&window.LEAD26.leader?window.LEAD26.leader(iso):null)||L}catch(e){}
  var chip=function(t,v){return'<div style="flex:1;min-width:0;background:rgba(255,255,255,.6);border:1px solid #b8912f;border-radius:8px;padding:2px 6px"><div style="font-size:11px;opacity:.8">'+t+'</div><div style="font-size:12px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+v+'</div></div>'};
  h+='<div class="bn"><span>'+esc(c.name)+' dossier</span></div><div style="padding:4px 8px 0"><div style="display:flex;gap:6px;align-items:center;margin-bottom:4px"><div style="width:34px;height:23px;flex:none">'+flag(iso,34,23)+'</div><b style="font-size:14px">'+esc(c.name)+'</b><span style="font-size:12px;opacity:.8">capital '+esc(c.cap||'-')+'</span></div>'
   +'<div style="display:flex;gap:4px">'+chip('People',fmt(Math.round(c.pop||0)))+chip('Army',fmt(Math.round(c.army||0)))+chip('Treasury',fmt(Math.round(c.coins||0)))+chip('Relations',r+' / 100')+chip('Religion',esc(c.rel))+chip('Ideology',esc(c.ide))+'</div></div>'
   +'<div style="padding:6px 10px;max-height:min(215px,calc(100vh - 240px));overflow:auto;border-top:1px solid rgba(184,145,47,.35)">'
   +head('Standing')+row('Population rank',frank(iso,'pop'))+row('Army rank',frank(iso,'army'))+row('Votes in the UN',c.votes!=null?c.votes:'-')
   +row('Area',(typeof area34==='function'?area34(iso).toLocaleString('en-US')+' km&sup2;':'-'))
   +head('Towards you')+row('Formal status',war?'<span style="color:#b3261e">At war</span>':ally?'<span style="color:#2a8a3a">Allied</span>':(S.cap[iso]?'Captured':'No treaty'))
   +row('Balance of forces',pc+'% you')+'<div style="height:8px;border-radius:4px;background:#d04a4a;overflow:hidden;margin:2px 0 4px"><div style="height:100%;width:'+pc+'%;background:#3fb04a"></div></div>'
   +row('Trade routes with you',trade.length)
   +head('Their world')+row('Allies',theirAl.length?theirAl.map(function(i){return esc(CD[i].name)}).join(', '):'none known')
   +row('Resource deposits',(c.dep&&c.dep.length)?c.dep.join(', '):'none')
   +'</div>'
   /* The leader panel's door. It had none a player could reach: the sheet's leader row was removed for
      ref21 and the other two doors need a border crisis running. The Dossier is our own surface, so the
      control lives here. Name and title come from the same leader()/titleFor() the panel itself uses, so
      the two cannot disagree. Real size and a real press target, unlike the dead 0x0 node it replaces. */
   +(iso===MY?'':'<div class="ldrow26" id="ldrow26" role="button" tabindex="0" onclick="try{closeModal();openLeader26(\''+iso+'\')}catch(e){}" style="display:flex;align-items:center;gap:8px;min-height:32px;margin:6px 10px;padding:5px 9px;border:1px solid #b8912f;border-radius:8px;background:rgba(255,255,255,.65);cursor:pointer"><b style="font-size:12px">'+esc(L.name||'Their leader')+'</b><span style="font-size:11px;opacity:.85">'+esc(L.title||'Leader')+'</span><span style="margin-left:auto;font-size:11px;opacity:.8">Talk to their leader</span></div>')
   +'<div class="mfoot"><div class="btn gold" onclick="closeModal();openSheet(\''+iso+'\',0)">Actions</div><div class="btn green" onclick="closeModal()">Close</div></div>';
  fmodal(mdl(h,'min(560px,calc(100% - 16px))'))}
window.openForeign3=foreign;
function hookSheet(){if(typeof renderSheet==='function'&&!renderSheet.d3){var _r=renderSheet;renderSheet=function(){var r=_r.apply(this,arguments);try{
  var iso=SH.iso;if(iso&&iso!==MY){var bn=document.querySelector('.mdl .bn,.dlg .bn');if(bn&&!bn.querySelector('.d3btn')){if(getComputedStyle(bn).position==='static')bn.style.position='relative';var b=document.createElement('span');b.className='btn teal sm d3btn';b.style.cssText='position:absolute;right:52px;top:50%;transform:translateY(-50%);height:24px;line-height:22px;min-height:0;padding:0 10px;font-size:12px;cursor:pointer;z-index:3';b.textContent='Dossier';b.onclick=function(e){e.stopPropagation();foreign(iso)};bn.appendChild(b)}}}catch(e){window.ERR3d=''+e}return r};renderSheet.d3=1}}
function basics(){var me=CD[MY];return row('Country',esc(me.name))+row('Capital',esc(me.cap||'-'))+row('People',Math.round(S.pop).toLocaleString('en-US'))+row('Army',fmt(Math.round(me.army||0)))+row('Religion',esc(me.rel))+row('Ideology',esc(me.ide))}
function guard(tab){
  /* never leave the right pane empty: if it has no text, fill the Country basics + overview */
  var md=document.querySelector('.mdl');if(!md)return;var right=null;md.querySelectorAll('div').forEach(function(e){if(e.style.flexGrow==='1'&&e.style.maxHeight)right=e});
  if(right&&!(right.innerText||'').trim()){right.innerHTML=(tab==='charts'?charts():tab==='prod'?prod():tab==='dash'?dash():basics()+overview())}}
function boot(){try{hookSheet();
  if(typeof openCountry34!=='function'||openCountry34.d3){hookTick();return}
  var _o=openCountry34;
  openCountry34=function(tab){var t=tab||'id';_o((t==='charts'||t==='prod'||t==='dash')?'id':t);try{patch(t)}catch(e){window.ERR3d=''+e}try{guard(t);setTimeout(function(){guard(t)},150);setTimeout(function(){guard(t)},600)}catch(e){}};
  openCountry34.d3=1;window.openCountry34=openCountry34;hookTick()}catch(e){window.ERR3d=''+e}}
setInterval(boot,1000);boot();
window.dossier3=function(){return{hist:H.length,err:window.ERR3d||null}};
})();
