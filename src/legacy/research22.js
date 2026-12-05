/* research22.js: real research tree. 7 rows x 5 tiers per branch, prerequisite lines,
   two parallel labs (2nd opens after 8 researches), contracts shorten time, nodes give real bonuses. */
(function(){
/* the 12 extra cards per branch live in data_research.js */
/* pk88: MA 3 shape. Five chains of five cards per branch, 25 in all. The 12 extra cards in XRCARDS (data_research.js) are no longer added to the tree; levels a save earned on them are folded into the 25 by p3_98_research25.js. */
const NR=Math.max.apply(null,Object.keys(RTREE).map(k=>RTREE[k].rows.length));
function ens(s){s=s||S;if(!s||!s.rs)return;for(const b in RTREE){if(!s.rs[b])s.rs[b]=[];while(s.rs[b].length<NR)s.rs[b].push([0,0,0,0,0])}}
const _ns=newState;newState=function(){const s=_ns.apply(this,arguments);ens(s);return s};
nlv=function(b,r,c){ens();return(S.rs[b][r]||[])[c]||0};
const _rc=rcost;rcost=function(b,r,c){return r<5?_rc(b,r,c):(c===0?60:Math.round(RCOST[c]*1.4))};
function pre(b,r,c){if(c===0)return[];const p=[[r,c-1]];if(c>=2&&r>0)p.push([r-1,c-1]);return p}
nlocked=function(b,r,c){return pre(b,r,c).some(p=>nlv(b,p[0],p[1])<1)};
/* effects by node name */
const RESK=[['sawmill','wood'],['wood','wood'],['concrete','concrete'],['rare earth','rare'],['oil','oil'],['iron','iron'],['uranium','uranium'],['rubber','rubber'],['food','food'],['fertilizer','food'],['farming','food'],['desalination','water'],['gold','gold']];
const UNK=[['cannon','can'],['officer','inf'],['exoskeleton','inf'],['armor','tank'],['tungsten','tank'],['bridge','apc'],['missile','heli'],['bombing','bomb'],['drone','heli'],['torpedo','sub'],['navigation','ship'],['stealth','bomb'],['logistics','apc'],['deployment','apc'],['mobile','can'],['laser','heli']];
function eff22(b,r,c){const n=RTREE[b].rows[r][c].toLowerCase();
 if(b==='eco'){for(const k of RESK)if(n.includes(k[0]))return{t:'res',k:k[1],pct:5,txt:'+5% '+(RNAME[k[1]]||k[1])+' output per level'};if(/tax|value|trade|zone|port|rail/.test(n))return{t:'coin',pct:3,txt:'+3% tax income per level'};return{t:'prod',pct:1,txt:'+1% production on all buildings per level'}}
 if(b==='war'){for(const k of UNK)if(n.includes(k[0])){const u=UBYID[k[1]];return{t:'unit',k:k[1],pct:4,txt:'+4% power for '+u.n+' per level'}}return{t:'army',pct:1,txt:'+1% attack power per level'}}
 if(b==='dip'){if(n==='benefits for embassy')return{t:'dip0',pct:5,txt:'Embassies cost 5% less per level (up to 25%)'};if(n==='negotiator')return{t:'dip0',pct:5,txt:'Pacts, alliances and trade deals cost 5% less per level'};return{t:'dip',pct:2,txt:'+2% relation gains per level'}}
 return{t:'space',pct:1,txt:'Moves your space program forward ('+(1)+' step per level)'}}
window.eff22=eff22;window.nlocked=nlocked;
function sum(f){let s=0;for(const b in RTREE)for(let r=0;r<NR;r++)for(let c=0;c<5;c++){const l=nlv(b,r,c);if(l){const e=eff22(b,r,c);s+=f(e,l,b)||0}}return s}
const _pd=perDay;perDay=function(){const o=_pd.apply(this,arguments);try{ens();const m={};sum((e,l)=>{if(e.t==='res')m[e.k]=(m[e.k]||0)+e.pct*l/100;return 0});for(const k in m)if(o[k]>0)o[k]*=1+m[k];const pr=sum((e,l)=>e.t==='prod'?e.pct*l/100:0);if(pr){for(const k in o)if(k!=='coins'&&k!=='food'&&o[k]>0)o[k]*=1+pr}const cn=sum((e,l)=>e.t==='coin'?e.pct*l/100:0);if(cn)o.coins*=1+cn}catch(e){}return o};
function tech22(){try{ens();UNITS.forEach(u=>{if(u.pw0===undefined)u.pw0=u.pw;const x=sum((e,l)=>e.t==='unit'&&e.k===u.id?e.pct*l/100:0);u.pw=u.pw0*(1+x)})}catch(e){}}
window.tech22=tech22;window.sum=sum;const _ap=armyPower;armyPower=function(){tech22();return _ap.apply(this,arguments)};
const _rl=rel;rel=function(i,d){if(d>0){const x=sum((e,l)=>e.t==='dip'?e.pct*l/100:0);d*=1+x}return _rl(i,d)};
/* two labs */
/* the text says "8 researches": count 8 different cards, not 8 levels */
function rcards(){let n=0;for(const b in RTREE)for(let r=0;r<RTREE[b].rows.length;r++)for(let c=0;c<5;c++)if(RTREE[b].rows[r][c]&&nlv(b,r,c)>=1)n++;return n}
function syncDone(){if(S&&typeof S.rdone==='number')S.rdone=rcards();return rcards()}
window.rcards22=rcards;
function open2(){syncDone();return rcards()>=8}
window.open2=open2;window.rcards22=rcards;
function branchInfo31(){
  try{
    const F='font-family:Roboto,Arial,system-ui,sans-serif;font-size:14px;line-height:1.55';
    const t=RTREE[RB]||{n:'Branch',eff:''};
    const labs=(S.rcur?1:0)+(S.rcur2?1:0), openLabs=open2()?2:1, ct=contracts(), cutp=Math.round(cut()*100);
    const row=function(a,b){return '<div style="display:flex;justify-content:space-between;gap:12px;padding:5px 0;border-bottom:1px solid #c9b48955"><span>'+a+'</span><b>'+b+'</b></div>'};
    const h='<div style="padding:14px 18px 8px;'+F+'">'
      +'<div style="font-weight:700;font-size:15px;margin-bottom:6px">'+t.n+' branch</div>'
      +row('Branch bonus','+'+Math.round(rbonus(RB)*100)+'%'+(t.eff?' ('+t.eff+')':''))
      +row('Labs open',labs+' of '+openLabs)
      +row('Contracts',ct?ct+' active, -'+cutp+'% time':'none')
      +row('Tiers done',(function(){let d=0,n=0;for(let r=0;r<NR;r++)for(let c=0;c<5;c++){n++;if(nlv(RB,r,c)>=5)d++}return d+' of '+n})())
      +'</div>'
      +'<div class="mfoot" style="justify-content:center;padding:4px 14px 12px"><div class="btn green" onclick="closeModal()">Close</div></div>';
    fmodal(mdl(h,'min(420px,calc(100% - 14px))'));const _b=document.querySelector('#f2 .dlg');if(_b)_b.classList.add('m3bi');return 1}catch(e){console.log('branchInfo31',e);return 0}}
window.branchInfo31=branchInfo31;

function contracts(){let n=0;for(const k in S.fl)if(S.fl[k]&&S.fl[k].research&&!S.cap[k])n++;return n}
function cut(){return Math.min(.4,.08*contracts())}
const _td=tickDay;tickDay=function(){_td.apply(this,arguments);try{if(S.rcur2){S.rcur2.left--;if(S.rcur2.left<=0){const r=S.rcur2;S.rs[r.b][r.r][r.c]++;S.rdone++;toast(RTREE[r.b].rows[r.r][r.c]+' level '+S.rs[r.b][r.r][r.c]);S.rcur2=null}}}catch(e){}};
doRes=function(r,c,inst,br){const b=br||RB,cs=rcost(b,r,c),gm=Math.max(1,Math.ceil(cs*.5));
 if(nlv(b,r,c)>=5){toast('Already fully researched');return}
 if(!inst&&S.rcur&&(!open2()||S.rcur2)){toast(open2()?'Both labs are busy':'The lab is busy');return}
 if(inst){if(S.gems<gm){toast('Not enough prestige: Instantly needs '+gm+', you have '+Math.floor(S.gems));return}S.gems-=gm;S.rs[b][r][c]++;S.rdone++;toast('Researched '+RTREE[b].rows[r][c])}
 else{const dur=Math.max(1,Math.round(cs*(1-cut())));const o={b,r,c,left:dur,total:dur};if(!S.rcur)S.rcur=o;else S.rcur2=o;toast('Research started: '+RTREE[b].rows[r][c]+' ('+dur+' days)')}
 closeModal();updHUD();renderBranch()};
function busyAt(b,r,c){return[S.rcur,S.rcur2].some(x=>x&&x.b===b&&x.r===r&&x.c===c)}
nodeClick=function(r,c){const b=RB,t=RTREE[b],nm=t.rows[r][c],lv=nlv(b,r,c),e=eff22(b,r,c);
 if(nlocked(b,r,c)){const need=pre(b,r,c).filter(p=>nlv(b,p[0],p[1])<1).map(p=>t.rows[p[0]][p[1]]);toast('First research: '+need.join(', '));return}
 const cs=rcost(b,r,c),gm=Math.max(1,Math.ceil(cs*.5)),dur=effDays(b,r,c);
 const pr=pre(b,r,c).map(p=>t.rows[p[0]][p[1]]+' ('+nlv(b,p[0],p[1])+'/5)').join(', ')||'nothing, a starting card';
 const nx=[];if(c<4)nx.push(t.rows[r][c+1]);if(c>=1&&r<NR-1)nx.push(t.rows[r+1][c+1]||'');const nxt=nx.filter(Boolean).join(', ')||'nothing, last tier';
 const busy=S.rcur&&(!open2()||S.rcur2);
 const h='<div class="bn"><span>'+nm+'</span></div><div class="mbody"><div class="mic">'+ic(nodeIcon(b,nm),56)+'</div><div class="pt"><b>Tier '+ROM[c]+'. Level '+lv+'/5.</b><br><b>Effect:</b> '+e.txt+'. Now: +'+e.pct*lv+'%.<br><b>Needs:</b> '+pr+'.<br><b>Opens:</b> '+nxt+'.<br>'+(lv>=5?'<b>Completed.</b>':'<b>Time:</b> '+dur+' days')+(lv>=5?'':cut()?' ('+Math.round(cut()*100)+'% shorter from '+contracts()+' research contracts)':'. Research contracts with other countries make it shorter')+'.<br>'+(busy?'<span class="red">Labs are busy.</span>':'')+'</div></div>'
  +(lv>=5?'<div class="mfoot grn">Fully researched</div>':'<div class="mfoot"><div class="btn gold two" onclick="doRes('+r+','+c+',1,\''+b+'\')">Instantly<span class="sub">'+PST(15)+gm+' prestige</span></div><div class="btn green two" onclick="doRes('+r+','+c+',0,\''+b+'\')">Research<span class="sub">'+ic('clock',14)+dur+' d.</span></div></div>');
 fmodal(mdl(h,'min(460px,calc(100% - 16px))'))};
function lines(){const g=document.querySelector('.ngrid');if(!g)return;let sv=g.querySelector('svg.pl22');if(sv)sv.remove();const gr=g.getBoundingClientRect(),w=g.scrollWidth,h=g.scrollHeight;let d='';
 const P=(r,c)=>{const e=g.querySelector('[data-n="'+r+'-'+c+'"]');if(!e)return null;const q=e.getBoundingClientRect();return{l:q.left-gr.left+g.scrollLeft,r:q.right-gr.left+g.scrollLeft,y:q.top-gr.top+g.scrollTop+q.height/2}};
 for(let r=0;r<NR;r++)for(let c=1;c<5;c++){const to=P(r,c);if(!to)continue;pre(RB,r,c).forEach(p=>{const fr=P(p[0],p[1]);if(!fr)return;const ok=nlv(RB,p[0],p[1])>=1;const mx=(fr.r+to.l)/2;d+='<path d="M'+fr.r+' '+fr.y+'C'+mx+' '+fr.y+' '+mx+' '+to.y+' '+to.l+' '+to.y+'" fill="none" stroke="'+(ok?'#3f9a3a':'#8a7a5a')+'" stroke-width="'+(ok?2.5:2)+'" '+(ok?'':'stroke-dasharray="4 3" ')+'stroke-linecap="round"/>'})}
 g.insertAdjacentHTML('afterbegin','<svg class="pl22" width="'+w+'" height="'+h+'" style="position:absolute;left:0;top:0;pointer-events:none;z-index:0">'+d+'</svg>')}
renderBranch=function(){ens();const t=RTREE[RB];
 let h='<div class="bhd"><div class="back" onclick="openResearch()">'+ic('back',18)+'</div><span>'+t.n+'</span><em>Branch bonus +'+Math.round(rbonus(RB)*100)+'% &middot; Labs '+((S.rcur?1:0)+(S.rcur2?1:0))+' of '+(open2()?2:1)+(contracts()?' &middot; Contracts '+contracts()+' (-'+Math.round(cut()*100)+'% time)':'')+'</em></div><div class="btree"><div class="bcols">';
 for(let c=0;c<5;c++){h+='<div class="bcol">';
  for(let r=0;r<NR;r++){const nm=t.rows[r][c];if(!nm)continue;const lv=nlv(RB,r,c),lk=nlocked(RB,r,c),run=busyAt(RB,r,c);const cs=effDays(RB,r,c);const rc=run?(S.rcur&&S.rcur.b===RB&&S.rcur.r===r&&S.rcur.c===c?S.rcur:S.rcur2):null;
   h+='<div class="bnode'+(lk?' lock':'')+(lv>=5?' max':'')+(run?' run':'')+'" data-n="'+r+'-'+c+'" onclick="nodeClick('+r+','+c+')">'
    +'<div class="bchip t'+c+'">'+(lv>=5?'\u2713':(run?'\u25b6':ROM[c]))+'</div>'
    +'<div class="bart22">'+ic(nodeIcon(RB,nm),32)+'</div>'
    +'<div class="bmain"><div class="bnm">'+nm+'</div><div class="brow">'+(lv>=5?'':'<span class="bcos">'+ic('clock',12)+(run?realLeft50(rc)+' d':cs)+((function(){try{return rate42().pw<1&&rate42().r>0}catch(e){return false}})()?'<i class="pwm" title="Power shortage: half speed" style="font-style:normal;color:#a81818;margin-left:2px">\u26a1</i>':'')+'</span>')+'<div class="bpb"><i style="width:'+(lv*20)+'%"></i></div><span class="blv">'+lv+'/5</span>'+(c===0&&!lk&&lv<5?'<span class="bnext">&raquo;</span>':'')+'</div></div>'
    +'</div>'}
  h+='</div>'}
 h+='</div></div>';
 h+='<div class="b31side"><div class="b31back" onclick="openResearch()">'+ic('back',22)+'</div><div class="b31info" onclick="branchInfo31()">i</div></div>';fshow('branch','<div class="branch2">'+h+'</div>',{full:1,re:renderBranch});setNav(null)};
openResearch=function(){ens();let h='<div class="bn"><span>Research</span></div><div class="sbody">@@ST@@<div class="rgrid">';
 Object.keys(RTREE).forEach(k=>{const t=RTREE[k];let done=0,nxt='',cost='';for(let r=0;r<NR;r++)for(let c=0;c<5;c++){if(nlv(k,r,c)>=1)done++;if(!nxt&&nlv(k,r,c)<5&&!nlocked(k,r,c)){nxt=t.rows[r][c];cost=realDays50(k,r,c)}}
  h+='<div class="rcard'+(k==='space'&&branchLv(k)===0?' gray':'')+'" onclick="openBranch(\''+k+'\')"><div class="rimg">'+researchPhoto(t.art,k)+'</div><div class="rstrip">'+nxt+'<b>'+(cost>=120?daysTxt42(cost).replace(' years','y').replace(' months',' mo').replace(' weeks',' wk'):cost+' d.')+'</b></div><div class="rname">'+t.n+'</div><div class="rcost">'+done+'/'+NR*5+'</div><div class="pbar"><i style="width:'+Math.round(done/(NR*5)*100)+'%"></i></div></div>'});
 const run=x=>RTREE[x.b].rows[x.r][x.c]+' ('+realLeft50(x)+' d.)';
 const stt='<div class="rstat" style="font-size:11px;line-height:1.25;white-space:normal;padding:2px 6px 6px">'+(S.rcur?'Lab 1: '+run(S.rcur):'Lab 1 idle')+(open2()?(S.rcur2?' | Lab 2: '+run(S.rcur2):' | Lab 2 idle'):' | Lab 2 opens after 8 different cards ('+Math.min(8,rcards())+'/8)')+(contracts()?' | Contracts: '+contracts()+' (-'+Math.round(cut()*100)+'% time)':'')+'</div>';h=h.replace('@@ST@@',stt)+'</div></div>';
 fshow('research',dlg(h,{cls:'res',w:'min(640px,calc(100% - 16px))'}),{re:openResearch});setNavMain(4)};
const st=document.createElement('style');st.textContent='.branch .n22{position:relative;overflow:auto;display:grid;grid-template-rows:repeat(8,62px);grid-auto-rows:62px;align-content:start}.n22 .ncell{z-index:1}.n22 .ncell:after,.n22 .ncell:before{display:none!important}.n22 .node2{min-height:54px}.branch .n22{column-gap:22px;padding:6px 12px 10px}.bhd em{font-size:11px}';document.head.appendChild(st);
})();
if(location.hash==='#res22')setTimeout(()=>{try{S.name='T';S.pick=false;beginGame('EGY');closeModal();S.hoff=1;S.bcnt.lab=2;S.coins=5e7;S.gems=999;const o={};RB='eco';
 o.lockedBefore=nlocked('eco',0,2);o.p0=perDay().wood;o.p0b=perDay().wood;S.rs.eco[4][4]=1;o.pz=perDay().wood;S.rs.eco[4][4]=0;S.rs.eco[0][0]=1;o.pa=perDay().wood;o.pr=[sum((e,l)=>e.t==='res'?e.pct*l:0),prodF(),S.rs.eco.map(r=>r.join('')).join(','),S.appr,powerF(),laborF()];S.rs.eco[0][0]=0;o.p00=perDay().wood;S.rs.eco[0][0]=1;S.rs.eco[0][1]=1;o.p1=perDay().wood;
 doRes(0,0,0);o.lab1=!!S.rcur;doRes(1,0,0);o.lab2blocked=!S.rcur2;for(let c=0;c<5;c++){S.rs.dip[0][c]=1;S.rs.war[0][c]=1}doRes(1,0,0);o.lab2=!!S.rcur2;
 S.rcur.left=1;S.rcur2.left=1;tickDay();o.done=[S.rcur,S.rcur2,S.rdone,S.rs.eco[0][0],S.rs.eco[1][0]];
 const a0=UNITS.find(u=>u.id==='can').pw;RB='war';S.rs.war[1][0]=5;tech22();o.can=[a0,UNITS.find(u=>u.id==='can').pw];
 S.fl.SAU=S.fl.SAU||{};S.fl.SAU.research=1;S.fl.SAU.embassy=1;RB='eco';doRes(2,0,0);o.dur=S.rcur&&S.rcur.total;o.base=rcost('eco',2,0);
 const pre=document.createElement('pre');pre.textContent='RES22 '+JSON.stringify(o);document.body.appendChild(pre)}catch(e){document.body.innerHTML='<pre>RES22ERR '+e+e.stack+'</pre>'}},1500);
