#!/usr/bin/env python3
"""g56_probe.py - camera, frame and DOM diagnostics for G56 (sea as a screen-scale pattern).

Boots the tree at --root, sets the camera to a lon/lat and k, optionally installs the pattern the way
docs/sea-pattern-wip.md describes (tile served from the tree, not a data URI), then writes a PNG and
prints a JSON line of what the two open items need: the view actually used, the world CTM and
screenCTM, the map element boxes, and the element stack at a column of interest.

Usage:
  python3 tests/g56_probe.py --root . --w 1500 --h 800 --cam -75,-15 --k 1.52 --tag close --pat
  python3 tests/g56_probe.py --root . --w 1500 --h 800 --cam -75,-15 --k 1.52 --tag close --pat --scale 1
"""
import sys, os, time, json, functools, http.server, threading, argparse, base64
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B

ap = argparse.ArgumentParser()
ap.add_argument('--root', default=os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ap.add_argument('--w', type=int, default=1500)
ap.add_argument('--h', type=int, default=800)
ap.add_argument('--cam', default='-75,-15')
ap.add_argument('--k', default='1.52')
ap.add_argument('--tag', default='shot')
ap.add_argument('--out', default='/tmp/shots')
ap.add_argument('--pat', action='store_true', help='install the pattern rect and the paintMap hook')
ap.add_argument('--scale', default='', help='pattern scale factor F in a = F/ctm.a (default 1)')
ap.add_argument('--tile', default='assets/sea/seatile.webp')
ap.add_argument('--diag', action='store_true')
ap.add_argument('--keep', default='', help='extra JS to evaluate before the shot; JSON result is printed')
a = ap.parse_args()
os.makedirs(a.out, exist_ok=True)

srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(http.server.SimpleHTTPRequestHandler, directory=a.root))
port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
b = B(a.w, a.h, 1)

BOOT = """(function(){try{S.name='T';S.pick=false;beginGame('USA');closeModal();S.hoff=1;S.speed=0;
  var s=document.getElementById('start');if(s)s.style.display='none';try{P3TUT.skip()}catch(e){}
  tickDay();S.xp=47;updHUD();return 'ok'}catch(e){return 'ERR '+e}})()"""

PAT = """(function(){
  var TILE=window.__tile||'assets/sea/seatile.webp';
  var sv=document.querySelector('#map');
  var defs=document.createElementNS('http://www.w3.org/2000/svg','defs');
  defs.innerHTML='<pattern id="seapat" width="1024" height="1024" patternUnits="userSpaceOnUse">'+
    '<image width="1024" height="1024" preserveAspectRatio="none" href="'+TILE+'"/></pattern>';
  sv.insertBefore(defs,sv.firstChild);
  var w=document.getElementById('world'), r=w.querySelector('rect');
  var rep=document.createElementNS('http://www.w3.org/2000/svg','rect');
  rep.setAttribute('id','searep');rep.setAttribute('x','-40000');rep.setAttribute('y','-40000');
  rep.setAttribute('width','88000');rep.setAttribute('height','84000');
  rep.setAttribute('fill','url(#seapat)');rep.setAttribute('style','pointer-events:none');
  r.parentNode.insertBefore(rep,r.nextSibling);
  window.__pat=document.getElementById('seapat');
  if(!window.__patHook){window.__patHook=1;var _p=paintMap;paintMap=function(){var out=_p.apply(this,arguments);
    try{var ctm=document.getElementById('world').getCTM();
      window.__ctm=[ctm.a,ctm.d,ctm.e,ctm.f];
      var f=(window.__patF===undefined?1:window.__patF);
      window.__pat.setAttribute('patternTransform','scale('+(f/ctm.a).toFixed(6)+')');
      ['seaov','seaov2','seatx'].forEach(function(id){var e=document.getElementById(id);if(e)e.setAttribute('opacity','0')});
    }catch(e){window.__paterr=''+e}
    return out}}
  return 'pat ok'})()"""

DIAG = r"""(function(){
  var w=document.getElementById('world'), m=document.getElementById('map'), mw=document.getElementById('mapw');
  var ctm=w.getCTM(), sc=w.getScreenCTM(), rm=m.getBoundingClientRect(), rw=mw.getBoundingClientRect();
  var rep=document.getElementById('searep');
  var cp=document.querySelector('.cp'), bb=cp?cp.getBBox():null, cr=cp?cp.getBoundingClientRect():null;
  var out={k:V.k,x:Math.round(V.x*100)/100,y:Math.round(V.y*100)/100,mw:MW,mh:MH,
    ctm:[ctm.a,ctm.d,ctm.e,ctm.f], sctm:[sc.a,sc.d,sc.e,sc.f],
    mapBox:[rm.left,rm.top,rm.width,rm.height], mapwBox:[rw.left,rw.top,rw.width,rw.height],
    dpr:devicePixelRatio, innerW:innerWidth, viewBox:m.getAttribute('viewBox'),
    zoomBox:rm.width/(m.viewBox.baseVal.width||1),
    cp:cp?{iso:cp.dataset.i,bbox:[bb.x,bb.y,bb.width,bb.height],rect:[cr.left,cr.top,cr.width,cr.height],
           ratio:cr.width/bb.width}:null,
    pat:window.__pat?window.__pat.getAttribute('patternTransform'):null, patErr:window.__paterr||null};
  if(rep){var rb=rep.getBoundingClientRect();out.repBox=[rb.left,rb.top,rb.width,rb.height];out.repFill=rep.getAttribute('fill')}
  var cols={};
  [60,120,200,265,300,400].forEach(function(x){
    cols[x]=document.elementsFromPoint(x,400).slice(0,6).map(function(e){
      var cs=getComputedStyle(e);
      return (e.tagName||'')+'#'+(e.id||'')+'.'+((e.className&&e.className.baseVal!==undefined)?e.className.baseVal:e.className||'')+
        ' bg='+cs.backgroundColor+' op='+cs.opacity;});});
  out.stack=cols;
  return JSON.stringify(out)})()"""

VIEW = "(function(){return JSON.stringify({k:+V.k.toFixed(4),x:+V.x.toFixed(1),y:+V.y.toFixed(1),mw:+MW.toFixed(1),mh:+MH.toFixed(1)})})()"

try:
    b.go('http://127.0.0.1:%d/index.html' % port, 5.0)
    time.sleep(2.0)
    r = b.ev(BOOT)
    if r != 'ok':
        print('BOOT FAILED: %s' % r); sys.exit(2)
    time.sleep(1.6)
    if a.pat:
        b.ev("window.__tile=%s;window.__patF=%s;1" % (json.dumps(a.tile), (a.scale or '1')))
        print(b.ev(PAT))
    lon, lat = [float(x) for x in a.cam.split(',')]
    b.ev("(function(){var p=mproj(%s,%s);V.k=%s;V.x=MW/2-p[0]*V.k;V.y=MH/2-p[1]*V.k;clampV();window.mdDirty=1;paintMap();return 1})()" % (lon, lat, a.k))
    time.sleep(1.0)
    print('view', b.ev(VIEW))
    if a.diag:
        print('diag', b.ev(DIAG))
    if a.keep:
        print('keep', b.ev(a.keep))
    r = b.cmd('Page.captureScreenshot', format='png')
    p = os.path.join(a.out, a.tag + '.png')
    open(p, 'wb').write(base64.b64decode(r['data']))
    print('shot', p)
finally:
    b.close(); srv.shutdown()
