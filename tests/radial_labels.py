# The unit-card radial in the Army room has three icon buttons: Info, Train and Close. All three worked, none of
# them said what it did - three unlabeled 42px glyphs a player has to guess at. Each now carries a title and an
# aria-label that matches its action, with role=button so the label is exposed. The icons are unchanged.
# Run: python3 tests/radial_labels.py [--game PATH]
import sys, os, time, json, argparse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B, playable

ap = argparse.ArgumentParser()
ap.add_argument('--game', default=os.environ.get('GAME', os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'index.html')))
a = ap.parse_args()
GAME = os.path.abspath(a.game)

BOOT = ("(function(){S.name='T';S.pick=false;beginGame('EGY');closeModal();var s=document.getElementById('start');if(s)s.style.display='none';"
        "var m=document.getElementById('menu60');if(m)m.style.display='none';try{P3.st().tut={i:0,done:1}}catch(e){}S.hoff=1;S.speed=0;S.day=150;"
        "document.body.classList.remove('mopen');return 1})()")

CARDS = r"""(function(){var d=document.querySelector('.armydlg');if(!d)return '[]';
 return JSON.stringify([].slice.call(d.querySelectorAll('.ucard')).map(function(e){var r=e.getBoundingClientRect();
  var m=/radial4\('(\w+)'/.exec(e.getAttribute('onclick')||'');
  return {id:m?m[1]:'?',x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2)}}))})()"""

RAD = r"""(function(){var d=document.getElementById('rad4');if(!d)return '{}';
 var bs=[].slice.call(d.querySelectorAll('.rb')).map(function(e){var r=e.getBoundingClientRect();
  return {title:e.getAttribute('title'),aria:e.getAttribute('aria-label'),role:e.getAttribute('role'),
          oc:(e.getAttribute('onclick')||'').slice(0,80),w:Math.round(r.width),h:Math.round(r.height),
          inwin:r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight}});
 return JSON.stringify({n:bs.length,bs:bs})})()"""

PRESS_RB = r"""(function(){var d=document.getElementById('rad4');if(!d)return 'norad';var e=d.querySelectorAll('.rb')[%d];if(!e)return 'nobtn';
 var r=e.getBoundingClientRect();return JSON.stringify([Math.round(r.left+r.width/2),Math.round(r.top+r.height/2)])})()"""

def press(b, x, y):
    b.cmd('Input.dispatchMouseEvent', type='mouseMoved', x=x, y=y, button='none')
    b.cmd('Input.dispatchMouseEvent', type='mousePressed', x=x, y=y, button='left', clickCount=1)
    b.cmd('Input.dispatchMouseEvent', type='mouseReleased', x=x, y=y, button='left', clickCount=1)

fails = []
def ck(name, ok, got=''):
    print(('PASS ' if ok else 'FAIL ') + name + ('' if ok else '  got: ' + str(got)))
    if not ok: fails.append(name)

WANT = ['Info', 'Train', 'Close']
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
        b.ev("(function(){openArmy();return 1})()"); time.sleep(1.0)
        cards = json.loads(b.ev(CARDS) or '[]')
        tag = '%dx%d' % (W, H)
        ck(tag + ': the army room lists nine unit cards', len(cards) == 9, len(cards)); total += 1
        for c in cards:
            b.ev("(function(){var d=document.getElementById('rad4');if(d)d.remove();try{closeModal()}catch(e){};if(!document.querySelector('.armydlg'))openArmy();return 1})()")
            time.sleep(.35)
            press(b, c['x'], c['y']); time.sleep(.5)
            rad = json.loads(b.ev(RAD) or '{}')
            uid = c['id']
            ck('%s %s: the card opens a three-button radial' % (tag, uid), rad.get('n') == 3, rad.get('n')); total += 1
            bs = rad.get('bs') or []
            ck('%s %s: every button has a title' % (tag, uid), len(bs) == 3 and all((x['title'] or '').strip() for x in bs), [x['title'] for x in bs]); total += 1
            ck('%s %s: every button has a matching aria-label' % (tag, uid), len(bs) == 3 and all((x['aria'] or '').strip() == (x['title'] or '').strip() for x in bs), [(x['title'], x['aria']) for x in bs]); total += 1
            ck('%s %s: the labels are Info, Train, Close in that order' % (tag, uid), [x['title'] for x in bs] == WANT, [x['title'] for x in bs]); total += 1
            ck('%s %s: the buttons stay 42px icons inside the window' % (tag, uid), len(bs) == 3 and all(x['inwin'] and 34 <= x['w'] <= 52 and 34 <= x['h'] <= 52 for x in bs), [[x['w'], x['h'], x['inwin']] for x in bs]); total += 1
        # the three actions still fire from the labelled buttons
        b.ev("(function(){var d=document.getElementById('rad4');if(d)d.remove();try{closeModal()}catch(e){};if(!document.querySelector('.armydlg'))openArmy();return 1})()"); time.sleep(.4)
        press(b, cards[0]['x'], cards[0]['y']); time.sleep(.5)
        p = json.loads(b.ev(PRESS_RB % 0) or 'null')
        press(b, p[0], p[1]); time.sleep(.8)
        txt = b.ev("(function(){var m=document.querySelectorAll('.dlg,.mdl');var l=m.length?m[m.length-1]:null;return l?((l.innerText||'').replace(/\\s+/g,' ').slice(0,80)):'NONE'})()")
        ck(tag + ': Info opens the unit panel', 'Power' in (txt or ''), txt); total += 1
        b.ev("(function(){var d=document.getElementById('rad4');if(d)d.remove();try{closeModal()}catch(e){};if(!document.querySelector('.armydlg'))openArmy();return 1})()"); time.sleep(.4)
        press(b, cards[0]['x'], cards[0]['y']); time.sleep(.5)
        p = json.loads(b.ev(PRESS_RB % 1) or 'null')
        press(b, p[0], p[1]); time.sleep(.8)
        st = json.loads(b.ev("(function(){return JSON.stringify({tu:(typeof TU!=='undefined'&&TU)?TU.id:null,rad:!!document.getElementById('rad4')})})()") or '{}')
        ck(tag + ': Train opens that unit\'s training dialog', st.get('tu') == cards[0]['id'] and not st.get('rad'), st); total += 1
        b.ev("(function(){var d=document.getElementById('rad4');if(d)d.remove();try{closeModal()}catch(e){};if(!document.querySelector('.armydlg'))openArmy();return 1})()"); time.sleep(.4)
        press(b, cards[0]['x'], cards[0]['y']); time.sleep(.5)
        p = json.loads(b.ev(PRESS_RB % 2) or 'null')
        press(b, p[0], p[1]); time.sleep(.5)
        ck(tag + ': Close dismisses the radial', b.ev("(function(){return !document.getElementById('rad4')})()") is True, 'rad4 still there'); total += 1
    finally:
        b.close()

print('\nradial_labels: %d checks, %d passed, %d failed' % (total, total - len(fails), len(fails)))
sys.exit(1 if fails else 0)
