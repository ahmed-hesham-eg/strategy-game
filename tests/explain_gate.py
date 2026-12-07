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
  A. each of the five top-bar counters (#topin .cnt) opens a dialog that fits the viewport; counters 1 and
     2 (iron and wood) open the Stock list and must show "Resources", the others must explain how to
     improve the number.
  B. each of the four chips in the Government panel (.m9chips .m9c) opens a dialog that fits and explains
     how to improve the number.
  C. Government, Army and the country sheet each carry at least four of those chips.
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
 var d=document.querySelector('.dlg.mdl'), t=d?d.innerText:'', q=d?d.getBoundingClientRect():null;
 if(!d){out.why='no dialog opened';return out}
 var hd=d.querySelector('h1,h2,h3,.hd,.ttl,b');
 out.title=((hd&&hd.innerText)||t).replace(/\s+/g,' ').trim().slice(0,42);
 out.fit=!!q&&q.bottom<=innerHeight+1&&q.top>=-1;
 var got=want==='Resources'?/Resources/.test(t):/how to improve/i.test(t);
 out.ok=out.fit&&got;
 out.why=!got?('the dialog does not say '+want):(!out.fit?'the dialog does not fit the screen':'');
 return out})()"""

BOOT = ("(()=>{const st=document.querySelector('#start');if(st){st.classList.add('gone');st.style.display='none'}"
        "P3.testGame('EGY');try{P3TUT.skip()}catch(e){}closeModal();"
        "try{S.p3.story.nextDay=99999;S.d24next=99999;S.calm50=0;S.scene9=null}catch(e){}"
        "setSpeed(2);return 1})()")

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
        want = 'Resources' if i in (1, 2) else 'how to improve'
        r = b.ev(JS % {'sel': json.dumps('#topin .cnt'), 'idx': i, 'want': json.dumps(want)})
        r = r if isinstance(r, dict) else {'found': False, 'why': 'the page returned %r' % (r,)}
        say(bool(r.get('ok')), 'A%d top-bar counter %d (%d on the bar) opens a dialog that fits and says %r: '
                               '%s [%s]' % (i + 1, i, r.get('n', 0), want, r.get('title') or '-',
                                            r.get('why') or 'measured'))
        if a.shots and not r.get('ok'):
            os.makedirs(a.shots, exist_ok=True)
            open(os.path.join(a.shots, 'explain_gate_topin_%d.png' % i), 'wb').write(
                base64.b64decode(b.cmd('Page.captureScreenshot', format='png')['data']))
        b.ev("try{closeModal()}catch(e){};1")

    # B: the four chips inside the Government panel
    b.ev("try{closeModal();openGov()}catch(e){};1")
    time.sleep(1.2)
    for i in range(4):
        r = b.ev(JS % {'sel': json.dumps('.m9chips .m9c'), 'idx': i, 'want': json.dumps('how to improve')})
        r = r if isinstance(r, dict) else {'found': False, 'why': 'the page returned %r' % (r,)}
        say(bool(r.get('ok')), 'B%d Government chip %d (%d in the panel) opens a dialog that fits and '
                               'explains how to improve: %s [%s]'
            % (i + 1, i, r.get('n', 0), r.get('title') or '-', r.get('why') or 'measured'))
        if a.shots and not r.get('ok'):
            os.makedirs(a.shots, exist_ok=True)
            open(os.path.join(a.shots, 'explain_gate_m9_%d.png' % i), 'wb').write(
                base64.b64decode(b.cmd('Page.captureScreenshot', format='png')['data']))
        b.ev("try{closeModal()}catch(e){};1")

    # C: each of the three panels carries the chips
    for fn in ['openGov', 'openArmy', 'openCountry34']:
        b.ev("try{closeModal();%s()}catch(e){};1" % fn)
        time.sleep(1.3)
        n = b.ev("document.querySelectorAll('.dlg .m9chips .m9c').length")
        say(isinstance(n, int) and n >= 4, 'C %-14s carries %s explain chip(s) (needs 4)' % (fn, n))
        b.ev("try{closeModal()}catch(e){};1")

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
