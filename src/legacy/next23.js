/* next23.js (2.3): the "Next step" strip - one small always-visible line with the most useful
   current goal, picked from the country's real weaknesses, and a tap that opens the right screen. */
(function(){
const st=document.createElement('style');
st.textContent='#next23{position:absolute;left:50%;transform:translateX(-50%);top:30px;z-index:24;display:none;'
 +'align-items:center;gap:6px;max-width:min(520px,72vw);height:21px;padding:0 9px 0 5px;border-radius:11px;'
 +'background:linear-gradient(#f7e7b8,#e0bd6e 55%,#c39a3d);border:1px solid #6b4a12;box-shadow:inset 0 1px 0 #fffbe8,0 1px 3px #0007;'
 +'font:600 11px/1 system-ui,sans-serif;color:#3a2708;cursor:pointer;white-space:nowrap;overflow:hidden}'
 +'#next23 i{flex:none;width:15px;height:15px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff4cf,#d8a63c 60%,#8d6413);'
 +'display:flex;align-items:center;justify-content:center;font:700 10px/1 system-ui,sans-serif;color:#3a2708;box-shadow:inset 0 0 0 1px #6b4a1255}'
 +'#next23 b{font-weight:700}#next23 span{overflow:hidden;text-overflow:ellipsis}'
 +'#next23:active{transform:translateX(-50%) translateY(1px)}'
 +'@media (max-height:360px){#next23{top:27px;height:19px;font-size:10.5px}}';
document.head.appendChild(st);

/* one weakness per check: the first thing that is actually wrong right now */
function pick(){
  try{
    if(!S||S.pick||!S.name)return null;
    var f=0,e=0;
    try{f=foodSurplus()}catch(x){}
    try{e=surplus()}catch(x){}
    var u=0;try{u=unemp14()}catch(x){}
    var q=(S.q||[]).filter(function(i){return i.t==='build'});
    if(f<0)return {n:'!',t:'Food is short. Build a farm.',a:'openBuild()'};
    if(e<0&&!q.length)
      return {n:'!',t:'Power is low. Build a power plant.',a:'openBuild()'};
    if(u>12)return {n:'!',t:'Too many people have no job. Build a factory.',a:'openBuild()'};
    var ap=0;try{ap=armyPower()}catch(x){}
    var rivals=(S.world&&S.world.c)?Object.keys(S.world.c).filter(function(k){
      var c=S.world.c[k];return c&&c.rel!=null&&c.rel<35}).length:0;
    if(rivals>0)return {n:'!',t:rivals+(rivals===1?' country is unfriendly. Open diplomacy.':' countries are unfriendly. Open diplomacy.'),a:'openEmbassy()'};
    if(ap<400)return {n:'>',t:'Your army is small. Train soldiers.',a:'openArmy()'};
    var m=null;try{m=(S.missions||[])[S.mi]}catch(x){}
    if(m&&S.mReady)return {n:'>',t:'A mission is ready to claim. Open missions.',a:'openQuests()'};
    var am=(S.mAct||[]).find(function(x){return x&&x.id==='pow'&&x.a==='thermal'});var pg=0;try{pg=mprog(am)||0}catch(x){pg=am?(am.got||0):0}if(am&&pg+((S.bq&&S.bq.thermal)||0)<am.n)return {n:'>',t:'Open Build, Power: build '+(am.n-pg-((S.bq&&S.bq.thermal)||0))+(((am.n-pg-((S.bq&&S.bq.thermal)||0))===1)?' Thermal Power Plant.':' Thermal Power Plants.'),a:'openBuild()'};
    try{if((S.hi||0)===1&&(S.day||0)<=14&&!S.hoff&&hn('farm')>hb('farm'))return {n:'>',t:'Open Build, Food: build '+(hn('farm')-hb('farm'))+' Farms.',a:'openBuild()'}}catch(x){}
    if(!(S.rdone>0)&&!S.rcur&&!S.rcur2)return {n:'>',t:'Start your first research.',a:'openResearch()'};
    return {n:'>',t:'All calm. Grow your economy.',a:'openTreasury()'};
  }catch(x){return null}
}
function paint(){
  try{
    var el=document.getElementById('next23');
    if(!el){el=document.createElement('div');el.id='next23';
      var w=document.getElementById('mapw')||document.getElementById('root')||document.body;
      w.appendChild(el)}
    var g=pick();
    if(!g){el.style.display='none';return}
    var html='<i>'+g.n+'</i><span><b>Next:</b> '+g.t+'</span>';
    if(el.dataset.k!==g.t){el.innerHTML=html;el.dataset.k=g.t;el.onclick=function(){try{eval(g.a)}catch(x){}}}
    el.style.display='flex';
  }catch(x){}
}
const _uh=updHUD;
updHUD=function(){var r=_uh.apply(this,arguments);try{paint()}catch(x){}return r};
setTimeout(paint,600);setInterval(paint,2000);
window.NEXT23={pick:pick,paint:paint};
if(location.hash==='#next23'){setTimeout(function(){
  var out={err:[],shown:0,text:'',tap:''};
  window.addEventListener('error',function(e){out.err.push(String(e.message))});
  try{
    S.name='T';S.pick=false;beginGame('EGY');closeModal();S.speed=0;
    S.res.food=0;
    paint();
    var el=document.getElementById('next23');
    out.shown=el&&el.style.display==='flex'?1:0;out.text=el?el.innerText:'';
    if(el){el.click();out.tap=document.querySelectorAll('.flr.full,.layer.full,#modal').length>0?1:0}
    closeModal();
  }catch(e){out.err.push(e.message)}
  console.log('NEXT23 '+JSON.stringify(out));
},1400)}
})();
