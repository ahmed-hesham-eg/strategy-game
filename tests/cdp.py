import json, subprocess, time, base64, urllib.request, websocket, os, sys
class B:
    def __init__(s, w=844, h=390, dpr=1):
        s.p=subprocess.Popen(['google-chrome','--headless=new','--no-sandbox','--disable-gpu','--hide-scrollbars','--remote-debugging-port=%d'%int(os.environ.get('PORT','9333')),'--remote-debugging-address=127.0.0.1','--allow-file-access-from-files','--user-data-dir=/tmp/cdpprof%d_%d'%(os.getpid(),int(time.time()*1000)),'about:blank'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
        for i in range(50):
            try:
                tabs=json.load(urllib.request.urlopen('http://127.0.0.1:%d/json'%int(os.environ.get('PORT','9333'))+'')); break
            except Exception: time.sleep(.3)
        t=[x for x in tabs if x['type']=='page'][0]
        s.ws=websocket.create_connection(t['webSocketDebuggerUrl'],max_size=None); s.i=0; s.logs=[]; s.console=[]
        s.cmd('Page.enable'); s.cmd('Runtime.enable')
        s.view(w,h,dpr)
    def cmd(s,m,**p):
        s.i+=1; s.ws.send(json.dumps({'id':s.i,'method':m,'params':p}))
        while True:
            r=json.loads(s.ws.recv())
            if r.get('method')=='Runtime.exceptionThrown': s.logs.append(r['params']['exceptionDetails'].get('exception',{}).get('description','exc')[:200])
            if r.get('method')=='Runtime.consoleAPICalled':
                try: s.console.append(' '.join(str(a.get('value','')) for a in r['params'].get('args',[]))[:2000])
                except Exception: pass
            if r.get('id')==s.i: return r.get('result',r.get('error'))
    def view(s,w,h,dpr=1):
        s.cmd('Emulation.setDeviceMetricsOverride',width=w,height=h,deviceScaleFactor=dpr,mobile=False); s.w,s.h=w,h
    def go(s,url,wait=3):
        s.cmd('Page.navigate',url=url); time.sleep(wait)
    def ev(s,js):
        r=s.cmd('Runtime.evaluate',expression=js,returnByValue=True,awaitPromise=True)
        return r.get('result',{}).get('value') if 'result' in r else r
    def shot(s,name):
        r=s.cmd('Page.captureScreenshot',format='png')
        open('/downloads/pg/shots/%s.png'%name,'wb').write(base64.b64decode(r['data'])); return name
    def close(s):
        try: s.ws.close()
        except Exception: pass
        s.p.terminate()
