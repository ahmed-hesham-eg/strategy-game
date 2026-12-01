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
/* leader names: a country must not share a FULL leader name with a neighbour, ally or rival on the same sheet. The core pool is regional, so such pairs (Kazakhstan/Tajikistan, Zimbabwe/Eswatini ...) are re-rolled for the later ISO code: inject.py lets leader() add window.P3LS[iso] to the name hash (face and traits keep the old hash), and this block picks the smallest salt that clears the clash. */
(function(){try{
 if(typeof LEAD26==='undefined'||!LEAD26.leader||typeof relTable!=='function')return;
 window.P3LS=window.P3LS||{};const core=LEAD26.leader;let done=false;
 function sheet(){const S={};Object.keys(CD).forEach(function(i){S[i]=S[i]||{};const t=relTable(i);['allies','rivals','tense','near'].forEach(function(k){(t[k]||[]).forEach(function(e){S[i][e.iso]=1;(S[e.iso]=S[e.iso]||{})[i]=1})})});return S}
 function fix(){if(done)return;done=true;try{const S=sheet();Object.keys(P3LS).forEach(function(k){delete P3LS[k]});
  Object.keys(CD).sort().forEach(function(i){const bad=function(){const n=core(i).name;return Object.keys(S[i]||{}).some(function(j){return j<i&&core(j).name===n})};
   for(let k=1;bad()&&k<=40;k++)P3LS[i]=k*7919})}catch(e){}}
 LEAD26.leader=function(iso){fix();return core(iso)};
}catch(e){}})();
if(/^#p3t66/.test(location.hash)){setTimeout(function(){const out={err:[]};try{const bad=[];Object.keys(CD).forEach(function(i){const n=LEAD26.leader(i).name,t=relTable(i);['allies','rivals','tense','near'].forEach(function(k){(t[k]||[]).forEach(function(e){if(LEAD26.leader(e.iso).name===n)bad.push(n+' '+i+'/'+e.iso)})})});out.n=Object.keys(CD).length;out.sameSheetDupes=bad.length;if(bad.length)out.err.push('same-sheet full-name duplicates '+bad.slice(0,5));out.sample=['USA','EGY','DEU','ISR','KAZ','TJK','ZWE','SWZ'].map(function(i){return LEAD26.leader(i).name}).join(', ');S.name='T';S.pick=false;beginGame('EGY');closeModal();openSheet('ISR',0)}catch(e){out.err.push('x '+e.message)}P3.report('P3T66',out)},4000)}
