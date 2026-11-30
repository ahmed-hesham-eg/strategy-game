/* grow25.js (2.5): visible growth - my buildings as small icons on my country with a light
   pulse and smoke, gently waving flag pins. (Ships along trade routes already run in routesSvg/rtStep.) */
(function(){
const st=document.createElement('style');
st.textContent=
 '#g25h{position:absolute;inset:0;pointer-events:none;z-index:18;overflow:hidden}'
+'.b25{position:absolute;width:19px;height:19px;margin:-9.5px 0 0 -9.5px;border-radius:50%;'
+'background:radial-gradient(circle at 34% 28%,#fff6d8,#e8c98a 55%,#b98f3f);border:1px solid #5e3f0e;'
+'box-shadow:0 1px 2px #0006,inset 0 1px 0 #fffbe8;display:flex;align-items:center;justify-content:center;'
+'animation:b25p 2.6s ease-in-out infinite}'
+'@keyframes b25p{0%,100%{box-shadow:0 1px 2px #0006,inset 0 1px 0 #fffbe8,0 0 0 0 #ffe9a800}50%{box-shadow:0 1px 2px #0006,inset 0 1px 0 #fffbe8,0 0 0 3px #ffe9a866}}'
+'.b25 svg{width:12px;height:12px;color:#3a2708}'
+'.b25 .sm{position:absolute;left:6px;top:-4px;width:4px;height:4px;border-radius:50%;background:#fff;opacity:0;animation:sm25 3.4s linear infinite}'
+'.b25 .sm.b{left:10px;animation-delay:1.2s}'
+'@keyframes sm25{0%{opacity:0;transform:translateY(0) scale(.7)}18%{opacity:.5}70%{opacity:.24}100%{opacity:0;transform:translateY(-10px) scale(1.6)}}'
+'#ov g[data-i]>svg{transform-box:fill-box;transform-origin:0% 60%;animation:wv25 6s ease-in-out infinite}'
+'@keyframes wv25{0%,100%{transform:skewY(0deg) scaleX(1)}30%{transform:skewY(-1.6deg) scaleX(.99)}60%{transform:skewY(1.6deg) scaleX(.99)}}'
+'@media (prefers-reduced-motion:reduce){#ov g[data-i]>svg,.b25,.b25 .sm{animation:none}}';
document.head.appendChild(st);

const ICN25={farm:'food',thermal:'bolt',hydro:'bolt',nuclear:'bolt',alt:'bolt',factory:'gear',bakery:'food',mill:'food',bank:'coin',port:'tradeship',shipyard:'tradeship',rail:'tradeship',lab:'gear',barracks:'helmet',airbase:'helmet',embassy:'tradeship'};

function layer(){
  let d=document.getElementById('g25h');
  if(!d){const w=document.getElementById('mapw')||document.body;d=document.createElement('div');d.id='g25h';w.appendChild(d)}
  return d;
}
/* points inside my country, tested against its real shape */
function pts(){
  const out=[];try{
    const m=CD[MY].m,cx=m.cx,cy=m.cy,rad=Math.max(7,Math.min(m.w,m.h)*.3);
    const P=(window.P2D&&window.P2D[MY])||null,cvx=window.CVX;
    const inside=(x,y)=>{try{return !P||!cvx||cvx.isPointInPath(P,x,y,'evenodd')}catch(e){return true}};
    [[0,1],[.8,.8],[-.8,.8],[0,1.7],[1.6,.5],[-1.6,.5],[1.1,1.3],[-1.1,1.3],[0,2.4]].forEach(function(o){
      const x=cx+o[0]*rad,y=cy+o[1]*rad;if(inside(x,y))out.push([x,y])});
    if(!out.length)out.push([cx,cy]);
  }catch(e){}
  return out;
}
function topBuildings(n){
  const a=[];try{const b=S.bcnt||{};Object.keys(b).forEach(function(id){const c=b[id]||0;if(c>0)a.push([id,c])});
    a.sort(function(p,q){return q[1]-p[1]})}catch(e){}
  return a.slice(0,n);
}
function paint(){
  try{
    const d=layer();
    if(!MY||S.pick||S.over){d.innerHTML='';return}
    const list=topBuildings(4);if(!list.length){d.innerHTML='';return}
    const ps=pts();if(!ps.length){d.innerHTML='';return}
    const k=V.k;let h='';
    list.forEach(function(it,i){
      const p=ps[Math.min(i,ps.length-1)];
      const sx=V.x+p[0]*k,sy=V.y+p[1]*k;
      if(sx<-30||sx>MW+30||sy<-30||sy>MH+30)return;
      const em=ICN25[it[0]]||'gear';
      h+='<div class="b25" style="left:'+sx.toFixed(1)+'px;top:'+sy.toFixed(1)+'px">'
        +'<i class="sm"></i><i class="sm b"></i>'
        +'<svg viewBox="0 0 32 32">'+(ICONS[em]||ICONS.gear||'')+'</svg></div>';
    });
    d.innerHTML=h;
  }catch(e){}
}
const _pm=paintMap;
paintMap=function(){const r=_pm.apply(this,arguments);try{paint()}catch(e){}return r};
window.GROW25={paint:paint,pts:pts,top:topBuildings};

if(location.hash==='#grow25'){setTimeout(function(){
  var out={err:[],icons:0,smoke:0,pts:0,tops:0,flagAnim:'none',onscreen:0};
  window.addEventListener('error',function(e){out.err.push(String(e.message))});
  try{
    S.name='T';S.pick=false;beginGame('EGY');closeModal();S.hoff=1;S.coins=5e6;
    S.bcnt=S.bcnt||{};S.bcnt.farm=4;S.bcnt.thermal=2;S.bcnt.factory=1;S.bcnt.bank=1;
    V.k=.8;centerOn('EGY',.8);drawMap();
    setTimeout(function(){
      try{
        out.pts=pts().length;out.tops=topBuildings(4).length;
        out.icons=document.querySelectorAll('#g25h .b25').length;
        out.smoke=document.querySelectorAll('#g25h .sm').length;
        var el=document.querySelector('#g25h .b25');
        if(el){const r=el.getBoundingClientRect();out.onscreen=(r.width>4&&r.top>30&&r.top<MH+30)?1:0}
        var f=document.querySelector('#ov g[data-i]>svg');
        out.flagAnim=f?getComputedStyle(f).animationName:'none';
        console.log('GROW25 '+JSON.stringify(out));
      }catch(e){out.err.push(e.message);console.log('GROW25 '+JSON.stringify(out))}
    },400);
  }catch(e){out.err.push(e.message);console.log('GROW25 '+JSON.stringify(out))}
},1400)}
})();
