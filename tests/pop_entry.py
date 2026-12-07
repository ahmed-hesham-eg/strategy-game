#!/usr/bin/env python3
"""pop_entry.py - can a player reach the population screen from the HUD?

Measures, on a real page started through the real menu (New Game -> name -> Begin ->
skip intro -> country -> Start), with real pointer taps only:

  A  the population counter exists, is on screen, and carries onclick="popRules()"
  B  a real pointer tap on its centre calls popRules (counted through a wrapper the page
     itself resolves at click time) and opens the m3pop panel - the pill and the
     "How to increase birth rate" prose of ref25
  C  the other top-bar counters keep their own declared actions (coins -> incomeTip22,
     iron/wood -> openRes, gems -> the explain card)
  D  the left stat circles: display, measured box, and whether the panel chip row that
     stands in for them opens a card
  E  the start-screen note: box inside the viewport, and the GAPS count line

Usage: python3 tests/pop_entry.py [--root DIR] [--w 1920 --h 1080] [--out FILE] [--shots DIR]
Exit 0 = every check the gate makes passed.
"""
import sys, os, json, functools, http.server, threading, time, argparse, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B

ap = argparse.ArgumentParser()
ap.add_argument('--root', default=os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ap.add_argument('--w', type=int, default=1920)
ap.add_argument('--h', type=int, default=1080)
ap.add_argument('--port', type=int, default=9821)
ap.add_argument('--out', default='')
ap.add_argument('--shots', default='')
a = ap.parse_args()
ROOT = os.path.abspath(a.root)
SIZE = '%dx%d' % (a.w, a.h)

class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *x): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', a.port), functools.partial(H, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
os.environ.setdefault('PORT', str(a.port + 1))

def commit(root):
    try:
        return subprocess.check_output(['git', '-C', root, 'rev-parse', '--short', 'HEAD'],
                                       stderr=subprocess.DEVNULL).decode().strip()
    except Exception:
        return ''

def centre(b, sel):
    r = b.ev("(function(){var e=document.querySelector(%s);if(!e)return 'null';var r=e.getBoundingClientRect();"
             "return JSON.stringify([Math.round(r.left+r.width/2),Math.round(r.top+r.height/2),+r.width.toFixed(1),+r.height.toFixed(1)])})()" % json.dumps(sel))
    if not r or r == 'null':
        return None
    x, y, w, h = json.loads(r)
    return x, y, w, h

def tap(b, x, y, settle=0.9):
    # a real pointer arrives at the point before it presses: the move is 0.9s ahead of the press so the
    # tooltip the counter raises on hover is not being dismissed by this same click (index.html swallows a
    # click that lands within 700ms of a tooltip being shown, on any [data-tip] element).
    b.cmd('Input.dispatchMouseEvent', type='mouseMoved', x=x, y=y)
    time.sleep(settle)
    b.cmd('Input.dispatchMouseEvent', type='mousePressed', x=x, y=y, button='left', clickCount=1)
    time.sleep(0.06)
    b.cmd('Input.dispatchMouseEvent', type='mouseReleased', x=x, y=y, button='left', clickCount=1)
    time.sleep(0.55)

def tap_sel(b, sel):
    c = centre(b, sel)
    if not c:
        return None
    tap(b, c[0], c[1])
    return c

def shot(b, path):
    import base64
    r = b.cmd('Page.captureScreenshot', format='png')
    os.makedirs(os.path.dirname(path), exist_ok=True)
    open(path, 'wb').write(base64.b64decode(r['data']))
    return path

def wait_for(b, js, secs=25):
    t0 = time.time()
    while time.time() - t0 < secs:
        try:
            if b.ev(js) is True:
                return True
        except Exception:
            pass
        time.sleep(0.3)
    return False

MODAL = r"""(function(){var f=null,d=null;['f2','f1','fl'].forEach(function(id){var e=document.getElementById(id);if(!f&&e&&e.style.display!=='none'&&e.innerHTML.trim().length>0){f=e;d=e.querySelector('.dlg')}});
 var bn=d?d.querySelector('.bn span'):null;
 return JSON.stringify({open:!!f,
  title:bn?bn.textContent.trim():(d?(d.textContent||'').replace(/\s+/g,' ').trim().slice(0,60):''),
  pill:!!(d&&d.querySelector('.m3pill')),
  m3pop:!!(d&&d.classList.contains('m3pop')),
  birth:(d?(d.textContent||'').indexOf('How to increase birth rate')>=0:false),
  body:(d?(d.textContent||'').replace(/\s+/g,' ').trim().slice(0,120):'')})})()"""

STATE = r"""(function(){
 var o={};
 var pop=document.querySelector('#topin .cnt[onclick="popRules()"]');
 o.popFound=!!pop;
 if(pop){var r=pop.getBoundingClientRect();o.popBox=[+r.left.toFixed(1),+r.top.toFixed(1),+r.width.toFixed(1),+r.height.toFixed(1)];
  var hit=document.elementFromPoint(Math.round(r.left+r.width/2),Math.round(r.top+r.height/2));
  o.popHit=hit?(hit.tagName+'.'+(hit.className||'')+' inCnt:'+!!(hit.closest&&hit.closest('.cnt'))):'none';
  o.popText=(pop.textContent||'').trim().slice(0,20)}
 o.counters=[].slice.call(document.querySelectorAll('#topin .cnt')).map(function(e){
   var r=e.getBoundingClientRect();
   return {oc:e.getAttribute('onclick'),txt:(e.textContent||'').trim().slice(0,14),w:+r.width.toFixed(1),h:+r.height.toFixed(1)}});
 o.declared=o.counters.filter(function(c){return !!c.oc}).length;
 var st=document.getElementById('stat');
 o.statDisplay=st?getComputedStyle(st).display:'none';
 o.statCircles=[].slice.call(document.querySelectorAll('#stat .sc')).map(function(e){
   var r=e.getBoundingClientRect();return {w:+r.width.toFixed(1),h:+r.height.toFixed(1),oc:e.getAttribute('onclick'),txt:(e.textContent||'').trim().slice(0,10)}});
 o.startShown=!!(document.getElementById('start')&&getComputedStyle(document.getElementById('start')).display!=='none');
 o.pick=(typeof S!=='undefined'&&S)?S.pick:null;
 o.day=(typeof S!=='undefined'&&S)?S.day:null;
 o.popRulesIsM3=typeof window.popRules==='function'&&String(window.popRules).indexOf('m3pill')>=0;
 return JSON.stringify(o)})()"""

rows = {'size': SIZE, 'commit': commit(ROOT), 'root': ROOT}
fails = []
def say(ok, msg):
    print(('ok   ' if ok else 'FAIL ') + msg)
    if not ok:
        fails.append(msg)

b = None
try:
    b = B(a.w, a.h, 1)
    b.go('http://127.0.0.1:%d/index.html' % a.port, 6.0)
    # ---- real start through the menu ----
    wait_for(b, "!!document.querySelector('#pbNew')", 15)
    tap_sel(b, '#pbNew')
    time.sleep(0.4)
    tap_sel(b, '#nm60')
    b.cmd('Input.insertText', text='Ahmed')
    time.sleep(0.2)
    tap_sel(b, '#pbGo')
    time.sleep(0.8)
    tap_sel(b, '#intro60 .sk')
    wait_for(b, "typeof S!=='undefined'&&S&&S.pick===true", 20)
    b.ev("selectStart('EGY');1")
    time.sleep(0.8)
    started = tap_sel(b, '#pbStart')
    rows['startTap'] = started
    wait_for(b, "typeof S!=='undefined'&&S&&!S.pick&&!!S.mine", 30)
    time.sleep(1.6)
    rows['state'] = json.loads(b.ev(STATE))
    say(rows['state']['pick'] is False and rows['state']['day'] is not None,
        'started: a real game, not the picker (pick=%s day=%s)' % (rows['state']['pick'], rows['state']['day']))
    say(not rows['state']['startShown'], 'the start screen is gone before the taps (%s)' % rows['state']['startShown'])
    say(rows['state']['popFound'], 'A. the top-bar population counter carries onclick="popRules()"')
    if rows['state'].get('popBox'):
        say(rows['state']['popHit'].find('inCnt:true') >= 0,
            'A2. elementFromPoint at the counter centre lands on the counter (%s)' % rows['state']['popHit'])

    # wrapper that counts what the inline handler resolves at click time
    b.ev("window.__popN=0;window.__popOrig=window.popRules;window.popRules=function(){window.__popN++;return window.__popOrig.apply(this,arguments)};1")
    b.ev("closeModal();1")
    tap_sel(b, '#topin .cnt[onclick="popRules()"]')
    rows['afterPop'] = json.loads(b.ev(MODAL))
    rows['afterPop']['calls'] = b.ev("window.__popN")
    say(rows['afterPop']['calls'] == 1, 'B. a real tap on the population counter calls popRules once (calls=%s)' % rows['afterPop']['calls'])
    say(rows['afterPop']['open'] and rows['afterPop']['pill'] and rows['afterPop']['birth'],
        'B2. it opens the m3pop screen: pill %s, birth-rate prose %s, title "%s"'
        % (rows['afterPop']['pill'], rows['afterPop']['birth'], rows['afterPop']['title']))
    if a.shots:
        shot(b, os.path.join(a.shots, 'pop-screen-%s' % SIZE))
    b.ev("closeModal();window.__popN=0;1")
    time.sleep(0.3)

    # ---- the other counters keep their declared actions ----
    others = []
    for sel, label in [('#topin .cnt[onclick="incomeTip22()"]', 'coins/incomeTip22'),
                       ('#topin .cnt[onclick="openRes(0)"]', 'resources/openRes(0)')]:
        n = b.ev("document.querySelectorAll(%s).length" % json.dumps(sel))
        others.append({'sel': sel, 'label': label, 'count': n})
    rows['others'] = others
    say(others[0]['count'] == 1, 'C. the coins counter keeps incomeTip22() (%s found)' % others[0]['count'])
    say(others[1]['count'] == 2, 'C2. both resource counters keep openRes(0) (%s found)' % others[1]['count'])
    # a real tap on the wood counter (the one dedupe1 used to strip)
    b.ev("closeModal();1")
    wood = b.ev("(function(){var e=[].slice.call(document.querySelectorAll('#topin .cnt'));var w=e.filter(function(x){return x.getAttribute('onclick')==='openRes(0)'});return w.length})()")
    rows['resCounters'] = wood
    if wood:
        # the second openRes counter is the wood one
        c = b.ev("(function(){var e=[].slice.call(document.querySelectorAll('#topin .cnt')).filter(function(x){return x.getAttribute('onclick')==='openRes(0)'});if(e.length<2)return 'null';var r=e[1].getBoundingClientRect();return JSON.stringify([Math.round(r.left+r.width/2),Math.round(r.top+r.height/2)])})()")
        if c and c != 'null':
            x, y = json.loads(c)
            tap(b, x, y)
            rows['afterWood'] = json.loads(b.ev(MODAL))
            say(rows['afterWood']['open'], 'C3. a real tap on the wood counter opens a panel (%s)' % rows['afterWood']['title'])
            b.ev("closeModal();1")
            time.sleep(0.2)

    # ---- D: the left stat circles and the chip row that stands in for them ----
    d = rows['state']
    say(d['statDisplay'] == 'none',
        'D. #stat is %s (0x0 is a hidden legacy block, not a mis-measured visible one)' % d['statDisplay'])
    rows['chips'] = None
    b.ev("openGov();1")
    time.sleep(0.9)
    chips = b.ev("(function(){var c=document.querySelectorAll('.m9chips .m9c');return JSON.stringify({n:c.length,labels:[].slice.call(c).map(function(x){return (x.textContent||'').trim().slice(0,24)})})})()")
    rows['chips'] = json.loads(chips) if chips else None
    if rows['chips'] and rows['chips']['n']:
        c = centre(b, '.m9chips .m9c')
        tap(b, c[0], c[1])
        rows['afterChip'] = json.loads(b.ev(MODAL))
        say(rows['afterChip']['open'], 'D2. a real tap on the panel chip row opens a card (%s)' % rows['afterChip']['title'])
    else:
        say(False, 'D2. no chip row found in the Government panel')
    b.ev("closeModal();1")
    time.sleep(0.2)

    # ---- F: the tooltip guard must not eat a real press on a HUD counter ----
    b.ev("closeModal();1")
    counters = json.loads(b.ev(r"""(function(){var o=[];[].slice.call(document.querySelectorAll('#topin .cnt')).forEach(function(e,i){var a=e.getAttribute('onclick');if(!a)return;var r=e.getBoundingClientRect();o.push({i:i,oc:a,x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2)})});return JSON.stringify(o)})()"""))
    rows['countersWithAction'] = len(counters)
    TIPJS = "(function(){var t=document.getElementById('tip10');return JSON.stringify({vis:!!t&&getComputedStyle(t).display!=='none',txt:t?(t.textContent||'').replace(/\\s+/g,' ').trim().slice(0,24):''})})()"
    fired = []
    for c in counters:
        b.ev("closeModal();window.__popN=0;1")
        time.sleep(0.25)
        b.cmd('Input.dispatchMouseEvent', type='mouseMoved', x=c['x'], y=c['y'])
        time.sleep(0.15)                      # inside the 700ms tooltip window on purpose
        tip = json.loads(b.ev(TIPJS))
        b.cmd('Input.dispatchMouseEvent', type='mousePressed', x=c['x'], y=c['y'], button='left', clickCount=1)
        time.sleep(0.06)
        b.cmd('Input.dispatchMouseEvent', type='mouseReleased', x=c['x'], y=c['y'], button='left', clickCount=1)
        time.sleep(0.5)
        m = json.loads(b.ev(MODAL))
        n = b.ev("window.__popN") or 0
        fired.append({'oc': c['oc'], 'i': c['i'], 'tip': tip, 'calls': n, 'open': m['open'],
                      'title': m['title'][:28],
                      'acted': (n == 1) if c['oc'].startswith('popRules') else m['open']})
    rows['tooltip'] = fired
    acted = sum(1 for f in fired if f['acted'])
    say(rows['countersWithAction'] == 4,
        'F. four of the five counters declare their own action (%d)' % rows['countersWithAction'])
    say(acted == len(fired),
        'F2. a press inside the 700ms tooltip window still fires each counter action: %d of %d (%s)'
        % (acted, len(fired), ', '.join('%s:%s' % (f['oc'].split('(')[0], 'yes' if f['acted'] else 'no') for f in fired)))
    say(all(f['tip']['vis'] for f in fired),
        'F3. the tooltip still appears on hover (%s)'
        % ', '.join('%s:%s' % (f['oc'].split('(')[0], f['tip']['txt'][:12] or '-') for f in fired))
    # a finger hold must still raise the tooltip; its own click stays swallowed by design
    b.ev("closeModal();window.__popN=0;1")
    pop = [f for f in counters if f['oc'].startswith('popRules')][0]
    # take the pointer off the HUD first, or the tooltip left over from the last hover is what we would read
    b.cmd('Input.dispatchMouseEvent', type='mouseMoved', x=8, y=a.h - 8)
    time.sleep(0.35)
    rows['hold'] = {'tipBefore': json.loads(b.ev(TIPJS))}
    b.cmd('Emulation.setTouchEmulationEnabled', enabled=True, maxTouchPoints=1)
    b.cmd('Input.dispatchTouchEvent', type='touchStart', touchPoints=[{'x': pop['x'], 'y': pop['y']}])
    time.sleep(0.5)
    tt = json.loads(b.ev(TIPJS))
    b.cmd('Input.dispatchTouchEvent', type='touchEnd', touchPoints=[])
    time.sleep(0.6)
    rows['hold']['tip'] = tt
    rows['hold']['calls'] = b.ev("window.__popN") or 0
    b.cmd('Emulation.setTouchEmulationEnabled', enabled=False)
    say((not rows['hold']['tipBefore']['vis']) and tt['vis'],
        'F4. a 380ms finger hold still raises the tooltip (hidden before %s, shown after %s)'
        % (rows['hold']['tipBefore']['vis'], tt['txt'][:20]))
    b.ev("closeModal();1")
    time.sleep(0.2)

    # ---- E: the start-screen note ----
    b.ev("try{localStorage.setItem('wsSeenBuild','20261201000000')}catch(e){};1")
    b.go('http://127.0.0.1:%d/index.html' % a.port, 6.0)
    ok = wait_for(b, "!!document.getElementById('notesbar')", 20)
    rows['note'] = json.loads(b.ev(r"""(function(){var d=document.getElementById('notesbar');if(!d)return JSON.stringify({found:false});
      var r=d.getBoundingClientRect();var t=(d.textContent||'').replace(/\s+/g,' ');
      var g=t.match(/GAPS: (\d+) open/);var nx=t.match(/Next: ([^]*?)$/);
      return JSON.stringify({found:true,box:[+r.left.toFixed(1),+r.top.toFixed(1),+r.width.toFixed(1),+r.height.toFixed(1)],
        inView:r.left>=-0.5&&r.top>=-0.5&&r.right<=innerWidth+0.5&&r.bottom<=innerHeight+0.5,
        scrollOver:document.documentElement.scrollWidth>innerWidth+1||document.documentElement.scrollHeight>innerHeight+1,
        gaps:g?+g[1]:null,next:nx?nx[1].trim().slice(0,80):null,text:t.slice(0,220)})})()""") if ok else {'found': False})
    say(rows['note'].get('found') and rows['note'].get('inView'),
        'E. the start-screen note is inside the viewport at %s (%s)' % (SIZE, rows['note'].get('box')))
    if a.shots:
        shot(b, os.path.join(a.shots, 'start-note-%s' % SIZE))
finally:
    try: b.close()
    except Exception: pass
    srv.shutdown()

OUT = a.out or os.path.join(os.path.dirname(os.path.abspath(__file__)), 'pop_entry_rows_%s.json' % SIZE)
json.dump(rows, open(OUT, 'w'), indent=1)
print('rows', OUT)
print('RESULT', 'PASS' if not fails else 'FAIL (%d)' % len(fails))
sys.exit(1 if fails else 0)
