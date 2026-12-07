import os,sys,json,time,functools,http.server,threading
sys.path.insert(0,'/tmp/gov-wt/tests')
from cdp import B
ROOT=os.environ.get('R','/tmp/gov-wt'); PORT=int(os.environ.get('HP','10529'))
h=functools.partial(http.server.SimpleHTTPRequestHandler,directory=ROOT)
srv=http.server.ThreadingHTTPServer(('127.0.0.1',PORT),h); threading.Thread(target=srv.serve_forever,daemon=True).start()
b=B(1600,993,1)
def rect(sel):
    return json.loads(b.ev("(function(){var e=document.querySelector(%s);if(!e)return JSON.stringify({miss:1});var r=e.getBoundingClientRect();return JSON.stringify([Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height)])})()"%json.dumps(sel)))
def press(sel,w=.9):
    r=rect(sel)
    if isinstance(r,dict): return r
    x,y=r[0]+r[2]//2,r[1]+r[3]//2
    for t in ('mouseMoved','mousePressed','mouseReleased'):
        b.cmd('Input.dispatchMouseEvent',type=t,x=x,y=y,button='left' if t!='mouseMoved' else 'none',clickCount=1)
    time.sleep(w); return r
def esc(w=.9):
    for t in ('keyDown','keyUp'):
        b.cmd('Input.dispatchKeyEvent',type=t,key='Escape',code='Escape',windowsVirtualKeyCode=27,nativeVirtualKeyCode=27)
    time.sleep(w)
def info():
    return json.loads(b.ev("""(function(){var s=document.querySelector('.dlg.sheet');if(!s)return JSON.stringify({sheet:false});
var x=s.querySelector('.xb'),r=x.getBoundingClientRect();var t=document.elementFromPoint(Math.round((r.left+r.right)/2),Math.round((r.top+r.bottom)/2));
var hud=document.getElementById('topin')||document.getElementById('top');
return JSON.stringify({sheet:true,xb:[Math.round(r.top),Math.round(r.bottom)],hud:Math.round(hud?hud.getBoundingClientRect().bottom:0),moved:s.style.transform||'',onclick:x.getAttribute('onclick'),hit:!!(t&&(x===t||x.contains(t))),vh:innerHeight})})()"""))
fails=[]
def chk(n,ok,x=None):
    print(('  ok   ' if ok else '  FAIL ')+n+('' if ok else '  <- '+str(x)[:200]))
    if not ok: fails.append(n)
try:
    b.go('http://127.0.0.1:%d/index.html'%PORT,7); time.sleep(1.5)
    b.ev("(function(){S.name='T';S.pick=false;beginGame('USA');closeModal();var s=document.getElementById('start');if(s)s.style.display='none';var m=document.getElementById('menu60');if(m)m.style.display='none';P3.st().tut={i:0,done:1};S.hoff=1;S.speed=0;S.day=150;S.coins=500000;return 1})()")
    time.sleep(1.3)
    for w,hh in [(1920,1080),(1920,993),(1600,800),(1366,768)]:
        tag='%dx%d'%(w,hh); b.view(w,hh,1); time.sleep(.9)
        b.ev("openSheet('FRA',0)"); time.sleep(.9)
        i=info()
        chk(tag+': the sheet opens', i.get('sheet'), i)
        chk(tag+': the close button top is at or below 4px', i['xb'][0]>=4, i)
        chk(tag+': the close button is pressable', i['hit'], i)
        chk(tag+': the close button is one-level-back, not closeMain', i['onclick']=='backOne()', i)
        chk(tag+': the button sits below the HUD bar', i['xb'][0]>=i['hud'], i)
        if tag=='1366x768': chk(tag+': the sheet did not move where the button already clears the HUD', i['moved']=='', i)
        press('.dlg.sheet .xb')
        chk(tag+': pressing the close button closes the sheet', not info().get('sheet'), info())
        b.ev("openSheet('FRA',0)"); time.sleep(.9)
        esc()
        chk(tag+': Escape closes the sheet', not info().get('sheet'), info())
    bad=[x for x in b.logs if 'Error' in str(x)]
    chk('no page exceptions', not bad, bad[:2])
finally:
    b.close(); srv.shutdown()
print('FAILS', len(fails))
sys.exit(1 if fails else 0)
