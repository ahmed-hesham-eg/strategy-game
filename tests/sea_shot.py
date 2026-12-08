#!/usr/bin/env python3
"""sea_shot.py - one camera, one screenshot, no measurement. python3 tests/sea_shot.py --root DIR --w 390 --h 844 --cam 20,40 --k 0.13 --tag x"""
import sys,os,time,json,functools,http.server,threading,argparse
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from cdp import B
ap=argparse.ArgumentParser()
ap.add_argument('--root',required=True); ap.add_argument('--w',type=int,default=1280); ap.add_argument('--h',type=int,default=576)
ap.add_argument('--cam',default='20,40'); ap.add_argument('--k',default='0.13'); ap.add_argument('--tag',default='shot'); ap.add_argument('--port',type=int,default=9833)
a=ap.parse_args(); os.environ['PORT']=str(a.port)
srv=http.server.ThreadingHTTPServer(('127.0.0.1',a.port+700),functools.partial(http.server.SimpleHTTPRequestHandler,directory=a.root))
threading.Thread(target=srv.serve_forever,daemon=True).start()
b=B(a.w,a.h,1)
try:
    b.go('http://127.0.0.1:%d/index.html'%(a.port+700),5.0); time.sleep(2.0)
    print(b.ev("""(function(){try{S.name='T';S.pick=false;beginGame('USA');closeModal();S.hoff=1;S.speed=0;
      var s=document.getElementById('start');if(s)s.style.display='none';try{P3TUT.skip()}catch(e){}
      tickDay();S.xp=47;updHUD();return 'ok'}catch(e){return 'ERR '+e}})()"""))
    time.sleep(1.6)
    lon,lat=[float(x) for x in a.cam.split(',')]
    print(b.ev("(function(){var p=mproj(%s,%s);V.k=%s;V.x=MW/2-p[0]*V.k;V.y=MH/2-p[1]*V.k;clampV();window.mdDirty=1;paintMap();return JSON.stringify([V.x,V.y,V.k])})()"%(lon,lat,a.k)))
    time.sleep(0.6); print(b.shot(a.tag))
finally:
    b.close(); srv.shutdown()
