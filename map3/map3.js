/* lane 3 (living map): map3.js
   One canvas layer (#anim3) over the SVG map, pointer-events none. Draws: drifting clouds, day-night tint,
   lit city lights on the night side, war smoke, glowing borders (yours gold, enemies red), event pulses
   (news mentioning a country pings it on the map), sea sheen. Plus eased wheel zoom.
   Reads V, MW, MH, MAP, CD, S, MY. Respects Reduced effects (reduced60): then draws one still frame only. */
(function(){
'use strict';
var cv,cx,W=0,H=0,dpr=1,last=0,raf=0,t0=performance.now();
var cloudSpr=null,clouds=[],parts=[],pulses=[],P2={},lights=null;
function red(){try{return !!(window.reduced60&&reduced60())}catch(e){return false}}
function rnd(a,b){return a+Math.random()*(b-a)}
function setup(){
  var w=document.getElementById('mapw');if(!w)return false;if(cv)return true;
  cv=document.createElement('canvas');cv.id='anim3';
  cv.style.cssText='position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:3';
  var svg=document.getElementById('map');w.insertBefore(cv,svg&&svg.nextSibling);
  cx=cv.getContext('2d');
  var c=document.createElement('canvas');c.width=320;c.height=160;var g=c.getContext('2d');
  for(var i=0;i<9;i++){var x=60+Math.random()*200,y=50+Math.random()*60,r=30+Math.random()*34;
    var gr=g.createRadialGradient(x,y,2,x,y,r);gr.addColorStop(0,'rgba(255,255,255,.85)');gr.addColorStop(1,'rgba(255,255,255,0)');
    g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
  cloudSpr=c;
  for(var j=0;j<16;j++)clouds.push({x:rnd(0,7200),y:rnd(200,3300),s:rnd(.8,2.2),v:rnd(.6,1.6),a:rnd(.14,.3)});
  resize();return true}
function resize(){
  var w=document.getElementById('mapw');if(!w||!cv)return;
  var r=w.getBoundingClientRect();dpr=Math.min(1.5,window.devicePixelRatio||1);
  W=Math.round(r.width);H=Math.round(r.height);
  if(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(H*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr)}}
function night(lon,sunLon){var d=Math.abs(((lon-sunLon+540)%360)-180);var u=Math.max(0,Math.min(1,(d-70)/40));return u*u*(3-2*u)}
function sunLon(now){if(window.SUN3!=null)return window.SUN3;return 180-(((now-t0)/360000+.23)%1)*360}
function cityList(){
  if(lights)return lights;lights=[];
  try{for(var i in CD){var m=CD[i].m;if(!m||m.cx==null)continue;var pop=CD[i].pop||1e6;
    lights.push({i:i,x:m.cx,y:m.cy,b:Math.max(.35,Math.min(1,Math.log10(pop)/9)),ph:Math.random()*6,lon:m.cx/20-180})}}catch(e){}
  return lights}
function warList(){var o=[];try{((S.w47&&S.w47.wars)||[]).forEach(function(r){if(CD[r.e]&&CD[r.e].m)o.push(r.e)})}catch(e){}return o}
function path(i){if(P2[i])return P2[i];var m=null;for(var k=0;k<MAP.length;k++)if(MAP[k].id===i){m=MAP[k];break}
  return P2[i]=m?new Path2D(m.d):null}
function draw(now){
  if(!cv||!W||!MY||typeof S==='undefined'||!S)return;
  var dt=Math.min(.1,(now-last)/1000||0);last=now;var k=V.k,still=red();
  cx.setTransform(dpr,0,0,dpr,0,0);cx.clearRect(0,0,W,H);
  var sl=sunLon(now);
  var ng=cx.createLinearGradient(0,0,W,0),any=0;for(var x=0;x<=W;x+=24){var lon=(x-V.x)/k/20-180;var a=night(lon,sl)*.34;if(a>.01)any=1;ng.addColorStop(Math.min(1,x/W),'rgba(4,10,38,'+a.toFixed(3)+')')}
  if(any){cx.fillStyle=ng;cx.fillRect(0,0,W,H)}
  if(!still){var bx=((now/40)%(W+400))-200;var gr=cx.createLinearGradient(bx,0,bx+260,H);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.5,'rgba(190,225,255,.05)');gr.addColorStop(1,'rgba(255,255,255,0)');cx.fillStyle=gr;cx.fillRect(0,0,W,H)}
  var pu=.5+.5*Math.sin(now/600);
  function glow(i,col){var p=path(i);if(!p)return;cx.save();cx.translate(V.x,V.y);cx.scale(k,k);cx.lineJoin='round';
    cx.strokeStyle=col;cx.globalAlpha=.16+.12*pu;cx.lineWidth=9/k;cx.stroke(p);cx.globalAlpha=.3+.2*pu;cx.lineWidth=4.5/k;cx.stroke(p);cx.globalAlpha=.9;cx.lineWidth=1.6/k;cx.stroke(p);cx.restore()}
  if(!S.pick){glow(MY,'#ffd466');warList().forEach(function(i){glow(i,'#ff4a3a')})}
  if(k<1.7){for(var c=0;c<clouds.length;c++){var cl=clouds[c];if(!still)cl.x=(cl.x+cl.v*dt*6)%7600;
    var sx=V.x+(cl.x-200)*k,sy=V.y+cl.y*k,w=320*cl.s*k*.9,h=w/2;if(sx>W||sy>H||sx+w<0||sy+h<0)continue;
    cx.globalAlpha=cl.a*(k<1.2?1:(1.7-k)/.5);cx.drawImage(cloudSpr,sx,sy,w,h)}cx.globalAlpha=1}
  var L=cityList(),n=0;for(var q=0;q<L.length&&n<160;q++){var li=L[q];var sx2=V.x+li.x*k,sy2=V.y+li.y*k;if(sx2<-8||sx2>W+8||sy2<-8||sy2>H+8)continue;
    var nt=night(li.lon,sl);if(nt<.15)continue;n++;var tw=still?1:.75+.25*Math.sin(now/500+li.ph);var r=(1.6+li.b*2.4)*Math.min(1.6,Math.max(.8,k*1.2));
    var g2=cx.createRadialGradient(sx2,sy2,0,sx2,sy2,r*3.2);g2.addColorStop(0,'rgba(255,224,140,'+(.95*nt*tw*li.b).toFixed(3)+')');g2.addColorStop(1,'rgba(255,190,80,0)');cx.fillStyle=g2;cx.fillRect(sx2-r*3.2,sy2-r*3.2,r*6.4,r*6.4)}
  if(!still){warList().forEach(function(i){if(Math.random()<dt*7&&parts.length<90){var m=CD[i].m;parts.push({x:m.cx+rnd(-10,10),y:m.cy+rnd(-6,6),l:0,life:rnd(2.5,4.5),dx:rnd(-.5,.5),sz:rnd(5,9)})}})}
  if(still)parts.length=0;
  for(var p=parts.length-1;p>=0;p--){var pt=parts[p];pt.l+=dt;if(pt.l>pt.life){parts.splice(p,1);continue}pt.y-=dt*14;pt.x+=pt.dx*dt*10;var u=pt.l/pt.life;
    var px=V.x+pt.x*k,py=V.y+pt.y*k,rr=(pt.sz+u*10)*Math.max(.7,Math.min(1.8,k*1.5));var g3=cx.createRadialGradient(px,py,0,px,py,rr);
    g3.addColorStop(0,'rgba(60,50,45,'+(.5*(1-u)).toFixed(3)+')');g3.addColorStop(1,'rgba(60,50,45,0)');cx.fillStyle=g3;cx.fillRect(px-rr,py-rr,rr*2,rr*2)}
  for(var e=pulses.length-1;e>=0;e--){var ev=pulses[e];var age=(now-ev.t)/1000;if(age>6){pulses.splice(e,1);continue}
    var ex=V.x+ev.x*k,ey=V.y+ev.y*k;if(ex<-40||ex>W+40||ey<-40||ey>H+40)continue;
    for(var ring=0;ring<3;ring++){var u2=((age*.55+ring/3)%1);cx.strokeStyle=ev.c;cx.globalAlpha=(1-u2)*Math.min(1,(6-age))*.9;cx.lineWidth=2;cx.beginPath();cx.arc(ex,ey,6+u2*26,0,7);cx.stroke()}
    cx.globalAlpha=Math.min(1,6-age);cx.fillStyle=ev.c;cx.beginPath();cx.arc(ex,ey,4,0,7);cx.fill();cx.strokeStyle='#fff';cx.lineWidth=1.2;cx.stroke();
    cx.font='700 11px system-ui,sans-serif';cx.textAlign='center';cx.lineWidth=3;cx.strokeStyle='rgba(0,0,0,.7)';cx.strokeText(ev.l,ex,ey-14);cx.fillStyle='#fff';cx.fillText(ev.l,ex,ey-14);cx.globalAlpha=1}
}
var NAMES=null;
function names(){if(NAMES)return NAMES;NAMES=[];for(var i in CD){var n=CD[i].name;if(n&&n.length>3)NAMES.push([n,i])}NAMES.sort(function(a,b){return b[0].length-a[0].length});return NAMES}
function kind(t){t=t.toLowerCase();
  if(/war|attack|battle|invad|troops|army|missile|nuclear/.test(t))return['#ff4a3a','War'];
  if(/sanction|embargo|boycott/.test(t))return['#ff9a3a','Sanction'];
  if(/earthquake|flood|drought|storm|fire|epidemic|plague|disaster|famine/.test(t))return['#5ac8ff','Disaster'];
  if(/ally|alliance|treaty|peace|pact|summit/.test(t))return['#7ee07e','Diplomacy'];
  if(/sell|trade|export|import|contract|deal/.test(t))return['#ffe27a','Trade'];
  if(/revolt|protest|unrest|coup|riot/.test(t))return['#ff7ad8','Unrest'];
  return['#ffffff','News']}
function addPulse(text){
  try{var seen={},N=names(),tl=text,found=0;
    for(var i=0;i<N.length&&found<2;i++){if(tl.indexOf(N[i][0])>=0&&!seen[N[i][1]]){seen[N[i][1]]=1;var m=CD[N[i][1]].m;if(!m)continue;var kk=kind(text);
      pulses.push({x:m.cx,y:m.cy,t:performance.now(),c:kk[0],l:kk[1]+': '+CD[N[i][1]].name});found++;tl=tl.split(N[i][0]).join('')}}
    while(pulses.length>8)pulses.shift();
    if(red()&&found)draw(performance.now())}catch(e){window.ERR3=''+e}}
window.mapPulse3=addPulse;
function hook(){
  if(typeof wnews==='function'&&!wnews.m3){var _w=wnews;wnews=function(t){var r=_w.apply(this,arguments);addPulse(''+t);return r};wnews.m3=1}
  if(typeof note==='function'&&!note.m3){var _n=note;note=function(t){var r=_n.apply(this,arguments);addPulse(''+t);return r};note.m3=1}
  if(typeof paintMap==='function'&&!paintMap.m3){var _p=paintMap;paintMap=function(){var r=_p.apply(this,arguments);if(red())draw(performance.now());return r};paintMap.m3=1}}
function easeWheel(){
  var m=document.getElementById('map');if(!m||m.m3)return;m.m3=1;var tk=null,px=0,py=0,run=0;
  m.addEventListener('wheel',function(e){e.preventDefault();e.stopImmediatePropagation();var r=m.getBoundingClientRect();px=e.clientX-r.left;py=e.clientY-r.top;
    tk=Math.max(.13,Math.min(3.2,(tk||V.k)*(e.deltaY<0?1.15:1/1.15)));
    if(red()){zoomAt(px,py,tk/V.k);tk=null;return}
    if(!run){run=1;(function step(){if(tk==null){run=0;return}var d=tk/V.k;if(Math.abs(d-1)<.004){zoomAt(px,py,d);tk=null;run=0;return}zoomAt(px,py,Math.pow(d,.22));requestAnimationFrame(step)})()}},{passive:false,capture:true})}
function loop(now){raf=requestAnimationFrame(loop);if(document.hidden||red())return;if(now-last<33)return;draw(now)}
function boot(){try{if(typeof MAP!=='undefined'&&typeof CD!=='undefined'&&typeof V!=='undefined'&&setup()){resize();hook();easeWheel();if(!raf)raf=requestAnimationFrame(loop)}}catch(e){window.ERR3=''+e}}
window.addEventListener('resize',function(){resize()});
setInterval(function(){boot();resize();hook()},1000);boot();
window.map3=function(){return{pulses:pulses.length,parts:parts.length,clouds:clouds.length,w:W,h:H,err:window.ERR3||null}};
})();
