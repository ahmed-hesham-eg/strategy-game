/* p3_65_warbtn: the attack screen already exists on page 2 of the country card; add a visible red "Go to war" button on page 1 */
(function(){
 const _r=renderSheet;
 renderSheet=function(){_r();try{
  const sb=document.querySelector('.dlg .stats');if(!sb)return;
  const A=P3.isAr();
  const wl=A?['المزيد: تجسس، انقلاب','المزيد: هدايا، معونة','المزيد: حقائق','رجوع للدبلوماسية']:['More: spy, coup','More: gifts, aid','More: facts','Back to diplomacy'];
  const hh='<span class="btn p3wb" style="background:linear-gradient(#d84a3a,#8a1a1a);color:#fff" onclick="openAttack(SH.iso)">'+ic('swords',14)+' '+(A?'حرب':'War')+'</span><span class="btn p3wb p3wm" onclick="sheetPage((SH.pg+1)%4)">'+wl[SH.pg]+'</span>';
  let d=document.getElementById('p3war');if(d){if(d.innerHTML!==hh)d.innerHTML=hh;return}
  d=document.createElement('div');d.id='p3war';d.className='p3war';d.innerHTML=hh;
  sb.parentNode.insertBefore(d,sb.nextSibling)}catch(e){}};
 const st=document.createElement('style');st.textContent='.p3war{display:flex;justify-content:center;gap:6px;margin:3px 0 2px}@media(max-width:600px){.dlg .stats{flex-wrap:wrap!important;white-space:normal!important;overflow:visible!important}}.p3wm{background:linear-gradient(#3a7a8a,#1f4a5a);color:#fff;margin-left:4px}.p3wb{display:inline-flex;gap:4px;align-items:center;padding:0 10px;min-height:24px;height:24px;font-size:12px}.p3wt{font-size:11px;color:#2a4a6a;text-decoration:underline}';document.head.appendChild(st);
 if(/^#p3t65/.test(location.hash)){setTimeout(function(){const out={err:[]};
  try{S.name='T';S.pick=false;beginGame('EGY');closeModal();S.speed=0;openSheet('ISR',0);const b=document.querySelector('#p3war .p3wb');const mb=document.querySelector('#p3war .p3wm');if(mb){mb.click();out.pg1=SH.pg+':'+document.querySelectorAll('.acard').length+' '+[].map.call(document.querySelectorAll('.acard .cap'),function(e){return e.innerText}).join('|');if(!document.getElementById('p3war'))out.err.push('no button on page 2');document.querySelector('#p3war .p3wm').click();out.pg2=SH.pg+':'+document.querySelectorAll('.acard').length;sheetPage(0)}out.btn=b?b.innerText:'none';if(!b)out.err.push('no war button');
   const r=b&&b.getBoundingClientRect();out.vis=r?Math.round(r.bottom)+'/'+innerHeight:0;if(r&&r.bottom>innerHeight)out.err.push('button below screen');
   if(b)b.click();out.atk=!!document.querySelector('.dlg')&&/Attack|attack/.test(document.body.innerText)?1:0;
   openSheet('ISR',0)}catch(e){out.err.push('x '+e.message)}
  P3.report('P3T65',out)},4000)}
})();
if(/^#p3t66/.test(location.hash)){setTimeout(function(){const out={err:[]};try{const m={},d=[];Object.keys(CD).forEach(function(i){const n=LEAD26.leader(i).name,f=n.split(' ')[0];if(m[f])d.push(f+':'+m[f]+'/'+i);else m[f]=i});out.n=Object.keys(m).length;out.dups=d.length;if(d.length)out.err.push('dup first names '+d.slice(0,5));out.sample=['USA','EGY','DEU','ISR'].map(function(i){return LEAD26.leader(i).name}).join(', ');S.name='T';S.pick=false;beginGame('EGY');closeModal();openSheet('ISR',0)}catch(e){out.err.push('x '+e.message)}P3.report('P3T66',out)},4000)}
