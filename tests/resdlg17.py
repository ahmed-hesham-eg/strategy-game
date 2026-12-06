#!/usr/bin/env python3
"""resdlg17.py - every label and figure in the Resources dialog explains its own row.

pk115. On pk114 (74fa7fe) long pressing the word "Iron" in the Resources dialog opened the
Iron research card, and the per-row Made / Used / stock / "of N max" figures explained the wrong
resource or fell back to "About this number". A stock row must resolve to the Materials rule, for
the resource of the row it sits in, before any research card of the same name.

Asserted for every .rfl row in the dialog (resources, equipment, and the Storage limits rows):
  A. the dialog has the expected rows (RES + EQP, plus the Storage limits rows)
  B. every leaf label and figure of the row explains with the Materials rule (key 'stock', title Materials)
  C. its first line names the row's own resource
  D. none lands on the generic fallback or on a research card
  E. the row's Made / Used text is carried into the explanation ("This row: ...") when the row has one
  F. a real pointer long press (not a direct call) on the label and on the Made figure of every
     resource row opens the same Materials explanation

Usage: python3 tests/resdlg17.py [--root DIR] [--w W] [--h H] [--tag T] [--shots]
"""
import sys, os, time, json, functools, http.server, threading, argparse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B

ap = argparse.ArgumentParser()
ap.add_argument('--root', default=os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ap.add_argument('--port', type=int, default=9541)
ap.add_argument('--w', type=int, default=1920)
ap.add_argument('--h', type=int, default=1080)
ap.add_argument('--tag', default='1920')
ap.add_argument('--shots', action='store_true')
a = ap.parse_args()
fails, lines = [], []


def say(ok, msg):
    lines.append(('ok   ' if ok else 'FAIL ') + msg)
    if not ok:
        fails.append(msg)


class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *x):
        pass


srv = http.server.ThreadingHTTPServer(('127.0.0.1', a.port), functools.partial(H, directory=a.root))
threading.Thread(target=srv.serve_forever, daemon=True).start()
os.environ.setdefault('PORT', '9997')
b = B(a.w, a.h, 1)

BOOT = ("(function(){S.name='T';S.pick=false;beginGame('EGY');closeModal();S.hoff=1;S.speed=0;"
        "var s=document.getElementById('start');if(s)s.style.display='none';try{P3TUT.skip()}catch(e){};"
        "for(var i=0;i<30;i++)tickDay();openRes(0);return document.querySelectorAll('.dlg .rfl').length})()")

# lists the leaf elements of every row with the expected resource name of the row
ROWS = r"""(function(){var all=[].concat(RES,EQP),out=[];
 [].slice.call(document.querySelectorAll('.dlg .rfl')).forEach(function(row,ri){var nm=null;
  [].slice.call(row.querySelectorAll('b,span')).forEach(function(e){if(!nm&&!e.children.length){var t=(e.textContent||'').trim();var q=all.filter(function(r){return r[1]===t})[0];if(q)nm=t}});
  var sub=row.querySelector('span[style*="opacity:.75"]');
  var leaves=[].slice.call(row.querySelectorAll('*')).filter(function(e){return !e.children.length&&(e.textContent||'').trim()});
  out.push({ri:ri,name:nm,made:/Made|Net/.test(sub?sub.textContent:''),n:leaves.length,sub:sub?(sub.textContent||'').replace(/\s+/g,' ').trim():''})});
 return JSON.stringify(out)})()"""

# explain one leaf by direct call; closes the explanation and rebuilds the dialog
ONE = r"""(function(ri,li){var row=document.querySelectorAll('.dlg .rfl')[ri];
 var leaves=[].slice.call(row.querySelectorAll('*')).filter(function(e){return !e.children.length&&(e.textContent||'').trim()});
 var e=leaves[li];var txt=(e.textContent||'').trim();var k;
 try{k=P3X.explain(e)}catch(x){k={key:'ERR '+x,lines:[]}}
 var titles=[].slice.call(document.querySelectorAll('.dlg .bn span')).map(function(s){return s.textContent});
 var r={txt:txt,key:k.key,l0:(k.lines||[])[0]||'',all:(k.lines||[]).join(' | '),title:titles[titles.length-1],body:document.body.innerText.indexOf('About this number')>-1};
 closeModal();openRes(0);return JSON.stringify(r)})(%d,%d)"""

# real long press on one leaf: pointerdown, wait in python, read, close
DOWN = r"""(function(ri,li){var row=document.querySelectorAll('.dlg .rfl')[ri];
 var leaves=[].slice.call(row.querySelectorAll('*')).filter(function(e){return !e.children.length&&(e.textContent||'').trim()});
 var e=leaves[li];var r=e.getBoundingClientRect();
 e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,clientX:r.left+3,clientY:r.top+3}));return (e.textContent||'').trim()})(%d,%d)"""
READ = r"""(function(){var t=[].slice.call(document.querySelectorAll('.dlg .bn span')).map(function(s){return s.textContent});
 var k=(window.P3X&&P3X.last)||{};return JSON.stringify({title:t[t.length-1],key:k.key,l0:(k.lines||[])[0]||''})})()"""
UP = "document.dispatchEvent(new PointerEvent('pointerup',{bubbles:true}));1"

try:
    b.go('http://127.0.0.1:%d/index.html' % a.port, 4.0)
    time.sleep(1.0)
    n = b.ev(BOOT)
    time.sleep(1.2)
    nres = b.ev("RES.length+EQP.length")
    say(n >= nres, 'A. the Resources dialog has %s rows (RES + EQP = %s, plus the Storage limits rows)' % (n, nres))
    rows = json.loads(b.ev(ROWS))
    swept = bad = 0
    for r in rows:
        if not r['name']:
            continue
        for li in range(r['n']):
            o = json.loads(b.ev(ONE % (r['ri'], li)))
            swept += 1
            ok = o['key'] == 'stock' and o['title'] == 'Materials' and o['l0'].startswith(r['name']) and not o['body']
            if not ok:
                bad += 1
                say(False, 'B-D. row %s (%s), %r -> key %s, title %r, first line %r' % (r['ri'], r['name'], o['txt'], o['key'], o['title'], o['l0'][:60]))
            if r['sub'] and o['key'] == 'stock' and ('This row: ' + r['sub']) not in o['all']:
                bad += 1
                say(False, 'E. row %s (%s), %r: the explanation does not carry the row text %r' % (r['ri'], r['name'], o['txt'], r['sub']))
    say(bad == 0, 'B-E. %d leaf labels and figures swept across %d rows, %d wrong' % (swept, len([r for r in rows if r['name']]), bad))
    # F: real long press on the label (leaf 0 after the icon) and on the Made figure, resource rows only
    nres_rows = [r for r in rows if r['name']][:len(json.loads(b.ev("JSON.stringify(RES.concat(EQP))")))]
    fbad = fn = 0
    for r in nres_rows:
        for li in (0, 1):
            txt = b.ev(DOWN % (r['ri'], li))
            time.sleep(0.75)
            o = json.loads(b.ev(READ))
            b.ev(UP)
            fn += 1
            if not (o['title'] == 'Materials' and o['key'] == 'stock' and (o['l0'] or '').startswith(r['name'])):
                fbad += 1
                say(False, 'F. long press on %r in row %s (%s) -> title %r key %s first line %r' % (txt, r['ri'], r['name'], o['title'], o['key'], (o['l0'] or '')[:50]))
            b.ev("try{closeModal();P3X.swallow=0}catch(e){};openRes(0);1")
            time.sleep(0.1)
    say(fbad == 0, 'F. %d real long presses (label and Made figure of each row) opened the right Materials panel, %d wrong' % (fn, fbad))
    if a.shots:
        iron = [r for r in rows if r['name'] == 'Iron'][0]
        for tag, li in (('iron-label', 0), ('made', 1)):
            b.ev("closeModal();openRes(0);1"); time.sleep(0.4)
            txt = b.ev(DOWN % (iron['ri'], li)); time.sleep(0.8)
            print('shot', b.shot('res17-%s-%s' % (tag, a.tag)), repr(txt))
            b.ev(UP); b.ev("try{closeModal();P3X.swallow=0}catch(e){};1")
finally:
    b.close(); srv.shutdown()
print('\n'.join(lines))
print('RESULT', 'PASS' if not fails else 'FAIL (%d)' % len(fails))
sys.exit(1 if fails else 0)
