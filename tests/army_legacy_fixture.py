# Legacy army screen fixture: the other screen that carries a deployment bar. The legacy screen is still reachable
# from the HUD helmet icon, the Army menu entry, the map's Military tab and #train deep links, so pressing Change
# there must repaint that screen and stack nothing.
# Run: python3 tests/army_legacy_fixture.py
import os, sys, time, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GAME = os.path.abspath(os.environ.get('GAME', os.path.join(HERE, 'index.html')))

fails = []
def ck(name, ok, got=''):
    print(('PASS ' if ok else 'FAIL ') + name + ('' if ok else '  got: ' + str(got)))
    if not ok: fails.append(name)

b = B(1280, 576, 1)
b.go('file://%s' % GAME, 6)
b.ev("(function(){P3.testGame('EGY');var s=document.getElementById('start');if(s){s.style.display='none';s.classList.add('gone')}try{closeModal()}catch(e){}S.hoff=1;S.speed=0;S.cap={LBY:1};return 1})()")
time.sleep(1.0)
b.ev("(function(){openArmy();return 1})()")
time.sleep(1.0)

q = """(function(){try{var a=document.querySelector('.dlg.armydlg');
return JSON.stringify({dlgs:document.querySelectorAll('.dlg').length,army:document.querySelectorAll('.dlg.armydlg').length,
room:document.querySelectorAll('.dlg.wroom').length,dep:S.dep,txt:a?a.querySelector('.dep span').textContent:null})}catch(e){return JSON.stringify({err:''+e.message})}})()"""
d = json.loads(b.ev(q))
ck('the legacy army screen opens as the only dialog', d['dlgs'] == 1 and d['army'] == 1 and d['room'] == 0, d)
ck('its bar reads the deployment point', d['txt'] and d['dep'] in d['txt'], [d['dep'], d['txt']])
before = d['txt']; dep0 = d['dep']

b.ev("(function(){chDep();return 1})()")
time.sleep(0.4)
r = json.loads(b.ev(q))
ck('Change moves the deployment point', r['dep'] != dep0, [dep0, r['dep']])
ck('the legacy bar reads the new city', r['txt'] and r['txt'] != before and r['dep'] in r['txt'], [before, r['txt']])
ck('Change stacks no second dialog here either', r['dlgs'] == 1 and r['army'] == 1 and r['room'] == 0, r)

b.shot('army_legacy_fixture_1280')
b.close()
print(('ALL PASS' if not fails else 'FAILURES: ' + ', '.join(fails)))
sys.exit(1 if fails else 0)
