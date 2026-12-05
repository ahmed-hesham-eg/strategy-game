/* 4.2 Real development time: labs needed, speed from labs, scientists, power, funding; days/weeks/months/year; time and cost shown first */
const STR42=/nuclear|uranium|missile|stealth|satellite|rocket|orbital|mars|moon|venus|jupiter|saturn|fusion|interstellar|asteroid|planetary|terraform|colony/i;
function dur42(b,r,c){const base=rcost(b,r,c),f=[.2,.4,.6,.8,1][c]||1;let d=Math.max(2,Math.round(base*f*(1+r*.04)));if(b==='space'||STR42.test((RTREE[b].rows[r]||[])[c]||''))d=Math.max(365,d);return d}
function scale42(){return Math.max(.4,Math.min(4,Math.sqrt(S.s||1)))}
function cost42(b,r,c){return Math.round(dur42(b,r,c)*200*scale42())}
function rate42(){const lab=S.bcnt.lab||0;if(lab<1)return{r:0,lab:0,sci:0,pw:0,fund:0};
 const labF=Math.min(2.5,.75+.25*lab),sci=.7+.1*((S.min&&S.min.hea)||1),pw=(typeof elecGen==='function'&&elecUse()>elecGen()*1.001)?.5:1,fund=.8+.1*((S.min&&S.min.eco)||1);
 let cb43=(S.ncb43&&S.ncb43.sci)||0;try{if(!cb43&&typeof nc43==='function'&&typeof dom43==='function'){const v43=nc43();const dm43=dom43(v43);if(dm43&&v43[dm43[0]]>=45&&dm43[0]==='sci')cb43=.1}}catch(e){}
 return{r:Math.round((labF/1)*(sci/.8)*pw*(fund/.9)*(1+cb43)*1000)/1000,lab:labF,sci:sci/.8,pw,fund:fund/.9,cb:cb43}}
function daysTxt42(d){return d>=360?(Math.round(d/36.5)/10)+' years':d>=60?Math.round(d/30)+' months':d>=14?Math.round(d/7)+' weeks':d+' days'}
(function(){const _d=doRes;doRes=function(r,c,inst){if(!inst){if(!(S.bcnt.lab>0)){toast('Build a Research Lab first');return}
 const cs=cost42(RB,r,c);if(S.coins<cs){toast('Needs '+fmt(cs)+' coins for the research funding');return}
 const before=[S.rcur,S.rcur2];_d.apply(this,arguments);const o=(S.rcur&&S.rcur!==before[0])?S.rcur:((S.rcur2&&S.rcur2!==before[1])?S.rcur2:null);
 if(o){const d=dur42(RB,r,c);o.left=d;o.total=d;o.cost=cs;S.coins-=cs;updHUD();toast('Research started: '+realDays50(RB,r,c)+' days at current speed')}return}
 return _d.apply(this,arguments)}})();
(function(){const _n=nodeClick;nodeClick=function(r,c){_n.apply(this,arguments);try{const b=RB,nm=RTREE[b].rows[r][c];if(nlocked(b,r,c)||nlv(b,r,c)>=5)return;const d=dur42(b,r,c),R=rate42(),cs=cost42(b,r,c),real=R.r>0?effDays(b,r,c):0;
 const pt=document.querySelector('.mbody .pt');if(!pt)return;let h=pt.innerHTML;h=h.replace(/<b>Time:<\/b>[\s\S]*?(<br>|$)/,'<b>Time:</b> <span class="r43dt">'+(real?real+' days':'needs a Research Lab')+'</span>.<br><b>Cost:</b> '+fmt(cs)+' coins.<br><b>Speed:</b> <span class="r43ds">'+(R.r?'x'+(Math.round(R.r*100)/100)+' (labs x'+R.lab.toFixed(2)+', scientists x'+R.sci.toFixed(1)+', power x'+R.pw+', funding x'+R.fund.toFixed(1)+(R.cb>0?', science focus x'+(1+R.cb).toFixed(2):'')+')':'0, build a lab')+'</span>.<br><span class="r43dp">'+(R.r&&R.pw<1?'<b style="color:#a81818">Power shortage: research runs at half speed until electricity covers demand.</b><br>':'')+'</span>');pt.innerHTML=h;window.__r43d={b:b,r:r,c:c};setTimeout(function(){try{r43dlg()}catch(e){}},80);
 document.querySelectorAll('.mfoot .btn.green .sub').forEach(e=>{e.innerHTML=ic('clock',14)+(real?real+' d.':'no lab')});try{if(S.rcur&&(!open2()||S.rcur2)){const g=document.querySelector('.mfoot .btn.green');if(g){g.style.opacity='.45';g.style.filter='grayscale(1)';g.setAttribute('aria-disabled','true')}}}catch(e){}}catch(e){console.log('d42',e)}}})();
(function(){const _t=tickDay;tickDay=function(){const a=S.rcur,b=S.rcur2;S.rcur=null;S.rcur2=null;let e;try{_t.apply(this,arguments)}catch(x){e=x}
 if(S.over||!MY){S.rcur=S.rcur||a;S.rcur2=S.rcur2||b;if(e)throw e;return}
 S.rcur=a;S.rcur2=b;try{const R=rate42().r;if(a){a.left-=R;if(a.left<=0){a.left=0;finishRes()}}
 if(b&&S.rcur2===b){b.left-=R;if(b.left<=0){S.rs[b.b][b.r][b.c]++;S.rdone++;toast(RTREE[b.b].rows[b.r][b.c]+' level '+S.rs[b.b][b.r][b.c]);S.rcur2=null}}
 if(S.rcur&&S.rcur.left<=0)S.rcur=null}catch(x){console.log('t42',x)}if(e)throw e}})();
(function(){const _r=renderBranch;renderBranch=function(){const x=_r.apply(this,arguments);try{document.querySelectorAll('.ncell').forEach(el=>{const m=/(\d+)-(\d+)/.exec(el.getAttribute('data-n')||'');if(!m)return;const nb=el.querySelector('.nb');if(!nb)return;const run=el.querySelector('.node2.run');const t=[].slice.call(nb.childNodes).find(n=>n.nodeType===3);if(!t||/\//.test(t.nodeValue)&&false)return;const rd42=(typeof realDays50==='function')?realDays50(RB,+m[1],+m[2]):0;const d=(typeof rd42==='number'&&rd42>0)?rd42:dur42(RB,+m[1],+m[2]);if(!run)t.nodeValue=daysTxt42(d).replace(' years','y').replace(' months',' mo').replace(' weeks',' wk').replace(' days','d')})}catch(e){}return x}})();
if(location.hash==='#dev42')setTimeout(()=>{const out={err:[]},o={};try{S.name='T';S.pick=false;beginGame('EGY');closeModal();S.speed=0;S.coins=1e7;S.hoff=1;RB='eco';
 o.durs=[0,1,2,3,4].map(c=>dur42('eco',0,c));o.space=dur42('space',0,0);o.nuke=dur42('eco',3,2);
 doRes(0,0,0);if(S.rcur)out.err.push('started without lab');S.bcnt.lab=1;const c0=S.coins;doRes(0,0,0);if(!S.rcur)out.err.push('no start');if(S.coins>=c0)out.err.push('no cost');
 const L0=S.rcur.left;tickDay();const d1=L0-S.rcur.left;S.bcnt.lab=4;const L1=S.rcur.left;tickDay();const d2=L1-S.rcur.left;o.rate1=d1;o.rate4=d2;if(!(d2>d1))out.err.push('labs no faster');
 S.min.hea=1;const a=rate42().r;S.min.hea=5;const b=rate42().r;if(!(b>a))out.err.push('sci');S.min.hea=1;
 if(!(o.space>=365&&o.nuke>=365))out.err.push('strategic short');if(!(o.durs[0]<=10&&o.durs[2]>=60))out.err.push('tiers');
 for(let i=0;i<400&&S.rcur;i++)tickDay();if(S.rcur)out.err.push('never finishes');
 nodeClick(1,0);const t=document.body.innerText;if(!/Cost:/.test(t)||!/Speed:/.test(t))out.err.push('card');o.card=(document.querySelector('.mbody .pt')||{innerText:''}).innerText.slice(0,260)}catch(e){out.err.push(String(e))}
 const p=document.createElement('pre');p.textContent='AUDIT '+JSON.stringify({err:out.err})+'\nDEV42 '+JSON.stringify(o);document.body.appendChild(p)},1500);
