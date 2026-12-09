#!/usr/bin/env python3
"""Gate: the four tax rows on the Budget tab always add up to the printed "Tax collected per day".

It reads what the player reads - #ti12_<key>, the coin figure printed on each tax row - not the hidden preview span
#tp12_ that the old fix corrected on its own. Before pkl139 each row was rounded independently, so Yemen printed
27 + 27 + 42 + 11 = 107 under a total of +106 (SAU, KHM and IRN summed exactly on the same build, which is the
signature of fractional shares rounding up one at a time). The four figures are now apportioned to the printed
total by largest remainder.

The total itself must not move: every state also asserts the printed total against the engine's own figure, because
the net line and the HUD are derived from it. Twelve-plus countries with different tax mixes are covered, each in
three states (the country's own mix, approval above 70 for the 1.05 factor, and a mix of its own - four rates
derived from its index, so no two countries share a tax mix), plus one slider drag per country so the repaint path
is gated too.

Run: python3 tests/tax_lines_sum.py [--game PATH]
"""
import sys, os, time, json, argparse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B

ap = argparse.ArgumentParser()
ap.add_argument('--game', default=os.environ.get('GAME', os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'index.html')))
a = ap.parse_args()
GAME = os.path.abspath(a.game)

ISOS = ['YEM', 'SAU', 'KHM', 'IRN', 'EGY', 'USA', 'RUS', 'BRA', 'IND', 'NGA', 'DEU', 'JPN', 'MEX', 'VNM']

BOOT = ("(function(){window.__e=[];window.addEventListener('error',function(e){window.__e.push(String(e.message))});"
        "S.name='T';S.pick=false;beginGame('%s');closeModal();var s=document.getElementById('start');if(s)s.style.display='none';"
        "var m=document.getElementById('menu60');if(m)m.style.display='none';try{P3.st().tut={i:0,done:1}}catch(e){}"
        "S.hoff=1;S.speed=0;S.day=150;document.body.classList.remove('mopen');return MY})()")

OPEN = "(function(){closeModal();openNation('bud');return 1})()"

ZERO = "(function(){S.taxes=0;openNation('bud');return 1})()"

SET = {
    'own':      "(function(){return 1})()",
    'high-appr':"(function(){S.appr=80;return 1})()",
    'mixed':    "(function(){S.appr=64;setTax12('vat',%d);setTax12('corp',%d);setTax12('inc',%d);setTax12('cus',%d);return 1})()",
}

READ = r"""(function(){
 function num(s){s=String(s).replace(/[^0-9-]/g,'');return s===''?null:parseInt(s,10)}
 var rows=[].slice.call(document.querySelectorAll('.sbody .row')),tot=null;
 rows.forEach(function(r){var l=r.firstChild&&r.firstChild.textContent||'';
  if(/^Tax collected per day/.test(l)){var v=r.querySelector('.rv');if(v)tot=num(v.textContent)}});
 var vis=TAXES10.map(function(x){var e=document.getElementById('ti12_'+x.k);return e?num(e.textContent):null});
 var hid=TAXES10.map(function(x){var e=document.getElementById('tp12_'+x.k);var b=e?e.querySelectorAll('b'):[];return b[1]?num(b[1].textContent):null});
 return JSON.stringify({iso:MY,tot:tot,vis:vis,hid:hid,eng:Math.round(S.taxes*(S.taxr||20)/20*(S.appr>70?1.05:1)),
  raw:TAXES10.map(function(x){return Math.round(S.taxes*(S.appr>70?1.05:1)*x.w*sync12()[x.k]/20)}),
  taxes:S.taxes,taxr:S.taxr,appr:S.appr,rates:sync12(),err:window.__e||[]})})()"""

DRAG = r"""(function(){var el=document.getElementById('ts12_vat');if(!el)return '{}';
 el.value='31';el.dispatchEvent(new Event('input',{bubbles:true}));
 function num(s){s=String(s).replace(/[^0-9-]/g,'');return s===''?null:parseInt(s,10)}
 var rows=[].slice.call(document.querySelectorAll('.sbody .row')),tot=null;
 rows.forEach(function(r){var l=r.firstChild&&r.firstChild.textContent||'';
  if(/^Tax collected per day/.test(l)){var v=r.querySelector('.rv');if(v)tot=num(v.textContent)}});
 var vis=TAXES10.map(function(x){var e=document.getElementById('ti12_'+x.k);return e?num(e.textContent):null});
 return JSON.stringify({tot:tot,vis:vis,eng:Math.round(S.taxes*(S.taxr||20)/20*(S.appr>70?1.05:1)),vat:sync12().vat})})()"""

fails = []
CNT = [0]
def ck(name, ok, got=''):
    CNT[0] += 1
    if not ok:
        fails.append(name)
        print('FAIL ' + name + '  got: ' + str(got))

b = B(1280, 720, 1)
try:
    b.go('file://%s' % GAME, 8)
    time.sleep(1.2)
    for iso in ISOS:
        got = b.ev(BOOT % iso)
        time.sleep(0.8)
        ck(iso + ': the game starts as that country', got == iso, got)
        b.ev(OPEN); time.sleep(0.6)
        for state in ('own', 'high-appr', 'mixed'):
            i = ISOS.index(iso)
            js = SET[state] % (8 + (i * 7) % 37, 8 + (i * 11 + 5) % 37, 8 + (i * 13 + 9) % 37, 8 + (i * 17 + 3) % 37) if state == 'mixed' else SET[state]
            b.ev(js); time.sleep(0.2)
            b.ev(OPEN); time.sleep(0.45)
            d = json.loads(b.ev(READ) or '{}')
            tag = '%s/%s' % (iso, state)
            vis, hid, tot = d.get('vis'), d.get('hid'), d.get('tot')
            ck(tag + ': the four rows print a figure', bool(vis) and all(v is not None for v in vis), d)
            ck(tag + ': the four printed rows add up to the printed total',
               vis is not None and tot is not None and sum(v for v in vis if v is not None) == tot,
               '%s vs total %s (rates %s, taxes %s, appr %s)' % (vis, tot, d.get('rates'), d.get('taxes'), d.get('appr')))
            ck(tag + ': no printed tax share is negative', vis is not None and all(v >= 0 for v in vis if v is not None), vis)
            if iso == 'YEM' and state == 'own':
                yemen = {'before': d.get('raw'), 'total': tot, 'after': vis}
            ck(tag + ': the printed total is still the engine figure', tot == d.get('eng'),
               '%s vs %s' % (tot, d.get('eng')))
            ck(tag + ': the row figures and the hidden preview agree', vis == hid, '%s vs %s' % (vis, hid))
            ck(tag + ': no console errors', not d.get('err'), d.get('err'))
        b.ev(ZERO); time.sleep(0.3)
        d = json.loads(b.ev(READ) or '{}')
        ck(iso + '/zero income: total remains zero', d.get('tot') == 0 and d.get('eng') == 0, d)
        ck(iso + '/zero income: four shares are zero and non-negative', d.get('vis') == [0, 0, 0, 0] and d.get('hid') == [0, 0, 0, 0], d)
        d = json.loads(b.ev(DRAG) or '{}')
        time.sleep(0.3)
        ck(iso + '/drag: the rows still add up to the total after the bar moves a rate',
           d.get('vis') and d.get('tot') is not None and sum(v for v in d['vis'] if v is not None) == d.get('tot')
           and d.get('tot') == d.get('eng'), d)
finally:
    b.close()

if 'yemen' in globals():
    print('Yemen printed tax lines: before=%s total=%s after=%s' % (yemen['before'], yemen['total'], yemen['after']))
print('Country spread: %d countries' % len(ISOS))
print('\ntax_lines_sum: %d checks, %d passed, %d failed' % (CNT[0], CNT[0] - len(fails), len(fails)))
sys.exit(1 if fails else 0)
