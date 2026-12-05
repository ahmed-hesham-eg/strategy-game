/* p3_98_research25.js (pk88): research in the MA 3 shape.
   25 cards per branch (5 chains x 5 tiers), five levels per card, time-only cost in days, and the four branches
   research in parallel: one card at a time in each branch. A running card carries ">>" which finishes the level
   for prestige. Levels an old save earned on the 12 extra cards (rows 6 to 8, no longer in the tree) are folded into
   the 25 cards; what cannot be placed stays in the save and still counts for the branch bonus and the space program. */
(function(){
if(typeof RTREE==='undefined'||window.R25)return;
const BR=['eco','war','dip','space'];
const R25=window.R25={};
const NAME={eco:'Economy',war:'Warfare',dip:'Diplomacy',space:'Space Exploration'};
function cardName(b,r,c){try{return RTREE[b].rows[r][c]}catch(e){return ''}}
function par(){if(!S.rpar)S.rpar={};return S.rpar}
function active(b){return par()[b]||null}
R25.active=active;
function activeList(){const p=par();return BR.filter(function(b){return p[b]}).map(function(b){return p[b]})}
function sync(){try{const L=activeList();S.rcur=L.length?L[0]:null;S.rcur2=null}catch(e){}}
function cut(){let n=0;for(const k in S.fl)if(S.fl[k]&&S.fl[k].research&&!S.cap[k])n++;return Math.min(.4,.08*n)}
function baseDays(b,r,c){return Math.max(1,rcost(b,r,c))}
function totalDays(b,r,c){return Math.max(1,Math.round(baseDays(b,r,c)*(1-cut())))}
R25.baseDays=baseDays;

/* time only: the card's days are the days on its clock. No coins. */
dur42=function(b,r,c){return baseDays(b,r,c)};
cost42=function(){return 0};

/* ---------- old saves: fold the extra cards into the 25, keep the rest ---------- */
function fold(b,n){let moved=0;
  while(n>0){let best=null;
    for(let pass=0;pass<2&&!best;pass++)
      for(let c=0;c<5&&!best;c++)for(let r=0;r<5&&!best;r++){
        const lv=nlv(b,r,c);if(lv>=5||nlocked(b,r,c))continue;
        if(pass===0?(lv>=1):(lv===0))best=[r,c]}
    if(!best)break;S.rs[b][best[0]][best[1]]++;moved++;n--}
  return moved}
function migrate(){
  if(!S||!S.rs||S.rv25===1)return;
  const map={moved:{},kept:{},run:0};let any=0;
  BR.forEach(function(b){const rows=S.rs[b];if(!rows)return;
    let pool=0;for(let r=5;r<rows.length;r++)for(let c=0;c<5;c++)pool+=(rows[r][c]||0);
    if(!pool)return;any=1;
    /* take the levels off the extra rows one at a time, put what fits on the 25 */
    const m=fold(b,pool);map.moved[b]=m;map.kept[b]=pool-m;
    let take=m;for(let r=5;r<rows.length&&take>0;r++)for(let c=0;c<5&&take>0;c++)while(rows[r][c]>0&&take>0){rows[r][c]--;take--}
  });
  /* running research: the two old lab slots become one slot per branch */
  const old=[S.rcur,S.rcur2].filter(Boolean),wait=[];
  S.rpar={};
  old.forEach(function(n){
    if(!n||!S.rs[n.b])return;
    if(n.r>=5){ /* a card that is no longer in the tree: carry its progress to a card that is */
      let t=null;for(let pass=0;pass<2&&!t;pass++)for(let c=0;c<5&&!t;c++)for(let r=0;r<5&&!t;r++){const lv=nlv(n.b,r,c);if(lv<5&&!nlocked(n.b,r,c)&&(pass?lv===0:lv>=1))t=[r,c]}
      if(!t){S.rs[n.b][n.r][n.c]=(S.rs[n.b][n.r][n.c]||0)+1;map.run++;return}
      n={b:n.b,r:t[0],c:t[1],left:n.left,total:n.total};map.run++}
    if(!S.rpar[n.b])S.rpar[n.b]=n;else wait.push(n)});
  S.rwait=wait;S.rv25=1;S.rmap=map;sync();
  if(any||old.length){try{
    const nm=BR.filter(function(b){return map.moved[b]!==undefined}).map(function(b){return NAME[b]+': '+map.moved[b]+' level'+(map.moved[b]===1?'':'s')+' moved onto your cards'+(map.kept[b]?', '+map.kept[b]+' kept aside (still counted)':'')});
    if(any)P3.inbox('home','Research is now 25 cards per branch','Each branch now has five chains of five cards. The extra cards are gone, so your levels on them were folded in. '+nm.join('. ')+'.',null,'Science office')}catch(e){}}
}
R25.migrate=migrate;
['branchLv'].forEach(function(n){const f=window[n];if(typeof f==='function')window[n]=function(){try{migrate()}catch(e){}return f.apply(this,arguments)}});

/* ---------- start, finish, fast-forward ---------- */
function finish(n){const keep=S.rcur;S.rcur=n;try{finishRes()}catch(e){try{S.rs[n.b][n.r][n.c]++;S.rdone++;toast(cardName(n.b,n.r,n.c)+' level '+S.rs[n.b][n.r][n.c])}catch(x){}}S.rcur=keep}
function begin(b,r,c){const t=totalDays(b,r,c);S.rpar[b]={b:b,r:r,c:c,left:t,total:t}}
doRes=function(r,c,inst,br){migrate();const b=br||RB,nm=cardName(b,r,c);if(!nm)return;
  if(nlv(b,r,c)>=5){toast('Already fully researched');return}
  if(inst){const gm=Math.max(1,Math.ceil(rcost(b,r,c)*.5));
    if(S.gems<gm){toast('Not enough prestige: Instantly needs '+gm+', you have '+Math.floor(S.gems));return}
    S.gems-=gm;S.rs[b][r][c]++;S.rdone++;
    const a=active(b);if(a&&a.r===r&&a.c===c){delete S.rpar[b]}
    toast('Researched '+nm);sync();closeModal();updHUD();renderBranch();return}
  if(nlocked(b,r,c)){toast('Research the previous card in the row first');return}
  if(!(S.bcnt&&S.bcnt.lab>0)){toast('Build a Research Lab first');return}
  const a=active(b);
  if(a){toast(NAME[b]+' is busy with '+cardName(b,a.r,a.c)+'. Each branch researches one card at a time');return}
  begin(b,r,c);sync();toast('Research started: '+nm+' ('+Math.ceil(S.rpar[b].total)+' days)');
  closeModal();updHUD();renderBranch()};
window.doRes=doRes;
R25.ff=function(b,r,c){doRes(r,c,1,b)};

/* ---------- the day ---------- */
const _t=tickDay;
tickDay=function(){
  if(!S||!MY)return _t.apply(this,arguments);
  try{migrate()}catch(e){}
  S.rcur=null;S.rcur2=null;let res,err;
  try{res=_t.apply(this,arguments)}catch(x){err=x}
  try{
    if(!S.over&&MY){const R=rate42().r,extra=(S.bcnt&&S.bcnt.lab)?Math.min(.3,.03*S.bcnt.lab):0,p=par();
      BR.forEach(function(b){const n=p[b];if(!n)return;
        if(R>0){n.left-=R+extra}
        if(n.left<=0){delete p[b];finish(n)}else n.left=Math.round(n.left*1000)/1000});
      if(S.rwait&&S.rwait.length){S.rwait=S.rwait.filter(function(n){if(!par()[n.b]){par()[n.b]=n;return false}return true})}}
  }catch(x){console.log('r25 tick',x)}
  sync();
  if(err)throw err;return res};

/* ---------- screens ---------- */
function leftDays(n){try{return Math.max(0,realLeft50(n))}catch(e){return Math.ceil(n.left)}}
function statusLine(){return BR.map(function(b){const a=active(b);return NAME[b]+': '+(a?cardName(b,a.r,a.c)+' ('+leftDays(a)+' d.)':'idle')}).join(' | ')}
const _or=openResearch;
openResearch=function(){migrate();sync();const r=_or.apply(this,arguments);
  try{const keys=Object.keys(RTREE);
    document.querySelectorAll('.rcard').forEach(function(el,i){const k=keys[i];if(!k)return;
      [].slice.call(el.querySelectorAll('.rs36,.rd36')).forEach(function(e){e.remove()});
      const a=active(k);
      if(a){const pg=a.total?Math.round((1-a.left/a.total)*100):0;
        el.insertAdjacentHTML('beforeend','<div class="rs36" style="position:absolute;left:0;right:0;bottom:0;padding:2px 6px 3px;background:rgba(243,230,191,.95);border-radius:0 0 8px 8px;box-sizing:border-box"><div style="font-size:10px;font-weight:700;color:#0b5a2a;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+leftDays(a)+' d left &middot; '+pg+'%</div><div style="height:5px;border-radius:3px;background:rgba(0,0,0,.2);overflow:hidden"><div style="height:100%;width:'+pg+'%;background:#2a8a3a"></div></div></div>');
        el.insertAdjacentHTML('beforeend','<div class="rd36" style="position:absolute;right:5px;top:5px;background:rgba(0,0,0,.45);border-radius:8px;padding:2px 4px;line-height:0"><i title="Researching" style="display:inline-block;width:10px;height:10px;border-radius:50%;border:2px solid #fff;background:#2ecc40"></i></div>')}});
    const st=document.querySelector('.rstat');if(st)st.textContent=statusLine()}catch(e){console.log('r25 hub',e)}
  return r};
const _rb=renderBranch;
renderBranch=function(){migrate();sync();const r=_rb.apply(this,arguments);
  try{const b=RB,a=active(b);
    const em=document.querySelector('.bhd em');if(em)em.innerHTML=em.innerHTML.replace(/Labs \d+ of \d+/,a?'Researching '+cardName(b,a.r,a.c):'Nothing researching');
    [].slice.call(document.querySelectorAll('.bnode .bnext')).forEach(function(e){e.remove()});
    if(a){const el=document.querySelector('.bnode[data-n="'+a.r+'-'+a.c+'"]');
      if(el){el.classList.add('run');const ch=el.querySelector('.bchip');if(ch)ch.textContent='\u25b6';
        const cos=el.querySelector('.bcos');if(cos){const ic0=cos.querySelector('svg');cos.textContent='';if(ic0)cos.appendChild(ic0);cos.appendChild(document.createTextNode(leftDays(a)+' d'))}
        const row=el.querySelector('.brow');if(row&&!row.querySelector('.r25ff')){const f=document.createElement('span');f.className='bnext r25ff';f.textContent='\u00bb';f.title='Finish this level now for prestige';
          f.onclick=function(ev){ev.stopPropagation();R25.ffAsk(b,a.r,a.c)};row.appendChild(f)}}}
  }catch(e){console.log('r25 branch',e)}
  return r};
R25.ffAsk=function(b,r,c){const a=active(b);if(!a||a.r!==r||a.c!==c)return;const gm=Math.max(1,Math.ceil(rcost(b,r,c)*.5));
  const h='<div class="bn"><span>'+cardName(b,r,c)+'</span></div><div class="mbody"><div class="pt"><b>'+leftDays(a)+' days left.</b><br>Finish this level now for '+gm+' prestige. You have '+Math.floor(S.gems)+'.</div></div><div class="mfoot"><div class="btn gold two" onclick="R25.ff(\''+b+'\','+r+','+c+')">Finish now<span class="sub">'+PST(15)+gm+' prestige</span></div><div class="btn green two" onclick="closeModal()">Keep waiting</div></div>';
  fmodal(mdl(h,'min(460px,calc(100% - 16px))'))};
const _nc=nodeClick;
nodeClick=function(r,c){const x=_nc.apply(this,arguments);
  try{const b=RB,a=active(b);
    document.querySelectorAll('.mdl .red').forEach(function(e){if(/lab/i.test(e.textContent))e.remove()});
    const pt=document.querySelector('.mdl .mbody .pt');
    if(pt){pt.innerHTML=pt.innerHTML.replace(/<b>Cost:<\/b>[^<]*coins\.<br>/,'')}
    const g=document.querySelector('.mdl .mfoot .btn.green');
    if(g&&a){const mine=a.r===r&&a.c===c;
      if(pt)pt.insertAdjacentHTML('beforeend','<br><b style="color:#a81818">'+(mine?'Researching now: '+leftDays(a)+' days left.':NAME[b]+' is busy with '+cardName(b,a.r,a.c)+'.')+'</b>');
      g.style.opacity='.45';g.style.filter='grayscale(1)';g.setAttribute('aria-disabled','true')}
    else if(g){g.style.opacity='';g.style.filter='';g.removeAttribute('aria-disabled')}
  }catch(e){console.log('r25 node',e)}
  return x};
const _bi=window.branchInfo31;
if(typeof _bi==='function')window.branchInfo31=function(){const r=_bi.apply(this,arguments);
  try{[].slice.call(document.querySelectorAll('#f2 .dlg div')).forEach(function(d){const sp=d.children;if(sp.length===2&&/^Labs open/.test(sp[0].textContent)){const a=active(RB);sp[0].textContent='Researching now';sp[1].textContent=a?cardName(RB,a.r,a.c):'nothing'}})}catch(e){}
  return r};
})();

/* gate: #p3t98a  25 cards, parallel branches, time-only cost, fold of old levels */
if(/^#p3t98a$/.test(location.hash)){setTimeout(function(){
 const out={err:[]};
 try{
  P3.testGame('EGY');closeModal();S.hoff=1;S.speed=0;S.bcnt.lab=2;S.coins=1e9;
  const cards=BRK();function BRK(){return Object.keys(RTREE).map(function(b){return RTREE[b].rows.reduce(function(a,r){return a+r.filter(Boolean).length},0)})}
  out.cards=cards;cards.forEach(function(n){if(n!==25)out.err.push('a branch has '+n+' cards, not 25')});
  out.keys=Object.keys(RTREE).join();if(out.keys!=='eco,war,dip,space')out.err.push('branches: '+out.keys);
  out.rows=S.rs.eco.length;if(S.rs.eco.length>5)out.err.push('state has '+S.rs.eco.length+' rows');
  const c0=S.coins;
  ['eco','war','dip','space'].forEach(function(b){doRes(0,0,0,b)});
  out.active=['eco','war','dip','space'].filter(function(b){return R25.active(b)});
  if(out.active.length!==4)out.err.push('only '+out.active.length+' branches researching at once');
  if(S.coins!==c0)out.err.push('research cost coins: '+(c0-S.coins));
  doRes(1,0,0,'eco');if(R25.active('eco').r!==0)out.err.push('a second card started in one branch');
  out.d=['eco','war','dip','space'].map(function(b){return R25.active(b).total});
  if(out.d.join()!==['eco','war','dip','space'].map(function(b){return Math.round(rcost(b,0,0)*(1-Math.min(.4,.08*(function(){let n=0;for(const k in S.fl)if(S.fl[k]&&S.fl[k].research&&!S.cap[k])n++;return n})())))}).join())out.err.push('time is not the card days: '+out.d);
  const L0=R25.active('eco').left;tickDay();if(!(R25.active('eco').left<L0))out.err.push('eco did not advance');
  if(!(R25.active('space').left<R25.active('space').total))out.err.push('space did not advance');
  /* finish all */
  for(let i=0;i<80&&(R25.active('eco')||R25.active('war')||R25.active('dip')||R25.active('space'));i++){tickDay();if(S.over)S.over=0}
  out.lv=[S.rs.eco[0][0],S.rs.war[0][0],S.rs.dip[0][0],S.rs.space[0][0]];
  out.lvAfter=out.lv.join();
  /* fast forward */
  S.gems=1000;doRes(0,0,0,'eco');const g0=S.gems,l0=S.rs.eco[0][0];R25.ff('eco',0,0);
  if(!(S.gems<g0)||S.rs.eco[0][0]!==l0+1)out.err.push('>> did not finish the level for prestige');
  if(R25.active('eco'))out.err.push('card still running after >>');
  /* old save */
  S.rv25=0;S.rs.eco[5]=[2,0,3,0,0];S.rs.eco[6]=[0,1,0,0,0];S.rs.space[5]=[5,5,5,0,0];S.rs.space[6]=[5,5,5,5,5];S.rs.space[7]=[5,5,5,5,5];
  S.rs.eco[0][0]=1;S.rs.eco[0][1]=0;
  const sumB=function(b){return S.rs[b].reduce(function(a,r){return a+r.reduce(function(x,y){return x+y},0)},0)};
  const e0=sumB('eco'),s0=sumB('space');
  S.rcur={b:'war',r:6,c:2,left:30,total:60};S.rcur2={b:'war',r:1,c:0,left:10,total:25};S.rpar={};
  R25.migrate();
  out.eco=[e0,sumB('eco')];out.space=[s0,sumB('space')];
  if(sumB('eco')!==e0)out.err.push('eco levels changed by migration '+e0+' to '+sumB('eco'));
  if(sumB('space')!==s0)out.err.push('space levels changed by migration');
  out.extra=S.rs.eco.slice(5).map(function(r){return r.join('')}).join(',');
  out.spaceKept=S.rs.space.slice(5).map(function(r){return r.join('')}).join(',');
  for(const b of ['eco','war','dip','space'])for(let r=0;r<5;r++)for(let c=0;c<5;c++)if(S.rs[b][r][c]>5)out.err.push('level above 5');
  if(!R25.active('war'))out.err.push('old running card lost');
  else{if(R25.active('war').r>4)out.err.push('the old running card was not re-targeted to a base row');
    if(R25.active('war').left>30)out.err.push('the old running card lost its remaining days: '+R25.active('war').left)}
  out.war=R25.active('war'),out.wait=(S.rwait||[]).length;
  if(!(out.wait===1))out.err.push('second old card in the same branch was dropped, wait='+out.wait);
  if(typeof S.rmap!=='object')out.err.push('no migration record');
  R25.migrate();if(S.rv25!==1)out.err.push('not idempotent');
  /* dialogs */
  closeModal();openResearch();out.hub=document.querySelector('.rstat').textContent;if(/Lab 2/.test(out.hub))out.err.push('hub still talks about two labs');
  if((document.querySelector('.rcard .rcost')||{}).textContent!==(function(){let n=0;for(let r=0;r<5;r++)for(let c=0;c<5;c++)if(nlv('eco',r,c)>=1)n++;return n+'/25'})())out.err.push('hub count is not x/25: '+(document.querySelector('.rcard .rcost')||{}).textContent);
  openBranch('war');out.bhd=document.querySelector('.bhd em').textContent;
  if(document.querySelectorAll('.bnode').length!==25)out.err.push('branch shows '+document.querySelectorAll('.bnode').length+' nodes');
  if(document.querySelectorAll('.bnode .bnext').length!==1)out.err.push('>> count '+document.querySelectorAll('.bnode .bnext').length);
  nodeClick(1,0);out.dlg=(document.querySelector('.mdl .mbody .pt')||{}).innerText;if(/coins/.test(out.dlg||''))out.err.push('dialog still shows a coin cost');
 }catch(e){out.err.push(String(e&&e.stack||e))}
 P3.report('P3T98A',out);
},1700)}
