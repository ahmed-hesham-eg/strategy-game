# The War room's toast must not sit on the room. The toast is anchored to the stage (#app), not to the dialog, so it
# needs its own rule for this room; this checks the rule at a desktop and a phone size.
# Run: python3 tests/warroom_toast.py
import os, sys, time, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GAME = os.path.abspath(os.environ.get('GAME', os.path.join(HERE, 'index.html')))

fails = []
def ck(name, ok, got=''):
    print(('PASS ' if ok else 'FAIL ') + name + ('' if ok else '  got: ' + str(got)))
    if not ok: fails.append(name)

for (w, h) in [(1280, 576), (844, 390), (390, 844)]:
    tag = '%dx%d' % (w, h)
    b = B(w, h, 1)
    b.go('file://%s' % GAME, 6)
    b.ev("(function(){P3.testGame('EGY');var s=document.getElementById('start');if(s){s.style.display='none';s.classList.add('gone')}try{closeModal()}catch(e){}S.hoff=1;S.speed=0;S.cap={LBY:1};return 1})()")
    time.sleep(1.0)
    # the room must set body.dlgopen28 in the same tick it paints: the class is otherwise set by a 300ms poll, and a
    # toast fired inside that window used to be positioned by the previous screen's rules
    cls0 = b.ev("(function(){openWar18();return document.body.classList.contains('dlgopen28')?1:0})()")
    ck(tag + ': the room sets dlgopen28 in the same tick it paints', cls0 == 1, cls0)
    time.sleep(1.0)
    b.ev("(function(){toast('Troops now gather in Tripoli');return 1})()")
    time.sleep(0.45)  # #toast fades in over .25s; computed opacity reads the animated value, so let it land first
    d = json.loads(b.ev("""(function(){try{function R(e){var q=e.getBoundingClientRect();return [Math.round(q.x),Math.round(q.y),Math.round(q.width),Math.round(q.height)]}
var t=document.getElementById('toast');var room=document.querySelector('.dlg.wroom');
return JSON.stringify({toast:R(t),room:R(room),op:getComputedStyle(t).opacity,vis:getComputedStyle(t).display})}catch(e){return JSON.stringify({err:''+e.message})}})()"""))
    t, r = d['toast'], d['room']
    ck(tag + ': the toast is showing', d['op'] == '1' and d['vis'] != 'none', d)
    ck(tag + ': the toast does not overlap the room', t[1] >= r[1] + r[3] or t[1] + t[3] <= r[1], {'toast': t, 'room': r})
    ck(tag + ': the toast is fully on screen', t[0] >= 0 and t[0] + t[2] <= w and t[1] + t[3] <= h, {'toast': t, 'vp': [w, h]})
    b.shot('warroom_toast_%dx%d' % (w, h))
    b.close()

print(('ALL PASS' if not fails else 'FAILURES: ' + ', '.join(fails)))
sys.exit(1 if fails else 0)
