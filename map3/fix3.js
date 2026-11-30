(function(){try{
var st=document.createElement('style');st.id='fix3css';
st.textContent=''
+'.armydlg .dep{padding:3px 8px}.armydlg .dep .btn{min-height:0!important;height:28px!important;line-height:28px!important;padding-top:0!important;padding-bottom:0!important}.armydlg .sbody,.govdlg .sbody{padding-bottom:16px!important}.dlg.mdl .itext{padding-bottom:14px}.dlg.mdl{max-height:296px!important}.dlg.mdl .ibody{min-height:0;flex:1 1 auto}'
+'.dlg .stats .rl{white-space:nowrap!important;filter:brightness(.55) saturate(1.3);font-weight:700;font-size:12.5px;flex:0 0 auto}'
;document.head.appendChild(st);
/* next-step hint follows real research progress (S.rdone is a number, the old check never saw it) */
try{if(typeof updHUD==='function'&&!updHUD.f3){var _uh3=updHUD;updHUD=function(){var r=_uh3.apply(this,arguments);try{var el=document.getElementById('next23');if(el&&/first research/.test(el.textContent)){var n=typeof S.rdone==='number'?S.rdone:0;if(n>0||S.rcur||S.rcur2){el.innerHTML='<i>&gt;</i><span><b>Next:</b> All calm. Grow your economy.</span>';el.dataset.k='All calm. Grow your economy.';el.onclick=function(){openTreasury()}}}}catch(e){window.ERR3f=''+e}return r};updHUD.f3=1}}catch(e){window.ERR3f=''+e}

/* labs: one wording everywhere, "idle" or "busy", whole days */
try{if(typeof openResearch==='function'&&!openResearch.f3b){var _or3b=openResearch;openResearch=function(){var r=_or3b.apply(this,arguments);try{var el=document.querySelector('.rstat');if(el){var t=el.textContent;t=t.replace(/Lab (\d) idle/g,'Lab $1: idle').replace(/Lab (\d): (?!idle)/g,'Lab $1: busy, ').replace(/\((\d*\.?\d+) d\.\)/g,function(m,x){return '('+Math.max(1,Math.ceil(+x))+' d.)'});el.textContent=t}}catch(e){window.ERR3f=''+e}return r};openResearch.f3b=1}}catch(e){window.ERR3f=''+e}
try{if(typeof renderBranch==='function'&&!renderBranch.f3){var _rb3=renderBranch;renderBranch=function(){var r=_rb3.apply(this,arguments);try{var em=document.querySelector('.bhd em');if(em)em.textContent=em.textContent.replace(/Labs (\d)\/(\d)/,'Labs busy $1 of $2')}catch(e){window.ERR3f=''+e}return r};renderBranch.f3=1}}catch(e){window.ERR3f=''+e}

/* research: card totals count real cards (37), not 8 rows x 5 */
try{if(typeof openResearch==='function'&&!openResearch.f3){var _or3=openResearch;openResearch=function(){var r=_or3.apply(this,arguments);try{var ks=Object.keys(RTREE);document.querySelectorAll('.rcard').forEach(function(el,i){var k=ks[i];if(!k)return;var tot=0;RTREE[k].rows.forEach(function(rw){rw.forEach(function(n){if(n)tot++})});var rc=el.querySelector('.rcost');if(!rc)return;var m=/^(\d+)\/\d+ cards/.exec(rc.textContent);if(m){rc.textContent=m[1]+'/'+tot+' cards';var pi=el.querySelector('.pbar i');if(pi)pi.style.width=Math.min(100,Math.round(+m[1]/tot*100))+'%'}})}catch(e){window.ERR3f=''+e}return r};openResearch.f3=1}}catch(e){window.ERR3f=''+e}

}catch(e){window.ERR3f=''+e}})();
