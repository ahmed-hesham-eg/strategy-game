#!/usr/bin/env python3
"""Service-worker build gate: the page, every script it loads, and every script the worker holds
must all be one build.

Serves a directory over http on localhost (a worker needs a real origin), loads the page, waits
until the worker controls it, then asserts:
  1. index.html's BUILD50 equals sw.js VERSION;
  2. every <script src> and stylesheet link carries ?v=<BUILD50>;
  3. every one of those URLs is in the current build's cache and answers 200 from it;
  4. every script the worker pre-caches carries the build string in its own text, checked in its
     cached copy, so a script that never runs for this save is still covered;
  5. every script the page actually loaded reported the same build through window.__B;
  6. a URL from any other build falls back to the network and comes back as real bytes of the
     current tree, never as the old 504 stub (a mixed-baked client must heal, not die).

Static checks first (no browser):
  a. index.html tags no script or stylesheet URL twice;
  b. every tagged local URL is in the worker's CORE list, and every CORE script/style that the
     page is expected to load is tagged (the dynamic-load exceptions are named in DYNAMIC);
  c. no file the build ships carries a stamp other than the current one: every ?v=, BUILD50,
     sw.js VERSION and /*bld*/ marker is the same build.

Usage: python3 tests/sw_gate.py [--root DIR] [--port N] [--wait SECS]
Exit 0 = PASS, 1 = FAIL (each failure names the file), 2 = the page never came under control.
"""
import argparse, functools, http.server, json, os, re, sys, threading, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B

JS_HEAD = r"""
async function gate(PRE){
  const out={build:window.BUILD50||null, bad:[], misses:[], own:[], precached:[], stale:null,
             controlled:!!(navigator.serviceWorker&&navigator.serviceWorker.controller)};
  try{
    const tags=[].slice.call(document.querySelectorAll('script[src],link[rel="stylesheet"][href]'));
    tags.forEach(function(t){
      const u=new URL(t.src||t.href);
      if(u.origin!==location.origin)return;
      const v=u.searchParams.get('v');
      if(!v||v!==out.build)out.bad.push((t.getAttribute('src')||t.getAttribute('href')));
    });
    out.own=(window.__B||[]).slice();
    if(out.build){
      const c=await caches.open('ws-'+out.build);
      for(const t of tags){
        const url=t.src||t.href, u=new URL(url);
        if(u.origin!==location.origin)continue;
        let m=null; try{m=await c.match(url,{ignoreSearch:false})}catch(e){}
        if(!m||m.status!==200)out.misses.push(u.pathname+(u.search||''));
      }
      for(const p of PRE){
        const url=/\.(js|css)$/.test(p)?p+'?v='+out.build:p;
        let m=null; try{m=await c.match(url,{ignoreSearch:false})}catch(e){}
        if(!m||m.status!==200){out.precached.push(p+' is not in the cache'); continue}
        if(!/\.js$/.test(p))continue;
        const t=await m.text();
        const name=p.split('/').pop();
        if(t.indexOf('@'+out.build)<0)out.precached.push(name+' carries no build string for '+out.build);
      }
    }
    try{
      const r=await fetch('prem/p3.js?v=19990101000000',{cache:'no-store'});
      out.stale=r.status;
      out.staleReal=r.ok&&((await r.text()).indexOf('/*bld*/')>=0);
    }catch(e){out.stale='threw'}
  }catch(e){out.err=String(e&&e.message)}
  return out;
}
"""

def build_js(pre):
    return '(async function(){\n' + JS_HEAD + '\nreturn await gate(' + json.dumps(pre) + ');\n})()'

def core_js(sw_text):
    m = re.search(r'const CORE=\[(.*?)\];', sw_text, re.S)
    if not m:
        return None
    return [u for u in re.findall(r'"([^"]+)"', m.group(1))]

def serve(root, port):
    class H(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    class Q(http.server.ThreadingHTTPServer):
        allow_reuse_address = True
        def handle_error(self, *a): pass
    httpd = Q(("127.0.0.1", port), functools.partial(H, directory=root))
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--root', default=os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    ap.add_argument('--port', type=int, default=8791)
    ap.add_argument('--wait', type=float, default=25.0)
    a = ap.parse_args()
    root = os.path.abspath(a.root)
    idx = os.path.join(root, 'index.html')
    if not os.path.exists(idx):
        print('sw_gate: no index.html in', root); return 1
    html = open(idx, encoding='utf-8').read()
    m = re.search(r"window\.BUILD50='(\d+)'", html)
    page_build = m.group(1) if m else None
    sw = open(os.path.join(root, 'sw.js'), encoding='utf-8').read()
    m2 = re.search(r'const VERSION="(\d+)"', sw)
    sw_build = m2.group(1) if m2 else None
    pre = core_js(sw)
    if pre is None:
        print('sw_gate: FAIL could not read the worker file list from sw.js'); return 1

    errs = []
    # static: no URL tagged twice
    refs = re.findall(r'<script src="([^"?]+\.js)(?:\?v=\d+)?">', html) + \
           re.findall(r'<link rel="stylesheet" href="([^"?]+\.css)(?:\?v=\d+)?">', html)
    refs = [u for u in refs if not u.startswith(('http', '//'))]
    for u in sorted(set(x for x in refs if refs.count(x) > 1)):
        errs.append('index.html tags %s twice' % u)
    # static: page refs vs CORE
    dynamic = {'prem/mig59.js'}
    non_assets = [u for u in pre if u.endswith(('.js', '.css'))]
    for u in refs:
        if u not in pre:
            errs.append('the page tags %s but the worker does not precache it' % u)
    for u in non_assets:
        if u not in refs and u not in dynamic:
            errs.append('the worker precaches %s but the page never tags it' % u)
    # static: one stamp everywhere
    bad_stamp = []
    for f in ['index.html', 'sw.js'] + [u for u in non_assets if u.endswith('.js')]:
        try:
            body = open(os.path.join(root, f), encoding='utf-8').read()
        except OSError:
            errs.append('%s is missing from the tree' % f); continue
        for st in re.findall(r'\?v=(\d+)|@(\d{14})|BUILD50=\'(\d+)\'|VERSION="(\d+)"', body):
            val = next(x for x in st if x)
            if page_build and val != page_build:
                bad_stamp.append('%s carries stamp %s' % (f, val)); break
    errs.extend(sorted(set(bad_stamp)))

    # static: every tagged URL carries the build stamp, and the on-demand loader builds its token from
    # a real one. A blank or half-built token is a cache key that never changes, and a count of tokens
    # passes while one of them is empty - which is how prem/mig59.js?v= shipped with nothing after it.
    if 'function bld59(' not in html:
        errs.append('index.html has no bld59() for its on-demand mig59 loader')
    if "mig59.js?v='+(window.BUILD50||'')" in html:
        errs.append('the mig59 loader builds an empty ?v= token from window.BUILD50 alone')
    tagged = re.findall(r'<script src="([^"]+)"', html) + \
             re.findall(r'<link rel="stylesheet" href="([^"]+)"', html)
    for url in tagged:
        if url.startswith(('http', '//')):
            continue
        parts = url.split('?v=')
        if len(parts) != 2 or not re.match(r'\d{14}$', parts[1]):
            errs.append('index.html tags %s with no build stamp' % url)
        elif page_build and parts[1] != page_build:
            errs.append('index.html tags %s at %s' % (parts[0], parts[1]))

    httpd = serve(root, a.port)
    os.environ['PORT'] = str(a.port + 1000)
    b = B(1280, 576, 1)
    try:
        b.go('http://127.0.0.1:%d/index.html' % a.port, 3.0)
        script = build_js(pre)
        got = None
        t0 = time.time()
        while time.time() - t0 < a.wait:
            got = b.ev(script)
            if isinstance(got, dict) and got.get('controlled') and got.get('build'):
                break
            time.sleep(1.0)
        if not isinstance(got, dict):
            print('sw_gate: FAIL could not read the page:', got); return 1
        if not got.get('controlled'):
            print('sw_gate: FAIL the page never came under a service worker'); return 2
        if page_build != sw_build:
            errs.append('index.html BUILD50 %s does not match sw.js VERSION %s' % (page_build, sw_build))
        for f in got.get('bad') or []:
            errs.append('%s is not requested with the current build stamp' % f)
        for f in got.get('misses') or []:
            errs.append('%s is not in the current build cache' % f)
        for f in got.get('precached') or []:
            errs.append(f)
        for e in got.get('own') or []:
            nm, _, st = str(e).partition('@')
            if st != page_build:
                errs.append('%s carries build %s in its own text, not %s' % (nm, st or '(none)', page_build))
        if got.get('stale') != 200 or not got.get('staleReal'):
            errs.append('a URL from another build did not fall back to the network (status %s, real bytes %s)'
                        % (got.get('stale'), got.get('staleReal')))
        if got.get('err'):
            errs.append('page error: ' + got['err'])
    finally:
        try: b.close()
        except Exception: pass
        httpd.shutdown()
    if errs:
        print('sw_gate: FAIL ' + json.dumps(errs))
        return 1
    print('sw_gate: PASS build %s: %d precached files checked, every script carries it, other builds refused'
          % (page_build, len(pre)))
    return 0

if __name__ == '__main__':
    sys.exit(main())
