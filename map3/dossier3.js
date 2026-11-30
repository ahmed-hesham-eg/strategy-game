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
function neigh(){var o=[];try{var a=(window.ADJ||window.ADJ22||null);if(a&&a[MY])o=a[MY].slice(0,8)}catch(e){}return o}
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
function patch(tab){
  var md=document.querySelector('.mdl');if(!md)return;
  var left=md.querySelector('div[style*="width:128px"]'),right=md.querySelector('div[style*="max-height:178px"]');if(!left||!right)return;
  right.style.maxHeight='200px';left.style.maxHeight='200px';left.style.overflowY='auto';left.querySelectorAll('.btn').forEach(function(b){b.style.height='22px';b.style.lineHeight='22px'});
  var add=[['charts','Charts'],['prod','Production chain']];
  add.forEach(function(a){var b=document.createElement('div');b.className='btn '+(tab===a[0]?'green':'teal');b.style.cssText='font-size:12px;height:22px;line-height:22px;padding:0 6px;white-space:nowrap';b.textContent=a[1];b.onclick=function(){openCountry34(a[0])};left.appendChild(b)});
  if(tab==='charts'||tab==='prod'){left.querySelectorAll('.btn.green').forEach(function(b){if(b.textContent!=='Charts'&&b.textContent!=='Production chain')b.className='btn teal'});right.innerHTML=tab==='charts'?charts():prod()}
  else if(tab==='id'||tab==null)right.insertAdjacentHTML('beforeend',overview())}
function boot(){try{
  if(typeof openCountry34!=='function'||openCountry34.d3){hookTick();return}
  var _o=openCountry34;
  openCountry34=function(tab){var t=tab||'id';_o((t==='charts'||t==='prod')?'id':t);try{patch(t)}catch(e){window.ERR3d=''+e}};
  openCountry34.d3=1;window.openCountry34=openCountry34;hookTick()}catch(e){window.ERR3d=''+e}}
setInterval(boot,1000);boot();
window.dossier3=function(){return{hist:H.length,err:window.ERR3d||null}};
})();
