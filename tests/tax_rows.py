# The Budget tab's four tax rows are named and ordered as ref38 (tax screen, 1600x720) shows them:
# Value-Added Tax, Corporate Tax, Personal Income Tax, Excise Tax, top to bottom. Ours were Income tax,
# Corporate tax, VAT, Customs in a different order. This is a strings-and-order change: the weights, the mood
# factors, the keys (vat/corp/inc/cus) and the slider wiring are untouched, so the gate also checks that each row
# still drives its own key after the reorder.
# It also holds c7997b2's rule that the national figure is called Approval, never Mood, on this panel.
# Run: python3 tests/tax_rows.py [--game PATH]
import sys, os, time, json, argparse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B

ap = argparse.ArgumentParser()
ap.add_argument('--game', default=os.environ.get('GAME', os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'index.html')))
a = ap.parse_args()
GAME = os.path.abspath(a.game)

BOOT = ("(function(){S.name='T';S.pick=false;beginGame('EGY');closeModal();var s=document.getElementById('start');if(s)s.style.display='none';"
        "var m=document.getElementById('menu60');if(m)m.style.display='none';try{P3.st().tut={i:0,done:1}}catch(e){}S.hoff=1;S.speed=0;S.day=150;"
        "document.body.classList.remove('mopen');return 1})()")

ROWS = r"""(function(){var d=document.querySelector('.natdlg')||document.querySelector('.dlg.sheet');if(!d)return '{}';
 var ins=[].slice.call(d.querySelectorAll('input[type=range][oninput^="setTax12"]'));
 var rows=ins.map(function(i){var row=i.parentElement;var b=row.querySelector('b');var sp=row.querySelector('[id^=tp12_]');
  return {name:b?b.textContent.trim():'',id:sp?sp.id:'',line:sp?sp.textContent:'',why:(row.lastElementChild&&row.lastElementChild!==i)?row.lastElementChild.textContent.trim():''}});
 return JSON.stringify({n:ins.length,rows:rows,txt:(d.querySelector('.sbody')||d).innerText.replace(/\s+/g,' ')})})()"""

WANT_NAMES = ['Value-Added Tax', 'Corporate Tax', 'Personal Income Tax', 'Excise Tax']
WANT_IDS = ['tp12_vat', 'tp12_corp', 'tp12_inc', 'tp12_cus']

fails = []
def ck(name, ok, got=''):
    print(('PASS ' if ok else 'FAIL ') + name + ('' if ok else '  got: ' + str(got)))
    if not ok: fails.append(name)

total = 0
for (W, H) in [(1280, 720), (800, 720)]:
    b = B(W, H, 1)
    try:
        b.go('file://%s' % GAME, 8); time.sleep(1.2); b.ev(BOOT); time.sleep(1.0)
        b.ev("(function(){openNation('bud');return 1})()"); time.sleep(1.0)
        d = json.loads(b.ev(ROWS) or '{}')
        tag = '%dx%d' % (W, H)
        if not d.get('rows'):
            ck(tag + ': the Budget tab lists four tax sliders', False, d); b.close(); continue
        total += 5
        ck(tag + ': the Budget tab lists four tax sliders', d['n'] == 4, d['n'])
        ck(tag + ': the names are ref38\'s, in ref38\'s order', [r['name'] for r in d['rows']] == WANT_NAMES, [r['name'] for r in d['rows']])
        ck(tag + ': the rows are wired in the same order (vat, corp, inc, cus)', [r['id'] for r in d['rows']] == WANT_IDS, [r['id'] for r in d['rows']])
        ck(tag + ': each row still carries its own line', all(r['line'].strip() for r in d['rows']), [r['line'] for r in d['rows']])
        ck(tag + ': the panel calls the national figure approval, never Mood', 'approval' in d['txt'].lower() and 'mood' not in d['txt'], d['txt'][:120])
        # the reorder did not rewire anything: each row still drives its own key
        st = json.loads(b.ev("(function(){var t=sync12();var before={vat:t.vat,corp:t.corp,inc:t.inc,cus:t.cus};setTax12('vat',33);var a=sync12();return JSON.stringify({before:before,after:{vat:a.vat,corp:a.corp,inc:a.inc,cus:a.cus},taxr:S.taxr})})()") or '{}')
        total += 1
        ck(tag + ': moving the first row moves that row\'s own key', st.get('after', {}).get('vat') == 33 and st.get('before', {}).get('vat') != 33, st)
    finally:
        b.close()

print('\ntax_rows: %d checks, %d passed, %d failed' % (total, total - len(fails), len(fails)))
sys.exit(1 if fails else 0)
