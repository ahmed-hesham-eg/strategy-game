#!/usr/bin/env python3
"""day_delta_gate.py - the net the panels show is the number the tick applies (DECISIONS 307).

The defect it holds shut: the tick adds perDay().coins and then a set of modifiers the panels never listed -
the national-character bonus, the national-character skim, the finance minister, the free-trade and flat-tax
laws, sea tolls - so the Budget could read +49 a day while the treasury actually moved +50.9. A hidden
modifier is the same kind of defect as the old balancing row: the player reads one number and the game does
another.

Countries are picked for the paths they exercise: DZA is Industrial (bonus), CHE is Scientific (skim),
NOR is Diplomatic (neither), EGY owns the Suez Canal (sea tolls). Twelve days each, ticking the real
economy one day at a time.

Checks:
  A  every day: the treasury's actual change equals the displayed net within one display step
  B  the Budget column's rows sum to its own net row
  C  a modifier row appears whenever that modifier is non-zero, and never when it is zero
  D  the money card and the coin-counter popover show the same net as the Budget
  E  with every modifier forced on at once (finance minister, both laws, a sea toll), each row is named,
     the column still sums to the net, and the next three days still move the treasury by the shown net
  F  every surface that states a net income per day - the Budget row, the money card, the tax-slider note and
     the coin chip - shows the same number, and the money card's visible rows sum to its own net. This is the
     class fix for DECISIONS 309: no display string computes a money figure, they all read the ledger.

Usage: python3 tests/day_delta_gate.py [--root DIR] [--w 1280 --h 720] [--out FILE] [--countries DZA,CHE,NOR,EGY]
"""
import sys, os, time, json, functools, http.server, threading, argparse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B
HERE = os.path.dirname(os.path.abspath(__file__))
ap = argparse.ArgumentParser()
ap.add_argument('--root', default=os.path.dirname(HERE))
ap.add_argument('--port', type=int, default=9691)
ap.add_argument('--w', type=int, default=1280)
ap.add_argument('--h', type=int, default=720)
ap.add_argument('--days', type=int, default=12)
ap.add_argument('--countries', default='DZA,CHE,NOR,EGY,KEN,BFA')
ap.add_argument('--out', default='')
a = ap.parse_args()

BOOT = r"""(function(){var e=[].slice.call(document.querySelectorAll('div')).filter(function(x){return x.children.length===0&&(x.textContent||'').trim()==='New Game'})[0];
if(!e)return 'no';e.click();var v=document.getElementById('nm');if(v)v.value='';var g=document.getElementById('nmgo');if(!g)return 'no2';g.click();return 'ok'})()"""
PLAY = r"""(function(iso){try{enterPick();selectStart(iso);var b=document.querySelector('.pkgo');if(!b)return 'noPlay';b.click();return 'ok'}catch(e){return ''+e}})('%s')"""
BUD = r"""JSON.stringify((function(){try{closeModal()}catch(e){}try{openNation('bud')}catch(e){return {err:''+e}}
var rows=[].slice.call(document.querySelectorAll('.sbody .row')).map(function(r){return (''+r.textContent).replace(/\s+/g,' ').trim()});
function dv(t){t=t.replace(/,/g,'');var q=/([+-]?[\d.]+)([kMB]?)$/.exec(t.replace(/\s+/g,''));if(!q)return NaN;return Math.round(parseFloat(q[1])*({'':1,k:1e3,M:1e6,B:1e9}[q[2]]))}
function val(l){var r=rows.filter(function(t){return t.indexOf(l)===0})[0];return r===undefined?null:dv(r)}
var net=val('Net income per day'),sum=0;
var LAB=['Tax collected per day','Buildings and mines','Laws, cabinet and sanctions','Corruption','Ministries','Army upkeep','Debt interest','Culture and sports','Bases','Welfare law','National character','Finance minister','Laws:','Sea tolls','Other income'];
 rows.forEach(function(t){
  if(/^Net income per day/.test(t))return;
  if(/cost per day|^Borrow|^Repay|^Interest per day|^Debt0|^Debt[0-9]/.test(t))return;
  for(var i=0;i<LAB.length;i++){if(t.indexOf(LAB[i])===0){sum+=dv(t);return}}});
var L=null;try{L=dayLedger()}catch(e){}
return {day:S.day,net:net,sum:sum,rows:rows.slice(0,16),
  mods:(window.modRows75?modRows75():[]).map(function(x){return [x[0],Math.round(x[1]*100)/100]}),
  ledger:L?{char:L.char,fin:L.fin,laws:L.laws,tolls:L.tolls,skim:L.skim,net:L.net}:null,
  coins:Math.round(S.coins)};})())"""
CARD = r"""JSON.stringify((function(){var out={};
 try{closeModal()}catch(e){}
 try{incomeTip22()}catch(e){return {err:''+e}}
 var pop=document.getElementById('inc50'),box=pop||document.querySelector('.dlg');
 var rows=box?[].slice.call(box.querySelectorAll('.r,div[style*="flex"]')).map(function(r){return (''+r.textContent).replace(/\s+/g,' ').trim()}):[];
 function dv(t){t=t.replace(/,/g,'');var q=/([+-]?[\d.]+)([kMB]?)$/.exec(t.replace(/\s+/g,''));if(!q)return NaN;return Math.round(parseFloat(q[1])*({'':1,k:1e3,M:1e6,B:1e9}[q[2]]))}
 rows.forEach(function(t){if(/^Net per day/.test(t))out.net=dv(t)});
 out.rows=rows.slice(0,10);out.which=pop?'popover':(box?'info card':'none');
 var t2=document.getElementById('inc50');if(t2)t2.remove();try{closeModal()}catch(e){}
 return out;})())"""
# force every hidden modifier on at once: a good finance minister, both income laws, and a sea toll on any
# strait this country owns. Then the rows must be named and the arithmetic must still hold.
FORCE = r"""JSON.stringify((function(){var w={};
 S.cab=S.cab||{};S.cab.fin={name:'Test minister',skill:4,bad:false,day:S.day,known:1};
 S.laws=S.laws||{act:[],cur:null};S.laws.cur=null;
 S.laws.act=S.laws.act.filter(function(x){return x!=='freetrade'&&x!=='flattax'}).concat(['freetrade','flattax']);
 var strait=null;try{SEA7.forEach(function(x){if(x[2]===MY){strait=x[0];sea(x[0]).toll=2}})}catch(e){w.seaErr=''+e}
 w.strait=strait;w.owns=(!!strait);return w;})())"""
# F: every surface that states a net income per day, read off the panel the player sees
SURF = r"""JSON.stringify((function(){var out={};
try{closeModal()}catch(e){}
try{openNation('bud')}catch(e){return {err:''+e}}
function dv(t){t=(''+t).replace(/,/g,'');var q=/([+-]?[\d.]+)([kMB]?)\s*$/.exec(t.replace(/\s+/g,''));if(!q)return NaN;return Math.round(parseFloat(q[1])*({'':1,k:1e3,M:1e6,B:1e9}[q[2]]))}
var rows=[].slice.call(document.querySelectorAll('.sbody .row')).map(function(r){return (''+r.textContent).replace(/\s+/g,' ').trim()});
function val(l){var r=rows.filter(function(t){return t.indexOf(l)===0})[0];return r===undefined?null:dv(r)}
out.budgetNet=val('Net income per day');
var note=document.getElementById('tpt12');
var tx=note?note.textContent.replace(/\s+/g,' '):'';
var m=/Net income per day\s*([+-]?[\d.,]+[kMB]?)/.exec(tx);
out.noteNet=m?dv(m[1]):null;out.noteText=tx.slice(0,120);
try{if(typeof barPage==='function'&&barPage()!=='cur')barFlip();else updHUD()}catch(e){}
var chip=document.querySelector('.cnt[data-k="coins"] small');
out.hudNet=chip?dv(chip.textContent):null;out.hudText=chip?chip.textContent.trim():'';
out.hudWhich=chip?(chip.parentNode.getAttribute('data-k')||chip.parentNode.className):'none';
if(!chip){try{updHUD();var c2=document.querySelector('.cnt[data-k="coins"] small');if(c2){chip=c2;out.hudNet=dv(c2.textContent);out.hudText=c2.textContent.trim();out.hudWhich='after-updHUD'}}catch(e){out.hudErr=''+e}}
try{incomeTip22()}catch(e){out.cardErr=''+e}
var box=document.getElementById('inc50');
if(!box){try{incomeTip22();box=document.getElementById('inc50')}catch(e){out.cardErr2=''+e}}
var crows=box?[].slice.call(box.querySelectorAll('.r')).map(function(r){return (''+r.textContent).replace(/\s+/g,' ').trim()}):[];
var csum=0,cnet=null;
crows.forEach(function(t){if(/^Net per day/.test(t)){cnet=dv(t);return}var v=dv(t);if(!isNaN(v))csum+=v});
out.cardNet=cnet;out.cardSum=csum;out.cardRows=crows.slice(0,18);
try{closeModal()}catch(e){}
return out;})())"""

HOOK = r"""(function(){window.__dd=[];var _t=window.tickDay;window.tickDay=function(){var c0=S.coins;var r=_t.apply(this,arguments);
window.__dd.push(Math.round((S.coins-c0)*100)/100);return r};return 1})()"""


class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *x): pass


srv = http.server.ThreadingHTTPServer(('127.0.0.1', a.port), functools.partial(H, directory=a.root))
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = 'http://127.0.0.1:%d/index.html' % a.port
out = {'tree': a.root, 'countries': [], 'fails': []}
b = None
try:
    b = B(a.w, a.h, 1)
    for iso in [c.strip() for c in a.countries.split(',') if c.strip()]:
        b.go(URL, 3.6); time.sleep(0.6)
        for _ in range(50):
            if b.ev(BOOT) == 'ok': break
            time.sleep(0.2)
        time.sleep(0.6)
        st = b.ev(PLAY % iso); time.sleep(1.5)
        d0 = json.loads(b.ev(BUD))
        card = json.loads(b.ev(CARD))
        rec = {'iso': iso, 'play': st, 'day0': d0, 'card': card, 'days': []}
        b.ev(HOOK)
        for i in range(a.days):
            b.ev("(function(){tickDay();return 1})()")
            rec['days'].append(json.loads(b.ev(BUD)))
        applied = json.loads(b.ev("JSON.stringify(window.__dd)"))
        rec['applied'] = applied
        # A: applied == displayed net, every day
        bad = []
        for i, d in enumerate(rec['days']):
            if d.get('net') is None:
                bad.append({'day': d.get('day'), 'why': 'no net row'}); continue
            step = max(1, round(abs(d['net']) * 0.01))
            if abs(applied[i] - d['net']) > step:
                bad.append({'day': d.get('day'), 'applied': applied[i], 'shown': d['net']})
        rec['A_bad'] = bad
        # B: the column sums to its own net
        rec['B_bad'] = [{'day': d['day'], 'sum': d['sum'], 'net': d['net']} for d in rec['days']
                        if d.get('net') is not None and abs(d['sum'] - d['net']) > max(3, abs(d['net']) * .01)]
        # C: a row appears exactly when the modifier is non-zero
        cbad = []
        for d in rec['days']:
            names = [r[0] for r in d.get('mods') or []]
            L = d.get('ledger') or {}
            for nm, key in [('Finance minister', 'fin'), ('Laws: free trade and flat tax', 'laws'), ('Sea tolls', 'tolls')]:
                nonz = abs(L.get(key) or 0) > 0.5
                if nonz and nm not in names: cbad.append({'day': d.get('day'), 'missing': nm})
                if (not nonz) and nm in names: cbad.append({'day': d.get('day'), 'extra': nm})
            has_char = any(n.startswith('National character (') and 'skim' not in n for n in names)
            has_skim = 'National character (skim)' in names
            if abs(L.get('char') or 0) > 0.5 and not has_char:
                cbad.append({'day': d.get('day'), 'missing': 'National character (bonus)', 'char': L.get('char')})
            if abs(L.get('char') or 0) <= 0.5 and has_char:
                cbad.append({'day': d.get('day'), 'extra': 'National character (bonus)'})
            if abs(L.get('skim') or 0) > 0.5 and not has_skim:
                cbad.append({'day': d.get('day'), 'missing': 'National character (skim)', 'skim': L.get('skim')})
            if abs(L.get('skim') or 0) <= 0.5 and has_skim:
                cbad.append({'day': d.get('day'), 'extra': 'National character (skim)'})
        rec['C_bad'] = cbad
        # D: the cards agree with the Budget net
        dbad = []
        if card.get('net') is not None and rec['days']:
            last = rec['days'][-1]
            if abs(card['net'] - last['net']) > max(2, abs(last['net']) * .02):
                dbad.append({'card': card['net'], 'budget': last['net']})
        if card.get('net') is None:
            dbad.append({'card': 'no net row', 'which': card.get('which')})
        rec['D_bad'] = dbad
        # F: every net-per-day surface agrees, and the card's rows sum to its own net
        sf = json.loads(b.ev(SURF))
        rec['F'] = sf
        fbad = []
        bn = sf.get('budgetNet')
        for nm in ('noteNet', 'hudNet', 'cardNet'):
            v = sf.get(nm)
            if v is None:
                fbad.append({'missing': nm, 'text': sf.get('noteText') if nm == 'noteNet' else sf.get('hudText')})
            elif bn is not None and abs(v - bn) > max(2, abs(bn) * .02):
                fbad.append({'surface': nm, 'shows': v, 'budget': bn})
        if sf.get('cardNet') is not None and abs((sf.get('cardSum') or 0) - sf['cardNet']) > max(2, abs(sf['cardNet']) * .02):
            fbad.append({'card_rows_sum': sf.get('cardSum'), 'card_net': sf['cardNet']})
        rec['F_bad'] = fbad
        # E: every modifier forced on at once
        rec['force'] = json.loads(b.ev(FORCE))
        dE = json.loads(b.ev(BUD))
        want = ['Finance minister', 'Laws: free trade and flat tax']
        if rec['force'].get('owns'):
            want.append('Sea tolls')
        got = [r[0] for r in dE.get('mods') or []]
        ebad = [{'missing': w} for w in want if w not in got]
        for w in want:
            if w in got:
                v = [r[1] for r in dE['mods'] if r[0] == w][0]
                if abs(v) < 0.01:
                    ebad.append({'zero_row': w})
        if dE.get('net') is not None and abs(dE['sum'] - dE['net']) > max(3, abs(dE['net']) * .01):
            ebad.append({'column': dE['sum'], 'net': dE['net']})
        # and the forced state must still move the treasury by the shown net
        b.ev("(function(){window.__dd=[];return 1})()")
        e_days = []
        for i in range(3):
            b.ev("(function(){tickDay();return 1})()")
            e_days.append(json.loads(b.ev(BUD)))
        e_applied = json.loads(b.ev("JSON.stringify(window.__dd)"))
        for i, d in enumerate(e_days):
            if d.get('net') is None:
                ebad.append({'day': d.get('day'), 'why': 'no net row'}); continue
            step = max(1, round(abs(d['net']) * 0.01))
            if abs(e_applied[i] - d['net']) > step:
                ebad.append({'day': d.get('day'), 'applied': e_applied[i], 'shown': d['net']})
        rec['E_bad'] = ebad
        rec['E'] = {'mods': dE.get('mods'), 'net': dE.get('net'), 'sum': dE.get('sum'),
                    'applied': e_applied, 'shown': [d.get('net') for d in e_days], 'want': want}
        for k, lbl in [('A_bad', 'A applied-vs-shown'), ('B_bad', 'B column-vs-net'), ('C_bad', 'C modifier rows'),
                       ('D_bad', 'D cards-vs-budget'), ('E_bad', 'E forced modifiers'), ('F_bad', 'F net surfaces')]:
            if rec[k]:
                out['fails'].append('%s %s' % (iso, lbl))
        print('%-4s play=%s day0 net %s -> %s | applied %s | mods %s | E want %s got %s'
              % (iso, rec['play'], d0.get('net'), rec['days'][-1].get('net'),
                 [round(x, 1) for x in applied[:4]],
                 [m[0] for m in (d0.get('mods') or [])], want, got), flush=True)
        print('     F: budget %s note %s hud %s card %s cardRows %s | bad %s'
              % (sf.get('budgetNet'), sf.get('noteNet'), sf.get('hudNet'), sf.get('cardNet'), sf.get('cardSum'),
                 json.dumps(fbad)[:300]), flush=True)
        print('     E: net %s sum %s applied %s shown %s | bad %s'
              % (dE.get('net'), dE.get('sum'), e_applied, [d.get('net') for d in e_days],
                 json.dumps(ebad)[:400]), flush=True)
        out['countries'].append(rec)
finally:
    if a.out:
        json.dump(out, open(a.out, 'w'), indent=1)
    try: b.close()
    except Exception: pass
    srv.shutdown()
print('RESULT', 'PASS' if not out['fails'] else 'FAIL (%s)' % ', '.join(out['fails']))
sys.exit(0 if not out['fails'] else 1)
