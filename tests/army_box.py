# The Army window has to stay inside the window at every viewport, and the roster has to stay the size it is.
#
# What was wrong: the box is a flex item of .ov, so its automatic minimum size (min-height:auto) beat height and
# max-height, and the cap itself was written in vh - but above 1281px wide the app draws a 1280px layout scaled by
# innerWidth/1280 (look1.css), so 100vh inside that root is taller than the window. Measured on fddc9cc:
#   800x720    y=47   h=664  fits
#   1280x720   y=35   h=664  fits
#   1500x812   y=-32  h=886  top 32px above the window
#   1600x720   y=-50  h=830  top 50px above the window
#   1920x993   y=-200 h=1406 three (i) buttons at y=-62, title and first row unreachable
#
# pk-armyfan removed the Army title bar (the frame has none), so the fixed top the roster scrolls under is
# the .sbody's own edge rather than the .bn header; everything else is unchanged.
# What this gate holds: the box is inside the window at every viewport, it stays within its own cap, the fixed top
# does not move while the roster scrolls, all nine (i) buttons can be reached, and the cards are not squeezed into
# overlapping rows.
# Run: python3 tests/army_box.py [--game PATH]
import sys, os, time, json, argparse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B, playable

ap = argparse.ArgumentParser()
ap.add_argument('--game', default=os.environ.get('GAME', os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'index.html')))
ap.add_argument('--shots', default='')
a = ap.parse_args()
GAME = os.path.abspath(a.game)
PORT = int(os.environ.get('PORT', '9431'))

BOOT = ("(function(){S.name='T';S.pick=false;beginGame('EGY');closeModal();var s=document.getElementById('start');if(s)s.style.display='none';"
        "var m=document.getElementById('menu60');if(m)m.style.display='none';try{P3.st().tut={i:0,done:1}}catch(e){}S.hoff=1;S.speed=0;S.day=150;"
        "document.body.classList.remove('mopen');return 1})()")

MEASURE = r"""
(function(){var d=document.querySelector('.dlg.armydlg');if(!d)return JSON.stringify({err:'no army dialog'});
 var r=d.getBoundingClientRect(),cs=getComputedStyle(d),sb=d.querySelector('.sbody'),bn=d.querySelector('.sbody');
 var cards=[].slice.call(d.querySelectorAll('.ucard')),tips=[].slice.call(d.querySelectorAll('.tip'));
 var bn0=bn.getBoundingClientRect().top,bnMoved=0;
 var seen={};function mark(){tips.forEach(function(e,i){var t=e.getBoundingClientRect();
   if(t.height>0&&t.top>=r.top-1&&t.bottom<=r.bottom+1&&t.top>=0&&t.bottom<=innerHeight)seen[i]=1})}
 mark();
 if(sb.scrollHeight>sb.clientHeight+1){for(var k=1;k<=10;k++){sb.scrollTop=Math.round((sb.scrollHeight-sb.clientHeight)*k/10);mark();
   if(Math.abs(bn.getBoundingClientRect().top-bn0)>1)bnMoved++}sb.scrollTop=0}
 var rows=getComputedStyle(d.querySelector('.sbody>.ugrid')).gridTemplateRows.split(' ').map(function(v){return parseFloat(v)});
 var cols=getComputedStyle(d.querySelector('.sbody>.ugrid')).gridTemplateColumns.split(' ').length;
 var overlap=0;for(var i=3;i<cards.length;i++){var p=cards[i-3].getBoundingClientRect(),c=cards[i].getBoundingClientRect();
   if(c.top<p.bottom-1)overlap++}
 var cardH=cards.length?cards[0].getBoundingClientRect().height:0;
 var sc=Math.max(1,innerWidth/1280);
 return JSON.stringify({w:innerWidth,h:innerHeight,sc:sc,box:[r.left,r.top,r.width,r.height],bottom:r.bottom,
  maxH:parseFloat(cs.maxHeight)||0,bnTop:bn0,bnMoved:bnMoved,tips:tips.length,reachable:Object.keys(seen).length,
  cols:cols,cards:cards.length,cardH:cardH,row0:rows[0]||0,overlap:overlap,scrollable:sb.scrollHeight>sb.clientHeight+1})})()
"""

fails = []
def ck(name, ok, got=''):
    print(('PASS ' if ok else 'FAIL ') + name + ('' if ok else '  got: ' + str(got)))
    if not ok: fails.append(name)

# 844x390 is the short landscape phone. It is here because the sheet's height floor (340) used to sit outside the
# clamp: with the overlay at 289 and 277 available, the floor won and the box hung 25.5px past both edges.
VIEWS = [(390, 844), (844, 390), (800, 720), (1280, 720), (1500, 812), (1600, 720), (1920, 993)]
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

for (W, H) in VIEWS:
    b = B(W, H, 1)
    try:
        b.go('file://%s' % GAME, 8); time.sleep(1.2)
        b.ev(BOOT); time.sleep(1.0)
        b.ev("(function(){openArmy();return 1})()"); time.sleep(1.0)
        d = json.loads(b.ev(MEASURE) or '{}')
        tag = '%dx%d' % (W, H)
        if d.get('err'):
            ck(tag + ': the army window opens', False, d['err']); b.close(); continue
        if a.shots:
            b.shot('army_%dx%d' % (W, H))
        ck(tag + ': the box is inside the window', d['box'][1] >= -0.5 and d['bottom'] <= H + 1 and d['box'][0] >= -0.5 and d['box'][0] + d['box'][2] <= W + 1,
           [round(v) for v in d['box']] + [round(d['bottom']), H])
        ck(tag + ': the box stays within its own cap', d['box'][3] <= d['maxH'] * d['sc'] + 1, [round(d['box'][3]), round(d['maxH'] * d['sc'])])
        ck(tag + ': the header does not move while the roster scrolls', d['bnMoved'] == 0, d['bnMoved'])
        ck(tag + ': all %d (i) buttons can be reached' % d['tips'], d['reachable'] == d['tips'] and d['tips'] == 9, [d['reachable'], d['tips']])
        ck(tag + ': the cards are not squeezed into overlapping rows', d['overlap'] == 0 and d['cardH'] >= 120, [d['overlap'], round(d['cardH']), round(d['row0'])])
        if d['w'] < 480: ck(tag + ': two columns at phone width', d['cols'] == 2, d['cols'])
        total += 5 + (1 if d['w'] < 480 else 0)   # the phone line is conditional; count it or the summary undercounts
    finally:
        b.close()

print('\narmy_box: %d checks, %d passed, %d failed' % (total, total - len(fails), len(fails)))
sys.exit(1 if fails else 0)
