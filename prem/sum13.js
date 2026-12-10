/*bld*/window.__B=(window.__B||[]);window.__B.push('sum13.js@20261211600000');/*bld*/
/* sum13: any total on the State affairs Budget tab equals the sum of the numbers printed under it.
   Tax lines: the four rows print whole numbers, so rounding each one on its own made them add up to one more than
   the printed "Tax collected per day" on some countries (Yemen: 27+27+42+11 = 107 against +106). The four printed
   figures are now apportioned to the printed total by largest remainder, so they always sum to it exactly. No rate,
   no engine value and no total is touched. pkl139 also points that apportionment at the figure the player reads -
   #ti12_, the coin number on the row - as well as the hidden preview span #tp12_ that the old fix corrected alone.
   Monthly report: rows are whole days x 30 and "Other income" is the balancing row, so Net = taxes + other - ministries - interest. */
(function(){
function taxTotal(){return Math.round(S.taxes*(S.taxr||20)/20*(S.appr>70?1.05:1))}
/* largest remainder across the four rows: floor each share, then hand the coins still missing from the printed total
   to the largest fractions first. Ties go to the earlier row, so the same state always prints the same four figures. */
function split13(g,t,T){const raw=TAXES10.map(x=>g*x.w*(t[x.k]||0)/20),sum=raw.reduce((a,b)=>a+b,0);
 if(!(T>0)||!(sum>0))return raw.map(()=>0);
 const sc=raw.map(v=>v*T/sum),fl=sc.map(Math.floor);let rem=T-fl.reduce((a,b)=>a+b,0);
 sc.map((v,i)=>[v-Math.floor(v),i]).sort((a,b)=>b[0]-a[0]||a[1]-b[1]).forEach(p=>{if(rem>0){fl[p[1]]++;rem--}});
 return fl}
window.taxSplit13=split13;
window.taxLines13=function(){try{const t=sync12(),g=S.taxes*(S.appr>70?1.05:1),fl=split13(g,t,taxTotal());
 TAXES10.forEach(function(x,i){const v=exact(fl[i]);
  const ti=document.getElementById('ti12_'+x.k);if(ti){const s=ti.querySelector('span');if(s&&s.textContent!==v)s.textContent=v}
  const tp=document.getElementById('tp12_'+x.k);if(tp){const bs=tp.querySelectorAll('b');if(bs[1]&&bs[1].textContent!==v)bs[1].textContent=v}});
 return fl}catch(e){window.ERRSUM13=''+e}};
/* the Budget tab prints exact whole numbers (6,780 not 6.8k) so printed parts add up to printed totals */
const fmt0=function(n){const a=Math.abs(n);if(a>=1e12){const t=a/1e12;return (n<0?'-':'')+(t>=1e3?Math.round(t).toLocaleString('en-US'):t.toFixed(1).replace(/\.0$/,''))+'T'}if(a>=1e9&&a<1e12){return fmt0o(n)}return fmt0o(n)};const fmt0o=fmt;
/* Borrow and Repay are action rows, not part of any sum: keep their figure short (1.2B) so the label and button never clip */
function borrowRows13(){[].slice.call(document.querySelectorAll('.sbody .row')).forEach(function(r){const l=r.firstChild;if(!l)return;const m=/^(Borrow|Repay) ([\d,.]+)( coins)?$/.exec(l.textContent);if(!m)return;const v=parseFloat(m[2].replace(/,/g,''));l.textContent=m[1]+' '+fmt0(v)+(m[3]||'');r.style.minHeight='40px';r.style.flexWrap='nowrap';l.style.whiteSpace='nowrap';l.style.overflow='hidden';l.style.textOverflow='ellipsis';l.style.minWidth='0'})}
function exact(n){const a=Math.abs(n),s=n<0?'-':'';return a>=1e3?s+Math.round(a).toLocaleString('en-US'):s+(Math.round(a*100)/100).toString()}
function withExact(f,self,args){const f0=fmt;fmt=exact;try{return f.apply(self,args)}finally{fmt=f0}}
/* every paint of the four rows re-apportions them, so a slider drag cannot leave the rows one coin off the total */
if(typeof taxPaint12==='function'){const _p=taxPaint12;taxPaint12=function(){const r=_p.apply(this,arguments);try{taxLines13()}catch(e){}return r}}
if(typeof taxPrev12==='function'){const _t=taxPrev12;taxPrev12=function(){const r=withExact(_t,this,arguments);withExact(taxLines13,this,[]);return r}}
if(typeof openNation==='function'){const _o=openNation;openNation=function(tab){const t=tab||S.ntab||'bud';if(t!=='bud')return _o.apply(this,arguments);const r=withExact(_o,this,arguments);try{withExact(taxLines13,this,[]);borrowRows13()}catch(e){}return r}}
{window.report12=function(){const f=S.fin12||[],l=f[f.length-1],p=f[f.length-2];if(!l)return chart12();
 const gr=p&&p.tax+p.oth>0?((l.tax+l.oth)/(p.tax+p.oth)-1)*100:0;
 const tx=Math.round(l.tax/30),mn=Math.round(l.min/30),it=Math.round(l.int/30),nt=Math.round(l.net/30),ot=nt+mn+it-tx;
 const rw=(a,b,c)=>'<div style="display:flex;justify-content:space-between;font-size:12px;padding:2px 0;border-bottom:1px solid rgba(120,90,30,.25)"><span>'+a+'</span><b style="color:'+(c||'#2a2418')+'">'+b+'</b></div>';
 const rows=[];let shown=0;
 const cf=v=>Math.round(v).toLocaleString('en-US');
 const put=(a,v,c)=>{const n=Math.round(v);rows.push(rw(a,(n>0?'+':'')+cf(n),c));shown+=n};
 put('Last month: taxes',tx*30,'#17701f');
 const otM=Math.round(ot*30);
 if(typeof l.bld==='number'&&isFinite(l.bld)){const b=Math.round(l.bld),r=otM-b;
  put('Buildings and mines',b,b<0?'#a81818':'#17701f');
  put('Laws, cabinet and sanctions',r,r<0?'#a81818':'#17701f')}
 else put('Other items',otM,otM<0?'#a81818':'#17701f');
 put('Ministries',-mn*30,'#a81818');
 put('Debt interest',-it*30,'#a81818');
 return chart12()+'<div style="margin-top:6px">'+rows.join('')+rw('Net',(shown>=0?'+':'')+cf(shown),shown>=0?'#17701f':'#a81818')+rw('Income growth, month on month',(gr>=0?'+':'')+gr.toFixed(1)+'%',gr>=0?'#17701f':'#a81818')+'</div>'}}
})();
