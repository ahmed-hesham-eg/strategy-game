import sys, os, time, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B, playable
GAME = os.path.abspath(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'index.html'))

MIX = ['Portugal','Turkey','Spain','France','Greece','Italy','Egypt','Saudi Arabia']

HITS = r"""(function(){var cv=document.getElementById('anim3');if(!cv)return JSON.stringify({err:'no canvas'});
 var cr=cv.getBoundingClientRect(),chips=window.__CHIPS3||[];
 function box(e){var r=e.getBoundingClientRect();return [r.left-cr.left,r.top-cr.top,r.right-cr.left,r.bottom-cr.top]}
 var flags=[].map.call(document.querySelectorAll('#ov g[data-i]>svg'),box);
 var names=[].map.call(document.querySelectorAll('#map text'),box);
 function nHit(b,l){var c=0;for(var i=0;i<l.length;i++){var r=l[i];if(b[0]<r[2]&&r[0]<b[2]&&b[1]<r[3]&&r[1]<b[3])c++}return c}
 var out=chips.map(function(c){var x0=c.lx-c.w/2,b=[x0,c.ly-11,x0+c.w,c.ly+3];
  return {l:c.l,box:[Math.round(x0),Math.round(c.ly-11),Math.round(x0+c.w),Math.round(c.ly+3)],
   anchor:[Math.round(c.ex),Math.round(c.ey)],disp:Math.round(Math.hypot(c.lx-c.ex,(c.ly-5)-c.ey)),
   flags:nHit(b,flags),names:nHit(b,names)}});
 var p=[];for(var i=0;i<out.length;i++)for(var j=i+1;j<out.length;j++){var a=out[i].box,b2=out[j].box;
  if(a[0]<b2[2]&&b2[0]<a[2]&&a[1]<b2[3]&&b2[1]<a[3])p.push([out[i].l,out[j].l])}
 var fw=[],fh=[];flags.forEach(function(f){fw.push(f[2]-f[0]);fh.push(f[3]-f[1])});
 fw.sort(function(a,b){return a-b});fh.sort(function(a,b){return a-b});
 var fa=0;flags.forEach(function(f){fa+=(f[2]-f[0])*(f[3]-f[1])});
 return JSON.stringify({chips:out,pairs:p,namesBoxes:names.length,flagBoxes:flags.length,
  flagW:Math.round(fw[Math.floor(fw.length/2)]*10)/10,flagH:Math.round(fh[Math.floor(fh.length/2)]*10)/10,
  flagCover:Math.round(100*fa/(cr.width*cr.height)),cw:Math.round(cr.width),ch:Math.round(cr.height)})})()"""

# how many country anchors sit inside another anchor's label-sized box, per zoom
SPACING = r"""(function(){var ks=[0.13,0.2,0.3,0.4,0.5,0.8,1.2,2.0,3.0],out=[];
 var ids=Object.keys(CD);var P=ids.map(function(i){var m=CD[i].m;return m?[m.cx,m.cy]:null});
 ks.forEach(function(k){var p=[];P.forEach(function(m){if(!m)return;p.push([V.x+m[0]*k,V.y+m[1]*k])});
  var near=0,min=1e9;for(var i=0;i<p.length;i++){var best=1e9;
   for(var j=0;j<p.length;j++){if(i===j)continue;var dx=Math.abs(p[i][0]-p[j][0]),dy=Math.abs(p[i][1]-p[j][1]);
    var d=Math.hypot(dx,dy);if(d<best)best=d;
    if(dx<85&&dy<18)near++;}
   if(best<min)min=best}
  out.push({k:k,n:p.length,near:near,minpx:Math.round(min*100)/100,pct:Math.round(1000*near/p.length)/10})});
 return JSON.stringify(out)})()"""

b = B(1600, 720, 1)
try:
    b.go('file://%s' % GAME, 8); time.sleep(1.3)
    playable(b)
    b.ev("(function(){closeModal();S.speed=0;return 1})()"); time.sleep(0.4)
    b.ev("(function(){V.k=0.13;V.x=0;V.y=0;clampV();measure();drawMap();return 1})()"); time.sleep(0.3)
    print('SPACING', b.ev(SPACING))

    # natural play: count how many pulses the game itself raises in 40 game days
    b.ev(r"""(function(){window.__NP=0;var _m=window.mapPulse3;window.mapPulse3=function(t){window.__NP++;window.__LAST=t;return _m.apply(this,arguments)};return 1})()""")
    t0=time.time()
    for i in range(40):
        b.ev("(function(){tickDay();return 1})()"); time.sleep(0.05)
    print('NATURAL ticks=40 wall=%.1fs pulses=%s last=%s chips=%s' % (time.time()-t0, b.ev("window.__NP"), b.ev("window.__LAST||''"), b.ev("(window.__CHIPS3||[]).length")))
    print('NAT', b.ev(HITS))
    b.shot('chips_natural_1600_k013')

    # seeded realistic mix at widest zoom
    b.ev("(function(){window.__CHIPS3=[];V.k=0.13;V.x=0;V.y=0;clampV();measure();drawMap();return 1})()"); time.sleep(0.3)
    b.ev("(function(){var N=%s;N.forEach(function(n,i){mapPulse3((i%%2?'News: ':'Trade: ')+n)});return 1})()" % json.dumps(MIX)); time.sleep(0.4)
    print('SEED', b.ev(HITS))
    b.shot('chips_seeded_1600_k013')
    # phone frame at the same zoom: rings only, by the W<900 rule already in the file
    b.view(390, 844, 3); time.sleep(0.8)
    b.ev("(function(){window.__CHIPS3=[];V.k=0.13;V.x=0;V.y=0;clampV();measure();drawMap();return 1})()"); time.sleep(0.3)
    b.ev("(function(){var N=%s;N.forEach(function(n,i){mapPulse3((i%%2?'News: ':'Trade: ')+n)});return 1})()" % json.dumps(MIX)); time.sleep(0.4)
    print('PHONE', b.ev(HITS))
    b.shot('chips_seeded_390_k013')
    print('LOGS', b.logs[:4])
finally:
    b.close()
