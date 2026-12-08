# The War room keeps its 3x2 geometry and its 189/95/836 numbers at every size; below 892 viewport px the whole room
# is transform-scaled to fit the width, never above 1, and when the scaled room is still taller than the viewport the
# panel body scrolls rather than the room shrinking further. The close control has to stay on screen and pressable.
# Run: python3 tests/warroom_scale.py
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
    want = min(1.0, (w - 16) / 876.0)
    b = B(w, h, 1)
    b.go('file://%s' % GAME, 6)
    b.ev("(function(){P3.testGame('EGY');var s=document.getElementById('start');if(s){s.style.display='none';s.classList.add('gone')}try{closeModal()}catch(e){}S.hoff=1;S.speed=0;S.cap={LBY:1};return 1})()")
    time.sleep(1.0)
    b.ev("(function(){openWar18();return 1})()")
    time.sleep(1.0)
    d = json.loads(b.ev("""(function(){try{function R(e){var q=e.getBoundingClientRect();return [Math.round(q.x),Math.round(q.y),Math.round(q.width),Math.round(q.height)]}
var d=document.querySelector('.dlg.wroom');var m=getComputedStyle(d).transform;var sc=m==='none'?1:parseFloat(m.split('(')[1]);
var body=d.querySelector('.wbody');var xb=d.querySelector('.xb');var xr=xb.getBoundingClientRect();
var at=document.elementFromPoint(Math.round(xr.x+xr.width/2),Math.round(xr.y+xr.height/2));
return JSON.stringify({s:sc,dlg:R(d),card:R(d.querySelector('.pcard2')),dep:R(d.querySelector('.dep')),xb:R(xb),
pressable:!!(at&&(at===xb||xb.contains(at))),bodyScroll:[body.scrollHeight,body.clientHeight],vp:[innerWidth,innerHeight]})}catch(e){return JSON.stringify({err:''+e.message})}})()"""))
    if 'err' in d:
        ck(tag + ': the room opens', False, d); b.close(); continue
    s = d['s']; c, r, xb, dep = d['card'], d['dlg'], d['xb'], d['dep']
    print('     scale %.4f (want %.4f), card %dx%d, room %dx%d at (%d,%d), close %dx%d at (%d,%d)'
          % (s, want, c[2], c[3], r[2], r[3], r[0], r[1], xb[2], xb[3], xb[0], xb[1]))
    ck(tag + ': the scale is the width fit, never above 1', abs(s - want) <= 0.002, [s, want])
    ck(tag + ': the card keeps its 189x156 ratio', abs(c[2] - 189 * s) <= 2 and abs(c[3] - 156 * s) <= 2, c)
    ck(tag + ': the room fits the viewport width', r[0] >= 0 and r[0] + r[2] <= w, [r, w])
    ck(tag + ': the close control is on screen', xb[0] >= 0 and xb[1] >= 0 and xb[0] + xb[2] <= w and xb[1] + xb[3] <= h, xb)
    ck(tag + ': the close control is the topmost thing at its own centre', d['pressable'], d['pressable'])
    ck(tag + ': the deployment bar is on screen', dep[1] + dep[3] <= h and dep[0] >= 0, dep)
    # the room's box is capped by the viewport height, so it can never overflow it; what tells us the cap bound is
    # the box coming out shorter than the room's own 458 layout px would render at this scale
    capped = r[3] < 458 * s - 1
    if capped:
        ck(tag + ': the room is height-capped, so the body scrolls instead of the cards shrinking',
           d['bodyScroll'][0] > d['bodyScroll'][1], [d['bodyScroll'], r[3], 458 * s])
    else:
        ck(tag + ': the room fits the height, so nothing scrolls', d['bodyScroll'][0] <= d['bodyScroll'][1] + 1, d['bodyScroll'])
    if s == 1.0:
        ck(tag + ': at full scale the gated geometry is untouched', c[2] == 189 and c[3] == 156, c)
    b.shot('wrs_%dx%d' % (w, h))
    b.close()

print(('ALL PASS' if not fails else 'FAILURES: ' + ', '.join(fails)))
sys.exit(1 if fails else 0)
