"""Gate: the power-deficit pill (#alert10) only shows during a live game with a real deficit.

The defect: on served build 20261208060000 the pill was on screen at nation selection, before any game
existed - display:flex, "Power deficit", 115x24 at x195,y37 on 390x844 and x640,y37 on 1280x720, with
MY preset to USA and S.pick undefined. alertUpd11() returned early on `!MY||S.pick` without hiding, so
whatever a previous update left on screen stayed there, and nothing checked that a game existed.

The fix gates it on a live game and hides (rather than returns) on the title and picking screens.
The standing decision is untouched: the pill still shows on the deployment screen and still hides
under a .dlg modal.

Run: python3 tests/alert_pill_gate.py
     ROOT=/path/to/tree python3 tests/alert_pill_gate.py    (another tree, for the red run)
"""
import os, sys, json, time, functools, http.server, threading
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B, playable

ROOT = os.environ.get('ROOT') or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRV = int(os.environ.get('SRVPORT', '10791'))
fails, passes = [], []

READ = r"""(function(){var e=document.getElementById('alert10');
 return JSON.stringify({present:!!e,disp:e?getComputedStyle(e).display:'-',
  txt:e?(e.innerText||'').replace(/\s+/g,' ').trim().slice(0,40):'',
  rect:e?[Math.round(e.getBoundingClientRect().left),Math.round(e.getBoundingClientRect().top),
           Math.round(e.getBoundingClientRect().width),Math.round(e.getBoundingClientRect().height)]:null,
  body:String(document.body.className)})})()"""
BOOT = ("(function(){S.name='T';S.pick=false;beginGame('EGY');closeModal();"
        "var s=document.getElementById('start');if(s)s.style.display='none';"
        "var m=document.getElementById('menu60');if(m)m.style.display='none';"
        "try{P3.st().tut={i:0,done:1}}catch(e){}S.hoff=1;S.speed=0;S.day=150;"
        "document.body.classList.remove('mopen');return 1})()")
# a real deficit by the game's own functions: enough sawmills to outrun generation
DEFICIT = ("(function(){var k=null;for(var i=0;i<BLD.length;i++){if(BLD[i].use){k=BLD[i].id;break}}"
           "if(!k)return 'no consumer';S.bcnt[k]=60;alertUpd11();"
           "return JSON.stringify({k:k,use:elecUse(),gen:elecGen()})})()")


# Leave the pill painted, open a sheet, and read the pill before returning - the state at the end of the
# open task, with no game running. No timers and no frames involved.
OPEN_SYNC = ("(function(){var el=document.getElementById('alert10');"
             "if(el){el.textContent='Power deficit';el.style.display='flex'}"
             "try{openSheet('SAU',0)}catch(e){}"
             "var p=document.getElementById('alert10');"
             "return JSON.stringify({dlg:!!document.querySelector('.dlg'),"
             "disp:p?p.style.display:'-'})})()")

def ok(name, cond, detail=''):
    if cond: passes.append(name); print('PASS %s :: %s' % (name, detail))
    else: fails.append(name); print('FAIL %s :: %s' % (name, detail))

def shown(st):
    return st['disp'] != 'none' and st['rect'] and st['rect'][2] > 0 and st['rect'][3] > 0

def main():
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', SRV), h)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    # Liveness first, on its own fresh load: a gate made of absence assertions is green on a page whose
    # script died, so the page must play a turn before any assertion below means anything.
    b0 = B(1280, 720, 1)
    try:
        b0.go('http://127.0.0.1:%d/index.html' % SRV, 9); time.sleep(2.0)
        b0.ev("(function(){try{localStorage.clear()}catch(e){}return 1})()")
        b0.cmd('Page.reload'); time.sleep(3.0)
        r = playable(b0)
        print('liveness: a turn advanced S.day %s -> %s' % (r['d0'], r['d1']))
    finally:
        b0.close()

    for (w, hh) in [(390, 844), (1280, 720)]:
        W = '%dx%d' % (w, hh)
        b = B(w, hh, 1)
        try:
            b.go('http://127.0.0.1:%d/index.html' % SRV, 9); time.sleep(2.0)
            b.ev("(function(){try{localStorage.clear()}catch(e){}return 1})()")
            b.cmd('Page.reload'); time.sleep(3.0)
            st = json.loads(b.ev(READ))
            ok('%s the pill is absent with no save' % W, not shown(st),
               'display=%s rect=%s text=%r' % (st['disp'], st['rect'], st['txt']))

            b.ev(BOOT); time.sleep(1.2)
            d = json.loads(b.ev(DEFICIT)); time.sleep(0.5)
            st2 = json.loads(b.ev(READ))
            ok('%s the pill shows in game with a real deficit' % W,
               shown(st2) and 'deficit' in st2['txt'].lower() and d['use'] > d['gen'],
               'use=%s gen=%s display=%s rect=%s text=%r' % (d['use'], d['gen'], st2['disp'], st2['rect'], st2['txt']))

            b.ev("(function(){document.body.classList.add('picking');alertUpd11();return 1})()"); time.sleep(0.3)
            st3 = json.loads(b.ev(READ))
            ok('%s the pill hides on the picking screen' % W, not shown(st3),
               'display=%s rect=%s' % (st3['disp'], st3['rect']))

            b.ev("(function(){document.body.classList.remove('picking');openMenu();return 1})()"); time.sleep(0.8)
            st4 = json.loads(b.ev(READ))
            ok('%s the pill still hides under a dialog' % W, not shown(st4),
               'display=%s rect=%s' % (st4['disp'], st4['rect']))

            b.ev("(function(){closeModal();document.body.classList.remove('mopen');alertUpd11();return 1})()"); time.sleep(0.5)
            st5 = json.loads(b.ev(READ))
            ok('%s the pill comes back when the dialog closes' % W, shown(st5),
               'display=%s rect=%s text=%r' % (st5['disp'], st5['rect'], st5['txt']))

            # The property the fix adds, asserted where it is decided: at the end of the synchronous open
            # task, before the browser yields to a frame, a timer or an observer. No game running, and the
            # pill left painted as a previous state can leave it. On 461ec9a0 this reads display flex and the
            # flash follows; the fix hides it inside fshow, so the same read is display none. Nothing here
            # depends on which side of a frame an observer or a 0ms timer lands on.
            b.ev("(function(){MY=null;S.pick=false;S.day=null;return 1})()"); time.sleep(0.2)
            sy = json.loads(b.ev(OPEN_SYNC))
            ok('%s the open task ends with the pill hidden, not one frame later' % W,
               sy['dlg'] and sy['disp'] != 'flex',
               'at the end of the open task: dlg=%s display=%s' % (sy['dlg'], sy['disp']))
            b.ev("(function(){try{closeMain()}catch(e){};alertUpd11();return 1})()"); time.sleep(0.4)
        finally:
            b.close()
    srv.shutdown()
    print('\n%d passed, %d failed' % (len(passes), len(fails)))
    if fails:
        print('FAILED:'); [print('  ' + f) for f in fails]
        sys.exit(1)

main()
