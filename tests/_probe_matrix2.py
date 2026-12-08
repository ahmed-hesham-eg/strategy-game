import sys, os, time, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B, playable

GAME = os.path.abspath(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'index.html'))

PILE    = ['Portugal','Turkey','Spain','France','Greece','Italy','Egypt','Saudi Arabia']
TIGHT   = ['Portugal','Spain','France','Belgium','Netherlands','Switzerland','Italy','Germany']
CLUSTER = ['Turkey','Greece','Israel','Jordan','Syria','Lebanon','Egypt','Cyprus']
WORLD   = ['Brazil','Japan','Canada','India','Nigeria','Australia','Norway','Chile']

FIRE = r"""(function(){var N=%s;N.forEach(function(n,i){mapPulse3((i%%2?'News: ':'Trade: ')+n)});return 1})()"""

HITS = r"""(function(){var cv=document.getElementById('anim3');if(!cv)return JSON.stringify({err:'no canvas'});
 var cr=cv.getBoundingClientRect(),chips=window.__CHIPS3||[];
 function box(e){var r=e.getBoundingClientRect();return [r.left-cr.left,r.top-cr.top,r.right-cr.left,r.bottom-cr.top]}
 var names=[].map.call(document.querySelectorAll('#map text'),box);
 var flags=[].map.call(document.querySelectorAll('#ov g[data-i]>svg'),box);
 function hit(b,l){for(var i=0;i<l.length;i++){var r=l[i];if(b[0]<r[2]&&r[0]<b[2]&&b[1]<r[3]&&r[1]<b[3])return 1}return 0}
 var out=chips.map(function(c){var x0=c.lx-c.w/2,b=[x0,c.ly-11,x0+c.w,c.ly+3];
  return {l:c.l,x0:Math.round(x0),x1:Math.round(x0+c.w),y0:Math.round(c.ly-11),y1:Math.round(c.ly+3),
   ax:Math.round(c.ex),ay:Math.round(c.ey),name:hit(b,names),flag:hit(b,flags)}});
 var p=[];for(var i=0;i<out.length;i++)for(var j=i+1;j<out.length;j++){var a=out[i],b2=out[j];
  if(a.x0<b2.x1&&b2.x0<a.x1&&a.y0<b2.y1&&b2.y0<a.y1)p.push([a.l,b2.l])}
 return JSON.stringify({chips:out,pairs:p,namesBoxes:names.length,flagBoxes:flags.length,cw:Math.round(cr.width),ch:Math.round(cr.height)})})()"""

def run(scen, names):
    b = B(1600, 720, 1); rows = []
    try:
        b.go('file://%s' % GAME, 8); time.sleep(1.3)
        playable(b)
        b.ev("(function(){closeModal();S.speed=0;return 1})()"); time.sleep(0.4)
        for (w, h, dpr) in ((1600, 720, 1), (1280, 720, 1), (390, 844, 3)):
            b.view(w, h, dpr); time.sleep(0.8)
            for k in (0.13, 0.2):
                b.ev("(function(){window.__CHIPS3=[];V.k=%s;V.x=0;V.y=0;clampV();measure();drawMap();return 1})()" % k)
                time.sleep(0.35)
                b.ev(FIRE % json.dumps(names)); time.sleep(0.45)
                raw = b.ev(HITS) or '{}'
                try:
                    d = json.loads(raw)
                except Exception:
                    d = {'err': 'parse:' + raw[:120]}
                d.pop('k', None)
                rows.append(dict(scen=scen, w=w, h=h, k=k, **d))
                print(json.dumps({k2: rows[-1][k2] for k2 in ('scen','w','h','k','cw','ch','namesBoxes','flagBoxes','err') if k2 in rows[-1]}) + ' chips=%d pairs=%d' % (len(rows[-1].get('chips', [])), len(rows[-1].get('pairs', []))), flush=True)
    finally:
        b.close()
    return rows

allrows = []
for scen, names in (('pile', PILE), ('tight', TIGHT), ('cluster', CLUSTER), ('world', WORLD)):
    allrows += run(scen, names)
json.dump(allrows, open('/tmp/chip_matrix.json', 'w'))
print('WROTE', len(allrows))
