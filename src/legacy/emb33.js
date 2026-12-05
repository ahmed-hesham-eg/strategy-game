/* emb33.js (3.3): the embassy rule. A trade deal, research contract, non-aggression pact or alliance
   needs an embassy in that country. Embassy dialog: wide picture, costs with "+", build time by distance,
   Destroy embassy (which ends the treaties that needed it). Embassy status shows on the country card. */
(function(){
const NEED=['pact','alliance','trade','research'];
ACTS.forEach(function(a){if(NEED.indexOf(a.k)<0)return;const n0=a.need;a.need=function(c){if(!fl(c.iso).embassy)return'Open an embassy first';return n0(c)}});
const _ad=actDays;actDays=function(a,c){if(a&&a.k==='embassy'){const base=a.days+Math.round(dist(c.iso)/120);return Math.max(2,Math.min(16,Math.round(base*(1-Math.min(.5,rbonus('dip'))))))}return _ad(a,c)};
function embState(iso){const f=fl(iso);if(f.embassy)return{k:'open',t:'Embassy open',c:'#2e7d32'};const q=(S.q||[]).find(function(x){return x.t==='act'&&x.k==='embassy'&&x.iso===iso&&!x.off});if(q)return{k:'build',t:'Embassy: '+q.left+' days left',c:'#b8860b'};return{k:'none',t:'No embassy',c:'#8a1a1a'}}
const _oa=openActModal;
openActModal=function(a,c,off){
  if(!a||a.k!=='embassy')return _oa.apply(this,arguments);
  try{
    const cost=off?{}:actCost(a,c),dd=actDays(a,c),gm=Math.max(1,Math.ceil(dd*.7)),dk=Math.round(dist(c.iso)*6);
    const lost=['trade','research','pact','alliance'].filter(function(k){return fl(c.iso)[k]}).map(function(k){return ACTS.find(function(x){return x.k===k}).n});
    let h='<div class="bn"><span>'+(off?'Destroy embassy':'Embassy')+' &middot; '+c.name+'</span></div>'
     +'<div style="margin:0 10px;height:84px;border-radius:8px;overflow:hidden;border:2px solid #b8912f;position:relative">'+actThumb(a.art,'w'+a.k)+'</div>'
     +'<div class="mbody"><div class="mcol" style="flex:1">'+costRows(cost)+(Object.keys(cost).length?'':'<div class="pt">Costs nothing.</div>')+'</div></div>'
     +'<div class="pt mpad" style="font-size:12px">'+(off?'Closing the embassy ends these treaties: '+(lost.length?lost.join(', '):'none yet')+'. Relations with '+c.name+' fall.':'Distance about '+fmt(dk)+' km, so it takes <b>'+dd+' days</b> to build. An embassy raises relations every day and is needed for trade, research contracts, pacts and alliances.')+'</div>'
     +twoBtn(off?'<div class="btn red two" onclick="runAct(\'embassy\',1,0)">Destroy<span class="sub">'+ic('clock',14)+dd+' d.</span></div>':'<div class="btn gold two" onclick="runAct(\'embassy\',0,1)">Instantly<span class="sub">'+PST(15)+gm+' prestige</span></div>',off?'<div class="btn green two" onclick="closeModal()">Keep it</div>':'<div class="btn green two" onclick="runAct(\'embassy\',0,0)">Start<span class="sub">'+ic('clock',14)+dd+' d.</span></div>');
    fmodal(mdl(h))}catch(e){console.log('emb33',e);return _oa.apply(this,arguments)}};
const _fi=finish;
finish=function(it){const was=it&&it.t==='act'&&it.k==='embassy'&&it.off;const r=_fi.apply(this,arguments);
  try{if(was){const f=fl(it.iso);['trade','research','pact','alliance'].forEach(function(k){if(f[k]){f[k]=0;if(k==='research'&&S.rbonus>0)S.rbonus--}});window._relWhy='You closed the embassy in '+CD[it.iso].name;rel(it.iso,-18);window._relWhy='';note('Embassy closed in '+CD[it.iso].name+'. Treaties that needed it have ended.')}}catch(e){}
  return r};
const _rs=renderSheet;
renderSheet=function(){const r=_rs.apply(this,arguments);
  try{if(SH.iso&&SH.iso!==MY&&CD[SH.iso]){const st=document.querySelector('.stats');if(st&&!st.querySelector('.emb33')){const s=embState(SH.iso);
    st.insertAdjacentHTML('afterbegin','<span class="emb33" style="display:inline-flex;align-items:center;gap:4px;border:1px solid '+s.c+';border-radius:12px;padding:0 8px;background:#f3e6bf;font:700 11px system-ui,sans-serif;color:'+s.c+';margin-right:4px">'+ic('embassy',14)+s.t+'</span>')}}}catch(e){}
  return r};
window.EMB33={state:embState};
if(location.hash==='#emb33'){setTimeout(function(){
 var out={err:[],needTrade:0,needPact:0,needAlly:0,needRes:0,days:0,daysFar:0,chip0:'',chip1:'',dlg:0,destroy:0,treatiesEnded:0};
 window.addEventListener('error',function(e){out.err.push(String(e.message))});
 try{
  S.name='T';S.pick=false;beginGame('EGY');closeModal();S.hoff=1;S.coins=5e6;
  var c=CD.FRA,f=fl('FRA');f.embassy=false;S.rel.FRA=90;
  var A=function(k){return ACTS.find(function(x){return x.k===k})};
  out.needTrade=A('trade').need(c)==='Open an embassy first'?1:0;out.needPact=A('pact').need(c)==='Open an embassy first'?1:0;
  out.needAlly=A('alliance').need(c)==='Open an embassy first'?1:0;out.needRes=A('research').need(c)==='Open an embassy first'?1:0;
  var near=Object.values(CD).filter(function(x){return x.iso!==MY}).sort(function(a,b){return dist(a.iso)-dist(b.iso)});
  out.days=actDays(A('embassy'),near[0]);out.daysFar=actDays(A('embassy'),near[near.length-1]);
  openSheet('FRA',0);out.chip0=(document.querySelector('.emb33')||{innerText:''}).innerText;
  openActModal(A('embassy'),c,false);out.dlg=(document.body.innerText.indexOf('days to build')>=0&&document.querySelectorAll('.mdl svg,.mdl img').length)?1:0;closeModal();
  SH.iso='FRA';finish({t:'act',k:'embassy',iso:'FRA',off:false,left:0});
  out.chip1=(function(){renderSheet();return(document.querySelector('.emb33')||{innerText:''}).innerText})();
  out.pactOk=A('pact').need(c)===null?1:0;
  f.trade=1;f.pact=1;f.alliance=1;
  openActModal(A('embassy'),c,true);out.destroyDlg=document.body.innerText.indexOf('Destroy embassy')>=0?1:0;closeModal();
  finish({t:'act',k:'embassy',iso:'FRA',off:true,left:0});
  out.destroy=f.embassy?0:1;out.treatiesEnded=(!f.trade&&!f.pact&&!f.alliance)?1:0;
 }catch(e){out.err.push(e.message)}
 console.log('AUDIT '+JSON.stringify(out));console.log('EMB33 '+JSON.stringify(out));
},1400)}
})();
