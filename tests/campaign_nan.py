"""Gate: no number in the State affairs panel prints as NaN, including the Election tab's Campaign
boost row and its "Run ads" button, on a save that predates the research-contract counter.

The failure (build 20261208030000): the Election tab's button read "Run ads NaN". rbonus(k) computed
(branchLv(k)+S.rbonus)*0.01, and a save whose S object has no rbonus key makes that sum NaN, which
runs through perDay().coins -> UNIT() -> the button's cost. This gate boots a game, deletes S.rbonus
(the field a save written before it existed lacks) and requires every tab to print real numbers.

Run: python3 tests/campaign_nan.py
"""
import os, sys, json, time, functools, http.server, threading
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B

ROOT = os.environ.get('ROOT') or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRV = int(os.environ.get('SRVPORT', '10494'))
fails, passes = [], []

BOOT = ("(function(){S.name='T';S.pick=false;beginGame('EGY');closeModal();"
        "var s=document.getElementById('start');if(s)s.style.display='none';"
        "var m=document.getElementById('menu60');if(m)m.style.display='none';"
        "try{P3.st().tut={i:0,done:1}}catch(e){}S.hoff=1;S.speed=0;S.day=150;return 1})()")

KEYS = ['bud', 'bank', 'elec', 'spy', 'ref', 'un', 'cri', 'bm', 'vice', 'cab', 'law', 'mil', 'aid', 'hist']


def check(name, ok, detail=''):
    (passes if ok else fails).append(name)
    print(('PASS ' if ok else 'FAIL ') + name + (' :: ' + str(detail) if detail else ''))


def main():
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', SRV), h)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    b = B(1280, 720, 1)
    try:
        b.go('http://127.0.0.1:%d/index.html' % SRV, 8)
        time.sleep(1.5)
        b.ev(BOOT)
        time.sleep(1.5)
        # the save a build before the research-contract counter wrote: the key is not there at all
        b.ev("(function(){delete S.rbonus;return 1})()")
        for k in KEYS:
            out = json.loads(b.ev(
                "(function(){try{closeModal();closeMain();openNation('%s')}catch(e){return JSON.stringify({err:''+e})}"
                "var d=document.querySelector('.dlg');if(!d)return JSON.stringify({none:1});"
                "var txt=d.textContent;"
                "return JSON.stringify({nan:txt.indexOf('NaN')>=0,"
                "btn:[].slice.call(d.querySelectorAll('.btn')).map(function(e){return e.textContent.trim()})"
                ".filter(function(t){return /Run ads|Borrow|Print|Upgrade/.test(t)})})})()" % k))
            if out.get('err') or out.get('none'):
                check('%s panel renders' % k, False, out)
                continue
            check('%s panel prints no NaN' % k, out['nan'] is False, out.get('btn'))
        ads = b.ev("(function(){try{closeModal();closeMain();openNation('elec')}catch(e){return 'ERR'}var d=document.querySelector('.dlg');"
                   "var b=[].slice.call(d.querySelectorAll('.btn')).filter(function(e){return /Run ads/.test(e.textContent)})[0];"
                   "return b?b.textContent.replace(/\\s+/g,' ').trim():'none'})()")
        ok = isinstance(ads, str) and 'NaN' not in ads and any(ch.isdigit() for ch in ads)
        check('the Run ads button carries a real number', ok, ads)
    finally:
        b.close()
        srv.shutdown()
    print('\n%d passed, %d failed' % (len(passes), len(fails)))
    if fails:
        print('FAILED: ' + '; '.join(fails))
        sys.exit(1)


main()
