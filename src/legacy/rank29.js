/* rank29.js (2.9): world ranking and long-term goals. Opens from Menu > World ranking.
   Economy = national budget plus treasury, Army = army size, Prestige = your prestige (rivals: an estimate from size, army and fame).
   Five long-term goals read live from the game; finishing one gives a small prestige reward by inbox message. */
(function(){
function pres29(i){const c=CD[i];if(i===MY)return S.gems||0;return Math.round(Math.sqrt((c.pop||0)/1e6)*9+(c.army||0)/1e6*.6+(hash('pr29'+i)%40))}
function val29(i,k){const c=CD[i];return k==='eco'?(i===MY?(c.coins||0)+(S.coins||0):c.coins)||0:k==='army'?(c.army||0):pres29(i)}
function ranks29(){
  const ids=Object.keys(CD).filter(i=>!(S.cap&&S.cap[i]&&i!==MY)),out={};
  ['eco','army','pre'].forEach(function(k){const L=ids.map(function(i){return[i,val29(i,k)]}).sort(function(a,b){return b[1]-a[1]});
    const r=L.findIndex(function(x){return x[0]===MY})+1;out[k]={rank:r,of:L.length,top:L.slice(0,3).map(function(x){return x[0]}),mine:val29(MY,k),next:r>1?L[r-2]:null}});
  return out}
function goals29(){
  const R=ranks29(),G=S.g29||(S.g29={});
  const al=(function(){try{return allies11(MY).size||[...allies11(MY)].length}catch(e){return 0}})();
  const rs=(S.done10&&Object.keys(S.done10).length)||0;
  return[
   {k:'e',t:'Economy: reach the top 30',v:R.eco.rank<=30?1:Math.min(.9,30/R.eco.rank),s:'Rank '+R.eco.rank+' of '+R.eco.of,ok:R.eco.rank<=30},
   {k:'a',t:'Army: reach the top 30',v:R.army.rank<=30?1:Math.min(.9,30/R.army.rank),s:'Rank '+R.army.rank+' of '+R.army.of,ok:R.army.rank<=30},
   {k:'p',t:'Prestige: reach 500',v:Math.min(1,(S.gems||0)/500),s:(S.gems||0)+' of 500',ok:(S.gems||0)>=500},
   {k:'f',t:'Friends: have 5 allies',v:Math.min(1,al/5),s:al+' of 5',ok:al>=5},
   {k:'y',t:'Survive 5 years',v:Math.min(1,(S.day||0)/1825),s:'Day '+(S.day||0)+' of 1825',ok:(S.day||0)>=1825}]}
function check29(){try{const G=S.g29||(S.g29={});goals29().forEach(function(g){if(g.ok&&!G[g.k]){G[g.k]=S.day;S.gems=(S.gems||0)+10;inbox10({cat:'politics',title:'Goal reached: '+g.t.split(':')[0],from:'Your office',body:'<p class="pt" style="font-size:12px">'+g.t+'. Well done. Prestige +10.</p>'});wnews('Goal reached: '+g.t+'. Prestige +10.')}})}catch(e){}}
function bar29(v){return'<div style="height:8px;border-radius:4px;background:rgba(0,0,0,.18);overflow:hidden"><div style="height:100%;width:'+Math.round(v*100)+'%;background:#2a8a3a"></div></div>'}
function openRank29(){
  try{
    const R=ranks29(),G=goals29(),S2=S.g29||{};
    const card=function(t,k){const r=R[k];const nx=r.next?'<div style="font-size:11px;opacity:.8">Next: '+CD[r.next[0]].name+'</div>':'<div style="font-size:11px;color:#2a8a3a;font-weight:700">You are first!</div>';
      return'<div style="flex:1;min-width:0;background:rgba(255,255,255,.55);border:1px solid #b8912f;border-radius:8px;padding:5px 7px"><div style="font-size:11px;font-weight:700">'+t+'</div><div style="font-size:20px;font-weight:800;line-height:1.1">'+((typeof PREF22!=='undefined'&&PREF22.lang==='ar')?('المرتبة <bdo dir=\"ltr\">#'+r.rank+'</bdo> <span style=\"font-size:11px;font-weight:600\">من <bdo dir=\"ltr\">'+r.of+'</bdo></span></div>'):('#'+r.rank+'<span style=\"font-size:11px;font-weight:600\"> of '+r.of+'</span></div>'))+'<div style="font-size:11px">Top: '+r.top.map(function(i){return CD[i].name}).join(', ')+'</div>'+nx+'</div>'};
    let h='<div class="bn"><span>World ranking</span></div><div style="padding:6px 10px;max-height:290px;overflow:auto"><div style="display:flex;gap:6px">'+card('Economy','eco')+card('Army','army')+card('Prestige','pre')+'</div><div style="font-size:12px;font-weight:700;margin:7px 0 3px">Long-term goals</div>';
    G.forEach(function(g){h+='<div style="margin:0 0 5px"><div style="display:flex;justify-content:space-between;font-size:12px"><span>'+(g.ok?'&#10003; ':'')+g.t+'</span><span style="opacity:.8">'+g.s+'</span></div>'+bar29(g.v)+'</div>'});
    h+='<div style="font-size:11px;opacity:.7">Rival prestige is an estimate. Each goal gives +10 prestige once.</div></div><div class="mfoot"><div class="btn green" onclick="closeModal()">Close</div></div>';
    fmodal(mdl(h,'min(560px,calc(100% - 16px))'))}catch(e){console.log('rank29',e)}}
window.openRank29=openRank29;
const _om=openMenu;
openMenu=function(){_om.apply(this,arguments);try{const g=document.querySelector('.dlg [style*="grid-template-columns"]')||document.querySelector('[style*="grid-template-columns:1fr 1fr"]');if(g&&!g.querySelector('.rk29')){const b=document.createElement('div');b.className='btn gold rk29';b.textContent='World ranking';b.setAttribute('onclick','openRank29()');g.insertBefore(b,g.children[3]||null)}}catch(e){}};
const _td=tickDay;
tickDay=function(){const r=_td.apply(this,arguments);try{if(MY&&!S.over&&S.day&&S.day%5===0)check29()}catch(e){}return r};
window.RANK29={ranks:ranks29,goals:goals29,check:check29,pres:pres29};
if(location.hash==='#rank29'){setTimeout(function(){
 var out={err:[],eco:0,army:0,pre:0,goals:0,modal:0,btn:0,reward:0,order:1};
 window.addEventListener('error',function(e){out.err.push(String(e.message))});
 try{
  S.name='T';S.pick=false;beginGame('EGY');closeModal();S.hoff=1;S.coins=5e6;
  var R=ranks29();out.eco=R.eco.rank;out.army=R.army.rank;out.pre=R.pre.rank;out.of=R.eco.of;
  out.goals=goals29().length;
  openMenu();out.btn=document.querySelectorAll('.rk29').length;closeModal();
  openRank29();out.modal=document.body.innerText.indexOf('Long-term goals')>=0?1:0;closeModal();
  var r0=R.pre.rank;S.gems=9999;var r1=ranks29().pre.rank;out.order=r1<r0?1:0;
  var g0=S.gems;S.day=10;check29();out.reward=S.gems>=g0+10?1:0;
 }catch(e){out.err.push(e.message)}
 console.log('AUDIT '+JSON.stringify(out));console.log('RANK29 '+JSON.stringify(out));
},1400)}
})();
