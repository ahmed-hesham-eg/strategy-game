"""Gate: each tile on the country sheet's Contracts page opens what its own caption says.

The defect this proves: on the base tree the five locked tiles (Embassy, Non-Aggression Pact, Defensive
Alliance, Trade Agreement, Research Contract) all ran actClick('embassy'), because a renderSheet wrapper in
src/ui/fix50.js rewrote every .acard that carried the "Open an embassy first" line to the embassy flow.
Pressing the pact opened a dialog titled "Embassy · Libya".

Every press is a real mouse press (Input.dispatchMouseEvent) at the card's own centre, re-read immediately
before that press. The sheet is opened the way a player opens it, by pressing Libya on the map.

The rule under test is the user's own sentence: the dialog must be titled what the tile says. So the check
is caption-against-title, read from the DOM at the moment of the press, not a name hardcoded in this file.

Two fixtures, answering two different questions:
  A. no embassy in Libya (the state the audit measured): every one of the five tiles opens a dialog
     titled with its own caption, carrying its own reason, with no Start and no Instantly.
  B. embassy open, relations 70, pact signed: every one of the five opens its own working dialog with its
     own Start. This passes on the base tree too - it is the proof that the four dialogs already existed
     and that only the locked path was wired wrong.

Nothing is ever confirmed: no Start, no Instantly, no treaty. Coins, gems, the order queue and the day are
compared before and after each fixture.

Run: python3 tests/contract_tiles.py                      (this tree)
     ROOT=/path/to/base python3 tests/contract_tiles.py    (the before-tree)
     SHOTS=/downloads/contract-tiles LABEL=before ROOT=/path/to/base python3 tests/contract_tiles.py
"""
import os, sys, json, time, functools, http.server, threading, base64
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B

ROOT = os.environ.get('ROOT') or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = int(os.environ.get('PORT', '10491'))
SHOTS = os.environ.get('SHOTS') or ''
LABEL = os.environ.get('LABEL') or 'run'
fails, passes = [], []

BOOT = ("(function(){S.name='T';S.pick=false;beginGame('EGY');closeModal();"
        "var s=document.getElementById('start');if(s)s.style.display='none';"
        "var m=document.getElementById('menu60');if(m)m.style.display='none';"
        "P3.st().tut={i:0,done:1};S.hoff=1;S.speed=0;S.day=150;return 1})()")

# page 0 of the sheet, in ACTS order
TILES = ['Embassy', 'Non-Aggression Pact', 'Defensive Alliance', 'Trade Agreement', 'Research Contract',
         'Send Troops', 'Call to Arms', 'Impose Sanctions']
FIVE = TILES[:5]
KEYS = ['embassy', 'pact', 'alliance', 'trade', 'research']

FIND = ("(function(){var m=document.querySelector('#map [data-i=\"LBY\"]');if(!m)return '';"
        "var r=m.getBoundingClientRect();"
        "for(var fx=.1;fx<=.9;fx+=.1)for(var fy=.1;fy<=.9;fy+=.1){var x=r.left+r.width*fx,y=r.top+r.height*fy;"
        "if(x<2||y<2||x>innerWidth-2||y>innerHeight-2)continue;var e=document.elementFromPoint(x,y);"
        "if(e&&e.closest&&e.closest('[data-i]')===m)return JSON.stringify([Math.round(x),Math.round(y)])}"
        "return ''})()")


def titled(t, cap):
    # which action the dialog belongs to is the question; a capital letter is the labels lane's business
    return bool(t) and t.strip().lower().startswith(cap.strip().lower())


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

        def shot(name):
            if not SHOTS or W != 1280:
                return
            r = b.cmd('Page.captureScreenshot', format='png')
            open(os.path.join(SHOTS, '%s-%s.png' % (LABEL, name)), 'wb').write(base64.b64decode(r['data']))

        def press_at(x, y, wait=.75):
            b.cmd('Input.dispatchMouseEvent', type='mouseMoved', x=x, y=y, button='none')
            b.cmd('Input.dispatchMouseEvent', type='mousePressed', x=x, y=y, button='left', clickCount=1)
            b.cmd('Input.dispatchMouseEvent', type='mouseReleased', x=x, y=y, button='left', clickCount=1)
            time.sleep(wait)

        def press_card(i):
            v = b.ev("(function(){var e=document.querySelectorAll('.acard')[%d];if(!e)return '';"
                     "var r=e.getBoundingClientRect();"
                     "return JSON.stringify([Math.round((r.left+r.right)/2),Math.round((r.top+r.bottom)/2)])})()" % i)
            if not v:
                return None
            x, y = json.loads(v)
            press_at(x, y)
            return (x, y)

        def caption(i):
            return b.ev("(function(){var e=document.querySelectorAll('.acard')[%d];if(!e)return '';"
                        "var c=e.querySelector('.cap');return c?c.textContent.trim():''})()" % i) or ''

        def title():
            return b.ev("(function(){var m=document.querySelector('.mdl');if(!m)return 'none';"
                        "var t=m.querySelector('.bn');return (t?t.textContent.trim():'?')})()") or ''

        def modal_text():
            return b.ev("(function(){var m=document.querySelector('.mdl');if(!m)return '';"
                        "return (m.textContent||'').replace(/\\s+/g,' ').trim()})()") or ''

        def has_start():
            return b.ev("(function(){var m=document.querySelector('.mdl');if(!m)return 0;"
                        "return [...m.querySelectorAll('.btn')].filter(function(b){return /Start|Instantly/.test(b.textContent)}).length})()") or 0

        def clear():
            b.ev("(function(){try{closeModal()}catch(e){};return 1})()")
            time.sleep(.3)

        def state():
            return json.loads(b.ev("(function(){return JSON.stringify({coins:Math.round(S.coins),gems:Math.round(S.gems),"
                                   "q:(S.q||[]).length,day:S.day})})()"))

        try:
            b.go('http://127.0.0.1:%d/index.html' % PORT, 7)
            time.sleep(1.5)
            b.ev(BOOT)
            time.sleep(1.4)

            hit = b.ev(FIND)
            if not hit:
                b.ev("try{centerOn('LBY',2.2)}catch(e){};return 1")
                time.sleep(.9)
                hit = b.ev(FIND)
            if not hit:
                check(tag + ' map: Libya is pressable', False, 'no hit point inside the Libya path')
                continue
            x, y = json.loads(hit)
            press_at(x, y, 1.0)

            caps = json.loads(b.ev("(function(){return JSON.stringify([...document.querySelectorAll('.acard .cap')]"
                                   ".map(function(e){return e.textContent.trim()}))})()") or '[]')
            check(tag + ' the map press opens the Contracts page with the eight tiles in order',
                  caps == TILES, caps)

            # ---------- fixture A: no embassy in Libya ----------
            b.ev("(function(){try{closeModal()}catch(e){};delete S.fl['LBY'];openSheet('LBY',0);return 1})()")
            time.sleep(.7)
            before = state()

            onclicks = json.loads(b.ev("(function(){return JSON.stringify([...document.querySelectorAll('.acard')]"
                                       ".slice(0,5).map(function(e){return e.getAttribute('onclick')||''}))})()") or '[]')
            for i, k in enumerate(KEYS):
                want = "actClick('%s')" % k
                check('%s A: %s card carries %s' % (tag, TILES[i], want), onclicks[i] == want, onclicks[i])

            for i in range(5):
                cap = caption(i)
                press_card(i)
                t = title()
                body = modal_text()
                shot('A-%d-%s' % (i, KEYS[i]))
                check('%s A: press %s opens a dialog titled what the tile says' % (tag, TILES[i]),
                      titled(t, cap), '%r vs caption %r' % (t, cap))
                if i > 0:
                    check('%s A: %s dialog carries no Start and no Instantly' % (tag, TILES[i]),
                          has_start() == 0, '%s buttons' % has_start())
                    check('%s A: %s dialog gives its own reason' % (tag, TILES[i]),
                          'Open an embassy first' in body, body[:80])
                clear()

            titles = json.loads(b.ev("(function(){return JSON.stringify([...document.querySelectorAll('.acard')]"
                                     ".slice(1,5).map(function(e){return e.getAttribute('title')||''}))})()") or '[]')
            check(tag + ' A: each locked tile carries its own reason on the card',
                  all('Open an embassy first' in t for t in titles), titles)

            after = state()
            check(tag + ' A: nothing was spent and nothing was queued',
                  before == after, '%s -> %s' % (before, after))

            # ---------- fixture B: embassy open, relations 70, pact signed ----------
            b.ev("(function(){S.fl['LBY']={embassy:1,pact:1};S.rel['LBY']=70;openSheet('LBY',0);return 1})()")
            time.sleep(.7)
            before = state()
            for i in range(5):
                cap = caption(i)
                press_card(i)
                t = title()
                n_start = has_start()
                shot('B-%d-%s' % (i, KEYS[i]))
                check('%s B: with an embassy, press %s opens its own working dialog' % (tag, TILES[i]),
                      titled(t, cap) and n_start >= 1, '%r vs caption %r, %s buttons' % (t, cap, n_start))
                clear()
            after = state()
            check(tag + ' B: nothing was spent and nothing was queued',
                  before == after, '%s -> %s' % (before, after))
        finally:
            b.close()

    print('\n%d passed, %d failed' % (len(passes), len(fails)))
    if fails:
        print('FAILED:')
        for f in fails:
            print('  - ' + f)
    sys.exit(1 if fails else 0)


main()
