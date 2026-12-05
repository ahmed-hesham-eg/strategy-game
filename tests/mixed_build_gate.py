#!/usr/bin/env python3
"""Mixed-build gate: a worker must refuse to bake a page from another build.

Simulates a non-atomic deploy: the server hands out the tree's real files, except index.html,
whose BUILD50 is rewritten to a wrong build on the way out. A worker that precaches that page
must fail its own install (checkBaked in sw.js) instead of activating over a page it cannot
serve. The page itself keeps working over the network, because a refused install leaves the
client uncontrolled rather than stranded.

Asserts:
  1. the page loads and its own scripts run (it is served without a worker);
  2. the worker's install settles (no installing worker left);
  3. the page never comes under the new worker's control.

Usage: python3 tests/mixed_build_gate.py [--root DIR] [--port N] [--wait SECS]
Exit 0 = PASS (install refused), 1 = FAIL (mixed build baked, or page broken), 2 = harness error.
"""
import argparse, functools, http.server, os, re, sys, threading, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B

PROBE = r"""
(async function(){
  const out={title:document.title||null, ran:!!(window.BUILD50||window.__B), controlled:null, settled:false, states:[]};
  if(!('serviceWorker' in navigator))return out;
  const reg=await navigator.serviceWorker.getRegistration();
  if(!reg)return out;
  out.controlled=!!navigator.serviceWorker.controller;
  for(const k of ['installing','waiting','active']){
    const w=reg[k];
    out.states.push(k+':'+(w?w.state:'none'));
  }
  out.settled=!reg.installing||reg.installing.state==='redundant';
  return out;
})()
"""

def serve_mixed(root, port, real_build):
    wrong = '19990101000000' if real_build != '19990101000000' else '19990101000001'
    class H(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
        def send_head(self):
            if self.path.split('?')[0].endswith('/index.html') or self.path.split('?')[0].endswith('/'):
                body = open(os.path.join(root, 'index.html'), 'rb').read().decode('utf-8')
                body = body.replace("window.BUILD50='%s'" % real_build, "window.BUILD50='%s'" % wrong)
                data = body.encode('utf-8')
                self.send_response(200)
                self.send_header('Content-Type', 'text/html')
                self.send_header('Content-Length', str(len(data)))
                self.send_header('Cache-Control', 'no-cache')
                self.end_headers()
                self.wfile.write(data)
                return None
            return http.server.SimpleHTTPRequestHandler.send_head(self)
    class Q(http.server.ThreadingHTTPServer):
        allow_reuse_address = True
        def handle_error(self, *a): pass
    httpd = Q(("127.0.0.1", port), functools.partial(H, directory=root))
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--root', default=os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    ap.add_argument('--port', type=int, default=8794)
    ap.add_argument('--wait', type=float, default=20.0)
    a = ap.parse_args()
    root = os.path.abspath(a.root)
    html = open(os.path.join(root, 'index.html'), encoding='utf-8').read()
    m = re.search(r"window\.BUILD50='(\d+)'", html)
    if not m:
        print('mixed_build_gate: FAIL no BUILD50 in index.html'); return 1
    real_build = m.group(1)

    httpd = serve_mixed(root, a.port, real_build)
    os.environ['PORT'] = str(a.port + 1000)
    b = B(1280, 576, 1)
    try:
        b.go('http://127.0.0.1:%d/index.html' % a.port, 3.0)
        got = None
        saw_reg = False
        t0 = time.time()
        while time.time() - t0 < a.wait:
            got = b.ev(PROBE)
            if isinstance(got, dict):
                if got.get('states'):
                    saw_reg = True
                if got.get('controlled'):
                    break
                if saw_reg and not got.get('states'):
                    # the registration appeared, the install failed, and the registration was
                    # discarded: the mixed bake was refused
                    got['settled'] = True
                    break
                if got.get('settled') and got.get('states'):
                    break
            time.sleep(0.5)
        if not isinstance(got, dict) or got.get('title') is None:
            print('mixed_build_gate: FAIL could not read the page: %s' % (got,)); return 2
        if not saw_reg:
            print('mixed_build_gate: FAIL the page never registered a worker: %s' % (got,)); return 2
        errs = []
        if not got.get('ran'):
            errs.append('the page did not run its own scripts over the network')
        if not got.get('settled'):
            errs.append("the worker's install never settled (states %s)" % got.get('states'))
        if got.get('controlled'):
            errs.append('the worker activated over a page from another build (states %s)' % got.get('states'))
        if errs:
            print('mixed_build_gate: FAIL ' + '; '.join(errs)); return 1
        print('mixed_build_gate: PASS build %s: install of a mixed bake was refused, page stayed up uncontrolled (last states: %s)'
              % (real_build, ', '.join(got.get('states') or ['registration discarded after failed install'])))
        return 0
    finally:
        try: b.close()
        except Exception: pass
        httpd.shutdown()

if __name__ == '__main__':
    sys.exit(main())
