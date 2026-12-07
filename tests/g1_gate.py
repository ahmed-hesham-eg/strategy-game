#!/usr/bin/env python3
"""g1_gate.py - there is no storage ceiling, and the game says so.

G1. Ahmed, 2026-12-07 13:33 ("1 مفيش سقف"): there is no ceiling. The old model clamped every
capped item at cap14 once a day and deleted the excess; that model is gone. This gate asserts
the removal in a real game (beginGame, real day ticks, no testGame):

  A. nothing is clamped: every item pushed above the old cap keeps its stock and its production
  B. production at the old cap is not gated (the store grows past it)
  C. a trade delivery of 100,000 onto a store at 100,000 lands in full
  D. the stock list shows one row per declared good (RES+EQP) and no cap, max, storage or warehouse word
  E. the Resources dialog carries no "of N max" and no Storage limits block
  F. the Materials explanation says nothing about a cap and names no warehouse
  G. the page no longer defines cap14 or records a cap hit

Usage: python3 tests/g1_gate.py [--root DIR] [--w W] [--h H] [--tag T]
Exit: 0 = every case passed, 1 = at least one case failed.
"""
import sys, os, json, time, functools, http.server, threading, argparse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B

ap = argparse.ArgumentParser()
ap.add_argument('--root', default=os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ap.add_argument('--port', type=int, default=9571)
ap.add_argument('--w', type=int, default=1920)
ap.add_argument('--h', type=int, default=1080)
ap.add_argument('--tag', default='1920')
a = ap.parse_args()
fails, lines = [], []


def say(ok, msg):
    lines.append(('ok   ' if ok else 'FAIL ') + msg)
    if not ok:
        fails.append(msg)


class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *x): pass


srv = http.server.ThreadingHTTPServer(('127.0.0.1', a.port), functools.partial(H, directory=a.root))
threading.Thread(target=srv.serve_forever, daemon=True).start()
os.environ.setdefault('PORT', '9995')
b = B(a.w, a.h, 1)
b.go('http://127.0.0.1:%d/index.html' % a.port, 4)
b.ev("(function(){S.name='T';S.pick=false;beginGame('EGY');closeModal();S.speed=0;S.hoff=1;"
     "var s=document.getElementById('start');if(s)s.style.display='none';try{P3TUT.skip()}catch(e){};return 1})()")


def ev(js):
    return b.ev(js)


def tick(n=1):
    ev("(function(){for(var i=0;i<%d;i++)tickDay();return S.day})()" % n)


def getres(k):
    return ev("(function(){return S.res['%s']})()" % k)


def setres(k, v):
    ev("(function(){S.res['%s']=%s;return 1})()" % (k, json.dumps(v)))


# A. nothing is clamped, for every item that used to be capped
items = ['wood', 'concrete', 'oil', 'iron', 'rare', 'rubber', 'uranium', 'salt', 'armor', 'barrel', 'engine', 'food', 'water']
bad = []
for k in items:
    setres(k, 150000)
    tick(1)
    after = getres(k)
    if after < 150000:
        bad.append('%s: 150000 -> %s' % (k, after))
say(not bad, 'A. no item is clamped any more: all 13 keep 150,000 through a day tick%s'
    % ('' if not bad else ': ' + '; '.join(bad)))

# B. production at the old cap is not gated
setres('iron', 100000)
d0 = getres('iron')
tick(1)
d1 = getres('iron')
say(d1 > d0, 'B. production at the old 100,000 cap is not gated (Iron %s -> %s)' % (d0, d1))

# C. a delivery onto a store at the old cap lands in full
setres('iron', 100000)
ev("(function(){S.q.push({t:'trade',res:'iron',qty:100000,left:1,iso:'DEU'});return 1})()")
tick(1)
after = getres('iron')
say(after >= 200000, 'C. a 100,000 Iron delivery onto a store at 100,000 lands in full (%s)' % after)

# D. the stock list
ev("(function(){closeModal();openStock();return 1})()")
st = json.loads(ev(r"""(function(){var d=document.querySelector('.dlg.mdl')||document.querySelector('.mdl');
 if(!d)return JSON.stringify({err:'nodlg'});var t=d.textContent.replace(/\s+/g,' ');
 return JSON.stringify({n:d.querySelectorAll('.sr').length,mentions:/cap|max|storage|full|warehouse/i.test(t)})})()"""))
# G14 added three goods, so the row count is taken from the declared goods rather than a fixed 13:
# the invariant this check owns is one row per declared good, and none of the cap words.
nres = int(b.ev("RES.length+EQP.length"))
say(st.get('n') == nres and not st.get('mentions'),
    'D. the stock list has one row per declared good and no cap, max, storage or warehouse word (%s rows, RES+EQP = %s, mentions=%s)'
    % (st.get('n'), nres, st.get('mentions')))

# E. the Resources dialog carries no cap text at all
ev("(function(){closeModal();openRes(0);return 1})()")
rd = json.loads(ev(r"""(function(){var d=document.querySelector('.dlg.mdl')||document.querySelector('.mdl');
 if(!d)return JSON.stringify({err:'nodlg'});var t=d.textContent.replace(/\s+/g,' ');
 return JSON.stringify({rows:d.querySelectorAll('.rfl').length,ofMax:/of\s+[\d.,]+\s*[kKmM]?\s*max/i.test(t),
  limits:/Storage limits/i.test(t)})})()"""))
say(rd.get('rows') == nres and not rd.get('ofMax') and not rd.get('limits'),
    'E. the Resources dialog has one row per declared good, no "of N max" and no Storage limits block (%s rows, RES+EQP = %s, ofMax=%s, limits=%s)'
    % (rd.get('rows'), nres, rd.get('ofMax'), rd.get('limits')))

# F. the Materials explanation says nothing about a cap
time.sleep(.4)
b.ev(r"""(function(){var rows=[].slice.call(document.querySelectorAll('.dlg .rfl'));
 var row=null;rows.forEach(function(r){if(row)return;if(/^Iron/.test((r.textContent||'').trim()))row=r});
 if(!row)row=rows[0];var leaves=[].slice.call(row.querySelectorAll('*')).filter(function(e){return !e.children.length&&(e.textContent||'').trim()});
 var e=leaves[0];var b=e.getBoundingClientRect();e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,clientX:b.left+3,clientY:b.top+3}));return 1})()""")
time.sleep(.95)
ex = json.loads(ev(r"""(function(){var k=(window.P3X&&P3X.last)||{};
 return JSON.stringify({key:k.key,all:(k.lines||[]).join(' | ')})})()"""))
b.ev("document.dispatchEvent(new PointerEvent('pointerup',{bubbles:true}));1")
body = (ex.get('all') or '').lower()
capped = ('its cap' in body) or ('above the cap' in body) or ('capped' in body) or ('warehouse' in body)
say(ex.get('key') == 'stock' and not capped,
    'F. the Materials explanation claims no cap and names no warehouse (%r)' % body[:140])

# G. the cap code is gone from the page
gone = json.loads(ev("""JSON.stringify({cap14:typeof cap14!=='undefined',note:(typeof S!=='undefined'&&'capNote14' in S)})"""))
say(not gone.get('cap14') and not gone.get('note'),
    'G. the page no longer defines cap14 and no cap note is recorded (cap14=%s, note=%s)'
    % (gone.get('cap14'), gone.get('note')))

print('g1_gate %s' % a.tag)
for l in lines:
    print(' ' + l)
print('VERDICT %s (%d of %d)' % ('PASS' if not fails else 'FAIL', len(lines) - len(fails), len(lines)))
b.close()
srv.shutdown()
sys.exit(1 if fails else 0)
