#!/usr/bin/env python3
"""explain_gate.py - every HUD and panel number opens an explanation that fits the screen, and the run
says so in words.

G8 (testinfra, in-page gates with no readable result). The checks were right and the report was not: the
old script printed one raw tuple per case and a bare `BAD [...]` list, fell off the end of the file with
no verdict and exit status 0, so a failing run and a passing run looked the same to a reader and to any
automation. Two more faults were hidden by the silence: the script was pinned to one machine's folder
(/downloads/repo, /downloads/pg/shots/m1), and an unmeasurable case (the page returns null, the dialog is
gone) crashed it with a traceback instead of failing the case.

Asserted, unchanged from the version this replaces:
  A. each of the five top-bar counters (#topin .cnt) opens a dialog that fits the viewport. Measured on
     e6e1309: counters 0-2 (concrete, iron, wood) open the Resources panel and must show "Resources"; counter 3
     (population) must carry a headed numbered lever list; counter 4 opens the Army screen (.dlg.armydlg, not
     .mdl) with one visible .tip per unit card. Each counter is read after the previous dialog and its ghost60
     fade copy are gone, and the dialog read is the last live visible one, never the first in the DOM.
  B. each of the four chips in the Government panel (.m9chips .m9c) opens a dialog that fits. Chips 0-2 (advisor
     dialogs) must carry a numbered list of at least one lever under a heading that starts "How to" (the
     reference's own pattern, ref25: "How to increase birth rate"; one comparison, not a per-dialog string),
     outside the state block; chip 3
     (Army power) opens the Military might card, whose lever is the Strengthen Troops button (visible, wired to
     openWar18, and pressing it opens another screen). No literal phrase is asserted: ref25's population panel
     names its heading per subject ("How to increase birth rate"), so the gate checks that shape, not a
     fixed sentence. A screen with no lever fails, and so does a list left under a generic "What affects it".
  C. each screen carries its own explain controls and they are VISIBLE: Government four .m9chips .m9c, the
     Army screen one .tip per .ucard. The country sheet is not a row: the reference shows no explain control there
     (ref03, ref15, ref09, ref21; all 44 frames checked), see the comment in the C loop. One selector for all three is what broke this
     check; hidden nodes (display:none, no box) no longer count.
  D. the clock keeps running during the run, so nothing here is measured in a paused game.
What changed is only the report: one line per case carrying what was measured (the dialog title, whether
it fitted, how many chips), a named reason for every failure, a verdict line, and an exit status. A case
that cannot be measured is a failure, never a pass and never a crash.

Usage: python3 tests/explain_gate.py [--root DIR] [--w 844] [--h 390] [--port 9601] [--shots DIR]
Exit: 0 = every case passed, 1 = at least one case failed or could not be measured.
"""
import sys, os, time, json, base64, functools, http.server, threading, argparse

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B

ap = argparse.ArgumentParser()
ap.add_argument('--root', default=os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ap.add_argument('--w', type=int, default=844)
ap.add_argument('--h', type=int, default=390)
ap.add_argument('--port', type=int, default=9601)
ap.add_argument('--shots', default='', help='directory to write one screenshot per failing case into')
a = ap.parse_args()

# one click on the Nth element matching SEL; what came back, as data rather than a packed string
JS = r"""(function(){
 var sel=%(sel)s, idx=%(idx)s, want=%(want)s;
 var list=document.querySelectorAll(sel), c=list[idx];
 var out={n:list.length,idx:idx,found:!!c,hidden:false,want:want,title:'',fit:null,ok:false,why:''};
 if(!c){out.why='only '+list.length+' element(s) match '+sel;return out}
 var r0=c.getBoundingClientRect();
 if(c.offsetParent===null||r0.width<8){out.hidden=true;out.why='the control is not on screen ('+Math.round(r0.width)+'x'+Math.round(r0.height)+')';return out}
 c.click();
 /* the dialog the player is looking at: the last live (not a ghost60 fade copy) .dlg that has a box; the Army screen is .dlg.armydlg, not .mdl */
 var ds=[].filter.call(document.querySelectorAll('.dlg:not(.ghost60)'),function(e){var r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).visibility!=='hidden'});
 var d=ds[ds.length-1], t=d?d.innerText:'', q=d?d.getBoundingClientRect():null;
 if(!d){out.why='no dialog opened';return out}
 var hd=d.querySelector('h1,h2,h3,.hd,.ttl,b');
 out.title=((hd&&hd.innerText)||t).replace(/\s+/g,' ').trim().slice(0,42);
 out.fit=!!q&&q.bottom<=innerHeight+1&&q.top>=-1;
 /* the lever, by structure and not by words: a numbered list (lines starting "1." "2.") that sits under a heading
    and outside the state block (.bn title bar, .m3pill number pill, .m3head), or the control the screen offers */
 function levers(d){var res={n:0,head:'',inState:false},re=/^\s*\d+[.)]\s+\S/m;
  var els=[].filter.call(d.querySelectorAll('div,p'),function(e){var r=e.getBoundingClientRect();
   return r.width>0&&r.height>0&&re.test(e.innerText)&&![].some.call(e.children,function(c){return re.test(c.innerText)})});
  if(!els.length)return res;
  var e=els[0],lines=e.innerText.split('\n').map(function(x){return x.trim()}).filter(Boolean);
  var k=lines.findIndex(function(x){return /^\d+[.)]\s/.test(x)});
  res.n=Math.max(els.length,lines.filter(function(x){return /^\d+[.)]\s+\S/.test(x)}).length);
  res.head=k>0?lines[k-1]:((e.previousElementSibling&&e.previousElementSibling.innerText)||'').trim();
  res.inState=!!e.closest('.bn,.m3pill,.m3head');return res}
 var got,why2='';
 if(want==='Resources')got=/Resources/.test(t);
 else if(want==='Army')got=d.classList.contains('armydlg')&&d.querySelectorAll('.ucard').length>0&&d.querySelectorAll('.tip').length>=d.querySelectorAll('.ucard').length;
 else if(want==='strengthen'){var g=d.querySelector('.m3go'),gr=g&&g.getBoundingClientRect();
  got=d.classList.contains('m3mil')&&!!g&&gr.width>0&&gr.height>0&&/openWar18/.test(g.getAttribute('onclick')||'');
  why2=got?'':('the Military might card has no visible Strengthen Troops control wired to openWar18')}
 else{var L=levers(d);got=L.n>=1&&/^how to\b/i.test(L.head)&&!L.inState;
  why2=got?'':(L.n<1?'no numbered list of levers in the dialog (a heading with "1." "2." lines)':(!/^how to\b/i.test(L.head)?('the numbered list is under "'+L.head.slice(0,30)+'", not a "How to ..." heading'):'the list sits inside the state block'));
  out.lever=L.n+' lever(s) under "'+L.head.slice(0,40)+'"'}
 out.ok=out.fit&&got;
 out.why=!got?(why2||('the dialog does not say '+want)):(!out.fit?'the dialog does not fit the screen':'');
 return out})()"""

BOOT = ("(()=>{const st=document.querySelector('#start');if(st){st.classList.add('gone');st.style.display='none'}"
        "P3.testGame('EGY');try{P3TUT.skip()}catch(e){}closeModal();"
        "try{S.p3.story.nextDay=99999;S.d24next=99999;S.calm50=0;S.scene9=null}catch(e){}"
        "setSpeed(2);return 1})()")

fails, lines = [], []


def settle(b):
    # close the dialog and wait until the fade copies (.ghost60) are gone, so the next read can only see its own dialog
    b.ev("try{closeModal()}catch(e){};1")
    for _ in range(30):
        if b.ev("document.querySelectorAll('.ghost60').length") == 0:
            return
        time.sleep(.2)


def visible_count(b, sel):
    # elements matching sel that the player can see: a box, display and visibility on, not inside a hidden ancestor
    return b.ev("[].filter.call(document.querySelectorAll(%s),function(e){var r=e.getBoundingClientRect();"
                "return r.width>0&&r.height>0&&e.offsetParent!==null&&getComputedStyle(e).visibility!=='hidden'})"
                ".length" % json.dumps(sel))


def say(ok, msg):
    lines.append(('ok   ' if ok else 'FAIL ') + msg)
    if not ok:
        fails.append(msg)


class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *x):
        pass


srv = http.server.ThreadingHTTPServer(('127.0.0.1', a.port), functools.partial(H, directory=a.root))
threading.Thread(target=srv.serve_forever, daemon=True).start()
os.environ.setdefault('PORT', '9996')

b = None
try:
    b = B(a.w, a.h, 1)
    want_url = 'http://127.0.0.1:%d/index.html' % a.port
    b.go(want_url, 5.0)
    href = b.ev('location.href') or ''
    say(href.startswith(want_url), 'the page under test is the one served from %s (%s)' % (want_url, href[:80]))
    b.ev(BOOT)
    time.sleep(1.0)
    d0 = b.ev('S.day')

    # A: the five top-bar counters. Iron and wood open the Stock list (DECISIONS 43), the rest explain.
    for i in range(5):
        # measured on e6e1309: the bar is two pages; counters 0-2 are concrete, iron and wood (openRes), 3 is the
        # population panel (popRules), 4 is the Army screen (openArmy)
        want = ('Resources', 'Resources', 'Resources', 'levers', 'Army')[i]
        r = b.ev(JS % {'sel': json.dumps('#topin .cnt'), 'idx': i, 'want': json.dumps(want)})
        r = r if isinstance(r, dict) else {'found': False, 'why': 'the page returned %r' % (r,)}
        say(bool(r.get('ok')), 'A%d top-bar counter %d (%d on the bar) opens a dialog that fits and carries %s: '
                               '%s [%s]' % (i + 1, i, r.get('n', 0),
                                            {'Resources': 'the Resources panel', 'Army': 'the Army screen',
                                             'levers': 'a "How to" numbered lever list'}[want],
                                            r.get('title') or r.get('lever') or '-',
                                            r.get('why') or r.get('lever') or 'measured'))
        if a.shots and not r.get('ok'):
            os.makedirs(a.shots, exist_ok=True)
            open(os.path.join(a.shots, 'explain_gate_topin_%d.png' % i), 'wb').write(
                base64.b64decode(b.cmd('Page.captureScreenshot', format='png')['data']))
        settle(b)

    # B: the four chips inside the Government panel
    settle(b)
    b.ev("try{openGov()}catch(e){};1")
    time.sleep(1.2)
    for i in range(4):
        # chips 0-2 open advisor dialogs and must carry a headed numbered lever list; chip 3 (Army power) opens the
        # Military might card, whose lever is its Strengthen Troops button (the reference's precedent is a card, so
        # no list is required there)
        r = b.ev(JS % {'sel': json.dumps('.m9chips .m9c'), 'idx': i,
                       'want': json.dumps('strengthen' if i == 3 else 'levers')})
        r = r if isinstance(r, dict) else {'found': False, 'why': 'the page returned %r' % (r,)}
        say(bool(r.get('ok')), 'B%d Government chip %d (%d in the panel) opens a dialog that fits and carries %s: %s [%s]'
            % (i + 1, i, r.get('n', 0),
               'the Strengthen Troops control' if i == 3 else 'a "How to" numbered lever list',
               r.get('title') or '-', r.get('why') or r.get('lever') or 'measured'))
        if i == 3 and r.get('ok'):
            # the lever has to work: pressing it leaves the card and opens another screen
            b.ev("(function(){var g=document.querySelector('.dlg.m3mil:not(.ghost60) .m3go');if(g)g.click();return 1})()")
            time.sleep(1.0)
            nxt = b.ev("(function(){var ds=[].filter.call(document.querySelectorAll('.dlg:not(.ghost60)'),function(e){"
                       "return e.getBoundingClientRect().width>0});var d=ds[ds.length-1];"
                       "return d?(d.classList.contains('m3mil')?'still the card':d.className):'nothing opened'})()")
            say(nxt not in ('still the card', 'nothing opened'),
                'B4b pressing Strengthen Troops opens another screen (%s)' % nxt)
        if a.shots and not r.get('ok'):
            os.makedirs(a.shots, exist_ok=True)
            open(os.path.join(a.shots, 'explain_gate_m9_%d.png' % i), 'wb').write(
                base64.b64decode(b.cmd('Page.captureScreenshot', format='png')['data']))
        settle(b)

    # C: each screen carries its own explain controls, and they are visible. One selector for all three is what
    # broke this check: the chip row (.m9chips) exists on Government and the country sheet only; the Army screen
    # has one .tip per unit card and no chip row. Counting hidden nodes is how the old Army pass was vacuous.
    for fn, sel, need_js, label in [
            ('openGov', '.dlg:not(.ghost60) .m9chips .m9c', None, 'chips'),
            ('openArmy', '.dlg.armydlg:not(.ghost60) .tip', "document.querySelectorAll('.dlg.armydlg:not(.ghost60) .ucard').length", 'tips, one per unit card'),
            ]:
        # The country sheet (openCountry34) is deliberately NOT a row here. Its four .m9chips exist in the DOM and
        # are hidden by index.html (.dlg.mdl:has(.ow34stats) .m9chips, .dlg.sheet > .m9chips: display:none). The
        # reference agrees: ref03 (Egypt, Cairo, the Resource Deposits / UN votes / Religion / Ideology / Balance of
        # Forces / Attractions page), ref15 (the military page), ref09 and ref21 (Contracts) all show the header
        # strip and the page body with no chip row and no explain control on the sheet. The old row passed on hidden
        # nodes. Checked against all 44 frames (MANIFEST.txt, SHA256SUMS verified): ref40-44 are the deployment
        # screen, a map strip and two toasts, none a country sheet. A still frame cannot show a tap. Tap-to-explain
        # on the header numbers stays, because a frame can neither show nor contradict it. This gate does not assert
        # a control the reference does not visibly have. Do not re-add the row unless a frame shows an explain
        # control on that sheet.
        settle(b)
        b.ev("try{%s()}catch(e){};1" % fn)
        time.sleep(1.3)
        n = visible_count(b, sel)
        need = b.ev(need_js) if need_js else 4
        say(isinstance(n, int) and isinstance(need, int) and need >= 4 and n >= need,
            'C %-14s shows %s visible explain %s (needs %s)' % (fn, n, label, need))
        settle(b)

    # D: the clock ran during the run
    d1 = b.ev('S.day')
    say(isinstance(d1, int) and isinstance(d0, int) and d1 > d0,
        'D the clock kept running while the popups opened (day %s -> %s)' % (d0, d1))
finally:
    try:
        b.close()
    except Exception:
        pass
    srv.shutdown()

print('\n'.join(lines))
print('EXPLAIN GATE %s (%d failing)' % ('PASS' if not fails else 'FAIL', len(fails)))
sys.exit(0 if not fails else 1)
