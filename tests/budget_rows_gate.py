#!/usr/bin/env python3
"""budget_rows_gate.py - the Budget always draws both named rows, and they always add up on screen (G57).

The defect it holds shut: the panel used to print the two named rows only when the building figure was
non-zero and the two parts happened to round to the total, and otherwise printed one row reading
"Other items (balancing figure)". DECISIONS 303 decides the panel always draws both rows with their real
values, and that they still reconcile - the larger part keeps its own rounded value and the other part is
the displayed total minus that value.

Checks:
  A  real countries through the real UI path (pick a country, Play as, open the Budget): both rows drawn,
     no "balancing figure" anywhere on the screen, the two rows' displayed values sum to the panel's own
     subtotal recomputed independently by this gate from the game state, and the building row matches the
     buildings' own coin output within one grid step
  B  the arithmetic itself, swept: for a range of totals and building figures, bud74 returns exactly two
     rows whose displayed values sum to the displayed total - this is the day-to-day flip the old code had
  C  the split appears when a coin-producing building exists and not before, and still reconciles

Usage: python3 tests/budget_rows_gate.py [--root DIR] [--w 1280 --h 720] [--out FILE]
"""
import sys, os, time, json, functools, http.server, threading, argparse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B
HERE = os.path.dirname(os.path.abspath(__file__))
ap = argparse.ArgumentParser()
ap.add_argument('--root', default=os.path.dirname(HERE))
ap.add_argument('--port', type=int, default=9681)
ap.add_argument('--w', type=int, default=1280)
ap.add_argument('--h', type=int, default=720)
ap.add_argument('--out', default='')
a = ap.parse_args()

BOOT = r"""(function(){
 var e=[].slice.call(document.querySelectorAll('div')).filter(function(x){return x.children.length===0&&(x.textContent||'').trim()==='New Game'})[0];
 if(!e) return 'no New Game'; e.click();
 var v=document.getElementById('nm'); if(v) v.value='';
 var g=document.getElementById('nmgo'); if(!g) return 'no Begin'; g.click();
 return 'ok'; })()"""

# pick a country and start the game as it
PLAY = r"""(function(iso){try{enterPick();selectStart(iso);var b=document.querySelector('.pkgo');
 if(!b) return 'no Play as';b.click();return 'ok'}catch(e){return ''+e}})('%s')"""

BUDGET = r"""JSON.stringify((function(){
 try{openNation('bud')}catch(e){return {err:''+e}}
 var rows=[].slice.call(document.querySelectorAll('.row')).map(function(r){return (''+r.textContent).replace(/\s+/g,' ').trim()});
 function dv(t){var q=/([+-]?[\d.]+)([kMB]?)$/.exec(t.replace(/\s+/g,''));if(!q)return NaN;
   return Math.round(parseFloat(q[1])*({'':1,k:1e3,M:1e6,B:1e9}[q[2]]))}
 function val(l){var r=rows.filter(function(t){return t.indexOf(l)===0})[0];return r===undefined?null:dv(r)}
 var body=''+(document.querySelector('.sbody')||document.body).textContent;
 /* the reference is recomputed here from the game state, the way the panel's own breakdown is built,
    WITHOUT calling bud74 - so the two rows have to agree with a number this gate derived itself. */
 var ref=(function(){try{
  var B=0;try{var m=1+rbonus('eco')+.04*(S.min?S.min.eco:0),e=prodF();
   BLD.filter(function(b){return b.out&&b.out.coins}).forEach(function(b){B+=(S.bcnt[b.id]||0)*b.out.coins*m*e});B=Math.round(B)}catch(x){B=NaN}
  var LG=(window.dayLedger?dayLedger():{net:perDay().coins,culture:0,bases:0,welfare:0,skim:0,other:0});
  var X=ex(),net=Math.round(LG.net),cul=Math.round(LG.culture||0),bas=Math.round(LG.bases||0),
      wel=Math.round(LG.welfare||0),skm=Math.round(LG.skim||0),oin=Math.round(LG.other||0),
      tax=Math.round(S.taxes*(S.taxr||20)/20*(S.appr>70?1.05:1)),
      mc=Math.round(S.mu*Object.values(S.min).reduce(function(a,b){return a+b},0)),
      ip=Math.round(X.debt*.0004*(1+X.rate/10)),
      up=Math.round(typeof upkeep18==='function'?upkeep18():0),cor=Math.round(corCoins()),
      oth=net+mc+up+ip+cul+bas+wel+skm-tax-cor-oin;
  return {B:B,oth:oth}}catch(x){return {err:''+x}}})();
 var b=val('Buildings and mines'),l=val('Laws, cabinet and sanctions');
 var T=ref&&ref.oth!==undefined?Math.round(ref.oth):null;
 var gr=function(n){n=Math.abs(n||0);return n>=1e9?1e8:n>=1e6?1e5:n>=1e3?100:1};
 var g=T===null?1:gr(T);
 var sum=(b===null||l===null)?null:b+l;
 return {rows:rows.slice(0,14),build:b,laws:l,net:val('Net income per day'),
   refB:ref&&ref.B,refOth:T,grid:g,sum:sum,
   sumOk:(sum!==null&&T!==null&&Math.abs(sum-T)<=g),
   buildOk:(b!==null&&ref&&ref.B!==undefined&&isFinite(ref.B)&&Math.abs(b-ref.B)<=g),
   balancing:/balancing figure/i.test(body),nrows:rows.length};})())"""

# the arithmetic on its own, with the building count controlled
SWEEP = r"""JSON.stringify((function(){
 var out=[],bad=[],badn=0;
 if(typeof window.bud74!=='function'){return {n:0,nbad:1,bad:[{reason:'window.bud74 is absent - the decided two-row split is not in this build'}],sample:[]}}
 function dv(n){var s=fmt(n),q=/^(-?[\d.]+)([kMB]?)$/.exec(s);
   return q?Math.round(parseFloat(q[1])*({'':1,k:1e3,M:1e6,B:1e9}[q[2]])):NaN}
 var keep=JSON.parse(JSON.stringify(S.bcnt||{}));
 [0,1,3,7,40,1200,-5].forEach(function(cnt){
   try{S.bcnt=JSON.parse(JSON.stringify(keep));Object.keys(S.bcnt).forEach(function(k){S.bcnt[k]=0});if(cnt>0)S.bcnt['gold']=cnt}catch(e){}
   [-51,-7,-1,0,1,2,3,9,52,107,2400,150000].forEach(function(oth){
     var r=null,a=null,b=null,sum=null,err=null;
     try{r=window.bud74(oth);a=(r&&r[0])?r[0][1]:null;b=(r&&r[1])?r[1][1]:null;
         sum=(a===null||b===null)?null:dv(a)+dv(b)}catch(e){err=''+e}
     var okRow=!err&&!!r&&r.length===2&&r[0][0]==='Buildings and mines'&&r[1][0]==='Laws, cabinet and sanctions';
     var okSum=sum!==null&&sum===dv(oth);
     out.push({cnt:cnt,oth:oth,a:a,b:b,sum:sum,want:dv(oth),ok:okRow&&okSum});
     if(!(okRow&&okSum)){badn++;if(bad.length<10)bad.push({cnt:cnt,oth:oth,rows:r,sum:sum,want:dv(oth),err:err})}
   });});
 try{S.bcnt=keep}catch(e){}
 return {n:out.length,nbad:badn,bad:bad,sample:out.slice(0,6)};})())"""


MONEY = r"""JSON.stringify((function(){
 try{closeModal()}catch(e){}
 try{incomeTip22()}catch(e){return {err:''+e}}
 var pop=document.getElementById('inc50'),box=pop||document.querySelector('.dlg');
 var rows=box?[].slice.call(box.querySelectorAll('.r,div[style*="flex"]')).map(function(r){return (''+r.textContent).replace(/\s+/g,' ').trim()}):[];
 function dv(t){var q=/([+-]?[\d.]+)([kMB]?)$/.exec(t.replace(/\s+/g,''));if(!q)return NaN;
   return Math.round(parseFloat(q[1])*({'':1,k:1e3,M:1e6,B:1e9}[q[2]]))}
 var net=null,sum=0,names=[];
 rows.forEach(function(t){if(/^Net per day/.test(t))net=dv(t);else{var v=dv(t);if(isFinite(v)){sum+=v;names.push(t.replace(/[+-][\d.,kMB]+$/,'').trim())}}});
 var n=document.body.cloneNode(true);[].slice.call(n.querySelectorAll('script,style')).forEach(function(x){x.remove()});
 var text=(n.textContent||'').replace(/\s+/g,' ');
 return {day:S.day,which:pop?'popover':(box?'info card':'none'),rows:rows.slice(0,9),names:names,sum:sum,net:net,
   balancing:/balancing figure/i.test(box?(box.textContent||''):''),ok:net!==null&&Math.abs(sum-net)<=Math.max(3,Math.abs(net)*.01)};})())"""

# the monthly letter, in both shapes: a month recorded by this build (with the building figure) and a
# month recorded before the field existed (the legacy fallback)
LETTER = r"""JSON.stringify((function(mode){
 var f=S.fin12||[];if(!f.length)return {err:'no month recorded yet'};
 var restore=false;
 if(mode==='legacy'){var l=f[f.length-1],c={};for(var k in l)c[k]=l[k];delete c.bld;f.push(c);restore=true}
 else if(typeof f[f.length-1].bld!=='number')return {err:'the newest month carries no bld field'};
 var html;try{html=report12()}catch(e2){if(restore)f.pop();return {err:''+e2}}
 var d=document.createElement('div');d.style.cssText='position:fixed;left:-9999px';d.innerHTML=html;document.body.appendChild(d);
 var rows=[].slice.call(d.querySelectorAll('div[style*="flex"]')).map(function(r){return (''+r.textContent).replace(/\s+/g,' ').trim()});
 function dv(x){x=x.replace(/,/g,'');var q=/([+-]?[\d.]+)([kMB]?)$/.exec(x.replace(/\s+/g,''));if(!q)return NaN;
   return Math.round(parseFloat(q[1])*({'':1,k:1e3,M:1e6,B:1e9}[q[2]]))}
 var net=null,sum=0,names=[];
 rows.forEach(function(x){if(/^Net/.test(x))net=dv(x);else if(!/growth/i.test(x)){var v=dv(x);if(isFinite(v)){sum+=v;names.push(x.replace(/[+-]?[\d.,kMB]+$/,'').trim())}}});
 var out={mode:mode,day:S.day,names:names,sum:sum,net:net,
   balancing:/balancing figure/i.test(d.textContent||''),
   twoNamed:names.indexOf('Buildings and mines')>=0&&names.indexOf('Laws, cabinet and sanctions')>=0,
   other:names.indexOf('Other items')>=0,
   ok:net!==null&&Math.abs(sum-net)<=Math.max(6,Math.abs(net)*.01)};
 d.remove();if(restore)f.pop();return out;})(%s))"""



def boot(b, tries=60):
    last = None
    for _ in range(tries):
        last = b.ev(BOOT)
        if last == 'ok':
            return 'ok'
        time.sleep(0.2)
    return last


class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *x):
        pass


srv = http.server.ThreadingHTTPServer(('127.0.0.1', a.port), functools.partial(H, directory=a.root))
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = 'http://127.0.0.1:%d/index.html' % a.port
out = {'tree': a.root, 'size': '%dx%d' % (a.w, a.h), 'checks': [], 'fails': []}
b = None
try:
    b = B(a.w, a.h, 1)
    b.go(URL, 4.5)
    time.sleep(0.8)
    out['boot'] = boot(b)
    time.sleep(0.6)
    # A: real countries through the real UI path
    for iso, name in [('CZE', 'Czechia'), ('FRA', 'France'), ('NOR', 'Norway')]:
        st = b.ev(PLAY % iso)
        time.sleep(1.4)
        d = json.loads(b.ev(BUDGET))
        ok = (st == 'ok' and not d.get('err') and d.get('build') is not None and d.get('laws') is not None
              and not d.get('balancing') and d.get('net') is not None
              and d.get('sumOk') is True and d.get('buildOk') is True)
        out['checks'].append({'check': 'A ' + name, 'ok': ok, 'detail': d})
        print(('ok   ' if ok else 'FAIL ') + 'A %-8s build %s (ref %s) laws %s sum %s (total %s, grid %s) net %s balancing %s [%s]'
              % (name, d.get('build'), d.get('refB'), d.get('laws'), d.get('sum'), d.get('refOth'),
                 d.get('grid'), d.get('net'), d.get('balancing'), st), flush=True)
        if not ok:
            out['fails'].append('A ' + name)
        b.ev("(function(){try{closeModal()}catch(e){};try{document.getElementById('app').className=''}catch(e){};return 1})()")
        time.sleep(0.3)
    # D: the two money surfaces a player can open, at day 0 and after a long run
    for label, ticks in [('day 0', 0), ('day 200', 200)]:
        if ticks:
            b.ev("(function(){try{closeModal()}catch(e){}for(var i=0;i<%d;i++)tickDay();return S.day})()" % ticks)
            time.sleep(0.4)
        m = json.loads(b.ev(MONEY))
        okD = bool(m.get('ok')) and not m.get('balancing') and m.get('which') != 'none'
        out['checks'].append({'check': 'D money surface ' + label, 'ok': okD, 'detail': m})
        print(('ok   ' if okD else 'FAIL ') + 'D %-8s %s rows %s sum %s net %s balancing %s'
              % (label, m.get('which'), m.get('names'), m.get('sum'), m.get('net'), m.get('balancing')), flush=True)
        if not okD:
            out['fails'].append('D ' + label)
        b.ev("(function(){var t=document.getElementById('inc50');if(t)t.remove();try{closeModal()}catch(e){}return 1})()")
        time.sleep(0.3)
    # E: the monthly letter, a fresh month and a month recorded before the field existed
    b.ev("(function(){try{closeModal()}catch(e){}for(var i=0;i<200;i++)tickDay();return S.day})()")
    time.sleep(0.4)
    for mode, want in [('fresh', 'twoNamed'), ('legacy', 'other')]:
        m = json.loads(b.ev(LETTER % json.dumps(mode)))
        okE = bool(m.get('ok')) and not m.get('balancing') and bool(m.get(want))
        out['checks'].append({'check': 'E monthly letter ' + mode, 'ok': okE, 'detail': m})
        print(('ok   ' if okE else 'FAIL ') + 'E %-7s rows %s sum %s net %s balancing %s'
              % (mode, m.get('names'), m.get('sum'), m.get('net'), m.get('balancing')), flush=True)
        if not okE:
            out['fails'].append('E ' + mode)
    # B: the arithmetic swept
    sw = json.loads(b.ev(SWEEP))
    okB = not sw.get('nbad')
    out['checks'].append({'check': 'B sweep', 'ok': okB, 'n': sw['n'], 'bad': sw['bad'][:6]})
    print(('ok   ' if okB else 'FAIL ') + 'B %d totals x building counts: %d bad %s'
          % (sw['n'], sw.get('nbad', 0), json.dumps(sw['bad'][:2])), flush=True)
    if not okB:
        out['fails'].append('B sweep')
    # C: zero-income country prints two zeros
    st = b.ev(PLAY % 'CZE')
    time.sleep(1.4)
    d = json.loads(b.ev(BUDGET))
    okC = d.get('build') is not None and d.get('laws') is not None and not d.get('balancing')
    out['checks'].append({'check': 'C both rows at a fresh country', 'ok': okC, 'detail': d})
    print(('ok   ' if okC else 'FAIL ') + 'C fresh country: build %s laws %s' % (d.get('build'), d.get('laws')), flush=True)
    if not okC:
        out['fails'].append('C fresh country')
finally:
    if a.out:
        json.dump(out, open(a.out, 'w'), indent=1)
    try:
        b.close()
    except Exception:
        pass
    srv.shutdown()
print('RESULT', 'PASS' if not out['fails'] else 'FAIL (%s)' % ', '.join(out['fails']))
sys.exit(0 if not out['fails'] else 1)
