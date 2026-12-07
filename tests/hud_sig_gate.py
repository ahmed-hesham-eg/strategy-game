"""Gate: the HUD's change signature must notice every field the HUD prints.

The perf change skips updHUD() when hudSig138() says nothing it prints has moved. That is only sound if
the signature reads every input the HUD's text depends on. If it misses one, that figure goes stale on
screen and no error is raised - the failure is a wrong number, not a crash.

So the property is not "the HUD is cheap", it is: for every numeric state field, if changing that field
changes the HUD's text, it must also change the signature. This gate measures both sides of that
implication directly rather than trusting the list in the commit message.

Run: python3 tests/hud_sig_gate.py            ROOT=/other/tree python3 tests/hud_sig_gate.py
"""
import os, sys, json, time, functools, http.server, threading
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B, playable

ROOT = os.environ.get('ROOT', '.')
PORT = int(os.environ.get('PORT', '9451'))

JS = r"""
(function(){
  if(typeof hudSig138!=='function') return JSON.stringify({err:'no hudSig138'});
  function bar(){var t='';['top','hudl','hudr','armv','vip26'].forEach(function(id){
    var e=document.getElementById(id); if(e) t+='|'+id+':'+e.textContent});
    return t.replace(/\s+/g,' ')}
  var sig0=hudSig138();
  var stable=(hudSig138()===sig0);
  var base=bar(), missing=[], printed=[];
  var keys=Object.keys(S).filter(function(k){return typeof S[k]==='number'});
  for(var i=0;i<keys.length;i++){
    var k=keys[i], old=S[k];
    S[k]=old+1234;
    var sg=hudSig138();
    try{updHUD()}catch(e){}
    var now=bar();
    S[k]=old;
    try{updHUD()}catch(e){}
    if(now!==base){ printed.push(k); if(sg===sig0) missing.push(k); }
  }
  return JSON.stringify({sig_stable_when_idle:stable, printed:printed, missing:missing,
                         n:keys.length, sig_sample:sig0.slice(0,90)});
})()
"""

def main():
    H = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H)
    port = srv.server_address[1]
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    br = B(1280, 720, 1)
    fails = []
    try:
        br.go('http://127.0.0.1:%d/index.html' % port, wait=7)
        playable(br)
        time.sleep(1.0)
        r = json.loads(br.ev(JS) or '{}')
        if r.get('err'):
            print('FATAL %s' % r['err']); sys.exit(2)
        print('numeric fields tried: %d' % r['n'])
        print('fields the HUD prints: %s' % ', '.join(r['printed']))
        print('of those, NOT in the signature: %s' % (', '.join(r['missing']) or 'none'))
        if not r['sig_stable_when_idle']:
            fails.append('hudSig138() is not stable on an unchanged state, so the guard never skips')
        if r['missing']:
            fails.append('the HUD prints %d field(s) the signature ignores: %s' % (len(r['missing']), ', '.join(r['missing'])))
        if not r['printed']:
            fails.append('no field moved the HUD text at all - the probe is not measuring the HUD')
    finally:
        br.close(); srv.shutdown()
    if fails:
        print('FAILED:')
        for f in fails:
            print('  ' + f)
        sys.exit(1)
    print('\nPASS every field the HUD prints is in the signature, and the signature is stable when idle')

main()
