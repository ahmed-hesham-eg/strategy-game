/* p3_89_loadfeed (lane 5): loading a save no longer leaves the news ticker of the discarded timeline on screen.
   S (with S.log, S.hist, S.chron, S.inbox10) is saved and restored whole, so the data was right. The ticker text lives in the page (#wtick / #newsbar)
   and was never redrawn on load. svRestore now clears both. Test #p3t89: save at day 121, play to 128, load. */
(function(){
function redraw(){try{
  const w=document.querySelector('#wtick span');if(w&&w.textContent){w.textContent='';w.classList.remove('on')}
 const n=document.querySelector('#newsbar span');if(n){n.textContent='';n.classList.remove('on')}
}catch(e){console.log('p389',e)}}
const _r=svRestore;svRestore=function(){const r=_r.apply(this,arguments);redraw();return r};
P3.redrawFeed=redraw;

if(/^#p3t89/.test(location.hash)){setTimeout(async function(){const out={err:[]};
 try{
  P3.testGame('EGY');closeModal();S.speed=0;S.hoff=1;S.d24next=1e12;
  S.day=121;wnews('Early entry at day 121');inbox10({cat:'home',title:'Early mail',from:'x',body:'<p>e</p>'});chron9('early chron');
  const snap=JSON.stringify(svSnap());const hist0=typeof hist!=='undefined'?hist.length:-1;
  S.day=128;wnews('LATER entry at day 128');inbox10({cat:'home',title:'Later mail',from:'x',body:'<p>l</p>'});chron9('later chron');try{hist.push(['later',1])}catch(e){}
  const before=(document.querySelector('#wtick span')||{}).textContent;out.before=before;
  svRestore(JSON.parse(snap));
  const wt=(document.querySelector('#wtick span')||{}).textContent||'',nb=(document.querySelector('#newsbar span')||{}).textContent||'';
  out.day=S.day;out.wtick=wt;out.newsbar=nb;
  if(S.day!==121)out.err.push('day not restored');
  if(/LATER|128/.test(wt+nb))out.err.push('ticker still shows the discarded timeline: '+(wt+nb));
  const late=function(a){return (a||[]).filter(function(x){return x&&x.d>S.day}).length};
  out.rolling={log:late(S.log),hist:late(S.hist),chron:late(S.chron),inbox:late(S.inbox10)};
  Object.keys(out.rolling).forEach(function(k){if(out.rolling[k])out.err.push('S.'+k+' has '+out.rolling[k]+' future entries after load')});
  /* a rolling log outside S (global mission history) is not part of the save: report only */
  out.globalHistGrew=(typeof hist!=='undefined'?hist.length:-1)-hist0;
 }catch(e){out.err.push('x '+e.message)}
 P3.report('P3T89',out)},3000)}
})();
