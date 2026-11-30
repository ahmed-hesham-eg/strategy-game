/* p3_65_warbtn: the attack screen already exists on page 2 of the country card; add a visible red "Go to war" button on page 1 */
(function(){
 const _r=renderSheet;
 renderSheet=function(){_r();try{
  if(SH.pg!==0)return;const sb=document.querySelector('.dlg .stats');if(!sb||document.getElementById('p3war'))return;
  const d=document.createElement('div');d.id='p3war';d.className='p3war';
  d.innerHTML='<span class="btn p3wb" style="background:linear-gradient(#d84a3a,#8a1a1a);color:#fff" onclick="openAttack(SH.iso)">'+ic('swords',14)+' War</span>';
  sb.appendChild(d)}catch(e){}};
 const st=document.createElement('style');st.textContent='.p3war{display:inline-flex;margin-left:6px}.p3wb{display:inline-flex;gap:4px;align-items:center;padding:0 10px;min-height:24px;height:24px;font-size:12px}.p3wt{font-size:11px;color:#2a4a6a;text-decoration:underline}';document.head.appendChild(st);
 if(/^#p3t65/.test(location.hash)){setTimeout(function(){const out={err:[]};
  try{S.name='T';S.pick=false;beginGame('EGY');closeModal();S.speed=0;openSheet('ISR',0);const b=document.querySelector('#p3war .p3wb');out.btn=b?b.innerText:'none';if(!b)out.err.push('no war button');
   const r=b&&b.getBoundingClientRect();out.vis=r?Math.round(r.bottom)+'/'+innerHeight:0;if(r&&r.bottom>innerHeight)out.err.push('button below screen');
   if(b)b.click();out.atk=!!document.querySelector('.dlg')&&/Attack|attack/.test(document.body.innerText)?1:0;
   openSheet('ISR',0)}catch(e){out.err.push('x '+e.message)}
  P3.report('P3T65',out)},4000)}
})();
