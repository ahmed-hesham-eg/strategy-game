# The Build sheet's tab rail: five tabs, the last one is the Trade tab that opens the Ministry.
# The rail is absolutely positioned inside .bwrap, so it is out of flow and the sheet's height came from the body
# alone. On a short sheet the rail hung below the sheet's own box, the modal overlay painted over its last tab, and
# a press there closed the sheet and fell through to the map. The sheet is now at least as tall as the rail.
# Run: python3 tests/rail71.py
import os, sys, time, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GAME = os.path.abspath(os.environ.get('GAME', os.path.join(HERE, 'index.html')))

fails = []
def ck(name, ok, got=''):
    print(('PASS ' if ok else 'FAIL ') + name + ('' if ok else '  got: ' + str(got)))
    if not ok: fails.append(name)

SCAN = r"""(function(){function R(e){var q=e.getBoundingClientRect();
 return [Math.round(q.x),Math.round(q.y),Math.round(q.width),Math.round(q.height)]}
 var d=document.querySelector('.dlg.bdlg');if(!d)return JSON.stringify({err:'no sheet'});
 var ts=[].slice.call(d.querySelectorAll('.btab'));
 return JSON.stringify({dlg:R(d),rail:R(d.querySelector('.btabs')),
  tabs:ts.map(function(t){var q=R(t);var h=0;
   for(var i=0;i<5;i++)for(var j=0;j<5;j++){var e=document.elementFromPoint(q[0]+q[2]*(i/4),q[1]+q[3]*(j/4));
    if(e&&(e===t||t.contains(e)))h++}
   return {on:(t.getAttribute('onclick')||'').slice(0,16),r:q,hit:h}})})})()"""

def boot(b):
    b.go('file://%s' % GAME, 6)
    b.ev("(function(){P3.testGame('EGY');var s=document.getElementById('start');if(s){s.style.display='none';s.classList.add('gone')}"
         "try{closeModal()}catch(e){}S.hoff=1;S.speed=0;return 1})()")
    time.sleep(0.9)
    b.ev("(function(){openBuild();return 1})()")
    time.sleep(1.0)

for (w, h) in [(800, 720), (1280, 576), (1920, 1080), (390, 844)]:
    tag = '%dx%d' % (w, h)
    b = B(w, h, 1); boot(b)
    d = json.loads(b.ev(SCAN))
    if 'err' in d:
        ck(tag + ': the build sheet opens', False, d); b.close(); continue
    dlg, rail = d['dlg'], d['rail']
    tabs = d['tabs']
    ck(tag + ': the rail has five tabs', len(tabs) == 5, len(tabs))
    ck(tag + ': the rail sits inside the sheet', rail[1] >= dlg[1] - 1 and rail[1] + rail[3] <= dlg[1] + dlg[3] + 1, [rail, dlg])
    ck(tag + ': every tab is inside the sheet', all(t['r'][1] >= dlg[1] - 1 and t['r'][1] + t['r'][3] <= dlg[1] + dlg[3] + 1 for t in tabs),
       [[t['r'], dlg] for t in tabs])
    ck(tag + ': every tab is on screen', all(t['r'][1] >= 0 and t['r'][1] + t['r'][3] <= h for t in tabs), [t['r'] for t in tabs])
    base = tabs[0]['hit']
    ck(tag + ': the Trade tab is hit-tested like the other four', all(abs(t['hit'] - base) <= 1 for t in tabs), [t['hit'] for t in tabs])
    ck(tag + ': every tab is pressable at its own centre', all(t['hit'] >= 13 for t in tabs), [t['hit'] for t in tabs])
    # real press on the last tab: the Ministry opens, the sheet closes, the map is not touched
    pt = json.loads(b.ev("(function(){var t=[].slice.call(document.querySelectorAll('.dlg.bdlg .btab')).pop();"
                         "var q=t.getBoundingClientRect();return JSON.stringify([Math.round(q.x+q.width/2),Math.round(q.y+q.height/2)])})()"))
    b.cmd('Input.dispatchMouseEvent', type='mousePressed', x=pt[0], y=pt[1], button='left', clickCount=1)
    b.cmd('Input.dispatchMouseEvent', type='mouseReleased', x=pt[0], y=pt[1], button='left', clickCount=1)
    time.sleep(0.9)
    st = json.loads(b.ev("(function(){var ds=[].slice.call(document.querySelectorAll('.dlg'));"
                         "return JSON.stringify({n:ds.length,bn:ds.map(function(d){return (d.querySelector('.bn')||{}).textContent}),"
                         "sheet:!!document.querySelector('.dlg.sheet')})})()"))
    ck(tag + ': the press opens the Ministry', st['bn'] and st['bn'][0] == 'Ministry', st['bn'])
    ck(tag + ': the press does not fall through to the map', st['sheet'] is False and st['n'] == 1, st)
    if w == 800 or w == 1280:
        b.shot('rail71_%dx%d' % (w, h))
    b.close()

print('')
print('FAILED: ' + ', '.join(fails) if fails else 'all checks passed')
sys.exit(1 if fails else 0)
