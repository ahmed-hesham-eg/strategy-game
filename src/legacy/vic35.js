/* vic35.js (3.5): the four ways to win, shown with exact conditions and live progress, and the loss rules.
   Military: capture 180 countries. Religious: 181 countries share your religion. Ideological: 181 share your ideology.
   Space: research the Space branch, build a Spaceport, then reach the Moon, Mars and Venus in that order. */
(function(){
const WIN={mil:180,rel:181,ide:181};window.WIN=WIN;
const MIS=[{k:'moon',n:'Moon',lv:8,cost:300000,days:20},{k:'mars',n:'Mars',lv:14,cost:600000,days:30},{k:'venus',n:'Venus',lv:20,cost:900000,days:40}];
const PORT_LV=3;
if(window.ASSETS13&&ASSETS13.bld&&!ASSETS13.bld.spaceport)ASSETS13.bld.spaceport='airbase';
(function(){const b={id:'spaceport',cat:'x',n:'Spaceport',cost:{concrete:9000,iron:3500,rare:20},days:45,use:8,start:0,info:'Launch site for the space program. Needs Space research level '+PORT_LV+'. You need one to reach the Moon, Mars and Venus.'};
 if(!BYID[b.id]){BLD.push(b);BYID[b.id]=b}})();
function sp(){return S.sp35||(S.sp35={done:{},cur:null})}
function lv(){try{return branchLv('space')}catch(e){return 0}}
function hasPort(){try{return (S.bcnt&&S.bcnt.spaceport||0)>0}catch(e){return false}}
function nextMis(){const d=sp().done;return MIS.find(function(m){return!d[m.k]})}
function spaceFrac(){const d=sp().done;return Math.min(1,(Math.min(1,lv()/MIS[2].lv)+(hasPort()?1:0)+(d.moon?1:0)+(d.mars?1:0)+(d.venus?1:0))/5)}
spaceProg=function(){return spaceFrac()};
window.launch35=function(k){
  const m=MIS.find(function(x){return x.k===k}),s=sp();if(!m)return;
  if(s.cur){toast('A mission is already flying.');return}
  if(s.done[k])return;const nx=nextMis();if(!nx||nx.k!==k){toast('Reach '+(nx?nx.n:'the planets')+' first.');return}
  if(!hasPort()){toast('Build a Spaceport first.');return}
  if(window.SPGATE36&&!SPGATE36[k]()){toast('Research the card for the '+m.n+' mission first (Space branch).');return}
  if(lv()<m.lv){toast('Needs Space research level '+m.lv+'. You have '+lv()+'.');return}
  const cc=Math.round(m.cost*(1-(window.SPGATE36?SPGATE36.disc():0)));if(!canPay({coins:cc})){toast('Not enough coins');return}
  pay({coins:cc});s.cur={k:k,left:m.days,total:m.days};closeModal();toast(m.n+' mission launched: '+m.days+' days');wnews('Launch! The '+m.n+' mission is on its way.');updHUD();openVictory()};
const _td=tickDay;
tickDay=function(){const r=_td.apply(this,arguments);
  try{if(!MY||S.over||!S.day||S.pick)return r;const s=sp();
    if(s.cur){s.cur.left--;if(s.cur.left<=0){const m=MIS.find(function(x){return x.k===s.cur.k});s.done[m.k]=S.day;s.cur=null;S.gems=(S.gems||0)+25;
      inbox10({cat:'politics',title:'Your flag reaches '+m.n,from:'Space agency',body:'<p class="pt" style="font-size:12px">The mission to '+m.n+' succeeded. Prestige +25.'+(nextMis()?' Next target: '+nextMis().n+'.':' The whole program is complete!')+'</p>'});wnews('Success! Your country reached '+m.n+'.')}}
  }catch(e){console.log('vic35',e)}
  return r};
function bar(v){return'<div style="height:9px;border-radius:5px;background:rgba(0,0,0,.18);overflow:hidden;margin:3px 0"><div style="height:100%;width:'+Math.round(Math.max(0,Math.min(1,v))*100)+'%;background:#2a8a3a"></div></div>'}
function card(t,rule,x,mx,tot){return'<div style="flex:1;min-width:0;background:rgba(255,255,255,.6);border:1px solid #b8912f;border-radius:8px;padding:5px 7px"><div style="font-size:12px;font-weight:800">'+t+'</div><div style="font-size:11px;min-height:44px">'+rule+'</div><div style="font-size:15px;font-weight:800">'+x+' <span style="font-size:11px;font-weight:600">of '+mx+' needed</span></div>'+bar(x/mx)+'<div style="font-size:11px;opacity:.75">'+(function(){var A=(window.PREF22&&PREF22.lang==='ar'),g=function(v){try{return sg(v)}catch(e){return v}};return g(Math.round(x/mx*100))+'% &middot; '+(mx-x>0?g(mx-x)+' to go':'done')})()+'</div></div>'}
openVictory=function(){
  try{const me=CD[MY],vs=vicState(),caps=vs.caps,tot=vs.tot,s=sp(),d=s.done,l=lv(),nx=nextMis();
    let h='<div class="bn"><span>Victory</span></div><div style="padding:6px 10px;max-height:296px;overflow:auto"><div style="display:flex;gap:6px">'
     +card('Military','Capture '+WIN.mil+' of the '+tot+' countries.',caps,WIN.mil)
     +card('Religious','Get '+WIN.rel+' countries to share '+me.rel+'. Send missionaries.',vs.relig,WIN.rel)
     +card('Ideological','Get '+WIN.ide+' countries to share '+me.ide+'. Spread it with coups and aid.',vs.ide,WIN.ide)+'</div>'
     +'<div style="font-size:13px;font-weight:800;margin:8px 0 2px">Space victory <span style="font-size:11px;font-weight:600">('+Math.round(vs.space*100)+'%)</span></div>'+bar(vs.space)
     +'<div style="font-size:11px;margin-bottom:3px">Win by doing all of this: research the Space branch to level '+MIS[2].lv+', build a Spaceport, then reach the Moon, Mars and Venus in that order. The bar counts 5 equal steps of 20%: Space level '+MIS[2].lv+', the Spaceport, the Moon, Mars and Venus.</div>'
     +'<div style="display:flex;gap:6px;flex-wrap:wrap">';
    h+='<div style="flex:1;min-width:150px;background:rgba(255,255,255,.6);border:1px solid #b8912f;border-radius:8px;padding:4px 7px;font-size:12px"><b>1. Space research</b><br>Level '+l+' of '+MIS[2].lv+' needed for Venus (the branch goes to 25)</div>';
    h+='<div style="flex:1;min-width:150px;background:rgba(255,255,255,.6);border:1px solid #b8912f;border-radius:8px;padding:4px 7px;font-size:12px"><b>2. Spaceport</b><br>'+(hasPort()?'<span style="color:#2a8a3a">Built</span>':'Not built. Needs Space level '+PORT_LV+'.')+'</div>';
    MIS.forEach(function(m,i){const done=d[m.k],fly=s.cur&&s.cur.k===m.k,ready=nx&&nx.k===m.k&&!s.cur;
      h+='<div style="flex:1;min-width:150px;background:rgba(255,255,255,.6);border:1px solid #b8912f;border-radius:8px;padding:4px 7px;font-size:12px"><b>'+(i+3)+'. '+m.n+'</b><br>'+(done?'<span style="color:#2a8a3a">Reached on '+dd10(done)+'</span>':fly?'Flying: '+s.cur.left+' days left':'Needs Space level '+m.lv+', cost '+fmt(m.cost)+', '+m.days+' days')
       +(ready?'<div class="btn gold" style="display:inline-block;margin-top:3px;height:24px;line-height:22px;padding:0 10px;min-height:0;font-size:12px" onclick="launch35(\''+m.k+'\')">Launch</div>':'')+'</div>'});
    h+='</div><div style="font-size:12px;font-weight:700;margin:8px 0 2px;color:#8a1a1a">How you lose</div><div class="pt" style="font-size:11px">Revolt: mood under 10% for 30 days in a row, or the population falling for 90 days in a row while under half of the start, or under a tenth of the start. Now: '+(S.un32||0)+'/30 days of fury, '+(S.dc32||0)+'/90 days of decline.</div>'
     +'<div class="pt" style="font-size:11px;opacity:.8;margin-top:4px">Days in office: '+S.day+'. Achievements: '+(S.h20?Object.keys(S.h20.ach).length:0)+'.</div></div>'
     +'<div class="mfoot">'+(hasPort()?'':'<div class="btn gold" onclick="closeModal();openBuild()">Build Spaceport</div>')+'<div class="btn gold" onclick="closeModal();openResearch()">Research</div><div class="btn green" onclick="closeModal()">Close</div></div>';
    fmodal(mdl(h,'min(600px,calc(100% - 16px))'))}catch(e){console.log('vic35',e)}};
const _db=doBuild;doBuild=function(){try{if(BM&&BM.id==='spaceport'&&((window.SPGATE36&&!SPGATE36.port())||lv()<PORT_LV)){toast('Research Launch Pad Upgrade (Space branch) and reach Space level '+PORT_LV+' first.');return}}catch(e){}return _db.apply(this,arguments)};
window.VIC35={frac:spaceFrac,mis:MIS};
if(location.hash==='#vic35'){setTimeout(function(){
 var out={err:[],screen:0,portBlocked:0,lvBlocked:0,order:0,moon:0,mars:0,venus:0,win:0,frac0:0,fracEnd:0,bld:0};
 window.addEventListener('error',function(e){out.err.push(String(e.message))});
 try{
  S.name='T';S.pick=false;beginGame('EGY');closeModal();S.hoff=1;S.coins=9e6;S.res.concrete=1e6;S.res.iron=1e6;S.res.rare=1e3;
  out.bld=BYID.spaceport?1:0;var bl0=branchLv;branchLv=function(){return 0};BM={id:'spaceport'};var q0=(S.bq.spaceport||0);doBuild();out.portNeedsLv=((S.bq.spaceport||0)===q0)?1:0;branchLv=bl0;out.frac0=Math.round(spaceFrac()*100);
  openVictory();out.screen=(document.body.innerText.indexOf('Space victory')>=0&&document.body.innerText.indexOf('How you lose')>=0&&document.body.innerText.indexOf('of 180')>=0)?1:0;closeModal();
  var t0=S.coins;launch35('moon');out.portBlocked=(!sp().cur&&S.coins===t0)?1:0;
  ensB22();S.bcnt.spaceport=1;window.SPGATE36=null;
  var bl=branchLv;branchLv=function(){return 2};launch35('moon');out.lvBlocked=sp().cur?0:1;
  branchLv=function(){return 30};launch35('mars');out.order=sp().cur?0:1;
  launch35('moon');for(var i=0;i<21&&!S.over;i++)tickDay();out.moon=sp().done.moon?1:0;
  launch35('mars');for(var i=0;i<31&&!S.over;i++)tickDay();out.mars=sp().done.mars?1:0;
  launch35('venus');for(var i=0;i<41&&!S.over;i++){S.relig=0;tickDay()}out.venus=sp().done.venus?1:0;
  out.fracEnd=Math.round(spaceFrac()*100);
  checkEnd();out.win=S.over==='win'?1:0;closeModal();branchLv=bl;
 }catch(e){out.err.push(e.message)}
 console.log('AUDIT '+JSON.stringify(out));console.log('VIC35 '+JSON.stringify(out));
},1400)}
})();
