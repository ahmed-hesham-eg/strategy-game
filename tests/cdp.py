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


def on_screen(br, sel, container, label=''):
    """Is this element actually visible to the player, inside the container it scrolls in?

    One implementation, used by every gate that needs the question answered, so a gate and a helper cannot
    drift apart until one of them is quietly wrong. Five assertions:

      1. it has a non-zero intersection with the container's client box - not merely present in the DOM,
         and not scrolled out of view above or below it;
      2. it sits FULLY inside that client box, not merely overlapping it by a pixel;
      3. no ancestor clips it to nothing: display:none, visibility:hidden, opacity:0, or an ancestor whose
         own box it does not intersect while that ancestor hides its overflow;
      4. the centre of the visible part hit-tests to the element or one of its descendants, so a row that is
         technically on screen but painted over by a dialog, a pill or a fixed bar fails;
      5. the container that was measured is the one the document actually resolves: if the selector matches
         several nodes, the last is measured and `same` says whether it is the node getElementById returns.

    The container's client box is converted into rect space by the element's own zoom factor, because a
    dialog can carry a CSS zoom (PREF22.size) that scales rects but not clientWidth; comparing the two
    without that conversion is how a zoomed panel reads as visible when it is not.

    Returns {ok, why:[...], inter, el, client, hit, hitTag, scroll:[scrollTop,scrollHeight,clientHeight],
    n, same, z, disp}. The caller prints it; a gate that asserts presence without this passes on a broken screen.
    """
    js = r"""(function(){
 var SEL=__SEL__, CSEL=__CSEL__;
 var el=document.querySelector(SEL), bodies=document.querySelectorAll(CSEL);
 var ct=bodies[bodies.length-1];
 function tag(e){return e?e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+(e.className&&typeof e.className==='string'?'.'+e.className.trim().split(/\s+/).join('.'):''):null}
 if(!el)return JSON.stringify({ok:false,why:['no element matches '+SEL],n:bodies.length});
 if(!ct)return JSON.stringify({ok:false,why:['no container matches '+CSEL],n:bodies.length});
 var same=ct.id?(ct===document.getElementById(ct.id)):true;
 var er=el.getBoundingClientRect(), cr=ct.getBoundingClientRect();
 var cs=getComputedStyle(ct);
 var z=(cr.width/(ct.offsetWidth||cr.width))||1;
 var bl=(parseFloat(cs.borderLeftWidth)||0)*z, bt=(parseFloat(cs.borderTopWidth)||0)*z;
 var client={l:cr.left+bl,t:cr.top+bt,r:cr.left+bl+ct.clientWidth*z,b:cr.top+bt+ct.clientHeight*z};
 var l=Math.max(er.left,client.l), t=Math.max(er.top,client.t),
     r=Math.min(er.right,client.r), b=Math.min(er.bottom,client.b);
 var inter=Math.max(0,r-l)*Math.max(0,b-t);
 var inside=(er.top>=client.t-1&&er.bottom<=client.b+1&&er.left>=client.l-1&&er.right<=client.r+1);
 var why=[];
 if(inter<=0)why.push('no overlap with the scroll body (element '+
   [Math.round(er.left),Math.round(er.top),Math.round(er.right),Math.round(er.bottom)]+', body '+
   [Math.round(client.l),Math.round(client.t),Math.round(client.r),Math.round(client.b)]+')');
 else if(!inside)why.push('only partly inside the scroll body (element '+
   [Math.round(er.left),Math.round(er.top),Math.round(er.right),Math.round(er.bottom)]+', body '+
   [Math.round(client.l),Math.round(client.t),Math.round(client.r),Math.round(client.b)]+')');
 if(!same)why.push('the container measured is not the one getElementById resolves ('+bodies.length+' match '+CSEL+')');
 for(var n=el;n&&n!==document.documentElement;n=n.parentElement){
   var st=getComputedStyle(n);
   if(st.display==='none')why.push('display:none on '+tag(n));
   if(st.visibility==='hidden'||st.visibility==='collapse')why.push('visibility:'+st.visibility+' on '+tag(n));
   if(parseFloat(st.opacity)===0)why.push('opacity:0 on '+tag(n));
   if(n!==el&&n!==document.body&&(st.overflow!=='visible'||st.overflowX!=='visible'||st.overflowY!=='visible')){
     var nb=n.getBoundingClientRect();
     var ov=Math.max(0,Math.min(er.right,nb.right)-Math.max(er.left,nb.left))*
            Math.max(0,Math.min(er.bottom,nb.bottom)-Math.max(er.top,nb.top));
     if(ov<=0)why.push('clipped to nothing by '+tag(n)+' (overflow:'+st.overflow+')');
   }
 }
 var hit=null,hitTag=null;
 if(inter>0){
   var cx=Math.min(Math.max((l+r)/2,0),innerWidth-1), cy=Math.min(Math.max((t+b)/2,0),innerHeight-1);
   var at=document.elementFromPoint(cx,cy); hitTag=tag(at);
   hit=!!(at&&(at===el||el.contains(at)));
   if(!hit)why.push('the centre of the visible part hits '+(hitTag||'nothing')+' instead');
 }
 return JSON.stringify({ok:inter>0&&inside&&same&&hit===true&&why.length===0,why:why,inter:Math.round(inter),
  n:bodies.length,same:same,z:Math.round(z*1000)/1000,disp:cs.display,
  el:[Math.round(er.left),Math.round(er.top),Math.round(er.right),Math.round(er.bottom)],
  client:[Math.round(client.l),Math.round(client.t),Math.round(client.r),Math.round(client.b)],
  hit:hit,hitTag:hitTag,scroll:[Math.round(ct.scrollTop),Math.round(ct.scrollHeight),Math.round(ct.clientHeight)]})})()"""
    import json as _j
    js = js.replace('__SEL__', _j.dumps(sel)).replace('__CSEL__', _j.dumps(container))
    try:
        return _j.loads(br.ev(js) or '{}')
    except Exception as e:
        return {'ok': False, 'why': ['the probe did not return JSON: %s' % e]}
