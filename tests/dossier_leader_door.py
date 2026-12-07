#!/usr/bin/env python3
"""Gate: the leader panel has a door a player can reach, and it is the Dossier's row.

The panel was orphaned on 2026-12-08. The sheet's leader row was removed for ref21 (sheet-box3), and the
other two doors - the crisis card and the 'ten' marker - only exist while TENS27.ten() returns a crisis.
What was left in the DOM was a dead 0x0 node labelled with the leader's name, wired to openLeader26('LBY').

The door is now a row in the Dossier of a foreign country. Asserted, at two widths:
  1. the row exists on a foreign country's dossier, is at least 24px tall, and elementFromPoint at its
     centre returns it or a child of it - the dead node failed exactly this;
  2. it carries the leader's name and title from leader()/titleFor(), the same functions the panel uses;
  3. pressing it fires openLeader26 and the panel that opens is that country's leader;
  4. our own country's dossier carries no such row - there is no rival leader to talk to.
The sheet is not touched by this: sheet_hidden_reach keeps asserting its leader row is absent.

Run: python3 tests/dossier_leader_door.py      ROOT=/tree SRVPORT=11500 python3 tests/dossier_leader_door.py
"""
import os, sys, json, time, functools, http.server, threading
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B, playable

ROOT = os.environ.get('ROOT') or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRV = int(os.environ.get('SRVPORT', '11500'))
fails, passes = [], []

def ok(name, cond, detail=''):
    if cond: passes.append(name); print('PASS %s :: %s' % (name, detail))
    else: fails.append(name); print('FAIL %s :: %s' % (name, detail))

BOOT = ("(function(){S.name='T';S.pick=false;beginGame('EGY');closeModal();"
        "var s=document.getElementById('start');if(s)s.style.display='none';S.hoff=1;S.speed=0;return 1})()")
ROW = r"""(function(){var e=document.getElementById('ldrow26');
 if(!e)return JSON.stringify({present:false});
 var r=e.getBoundingClientRect();
 var hit=document.elementFromPoint(Math.round(r.left+r.width/2),Math.round(r.top+r.height/2));
 return JSON.stringify({present:true,vis:getComputedStyle(e).display!=='none',
  box:[Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height)],
  txt:(e.innerText||'').replace(/\s+/g,' ').trim(),
  hitSelf:!!(hit&&(hit===e||e.contains(hit)))})})()"""

def main():
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', SRV), h)
    threading.Thread(target=srv.serve_forever, daemon=True).start()

    # liveness on its own load, before anything is measured
    b0 = B(1280, 720, 1)
    try:
        b0.go('http://127.0.0.1:%d/index.html' % SRV, 9); time.sleep(2.0)
        playable(b0)
    finally:
        b0.close()

    for (w, hh) in [(1280, 720), (800, 720)]:
        W = '%dx%d' % (w, hh)
        b = B(w, hh, 1)
        try:
            b.go('http://127.0.0.1:%d/index.html' % SRV, 8); time.sleep(1.2)
            b.ev(BOOT); time.sleep(0.8)
            iso = b.ev("(function(){var k=Object.keys(CD).filter(function(i){return i!==MY&&i.length===3&&CD[i]&&CD[i].name&&CD[i].cap});return k[0]})()")
            b.ev("(function(){window.__f=[];if(typeof openLeader26==='function'&&!openLeader26.__t){var o=openLeader26;"
                 "var f=function(){window.__f.push('openLeader26');return o.apply(this,arguments)};f.__t=1;window.openLeader26=f}return 1})()")
            # what the panel itself says about this country's leader, read from the panel
            b.ev("(function(){try{openLeader26('%s')}catch(e){}return 1})()" % iso); time.sleep(0.9)
            hdr = b.ev("(function(){var d=document.querySelectorAll('.dlg,.mdl');d=d[d.length-1];"
                       "var bn=d?d.querySelector('.bn'):null;return bn?(bn.innerText||'').replace(/\\s+/g,' ').trim():''})()") or ''
            b.ev("(function(){try{closeModal()}catch(e){}return 1})()"); time.sleep(0.5)
            b.ev("(function(){try{openForeign3('%s')}catch(e){window.__e3=''+e}return 1})()" % iso); time.sleep(0.9)
            st = json.loads(b.ev(ROW) or '{}')
            ok('%s the foreign dossier carries a leader row' % W, st.get('present') and st.get('vis'), 'box=%s' % st.get('box'))
            ok('%s the row is a real target, not a dead node' % W,
               bool(st.get('box')) and st['box'][3] >= 24 and st.get('hitSelf') is True,
               'height=%s elementFromPoint hits it=%s' % (st.get('box', [0, 0, 0, 0])[3], st.get('hitSelf')))
            txt = (st.get('txt') or '').replace('Talk to their leader', '').strip()
            words = [x for x in txt.split() if len(x) > 2]
            ok('%s the row names the leader the panel names' % W,
               bool(words) and hdr and all(x in hdr for x in words),
               'panel header=%r row=%r' % (hdr, st.get('txt')))
            if st.get('present') and st.get('box'):
                x = st['box'][0] + st['box'][2] // 2; y = st['box'][1] + st['box'][3] // 2
                b.cmd('Input.dispatchMouseEvent', type='mouseMoved', x=x, y=y, button='none')
                b.cmd('Input.dispatchMouseEvent', type='mousePressed', x=x, y=y, button='left', clickCount=1)
                b.cmd('Input.dispatchMouseEvent', type='mouseReleased', x=x, y=y, button='left', clickCount=1)
                time.sleep(0.9)
                fired = b.ev("(function(){return JSON.stringify(window.__f||[])})()")
                panel = b.ev("(function(){var d=document.querySelectorAll('.dlg,.mdl');d=d[d.length-1];"
                             "var bn=d?d.querySelector('.bn'):null;return bn?(bn.innerText||'').replace(/\\s+/g,' ').trim().slice(0,60):'none'})()")
                ok('%s pressing the row opens that country leader panel' % W,
                   'openLeader26' in (fired or '') and bool(words) and all(x in (panel or '') for x in words),
                   'fired=%s panel=%r' % (fired, panel))
            else:
                ok('%s pressing the row opens that country leader panel' % W, False, 'no row')
            b.ev("(function(){try{closeModal()}catch(e){};try{openForeign3(MY)}catch(e){};return 1})()"); time.sleep(0.7)
            mine = json.loads(b.ev(ROW))
            ok('%s our own dossier carries no leader row' % W, not mine.get('present'), 'present=%s' % mine.get('present'))
        finally:
            b.close()
    srv.shutdown()
    print('\n%d passed, %d failed' % (len(passes), len(fails)))
    if fails:
        print('FAILED:'); [print('  ' + f) for f in fails]
        sys.exit(1)

main()
