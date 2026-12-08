import sys, os, time, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B, playable

GAME = os.path.abspath(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'index.html'))

SPACING = r"""(function(){var out={};[0.13,0.2,0.3,0.4,0.5].forEach(function(k){
 var P=[];for(var i in CD){var m=CD[i].m;if(m&&m.cx!=null)P.push([i,m.cx*k,m.cy*k])}
 var mind=1e9,minp='',near=0;
 for(var a=0;a<P.length;a++){var cnt=0;for(var b=0;b<P.length;b++){if(a===b)continue;var dx=Math.abs(P[a][1]-P[b][1]),dy=Math.abs(P[a][2]-P[b][2]);var d=Math.sqrt(dx*dx+dy*dy);
   if(d<mind){mind=d;minp=P[a][0]+'/'+P[b][0]}
   if(dx<85&&dy<18)cnt++}
  if(cnt)near++}
 out[k]={min:Math.round(mind*10)/10,pair:minp,near:near,n:P.length}});
 var names=document.querySelectorAll('#map text').length,flags=document.querySelectorAll('#ov g[data-i]>svg').length;
 return JSON.stringify({spacing:out,names:names,flags:flags})})()"""

HITS = r"""(function(){var cv=document.getElementById('anim3');if(!cv)return JSON.stringify({err:'no canvas'});
 var cr=cv.getBoundingClientRect(),chips=window.__CHIPS3||[];
 function box(e){var r=e.getBoundingClientRect();return [r.left-cr.left,r.top-cr.top,r.right-cr.left,r.bottom-cr.top]}
 var names=[].map.call(document.querySelectorAll('#map text'),box);
 var flags=[].map.call(document.querySelectorAll('#ov g[data-i]>svg'),box);
 function hit(b,l){for(var i=0;i<l.length;i++){var r=l[i];if(b[0]<r[2]&&r[0]<b[2]&&b[1]<r[3]&&r[1]<b[3])return 1}return 0}
 var out=chips.map(function(c){var x0=c.lx-c.w/2,b=[x0,c.ly-11,x0+c.w,c.ly+3];
  return {l:c.l,x0:Math.round(x0),x1:Math.round(x0+c.w),y0:Math.round(c.ly-11),y1:Math.round(c.ly+3),
   name:hit(b,names),flag:hit(b,flags)}});
 var p=[];for(var i=0;i<out.length;i++)for(var j=i+1;j<out.length;j++){var a=out[i],b2=out[j];
  if(a.x0<b2.x1&&b2.x0<a.x1&&a.y0<b2.y1&&b2.y0<a.y1)p.push([a.l,b2.l])}
 return JSON.stringify({chips:out,pairs:p,namesBoxes:names.length,flagBoxes:flags.length})})()"""

TIGHT = ['Portugal', 'Spain', 'France', 'Belgium', 'Netherlands', 'Switzerland', 'Italy', 'Germany']
PILE = ['Portugal', 'Turkey', 'Spain', 'France', 'Greece', 'Italy', 'Egypt', 'Saudi Arabia']

b = B(1600, 720, 1)
try:
    b.go('file://%s' % GAME, 8)
    time.sleep(1.3)
    playable(b)
    b.ev("(function(){closeModal();S.speed=0;return 1})()")
    time.sleep(0.4)
    print('SPACING', b.ev(SPACING))
    b.ev("(function(){for(var i=0;i<45;i++)tickDay();return 1})()")
    time.sleep(0.5)
    print('NATURAL', b.ev(HITS))
    b.ev("(function(){V.k=0.13;V.x=0;V.y=0;clampV();measure();drawMap();return 1})()")
    time.sleep(0.4)
    for nm, seed in (('tight', TIGHT), ('pile', PILE)):
        b.ev("(function(){var N=%s;N.forEach(function(n,i){mapPulse3((i%%2?'News: ':'Trade: ')+n)});return 1})()" % json.dumps(seed))
        time.sleep(0.5)
        print(nm.upper(), b.ev(HITS))
        b.ev("(function(){window.__CHIPS3=[];return 1})()")
finally:
    b.close()
