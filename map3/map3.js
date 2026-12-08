/*bld*/window.__B=(window.__B||[]);window.__B.push('map3.js@20261210900000');/*bld*/
/* lane 3 (living map): map3.js
   One canvas layer (#anim3) over the SVG map, pointer-events none. Draws: drifting clouds, day-night tint,
   lit city lights on the night side, war smoke, glowing borders (yours gold, enemies red), event pulses
   (news mentioning a country pings it on the map), sea sheen. Plus eased wheel zoom.
   Reads V, MW, MH, MAP, CD, S, MY. Respects Reduced effects (reduced60): then draws one still frame only. */
(function(){
'use strict';
var cv,cx,W=0,H=0,dpr=1,last=0,raf=0,t0=performance.now();
var LVL=0,slowT=0,lastRaf=0,ema=16,cloudSpr=null,clouds=[],parts=[],pulses=[],P2={},lights=null;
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
  /* clouds removed: the reference map has no cloud layer; these read as pale smudges in open sea */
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

/* ---- sea: land mask, wave glints, ambient ships ---- */
var MASK=null,MW3=720,MH3=352,glints=[],ships=[];
function buildMask(){
  if(MASK||typeof MAP==='undefined')return;
  var c=document.createElement('canvas');c.width=MW3;c.height=MH3;var g=c.getContext('2d');
  g.fillStyle='#000';g.fillRect(0,0,MW3,MH3);g.fillStyle='#fff';g.scale(.1,.1);
  for(var i=0;i<MAP.length;i++){try{g.fill(new Path2D(MAP[i].d))}catch(e){}}
  var d=g.getImageData?c.getContext('2d').getImageData(0,0,MW3,MH3).data:null;if(!d)return;
  MASK=new Uint8Array(MW3*MH3);for(var j=0;j<MASK.length;j++)MASK[j]=d[j*4]>100?1:0}
function isSea(x,y){if(!MASK)return false;var ix=Math.floor(x/10),iy=Math.floor(y/10);if(ix<0||iy<0||ix>=MW3||iy>=MH3)return false;
  for(var dx=-2;dx<=2;dx++)for(var dy=-2;dy<=2;dy++){var jx=ix+dx,jy=iy+dy;if(jx>=0&&jy>=0&&jx<MW3&&jy<MH3&&MASK[jy*MW3+jx])return false}return true}
function seaPoint(){var k=V.k,x0=Math.max(0,-V.x/k),x1=Math.min(7200,(W-V.x)/k),y0=Math.max(300,-V.y/k),y1=Math.min(3400,(H-V.y)/k);for(var t=0;t<60;t++){var x=rnd(x0,x1),y=rnd(y0,y1);if(isSea(x,y))return[x,y]}return null}
function spawnShip(){var p=seaPoint();if(!p)return;var a=rnd(0,6.28),len=rnd(90,200),dx=Math.cos(a),dy=Math.sin(a),ok=true;
  for(var s=0;s<=10;s++){if(!isSea(p[0]+dx*len*s/10,p[1]+dy*len*s/10)){ok=false;break}}
  if(ok)ships.push({x:p[0],y:p[1],dx:dx,dy:dy,l:0,len:len,sp:rnd(7,12),c:['#e8e0cc','#c0392b','#2b5d8a'][Math.floor(Math.random()*3)]})}
function drawSea(now,dt,k,still){
  if(!MASK){buildMask();return}
  if(k>2.4)return;
  if(!still){
    if(glints.length<70&&Math.random()<dt*40){var p=seaPoint();if(p)glints.push({x:p[0],y:p[1],t:0,life:rnd(1.2,2.6),w:rnd(8,18)})}
    if(ships.length<6&&Math.random()<dt*1.2)spawnShip()}
  for(var i=glints.length-1;i>=0;i--){var gl=glints[i];gl.t+=dt;if(gl.t>gl.life){glints.splice(i,1);continue}
    var sx=V.x+gl.x*k,sy=V.y+gl.y*k;if(sx<-20||sx>W+20||sy<-20||sy>H+20)continue;var u=gl.t/gl.life,a=Math.sin(u*Math.PI)*.5,w=gl.w*Math.min(1.6,Math.max(.6,k*1.4));
    cx.strokeStyle='rgba(235,248,255,'+a.toFixed(3)+')';cx.lineWidth=1.6;cx.beginPath();cx.moveTo(sx-w/2,sy);cx.quadraticCurveTo(sx-w/4,sy-2,sx,sy);cx.quadraticCurveTo(sx+w/4,sy+2,sx+w/2,sy);cx.stroke()}
  for(var j=ships.length-1;j>=0;j--){var sh=ships[j];if(!still)sh.l+=sh.sp*dt;if(sh.l>sh.len){ships.splice(j,1);continue}
    var px=sh.x+sh.dx*sh.l,py=sh.y+sh.dy*sh.l,sx2=V.x+px*k,sy2=V.y+py*k;if(sx2<-30||sx2>W+30||sy2<-30||sy2>H+30)continue;
    var fade=Math.min(1,sh.l/20,(sh.len-sh.l)/20),sc=Math.min(1.8,Math.max(.7,k*1.3)),ang=Math.atan2(sh.dy,sh.dx);
    cx.save();cx.globalAlpha=fade;cx.translate(sx2,sy2);cx.scale(sc,sc);
    cx.strokeStyle='rgba(255,255,255,.55)';cx.lineWidth=1.4;cx.beginPath();cx.moveTo(-sh.dx*6,-sh.dy*6);cx.lineTo(-sh.dx*22,-sh.dy*22);cx.stroke();
    cx.rotate(ang);cx.fillStyle='#2a1c10';cx.beginPath();cx.moveTo(-6,-2.6);cx.lineTo(6,-2.6);cx.lineTo(8,0);cx.lineTo(6,2.6);cx.lineTo(-6,2.6);cx.closePath();cx.fill();
    cx.fillStyle=sh.c;cx.fillRect(-3,-1.6,5,3.2);cx.restore()}
  cx.globalAlpha=1}
function draw(now){
  if(!cv||!W||!MY||typeof S==='undefined'||!S)return;
  /* MA3 parity switch: the decorative layers paint by default, exactly as the shipped build does
     (day-night tint, sea glints, ships, news pings, border glow, war smoke, city lights, sheen).
     Set window.MA3PURE=false in a parity harness to compare a still against MA 3 without them. */
  if(window.MA3PURE===false){cx.setTransform(dpr,0,0,dpr,0,0);cx.clearRect(0,0,W,H);return}
  var dt=Math.min(.1,(now-last)/1000||0);last=now;var k=V.k,still=red();
  cx.setTransform(dpr,0,0,dpr,0,0);cx.clearRect(0,0,W,H);
  var sl=sunLon(now);
  var ng=cx.createLinearGradient(0,0,W,0),any=0;for(var x=0;x<=W;x+=24){var lon=(x-V.x)/k/20-180;var a=night(lon,sl)*.1;if(a>.01)any=1;ng.addColorStop(Math.min(1,x/W),'rgba(6,16,46,'+a.toFixed(3)+')')}
  if(any){cx.fillStyle=ng;cx.fillRect(0,0,W,H)}
  if(!still&&LVL<1){var bx=((now/40)%(W+400))-200;var gr=cx.createLinearGradient(bx,0,bx+260,H);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.5,'rgba(190,225,255,.05)');gr.addColorStop(1,'rgba(255,255,255,0)');cx.fillStyle=gr;cx.fillRect(0,0,W,H)}
  if(LVL<1)drawSea(now,dt,k,still);
  var pu=.5+.5*Math.sin(now/600);
  function glow(i,col){var p=path(i);if(!p)return;cx.save();cx.translate(V.x,V.y);cx.scale(k,k);cx.lineJoin='round';
    cx.strokeStyle=col;cx.globalAlpha=.16+.12*pu;cx.lineWidth=9/k;cx.stroke(p);cx.globalAlpha=.3+.2*pu;cx.lineWidth=4.5/k;cx.stroke(p);cx.globalAlpha=.9;cx.lineWidth=1.6/k;cx.stroke(p);cx.restore()}
  if(!S.pick){glow(MY,'#ffd466');warList().forEach(function(i){glow(i,'#ff4a3a')})}
  if(k<1.7&&LVL<1){for(var c=0;c<clouds.length;c++){var cl=clouds[c];if(!still)cl.x=(cl.x+cl.v*dt*6)%7600;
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
  if(S.pick)pulses.length=0;
  var placed=[];
  for(var e=0;e<pulses.length;e++){var ev=pulses[e];var age=Math.max(0,(now-ev.t)/1000);if(age>6){pulses.splice(e,1);e--;continue}
    var ex=V.x+ev.x*k,ey=V.y+ev.y*k;if(ex<-40||ex>W+40||ey<-40||ey>H+40)continue;
    for(var ring=0;ring<3;ring++){var u2=((age*.55+ring/3)%1);cx.strokeStyle=ev.c;cx.globalAlpha=(1-u2)*Math.min(1,(6-age))*.9;cx.lineWidth=2;cx.beginPath();cx.arc(ex,ey,6+u2*26,0,7);cx.stroke()}
    cx.globalAlpha=Math.min(1,6-age);cx.fillStyle=ev.c;cx.beginPath();cx.arc(ex,ey,4,0,7);cx.fill();cx.strokeStyle='#fff';cx.lineWidth=1.2;cx.stroke();
    /* The ring, its dot and its colour are the mark: they stay at every width and every camera. The chip
       is the words, and words are a zoomed-in layer on this map - ctryGate is the camera where the country
       names come on. So the chip text obeys that same gate instead of a width of its own: below it the
       pulse keeps the mark and the words stay in the ticker, which carried the sentence that raised it. */
    if(W<900||!chipWord3(k)){cx.globalAlpha=1;continue}
    cx.font='700 11px system-ui,sans-serif';cx.textAlign='center';var lw=cx.measureText(ev.l).width,ly=ey-14,sdir=(ey-14<76)?1:-1,lx=Math.max(lw/2+50,Math.min(W-lw/2-50,ex));for(var tr=0;tr<6;tr++){var hit=0;for(var pl=0;pl<placed.length;pl++){var o=placed[pl];if(Math.abs(o.x-lx)<(o.w+lw)/2+4&&Math.abs(o.y-ly)<18){hit=1;break}}if(!hit)break;ly+=sdir*18}placed.push({x:lx,y:ly,w:lw});if(ly<44)ly=44;if(ly>H-8)ly=H-8;ly=avoid3(lx,ly,lw,cv);ly=names3(lx,ly,lw,cv,now,placed);placed[placed.length-1].y=ly;cx.lineWidth=3;cx.strokeStyle='rgba(0,0,0,.7)';cx.strokeText(ev.l,lx,ly);cx.fillStyle='#fff';cx.fillText(ev.l,lx,ly);cx.globalAlpha=1}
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
function isAr3(){try{var d=document.documentElement;if(typeof PREF22!=='undefined'&&PREF22&&PREF22.lang==='ar')return true;if(/^ar/i.test(d.lang||''))return true;if(d.classList.contains('ar'))return true;if((d.dir||'').toLowerCase()==='rtl')return true}catch(e){}return false}
var ARN3={};
function arl3(k,iso,nm){return k+': '+nm}
/* chipWord3(k): whether a pulse may spell its event in words at this camera. The mark (ring, dot, colour)
   is not gated. The words take the country-name gate, ctryGate, rather than a width of their own, so the
   chip cannot outlive the map's own vocabulary: where the map has no place names, the pulse has no chip
   and the ticker carries the words. Returns true if ctryGate is unavailable so the chip degrades to the
   old width-only rule rather than vanishing; the gate test asserts the real condition either way. */
function chipWord3(k){try{return typeof ctryGate==='function'?k>=ctryGate():true}catch(e){return true}}
function avoid3(lx,ly,lw,c){try{var cr=c.getBoundingClientRect(),ids=['flagbtn','avatarw','nav'];for(var q=0;q<ids.length;q++){var el=document.getElementById(ids[q]);if(!el)continue;var r=el.getBoundingClientRect();if(!r.width)continue;var L=r.left-cr.left-4,R=r.right-cr.left+4,T=r.top-cr.top-4,B=r.bottom-cr.top+4;if(lx+lw/2>L&&lx-lw/2<R&&ly+4>T&&ly-12<B){ly=(q===2)?T-2:B+14}}if(ly>H-8)ly=H-8;}catch(e){}return ly}
var NR3=null,NR3t=0;
function names3(lx,ly,lw,c,now,placed){try{if(!NR3||now-NR3t>300){NR3t=now;NR3=[];var cr0=c.getBoundingClientRect();document.querySelectorAll('#map text').forEach(function(t){var r=t.getBoundingClientRect();if(r.width>2&&r.height>2)NR3.push([r.left-cr0.left,r.top-cr0.top,r.right-cr0.left,r.bottom-cr0.top])})}
 function hit(y){for(var i=0;i<NR3.length;i++){var r=NR3[i];if(lx+lw/2>r[0]-2&&lx-lw/2<r[2]+2&&y+3>r[1]&&y-11<r[3])return 1}for(var j=0;j<placed.length-1;j++){var o=placed[j];if(Math.abs(o.x-lx)<(o.w+lw)/2+4&&Math.abs(o.y-y)<18)return 1}return 0}
 if(!hit(ly))return ly;for(var d=1;d<=6;d++){var up=ly-d*10,dn=ly+d*10;if(up>=44&&!hit(up))return up;if(dn<=H-8&&!hit(dn))return dn}}catch(e){}return ly}
function addPulse(text){
  try{var seen={},N=names(),tl=text,found=0;
    for(var i=0;i<N.length&&found<2;i++){if(tl.indexOf(N[i][0])>=0&&!seen[N[i][1]]){seen[N[i][1]]=1;var m=CD[N[i][1]].m;if(!m)continue;var kk=kind(text);
      var lbl=arl3(kk[1],N[i][1],CD[N[i][1]].name),dup=0;for(var d=0;d<pulses.length;d++){if(pulses[d].i===N[i][1]){pulses[d].t=performance.now();dup=1;break}}if(!dup)pulses.push({x:m.cx,y:m.cy,t:performance.now(),c:kk[0],k:kk[1],i:N[i][1],n:CD[N[i][1]].name,get l(){return arl3(this.k,this.i,this.n)}});found++;tl=tl.split(N[i][0]).join('')}}
    while(pulses.length>8)pulses.shift();
    if(red()&&found)draw(performance.now())}catch(e){window.ERR3=''+e}}
window.mapPulse3=addPulse;
function hook(){
  if(typeof wnews==='function'&&!wnews.m3){var _w=wnews;wnews=function(t){var r=_w.apply(this,arguments);addPulse(''+t);return r};wnews.m3=1}
  if(typeof note==='function'&&!note.m3){var _n=note;note=function(t){var r=_n.apply(this,arguments);addPulse(''+t);return r};note.m3=1}
  if(typeof paintMap==='function'&&!paintMap.m3){var _p=paintMap;paintMap=function(){var r=_p.apply(this,arguments);if(red())draw(performance.now());return r};paintMap.m3=1}}
function easeWheel(){
  var m=document.getElementById('map');if(!m||m.m3)return;m.m3=1;var tk=null,px=0,py=0,run=0;
  m.addEventListener('wheel',function(e){e.preventDefault();e.stopImmediatePropagation();/* perf: while a pan/pinch gesture is open the map layer carries a CSS matrix, so its live rect is not the frame the pointer maths wants. */var r=window.gestRect?window.gestRect(m):m.getBoundingClientRect();px=e.clientX-r.left;py=e.clientY-r.top;
    tk=Math.max(.13,Math.min(3.2,(tk||V.k)*(e.deltaY<0?1.15:1/1.15)));
    if(red()){zoomAt(px,py,tk/V.k);tk=null;return}
    if(!run){run=1;(function step(){if(tk==null){run=0;return}var d=tk/V.k;if(Math.abs(d-1)<.004){zoomAt(px,py,d);tk=null;run=0;return}zoomAt(px,py,Math.pow(d,.22));requestAnimationFrame(step)})()}},{passive:false,capture:true})}
function loop(now){raf=requestAnimationFrame(loop);if(document.hidden||red()){lastRaf=0;return}
  var d=lastRaf?now-lastRaf:16;lastRaf=now;if(d<400)ema=ema*.9+d*.1;
  /* adaptive throttle: if frames stay slow for 2 seconds, drop the costly layers */
  if(ema>(LVL?70:45)){slowT+=d;if(slowT>2000&&LVL<2){LVL++;slowT=0;ema=16;if(LVL>=1){glints.length=0;ships.length=0}}}else slowT=Math.max(0,slowT-d);
  if(now-last<(LVL>=2?66:33))return;draw(now)}
function boot(){try{if(typeof MAP!=='undefined'&&typeof CD!=='undefined'&&typeof V!=='undefined'&&setup()){resize();hook();easeWheel();if(!raf)raf=requestAnimationFrame(loop)}}catch(e){window.ERR3=''+e}}
window.addEventListener('resize',function(){resize()});
setInterval(function(){boot();resize();hook()},1000);boot();
window.map3t=function(ms){var k=V.k;pulses.push({x:(W/2-V.x)/k,y:(H/2-V.y)/k,t:performance.now()+ms,l:'gate',c:'#ff4a3a'});return pulses.length};
window.map3=function(){return{lvl:LVL,ema:Math.round(ema),mask:!!MASK,glints:glints.length,ships:ships.length,pulses:pulses.length,parts:parts.length,clouds:clouds.length,w:W,h:H,err:window.ERR3||null}};
})();
