#!/usr/bin/env python3
"""sea_probe.py - what the sea-name layer actually draws, and in which view it drew it.

The probe used to print the camera and zoom it ASKED for. It now reads the engine's own transform back
after the map has settled, prints that as `actual`, and fails loudly when the view it measured is not the
view it asked for - a measurement that cannot say which view it took is not a measurement.

Modes
  (default)      one JSON line per camera/zoom: the names drawn, each box, its angle, its on-screen size,
                 and the share of its turned block that is LAND. Plus pairs, outside, and the actual view.
  --grid STEP    sweep a lon/lat grid (STEP degrees apart) at the given zooms and print one row per name
                 per frame, then a summary. Use this to prove the layer holds over the whole map.
  --determinism  probe camera A, walk a sequence of other cameras and zooms, probe A again, and diff the
                 two blocks field by field. Same camera and zoom must give the same answer whatever was
                 visited before.

Land is measured on the same mask the placement uses, at a grid denser than the placement's. A sample
off the mask counts as LAND: the mask does not cover it, so nothing there was ever certified.

Usage:
  python3 tests/sea_probe.py --w 390 --h 844 --cam 20,40 --zooms 0.13,0.2
  python3 tests/sea_probe.py --w 390 --h 844 --grid 25 --zooms 0.13,0.2
  python3 tests/sea_probe.py --w 1280 --h 576 --determinism 20,40:0.13,-60,15:0.2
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
ap.add_argument('--grid', type=float, default=0.0, help='sweep a lon/lat grid this many degrees apart')
ap.add_argument('--determinism', default='', help='camA:zooms;camB:zooms ... walk them, re-probe the first')
ap.add_argument('--quiet', action='store_true')
a = ap.parse_args()
os.environ['PORT'] = str(a.port)
srv = http.server.ThreadingHTTPServer(('127.0.0.1', a.port + 700), functools.partial(http.server.SimpleHTTPRequestHandler, directory=a.root))
threading.Thread(target=srv.serve_forever, daemon=True).start()
b = B(a.w, a.h, 1)

PROBE = r"""
(function(){
  var M=landMask3();
  function at(x,y){
    var i=Math.round(x/M.S),j=Math.round((y-M.Y0)/M.S);
    if(i<0||j<0||i>=M.W||j>=M.H)return 2;              /* off the mask: not certified, counted as land */
    return M.a[j*M.W+i]===1?1:0}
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
    var lines=ts.map(function(t){return t.textContent});
    var mctx=document.createElement('canvas').getContext('2d');mctx.font=fs+'px system-ui,sans-serif';
    var bw=Math.max.apply(null,lines.map(function(t){return mctx.measureText(t).width+t.length*ls})),bh=lines.length*fs*1.12;
    var r=g.getBoundingClientRect();
    var rec={lab:nm,x:Math.round(r.left-mr.left),y:Math.round(r.top-mr.top),w:Math.round(r.width),h:Math.round(r.height),fs:+fs.toFixed(1),ang:ang,lines:lines.join('|')};
    var ca=Math.cos(ang*Math.PI/180),sa=Math.sin(ang*Math.PI/180);
    var wx=(cx-V.x)/V.k, wy=(cy-V.y)/V.k, bwW=bw/V.k, bhW=bh/V.k;
    var n=0,l=0,off=0;
    for(var i=-1;i<=1.001;i+=0.05)for(var j=-1;j<=1.001;j+=0.05){
      var lx=i*bwW/2,ly=j*bhW/2;n++;
      var q=at(wx+lx*ca-ly*sa,wy+lx*sa+ly*ca);
      if(q===1)l++; else if(q===2)off++}
    rec.land=+(100*l/n).toFixed(1); rec.offmask=+(100*off/n).toFixed(1);
    drawn.push(rec);
  });
  var pairs=[];
  for(var i=0;i<drawn.length;i++)for(var j=i+1;j<drawn.length;j++){var p=drawn[i],r2=drawn[j];
    var dx=Math.max(p.x-(r2.x+r2.w),r2.x-(p.x+p.w)),dy=Math.max(p.y-(r2.y+r2.h),r2.y-(p.y+p.h));
    if(dx<8&&dy<4)pairs.push(p.lab+' ~ '+r2.lab);}
  var outside=drawn.filter(function(n){return n.x<0||n.y<0||n.x+n.w>MW||n.y+n.h>MH}).map(function(n){return n.lab});
  return JSON.stringify({actual:{k:+V.k.toFixed(4),x:+V.x.toFixed(1),y:+V.y.toFixed(1),mw:+MW.toFixed(1),mh:+MH.toFixed(1)},
                         n:drawn.length,drawn:drawn,pairs:pairs,outside:outside});
})()
"""

VIEW = "(function(){return JSON.stringify({k:+V.k.toFixed(4),x:+V.x.toFixed(1),y:+V.y.toFixed(1),mw:+MW.toFixed(1),mh:+MH.toFixed(1)})})()"


def settle(tries=25, gap=0.08):
    """wait until the camera and the map size stop moving - a layout that is still settling is not a view"""
    last = None
    for _ in range(tries):
        now = b.ev(VIEW)
        if now == last:
            return json.loads(now)
        last = now
        time.sleep(gap)
    return json.loads(last)


def setcam(lon, lat, z):
    """set the camera, let it settle, then ask again what the view actually is. Returns (view, ok)."""
    expr = ("(function(){var p=mproj(%s,%s);V.k=%s;V.x=MW/2-p[0]*V.k;V.y=MH/2-p[1]*V.k;clampV();"
            "window.mdDirty=1;paintMap();return 1})()" % (lon, lat, z))
    b.ev(expr)
    v1 = settle()
    b.ev(expr)                      # a second identical set: if the view is stable this changes nothing
    v2 = settle()
    ok = (abs(float(z) - v2['k']) < 1e-6) and v1 == v2
    return v2, ok


def frame(lon, lat, z):
    v, ok = setcam(lon, lat, z)
    d = json.loads(b.ev(PROBE))
    d['view_ok'] = ok
    d['asked'] = {'k': float(z), 'lon': lon, 'lat': lat}
    return d


def report(d, tag=''):
    if a.quiet:
        return
    bad = ''
    if not d['view_ok']:
        bad = '  VIEW MISMATCH asked k=%s, actual %s' % (d['asked']['k'], d['actual'])
    print('%s%s k=%s mw=%s mh=%s x=%s y=%s n=%d outside=%s pairs=%s%s' % (
        tag, 'cam=%s,%s' % (d['asked']['lon'], d['asked']['lat']), d['actual']['k'],
        d['actual']['mw'], d['actual']['mh'], d['actual']['x'], d['actual']['y'],
        d['n'], d['outside'], d['pairs'], bad))
    for x in d['drawn']:
        print('    %-18s fs=%5.1f ang=%4d box=%dx%d at %d,%d land=%s%% offmask=%s%%' % (
            x['lab'], x['fs'], x['ang'], x['w'], x['h'], x['x'], x['y'], x['land'], x['offmask']))


def boot():
    b.go('http://127.0.0.1:%d/index.html' % (a.port + 700), 5.0)
    time.sleep(2.0)
    r = b.ev("""(function(){try{S.name='T';S.pick=false;beginGame('USA');closeModal();S.hoff=1;S.speed=0;
      var s=document.getElementById('start');if(s)s.style.display='none';try{P3TUT.skip()}catch(e){}
      tickDay();S.xp=47;updHUD();return 'ok'}catch(e){return 'ERR '+e}})()""")
    if r != 'ok':
        print('BOOT FAILED: %s' % r)
        sys.exit(2)
    time.sleep(1.2)                 # the HUD settles the map height; nothing is measured before it does


def fmt_fail(d):
    return [x['lab'] for x in d['drawn'] if x['land'] > 0.05]


def main():
    boot()
    failures = 0
    try:
        if a.determinism:
            specs = []
            for part in a.determinism.split(';'):
                cam, zooms = part.split(':')
                lon, lat = [float(v) for v in cam.split(',')]
                for z in zooms.split(','):
                    specs.append((lon, lat, float(z)))
            base = frame(*specs[0])
            report(base, 'A ')
            for s in specs[1:]:
                frame(*s)                       # walk other cameras and zooms
            again = frame(*specs[0])
            report(again, 'A2')
            k1 = json.dumps(base['drawn'], sort_keys=True)
            k2 = json.dumps(again['drawn'], sort_keys=True)
            same = (k1 == k2) and base['actual'] == again['actual']
            print('DETERMINISM %s: %d name(s) both times, %s' % (
                'PASS' if same else 'FAIL', len(base['drawn']),
                'identical' if same else 'DIFFERS'))
            if not same:
                failures += 1
                n1 = dict((d['lab'], d) for d in base['drawn'])
                n2 = dict((d['lab'], d) for d in again['drawn'])
                for lab in sorted(set(n1) | set(n2)):
                    if n1.get(lab) != n2.get(lab):
                        print('   %-18s first=%s  again=%s' % (lab, n1.get(lab), n2.get(lab)))
        elif a.grid:
            lons, lats = [], []
            x = -170.0
            while x <= 175.0:
                lons.append(x); x += a.grid
            y = -50.0
            while y <= 70.0:
                lats.append(y); y += a.grid
            frames = 0
            names = 0
            bad = 0
            offmask = 0
            for z in a.zooms.split(','):
                for lon in lons:
                    for lat in lats:
                        d = frame(lon, lat, float(z))
                        frames += 1
                        names += d['n']
                        if not d['view_ok']:
                            failures += 1
                            print('VIEW MISMATCH at %s,%s k %s: actual %s' % (lon, lat, z, d['actual']))
                        if d['outside'] or d['pairs']:
                            bad += 1
                            print('FAIL %s,%s k%s outside=%s pairs=%s' % (lon, lat, z, d['outside'], d['pairs']))
                        for x in d['drawn']:
                            if x['land'] > 0.05 or x['offmask'] > 0:
                                bad += 1
                                print('FAIL %s,%s k%s %-18s land=%s%% offmask=%s%% box=%dx%d at %d,%d' % (
                                    lon, lat, z, x['lab'], x['land'], x['offmask'], x['w'], x['h'], x['x'], x['y']))
            print('GRID %dx%d k %s step %s: %d frames, %d names drawn, %d failures' % (
                a.w, a.h, a.zooms, a.grid, frames, names, bad))
            if bad:
                failures += 1
        else:
            cams = [tuple(float(x) for x in c.split(',')) for c in a.cam.split(';')]
            for cam_arg in cams:
                for z in a.zooms.split(','):
                    d = frame(cam_arg[0], cam_arg[1], float(z))
                    report(d)
                    if not d['view_ok']:
                        failures += 1
                    if fmt_fail(d) or d['outside'] or d['pairs']:
                        failures += 1
                    if a.shots:
                        b.shot('%s-%dx%d-k%s' % (a.tag, a.w, a.h, z))
    finally:
        b.close(); srv.shutdown()
    if failures:
        print('SEA PROBE FAILED (%d)' % failures)
        sys.exit(1)
    print('SEA PROBE OK')


main()
