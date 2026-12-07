#!/usr/bin/env python3
"""g1_storage.py - what storage actually does, measured in a running game (G1 audit).

Runs the real page (not testGame) and, for every stock item, measures:
  A. the cap value and where it comes from (floor table, real22, capMult, warehouse term)
  B. the stock at a fresh start
  C. what happens when the store is pushed above its cap and a day passes
  D. what happens when a trade delivery lands on a store already at its cap
  E. what happens to a day's production when the store is already at its cap
  F. what the stock panel (openStock) and the Resources dialog (openRes) show per row
  G. whether food and water are clamped

Usage: python3 tests/g1_storage.py [--root DIR] [--w W] [--h H] [--json OUT]
"""
import sys, os, time, json, functools, http.server, threading, argparse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B

ap = argparse.ArgumentParser()
ap.add_argument('--root', default=os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ap.add_argument('--port', type=int, default=9561)
ap.add_argument('--w', type=int, default=1920)
ap.add_argument('--h', type=int, default=1080)
ap.add_argument('--country', default='EGY')
ap.add_argument('--json', default='')
a = ap.parse_args()

class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *x): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', a.port), functools.partial(H, directory=a.root))
threading.Thread(target=srv.serve_forever, daemon=True).start()
os.environ.setdefault('PORT', '9997')
b = B(a.w, a.h, 1)
b.go('http://127.0.0.1:%d/index.html' % a.port, 4)

BOOT = ("(function(){S.name='T';S.pick=false;beginGame('%s');closeModal();S.speed=0;S.hoff=1;"
        "var s=document.getElementById('start');if(s)s.style.display='none';try{P3TUT.skip()}catch(e){};"
        "return 1})()" % a.country)
b.ev(BOOT)

READ = r"""(function(){
 var out={};
 out.day=S.day;
 out.keys=Object.keys(S.res);
 out.cfg={capMult:CFG12.capMult,warehouse:CFG12.warehouse,capDays:CFG12.capDays};
 out.warehouses=(S.bcnt&&S.bcnt.warehouse)||0;
 out.hasWarehouseBuilding=BLD.some(function(x){return x.id==='warehouse'});
 var pd=perDay();
 var ids=RES.map(function(r){return r[0]}).concat(EQP.map(function(r){return r[0]}));
 out.rows=ids.map(function(k){
   var cap=null; try{cap=cap14(k)}catch(e){cap='ERR'}
   return {id:k,name:RNAME[k],stock:S.res[k]===undefined?null:S.res[k],cap:cap,prod:pd[k]||0,inRes:S.res[k]!==undefined};
 });
 out.real22={}; ['wood','concrete','oil','iron','rare','rubber','uranium','water','salt','armor','barrel','engine'].forEach(function(k){try{out.real22[k]=real22(MY,k)}catch(e){out.real22[k]='ERR'}});
 return JSON.stringify(out)})()"""

def rd():
    return json.loads(b.ev(READ))

def tick(n=1):
    b.ev("(function(){for(var i=0;i<%d;i++)tickDay();return S.day})()" % n)

def setres(k, v):
    b.ev("(function(){S.res['%s']=%s;return 1})()" % (k, json.dumps(v)))

def getres(k):
    return b.ev("(function(){return S.res['%s']===undefined?null:S.res['%s']})()" % (k, k))

base = rd()
report = {'country': a.country, 'head': b.ev("(function(){return 1})()"), 'base': base, 'cases': {}}

# ---- C. push each item above its cap, run one day, see what is left
over = {}
for r in base['rows']:
    k = r['id']
    if r['cap'] in (None, 'ERR'):
        continue
    cap = r['cap']
    before = getres(k)
    setres(k, cap + 50000)
    tick(1)
    after = getres(k)
    over[k] = {'cap': cap, 'set_to': cap + 50000, 'after_day': after, 'lost': (cap + 50000 - after) if after is not None else None}
report['cases']['over_cap_one_day'] = over

# ---- E. production at the cap: fill to cap, tick, does production survive
atcap = {}
for k in ['iron', 'wood', 'concrete', 'oil']:
    cap = None
    try:
        cap = json.loads(b.ev("(function(){return JSON.stringify(cap14('%s'))})()" % k))
    except Exception:
        pass
    if cap is None:
        continue
    setres(k, cap)
    d0 = getres(k)
    tick(1)
    d1 = getres(k)
    atcap[k] = {'cap': cap, 'before': d0, 'after_day': d1, 'delta': d1 - d0}
report['cases']['production_at_cap'] = atcap

# ---- D. trade delivery landing on a store at its cap
tcase = {}
for k in ['iron', 'wood']:
    cap = json.loads(b.ev("(function(){return JSON.stringify(cap14('%s'))})()" % k))
    setres(k, cap)
    q = int(cap)
    b.ev("(function(){S.q.push({t:'trade',res:'%s',qty:%d,left:1,iso:'DEU'});return S.q.length})()" % (k, q))
    tick(1)
    tcase[k] = {'cap': cap, 'stock_before_delivery': cap, 'contract_qty': q, 'after': getres(k)}
report['cases']['trade_at_cap'] = tcase

# ---- G. food and water
fw = {}
for k in ['food', 'water']:
    cap = json.loads(b.ev("(function(){return JSON.stringify(cap14('%s'))})()" % k))
    setres(k, cap + 100000)
    tick(1)
    fw[k] = {'cap': cap, 'set_to': cap + 100000, 'after_day': getres(k)}
report['cases']['food_water'] = fw

# ---- F. what the panels show
stock = b.ev(r"""(function(){closeModal();openStock();
 var d=document.querySelector('.dlg.mdl')||document.querySelector('.mdl');if(!d)return JSON.stringify({err:'nodlg'});
 var rows=[].slice.call(d.querySelectorAll('.sr')).map(function(x){return x.textContent.replace(/\s+/g,' ').trim()});
 var txt=d.textContent;
 return JSON.stringify({rows:rows,hasMax:/max/i.test(txt),hasCap:/cap/i.test(txt),hasStorage:/storage/i.test(txt),len:rows.length})})()""")
report['cases']['openStock'] = json.loads(stock)

resdlg = b.ev(r"""(function(){closeModal();openRes(0);
 var d=document.querySelector('.dlg.mdl')||document.querySelector('.mdl');if(!d)return JSON.stringify({err:'nodlg'});
 var rows=[].slice.call(d.querySelectorAll('.rfl')).map(function(x){return x.textContent.replace(/\s+/g,' ').trim()});
 var txt=d.textContent;
 return JSON.stringify({rows:rows.slice(0,40),hasMax:/max/i.test(txt),hasStorageLimits:/Storage limits/i.test(txt),hasOf:/\bof\b/.test(txt)})})()""")
report['cases']['openRes'] = json.loads(resdlg)

# ---- the log line on first clamp
log = b.ev(r"""(function(){var o=[];(S.log||[]).slice(0,12).forEach(function(l){o.push(l.t)});return JSON.stringify(o)})()""")
report['cases']['log_head'] = json.loads(log)

print(json.dumps(report, indent=1)[:20000])
if a.json:
    open(a.json, 'w').write(json.dumps(report, indent=1))
b.close()
srv.shutdown()
