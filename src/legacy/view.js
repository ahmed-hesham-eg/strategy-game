/* ================= FLUID VIEW LAYER (real pixels, flex/grid, no scaling) ================= */
let MW=844,MH=316;const appEl=$('#app'),mapw=$('#mapw'),FL=$('#fl'),F1=$('#f1'),F2=$('#f2');
function measure(){const r=mapw.getBoundingClientRect();if(r.width<10)return;const ch=Math.abs(r.width-MW)>1||Math.abs(r.height-MH)>1;MW=r.width;MH=r.height;if(ch){const m=$('#map');m.setAttribute('viewBox','0 0 '+MW+' '+MH);clampV();drawMap()}}
new ResizeObserver(measure).observe(mapw);
/* dialogs */
function dlg(inner,o){o=o||{};return '<div class="ov" onclick="if(event.target===this)closeMain()"><div class="dlg'+(o.cls?' '+o.cls:'')+'" style="width:'+(o.w||'min(640px,calc(100% - 16px))')+'">'+inner+(o.nox?'':'<div class="xb" onclick="closeMain()">'+ic('x',16)+'</div>')+'</div></div>'}
function fshow(name,html,o){o=o||{};CUR={name,o};closeLegacy();const t=o.full?FL:F1;FL.innerHTML='';F1.innerHTML='';t.innerHTML=html;t.style.display='block';(o.full?F1:FL).style.display='none';appEl.classList.toggle('fullmode',!!o.full);setNav(o.group||null,o.tab||0);S.mode=o.mode||'res';updHUD()}
function closeLegacy(){}
function closeMain(){appEl.classList.remove('fullmode');CUR=null;closeLegacy();FL.innerHTML='';F1.innerHTML='';FL.style.display='none';F1.style.display='none';F2.innerHTML='';F2.style.display='none';setNav(null);S.mode='res';updHUD()}
function fmodal(html){F2.innerHTML='<div class="ov dim" onclick="if(event.target===this)closeModal()">'+html+'</div>';F2.style.display='block'}
function closeModal(){F2.innerHTML='';F2.style.display='none'}
/* nav */
function setNav(g,tab){let h='';
  const hx=(n,fn,on)=>'<div class="hex'+(on?' on':'')+'" onclick="'+fn+'">'+ic(n,on?24:22)+'</div>';
  if(!g)MAINNAV.forEach(n=>h+=hx(n[0],n[1]));
  else GROUPS[g].forEach((n,i)=>h+=hx(n[0],g==='dip'?'sheetPage('+n[1]+')':n[1],i===tab));
  $('#nav').innerHTML=h}
/* HUD */
function updHUD(){
  const cnt=(i,v,x,fn)=>'<div class="cnt" '+(fn?'onclick="'+fn+'"':'')+'>'+i+v+(x||'')+'</div>',sep='<i class="sep"></i>';
  const h=[cnt(ic('gem',20),fc(S.gems)),cnt(tri('iron')+ic('iron',20),fmt(S.res.iron),'','openRes(0)'),cnt(tri('wood')+ic('wood',20),fmt(S.res.wood),'','openRes(0)'),cnt(ic('head',20),fmt(S.pop),'<small>'+sgn(S.popDelta)+'</small>','popRules()'),cnt(ic('coin',20),fmt(S.coins),'<small>'+sgn(perDay().coins)+'</small>')].join(sep);
  $('#topin').innerHTML=h;
  $('#date').textContent=dstr();
  $('#ringlab i').style.width=(S.rcur?Math.round(100*(1-S.rcur.left/S.rcur.total)):0)+'%';
  $('#ringrock i').style.width=Math.round(spaceProg()*100)+'%';
  $('#bplay').classList.toggle('on',S.speed===1);$('#bff').classList.toggle('on',S.speed>1);$('#bpause').classList.toggle('on',S.speed===0);
}
function initUI(){
  const q=(cls,icn,fn,extra)=>'<div class="qb '+cls+'" onclick="'+fn+'">'+ic(icn,20)+(extra||'')+'</div>';
  $('#bl').innerHTML=q('','menu','openMenu()')+q('','chest','openTreasury()')+q('','chat','openChat()')+q('','tasks','openQuests()')+q('','flask','openResearch()','<div class="ring" id="ringlab"><i></i></div>')+q('teal','tankic','openArmy()');
  $('#hudl').innerHTML='<div class="fb" onclick="openMail()">'+ic('env',30)+'</div><div class="fb sqr" onclick="openRocket()">'+ic('rocket',26)+'<div class="ring" id="ringrock"><i></i></div></div>';
  $('#hudr').innerHTML='<div class="fb" onclick="claimGift()">'+ic('gift',30)+'</div><div class="fb" onclick="openNews()">'+ic('news',30)+'</div>';
  $('#br').innerHTML='<div id="date"></div><div class="qb" id="bplay" onclick="setSpeed(1)">'+ic('play',16)+'</div><div class="qb on" id="bpause" onclick="setSpeed(0)">'+ic('pause',16)+'</div><div class="qb" id="bff" onclick="setSpeed(5)">'+ic('ff',16)+'</div>';
  $('#avatarw').innerHTML=avatarSVG();$('#flagw').innerHTML=flag(MY,40,40,'width:100%;height:100%');
  const s=$('#flagw svg');if(s)s.setAttribute('preserveAspectRatio','xMidYMid slice');
}
/* ================= COUNTRY SHEET ================= */
const AIC={embassy:'embassy',pact:'book',alliance:'shake',trade:'tradeship',research:'flask',troops:'helmet',call:'helmet',sanction:'nosanc',attack:'swords',spy:'eye',sabotage:'bomb',nuke:'atom',coup:'skull',annex:'pin',askatk:'swords',insult:'tongue',giftarmy:'helmet',gift:'gift',improve:'smile',sov:'sstar',aid:'coin',donate:'pin',ideo:'book',mission:'cross'};
function renderSheet(){
  const c=CD[SH.iso],r=Math.round(S.rel[SH.iso]),f=relFace(r),fg=fl(SH.iso);let b='';
  b+='<div class="bn">'+flag(SH.iso,22,15)+'<span>'+c.name+' · '+c.cap+'</span></div>';
  b+='<div class="stats">'+chip('coin',fmt(c.coins))+chip('arm',knows(c.iso)?fmt(c.iso===MY?armyPower():c.army):'Unknown')+chip('head',fmt(c.pop))+'<span class="rl">'+ic(f[0],18)+f[1]+' ('+r+')</span></div>';
  b+='<div style="padding:6px 10px 0"><div class="btn gold" style="text-align:center" onclick="tradeWith50(SH.iso)">Trade with '+c.name+'</div></div>';
  b+='<div class="sbody">';
  if(SH.pg<=2){b+='<div class="agrid">';ACTS.filter(a=>a.pg===SH.pg).forEach(a=>{const dead=a.flag&&fg[a.flag];
    b+='<div class="acard'+(dead?' dead':'')+'" onclick="actClick(\''+a.k+'\')"><div class="th">'+actThumb(a.art,a.k)+'<i class="abadge">'+ic(AIC[a.k]||'info',15)+'</i></div><div class="cap">'+a.n+'</div></div>'});b+='</div>'}
  else if(SH.pg===3){
    let rows=[['Resource Deposits:','<span style="display:flex;gap:6px">'+c.dep.map(d=>ic(d==='gold'?'coin':d,20)).join('')+'</span>'],['Number of votes in the UN:',ic('thumb',18)+' '+c.votes],['Religion:',ic(c.rel==='Islam'?'islam':'cross',18)+' '+c.rel],['Ideology:',ic('sstar',18)+' '+c.ide]];
    rows.forEach(x=>{b+='<div class="row"><span>'+x[0]+'</span><span class="rv">'+x[1]+'</span></div>'});
    const me=armyPower(),pc=Math.round(100*me/(me+c.army));
    b+='<div class="row"><span>Balance of Forces:</span><span class="rv">'+flag(MY,24,16)+'<span class="bar" style="background:linear-gradient(90deg,#3fb04a '+pc+'%,#d04a4a '+pc+'%)"><i></i></span>'+flag(SH.iso,24,16)+'</span></div>';
    b+='<div class="row"><span>Attractions:</span><span class="btn teal sm">'+ic('coin',16)+' +'+c.attr+'</span></div>'}
  else{const ds=c.ide!==CD[MY].ide,dr=c.rel!==CD[MY].rel;let rows=[];
    if(ds&&dr)rows.push(['Different ideological and religious views',-.0068]);else if(ds)rows.push(['Different ideological views',-.0034]);else if(dr)rows.push(['Different religious views',-.0034]);else rows.push(['Shared ideology and religion',.0068]);
    if(fg.embassy)rows.push(['Embassy',.02]);if(fg.pact)rows.push(['Non-Aggression Pact',.01]);if(fg.alliance)rows.push(['Defensive Alliance',.03]);if(fg.trade)rows.push(['Trade Agreement',.015]);if(fg.sanction)rows.push(['Sanctions',-.05]);
    b+='<div class="sub">Permanent changes in relations</div>';
    rows.forEach(x=>{b+='<div class="row"><span>'+x[0]+'</span><span class="'+(x[1]<0?'red':'grn')+'">'+(x[1]>0?'+':'')+x[1]+'</span></div>'})}
  b+='</div>';
  fshow('sheet',dlg(b,{cls:'sheet',w:'min(620px,calc(100% - 16px))'}),{group:'dip',tab:SH.pg,mode:'coin',re:renderSheet})}
/* ================= ATTACK ================= */
function renderAttack(){const c=CD[AT.iso];
  const L=['inf','apc','heli','sub','carr'],R=['can','tank','bomb','ship'];
  const row=id=>{const u=UBYID[id];return '<div class="urow"><div class="ua">'+unitArt(u.art,88,52)+'</div><div class="un">'+u.n+':</div><input class="numin" id="an_'+id+'" type="number" min="0" max="'+S.units[id]+'" value="0" oninput="atSet(\''+id+'\',this.value,1)"><div class="upbtn" onclick="atSet(\''+id+'\','+S.units[id]+')">'+ic('up',16)+'</div><input type="range" id="as_'+id+'" min="0" max="'+S.units[id]+'" step="1" value="0" oninput="atSet(\''+id+'\',this.value)"></div>'};
  let h='<div class="atk"><div class="ahd"><div class="side">'+flag(MY,26,17)+'<span>United States</span></div><b class="vs">VS</b><div class="side">'+flag(AT.iso,26,17)+'<span>'+c.name+'</span></div><div class="odds"><div class="obar"><i id="atbar"></i><u></u></div><div id="atodds"></div></div></div>'
   +'<div class="ucols"><div class="ucol">'+L.map(row).join('')+'</div><div class="ucol">'+R.map(row).join('')+'</div></div>'
   +'<div class="afoot"><div class="cost">Cost: <span id="atc1"></span><span id="atc2"></span></div><div class="btn teal" onclick="openMil()">Cancel</div><div class="btn gold two" id="atgo" onclick="atGo()">Attack<span class="sub">'+ic('clock',14)+atkDays(AT.iso)+' d.</span></div></div></div>';
  fshow('attack',h,{full:1});setNav(null);atUpd()}
function atUpd(){const c=CD[AT.iso],p=atPower()*(1+rbonus('war')+S.callBonus),d=c.army*1.25;const cs=atCost();
  $('#atc1').innerHTML=ic('coin',18)+fc(cs.coins);$('#atc2').innerHTML=ic('oil',18)+fc(cs.oil);
  $('#atbar').style.width=Math.round(p/(p+d||1)*100)+'%';$('#atodds').textContent=p?'Your power '+fmt(p)+' vs '+fmt(d):'Pick units to send';
  $('#atgo').className='btn two gold'}
/* ================= INIT ================= */
measure();buildMap();initUI();setNav(null);updHUD();window.loadLand=function(){try{if(window.__ll)return;window.__ll=1;var up=function(id,src){var i=new Image();i.onload=function(){var e=document.getElementById(id);if(e)e.setAttribute('href',src)};i.src=src};up('landlo','assets/map/landbake.jpg');setTimeout(function(){up('seaov','assets/map/seaov.png')},1500)}catch(e){}};try{if(document.readyState==='complete')setTimeout(window.loadLand,1200);else window.addEventListener('load',function(){setTimeout(window.loadLand,1200)},{once:true})}catch(e){setTimeout(function(){window.loadLand()},1200)}
/* ================= RESEARCH ================= */
function openResearch(){
  let h='<div class="bn"><span>Research</span></div><div class="sbody"><div class="rgrid">';
  Object.keys(RTREE).forEach(k=>{const t=RTREE[k];const lv=branchLv(k);let nxt='',cost='';outer:for(let c=0;c<5;c++)for(let r=0;r<5;r++){if(nlv(k,r,c)<5&&!nlocked(k,r,c)){nxt=t.rows[r][c];cost=rcost(k,r,c);break outer}}
    h+='<div class="rcard'+(k==='space'&&lv===0?' gray':'')+'" onclick="openBranch(\''+k+'\')"><div class="rimg">'+researchPhoto(t.art,k)+'</div><div class="rstrip">'+nxt+'<b>'+(cost>=120?daysTxt42(cost).replace(' years','y').replace(' months',' mo').replace(' weeks',' wk'):cost+' d.')+'</b></div><div class="rname">'+t.n+'</div><div class="rcost">'+lv+'/25'+(k==='space'?' · Venus needs 20':'')+'</div><div class="pbar"><i style="width:'+(lv*4)+'%"></i></div></div>'});
  h+='</div><div class="rstat">'+(S.rcur?'Researching: '+RTREE[S.rcur.b].rows[S.rcur.r][S.rcur.c]+' ('+S.rcur.left+' d. left)':'Lab is idle. Pick a branch.')+'</div></div>';
  fshow('research',dlg(h,{cls:'res',w:'min(640px,calc(100% - 16px))'}),{re:openResearch});setNavMain(4)}
function renderBranch(){const t=RTREE[RB];
  let h='<div class="bhd"><div class="back" onclick="openResearch()">'+ic('back',18)+'</div><span>'+t.n+'</span><em>Branch bonus +'+Math.round(rbonus(RB)*100)+'% ('+t.eff+')</em></div><div class="btree"><div class="bcols">';
  for(let c=0;c<5;c++){h+='<div class="bcol">';
    for(let r=0;r<5;r++){const lv=nlv(RB,r,c),lk=nlocked(RB,r,c),run=S.rcur&&S.rcur.b===RB&&S.rcur.r===r&&S.rcur.c===c;const nm=t.rows[r][c];const cs=rcost(RB,r,c);
      h+='<div class="bnode'+(lk?' lock':'')+(lv>=5?' max':'')+(run?' run':'')+'" onclick="nodeClick('+r+','+c+')">'
        +'<div class="bchip t'+c+'">'+(lv>=5?'\u2713':(run?'\u25b6':(ROM[c]||'I')))+'</div>'
        +'<div class="bart22">'+ic(nodeIcon(RB,nm),32)+'</div>'
        +'<div class="bmain"><div class="bnm">'+nm+'</div><div class="brow">'+(lv>=5?'':'<span class="bcos">'+ic('clock',12)+cs+'</span>')+'<div class="bpb"><i style="width:'+(lv*20)+'%"></i></div><span class="blv">'+lv+'/5</span>'+(c===0&&!lk&&lv<5?'<span class="bnext">&raquo;</span>':'')+'</div></div>'
        +'</div>'}
    h+='</div>'}
  h+='</div></div>';
  fshow('branch','<div class="branch2">'+h+'</div>',{full:1,re:renderBranch});setNav(null)}
function nodeClick(r,c){const nm=RTREE[RB].rows[r][c],lv=nlv(RB,r,c);if(nlocked(RB,r,c)){toast('Research the previous card in the row first');return}
  const cs=rcost(RB,r,c),gm=Math.max(1,Math.ceil(cs*.5));const bonus=Math.round(rbonus(RB)*100);
  const h='<div class="bn"><span>'+nm+'</span></div><div class="mbody"><div class="mic">'+ic(nodeIcon(RB,nm),56)+'</div><div class="pt">Tier '+ROM[c]+'. Level '+lv+'/5.<br>Each level adds 1% to the '+RTREE[RB].n+' branch bonus ('+RTREE[RB].eff+'). Branch bonus now: +'+bonus+'%.<br>'+(S.rcur?'<span class="red">The lab is busy with another card.</span>':'')+'</div></div>'
   +(lv>=5?'<div class="mfoot grn">Fully researched</div>':'<div class="mfoot"><div class="btn gold two" onclick="doRes('+r+','+c+',1,\''+RB+'\')">Instantly<span class="sub">'+PST(15)+gm+' prestige</span></div><div class="btn green two" onclick="doRes('+r+','+c+',0,\''+RB+'\')">Research<span class="sub">'+ic('clock',14)+cs+' d.</span></div></div>');
  fmodal(mdl(h,'min(420px,calc(100% - 16px))'))}

/* ================= MODAL KIT ================= */
function mdl(inner,w){return '<div class="dlg mdl" style="width:'+(w||'min(520px,calc(100% - 16px))')+'">'+inner+'<div class="xb" onclick="closeModal()">'+ic('x',16)+'</div></div>'}
function showModal(html){fmodal(html)}
function bar2(a,b,qid,onin,mx,plus,plusfn){return '<div class="qrow"><span>Quantity:</span><input class="numin" id="'+qid+'" type="number" min="1" value="'+b+'" oninput="'+onin+'"><div class="upbtn" onclick="'+mx+'">'+ic('up',16)+'</div><div class="upbtn" onclick="'+plusfn+'">'+plus+'</div></div>'}
function twoBtn(a,b){return '<div class="mfoot">'+a+b+'</div>'}
function costRows(cost){let h='';for(const r in cost){const have=r==='coins'?S.coins:r==='gems'?S.gems:S.res[r];const ok=have>=cost[r];h+='<div class="crow"><span class="ci">'+ic(r==='coins'?'coin':r==='gems'?'gem':r,20)+'</span><span class="cv">'+(ok?'':'<span class="red">')+fmt(have)+(ok?'':'</span>')+'<span class="red">-'+fmt(cost[r])+'</span></span><span class="plus" onclick="openTrade(\''+r+'\')">+</span></div>'}return h}
function PST(s){return '<svg class="ic" viewBox="0 0 32 32" style="font-size:'+(s||14)+'px"><path d="M16 2l4.2 8.8 9.8 1.2-7.2 6.7 1.9 9.7L16 23.6 7.3 28.4l1.9-9.7L2 12l9.8-1.2z" fill="#ffd84a" stroke="#7a4a08" stroke-width="2" stroke-linejoin="round"/></svg>'}
function infoModal(title,body,kind,btn){fmodal(mdl('<div class="bn"><span>'+title+'</span></div><div class="ibody"><div class="char">'+charSVG(kind)+'</div><div class="itext">'+body+'</div></div><div class="mfoot"><div class="btn green" onclick="closeModal()">Close</div>'+(btn?'<div class="btn gold" onclick="closeModal();'+btn[1]+'">'+btn[0]+'</div>':'')+'</div>','min(560px,calc(100% - 16px))'))}
function actTruth22(a,c){
  if(a.k==='giftarmy'){const n=Math.round(S.units.inf*.02);const rb=rbonus('dip'),mf=.1*((S.min&&S.min.for)||0);let xr=0;try{xr=window.sum?sum((e,l)=>e.t==='dip'?e.pct*l/100:0):0}catch(e){}
    const g=14*(1+xr)*(1+rb+mf);
    const parts=['14 base'];if(mf>0)parts.push('+'+Math.round(mf*100)+'% Foreign minister level '+S.min.for);if(rb+xr>0)parts.push('+'+Math.round((rb+xr)*100)+'% Diplomacy research');
    const relTxt='Relations +'+fmt(Math.round(g*10)/10)+' ('+parts.join(', ')+').';
    if(n<=0)return '<div class="crow"><span class="ci">'+ic('helmet',20)+'</span><span class="cv">'+fmt(S.units.inf)+'</span></div>'
     +'<div class="pt" style="font-size:12px">Exact cost: 2% of your infantry, but 2% of '+fmt(S.units.inf)+' rounds to 0. You have no infantry to send, so nothing is sent and relations do not change.</div>';
    return '<div class="crow"><span class="ci">'+ic('helmet',20)+'</span><span class="cv">'+fmt(S.units.inf)+'<span class="red">-'+fmt(n)+'</span></span></div>'
     +'<div class="pt" style="font-size:12px">Exact cost: 2% of your infantry ('+fmt(n)+' soldiers now). Chance they take the gift: 100%, they always take it. Their army then gains '+fmt(n*2)+' power, exactly double what you send. '+relTxt+'</div>'}
  return ''}
function openActModal(a,c,off){const cost=off?{}:actCost(a,c),dd=actDays(a,c),gm=Math.max(1,Math.ceil(dd*.7));const truth22=actTruth22(a,c);
  const h='<div class="bn"><span>'+(off?a.off:a.n)+' · '+c.name+'</span></div><div class="mbody"><div class="mth">'+actThumb(a.art,'m'+a.k)+'</div><div class="mcol">'+costRows(cost)+(Object.keys(cost).length?'':(truth22||'<div class="pt">Costs nothing.</div>'))+'</div></div><div class="pt mpad">'+a.info+'</div>'
  +twoBtn('<div class="btn gold two" onclick="runAct(\''+a.k+'\','+(off?1:0)+',1)">Instantly<span class="sub">'+PST(15)+gm+' prestige</span></div>','<div class="btn green two" onclick="runAct(\''+a.k+'\','+(off?1:0)+',0)">Start<span class="sub">'+ic('clock',14)+dd+' d.</span></div>');
  fmodal(mdl(h))}
function pickCountry(title,cb,filter){window._pk=cb;const list=Object.values(CD).filter(c=>c.iso!==MY&&!S.cap[c.iso]&&(!filter||filter(c))).sort((a,b)=>b.pop-a.pop).slice(0,60);
  let h='<div class="bn"><span>'+title+'</span></div><div class="sbody">';
  list.forEach(c=>{h+='<div class="row clk" onclick="closeModal();_pk(\''+c.iso+'\')"><span style="display:flex;align-items:center;gap:8px">'+flag(c.iso,24,16)+c.name+'</span><span>'+ic('arm',14)+' '+fmt(c.army)+'</span></div>'});
  fmodal(mdl(h+'</div>','min(340px,calc(100% - 16px))'))}
function openRes(full,sel){
  const row=r=>'<div class="row clk" '+(sel?'onclick="pickRes(\''+r[0]+'\')"':'')+'><span>'+r[1]+'</span><span class="rv">'+(full?fc(S.res[r[0]]):fmt(S.res[r[0]]))+ic(r[0],18)+'</span></div>';
  let h='<div class="bn"><span>Resources</span></div><div class="sbody">'+RES.map(row).join('')+'<div class="sub">Equipment</div>'+EQP.map(row).join('')+'</div>'+(sel?'':'<div class="mfoot"><div class="btn gold" style="width:100%" onclick="closeModal();openTrade()">Trade / Market</div></div>');
  F2.innerHTML='<div class="ov dim" style="align-items:flex-start;padding-top:36px" onclick="if(event.target===this)closeModal()">'+mdl(h,'min(260px,calc(100% - 16px))')+'</div>';F2.style.display='block'}
/* buildings */
function setNavMain(i){setNav(null);const h=$('#nav').children[i];if(h){h.classList.add('on')}}
function renderBuild(){
  let b='<div class="bn"><span>'+(BC==='p'?(surplus()<0?'<span style="color:#b01818">Electricity deficit: '+(-surplus())+'</span>':'Electricity surplus: '+surplus())+' '+ic('bolts',16):'Production per day: '+prodLine(BC))+'</span></div><div class="bwrap"><div class="btabs">';
  CATS.forEach(c=>{b+='<div class="btab'+(BC===c[0]?' on':'')+'" onclick="BC=\''+c[0]+'\';renderBuild()">'+ic(c[1],22)+'</div>'});
  b+='<div class="btab" onclick="openChain()">'+ic('bulb',22)+'</div></div><div class="sbody"><div class="bgrid">';
  BLD.filter(x=>x.cat===BC).forEach(x=>{const n=S.bcnt[x.id];const q=S.bq[x.id]||0;
    const chipT=(function(){const r=Object.keys(x.cost)[0];return ic(r==='coins'?'coin':r,16)+' '+fmt(x.cost[r])})();
    b+='<div class="bcard" onclick="openBuildModal(\''+x.id+'\')"><div class="pcard2"><div class="tip" onclick="event.stopPropagation();infoBld(\''+x.id+'\')">i</div><div class="bcnt">'+fmt(n)+(q?' <span class="grn">+'+q+'</span>':'')+'</div><div class="bart">'+bArt(x.id,100,70)+'</div><div class="bchip">'+chipT+'</div></div><div class="bname">'+x.n+(x.cat==='p'?'<div style="font-size:.7em;opacity:.85">'+ic('bolt',11)+' +'+x.elec+' each</div>':'')+'</div></div>'});
  b+='</div></div></div><div class="bonus" onclick="openBonus()">'+ic('tria',14)+ic('info',16)+'Bonuses</div>';
  fshow('build',dlg(b,{cls:'bdlg',w:'min(70vw,920px)'}),{re:renderBuild});setNavMain(3)}
function infoBld(id){const b=BYID[id];fmodal(mdl('<div class="bn"><span>'+b.n+'</span></div><div class="mbody"><div class="mth bart">'+bArt(id,160,120)+'</div><div class="pt">'+b.info+'<br><br>'+(b.elec?'Gives '+b.elec+' electricity each.':'Uses '+b.use+' electricity each.')+'<br>Builds in '+b.days+' days.</div></div><div class="mfoot"><div class="btn green" onclick="closeModal()">Close</div></div>','min(520px,calc(100% - 16px))'))}
function renderBM(){const b=BYID[BM.id],cost=bmCost();
  const h='<div class="bn"><span>'+b.n+'</span></div><div class="mbody"><div class="mth bart">'+bArt(b.id,160,120)+'</div><div class="mcol">'+costRows(cost)+'</div></div>'
   +bar2(0,BM.q,'bmq','BM.q=Math.max(1,Math.floor(+this.value||1));bmUpd()','bmMax()','+10','BM.q+=10;renderBM()')
   +'<div class="mrows"><div class="row"><span>Production per day:</span><span class="rv">'+bmProd()+'</span></div>'+(b.use?'<div class="row"><span>Electricity consumption:</span><span class="rv">'+Math.round(b.use*BM.q*100)/100+' '+ic('bolts',16)+'</span></div>':'')+'</div>'
   +twoBtn('<div class="btn gold two" onclick="doBuild(1)" title="Instantly: finishes now for gold. 1.5 gold per build-day, more for larger orders. 20-day cooldown after each rush.">Instantly<span class="sub">'+ic('gold',14)+rushCost50('build')+' gold'+(S.rushCd&&S.day<S.rushCd?' · rests '+(S.rushCd-S.day)+' d':'')+'</span></div>','<div class="btn teal two" onclick="doBuild(0)">Build<span class="sub">'+ic('clock',14)+b.days+' d.</span></div>');
  fmodal(mdl(h,'min(540px,calc(100% - 16px))'))}
function bmProd(){const b=BYID[BM.id],m=1+rbonus('eco');if(b.out){const r=Object.keys(b.out)[0];return fmt(b.out[r]*BM.q*m)+' '+ic(r==='coins'?'coin':r,18)}return fmt(b.elec*BM.q)+' '+ic('bolts',18)}
/* trade */
function renderTrade(){if(!CD[TR.iso]){TR.iso='CAN'}const c=CD[TR.iso];const price=trPrice(),dd=trDays(),gm=Math.max(2,Math.round(price/250));
  const h='<div class="bn"><span>Trade</span></div><div class="trsel"><div><label>Product:</label><div class="sel" onclick="event.stopPropagation();openRes(1,1)">'+ic('tri',10)+ic(TR.res,20)+RNAME[TR.res]+'</div></div><div><label>State:</label><div class="sel" onclick="pickTrade()">'+ic('tri',10)+flag(TR.iso,24,16)+c.name+'</div></div></div>'
   +bar2(0,TR.q,'trq','TR.q=Math.max(1,Math.floor(+this.value||1));trUpd()','trMax()',((window.PREF22&&PREF22.lang==='ar')?'+1000':'+1k'),'TR.q+=1000;renderTrade()')
   +'<div class="mrows"><div class="row"><span>Contract price:</span><span class="rv">'+fmt(price)+' '+ic('coin',20)+' <span style="font-size:11px;opacity:.7">('+fmt(Math.round(price/TR.q*100)/100)+' / unit)</span></span></div></div>'
   +twoBtn('','<div class="btn green two" onclick="doTrade(0)">Sign contract<span class="sub">'+ic('clock',14)+'delivery '+dd+' d.</span></div>');
  fmodal(mdl(h,'min(500px,calc(100% - 16px))'));S.mode='res'}
/* ================= MILITARY / ARMY ================= */
function openMil(){const P=[['attack','Attack Country'],['spy','Espionage'],['sabotage','Sabotage'],['capt','Captured Territories'],['nuke','Nuclear Program']];let h='<div class="pgrid">';
  P.forEach((p,i)=>{h+='<div class="pster" onclick="milGo('+i+')"><div class="pimg">'+poster(p[0],i)+'</div><div class="pcap">'+p[1]+'</div></div>'});
  fshow('mil',dlg(h+'</div>',{cls:'mildlg',w:'min(700px,calc(100% - 16px))'}),{group:'mil',tab:0})}
function renderArmy(){let h='<div class="bn"><span>Army</span></div><div class="sbody"><div class="ugrid">';
  UNITS.forEach(u=>{h+='<div class="ucard" onclick="openTrain(\''+u.id+'\')"><div class="pcard2"><div class="tip" onclick="event.stopPropagation();infoUnit(\''+u.id+'\')">i</div><div class="bcnt">'+fc(S.units[u.id])+(S.bq['u'+u.id]?' <span class="grn">+'+fmt(S.bq['u'+u.id])+'</span>':'')+'</div><div class="uart">'+unitArt(u.art,100,60)+'</div><div class="ufoot"><span>'+ic('coin',12)+fmt(u.coin)+'</span><span style="color:#c05a1a">'+ic('arm',12)+u.pw+'</span></div></div><div class="bname">'+u.n+'</div></div>'});
  h+='</div></div><div class="dep"><span>Troop deployment point: <b>'+S.dep+'</b></span><div class="btn teal sm" onclick="chDep()">Change</div><div class="btn teal sm" onclick="openTrain(\'tank\')">'+ic('hammer',16)+'</div></div>';
  fshow('army',dlg(h,{cls:'armydlg',w:'min(660px,calc(100% - 16px))'}),{group:'mil',tab:1,re:renderArmy})}
function renderTrain(){const u=UBYID[TU.id],cost=tuCost(),dd=tuDays();
  const h='<div class="bn"><span>'+u.n+'</span></div><div class="mbody"><div class="mth bart" style="aspect-ratio:16/10">'+unitArt(u.art,160,100)+'</div><div class="mcol">'+costRows(cost)+'</div></div>'
   +bar2(0,TU.q,'tuq','TU.q=Math.max(1,Math.floor(+this.value||1));tuUpd()','tuMax()','+10','TU.q+=10;renderTrain()')
   +'<div class="mrows"><div class="row"><span>Power added:</span><span class="rv">'+fc(u.pw*TU.q)+' '+ic('arm',16)+'</span></div><div class="row"><span>In service now:</span><span>'+fc(S.units[u.id])+'</span></div></div>'
   +twoBtn('<div class="btn gold two" onclick="doTrain(1)" title="Instantly: finishes now for gold. 1.2 gold per training-day, more for larger batches. 20-day cooldown after each rush.">Instantly<span class="sub">'+ic('gold',14)+rushCost50('train')+' gold'+(S.rushCd&&S.day<S.rushCd?' · rests '+(S.rushCd-S.day)+' d':'')+'</span></div>','<div class="btn teal two" onclick="doTrain(0)">Train<span class="sub">'+ic('clock',14)+dd+' d.</span></div>');
  fmodal(mdl(h,'min(540px,calc(100% - 16px))'))}
function showEnd(k){const w=k==='win';fmodal(mdl('<div class="bn" style="background:linear-gradient(#'+(w?'4a9b98,#1b5352':'b85a4a,#6a2a20')+')"><span>'+(w?'Victory':'Revolt')+'</span></div><div class="pt" style="padding:14px 20px;text-align:center;font-size:15px">'+(w?'You hold the world. Your name goes into the books of '+dstr()+'.':'The people fell below a tenth of what they were. They rose against you and the government is gone. The game is over.')+'</div><div class="mfoot"><div class="btn green" onclick="newGame()">New Game</div><div class="btn gold" onclick="closeModal()">Close</div></div>','min(480px,calc(100% - 16px))'))}
/* ================= VICTORY ================= */
function openVictory(){S.mode='sum';const caps=Object.keys(S.cap).length;
  const col=(t,sub,v,mx)=>'<div class="vcol"><div class="vic">'+(t[0]==='M'?ic('helmet',44):t[0]==='R'?ic('book',44):ic('embassy',44))+ic('trophy',22)+'</div><div class="vt">'+t+'</div><div class="vs2">'+sub+'</div><div class="cream vv">'+v+'/'+mx+'</div></div>';
  const planets=[['Venus','#e8c88a',5],['Mars','#c8582a',10],['Mercury','#9a9a9a',15],['Jupiter','#d8b898',20]];const sl=branchLv('space');
  let h='<div class="bn"><span>Victory</span></div><div class="sbody"><div class="vgrid">'+col('Military Victory','Captured countries:',caps,180)+col('Religious Victory','Countries confessing our religion:',S.relig,181)+col('Ideological Victory','Countries with our ideology:',S.ideo,181)+'</div><div class="sub">Space Victory</div><div class="pl">';
  planets.forEach(p=>{h+='<div class="cream plc"><span class="pdot" style="background:radial-gradient(circle at 35% 35%,#fff8,'+p[1]+' 40%,#0006)"></span><span style="flex:1">'+p[0]+'</span><span style="font-size:11px;color:'+(sl>=p[2]?'#2f8a2a':'#8a7a5a')+'">'+(sl>=p[2]?'reached':'Space lv '+sl+'/'+p[2])+'</span></div>'});
  h+='</div><div class="sub">Your record</div><div class="pt" style="padding:4px 10px;font-size:12px">Days in office: '+S.day+'. Army power: '+fmt(armyPower())+'. Achievements: '+(S.h20?Object.keys(S.h20.ach).length:0)+'. Battles won: '+((S.w18&&S.w18.hist||[]).filter(x=>x.win).length)+' of '+((S.w18&&S.w18.hist||[]).length)+'. Score: '+Math.round(S.day*2+caps*500+armyPower()/1e4+S.relig*3+S.ideo*3)+'.</div></div><div class="mfoot"><div class="btn green" onclick="closeMain()">Close</div></div>';
  fshow('victory',dlg(h,{cls:'vdlg',w:'min(560px,calc(100% - 16px))'}),{mode:'sum',group:'quest',tab:1})}
/* ================= QUESTS ================= */
