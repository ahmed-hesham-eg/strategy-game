#!/usr/bin/env python3
"""sea_probe.py - what the sea-name layer actually draws, at a given viewport and camera.

Prints one JSON line per zoom:
  drawn[]   each painted sea label: its text, its screen AABB, the angle it runs at, its on-screen font
            size, and the share of its turned block that is LAND (measured on a grid independent of the
            one the placement used)
  pairs[]   pairs of different labels whose boxes come within the collision tolerance
  outside   labels whose box leaves the map area
  fit[]     every sea in SEA: whether it has a fit at all, and the world-space font size it fitted at
Usage: python3 tests/sea_probe.py --w 1280 --h 576 [--cam 20,40] [--zooms 0.13,0.6] [--shots]
"""
import sys, os, time, json, functools, http.server, threading, argparse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B
ap = argparse.ArgumentParser()
ap.add_argument('--root', default=os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ap.add_argument('--port', type=int, default=9711)
ap.add_argument('--w', type=int, default=1280)
ap.add_argument('--h', type=int, default=576)
ap.add_argument('--cam', default='20,40')
ap.add_argument('--zooms', default='0.13,0.2,0.3,0.45,0.6,0.82,1.2')
ap.add_argument('--tag', default='probe')
ap.add_argument('--shots', action='store_true')
a = ap.parse_args()
os.environ['PORT'] = str(a.port)
srv = http.server.ThreadingHTTPServer(('127.0.0.1', a.port + 700), functools.partial(http.server.SimpleHTTPRequestHandler, directory=a.root))
threading.Thread(target=srv.serve_forever, daemon=True).start()
b = B(a.w, a.h, 1)

PROBE = r"""
(function(){
  var M=landMask3();
  function land(x,y){var i=Math.round(x/M.S),j=Math.round(y/M.S);return i>=0&&j>=0&&i<M.W&&j<M.H&&M.a[j*M.W+i]===1}
  var mr=document.getElementById('map').getBoundingClientRect();
  var drawn=[];
  [].slice.call(document.querySelectorAll('#ov g[data-sea]')).forEach(function(g){
    var nm=g.getAttribute('data-sea'),tr=g.getAttribute('transform')||'';
    var mt=/translate\(([-\d.]+) ([-\d.]+)\)/.exec(tr), mr2=/rotate\(([-\d.]+)\)/.exec(tr);
    if(!mt)return;
    var cx=+mt[1],cy=+mt[2],ang=mr2?+mr2[1]:0;
    var ts=[].slice.call(g.querySelectorAll('text'));
    if(!ts.length)return;
    var fs=+(ts[0].getAttribute('font-size')||0),ls=+(ts[0].getAttribute('letter-spacing')||0);
    var lines=ts.map(function(t){return t.textContent}),chars=Math.max.apply(null,lines.map(function(t){return t.length}));
    var mctx=document.createElement('canvas').getContext('2d');mctx.font=fs+'px system-ui,sans-serif';
    var bw=Math.max.apply(null,lines.map(function(t){return mctx.measureText(t).width+t.length*ls})),bh=lines.length*fs*1.12;
    var r=g.getBoundingClientRect();
    var rec={lab:nm,x:Math.round(r.left-mr.left),y:Math.round(r.top-mr.top),w:Math.round(r.width),h:Math.round(r.height),fs:+fs.toFixed(1),ang:ang,lines:lines.join('|')};
    var ca=Math.cos(ang*Math.PI/180),sa=Math.sin(ang*Math.PI/180);
    var wx=(cx-V.x)/V.k, wy=(cy-V.y)/V.k, bwW=bw/V.k, bhW=bh/V.k;
    var n=0,l=0;
    for(var i=-1;i<=1.001;i+=0.1)for(var j=-1;j<=1.001;j+=0.1){
      var lx=i*bwW/2,ly=j*bhW/2;n++;
      if(land(wx+lx*ca-ly*sa,wy+lx*sa+ly*ca))l++}
    rec.land=+(100*l/n).toFixed(1);
    drawn.push(rec);
  });
  var pairs=[];
  for(var i=0;i<drawn.length;i++)for(var j=i+1;j<drawn.length;j++){var p=drawn[i],r2=drawn[j];
    var dx=Math.max(p.x-(r2.x+r2.w),r2.x-(p.x+p.w)),dy=Math.max(p.y-(r2.y+r2.h),r2.y-(p.y+p.h));
    if(dx<8&&dy<4)pairs.push(p.lab+' ~ '+r2.lab+' (dx '+Math.round(dx)+', dy '+Math.round(dy)+')');}
  var outside=drawn.filter(function(n){return n.x<0||n.y<0||n.x+n.w>MW||n.y+n.h>MH}).map(function(n){return n.lab});
  var nom=Math.min(SEA_NOM*V.k,SEA_MAX_PX);
  var all=seaFit().map(function(q){
    var b=null;[q.one,q.two].forEach(function(c){if(!c)return;var fs=Math.min(nom,c.f*V.k);if(!b||fs>b) b=fs});
    return {n:q.n,px:b===null?0:+b.toFixed(1),cap1:q.one?+(q.one.f*V.k).toFixed(1):0,cap2:q.two?+(q.two.f*V.k).toFixed(1):0,ang:q.one?q.one.ang:(q.two?q.two.ang:null)}});
  return JSON.stringify({k:+V.k.toFixed(3),mw:MW,mh:MH,nom:+nom.toFixed(1),n:drawn.length,drawn:drawn,pairs:pairs,outside:outside,fit:all});
})()
"""

def cam(js_zoom, c):
    lon, lat = c
    return ("(function(){var p=mproj(%s,%s);V.k=%s;V.x=MW/2-p[0]*V.k;V.y=MH/2-p[1]*V.k;clampV();"
            "window.mdDirty=1;paintMap();return JSON.stringify({k:V.k,x:V.x,y:V.y})})()" % (lon, lat, js_zoom))

try:
    b.go('http://127.0.0.1:%d/index.html' % (a.port + 700), 5.0); time.sleep(2.0)
    boot = b.ev("""(function(){try{S.name='T';S.pick=false;beginGame('USA');closeModal();S.hoff=1;S.speed=0;
      var s=document.getElementById('start');if(s)s.style.display='none';try{P3TUT.skip()}catch(e){}
      tickDay();S.xp=47;updHUD();return 'ok'}catch(e){return 'ERR '+e}})()""")
    if boot != 'ok':
        print('BOOT FAILED: %s' % boot); sys.exit(2)
    cams = [tuple(float(x) for x in c.split(',')) for c in a.cam.split(';')]
    for cam_arg in cams:
      for z in a.zooms.split(','):
        b.ev(cam(z, cam_arg)); time.sleep(0.3)
        raw = b.ev(PROBE)
        try:
            d = json.loads(raw)
        except Exception:
            print('PROBE FAILED at k=%s: %s' % (z, str(raw)[:300])); continue
        d['zoom'] = z
        d['cam'] = a.cam
        print(json.dumps(d))
        if a.shots:
            b.shot('%s-%dx%d-k%s' % (a.tag, a.w, a.h, z))
finally:
    b.close(); srv.shutdown()
