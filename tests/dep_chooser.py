# The Army window's deployment footer carries a teal tool button at the right end (parity with ref02). It used to be
# hardwired to openTrain('tank'), so a deployment-point control opened Tanks training, and its glyph was a spade.
# It now opens the deployment-point chooser built from depList50() - the capital plus every captured capital, the
# same subject Change acts on - assigns through depSet50 (the same assignment Change makes), marks the current point,
# shows the one row and the footer's own reason when there is only one point, and uses the existing mdl chrome.
# The glyph is the frame's hammer (grey head with a peen, wooden handle) instead of the spade.
# Run: python3 tests/dep_chooser.py [--game PATH]
import sys, os, time, json, argparse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B, playable

ap = argparse.ArgumentParser()
ap.add_argument('--game', default=os.environ.get('GAME', os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'index.html')))
a = ap.parse_args()
GAME = os.path.abspath(a.game)

BOOT = ("(function(){S.name='T';S.pick=false;beginGame('EGY');closeModal();var s=document.getElementById('start');if(s)s.style.display='none';"
        "var m=document.getElementById('menu60');if(m)m.style.display='none';try{P3.st().tut={i:0,done:1}}catch(e){}S.hoff=1;S.speed=0;S.day=150;"
        "document.body.classList.remove('mopen');window._tt=[];var _t=window.toast;window.toast=function(m){window._tt.push(String(m));return _t.apply(this,arguments)};return 1})()")

BTN = r"""(function(){var d=document.querySelector('.dlg.armydlg');if(!d)return 'null';
 var bs=d.querySelectorAll('.dep .btn');var b=bs[bs.length-1];
 if(!b)return 'null';var r=b.getBoundingClientRect();var svg=b.querySelector('svg');
 return JSON.stringify({x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2),w:Math.round(r.width),h:Math.round(r.height),
  cls:String(b.className),title:b.getAttribute('title'),aria:b.getAttribute('aria-label'),oc:(b.getAttribute('onclick')||''),
  paths:[].slice.call(svg?svg.querySelectorAll('path'):[]).map(function(p){return (p.getAttribute('d')||'').slice(0,14)}),
  right:Math.round(r.right),depRight:Math.round(d.querySelector('.dep').getBoundingClientRect().right),
  svgW:svg?Math.round(svg.getBoundingClientRect().width):0,svgH:svg?Math.round(svg.getBoundingClientRect().height):0,
  colors:(svg?svg.innerHTML:'').toLowerCase()})})()"""

PANEL = r"""(function(){var m=document.querySelector('#f2 .dlg.mdl');if(!m)return JSON.stringify({open:false});
 var rows=[].slice.call(m.querySelectorAll('.deprow')).map(function(e){return {c:e.getAttribute('data-c'),t:(e.innerText||'').replace(/\s+/g,' ').trim()}});
 var rr=rows.length?m.querySelector('.deprow').getBoundingClientRect():null;
 return JSON.stringify({open:true,title:((m.querySelector('.bn')||{}).innerText||'').trim(),rows:rows,
  why:/only gathering point/.test(m.innerText||''),x:rr?Math.round(rr.left+rr.width/2):0,y:rr?Math.round(rr.top+rr.height/2):0,
  currentMarked:/Current/.test(m.innerText||'')})})()"""

def press(b, x, y):
    b.cmd('Input.dispatchMouseEvent', type='mouseMoved', x=x, y=y, button='none')
    b.cmd('Input.dispatchMouseEvent', type='mousePressed', x=x, y=y, button='left', clickCount=1)
    b.cmd('Input.dispatchMouseEvent', type='mouseReleased', x=x, y=y, button='left', clickCount=1)

fails = []
def ck(name, ok, got=''):
    print(('PASS ' if ok else 'FAIL ') + name + ('' if ok else '  got: ' + str(got)))
    if not ok: fails.append(name)

total = 0
# Liveness on its own load, before anything is measured. playable() starts a game and presses a turn, so
# it must not run on the page this gate measures - an inline call drifts into a false green. A gate that
# cannot be split stays unwired rather than wired inline.
_b0 = B(1280, 720, 1)
try:
    _b0.go('file://%s' % GAME, 9); time.sleep(2.0)
    playable(_b0)
finally:
    _b0.close()

for (W, H) in [(1280, 720), (800, 720)]:
    b = B(W, H, 1)
    try:
        b.go('file://%s' % GAME, 8); time.sleep(1.2)
        b.ev(BOOT); time.sleep(1.0)
        b.ev("(function(){S.cap={};S.dep='Cairo';openArmy();return 1})()"); time.sleep(1.0)
        tag = '%dx%d' % (W, H)
        btn = json.loads(b.ev(BTN) or 'null')
        if not btn:
            ck(tag + ': the footer has a tool button', False, 'not found'); b.close(); continue
        total += 8
        ck(tag + ': the footer tool button is labelled', btn['title'] == 'Deployment point' and btn['aria'] == 'Deployment point', [btn['title'], btn['aria']])
        ck(tag + ': the button sits at the right end of the footer', abs(btn['right'] - btn['depRight']) <= 14, [btn['right'], btn['depRight']])
        ck(tag + ': the button matches the frame\'s 40x34 face', abs(btn['w'] - 40) <= 3 and abs(btn['h'] - 34) <= 3, [btn['w'], btn['h']])
        ck(tag + ': the hammer fills the button (about three quarters)', btn['svgW'] >= 26 and btn['svgW'] <= 32, [btn['svgW'], btn['svgH']])
        ck(tag + ': the glyph is the frame\'s hammer on brick, not the spade', all(c in btn['colors'] for c in ['#d8d8d8', '#d9a95f', '#b5603f']) and not any(p.startswith('M6 28l12') for p in btn['paths']), btn['colors'][:120])
        ck(tag + ': the button no longer opens training', 'openTrain' not in (btn['oc'] or ''), btn['oc'])
        # one point: the chooser shows that one row and the footer's own reason, and it is not Tanks training
        keys0 = b.ev("(function(){return Object.keys(S).length})()")
        b.ev("window._tt=[];window._TU0=(typeof TU!=='undefined'&&TU)?TU.id:null")
        press(b, btn['x'], btn['y']); time.sleep(.8)
        p1 = json.loads(b.ev(PANEL) or '{}')
        ck(tag + ': one point: the tool button opens the deployment chooser', p1.get('open') and p1.get('title') == 'Deployment point', p1.get('title'))
        total += 5
        ck(tag + ': one point: the list is that one row, marked current', [r['c'] for r in p1.get('rows', [])] == ['Cairo'] and p1.get('currentMarked'), p1.get('rows'))
        ck(tag + ': one point: it carries the footer\'s own reason', p1.get('why') is True, p1.get('why'))
        ck(tag + ': it did not open Tanks training', b.ev("(function(){return (typeof TU!=='undefined'&&TU)?TU.id:null})()") == b.ev("window._TU0"), 'TU changed')
        ck(tag + ': opening the chooser adds no game state', b.ev("(function(){return Object.keys(S).length})()") == keys0, [keys0, b.ev("(function(){return Object.keys(S).length})()")])
        b.ev("(function(){try{closeModal()}catch(e){}return 1})()"); time.sleep(.3)
        # two points: both rows, tapping the other one moves the point the same way Change does
        b.ev("(function(){S.cap={LBY:1};S.dep=depList50()[0];openArmy();return 1})()"); time.sleep(.9)
        btn = json.loads(b.ev(BTN) or 'null')
        b.ev("window._tt=[]")
        press(b, btn['x'], btn['y']); time.sleep(.8)
        p2 = json.loads(b.ev(PANEL) or '{}')
        other = [r for r in p2.get('rows', []) if r['c'] != b.ev("(function(){return S.dep})()")]
        total += 4
        ck(tag + ': two points: both points are listed', len(p2.get('rows', [])) >= 2, p2.get('rows'))
        ck(tag + ': two points: the current point is marked', p2.get('currentMarked') is True, p2.get('currentMarked'))
        ck(tag + ': two points: no reason line when there is a choice', p2.get('why') is False, p2.get('why'))
        if other:
            row = other[0]
            idx = [r['c'] for r in p2['rows']].index(row['c'])
            pos = b.ev("(function(){var m=document.querySelector('#f2 .dlg.mdl');var e=m.querySelectorAll('.deprow')[%d];var r=e.getBoundingClientRect();return JSON.stringify([Math.round(r.left+r.width/2),Math.round(r.top+r.height/2)])})()" % idx)
            pos = json.loads(pos)
            press(b, pos[0], pos[1]); time.sleep(.8)
            st = json.loads(b.ev("(function(){var d=document.querySelector('.dlg.armydlg');var bb=d?d.querySelector('.dep span b'):null;return JSON.stringify({dep:S.dep,bar:bb?bb.textContent:null,toasts:window._tt,open:!!document.querySelector('#f2 .dlg.mdl')})})()") or '{}')
            ck(tag + ': tapping a row sets the point the way Change does', st.get('dep') == row['c'] and (st.get('bar') or '').strip() == row['c'], [row['c'], st.get('dep'), st.get('bar')])
            ck(tag + ': the toast follows', any(('Troops now gather in ' + row['c']) == t for t in st.get('toasts', [])), st.get('toasts'))
            ck(tag + ': the panel closes on the choice', st.get('open') is False, st.get('open'))
        # Change itself still cycles the same list
        b.ev("(function(){try{closeModal()}catch(e){};S.cap={LBY:1};S.dep=depList50()[0];openArmy();return 1})()"); time.sleep(.9)
        before = b.ev("(function(){return S.dep})()")
        ch = b.ev("(function(){var d=document.querySelector('.dlg.armydlg');var b=d.querySelector('.dep .btn');var r=b.getBoundingClientRect();return JSON.stringify([Math.round(r.left+r.width/2),Math.round(r.top+r.height/2)])})()")
        ch = json.loads(ch); press(b, ch[0], ch[1]); time.sleep(.7)
        after = b.ev("(function(){return S.dep})()")
        ck(tag + ': Change still cycles the real list', after != before and after in (b.ev("(function(){return JSON.stringify(depList50())})()") or '[]'), [before, after])
    finally:
        b.close()

print('\ndep_chooser: %d checks, %d passed, %d failed' % (total, total - len(fails), len(fails)))
sys.exit(1 if fails else 0)
