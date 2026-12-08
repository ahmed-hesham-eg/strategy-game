# The cabinet takes ref27's grid.
#
# Measured on ref27 (1600x720, design = (x-52)/1.2094): panel 913 x 434, two columns of 426 with a 25
# gutter, card 122 tall (a 41 teal bar and an 81 illustration), row gap 14, portrait plate 74 across with
# a 62 portrait inside, and the panel scrolls. The card carries the office name, the illustration and the
# plate, nothing else. ref27 shows only empty seats, so the filled seat is our decision: the minister's own
# portrait in the same plate. Below 700 design px the old rendering is untouched - the frames are desktop only.
# Run: python3 tests/cabinet_grid.py [--game PATH]
import sys, os, time, json, argparse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B

ap = argparse.ArgumentParser()
ap.add_argument('--game', default=os.environ.get('GAME', os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'index.html')))
ap.add_argument('--shots', default='')
a = ap.parse_args()
GAME = os.path.abspath(a.game)
PORT = int(os.environ.get('PORT', '9443'))
BOOT = ("(function(){S.name='T';S.pick=false;beginGame('EGY');closeModal();var s=document.getElementById('start');if(s)s.style.display='none';"
        "try{P3.st().tut={i:0,done:1}}catch(e){}S.hoff=1;S.speed=0;S.day=150;document.body.classList.remove('mopen');return 1})()")
GEO = r"""
(function(){function R(x){if(!x)return null;var b=x.getBoundingClientRect();return [Math.round(b.left),Math.round(b.top),Math.round(b.width),Math.round(b.height)]}
var d=document.querySelector('.dlg.mdl');if(!d)return JSON.stringify({err:'no cabinet'});
var g=d.querySelector('.cabgrid'),cards=d.querySelectorAll('.cabcard'),sb=d.querySelector('.sbody');
var c0=cards[0],bar=c0?c0.querySelector('.cabbar'):null,pl=c0?c0.querySelector('.cabplate'):null,fa=c0?c0.querySelector('.cabface'):null;
var cs=g?getComputedStyle(g):null;
return JSON.stringify({cls:d.className,dlg:R(d),sb:R(sb),scroll:[sb.scrollHeight,sb.clientHeight],
 cols:cs?cs.gridTemplateColumns.split(' ').map(function(v){return parseFloat(v)}):null,gap:cs?cs.gap:null,
 n:cards.length,card:c0?R(c0):null,bar:bar?R(bar):null,barBg:bar?getComputedStyle(bar).backgroundImage:'',
 plate:pl?R(pl):null,face:fa?R(fa):null,cardText:c0?(c0.querySelector('.cabbar')||c0).textContent.trim():null,btns:c0?c0.querySelectorAll('.btn').length:null,
 faceSvg:fa?!!fa.querySelector('svg'):null,foot:!!d.querySelector('.sbody p.pt'),
 stat:R(document.querySelector('#stat')),top:R(document.querySelector('#top'))})})()
"""
DET = r"""
(function(){function R(x){if(!x)return null;var b=x.getBoundingClientRect();return [Math.round(b.left),Math.round(b.top),Math.round(b.width),Math.round(b.height)]}
var c=document.querySelector('.dlg.cabdlg .cabcard');if(!c)return JSON.stringify({err:'nocard'});
c.click();
var t=document.querySelector('.dlg.cabdlg .cabdet');
if(!t)return JSON.stringify({err:'nodetail'});
var o={box:R(t),text:t.textContent.replace(/\s+/g,' ').trim().slice(0,220),btns:t.querySelectorAll('.btn').length};
if(window.cabBack)window.cabBack();
o.gone=!document.querySelector('.dlg.cabdlg .cabdet');
return JSON.stringify(o)})()
"""
VAC = r"""
(function(){var g=g16();g.cab.fin.vac=1;openCabinet16();
var d=document.querySelector('.dlg.cabdlg');if(!d)return JSON.stringify({err:'nodlg'});
var card=d.querySelector('.cabcard[data-k="fin"]');
if(!card)return JSON.stringify({err:'nocard'});
var o={q:!!card.querySelector('.cabq'),name:card.querySelector('.cabbar').textContent.trim()};
card.click();
var t=d.querySelector('.cabdet');
o.detail=t?t.textContent.replace(/\s+/g,' ').trim().slice(0,140):'';
o.detailBtn=t?[].slice.call(t.querySelectorAll('.btn')).map(function(x){return x.textContent.trim()}).join('|'):'';
var g2=g16();g2.cab.fin.vac=0;
return JSON.stringify(o)})()
"""
fails = []
def ck(name, ok, got=''):
    print(('PASS ' if ok else 'FAIL ') + name + ('' if ok else '  got: ' + str(got)))
    if not ok: fails.append(name)
total = 0

for (W, H) in [(1280, 720), (1600, 720)]:
    b = B(W, H, 1)
    try:
        b.go('file://%s' % GAME, 8); time.sleep(1.4)
        b.ev(BOOT); time.sleep(0.8)
        before = json.loads(b.ev("(function(){function R(x){var b=x.getBoundingClientRect();return [Math.round(b.left),Math.round(b.top),Math.round(b.width),Math.round(b.height)]}return JSON.stringify([R(document.querySelector('#stat')),R(document.querySelector('#top'))])})()"))
        b.ev("(function(){openCabinet16();return 1})()"); time.sleep(0.9)
        d = json.loads(b.ev(GEO) or '{}')
        k = W / 1280.0                      # the app draws in a 1280 design space, scaled to the window
        for f in ('dlg', 'card', 'bar', 'plate', 'face'):
            if d.get(f): d[f] = [int(round(v / k)) for v in d[f]]
        tag = '%dx%d' % (W, H)
        if d.get('err'):
            ck(tag + ': the cabinet opens', False, d['err']); continue
        ck(tag + ': the panel is the frames 913 x 434', abs(d['dlg'][2] - 913) <= 3 and abs(d['dlg'][3] - 434) <= 3, d['dlg'])
        ck(tag + ': two 426 columns, 25 gutter, 14 row gap',
           len(d['cols']) == 2 and all(abs(v - 426) <= 2 for v in d['cols']) and d['gap'] == '14px 25px', [d['cols'], d['gap']])
        ck(tag + ': six office cards', d['n'] == 6, d['n'])
        ck(tag + ': the card is 426 x 122 with a 41 bar and an 81 illustration',
           abs(d['card'][2] - 426) <= 2 and abs(d['card'][3] - 122) <= 2 and abs(d['bar'][3] - 41) <= 2 and abs(d['face'][3] - 62) <= 2, [d['card'], d['bar'], d['face']])
        ck(tag + ': the bar is the frame teal', 'linear-gradient' in d['barBg'] and 'rgb(77, 143, 151)' in d['barBg'], d['barBg'][:60])
        ck(tag + ': the plate is 74 across and sits inside the card',
           abs(d['plate'][2] - 74) <= 2 and d['plate'][1] >= d['card'][1] and d['plate'][1] + d['plate'][3] <= d['card'][1] + d['card'][3], [d['plate'], d['card']])
        ck(tag + ': the card carries the office name and no figure or button',
           d['cardText'] in ('Defence', 'Finance', 'Foreign Affairs', 'Interior', 'Health', 'Education') and d['btns'] == 0, [d['cardText'], d['btns']])
        ck(tag + ': a filled seat draws the minister portrait', d['faceSvg'] is True, d['faceSvg'])
        ck(tag + ': the grid scrolls when the offices do not fit', d['scroll'][0] > d['scroll'][1], d['scroll'])
        ck(tag + ': the coup risk footnote is still there', d['foot'] is True, d['foot'])
        ck(tag + ': nothing outside the cabinet moved', [d['stat'], d['top']] == before, [before, [d['stat'], d['top']]])
        if a.shots:
            b.shot('cabinet_%dx%d' % (W, H))
        total += 11
    finally:
        b.close()

# the tap detail, and the empty seat, at 1280
b = B(1280, 720, 1)
try:
    b.go('file://%s' % GAME, 8); time.sleep(1.4)
    b.ev(BOOT); time.sleep(0.8)
    b.ev("(function(){openCabinet16();return 1})()"); time.sleep(0.9)
    r = json.loads(b.ev(DET) or '{}')
    ck('a tapped card opens the detail with skill, loyalty and Replace',
       not r.get('err') and 'Skill' in r.get('text', '') and 'Loyalty' in r.get('text', '') and 'Replace' in r.get('text', ''), r)
    ck('the back control returns to the grid', r.get('gone') is True, r.get('gone'))
    v = json.loads(b.ev(VAC) or '{}')
    ck('an empty seat draws the question mark and keeps its name', v.get('q') is True and v.get('name') == 'Finance', [v.get('q'), v.get('name')])
    ck('the empty seat offers Appoint', 'Vacant' in v.get('detail', '') and 'Appoint' in v.get('detailBtn', ''), [v.get('detail', '')[:60], v.get('detailBtn')])
    total += 4
finally:
    b.close()

# the phone keeps the rows it has today
b = B(390, 844, 1)
try:
    b.go('file://%s' % GAME, 8); time.sleep(1.4)
    b.ev(BOOT); time.sleep(0.8)
    b.ev("(function(){openCabinet16();return 1})()"); time.sleep(0.9)
    p = json.loads(b.ev(GEO) or '{}')
    ck('390x844: the cabinet is the old rows, not the grid', p.get('n') == 0 and p.get('cls') == 'dlg mdl', [p.get('n'), p.get('cls')])
    rows = b.ev("document.querySelectorAll('.dlg.mdl .rfl').length")
    ck('390x844: all six rows are there', rows == 6, rows)
    ck('390x844: the dialog is the phone box it always was, 247 x 640 at y 30',
       p.get('dlg') == [72, 30, 247, 640], p.get('dlg'))
    total += 3
finally:
    b.close()

print('\ncabinet_grid: %d checks, %d passed, %d failed' % (total, total - len(fails), len(fails)))
sys.exit(1 if fails else 0)
