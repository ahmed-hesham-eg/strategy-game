import json, subprocess, time, base64, urllib.request, websocket, os, sys

MAX_ATTEMPTS = 2

def _crash(why):
    """A gate whose harness died must never look green.

    The headless Chrome behind a gate sometimes drops its WebSocket between the first and second browser in
    one process. That is the harness dying, not a verdict on the app: report it, re-run the gate from the top
    on a fresh port, and after MAX_ATTEMPTS say CRASH and exit non-zero. A crash is never a pass and must not
    be counted as one in a suite total.
    """
    n = int(os.environ.get('GATE_ATTEMPT', '0'))
    if n < MAX_ATTEMPTS:
        os.environ['GATE_ATTEMPT'] = str(n + 1)
        os.environ['PORT'] = str(9300 + (n + 1) * 37)
        print('CRASH (%s) - re-running this gate from the top on port %s, attempt %d of %d'
              % (why, os.environ['PORT'], n + 1, MAX_ATTEMPTS), flush=True)
        os.execv(sys.executable, [sys.executable] + sys.argv)
    print('CRASH: the harness died and this gate did not finish (%s). Not a pass. '
          'Attempts made: %d.' % (why, n + 1), flush=True)
    os._exit(3)

class B:
    def __init__(s, w=844, h=390, dpr=1):
        s.p=subprocess.Popen(['google-chrome','--headless=new','--no-sandbox','--disable-gpu','--hide-scrollbars','--remote-debugging-port=%d'%int(os.environ.get('PORT','9333')),'--remote-debugging-address=127.0.0.1','--allow-file-access-from-files','--user-data-dir=/tmp/cdpprof%d_%d'%(os.getpid(),int(time.time()*1000)),'about:blank'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
        for i in range(50):
            try:
                tabs=json.load(urllib.request.urlopen('http://127.0.0.1:%d/json'%int(os.environ.get('PORT','9333'))+'')); break
            except Exception: time.sleep(.3)
        t=[x for x in tabs if x['type']=='page'][0]
        try:
            s.ws=websocket.create_connection(t['webSocketDebuggerUrl'],max_size=None)
        except Exception as e:
            _crash('connect: %s' % e)
        s.i=0; s.logs=[]; s.console=[]
        s.cmd('Page.enable'); s.cmd('Runtime.enable')
        s.view(w,h,dpr)
    def cmd(s,m,**p):
        s.i+=1; s.ws.send(json.dumps({'id':s.i,'method':m,'params':p}))
        while True:
            try:
                r=json.loads(s.ws.recv())
            except Exception as e:
                _crash('recv: %s' % e)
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

def playable(br):
    """Liveness assertion for every gate: the page plays a turn.

    A gate built from absence assertions passes on a page whose inline script died partway - the markup
    renders, hoisted functions still answer a direct call, and the feature under test is "absent" because
    it never ran. Press a turn and require S.day to advance; that is the assertion a dead page cannot
    satisfy. Proven red on the alert-pill tree before its missing semicolon (ReferenceError: WIN is not
    defined) and green after it. Call it before a gate's own assertions, on a page with a game started.
    """
    js = ("(function(){try{S.name='T';S.pick=false;beginGame('EGY');closeModal();"
          "var s=document.getElementById('start');if(s)s.style.display='none';S.hoff=1;S.speed=0;"
          "var d0=S.day;tickDay();return JSON.stringify({d0:d0,d1:S.day})}catch(e){return JSON.stringify({err:String(e)})}})()")
    try:
        r = json.loads(br.ev(js) or '{}')
    except Exception as e:
        r = {'err': str(e)}
    if r.get('err') or r.get('d1') is None or not (r['d1'] > r['d0']):
        print('FATAL the page is not playable: %s' % (r.get('err') or 'a turn did not advance S.day (d0=%s d1=%s)' % (r.get('d0'), r.get('d1'))))
        sys.exit(2)
    return r
