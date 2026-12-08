/* p3_50_diplo.js (lane 5): the country sheet's stat-row spacing. The Embassy tile used to carry a
   pulsing gold glow and a "START HERE" badge from here. ref09 (Egypt, no embassy) draws that tile
   like the other seven - no glow, no badge, caption only - so both are gone. Nothing else used them. */
(function(){
const st=document.createElement('style');st.textContent='.dlg .stats{gap:6px!important;font-size:12px!important;flex-wrap:nowrap}.dlg .stats>*{white-space:nowrap;flex:none}.dlg .stats .rl{font-size:11px}';document.head.appendChild(st);
['doRes','doBuild','doTrain','runAct'].forEach(function(k){try{const o=window[k];if(typeof o==='function')window[k]=function(){const r=o.apply(this,arguments);try{setTimeout(function(){window.NEXT23&&NEXT23.paint()},50)}catch(e){}return r}}catch(e){}});
if(/^#p3t50/.test(location.hash)){setTimeout(function(){const out={err:[]};window.addEventListener('error',function(e){out.err.push(String(e.message))});
 try{P3.testGame('EGY');S.hoff=1;P3.st().tut={i:0,done:1};closeModal();openSheet('IND',0);
  out.tile=!!document.querySelector('.acard[onclick*="embassy"]');if(!out.tile)out.err.push('no embassy tile on the sheet');
  out.deco=document.querySelectorAll('.acard.p3emb,.p3embtag').length;if(out.deco)out.err.push('embassy tile is decorated');
  fl('IND').embassy=true;renderSheet();out.after=document.querySelectorAll('.acard.p3emb,.p3embtag').length;if(out.after)out.err.push('still decorated after embassy');
  /* research pill */
  S.rdone=0;S.rcur={b:'eco',r:0,c:0,left:5,total:5};
 }catch(e){out.err.push('x '+e.message)}
 P3.report('P3T50',out)},4000)}
})();
