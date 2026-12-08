#!/usr/bin/env python3
"""The red X on the Contracts page means one thing: pressing this reverses something you hold.

ref21 (Canada - embassy, non-aggression pact and trade agreement all held) crosses exactly three tiles,
Destroy Embassy, Break Non-Aggression Pact and Terminate Trade Agreement, and leaves the other five
plain: Call to Arms is refused there by its own need ("Only allies answer the call") and carries no mark
at all. ref09 (Egypt, nothing signed) has all eight tiles plain, full colour, captions only - no X, no
dim, no reason line.

So the mark is the held inverse and nothing else, and a tile refused by its own need() is drawn like any
other tile. e97e883b widened the mark to every refused tile and took "5 of the 8 tiles now carry it" as
its proof; the frames refute that, and this gate holds the corrected rule.

What it checks:
  1. a country with nothing held: all eight tiles plain - no X, no dim, no reason line, every caption at
     full opacity;
  2. a refused tile still explains itself on the press, through its own locked dialog;
  3. the same country holding an embassy, a pact and a trade agreement: exactly three tiles carry the X,
     and they are the three inverse actions with the inverse captions;
  4. in that state too, nothing is dimmed and no tile prints a reason line;
  5. the refused tile in that state still opens its own locked dialog with the reason in it.

Usage: python3 tests/sheet_x.py [--root DIR]
Exit 0 = PASS, 1 = FAIL.
"""
import argparse, functools, http.server, json, os, sys, threading, time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B

FAILS = []
CHECKS = [0]


def check(n, ok, d=None):
    CHECKS[0] += 1
    print(('  ok   ' if ok else '  FAIL ') + n + ('' if ok else '  <- %r' % (d,)))
    if not ok:
        FAILS.append(n)


class H(http.server.SimpleHTTPRequestHandler):
    def end_headers(s):
        s.send_header('Cache-Control', 'no-store'); http.server.SimpleHTTPRequestHandler.end_headers(s)

    def log_message(s, *a):
        pass


def press(b, js_rect, what):
    """Press the element the rect comes from, re-reading the rect immediately before the press."""
    r = b.ev(js_rect)
    if not r or not r.get('w'):
        check('the %s is on screen to press' % what, False, r); return False
    x, y = r['l'] + r['w'] / 2.0, r['t'] + r['h'] / 2.0
    for t in ('mousePressed', 'mouseReleased'):
        b.cmd('Input.dispatchMouseEvent', type=t, x=x, y=y, button='left', clickCount=1)
        time.sleep(.06)
    time.sleep(.45)
    return True


# every tile on the sheet, with the three things the frames settle: the mark, the dim, the reason line
TILES = """(function(){var out=[],L=document.querySelectorAll('.dlg.sheet .acard');
 for(var i=0;i<L.length;i++){var e=L[i],cap=e.querySelector('.cap');
  out.push({cap:cap?(cap.textContent||'').trim():'',x:!!e.querySelector('.xmk'),
   dim:(' '+e.className+' ').indexOf(' off ')>=0,why:e.querySelectorAll('.why').length,
   capOp:cap?getComputedStyle(cap).opacity:null,th:e.querySelectorAll('.th').length,
   capColor:cap?getComputedStyle(cap).color:null,kids:e.children.length});}
 return JSON.stringify(out)})()"""

# the tile whose caption reads exactly this, as a rect to press
RECT_TILE = """(function(){var L=document.querySelectorAll('.dlg.sheet .acard');
 for(var i=0;i<L.length;i++){var c=L[i].querySelector('.cap');
  if(c&&(c.textContent||'').trim()===%s){var r=L[i].getBoundingClientRect();
   return {l:r.left,t:r.top,w:r.width,h:r.height}}}return null})()"""

DIALOG = """(function(){var d=document.querySelector('#f2 .dlg');return d?(d.textContent||'').replace(/\\s+/g,' ').trim():''})()"""

PICK_FREE = """(function(){var ks=Object.keys(CD).filter(function(i){return /^[A-Z]{3}$/.test(i)&&i!==MY});
 for(var j=0;j<ks.length;j++){var f=fl(ks[j]);
  if(!f.embassy&&!f.pact&&!f.alliance&&!f.trade&&!f.sanction)return ks[j]}
 return ''})()"""


# the reasons this country's own need() calls give, so the gate can look for them in the drawn tiles
# instead of hardcoding strings - a tile that prints one is carrying the reason line the frames do not show
REASONS = """(function(){var o=[];for(var i=0;i<ACTS.length;i++){var a=ACTS[i];
 if(typeof a.need!=='function')continue;var w=null;try{w=a.need(CD[SH.iso])}catch(e){}
 if(w&&String(w).length>3)o.push(String(w).trim())}return JSON.stringify(o)})()"""

TILE_TEXT = """(function(){var L=document.querySelectorAll('.dlg.sheet .acard'),o=[];
 for(var i=0;i<L.length;i++){var c=L[i].querySelector('.cap');
  o.push({cap:c?(c.textContent||'').trim():'',t:(L[i].textContent||'').replace(/\\s+/g,' ').trim()})}
 return JSON.stringify(o)})()"""


def leaks(b, t):
    """Tiles whose drawn text contains one of this country's need() reasons."""
    try:
        reasons = json.loads(b.ev(REASONS) or '[]')
        texts = json.loads(b.ev(TILE_TEXT) or '[]')
    except Exception:
        return [('probe failed', None)]
    out = []
    for row in texts:
        for r in reasons:
            if r and r in row['t']:
                out.append((row['cap'], r))
    return out


def tiles(b):
    raw = b.ev(TILES)
    try:
        return json.loads(raw) if isinstance(raw, str) and raw.startswith('[') else []
    except Exception:
        return []


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--root', default=os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    ap.add_argument('--port', type=int, default=int(os.environ.get('GATEPORT', '9483')))
    a = ap.parse_args()
    root = os.path.abspath(a.root)

    srv = http.server.ThreadingHTTPServer(('127.0.0.1', a.port), functools.partial(H, directory=root))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    b = B(1280, 576)
    try:
        b.go('http://127.0.0.1:%d/index.html' % a.port, 6.0)
        b.ev("var s=document.getElementById('start');if(s)s.style.display='none';")
        iso = b.ev(PICK_FREE)
        check('a country with nothing held was found to open', bool(iso), iso)
        if not iso:
            raise SystemExit(1)
        b.ev("openSheet('%s',0)" % iso); time.sleep(1.0)

        # 1. nothing held: the eight tiles are plain, as ref09 draws them
        t0 = tiles(b)
        check('the Contracts page draws eight tiles', len(t0) == 8, len(t0))
        check('no tile carries the red X on a country with nothing held',
              sum(1 for x in t0 if x['x']) == 0, [x['cap'] for x in t0 if x['x']])
        check('no tile is dimmed on a country with nothing held',
              sum(1 for x in t0 if x['dim']) == 0, [x['cap'] for x in t0 if x['dim']])
        check('no tile prints a reason line on a country with nothing held',
              sum(x['why'] for x in t0) == 0, [(x['cap'], x['why']) for x in t0 if x['why']])
        check('every caption is at full opacity on a country with nothing held',
              all(x['capOp'] in ('1', 1) for x in t0), [(x['cap'], x['capOp']) for x in t0 if x['capOp'] not in ('1', 1)])
        live = [x for x in t0 if x['cap'] == 'Send Troops']
        livec = live[0]['capColor'] if live else None
        check('a refused caption is drawn in the same colour as a live tile\'s',
              livec is not None and all(x['capColor'] == livec for x in t0),
              [(x['cap'], x['capColor']) for x in t0 if x['capColor'] != livec])
        check('no tile prints a need() reason inside it on a country with nothing held',
              not leaks(b, t0), leaks(b, t0))
        caps0 = [x['cap'] for x in t0]
        check('the refused tiles still carry their own positive captions',
              'Call to Arms' in caps0 and 'Non-Aggression Pact' in caps0 and 'Trade Agreement' in caps0, caps0)

        # 2. the explanation lives in the locked dialog, not on the tile
        if press(b, RECT_TILE % json.dumps('Call to Arms'), 'Call to Arms tile'):
            dlg = b.ev(DIALOG) or ''
            check('a refused tile opens its own locked dialog', 'Not available yet' in dlg, dlg[:120])
            check('and that dialog names the reason', 'Only allies answer the call' in dlg, dlg[:160])
            b.ev("(function(){try{closeModal()}catch(e){}})()"); time.sleep(.3)

        # 3. the same country holding an embassy, a pact and a trade agreement, as ref21 holds
        b.ev("S.fl['%s']={embassy:1,pact:1,trade:1};renderSheet()" % iso); time.sleep(.8)
        t1 = tiles(b)
        marked = [x['cap'] for x in t1 if x['x']]
        check('exactly three tiles carry the red X on a country that holds three treaties', len(marked) == 3, marked)
        check('and they are the three inverse actions',
              sorted(marked) == sorted(['Destroy Embassy', 'Break Non-Aggression Pact', 'Terminate Trade Agreement']),
              sorted(marked))
        check('a tile refused by its need() carries no X beside them',
              'Defensive Alliance' not in marked and 'Call to Arms' not in marked, marked)

        # 4. nothing is dimmed and nothing prints a reason line in that state either
        check('no tile is dimmed on a country that holds treaties',
              sum(1 for x in t1 if x['dim']) == 0, [x['cap'] for x in t1 if x['dim']])
        check('no tile prints a reason line on a country that holds treaties',
              sum(x['why'] for x in t1) == 0, [(x['cap'], x['why']) for x in t1 if x['why']])
        check('every caption is at full opacity on a country that holds treaties',
              all(x['capOp'] in ('1', 1) for x in t1), [(x['cap'], x['capOp']) for x in t1 if x['capOp'] not in ('1', 1)])
        live1 = [x for x in t1 if x['cap'] == 'Send Troops']
        livec1 = live1[0]['capColor'] if live1 else None
        check('a refused caption keeps the live colour with treaties held too',
              livec1 is not None and all(x['capColor'] == livec1 for x in t1),
              [(x['cap'], x['capColor']) for x in t1 if x['capColor'] != livec1])
        check('no tile prints a need() reason inside it with treaties held',
              not leaks(b, t1), leaks(b, t1))

        # 5. and the refused tile still explains itself on the press
        if press(b, RECT_TILE % json.dumps('Call to Arms'), 'Call to Arms tile, treaties held'):
            dlg = b.ev(DIALOG) or ''
            check('the refused tile opens its locked dialog with treaties held too',
                  'Not available yet' in dlg and 'Only allies answer the call' in dlg, dlg[:160])
            b.ev("(function(){try{closeModal()}catch(e){}})()"); time.sleep(.3)

        try:
            b.shot('sheet-x')
        except Exception as e:
            print('  note: screenshot not saved (%s)' % e)
    finally:
        b.close()
        srv.shutdown()

    print()
    if FAILS:
        print('FAIL %d of %d: %s' % (len(FAILS), CHECKS[0], '; '.join(FAILS))); return 1
    print('PASS sheet_x: %d checks' % CHECKS[0]); return 0


if __name__ == '__main__':
    sys.exit(main())
