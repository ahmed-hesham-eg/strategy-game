#!/usr/bin/env python3
"""Fresh-boot state gate: the state a first-time player lands on must be a whole state.

The defect this exists for (2026-12-07, served build 950000): `S=newState()` runs at the top of the
inline block, while two IIFEs much later in the same file push fourteen more buildings into BLD. The
boot state therefore held a count for 20 of the 34 buildings, and `elecUse()` summed `undefined*use`
into NaN, so a fresh load read Power "9316/NaN" and Workers "NaN%". Nothing re-seeded, and no test
caught it because every test started by loading a save or pressing New Game - both of which call
newState() again, after the pushes, and both of which were fine.

Asserts, on a genuinely fresh load with no game started:
  1. S.bcnt carries a number for every building in BLD - the count equals BLD.length and no id is
     missing, which is the fix itself (a guard alone would leave this failing);
  2. elecGen() and elecUse() are finite;
  3. the Government sheet draws Power as a pair of numbers and carries no "NaN" anywhere;
  4. the guard stands on its own: delete two counts at runtime and elecUse() is still finite;
  5. the ordinary path is unaffected: New Game still produces a whole state and no NaN.

Usage: python3 tests/boot_state.py [--root DIR] [--port N]
Exit 0 = PASS, 1 = FAIL.
"""
import argparse, functools, http.server, json, os, sys, threading, time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B

PROBE = r"""
(function(){try{
  var miss=BLD.filter(function(x){return typeof (S.bcnt||{})[x.id]!=='number'}).map(function(x){return x.id});
  var g=elecGen(), u=elecUse();
  var out={bld:BLD.length,keys:Object.keys(S.bcnt||{}).length,missing:miss,gen:g,use:u};
  try{openGov();var t=document.body.innerText;
    out.sheetNaN=(t.match(/NaN/g)||[]).length;
    out.power=(t.match(/\d[\d,]*\s*\/\s*(?:NaN|[\d,]+)/)||['none'])[0];
    var lines=t.split('\n').map(function(s){return s.trim()}).filter(function(s){return s});
    var i=lines.indexOf('Workers'); out.workers=i>=0?lines[i+1]:'none';
    closeModal();
  }catch(e){out.sheet='ERR '+e}
  /* the guard on its own: two counts missing at runtime must not make a readout NaN */
  var save=[S.bcnt.spaceport,S.bcnt.bakery];
  delete S.bcnt.spaceport; delete S.bcnt.bakery;
  out.guardUse=elecUse();
  S.bcnt.spaceport=save[0]; S.bcnt.bakery=save[1];
  return JSON.stringify(out);
}catch(e){return JSON.stringify({err:String(e)})}})()
"""

NEWGAME = r"""
(function(){try{S.name='T';S.pick=false;beginGame('EGY');closeModal();closeModal();setSpeed(0);
  var miss=BLD.filter(function(x){return typeof (S.bcnt||{})[x.id]!=='number'}).map(function(x){return x.id});
  return JSON.stringify({keys:Object.keys(S.bcnt||{}).length,bld:BLD.length,missing:miss,
    gen:elecGen(),use:elecUse()});
}catch(e){return JSON.stringify({err:String(e)})}})()
"""


class Quiet(http.server.ThreadingHTTPServer):
    allow_reuse_address = True
    def handle_error(self, *a):
        pass


class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--root', default=os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    ap.add_argument('--port', type=int, default=8760)
    a = ap.parse_args()
    httpd = Quiet(("127.0.0.1", a.port), functools.partial(Handler, directory=a.root))
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    os.environ['PORT'] = str(a.port + 1000)
    errs = []
    b = B(1280, 576, 1)
    try:
        b.go('http://127.0.0.1:%d/index.html' % a.port, 5.0)
        time.sleep(1.6)
        boot = json.loads(b.ev(PROBE))
        if boot.get('err'):
            errs.append('the fresh boot threw: %s' % boot['err'])
            boot = {}
        print('fresh boot: BLD %s, S.bcnt %s keys, missing %s, gen %s, use %s, Power "%s", Workers "%s", NaN on the sheet %s'
              % (boot.get('bld'), boot.get('keys'), boot.get('missing'), boot.get('gen'), boot.get('use'),
                 boot.get('power'), boot.get('workers'), boot.get('sheetNaN')))
        if boot.get('missing'):
            errs.append('the boot state has no count for %s' % ', '.join(boot['missing']))
        if boot.get('keys') != boot.get('bld'):
            errs.append('S.bcnt holds %s keys for %s buildings' % (boot.get('keys'), boot.get('bld')))
        for k in ('gen', 'use'):
            v = boot.get(k)
            if not isinstance(v, (int, float)) or v != v:
                errs.append('elec%s() is %r on a fresh boot' % ('Gen' if k == 'gen' else 'Use', v))
        if boot.get('sheetNaN'):
            errs.append('the Government sheet draws NaN %s times' % boot['sheetNaN'])
        if not (boot.get('power') or '').replace(' ', '').replace(',', '').replace('/', '').isdigit():
            errs.append('the Power tile reads %r' % boot.get('power'))
        if not (boot.get('workers') or '').rstrip('%').replace(',', '').isdigit():
            errs.append('the Workers tile reads %r' % boot.get('workers'))
        gu = boot.get('guardUse')
        if not isinstance(gu, (int, float)) or gu != gu:
            errs.append('elecUse() is %r with two counts deleted - the guard is not standing' % (gu,))
        else:
            print('guard alone: elecUse() %s with spaceport and bakery deleted' % gu)
        ng = json.loads(b.ev(NEWGAME))
        print('new game  : BLD %s, S.bcnt %s keys, missing %s, gen %s, use %s'
              % (ng.get('bld'), ng.get('keys'), ng.get('missing'), ng.get('gen'), ng.get('use')))
        if ng.get('err'):
            errs.append('New Game threw: %s' % ng['err'])
        elif ng.get('missing') or ng.get('keys') != ng.get('bld'):
            errs.append('New Game leaves %s keys for %s buildings (missing %s)'
                        % (ng.get('keys'), ng.get('bld'), ng.get('missing')))
        for k in ('gen', 'use'):
            v = ng.get(k)
            if not isinstance(v, (int, float)) or v != v:
                errs.append('elec%s() is %r after New Game' % ('Gen' if k == 'gen' else 'Use', v))
    finally:
        try:
            b.close()
        except Exception:
            pass
        httpd.shutdown()
    if errs:
        print('BOOT GATE FAIL')
        for e in errs:
            print(' - ' + e)
        return 1
    print('BOOT GATE PASS')
    return 0


if __name__ == '__main__':
    sys.exit(main())
