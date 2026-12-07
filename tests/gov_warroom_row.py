"""Gate: the Government panel's War room row must name the screen it actually opens.

The row at index.html:3962 carries the caption "War room / Readiness, morale, upkeep, last battle" and
onclick openWar18(), and openWar18() is MA3's Army screen (six parchment unit cards, deployment point) -
ref02, measured in DECISIONS 229. The caption names a phase-6 screen that no longer lives at that address.

This gate is written so it passes whichever honest fix lands, and fails the current tree:
  - if the press lands on the six unit cards, the caption must not promise readiness, morale, upkeep or a
    last battle;
  - if the press lands on the war room (Reputation, war exhaustion, army loyalty), the caption must say so.

Nothing is spent or confirmed: the card opens a screen, the gate reads it, closes it.

Run: python3 tests/gov_warroom_row.py
     ROOT=/path/to/tree python3 tests/gov_warroom_row.py
"""
import os, sys, json, time, functools, http.server, threading, base64
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B

ROOT = os.environ.get('ROOT') or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = int(os.environ.get('PORT', '10488'))
SHOTS = os.environ.get('SHOTS') or ''
LABEL = os.environ.get('LABEL') or 'run'
fails, passes = [], []

BOOT = ("(function(){S.name='T';S.pick=false;beginGame('EGY');closeModal();"
        "var s=document.getElementById('start');if(s)s.style.display='none';"
        "var m=document.getElementById('menu60');if(m)m.style.display='none';"
        "P3.st().tut={i:0,done:1};S.hoff=1;S.speed=0;S.day=150;return 1})()")

UNITS = ['Infantry', 'Cannons', 'APC', 'Tanks', 'Helicopters', 'Bombers']
PROMISES = ['readiness', 'morale', 'upkeep', 'last battle', 'war room']


def check(name, ok, detail=''):
    (passes if ok else fails).append(name)
    print(('PASS ' if ok else 'FAIL ') + name + (' :: ' + str(detail) if detail else ''))


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def main():
    if SHOTS:
        os.makedirs(SHOTS, exist_ok=True)
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', PORT), functools.partial(Quiet, directory=ROOT))
    threading.Thread(target=srv.serve_forever, daemon=True).start()

    sizes = [(1280, 576), (800, 720)]
    if os.environ.get('SIZES'):
        sizes = [tuple(int(v) for v in s.split('x')) for s in os.environ['SIZES'].split(',')]

    for (W, H) in sizes:
        tag = '%dx%d' % (W, H)
        b = B(W, H, 1)
        try:
            b.go('http://127.0.0.1:%d/index.html' % PORT, 7)
            time.sleep(1.5)
            b.ev(BOOT)
            time.sleep(1.4)

            b.ev("(function(){closeModal();openGov();return 1})()")
            time.sleep(1.0)

            row = b.ev("""(function(){var els=[...document.querySelectorAll('[onclick]')].filter(function(e){
return /openWar18/.test(e.getAttribute('onclick'))});
if(!els.length)return '';
var e=els[0];var r=e.getBoundingClientRect();
var cap=e.innerText.replace(/\\s+/g,' ').trim();
return JSON.stringify([Math.round((r.left+r.right)/2),Math.round((r.top+r.bottom)/2),cap,e.getAttribute('onclick')])})()""")
            if not row:
                check(tag + ' the Government panel carries a War room card', False, 'no card with openWar18() found')
                continue
            x, y, cap, oc = json.loads(row)
            check(tag + ' the Government panel carries a War room card', True, '%r -> %s' % (cap, oc))

            b.cmd('Input.dispatchMouseEvent', type='mouseMoved', x=x, y=y, button='none')
            b.cmd('Input.dispatchMouseEvent', type='mousePressed', x=x, y=y, button='left', clickCount=1)
            b.cmd('Input.dispatchMouseEvent', type='mouseReleased', x=x, y=y, button='left', clickCount=1)
            time.sleep(.9)

            if SHOTS:
                r = b.cmd('Page.captureScreenshot', format='png')
                open(os.path.join(SHOTS, '%s-%s-gov-warroom.png' % (LABEL, tag)), 'wb').write(base64.b64decode(r['data']))

            m = b.ev("""(function(){var m=document.querySelector('#f2 .mdl');if(!m)return '';
var t=m.querySelector('.bn');return JSON.stringify({title:(t?t.textContent.trim():''),
body:(m.innerText||'').replace(/\\s+/g,' '),cls:(m.querySelector('.dlg')||{}).className||''})})()""")
            if not m:
                check(tag + ' pressing the row opens a dialog', False, 'no dialog')
                continue
            d = json.loads(m)
            body = d['body']
            check(tag + ' pressing the row opens a dialog', True, 'title %r' % d['title'])

            roster = sum(1 for u in UNITS if u in body)
            war_room = ('Reputation' in body) and ('Army loyalty' in body or 'War exhaustion' in body)
            check(tag + ' the screen it opens is the six-card army screen', roster >= 6,
                  '%d of 6 unit names, war-room figures present: %s' % (roster, war_room))

            low = cap.lower()
            if roster >= 6 and not war_room:
                bad = [p for p in PROMISES if p in low]
                check(tag + ' the caption names the screen it opens', not bad,
                      'caption promises %s but the screen is the army roster' % bad if bad else cap)
            else:
                check(tag + ' the caption names the screen it opens', 'war room' in low, cap)

            b.ev("(function(){try{closeModal()}catch(e){};try{closeMain()}catch(e){};return 1})()")
            time.sleep(.3)
        finally:
            b.close()

    print('\n%d passed, %d failed' % (len(passes), len(fails)))
    if fails:
        print('FAILED:')
        for f in fails:
            print('  - ' + f)
    sys.exit(1 if fails else 0)


main()
