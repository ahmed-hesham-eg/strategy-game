# War room fixture: the Army screen built from ref02. Drives the real page, asserts the room's own numbers,
# then presses Change and checks that the bar repaints in place instead of stacking the legacy army screen.
# Run: python3 tests/warroom_fixture.py   (needs google-chrome and tests/cdp.py; shots land in /downloads/pg/shots/)
import os, sys, time, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GAME = os.path.abspath(os.environ.get('GAME', os.path.join(HERE, 'index.html')))

R = """function R(e){if(!e)return null;var q=e.getBoundingClientRect();return [Math.round(q.x),Math.round(q.y),Math.round(q.width),Math.round(q.height)]}"""
fails = []
def ck(name, ok, got=''):
    print(('PASS ' if ok else 'FAIL ') + name + ('' if ok else '  got: ' + str(got)))
    if not ok: fails.append(name)

b = B(1280, 576, 1)
b.go('file://%s' % GAME, 6)
b.ev("(function(){P3.testGame('EGY');var s=document.getElementById('start');if(s){s.style.display='none';s.classList.add('gone')}try{closeModal()}catch(e){}S.hoff=1;S.speed=0;S.cap={LBY:1};return 1})()")
time.sleep(1.0)
b.ev("(function(){openWar18();return 1})()")
time.sleep(1.2)

d = json.loads(b.ev("(function(){try{" + R + """
var d=document.querySelector('.dlg.wroom');
var cs=[].slice.call(d.querySelectorAll('.pcard2'));var rc=cs.map(R);
var c=cs[0];var p=c.closest('.ucard');
return JSON.stringify({dlgs:document.querySelectorAll('.dlg').length,wroom:document.querySelectorAll('.dlg.wroom').length,
armydlg:document.querySelectorAll('.dlg.armydlg').length,dlg:R(d),n:cs.length,cards:rc,
card1:rc[0],foot:R(c.querySelector('.ufoot')),bname:R(p.querySelector('.bname')),
imgs:d.querySelectorAll('.uart img').length,svg:d.querySelectorAll('.uart svg').length,
dep:R(d.querySelector('.dep')),depTxt:d.querySelector('.dep span').textContent,
btn:R(d.querySelector('.dep .btn')),ham:R(d.querySelectorAll('.dep .btn')[1])})}catch(e){return JSON.stringify({err:''+e.message})}})()"""))

ck('the room is the only dialog open', d['dlgs'] == 1 and d['wroom'] == 1, d)
ck('no legacy army dialog in the stack', d['armydlg'] == 0, d['armydlg'])
ck('panel is 876 wide', abs(d['dlg'][2] - 876) <= 1, d['dlg'])
ck('six unit cards', d['n'] == 6, d['n'])
ck('cards are 189x156', all(abs(c[2] - 189) <= 1 and abs(c[3] - 156) <= 1 for c in d['cards']), d['cards'][:3])
ck('columns are 95 apart', abs((d['cards'][1][0] - d['cards'][0][0]) - 284) <= 1, d['cards'][1][0] - d['cards'][0][0])
ck('rows are 196 apart', abs((d['cards'][3][1] - d['cards'][0][1]) - 196) <= 1, d['cards'][3][1] - d['cards'][0][1])
ck('footer is pinned to the card foot (8-12px above it)', 8 <= (d['card1'][1] + d['card1'][3]) - (d['foot'][1] + d['foot'][3]) <= 12, (d['card1'][1] + d['card1'][3]) - (d['foot'][1] + d['foot'][3]))
ck('art is the drawn svg, not a photo', d['imgs'] == 0 and d['svg'] == 6, [d['imgs'], d['svg']])
ck('deployment bar is 836x40', abs(d['dep'][2] - 836) <= 1 and d['dep'][3] == 40, d['dep'])
ck('Change is a 150-wide pill inside the bar', d['btn'][2] >= 149 and d['btn'][3] == 34, d['btn'])

before = d['depTxt']; dep0 = b.ev('S.dep')
r = json.loads(b.ev("(function(){try{chDep();" + R + """
var d=document.querySelector('.dlg.wroom');
return JSON.stringify({dep:S.dep,dlgs:document.querySelectorAll('.dlg').length,wroom:document.querySelectorAll('.dlg.wroom').length,
armydlg:document.querySelectorAll('.dlg.armydlg').length,txt:d?d.querySelector('.dep span').textContent:null,
toast:(document.querySelector('.tst')||{}).textContent||null})}catch(e){return JSON.stringify({err:''+e.message})}})()"""))
ck('Change moves the deployment point', r.get('dep') != dep0, [dep0, r.get('dep')])
ck('the bar reads the new city', r.get('txt') and r['txt'] != before and r['dep'] in r['txt'], [before, r.get('txt')])
ck('Change stacks no second dialog', r.get('dlgs') == 1 and r.get('wroom') == 1 and r.get('armydlg') == 0, r)

b.shot('warroom_fixture_1280')
b.close()
print(('ALL PASS' if not fails else 'FAILURES: ' + ', '.join(fails)))
sys.exit(1 if fails else 0)
