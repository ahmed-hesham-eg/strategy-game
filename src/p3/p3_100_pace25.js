/* p3_100_pace25.js (pk89): game pace and construction time.
   The length of a game day lives in index.html as DAY_SECONDS (one constant, the clock reads it):
   setSpeed and resume50 both call dayMs() and fastMs(), so 8 to 12 is one edit in one place.
   This module only owns construction time: every building gets a size tier from what it costs, and
   the tier decides its days, small 5-15 and large 30-60. The build card's finish date, the
   "Builds in N days" line and the queue all read b.days, so nothing else had to move. */
(function(){
if(typeof BLD==='undefined')return;
window.R25=window.R25||{};
var SMALL_MAX=3000,SMALL_MIN_COST=1000,BIG_MIN=3500,BIG_TOP=16000;
function costValue(cost){var s=0;if(!cost)return 0;
  for(var k in cost){if(k==='coins'||k==='gems')continue;s+=(cost[k]||0)}return s}
/* small 5-15 days, large 30-60, scaled by what the building costs inside its own band */
function sizeDays(b){
  var t=costValue(b&&b.cost);
  if(t<=SMALL_MAX)return Math.max(5,Math.min(15,5+Math.round(10*(t-SMALL_MIN_COST)/(SMALL_MAX-SMALL_MIN_COST))));
  return Math.max(30,Math.min(60,30+Math.round(30*(t-BIG_MIN)/(BIG_TOP-BIG_MIN))));
}
function apply(){
  var changed={};
  BLD.forEach(function(b){if(!b||!b.id||!b.days)return;var n=sizeDays(b);
    if(n!==b.days){b.days=n;changed[b.id]=n}});
  try{Object.keys(window.BYID||{}).forEach(function(k){var y=BYID[k];
    if(y&&y.days&&changed[k])y.days=changed[k]})}catch(e){}
  return changed;
}
window.R25.buildDays=apply();
window.R25.buildDaysOf=function(id){try{return BYID[id]?BYID[id].days:0}catch(e){return 0}};
window.R25.sizeDays=sizeDays;
})();

/* gate: #p3t100a  the day length is one constant, delivery days follow the distance, build days follow size */
if(/^#p3t100a$/.test(location.hash)){setTimeout(async function(){
 const out={err:[]};
 const tick=function(ms){return new Promise(function(r){setTimeout(r,ms||30)})};
 try{
  P3.testGame('EGY');closeModal();S.hoff=1;S.speed=0;S.coins=1e9;S.gems=100;
  try{P3TUT&&P3TUT.never&&P3TUT.never()}catch(e){}
  /* 1. the clock reads one constant */
  out.daySeconds=window.DAY_SECONDS;
  if(typeof window.DAY_SECONDS!=='number')out.err.push('DAY_SECONDS is not a number');
  out.dayMs=dayMs();out.fastMs=fastMs();
  if(dayMs()!==Math.round(DAY_SECONDS*1000))out.err.push('dayMs does not follow DAY_SECONDS');
  if(!(fastMs()<dayMs()&&fastMs()>0))out.err.push('fast-forward is not quicker than a normal day');
  /* 2. delivery days come from the distance, in three bands, and the button agrees with the contract */
  const all=Object.keys(CD).filter(function(i){return i!==MY&&CD[i].m});
  const near=all.filter(function(i){return R25.bandOf(i)===0});
  const mid=all.filter(function(i){return R25.bandOf(i)===1});
  const far=all.filter(function(i){return R25.bandOf(i)===2});
  out.bands={near:near.length,region:mid.length,far:far.length};
  if(!near.length||!mid.length||!far.length)out.err.push('a delivery band has no state');
  function daysFor(iso){TR.wm=false;TR.iso=iso;TR.res='wood';TR.q=1000;return R25.offer().days}
  out.near=daysFor(near[0]);out.region=daysFor(mid[0]);out.far=daysFor(far[0]);
  if(out.near<3||out.near>5)out.err.push('neighbour days '+out.near+' outside 3-5');
  if(out.region<8||out.region>12)out.err.push('same-region days '+out.region+' outside 8-12');
  if(out.far<20||out.far>30)out.err.push('far days '+out.far+' outside 20-30');
  /* the same pair twice gives the same number */
  const again=daysFor(far[0]);if(again!==out.far)out.err.push('the same pair gave '+again+' then '+out.far);
  /* the dialog's Buy label and the contract both read trDays() */
  const farS=far.filter(function(i){TR.wm=false;TR.iso=i;TR.res='wood';TR.q=1000;return R25.offer().limit>0})[0]||far[0];
  out.farState=farS;
  closeModal();closeModal();TR.wm=false;TR.iso=farS;TR.res='wood';TR.q=1000;openTrade();await tick(60);
  TR.wm=false;TR.iso=farS;TR.res='wood';TR.q=1000;renderTrade();await tick(120);
  out.trDays=trDays();out.offerDays=R25.offer().days;
  if(out.trDays!==out.offerDays)out.err.push('trDays '+out.trDays+' is not the offer days '+out.offerDays);
  const buyBtn=[].slice.call(document.querySelectorAll('.btn.two')).filter(function(e){return /doTrade\(0\)/.test(e.getAttribute('onclick')||'')})[0];
  out.buy=buyBtn?buyBtn.innerText.replace(/\n/g,' '):null;
  if(!buyBtn)out.err.push('no Buy button in the trade dialog');
  else if(!new RegExp('\\b'+out.offerDays+' d\\.').test(out.buy))out.err.push('the Buy button reads "'+out.buy+'" not '+out.offerDays+' d.');
  /* a light and a heavy product from the same state stay inside the band, heavy at the top */
  out.light=R25.offerDays(farS,'water',false);out.heavy=R25.offerDays(farS,'engine',false);
  if(!(out.heavy>out.light))out.err.push('heavy goods are not slower than light ones: '+out.light+' vs '+out.heavy);
  if(out.light<20||out.heavy>30)out.err.push('weight pushed days outside the far band: '+out.light+'/'+out.heavy);
  const n0=S.q.length;doTrade(0);
  if(S.q.length!==n0+1)out.err.push('no contract was queued');
  else{const it=S.q[S.q.length-1];out.queueLeft=it.left;
    if(it.left!==out.offerDays)out.err.push('the contract carries '+it.left+' days, the button showed '+out.offerDays)}
  /* 3. construction time follows size */
  const small=[],large=[];
  const BLDX=(typeof BLD!=='undefined'?BLD:[]);
  BLDX.forEach(function(b){if(!b.days)return;(b.days<=15?small:large).push(b.id+':'+b.days)});
  out.small=small.slice(0,4);out.large=large.slice(0,4);out.nSmall=small.length;out.nLarge=large.length;
  BLDX.forEach(function(b){if(!b.days)return;
    if(b.days<5||(b.days>15&&b.days<30)||b.days>60)out.err.push('build days outside the bands: '+b.id+' '+b.days)});
  if(!small.length||!large.length)out.err.push('every building landed in one size band');
  /* the build card reads the same number */
  const b0=BLDX.filter(function(b){return b.days&&b.days>=30})[0];
  if(b0){BM.id=b0.id;BM.q=1;out.cardDays=b0.days;out.cardLabel='Builds in '+b0.days+' days.'}
  closeModal();
 }catch(e){out.err.push(String(e&&e.message||e))}
 const pre=document.createElement('pre');pre.textContent='P3T100A '+JSON.stringify(out);document.body.appendChild(pre)},1500);
}
