# The Army window's Change control has to match what the player can actually do.
# depList50() is the list the player can gather at: their own capital plus every captured capital. With one point
# there is nothing to change, so the control is disabled and the reason is visible in the same bar - not a live
# button that only toasts an excuse. With two or more points the control stays live and cycles the real point.
# The war room's own pill is a separate control and must keep working exactly as it does.
# Run: python3 tests/dep71.py
import sys, time, json
sys.path.insert(0, '/tmp/w/tests')
from cdp import B

fails = []
def ck(name, ok, got=''):
    print(('PASS ' if ok else 'FAIL ') + name + ('' if ok else '  got: ' + str(got)))
    if not ok: fails.append(name)

BAR = r"""
(function(){function R(e){if(!e)return null;var q=e.getBoundingClientRect();
 return [Math.round(q.x),Math.round(q.y),Math.round(q.width),Math.round(q.height)]}
 var d=document.querySelector('.dlg.armydlg,.dlg.wroom');if(!d)return JSON.stringify({err:'no dialog'});
 var dep=d.querySelector('.dep');if(!dep)return JSON.stringify({err:'no dep bar'});
 var bs=[].slice.call(dep.querySelectorAll('.btn'));
 var ch=bs.filter(function(x){return /Change/.test(x.textContent)})[0]||null;
 var why=dep.querySelector('.depwhy');
 var b=dep.querySelector('span b');
 var dr=R(d), br=R(dep), cr=ch?R(ch):null;
 return JSON.stringify({cls:d.className,dep:br,dlg:dr,whyTxt:why?why.textContent.trim():null,
  whyR:R(why),whyOverflow:why?(why.scrollWidth>why.clientWidth+1||why.scrollHeight>why.clientHeight+1):null,
  city:b?b.textContent.trim():null,nChange:bs.filter(function(x){return /Change/.test(x.textContent)}).length,
  ch:ch?{r:cr,onclick:ch.getAttribute('onclick'),aria:ch.getAttribute('aria-disabled'),
   opacity:getComputedStyle(ch).opacity,filter:getComputedStyle(ch).filter,pe:getComputedStyle(ch).pointerEvents}:null,
  depInDlg:!!(br&&dr&&br[0]>=dr[0]-1&&br[1]>=dr[1]-1&&br[0]+br[2]<=dr[0]+dr[2]+1&&br[1]+br[3]<=dr[1]+dr[3]+1),
  depInVp:!!(br&&br[0]>=0&&br[1]>=0&&br[0]+br[2]<=innerWidth&&br[1]+br[3]<=innerHeight),
  depText:dep.textContent.replace(/\s+/g,' ').trim()})})()
"""

PRESS = r"""
(function(){var d=document.querySelector('.dlg.armydlg,.dlg.wroom');var dep=d.querySelector('.dep');
 var ch=[].slice.call(dep.querySelectorAll('.btn')).filter(function(x){return /Change/.test(x.textContent)})[0];
 if(!ch)return JSON.stringify({err:'no change control'});
 var q=ch.getBoundingClientRect();return JSON.stringify([Math.round(q.x+q.width/2),Math.round(q.y+q.height/2)])})()
"""

def press(b, js=PRESS):
    pt = b.ev(js)
    try:
        x, y = json.loads(pt)
    except Exception:
        return False
    b.cmd('Input.dispatchMouseEvent', type='mousePressed', x=x, y=y, button='left', clickCount=1)
    b.cmd('Input.dispatchMouseEvent', type='mouseReleased', x=x, y=y, button='left', clickCount=1)
    return True

def boot(b, caps=None):
    b.go('file:///tmp/w/index.html', 6)
    b.ev("(function(){P3.testGame('EGY');var s=document.getElementById('start');if(s){s.style.display='none';s.classList.add('gone')}"
         "try{closeModal()}catch(e){}S.hoff=1;S.speed=0;"
         "window.__t=[];var _t=window.toast;window.toast=function(){window.__t.push([].slice.call(arguments).join(' '));return _t.apply(this,arguments)};"
         "S.cap=%s;return 1})()" % json.dumps(caps or {}))
    time.sleep(1.0)

for (w, h) in [(800, 720), (1280, 576), (390, 844)]:
    tag = '%dx%d' % (w, h)

    # --- one gathering point: the control cannot change anything, so it is not offered as if it could
    b = B(w, h, 1); boot(b)
    b.ev("(function(){openArmy();return 1})()"); time.sleep(0.9)
    d = json.loads(b.ev(BAR))
    if 'err' in d:
        ck(tag + ' one point: the Army window has a deployment bar', False, d); b.close(); continue
    ck(tag + ' one point: the city shown is the player\'s capital', d['city'] == 'Cairo', d['city'])
    ck(tag + ' one point: there is exactly one Change control', d['nChange'] == 1, d['nChange'])
    ck(tag + ' one point: Change is marked disabled', d['ch'] and d['ch']['aria'] == 'true', d['ch'])
    ck(tag + ' one point: Change carries no handler', d['ch'] and not d['ch']['onclick'], d['ch'] and d['ch']['onclick'])
    ck(tag + ' one point: Change is greyed', d['ch'] and float(d['ch']['opacity']) < 0.7, d['ch'] and d['ch']['opacity'])
    ck(tag + ' one point: the reason is rendered', bool(d['whyTxt']) and d['whyR'] and d['whyR'][3] > 8, [d['whyTxt'], d['whyR']])
    ck(tag + ' one point: the reason is not clipped', d['whyOverflow'] is False, d['whyOverflow'])
    ck(tag + ' one point: the bar is inside the window', d['depInDlg'], [d['dep'], d['dlg']])
    ck(tag + ' one point: the bar is on screen', d['depInVp'], d['dep'])
    press(b)
    time.sleep(0.6)
    st = json.loads(b.ev("JSON.stringify({dep:S.dep,toasts:window.__t.slice(),open:!!document.querySelector('.dlg.armydlg')})"))
    ck(tag + ' one point: the press changes nothing', st['dep'] == 'Cairo', st['dep'])
    ck(tag + ' one point: the press raises no excuse toast', not any('gathering point' in t for t in st['toasts']), st['toasts'])
    ck(tag + ' one point: the window stays open', st['open'], st['open'])
    print('     bar reads: ' + d['depText'][:110])
    b.shot('dep71_one_%dx%d' % (w, h))
    b.close()

    # --- two gathering points: the control is live and moves the real deployment point
    b = B(w, h, 1); boot(b, {'LBY': 1})
    b.ev("(function(){openArmy();return 1})()"); time.sleep(0.9)
    d = json.loads(b.ev(BAR))
    ck(tag + ' two points: Change is live', d['ch'] and d['ch']['onclick'] == 'chDep()', d['ch'] and d['ch']['onclick'])
    ck(tag + ' two points: no reason is shown', not d['whyTxt'], d['whyTxt'])
    press(b)
    time.sleep(0.6)
    st = json.loads(b.ev("JSON.stringify({dep:S.dep,toasts:window.__t.slice(),open:!!document.querySelector('.dlg.armydlg'),"
                         "bar:(document.querySelector('.dlg.armydlg .dep span b')||{}).textContent})"))
    ck(tag + ' two points: the press moves the deployment point', st['dep'] == 'Tripoli', st['dep'])
    ck(tag + ' two points: the bar follows the point', (st['bar'] or '').strip() == 'Tripoli', st['bar'])
    ck(tag + ' two points: the window stays open', st['open'], st['open'])
    ck(tag + ' two points: it says where troops now gather', any('Troops now gather in Tripoli' in t for t in st['toasts']), st['toasts'])
    b.close()

# --- the war room's own pill is untouched: same markup, live handler, cycles the real point
b = B(800, 720, 1); boot(b, {'LBY': 1})
b.ev("(function(){openWar18();return 1})()"); time.sleep(1.0)
d = json.loads(b.ev(BAR))
ck('war room: the dep bar is the war room\'s own', 'wroom' in d.get('cls', ''), d.get('cls'))
ck('war room: its Change is live', d.get('ch') and d['ch']['onclick'] == 'chDep()', d.get('ch'))
ck('war room: no disabled styling leaks in', d.get('ch') and d['ch']['aria'] is None, d.get('ch'))
ck('war room: no reason line is added', not d.get('whyTxt'), d.get('whyTxt'))
press(b)
time.sleep(0.6)
st = json.loads(b.ev("JSON.stringify({dep:S.dep,bar:(document.querySelector('.dlg.wroom .dep span b')||{}).textContent})"))
ck('war room: its pill moves the deployment point', st['dep'] == 'Tripoli', st['dep'])
ck('war room: its bar follows', (st['bar'] or '').strip() == 'Tripoli', st['bar'])
b.shot('dep71_wroom_800x720')
b.close()

print('')
print('%d checks, %d failed' % (0, len(fails)) if False else ('FAILED: ' + ', '.join(fails) if fails else 'all checks passed'))
sys.exit(1 if fails else 0)
