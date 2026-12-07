#!/usr/bin/env python3
"""g1_storage2.py - the remaining G1 storage measurements: partial trade loss,
instant trade, standing buy, the trade dialog's own copy, and the panels at 390.

Usage: python3 tests/g1_storage2.py [--w W] [--h H]
"""
import sys, os, json, functools, http.server, threading, argparse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B

ap = argparse.ArgumentParser()
ap.add_argument('--root', default=os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ap.add_argument('--port', type=int, default=9562)
ap.add_argument('--w', type=int, default=1920)
ap.add_argument('--h', type=int, default=1080)
a = ap.parse_args()

class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *x): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', a.port), functools.partial(H, directory=a.root))
threading.Thread(target=srv.serve_forever, daemon=True).start()
os.environ.setdefault('PORT', '9996')
b = B(a.w, a.h, 1)
b.go('http://127.0.0.1:%d/index.html' % a.port, 4)
b.ev("(function(){S.name='T';S.pick=false;beginGame('EGY');closeModal();S.speed=0;S.hoff=1;"
     "var s=document.getElementById('start');if(s)s.style.display='none';try{P3TUT.skip()}catch(e){};return 1})()")

def ev(js):
    return b.ev(js)
def tick(n=1):
    ev("(function(){for(var i=0;i<%d;i++)tickDay();return S.day})()" % n)
def cap(k):
    return json.loads(ev("(function(){return JSON.stringify(cap14('%s'))})()" % k))
def getres(k):
    return ev("(function(){return S.res['%s']})()" % k)
def setres(k, v):
    ev("(function(){S.res['%s']=%s;return 1})()" % (k, json.dumps(v)))

out = {}

# 1. partial loss: store near cap, a delivery that crosses it
c = cap('iron')
setres('iron', c - 1000)
ev("(function(){S.q.push({t:'trade',res:'iron',qty:100000,left:1,iso:'DEU'});return 1})()")
tick(1)
out['trade_partial'] = {'cap': c, 'before': c - 1000, 'delivered': 100000, 'after': getres('iron'),
                        'kept_from_delivery': getres('iron') - (c - 1000)}

# 2. instant trade at the cap (tradeInstant4 pays gems and adds the goods at once)
c = cap('wood')
setres('wood', c)
ev("(function(){S.coins=1e9;S.gems=1e6;TR.res='wood';TR.iso='DEU';TR.q=50000;return 1})()")
r = ev("(function(){var before=S.res.wood;try{tradeInstant4()}catch(e){return JSON.stringify({err:String(e)})}"
       "return JSON.stringify({before:before,after:S.res.wood,cap:cap14('wood'),qLen:S.q.length})})()")
out['instant_trade'] = json.loads(r)
tick(1)
out['instant_trade']['after_day'] = getres('wood')

# 3. standing buy landing on a full store
c = cap('salt')
setres('salt', c)
ev("(function(){var T=t15();T.deals.push({id:'x',kind:'buy',res:'salt',iso:'DEU',qty:20000,next:S.day,miss:0});S.coins=1e9;return 1})()")
tick(1)
out['standing_buy_at_cap'] = {'cap': c, 'qty': 20000, 'after': getres('salt')}

# 4. the trade dialog's own copy: does it mention a cap or the store?
ev("(function(){closeModal();TR.res='iron';TR.iso='DEU';TR.q=100000;openTrade('iron');return 1})()")
out['trade_dialog'] = json.loads(ev(r"""(function(){var d=document.querySelector('.dlg.mdl')||document.querySelector('.mdl');
 if(!d)return JSON.stringify({err:'nodlg'});var t=d.textContent.replace(/\s+/g,' ');
 return JSON.stringify({text:t.slice(0,400),mentionsCap:/cap|max|storage|full|warehouse/i.test(t)})})()"""))

# 5. the build modal / stock panel at this size
out['openStock'] = json.loads(ev(r"""(function(){closeModal();openStock();
 var d=document.querySelector('.dlg.mdl')||document.querySelector('.mdl');var t=d.textContent.replace(/\s+/g,' ');
 return JSON.stringify({rows:[].slice.call(d.querySelectorAll('.sr')).map(function(x){return x.textContent.replace(/\s+/g,' ').trim()}),
  mentionsCap:/cap|max|storage|full|warehouse/i.test(t)})})()"""))

# 6. the note text that fires on a fill, captured fresh
out['note_text'] = ev("(function(){return 'Engine storage is full ('+fmt(cap14('engine'))+'). Extra is lost until you spend it.'})()")

print(json.dumps(out, indent=1))
b.close()
srv.shutdown()
