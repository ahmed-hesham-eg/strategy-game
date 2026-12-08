# The Army window's Change control has to match what the player can actually do.
# depList50() is the list the player can gather at: their own capital plus every captured capital. With one point
# there is nothing to change, so the control is disabled and the reason is visible in the same bar - not a live
# button that only toasts an excuse. With two or more points the control stays live and cycles the real point.
# The war room's own control is asserted on the flow the app has now: it opens the chooser, the room closes,
# picking a point sets it and leaves nothing open.
# Run: python3 tests/dep71.py
import os, sys, time, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B, on_screen
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GAME = os.path.abspath(os.environ.get('GAME', os.path.join(HERE, 'index.html')))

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
    b.go('file://%s' % GAME, 6)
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

# --- the war room's deployment control, on the flow the app actually has.
# Measured on 20261209700000: the war room's Deployment point control (the hammer, aria-label "Deployment point")
# opens a "Deployment point" dialog and closes the war room; picking a row sets S.dep and closes everything, so the
# player lands back on the game with the point set. What this protects is that a player can set the deployment point
# from the war room and get back to the game - not that a bar repaints in place, which is a flow the app no longer has.

DEPICK = r"""
(function(){var h=document.querySelector('.dlg.wroom .dep .deppick');if(!h)return JSON.stringify({err:'no deployment control'});
 var q=h.getBoundingClientRect();return JSON.stringify([Math.round(q.x+q.width/2),Math.round(q.y+q.height/2)])})()
"""

STATE = r"""
(function(){var d=[].slice.call(document.querySelectorAll('.dlg,.mdl'));
 var pk=d.filter(function(x){return /Deployment point/.test(x.textContent||'')})[0]||null;
 return JSON.stringify({dep:(typeof S!=='undefined'?S.dep:null),wroom:!!document.querySelector('.dlg.wroom'),
  picker:!!pk,nopen:d.length,
  rows:pk?[].slice.call(pk.querySelectorAll('.deprow')).map(function(x){return [x.getAttribute('data-c'),(x.textContent||'').replace(/\s+/g,' ').trim()]}):[],
  why:pk?((pk.textContent||'').match(/only gathering point/)||[''])[0]:null,
  title:pk?((pk.querySelector('.bn span')||{}).textContent||'').trim():null})})()
"""

ROWPRESS = r"""
(function(){var r=document.querySelector('.dlg .deprow[data-c="%s"]');if(!r)return JSON.stringify({err:'no row %s'});
 var q=r.getBoundingClientRect();return JSON.stringify([Math.round(q.x+q.width/2),Math.round(q.y+q.height/2)])})()
"""

b = B(800, 720, 1); boot(b, {'LBY': 1})
b.ev("(function(){openWar18();return 1})()"); time.sleep(1.0)
ctl = b.ev("(function(){var h=document.querySelector('.dlg.wroom .dep .deppick');"
           "return JSON.stringify({there:!!h,aria:h?h.getAttribute('aria-label'):null})})()")
ctl = json.loads(ctl or '{}')
ck('war room: it offers a deployment point control', ctl.get('there') is True and ctl.get('aria') == 'Deployment point', ctl)
vis = on_screen(b, '.dlg.wroom .dep .deppick', '.dlg.wroom')
ck('war room: that control is on screen', vis.get('ok') is True, vis)

press(b, DEPICK); time.sleep(1.0)
st = json.loads(b.ev(STATE) or '{}')
ck('war room: pressing it opens the Deployment point dialog', st.get('picker') is True and st.get('title') == 'Deployment point', [st.get('picker'), st.get('title')])
ck('war room: the war room is gone once the dialog is up', st.get('wroom') is False, st.get('wroom'))
ck('war room: the dialog lists every gathering point', sorted(r[0] for r in st.get('rows', [])) == ['Cairo', 'Tripoli'], st.get('rows'))
ck('war room: the current point is the one marked Current',
   any(r[0] == st.get('dep') and 'Current' in r[1] for r in st.get('rows', [])), st.get('rows'))
rowvis = on_screen(b, '.dlg .deprow[data-c="Tripoli"]', '.dlg .sbody')
ck('war room: the row for the other point is on screen', rowvis.get('ok') is True, rowvis)

press(b, ROWPRESS % ('Tripoli', 'Tripoli')); time.sleep(1.2)
st = json.loads(b.ev(STATE) or '{}')
ck('war room: picking a point sets the deployment point', st.get('dep') == 'Tripoli', st.get('dep'))
ck('war room: picking a point leaves nothing open', st.get('nopen') == 0, st.get('nopen'))
b.shot('dep71_wroom_pick_800x720')
b.close()

# --- opening the chooser and dismissing it without a pick leaves the point where it was
b = B(800, 720, 1); boot(b, {'LBY': 1})
b.ev("(function(){openWar18();return 1})()"); time.sleep(1.0)
before = json.loads(b.ev(STATE) or '{}').get('dep')
press(b, DEPICK); time.sleep(0.9)
mid = json.loads(b.ev(STATE) or '{}')
ck('cancel: opening the chooser does not move the point', mid.get('dep') == before, [before, mid.get('dep')])
b.ev("(function(){try{closeModal()}catch(e){}return 1})()"); time.sleep(0.9)
aft = json.loads(b.ev(STATE) or '{}')
ck('cancel: dismissing without a pick closes the dialog', aft.get('picker') is False, aft.get('picker'))
ck('cancel: dismissing without a pick leaves the point where it was', aft.get('dep') == before, [before, aft.get('dep')])
ck('cancel: dismissing without a pick leaves nothing open', aft.get('nopen') == 0, aft.get('nopen'))
b.close()

# --- with one gathering point the chooser explains itself and cannot move anything
b = B(800, 720, 1); boot(b)
b.ev("(function(){openWar18();return 1})()"); time.sleep(1.0)
press(b, DEPICK); time.sleep(1.0)
one = json.loads(b.ev(STATE) or '{}')
ck('one point: the chooser says why there is nothing to choose', bool(one.get('why')), one.get('why'))
ck('one point: it still shows the one point, marked Current',
   len(one.get('rows', [])) == 1 and 'Current' in one.get('rows', [['', '']])[0][1], one.get('rows'))
press(b, ROWPRESS % ('Cairo', 'Cairo')); time.sleep(1.0)
one2 = json.loads(b.ev(STATE) or '{}')
ck('one point: picking it changes nothing', one2.get('dep') == 'Cairo', one2.get('dep'))
ck('one point: and leaves nothing open', one2.get('nopen') == 0, one2.get('nopen'))
b.close()

print('')
print('%d checks, %d failed' % (0, len(fails)) if False else ('FAILED: ' + ', '.join(fails) if fails else 'all checks passed'))
sys.exit(1 if fails else 0)
