# The Laws tab takes ref29's two-column card grid.
#
# Measured on ref29 (1600x720, design = (x-52)/1.2094): the same 913 x 434 panel the cabinet sits in, two 416
# columns with a 32 gutter, cards 116 tall with a 24 row gap, three rows visible and the panel scrolling. A card
# carries a framed icon and the law's effect lines, green for a gain and red for a cost, and nothing else: the
# frame's cards carry no name, no cost and no state. Ours are seven laws, so four rows and a scroll, with the
# name, the level and the rest of the effects behind a tap. Below 700 design px the old list is untouched.
# Run: python3 tests/law_grid.py [--game PATH]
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
GEO = r"""
(function(){function R(e){if(!e)return null;var r=e.getBoundingClientRect();return [Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height)]}
var d=document.querySelector('#f2 .dlg');if(!d)return JSON.stringify({err:'nodlg'});
var g=d.querySelector('.lawgrid'),cs=g?getComputedStyle(g):null,cards=d.querySelectorAll('.lawcard'),sb=d.querySelector('.sbody'),c0=cards[0];
var names=Array.prototype.map.call(cards,function(c){return c.getAttribute('data-k')});
return JSON.stringify({cls:d.className,dlg:R(d),cols:cs?cs.gridTemplateColumns.split(' ').map(parseFloat):null,gap:cs?cs.gap:null,
 n:cards.length,card:c0?R(c0):null,ic:c0?R(c0.querySelector('.lawic')):null,
 lines:c0?c0.querySelectorAll('.lawtxt>div').length:null,txt:c0?c0.textContent.trim():null,names:names,
 lock:d.querySelectorAll('.lawcard.lock').length,
 lockOp:(function(){var l=d.querySelector('.lawcard.lock');return l?+getComputedStyle(l).opacity:null})(),
 btns:c0?c0.querySelectorAll('.btn').length:null,scroll:sb?[sb.scrollHeight,sb.clientHeight]:null,
 foot:!!d.querySelector('.sbody p.pt'),stat:R(document.querySelector('#stat')),top:R(document.querySelector('#top'))})})()
"""
DET = r"""
(function(){var d=document.querySelector('#f2 .dlg'),c=d.querySelector('.lawcard');if(!c)return JSON.stringify({err:'nocard'});
c.click();var t=d.querySelector('.lawdet');if(!t)return JSON.stringify({err:'nodet'});
var o={text:t.textContent.replace(/\s+/g,' ').trim(),rows:t.querySelectorAll('.lrow').length,
 btn:[].slice.call(t.querySelectorAll('.btn')).map(function(b){return b.textContent.trim()}).join('|')};
lawBack();o.gone=!d.querySelector('.lawdet');return JSON.stringify(o)})()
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
        before = b.ev("(function(){function R(e){var r=e.getBoundingClientRect();return [Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height)]}return JSON.stringify([R(document.querySelector('#stat')),R(document.querySelector('#top'))])})()")
        b.ev("(function(){openCabinet16();tab16(2);return 1})()"); time.sleep(0.9)
        d = json.loads(b.ev(GEO) or '{}')
        tag = '%dx%d' % (W, H)
        if d.get('err'):
            ck(tag + ': the Laws tab opens', False, d['err']); continue
        for f in ('dlg', 'card', 'ic'):
            if d.get(f): d[f] = [int(round(v / k)) for v in d[f]]
        ck(tag + ': the panel is the frames 913 x 434', abs(d['dlg'][2] - 913) <= 3 and abs(d['dlg'][3] - 434) <= 3, d['dlg'])
        ck(tag + ': two 416 columns, 32 gutter, 24 row gap',
           len(d['cols']) == 2 and all(abs(v - 416) <= 2 for v in d['cols']) and d['gap'] == '24px 32px', [d['cols'], d['gap']])
        ck(tag + ': seven laws, four rows of two', d['n'] == 7 and d['names'] == ['consc', 'subs', 'priv', 'immi', 'heal', 'educ', 'secu'], d['names'])
        ck(tag + ': the card is 416 x 116 with a 72 icon',
           abs(d['card'][2] - 416) <= 2 and abs(d['card'][3] - 116) <= 2 and abs(d['ic'][2] - 72) <= 2, [d['card'], d['ic']])
        ck(tag + ': the face carries two effect lines and no name or button',
           d['lines'] == 2 and d['txt'] == '+12 military-5 workers' and d['btns'] == 0, [d['lines'], d['txt'], d['btns']])
        ck(tag + ': a locked law is dimmed rather than badged', d['lock'] == 6 and 0.4 <= (d['lockOp'] or 0) <= 0.7, [d['lock'], d['lockOp']])
        ck(tag + ': the grid scrolls and keeps the level note', d['scroll'][0] > d['scroll'][1] and d['foot'] is True, [d['scroll'], d['foot']])
        ck(tag + ': nothing outside the cabinet moved', json.loads(before) == [d['stat'], d['top']], [before, [d['stat'], d['top']]])
        if a.shots: b.shot('law_grid_%dx%d' % (W, H))
        r = json.loads(b.ev(DET) or '{}')
        ck(tag + ': a tapped card carries the name, the level and the full effects',
           not r.get('err') and 'Conscription' in r.get('text', '') and 'Requires leader level 1' in r.get('text', '')
           and r.get('rows') == 7 and 'Pass' in r.get('btn', ''), [r.get('text', '')[:80], r.get('rows'), r.get('btn')])
        ck(tag + ': Back returns to the grid', r.get('gone') is True, r.get('gone'))
        total += 9
    finally:
        b.close()
b = B(390, 844, 1)
try:
    b.go('file://%s' % GAME, 8); time.sleep(1.4)
    b.ev(BOOT); time.sleep(0.8)
    b.ev("(function(){openCabinet16();tab16(2);return 1})()"); time.sleep(0.9)
    p = json.loads(b.ev(GEO) or '{}')
    ck('390x844: the Laws tab is the old list, not the grid', p.get('n') == 0 and p.get('cls') == 'dlg mdl', [p.get('n'), p.get('cls')])
    ck('390x844: all seven rows are there', b.ev("document.querySelectorAll('#f2 .rfl').length") == 7, 'rows')
    ck('390x844: the dialog is the box it has always been, 247 x 531 at y 30', p.get('dlg') == [72, 30, 247, 531], p.get('dlg'))
    total += 3
finally:
    b.close()
print('\nlaw_grid: %d checks, %d passed, %d failed' % (total, total - len(fails), len(fails)))
sys.exit(1 if fails else 0)
