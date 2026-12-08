"""Gate: the map camera moves for the start framing and for nothing else, and a panel does not repaint the map.

The change under test: the portrait start framing used to run as three timers at 100, 700 and 1500ms after
beginGame, each gated on "is a dialog open right now", so it fired whenever a country sheet happened to be up -
moving the map a tenth of its height under the player's finger and paying a full repaint for it. It is now one
function applied after each recentre, bounded to the opening, and a panel opening or closing no longer marks
the draw dirty.

What this gate asserts:
  1. the framing is applied at start, and it is the same clamped lift the old hook produced;
  2. a sheet opened 100ms, 700ms and 1.5s after the start card closes leaves V identical and repaints nothing;
  3. nothing restores the pre-sheet camera on close - four open/close cycles leave V untouched;
  4. a panel is on top and opaque, which is what "a panel does not change the draw" rests on:
     elementFromPoint at the panel's centre resolves inside the panel, and its background is not translucent;
  5. a country press repaints nothing after the sheet appears, since the camera no longer moves;
  6. the page still plays a turn and raises no exception.

Run: python3 tests/camera_frame_gate.py          ROOT=/other/tree python3 tests/camera_frame_gate.py
"""
import os, sys, json, time, functools, http.server, threading
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B, playable

ROOT = os.environ.get('ROOT', '.')
passes, fails = [], []

def ok(name, cond, detail=''):
    (passes if cond else fails).append(name)
    print(('PASS %s :: %s' if cond else 'FAIL %s :: %s') % (name, detail), flush=True)

INSTR = """(function(){
  window.__CF={paints:[],dlgAt:0};
  if(!window.__CFP){window.__CFP=1;var _p=paintMap;window.paintMap=function(){window.__CF.paints.push(Math.round(performance.now()));return _p.apply(this,arguments)};
   try{new MutationObserver(function(){if(!window.__CF.dlgAt&&document.querySelector('.dlg'))window.__CF.dlgAt=Math.round(performance.now())}).observe(document.body,{childList:true,subtree:true})}catch(e){}}
  window.__CFV=function(){return JSON.stringify({y:Math.round(V.y*1000)/1000,x:Math.round(V.x*1000)/1000,k:V.k,mh:MH,paints:window.__CF.paints.length})};
  window.__CFX=function(){var y0=V.y,t=MH*.2-CD[MY].m.cy*V.k;V.y=t;clampV();var e=V.y;V.y=y0;return Math.round(e*1000)/1000};
  return 1})()"""

COUNTRY = """(function(){var out=[],hs=document.querySelectorAll('.cp');
 for(var i=0;i<hs.length;i++){var h=hs[i],iso=h.dataset.i;if(!iso||iso===MY)continue;
  var r=h.getBoundingClientRect(),cx=Math.round(r.x+r.width/2),cy=Math.round(r.y+r.height/2);
  if(r.width<14||cx<80||cy<160||cx>innerWidth-80||cy>innerHeight-260)continue;
  out.push({iso:iso,x:cx,y:cy,w:Math.round(r.width)})}
 out.sort(function(a,b){return b.w-a.w});return JSON.stringify(out.slice(0,3))})()"""

PANEL = """(function(){var d=document.querySelector('.dlg');if(!d)return JSON.stringify({err:'no panel'});
 var r=d.getBoundingClientRect(),cx=Math.round(r.x+r.width/2),cy=Math.round(r.y+r.height/2);
 var el=document.elementFromPoint(cx,cy),inside=!!(el&&d.contains(el));
 var bg=getComputedStyle(d).backgroundColor,op=1;
 var m=/rgba?\\(([^)]+)\\)/.exec(bg||'');if(m){var p=m[1].split(',');if(p.length>3)op=parseFloat(p[3])}
 return JSON.stringify({inside:inside,bg:bg,alpha:op,w:Math.round(r.width),h:Math.round(r.height),tag:el?el.tagName:'none'})})()"""

def main():
    H = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H)
    port = srv.server_address[1]
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    _vw = int(os.environ.get('VW', '390')); _vh = int(os.environ.get('VH', '844'))
    print('viewport %dx%d' % (_vw, _vh))
    br = B(_vw, _vh, 3)
    try:
        br.cmd('Emulation.setTouchEmulationEnabled', enabled=True, maxTouchPoints=5)
        br.go('http://127.0.0.1:%d/index.html' % port, wait=14)
        br.cmd('Emulation.setCPUThrottlingRate', rate=4)
        playable(br)
        br.ev(INSTR)
        br.ev("(function(){S.name='Ahmed';nameDone();selectStart('EGY');beginGame('EGY');S.speed=0;return 1})()")
        time.sleep(1.6)
        br.ev("(function(){try{closeModal()}catch(e){};return 1})()")
        time.sleep(0.5)

        # 1. the framing is applied and it is the clamped lift
        v0 = json.loads(br.ev('window.__CFV()'))
        exp = br.ev('window.__CFX()')
        ok('the start framing is applied', abs(v0['y'] - exp) < 0.01,
           'V.y=%s expected clamped lift=%s (k=%s, mh=%s)' % (v0['y'], exp, v0['k'], v0['mh']))
        centre = round(v0['mh'] / 2 - exp, 2)
        ok('the framing is a lift off centre, not the raw centreOn', abs(v0['y'] - centre) > 1,
           'V.y=%s, centreOn alone would be %s' % (v0['y'], centre))

        # 1b. a late recentre still carries the framing, so the opening cannot close before the last fit.
        # The window is put into the state the rule needs instead of being raced against a stopwatch: the
        # previous version slept 5.0s here and then spent 200-500ms per CDP call under CPU throttling, which
        # put the recentre at 8.0-8.3s against beginGame's hard 8s deadline and read the machine's load
        # rather than the rule.
        br.ev("(function(){window.__sfLive=1;try{clearTimeout(window.__sfT)}catch(e){};window.__sfT=setTimeout(function(){window.__sfLive=0},8000);return window.__sfLive})()")
        br.ev("(function(){centerOn(MY,V.k);return 1})()")
        time.sleep(0.6)
        v1 = json.loads(br.ev('window.__CFV()'))
        e1 = br.ev('window.__CFX()')
        ok('a recentre while the opening is live still carries the framing', abs(v1['y'] - e1) < 0.01,
           'V.y=%s expected=%s' % (v1['y'], e1))

        # 1c. the opening is bounded: with the window closed, a recentre no longer carries the lift. The bound
        # is asserted by closing the window, not by waiting for the deadline to pass.
        br.ev("(function(){window.__sfLive=0;try{clearTimeout(window.__sfT)}catch(e){};return window.__sfLive})()")
        br.ev("(function(){centerOn(MY,V.k);return 1})()")
        time.sleep(0.6)
        v2 = json.loads(br.ev('window.__CFV()')); e2 = br.ev('window.__CFX()')
        ok('the opening is bounded, and a recentre after it does not re-lift', abs(v2['y'] - e2) > 5,
           'V.y=%s lifted would be=%s' % (v2['y'], e2))

        # 2. a sheet at 100ms, 700ms and 1.5s after the start card closes moves nothing
        for d in (0.1, 0.7, 1.5):
            time.sleep(d)
            a = json.loads(br.ev('window.__CFV()'))
            br.ev("(function(){openSheet('SAU',0);return 1})()")
            time.sleep(0.9)
            b = json.loads(br.ev('window.__CFV()'))
            ok('a sheet %.1fs after the start leaves V alone' % d,
               abs(a['y'] - b['y']) < 0.01 and abs(a['x'] - b['x']) < 0.01 and abs(a['k'] - b['k']) < 0.0001,
               'V %s -> %s' % ((a['x'], a['y'], a['k']), (b['x'], b['y'], b['k'])))
            ok('a sheet %.1fs after the start repaints nothing' % d, b['paints'] == a['paints'],
               'paints %d -> %d' % (a['paints'], b['paints']))
            br.ev("(function(){try{backOne()}catch(e){};F1.innerHTML='';FL.innerHTML='';F1.style.display='none';FL.style.display='none';return 1})()")
            time.sleep(0.7)

        # 3. nothing restores the pre-sheet camera on close
        c0 = json.loads(br.ev('window.__CFV()'))
        moved = []
        for i in range(4):
            br.ev("(function(){openSheet('SAU',%d);return 1})()" % (i % 3))
            time.sleep(0.7)
            up = json.loads(br.ev('window.__CFV()'))
            br.ev("(function(){try{backOne()}catch(e){};F1.innerHTML='';FL.innerHTML='';F1.style.display='none';FL.style.display='none';return 1})()")
            time.sleep(0.7)
            cl = json.loads(br.ev('window.__CFV()'))
            moved.append([up['y'] - c0['y'], cl['y'] - c0['y']])
        ok('nothing restores the pre-sheet camera on close',
           all(abs(a) < 0.01 and abs(b) < 0.01 for a, b in moved), 'deltas=%s' % moved)

        # 4. a panel is on top and opaque: the assumption behind "a panel does not change the draw"
        br.ev("(function(){openSheet('SAU',0);return 1})()")
        time.sleep(0.9)
        p = json.loads(br.ev(PANEL))
        ok('a panel sits on top of the map', p.get('inside') is True, 'elementFromPoint=%s' % p.get('tag'))
        ok('a panel is opaque', (p.get('alpha') or 0) >= 0.99, 'background=%s' % p.get('bg'))
        os.makedirs('/downloads/pg/shots', exist_ok=True)
        br.shot('camera-frame-sheet')
        br.ev("(function(){try{backOne()}catch(e){};F1.innerHTML='';FL.innerHTML='';F1.style.display='none';FL.style.display='none';return 1})()")
        time.sleep(0.8)

        # 5. a country press repaints nothing after the sheet appears
        cands = json.loads(br.ev(COUNTRY) or '[]')
        br.ev("(function(){window.__CF.paints=[];window.__CF.dlgAt=0;return 1})()")
        if cands:
            c = cands[0]
            br.cmd('Input.dispatchTouchEvent', type='touchStart', touchPoints=[{'x': c['x'], 'y': c['y'], 'id': 1}])
            time.sleep(0.03)
            br.cmd('Input.dispatchTouchEvent', type='touchEnd', touchPoints=[])
            time.sleep(1.2)
            after = br.ev("""(function(){var C=window.__CF;var late=C.paints.filter(function(t){return C.dlgAt&&t>C.dlgAt});
              return JSON.stringify({dlgAt:C.dlgAt,total:C.paints.length,late:late.length})})()""")
            a = json.loads(after)
            ok('a country press repaints nothing after the sheet appears', a['late'] == 0,
               'paints after the panel appeared=%d (total %d)' % (a['late'], a['total']))
        else:
            ok('a country press repaints nothing after the sheet appears', False, 'no country found to press')

        # 6. still plays
        before = len(br.logs)
        st = json.loads(br.ev("(function(){var d0=S.day;tickDay();return JSON.stringify({d0:d0,d1:S.day})})()"))
        ok('the page still plays a turn', st['d1'] != st['d0'], 'day %s -> %s' % (st['d0'], st['d1']))
        ok('no uncaught exception', len(br.logs) == before, 'logs %r' % br.logs[before:before + 3])
    finally:
        br.close()
    print('\n%d passed, %d failed' % (len(passes), len(fails)))
    if fails:
        print('FAILED: ' + ', '.join(fails))
        sys.exit(1)

if __name__ == '__main__':
    main()
