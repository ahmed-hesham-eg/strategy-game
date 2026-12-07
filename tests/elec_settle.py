#!/usr/bin/env python3
"""Gate: an overdue election settles once on load, and only once.

What a player does, and what this gate does:
  1. plain load of index.html (no hash, no helpers), a saved game exists
  2. press the Continue button in the start menu with a real mouse event
  3. read the game state and the Election tab

The save itself is a fixture: it is written by the game's own writer (svSave) from a
played state whose day and nextElec are set directly, because playing 190 days in a
gate is not practical. Everything after the save exists - the load, the press, the
settle, the panel - goes through the player's path only.

Cases
  notdue  day 200, nextElec 250  -> no election on load, next due date unchanged
  late10  day 200, nextElec 190  -> exactly one election, next due = 200 + 120
  late110 day 300, nextElec 190  -> exactly one election, next due = 300 + 120
  today   day 200, nextElec 200  -> the Election tab row reads "today"

Usage: GAME_ROOT=DIR python3 tests/elec_settle.py
Screenshots land in /downloads/pg/shots/elecset-*.png (cdp.py's shot() path).
Exit 0 when every check passes.
"""
import functools, http.server, json, os, sys, threading, time

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.environ.get('GAME_ROOT') or os.path.dirname(HERE)
sys.path.insert(0, HERE)
from cdp import B

PORT = int(os.environ.get('PORT', '9333'))
SRV = int(os.environ.get('HTTP_PORT', '10611'))

STATE = ("JSON.stringify({day:S.day,nextElec:ex().nextElec,elecs:ex().elecs,wins:ex().wins,"
         "appr:Math.round(S.appr*10)/10,min:JSON.stringify(S.min)})")

checks = []


def check(name, got, want):
    ok = got == want
    checks.append((name, ok, got, want))
    print('%-52s %s got=%r want=%r' % (name, 'PASS' if ok else 'FAIL', got, want))
    return ok


def press(b, selector_js, wait=1.2):
    """Real mouse press on the centre of the element; returns its rect or None."""
    r = b.ev("(function(){var e=%s;if(!e)return 'null';var r=e.getBoundingClientRect();"
             "return JSON.stringify({x:Math.round((r.left+r.right)/2),y:Math.round((r.top+r.bottom)/2),"
             "w:Math.round(r.width),h:Math.round(r.height)})})()" % selector_js)
    if not r or r == 'null':
        return None
    d = json.loads(r)
    if d['w'] == 0 or d['h'] == 0:
        return None
    b.cmd('Input.dispatchMouseEvent', type='mouseMoved', x=d['x'], y=d['y'], button='none')
    b.cmd('Input.dispatchMouseEvent', type='mousePressed', x=d['x'], y=d['y'], button='left', clickCount=1)
    b.cmd('Input.dispatchMouseEvent', type='mouseReleased', x=d['x'], y=d['y'], button='left', clickCount=1)
    time.sleep(wait)
    return d


def wait_continue(b, tries=48):
    """Wait for the start menu's Continue to come on; returns its rect."""
    for _ in range(tries):
        r = b.ev("(function(){var b=document.getElementById('pbCont');if(!b)return 'null';"
                 "if(b.classList.contains('off'))return 'null';var r=b.getBoundingClientRect();"
                 "return JSON.stringify({x:Math.round((r.left+r.right)/2),y:Math.round((r.top+r.bottom)/2),"
                 "w:Math.round(r.width),h:Math.round(r.height),label:b.innerText.replace(/\\s+/g,' ').trim()})})()")
        if r and r != 'null':
            return json.loads(r)
        time.sleep(.25)
    return None


def open_elec_tab(b):
    """Press the state-affairs button, then the Election tab, as a player does."""
    star = ("Array.prototype.filter.call(document.querySelectorAll('[onclick]'),function(e){"
            "return /openNation/.test(e.getAttribute('onclick')||'')&&e.getBoundingClientRect().width>0})[0]")
    opened = False
    for _ in range(3):                       # the load toast sits over the bottom bar for a moment
        for _ in range(16):
            if not b.ev("(function(){var t=document.getElementById('toast');"
                        "return !!t&&t.classList.contains('on')})()"):
                break
            time.sleep(.25)
        if press(b, star, 1.2) and b.ev("document.querySelectorAll('.nt').length"):
            opened = True
            break
    if not opened:
        return 'state-affairs panel did not open'
    if not press(b, "Array.prototype.find.call(document.querySelectorAll('.nt'),function(e){"
                   "return e.innerText.replace(/\\s+/g,' ').trim()==='Election'})", 1.0):
        return 'no Election tab'
    return None


def row(b, label):
    return b.ev("(function(){var out=null;document.querySelectorAll('.row').forEach(function(r){"
                "var s=r.querySelectorAll('span');if(s.length>1&&s[0].textContent.trim()===%s)"
                "out=s[1].textContent.trim()});return out})()" % json.dumps(label))


def popup_title(b):
    return b.ev("(function(){var t=document.querySelector('#f2 .dlg .ttl,#f2 .dlg .bn span,#f2 .mdl .ttl');"
                "return t?t.textContent.trim():null})()")


def case(url, tag, day, next_elec, size=(800, 720)):
    w, h = size
    b = B(w, h, 1)
    try:
        b.go(url, 3)
        # fixture: a played state, written by the game's own save writer
        b.ev("(function(){S.name='Gate';S.pick=false;beginGame('EGY');closeModal();"
             "var s=document.getElementById('start');if(s)s.style.display='none';"
             "try{P3.st().tut={i:0,done:1}}catch(e){};S.hoff=1;S.speed=0;S.day=%d;"
             "var X=ex();X.nextElec=%d;X.elecs=3;X.wins=2;X.camp=0;S.appr=57;S.opp=40;return 1})()"
             % (day, next_elec))
        time.sleep(.4)
        b.ev("(async function(){await svSave(true);return 1})()")
        time.sleep(1.5)
        seeded = json.loads(b.ev(STATE))

        b.go(url, 3)                                  # plain player reload
        btn = wait_continue(b)
        if not btn:
            check('%s: Continue button on screen' % tag, False, True)
            return
        check('%s: Continue label names the save' % tag, 'day %d' % day in btn['label'], True)
        b.shot('elecset-%s-menu' % tag)

        pending = json.loads(b.ev("(function(){var d=SV.pending;return d?JSON.stringify({day:d.S.day,"
                                 "nextElec:d.S.x&&d.S.x.nextElec,elecs:d.S.x&&d.S.x.elecs}):'null'})()"))
        check('%s: pending save is the seeded one' % tag, pending, seeded and
              {'day': day, 'nextElec': next_elec, 'elecs': 3})

        press(b, "document.getElementById('pbCont')", 4)
        after = json.loads(b.ev(STATE))
        due = next_elec <= day
        check('%s: elections held on load' % tag, after['elecs'] - 3, 1 if due else 0)
        check('%s: next due date' % tag, after['nextElec'], day + 120 if due else next_elec)
        check('%s: wins' % tag, after['wins'], 3 if due else 2)
        check('%s: approval' % tag, after['appr'], 61 if due else 57)
        check('%s: ministries untouched (won)' % tag, json.loads(after['min']),
              {'eco': 1, 'def': 1, 'for': 1, 'hea': 1, 'sec': 1})
        if due:
            check('%s: one result dialog' % tag, popup_title(b), 'Election won')
            b.shot('elecset-%s-after' % tag)
            press(b, "Array.prototype.find.call(document.querySelectorAll('#f2 .dlg .btn'),"
                     "function(e){return e.textContent.trim()==='Close'})", .8)
        err = open_elec_tab(b)
        check('%s: Election tab opens' % tag, err, None)
        want_row = ('in 120 days' if due else 'in %d days' % (next_elec - day))
        check('%s: Next election row' % tag, row(b, 'Next election'), want_row)
        b.shot('elecset-%s-tab' % tag)
        check('%s: no page errors' % tag, b.logs[-3:], [])
    finally:
        b.close()


def case_today(url):
    """The row reads "today" on the due day itself (state rendered, not settled)."""
    tag = 'today'
    b = B(800, 720, 1)
    try:
        b.go(url, 3)
        b.ev("(function(){S.name='Gate';S.pick=false;beginGame('EGY');closeModal();"
             "var s=document.getElementById('start');if(s)s.style.display='none';"
             "try{P3.st().tut={i:0,done:1}}catch(e){};S.hoff=1;S.speed=0;S.day=200;"
             "var X=ex();X.nextElec=200;return 1})()")
        time.sleep(.5)
        err = open_elec_tab(b)
        check('today: Election tab opens', err, None)
        check('today: Next election row', row(b, 'Next election'), 'today')
        b.shot('elecset-today-tab')
    finally:
        b.close()


def case_cycles(url):
    """Three cycles deep: the settled election must not fire the next one early.

    Loads a save whose election is already due (one settle on load), then advances the
    clock with the game's own day tick, one day per call, exactly as the play button's
    interval does, for 370 days, closing result dialogs as a player would.
    """
    tag = 'cycles'
    b = B(800, 720, 1)
    try:
        b.go(url, 3)
        b.ev("(function(){S.name='Gate';S.pick=false;beginGame('EGY');closeModal();"
             "var s=document.getElementById('start');if(s)s.style.display='none';"
             "try{P3.st().tut={i:0,done:1}}catch(e){};S.hoff=1;S.speed=0;S.day=200;"
             "var X=ex();X.nextElec=190;X.elecs=3;X.wins=2;X.camp=0;S.appr=57;S.opp=40;return 1})()")
        time.sleep(.4)
        b.ev("(async function(){await svSave(true);return 1})()")
        time.sleep(1.5)
        b.go(url, 3)
        if not wait_continue(b):
            check('%s: Continue button on screen' % tag, False, True)
            return
        press(b, "document.getElementById('pbCont')", 4)
        start = json.loads(b.ev(STATE))
        check('%s: one settle on load' % tag, (start['elecs'], start['nextElec']), (4, 320))
        press(b, "Array.prototype.find.call(document.querySelectorAll('#f2 .dlg .btn'),"
                 "function(e){return e.textContent.trim()==='Close'})", .8)
        run = json.loads(b.ev(
            "(function(){var out=[],err=0;for(var i=0;i<370;i++){try{tickDay()}catch(e){err++}"
            "var X=ex();out.push(S.day+':'+X.elecs+':'+X.nextElec);"
            "var d=document.querySelector('#f2 .dlg');"
            "if(d){var c=Array.prototype.find.call(d.querySelectorAll('.btn'),function(x){"
            "return /^(Close|OK|Continue)$/.test(x.textContent.trim())});if(c)c.click()}}"
            "return JSON.stringify({err:err,over:!!S.over,log:out.join(',')})})()"))
        check('%s: no tick threw' % tag, run['err'], 0)
        check('%s: game did not end during the run' % tag, run['over'], False)
        rows = [r.split(':') for r in run['log'].split(',')]
        days = [int(r[0]) for r in rows]
        check('%s: day advances one per tick' % tag, days[-1] - days[0], len(days) - 1)
        fired = []
        for prev, cur in zip(rows, rows[1:]):
            if cur[1] != prev[1]:
                fired.append((int(cur[0]), int(cur[1]), int(cur[2])))
        check('%s: election days' % tag, [f[0] for f in fired], [320, 440, 560])
        check('%s: held after each' % tag, [f[1] for f in fired], [5, 6, 7])
        check('%s: next due after each' % tag, [f[2] for f in fired], [440, 560, 680])
        early = [d for d, e, n in fired if d not in (320, 440, 560)]
        check('%s: none fired off its due date' % tag, early, [])
        check('%s: no page errors' % tag, b.logs[-3:], [])
        b.shot('elecset-cycles-tab')
    finally:
        b.close()


def main():
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', SRV), handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    url = 'http://127.0.0.1:%d/index.html' % SRV
    print('root %s' % ROOT)
    case(url, 'notdue', 200, 250)
    case(url, 'late10', 200, 190)
    case(url, 'late110', 300, 190, size=(1280, 576))
    case_today(url)
    case_cycles(url)
    bad = [c for c in checks if not c[1]]
    print('\n%d checks, %d failed' % (len(checks), len(bad)))
    for name, ok, got, want in bad:
        print('  FAIL %s got=%r want=%r' % (name, got, want))
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main())
