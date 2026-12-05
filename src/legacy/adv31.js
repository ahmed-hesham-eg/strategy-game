/* adv31.js (3.1): advisor popups. Tap a HUD indicator and a fictional advisor (drawn portrait, no real
   person) explains it in plain words, shows what moves it with LIVE numbers, and has a button to the right screen. */
(function(){
const ADV={
 pop:{role:'Interior Minister',name:'Samir Hadley',tip:'People of your country. They work, pay taxes and join the army.',go:'popRules()',btn:'Population screen',
  fx:function(){return['Population now: '+fmt(S.pop)+', change '+sgn(S.popDelta)+' per day','Food: '+(foodSurplus()>=0?'enough ('+fmt(foodSurplus())+' extra)':'SHORT by '+fmt(Math.abs(foodSurplus())))+'. Hunger makes people leave.','Mood '+Math.round(S.appr)+'%. Happy people have more children.','Taxes '+(S.taxr||20)+'%. Low taxes help growth.']}},
 coins:{role:'Treasurer',name:'Leila Corvane',tip:'Your money. It pays for buildings, army and trade.',go:'incomeTip22()',btn:'Where money goes',
  fx:function(){const pd=perDay().coins;return['Treasury: '+fmt(S.coins),'Net per day: '+(pd>=0?'+':'-')+fmt(Math.abs(Math.round(pd))),'Army upkeep: -'+fmt(Math.round(upkeep18()))+' per day','Taxes '+(S.taxr||20)+'%. Higher taxes give more money but lower mood.']}},
 gems:{role:'Chief of Protocol',name:'Tomas Verin',tip:'Prestige shows how respected your country is. It pays for Instantly actions.',go:'openRank29()',btn:'World ranking',
  fx:function(){return['Prestige now: '+fmt(S.gems||0),'Gained from goals, achievements and wise decisions.','It is not for sale. You earn it by playing well.']}},
 iron:{role:'Industry Minister',name:'Marek Ostrand',tip:'Iron and other raw materials. Buildings and army need them.',go:'openRes(0)',btn:'Resources',
  fx:function(){return['Iron: '+fmt(S.res.iron||0)+', wood: '+fmt(S.res.wood||0),'Mines and factories make more. Power cuts slow them.','You can also trade for what you lack.']}},
 power:{role:'Energy Minister',name:'Nadia Pellor',tip:'Power made against power used. Short power slows mines and factories.',go:'openBuild()',btn:'Open Build',
  fx:function(){const g=elecGen(),u=elecUse();return['Made: '+fmt(Math.round(g))+', used: '+fmt(Math.round(u)),g>=u?'You have enough power.':'Power is SHORT. Build more power plants.','Each factory and mine uses power.']}},
 work:{role:'Labour Minister',name:'Karim Darrow',tip:'Share of jobs that have workers.',go:'popRules()',btn:'Population screen',
  fx:function(){return['Workers ready: '+Math.round((laborF()||0)*100)+'%','Falls when population or health spending is low.','Empty jobs make buildings produce less.']}},
 mood:{role:'Chief of Staff',name:'Hana Lunden',tip:'How happy your people are. Below 40% expect protests.',go:'popRules()',btn:'Taxes and rules',
  fx:function(){return['Mood now: '+Math.round(S.appr)+'%','Food, power, jobs and low taxes raise it.','Hard decisions and war can lower it.','Very low mood for a long time ends in revolt.']}},
 army:{role:'Defence Minister',name:'Tarek Halvane',tip:'The size of your army. It decides wars and keeps rivals careful.',go:'openWar18()',btn:'War room',
  fx:function(){return['Army: '+fmt(Math.round(CD[MY].army||0)),'Upkeep: -'+fmt(Math.round(upkeep18()))+' coins per day','Train more in the War room. A bigger army costs more every day.']}}};
function might31(){
  try{
    const F='font-family:Roboto,Arial,system-ui,sans-serif;font-size:14px;line-height:1.5';
    const h='<div class="m3head">'
     +'<img class="m3sol" src="assets/units/soldier30.webp" alt="">'
     +'<div class="m3txt" style="'+F+'">Military might shows how strong your state is in military terms. The bigger your army, the higher this indicator goes. Build a bigger army to become undefeatable on the battlefield.</div>'
     +'</div>'
     +'<div class="mfoot">'
     +'<div class="m3close" onclick="closeModal()">Close</div>'
     +'<div class="btn m3go" onclick="closeModal();openWar18()">Strengthen Troops</div></div>';
    fmodal(mdl(h,'min(540px,calc(100% - 14px))'));const _d=document.querySelector('#f2 .dlg');if(_d)_d.classList.add('m3info','m3mil');return 1}catch(e){console.log('might31',e);return 0}}
window.might31=might31;
function advisor31(k){
  if(k==='army')return might31();
  const a=ADV[k];if(!a)return 0;
  try{
    const f=(window.LEAD26&&LEAD26.face)?LEAD26.face({h:hash('adv31'+k)},64):'';
    let h='<div class="bn"><span>'+a.role+'</span></div><div class="mpad" style="padding:8px 12px">'+(CFG_PARK.minister_face?'<div class="pt" style="font-size:12px">'+a.tip+'</div>':'<div style="display:flex;gap:10px;align-items:flex-start"><div style="flex:none;width:64px;height:64px;border-radius:8px;overflow:hidden;border:2px solid #b8912f">'+f+'</div><div style="min-width:0"><div style="font-size:12px;font-weight:700">'+a.name+'</div><div class="pt" style="font-size:12px">'+a.tip+'</div></div></div>')
     +'<div style="font-size:12px;font-weight:700;margin:6px 0 2px">What affects it</div>'+a.fx().map(function(x){return'<div class="pt" style="font-size:12px;margin:1px 0">&bull; '+x+'</div>'}).join('')+'</div>'
     +'<div class="mfoot"><div class="btn gold adv31go" onclick="closeModal();'+a.go+'">'+a.btn+'</div><div class="btn green" onclick="closeModal()">Close</div></div>';
    fmodal(mdl(h,'min(500px,calc(100% - 16px))'));return 1}catch(e){console.log('adv31',e);return 0}}
window.advisor31=advisor31;
const _us=updStat;updStat=function(){_us.apply(this,arguments);try{const e=document.getElementById('stat');if(e&&S.min){let d=e.querySelector('.army31');if(!d){d=document.createElement('div');d.className='sc ok army31';e.appendChild(d)}d.innerHTML=ic('helmet',14)+fmt(Math.round(armyPower()))}}catch(x){}};
const KEYS=['gems','iron','iron','pop','coins'];
document.addEventListener('click',function(e){
  try{if(S.pick||S.over)return;const t=e.target&&e.target.closest&&e.target.closest('#topin .cnt,#stat .sc');if(!t)return;
    let k=null;if(t.closest('#topin')){const i=[].indexOf.call(document.querySelectorAll('#topin .cnt'),t);k=KEYS[i]}else{const i=[].indexOf.call(document.querySelectorAll('#stat .sc'),t);k=['power','work','mood','army'][i]}
    if(k&&advisor31(k)){e.stopPropagation();e.preventDefault()}}catch(_){}},true);
window.ADV31=ADV;
if(location.hash==='#adv31'){setTimeout(function(){
 var out={err:[],n:0,ok:0,btns:0,tap:0,tapStat:0};
 window.addEventListener('error',function(e){out.err.push(String(e.message))});
 try{
  S.name='T';S.pick=false;beginGame('EGY');closeModal();
  Object.keys(ADV).forEach(function(k){out.n++;if(advisor31(k)&&document.querySelector('.adv31go')&&document.querySelectorAll('.mdl svg').length)out.ok++;closeModal()});
  document.querySelectorAll('#topin .cnt')[3].click();out.tap=document.body.innerText.indexOf('Interior Minister')>=0?1:0;closeModal();
  document.querySelectorAll('#stat .sc')[0].click();out.tapStat=document.body.innerText.indexOf('Energy Minister')>=0?1:0;closeModal();updStat();var ar=document.querySelector('.army31');out.armyPill=ar?1:0;if(ar)ar.click();out.tapArmy=document.body.innerText.indexOf('Defence Minister')>=0?1:0;
  out.btns=document.querySelectorAll('.adv31go').length;closeModal();
 }catch(e){out.err.push(e.message)}
 console.log('AUDIT '+JSON.stringify(out));console.log('ADV31 '+JSON.stringify(out));
},1400)}
})();
