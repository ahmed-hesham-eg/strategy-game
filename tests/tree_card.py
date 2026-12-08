# The research tree's cards take the frames' width.
#
# ref06, ref10 and ref17 all show the same tree at 1280x576, measured by border runs with design = (x-41)/0.968:
# five columns, cards 204-211 design wide with a 33-35 design gap on a 248 pitch, five rows at a 100 pitch, and
# the dashed connector running through the gap. Ours were 230 wide with a 12 gap on a 242 pitch, so the cards
# nearly touched. Only the width and the gap change here: the height, the row pitch, the 25-card shape and the
# day ladder are deliberately untouched. Below 700px the phone keeps the card it has.
# Run: python3 tests/tree_card.py [--game PATH]
import sys, os, time, json, argparse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ap = argparse.ArgumentParser()
ap.add_argument('--game', default=os.environ.get('GAME', os.path.join(HERE, 'index.html')))
ap.add_argument('--shots', default='')
a = ap.parse_args()
GAME = os.path.abspath(a.game)
BOOT = ("(function(){S.name='T';S.pick=false;beginGame('EGY');closeModal();var s=document.getElementById('start');if(s)s.style.display='none';"
        "try{P3.st().tut={i:0,done:1}}catch(e){}S.hoff=1;S.speed=0;S.day=150;document.body.classList.remove('mopen');return 1})()")
OPEN = "(function(){openResearch();openBranch('eco');return 1})()"
GEO = r"""
(function(){function R(e){if(!e)return null;var r=e.getBoundingClientRect();return [Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height)]}
var cols=document.querySelectorAll('.bcol'),ns=document.querySelectorAll('.bnode'),bc=document.querySelector('.bcols'),bt=document.querySelector('.btree');
if(!ns.length)return JSON.stringify({err:'notree'});
var n0=ns[0],c0=cols[0],c1=cols[1];
return JSON.stringify({cols:cols.length,nodes:ns.length,node:R(n0),col0:R(c0),col1:R(c1),gap:getComputedStyle(bc).gap,
 row2:R(ns[1]),after:getComputedStyle(n0,'::after').width,btree:R(bt),scroll:[bt.scrollHeight,bt.clientHeight],
 hud:[R(document.querySelector('#bl')),R(document.querySelector('#br')),R(document.querySelector('#top'))]})})()
"""
fails = []
def ck(name, ok, got=''):
    print(('PASS ' if ok else 'FAIL ') + name + ('' if ok else '  got: ' + str(got)))
    if not ok: fails.append(name)
total = 0
for (W, H) in [(1280, 720), (1600, 720)]:
    k = W / 1280.0
    b = B(W, H, 1)
    try:
        b.go('file://%s' % GAME, 8); time.sleep(1.4)
        b.ev(BOOT); time.sleep(0.8)
        hud_before = json.loads(b.ev("(function(){function R(e){var r=e.getBoundingClientRect();return [Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height)]}return JSON.stringify([R(document.querySelector('#bl')),R(document.querySelector('#br')),R(document.querySelector('#top'))])})()"))
        b.ev(OPEN); time.sleep(1.2)
        d = json.loads(b.ev(GEO) or '{}')
        tag = '%dx%d' % (W, H)
        if d.get('err'):
            ck(tag + ': the tree opens', False, d['err']); continue
        for f in ('node', 'col0', 'col1', 'row2'):
            d[f] = [int(round(v / k)) for v in d[f]]
        ck(tag + ': five columns and twenty-five cards', d['cols'] == 5 and d['nodes'] == 25, [d['cols'], d['nodes']])
        ck(tag + ': the card is 211 wide', abs(d['node'][2] - 211) <= 2, d['node'])
        ck(tag + ': the gap is 36 and the pitch 246-248', d['gap'] == '36px' and 245 <= d['col1'][0] - d['col0'][0] <= 249, [d['gap'], d['col1'][0] - d['col0'][0]])
        ck(tag + ': the card height is the 75 it already had', abs(d['node'][3] - 75) <= 2, d['node'][3])
        ck(tag + ': the row pitch is the 87 it already had', 85 <= d['row2'][1] - d['node'][1] <= 89, d['row2'][1] - d['node'][1])
        ck(tag + ': the connector spans the new gap', d['after'] == '34px', d['after'])
        ck(tag + ': the tree is still the full-bleed panel it was',
           d['btree'][0] <= 30 and d['btree'][1] <= 65 and d['btree'][2] >= W - 60 and d['btree'][3] >= H - 90, d['btree'])
        ck(tag + ': nothing outside the tree moved', hud_before == d['hud'], [hud_before, d['hud']])
        if a.shots: b.shot('tree_card_%dx%d' % (W, H))
        total += 8
    finally:
        b.close()
b = B(390, 844, 1)
try:
    b.go('file://%s' % GAME, 8); time.sleep(1.4)
    b.ev(BOOT); time.sleep(0.8)
    b.ev(OPEN); time.sleep(1.2)
    p = json.loads(b.ev(GEO) or '{}')
    ck('390x844: the card is the 140 it has now', p.get('node') and p['node'][2] == 140, p.get('node'))
    ck('390x844: the gap is the 12 it has now', p.get('gap') == '12px', p.get('gap'))
    ck('390x844: five columns and twenty-five cards, as before', p.get('cols') == 5 and p.get('nodes') == 25, [p.get('cols'), p.get('nodes')])
    ck('390x844: the chrome is the shipped chrome', p.get('hud') == [[6, 733, 130, 105], [276, 779, 103, 59], [0, 0, 390, 60]], p.get('hud'))
    total += 4
finally:
    b.close()
print('\ntree_card: %d checks, %d passed, %d failed' % (total, total - len(fails), len(fails)))
sys.exit(1 if fails else 0)
