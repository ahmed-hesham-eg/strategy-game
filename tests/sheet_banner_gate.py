"""Gate: the country sheet's banner title never runs under the Dossier button, and stays centred.

map3/dossier3.js:117 injects a `Dossier` button (span.btn.teal.sm.d3btn) into .bn for a foreign country,
absolutely at right:52 and vertically centred. The banner never reserved room for it, so with a long title
the title ran straight through the button: measured on f88614a7 at 1280x720 with Malaysia open, span
383.9..911.2 against a button at 797.5..882.5 - the span covers the whole button and 28.7px past its right
edge; at 1920x993 the same in sheet coordinates, 113.7 CSS px of intrusion (170 device px). IOT, IOA and
ATF reach past the button's left edge at 1280 too.

What this gate holds, on the four widest titles in the country data, at 1280x720 and 1920x993:
  - the sheet opens and the Dossier button is there (so the test is not passing on a sheet with no button);
  - the title's rect and the button's rect do not intersect;
  - the title sits centred inside the banner to within 2px each side.
And at 390x844 and 800x720, where the reserve is on the right only and the title runs flush left:
  - Saudi Arabia's title renders whole, scrollWidth equal to clientWidth on the span, not merely clear of the
    button. Symmetric room at 390 leaves 114.7px of a 344px banner for a 145px title, which read "Saudi Arabia ."
    and clipped the capital off the country the player had just tapped, so the narrow bands keep the right-only
    reserve and this check stops it coming back.

KNOWN GAP, not chased here: the four titles above still clip at 1280 and 1920. On the 580px banner the button's
left edge sits 147px right of centre, so a centred title cannot exceed about 295px, and our titles carry a
parenthetical the reference never shows - ref21 reads "Canada . Ottawa". Dropping those parentheticals is a data
change and a parity question of its own, logged for after the morning report rather than tonight's build.

The titles are the four widest rendered country titles in CD, measured at the 1280 title font:
  MYS 500.5px  "Malaysia . Kuala Lumpur (de jure, legislative and royal)"
  IOT 427.1px  "Br. Indian Ocean Ter. . London (administration)"
  IOA 395.7px  "Indian Ocean Ter. . London (administration)"
  ATF 375.8px  "Fr. S. Antarctic Lands . Port-aux-Francais"
ATF is also the longest single word in the data (Port-aux-Francais, 17 chars), so an ellipsis that only
clips at a space boundary is still exercised.

playable() runs first on every viewport: a gate that passes on a page whose script died proves nothing.

Run:  python3 tests/sheet_banner_gate.py
      ROOT=/path/to/tree python3 tests/sheet_banner_gate.py     (another tree, for the red run)
"""
import os, sys, json, time, functools, http.server, threading
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B, playable

ROOT = os.environ.get('ROOT') or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRV = int(os.environ.get('SRVPORT', '10692'))

BOOT = ("(function(){S.name='T';S.pick=false;beginGame('EGY');closeModal();"
        "var s=document.getElementById('start');if(s)s.style.display='none';"
        "var m=document.getElementById('menu60');if(m)m.style.display='none';"
        "try{P3.st().tut={i:0,done:1}}catch(e){}S.hoff=1;S.speed=0;S.day=150;return 1})()")

MEASURE = r"""
(function(){try{
 var dl=document.querySelectorAll('.dlg.sheet'),d=dl[dl.length-1];if(!d)return JSON.stringify({err:'no sheet'});
 var bn=d.querySelector('.bn');if(!bn)return JSON.stringify({err:'no banner'});
 var sp=bn.querySelector('span'),db=bn.querySelector('.d3btn');
 var R=function(e){var q=e.getBoundingClientRect();return {l:Math.round(q.left*100)/100,r:Math.round(q.right*100)/100,
   t:Math.round(q.top*100)/100,b:Math.round(q.bottom*100)/100,w:Math.round(q.width*100)/100}};
 var cs=sp?getComputedStyle(sp):null;
 var o={bn:R(bn),span:sp?R(sp):null,btn:db?R(db):null,title:sp?sp.textContent:null,
   clip:sp?[sp.clientWidth,sp.scrollWidth]:null,
   ws:cs?cs.whiteSpace:null,to:cs?cs.textOverflow:null,ov:cs?cs.overflow:null,disp:cs?cs.display:null};
 if(o.span&&o.btn){o.hit=!!(o.span.l<o.btn.r-0.5&&o.span.r>o.btn.l+0.5&&o.span.t<o.btn.b-0.5&&o.span.b>o.btn.t+0.5);
   o.gapL=Math.round((o.span.l-o.bn.l)*100)/100;o.gapR=Math.round((o.bn.r-o.span.r)*100)/100;
   o.offCentre=Math.round(Math.abs(o.gapL-o.gapR)*100)/100;}
 return JSON.stringify(o)}catch(e){return JSON.stringify({err:String(e)})}})()
"""

fails, passes = [], []

def ck(name, ok, detail=''):
    print(('PASS ' if ok else 'FAIL ') + name + ('' if ok else '   <- ' + str(detail)))
    (passes if ok else fails).append(name)

TITLES = [('MYS', 'Malaysia . Kuala Lumpur (de jure, legislative and royal)', 500.5),
          ('IOT', 'Br. Indian Ocean Ter. . London (administration)', 427.1),
          ('IOA', 'Indian Ocean Ter. . London (administration)', 395.7),
          ('ATF', 'Fr. S. Antarctic Lands . Port-aux-Francais', 375.8)]

def run(W, H, tag):
    b = B(W, H, 1)
    try:
        b.go('http://127.0.0.1:%d/index.html' % SRV, 8); time.sleep(1.2)
        live = playable(b)
        print('   %s: playable, S.day %s -> %s' % (tag, live.get('d0'), live.get('d1')))
        b.ev(BOOT); time.sleep(0.9)
        for iso, title, natural in TITLES:
            b.ev("(function(){try{closeModal()}catch(e){};openSheet('%s',0);return 1})()" % iso); time.sleep(1.1)
            d = json.loads(b.ev(MEASURE) or '{}')
            if d.get('err') or not d.get('span') or not d.get('btn'):
                ck('%s %s: the sheet opens with a Dossier button' % (tag, iso), False, d)
                continue
            ck('%s %s: the sheet opens with a Dossier button' % (tag, iso), True)
            print('   %s %s: span %s..%s btn %s..%s clip %s gaps %s/%s'
                  % (tag, iso, d['span']['l'], d['span']['r'], d['btn']['l'], d['btn']['r'], d['clip'], d['gapL'], d['gapR']))
            ck('%s %s: the title does not reach the Dossier button' % (tag, iso), not d['hit'],
               {'span': [d['span']['l'], d['span']['r']], 'btn': [d['btn']['l'], d['btn']['r']]})
            ck('%s %s: the title is centred in the banner (2px)' % (tag, iso), d['offCentre'] <= 2.0,
               {'gapL': d['gapL'], 'gapR': d['gapR'], 'off': d['offCentre']})
    finally:
        b.close()

def run_narrow(W, H, tag, iso='SAU'):
    """The narrow bands keep the title whole: no ellipsis at all, not just clear of the button."""
    b = B(W, H, 1)
    try:
        b.go('http://127.0.0.1:%d/index.html' % SRV, 8); time.sleep(1.2)
        live = playable(b)
        print('   %s: playable, S.day %s -> %s' % (tag, live.get('d0'), live.get('d1')))
        b.ev(BOOT); time.sleep(0.9)
        b.ev("(function(){openSheet('%s',0);return 1})()" % iso); time.sleep(1.1)
        d = json.loads(b.ev(MEASURE) or '{}')
        if d.get('err') or not d.get('span') or not d.get('clip'):
            ck('%s %s: the title renders whole (no ellipsis)' % (tag, iso), False, d); return
        print('   %s %s: span %s..%s clip %s gaps %s/%s' % (tag, iso, d['span']['l'], d['span']['r'], d['clip'],
                                                          d.get('gapL'), d.get('gapR')))
        ck('%s %s: the title renders whole (no ellipsis)' % (tag, iso), d['clip'][0] == d['clip'][1],
           {'clientWidth': d['clip'][0], 'scrollWidth': d['clip'][1], 'title': d['title']})
    finally:
        b.close()

def main():
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', SRV), functools.partial(Q, directory=ROOT))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    try:
        for (W, H) in [(1280, 720), (1920, 993)]:
            run(W, H, '%dx%d' % (W, H))
        for (W, H) in [(390, 844), (800, 720)]:
            run_narrow(W, H, '%dx%d' % (W, H))
    finally:
        srv.shutdown()
    print('\nsheet_banner_gate: %d checks, %d passed, %d failed' % (len(passes) + len(fails), len(passes), len(fails)))
    sys.exit(1 if fails else 0)

main()
