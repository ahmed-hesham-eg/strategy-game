import json, subprocess, time, base64, urllib.request, websocket, os, sys, shutil, atexit, socket

MAX_ATTEMPTS = 2
PROF_ROOT = os.environ.get('CDP_PROF_ROOT', '/tmp/cdpgate')

# Every browser this process started and has not torn down yet. A gate that dies - by crash, by signal, by an
# exception - must not leave a Chrome holding a port and a profile behind, because the next gate's Chrome then
# fights it for the port and the failure surfaces as a dropped WebSocket inside a gate that did nothing wrong.
_LIVE = []


def _kill_all():
    for b in list(_LIVE):
        try:
            b.close()
        except Exception:
            pass


atexit.register(_kill_all)


def _crash(why):
    """A gate whose harness died must never look green.

    A gate opens one browser per viewport. Chrome is launched with --remote-debugging-port=0 and the port it
    actually bound is read back from its own DevToolsActivePort file, so two browsers in one process can never
    land on the same port; each browser also gets its own profile directory, which is deleted on close.

    When the harness still dies - the connection drops mid-run - that is the harness dying, not a verdict on
    the app: report it, re-run the gate from the top, and after MAX_ATTEMPTS say CRASH and exit non-zero. A
    crash is never a pass and must not be counted as one in a suite total.
    """
    _kill_all()
    n = int(os.environ.get('GATE_ATTEMPT', '0'))
    if n < MAX_ATTEMPTS:
        os.environ['GATE_ATTEMPT'] = str(n + 1)
        print('CRASH (%s) - re-running this gate from the top, attempt %d of %d'
              % (why, n + 1, MAX_ATTEMPTS), flush=True)
        os.execv(sys.executable, [sys.executable] + sys.argv)
    print('CRASH: the harness died and this gate did not finish (%s). Not a pass. '
          'Attempts made: %d.' % (why, n + 1), flush=True)
    os._exit(3)


class B:
    def __init__(s, w=844, h=390, dpr=1):
        os.makedirs(PROF_ROOT, exist_ok=True)
        s.prof = os.path.join(PROF_ROOT, 'prof%d_%d' % (os.getpid(), int(time.time() * 1e6) % 10 ** 9))
        s.closed = False
        s.p = subprocess.Popen(
            ['google-chrome', '--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage',
             '--hide-scrollbars', '--no-first-run', '--no-default-browser-check', '--disable-breakpad',
             '--remote-debugging-port=0', '--remote-debugging-address=127.0.0.1',
             '--allow-file-access-from-files', '--user-data-dir=%s' % s.prof, 'about:blank'],
            stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        _LIVE.append(s)
        s.port = s._wait_port()
        s.ws = None
        for i in range(60):
            try:
                tabs = json.load(urllib.request.urlopen('http://127.0.0.1:%d/json' % s.port, timeout=2))
                t = [x for x in tabs if x['type'] == 'page']
                if t:
                    s.ws = websocket.create_connection(t[0]['webSocketDebuggerUrl'], max_size=None, timeout=60)
                    break
            except Exception as e:
                err = e
            time.sleep(.25)
        if s.ws is None:
            _crash('connect: no page target on port %s (%s)' % (s.port, locals().get('err')))
        s.i = 0; s.logs = []; s.console = []
        s.cmd('Page.enable'); s.cmd('Runtime.enable')
        s.view(w, h, dpr)

    def _wait_port(s):
        """The port Chrome actually bound, from the file it writes itself: never a shared constant."""
        f = os.path.join(s.prof, 'DevToolsActivePort')
        for i in range(200):
            if s.p.poll() is not None:
                _crash('chrome exited with %s before it opened a debugging port' % s.p.returncode)
            try:
                with open(f) as fh:
                    port = int(fh.read().split('\n')[0])
                if port:
                    return port
            except Exception:
                pass
            time.sleep(.1)
        _crash('chrome never wrote DevToolsActivePort in %s' % s.prof)

    def cmd(s,m,**p):
        if s.ws is None:
            _crash('cmd on a browser that is not connected')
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
        """Close the page, kill the browser, wait for it, then delete its profile.

        Waiting is the point: a terminated-but-still-running Chrome keeps the port and the profile lock, and
        the next browser in the same gate then attaches to a process that is being torn down underneath it.
        """
        if s.closed:
            return
        s.closed = True
        try: s.ws.close()
        except Exception: pass
        s.ws = None
        try:
            s.p.terminate()
            s.p.wait(timeout=10)
        except Exception:
            try:
                s.p.kill()
                s.p.wait(timeout=10)
            except Exception:
                pass
        # Chrome's network service writes its state files as the browser exits, so a single rmtree can lose a
        # race with a writer that has not finished. Retry until the directory is actually gone.
        for _ in range(30):
            shutil.rmtree(s.prof, ignore_errors=True)
            if not os.path.exists(s.prof):
                break
            time.sleep(0.1)
        if s in _LIVE:
            _LIVE.remove(s)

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
