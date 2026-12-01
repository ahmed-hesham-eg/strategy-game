#!/usr/bin/env python3
"""Screenshot + layout audit for Track B screens at 844x390 and 740x360.
usage: snap.py OUTDIR NAME 'page.html?query' [JS_BEFORE_SHOT] [WAIT_SECONDS]
Starts its own static server on the repo root. Prints AUDIT json: touch targets <44px, interactive overlaps,
elements outside viewport, JS errors, Arabic characters in text."""
import json,subprocess,time,base64,urllib.request,websocket,os,sys,threading,http.server,socketserver,functools
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..'))
out,name,page=sys.argv[1:4]; js=sys.argv[4] if len(sys.argv)>4 else ''; wait=float(sys.argv[5]) if len(sys.argv)>5 else 3
os.makedirs(out,exist_ok=True)
H=functools.partial(http.server.SimpleHTTPRequestHandler,directory=ROOT)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
H=functools.partial(Q,directory=ROOT)
socketserver.TCPServer.allow_reuse_address=True
srv=socketserver.TCPServer(('127.0.0.1',0),H); port=srv.server_address[1]
threading.Thread(target=srv.serve_forever,daemon=True).start()
CP=9400+os.getpid()%400
p=subprocess.Popen(['google-chrome','--headless=new','--no-sandbox','--disable-gpu','--hide-scrollbars','--remote-debugging-port=%d'%CP,'--user-data-dir=/tmp/snap%d'%os.getpid(),'about:blank'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
for i in range(60):
    try: tabs=json.load(urllib.request.urlopen('http://127.0.0.1:%d/json'%CP)); break
    except Exception: time.sleep(.3)
t=[x for x in tabs if x['type']=='page'][0]
ws=websocket.create_connection(t['webSocketDebuggerUrl'],max_size=None); n=[0]; errs=[]
def cmd(m,**pp):
    n[0]+=1; ws.send(json.dumps({'id':n[0],'method':m,'params':pp}))
    while True:
        r=json.loads(ws.recv())
        if r.get('method')=='Runtime.exceptionThrown': errs.append(r['params']['exceptionDetails'].get('exception',{}).get('description','exc')[:160])
        if r.get('method')=='Log.entryAdded' and r['params']['entry']['level']=='error': errs.append(r['params']['entry']['text'][:160]+' '+r['params']['entry'].get('url','')[-60:])
        if r.get('id')==n[0]: return r.get('result',r.get('error'))
def ev(j):
    r=cmd('Runtime.evaluate',expression=j,returnByValue=True,awaitPromise=True); return r.get('result',{}).get('value')
cmd('Page.enable');cmd('Runtime.enable');cmd('Log.enable')
AUD="""(function(){var W=innerWidth,Hh=innerHeight,o={small:[],overlap:[],outside:[],arabic:/[\\u0600-\\u06FF]/.test(document.body.innerText),vp:[W,Hh]};
var els=[].slice.call(document.querySelectorAll('a,button,input,select,[role=button],[data-tap]')).filter(function(e){var r=e.getBoundingClientRect(),cs=getComputedStyle(e);return r.width>0&&r.height>0&&cs.visibility!=='hidden'&&cs.display!=='none'&&e.offsetParent!==null&&!e.closest('.modal:not(.on)')});
function inClip(e,r){var a=e.parentElement;while(a&&a!==document.body){var cs=getComputedStyle(a);if(/(auto|scroll|hidden)/.test(cs.overflowY)){var q=a.getBoundingClientRect();if(r.bottom>q.bottom+1||r.top<q.top-1)return false}a=a.parentElement}return true}
els=els.filter(function(e){return inClip(e,e.getBoundingClientRect())});
els.forEach(function(e){var r=e.getBoundingClientRect();if(r.height<43.5||r.width<43.5)o.small.push((e.id||e.className||e.tagName)+':'+Math.round(r.width)+'x'+Math.round(r.height));
 if(r.right>W+1||r.bottom>Hh+1||r.left<-1||r.top<-1)o.outside.push(e.id||e.className||e.tagName)});
for(var i=0;i<els.length;i++)for(var j=i+1;j<els.length;j++){var a=els[i].getBoundingClientRect(),b=els[j].getBoundingClientRect();if(els[i].contains(els[j])||els[j].contains(els[i]))continue;
 var ox=Math.min(a.right,b.right)-Math.max(a.left,b.left),oy=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);if(ox>2&&oy>2)o.overlap.push((els[i].id||els[i].className)+'|'+(els[j].id||els[j].className))}
o.docScroll=document.documentElement.scrollHeight>Hh+1||document.documentElement.scrollWidth>W+1;return JSON.stringify(o)})()"""
res={}
for w,h in((844,390),(740,360)):
    cmd('Emulation.setDeviceMetricsOverride',width=w,height=h,deviceScaleFactor=1,mobile=False)
    cmd('Page.navigate',url='http://127.0.0.1:%d/screens/%s'%(port,page)); time.sleep(wait)
    if js: ev(js); time.sleep(.8)
    r=cmd('Page.captureScreenshot',format='png',clip={'x':0,'y':0,'width':w,'height':h,'scale':1},captureBeyondViewport=False)
    open('%s/%s-%dx%d.png'%(out,name,w,h),'wb').write(base64.b64decode(r['data']))
    res['%dx%d'%(w,h)]=json.loads(ev(AUD))
res['jsErrors']=errs
print('AUDIT',json.dumps(res))
ws.close();p.terminate();srv.shutdown()
