/* p3_50_diplo.js (lane 5): make the Embassy tile obvious on a country card until an embassy exists */
(function(){
const st=document.createElement('style');st.textContent='@keyframes p3emb{0%,100%{box-shadow:0 0 0 2px #ffd24a,0 0 6px 2px rgba(255,210,74,.6)}50%{box-shadow:0 0 0 3px #ffd24a,0 0 16px 6px rgba(255,210,74,.95)}}.acard.p3emb{animation:p3emb 1.2s ease-in-out infinite;border-radius:8px;position:relative}.p3embtag{position:absolute;left:0;right:0;bottom:14px;text-align:center;font-size:10px;font-weight:800;color:#fff;background:#c0392b;padding:1px 2px;z-index:2}';st.textContent+='.dlg .stats{gap:6px!important;font-size:12px!important;flex-wrap:nowrap}.dlg .stats>*{white-space:nowrap;flex:none}.dlg .stats .rl{font-size:11px}';document.head.appendChild(st);
const _rs=renderSheet;
renderSheet=function(){const r=_rs.apply(this,arguments);try{
 const iso=SH&&SH.iso;if(!iso||!(window.fl))return r;const f=fl(iso);if(f.embassy)return r;
 const c=document.querySelector('.acard[onclick*="actClick(\'embassy\')"]');if(c){if(!c.classList.contains('p3emb')){c.classList.add('p3emb');const t0=document.createElement('div');t0.className='p3embtag';c.appendChild(t0)}const tg=c.querySelector('.p3embtag');if(tg){const s1=P3.isAr()?'ابدأ من هنا':'START HERE';if(tg.textContent!==s1)tg.textContent=s1}}
}catch(e){}return r};
['doRes','doBuild','doTrain','runAct'].forEach(function(k){try{const o=window[k];if(typeof o==='function')window[k]=function(){const r=o.apply(this,arguments);try{setTimeout(function(){window.NEXT23&&NEXT23.paint()},50)}catch(e){}return r}}catch(e){}});
if(/^#p3t50/.test(location.hash)){setTimeout(function(){const out={err:[]};window.addEventListener('error',function(e){out.err.push(String(e.message))});
 try{P3.testGame('EGY');S.hoff=1;P3.st().tut={i:0,done:1};closeModal();openSheet('IND',0);
  out.tile=!!document.querySelector('.acard.p3emb');if(!out.tile)out.err.push('embassy tile not highlighted');
  fl('IND').embassy=true;renderSheet();out.after=document.querySelectorAll('.acard.p3emb').length;if(out.after)out.err.push('still highlighted after embassy');
  /* research pill */
  S.rdone=0;S.rcur={b:'eco',r:0,c:0,left:5,total:5};
 }catch(e){out.err.push('x '+e.message)}
 P3.report('P3T50',out)},4000)}
})();
