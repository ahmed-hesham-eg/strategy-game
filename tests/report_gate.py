#!/usr/bin/env python3
"""Report gate: the monthly letters must state the treasury the HUD is showing, and must not
contradict themselves (a month's change of +0 beside "net income is +105.71 a day").

Usage: python3 tests/report_gate.py [--root DIR] [--port N]
Exit 0 = PASS, 1 = FAIL naming the letter and the two figures that disagree.
"""
import argparse, functools, http.server, json, os, sys, threading, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B

# from a fresh game, step one day onto the report day and read the letter that lands
ONE_STEP = r"""
(function(day){
 function num(s){var m=String(s).replace(/\u00a0/g,' ').match(/-?\d[\d.,]*\s*[kMB]?/);return m?m[0].replace(/[\s,]/g,''):''}
 function txt(m){var d=document.createElement('div');d.innerHTML=m.body||'';return d.textContent.replace(/\s+/g,' ').trim()}
 var out={letters:[],err:[]},n0=(S.inbox10||[]).length;
 S.day=day;
 try{tickDay()}catch(e){out.err.push('tick '+e.message)}
 var ib=S.inbox10||[];
 for(var j=n0;j<ib.length;j++){
  var t=String(ib[j].title||'');
  if(!/State of the nation|Treasurer/.test(t))continue;
  var hud=[].slice.call(document.querySelectorAll('#topin .cnt'))[4];
  var body=txt(ib[j]);
  var m=body.match(/Treasury:\s*(-?[\d.,]+\s*[kMB]?)(\s*\(([-+]?[\d.,]+\s*[kMB]?)\s*this month\))?/);
  var pd=null; try{pd=(perDay()||{}).coins}catch(e){}
  out.letters.push({title:t,day:S.day,hud:hud?num(hud.textContent):'',coins:fmt(S.coins),
   total:m?m[1].replace(/[\s,]/g,''):'',delta:(m&&m[3])?m[3].replace(/[\s,]/g,''):'',perDay:pd,body:body.slice(0,240)});
 }
 return out})(%d)
"""


import re
NUM = r'[-+]?[\d.,]+\s*[kMB]?'

def parse_treasury(body):
    """(total, delta) out of the Treasury line; total is None when the line only states a change."""
    m = re.search(r'Treasury:\s*(' + NUM + r')(\s*\(\s*(' + NUM + r')\s*this month\s*\))?(\s*this month)?', body)
    if not m:
        return None
    first = m.group(1).replace(' ', '').replace(',', '')
    if m.group(4):                      # "Treasury: +0 this month" - a change with no treasury behind it
        return (None, first)
    delta = m.group(3).replace(' ', '').replace(',', '') if m.group(3) else ''
    return (first, delta)

def serve(root, port):
    class H(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    class Q(http.server.ThreadingHTTPServer):
        allow_reuse_address = True
        def handle_error(self, *a): pass
    httpd = Q(("127.0.0.1", port), functools.partial(H, directory=root))
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--root', default=os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    ap.add_argument('--port', type=int, default=8797)
    a = ap.parse_args()
    root = os.path.abspath(a.root)
    httpd = serve(root, a.port)
    url = 'http://127.0.0.1:%d/index.html' % a.port
    os.environ['PORT'] = str(a.port + 1000)
    errs = []
    b = B(1280, 576, 1)
    try:
        b.go(url, 3.5)
        for _ in range(20):
            if b.ev("!!(navigator.serviceWorker&&navigator.serviceWorker.controller)"): break
            time.sleep(0.4)
        b.ev("P3.testGame('EGY');try{closeModal()}catch(e){};S.hoff=1;S.speed=0;var s=document.getElementById('start');if(s)s.style.display='none';")
        time.sleep(0.6)
        seen = {'State of the nation': 0, 'Treasurer': 0}
        for target in (28, 30):
            b.go(url, 3.0)
            for _ in range(20):
                if b.ev("!!(navigator.serviceWorker&&navigator.serviceWorker.controller)"): break
                time.sleep(0.3)
            b.ev("P3.testGame('EGY');try{closeModal()}catch(e){};S.hoff=1;S.speed=0;var s=document.getElementById('start');if(s)s.style.display='none';")
            time.sleep(0.5)
            b.ev("updHUD();1"); time.sleep(0.3)
            res = b.ev(ONE_STEP % (target - 1))
            if not isinstance(res, dict):
                errs.append('could not step the game to day %d' % target); continue
            if res['err']:
                errs.append('a day tick threw on the way to day %d: %s' % (target, res['err'][:2]))
            if not res['letters']:
                errs.append('no monthly letter was written when the day reached %d' % target)
            for L in res['letters']:
                kind = 'Treasurer' if 'Treasurer' in L['title'] else 'State of the nation'
                seen[kind] += 1
                parsed = parse_treasury(L['body'])
                if not parsed:
                    errs.append('%s (day %s) has no Treasury line: %r' % (kind, L['day'], L['body'][:120]))
                    continue
                total, delta = parsed
                if total is None:
                    errs.append('%s (day %s) states only the month change (%s) and never the treasury the HUD shows (%s)' % (kind, L['day'], delta, L['hud']))
                elif L['hud'] and total != L['hud']:
                    errs.append('%s (day %s) says Treasury %s while the HUD shows %s' % (kind, L['day'], total, L['hud']))
                if delta:
                    bare = delta.replace('+', '').replace('-', '').replace('0', '').replace('.', '')
                    if bare == '' and abs(L['perDay'] or 0) >= 1:
                        errs.append('%s (day %s) says the treasury moved %s this month while the same line says net income is %s a day' % (kind, L['day'], delta, round(L['perDay'], 2)))
        # a month bent by one big payment must say so in the same sentence
        b.go(url, 3.0)
        for _ in range(20):
            if b.ev("!!(navigator.serviceWorker&&navigator.serviceWorker.controller)"): break
            time.sleep(0.3)
        b.ev("P3.testGame('EGY');try{closeModal()}catch(e){};S.hoff=1;S.speed=0;var s=document.getElementById('start');if(s)s.style.display='none';")
        time.sleep(0.5)
        bent = b.ev("""(function(){
          S.day=29;S.coins=200000;S.sn22={day:1,coins:203000,pop:S.pop,appr:S.appr};
          window.__oo22=[];window.__ooL='A new barracks';try{pay({coins:2700})}catch(e){}window.__ooL='';
          var n0=(S.inbox10||[]).length;try{tickDay()}catch(e){return {err:String(e.message)}}
          var m=(S.inbox10||[]).slice(n0).filter(function(x){return /State of the nation/.test(String(x.title||''))})[0];
          if(!m)return {err:'no letter'};
          var d=document.createElement('div');d.innerHTML=m.body||'';
          return {text:d.textContent.replace(/\s+/g,' ').trim().slice(0,320)}})()""")
        if not isinstance(bent, dict) or bent.get('err'):
            errs.append('the bent-month case could not be built: %s' % (bent or {}))
        else:
            t = bent['text']
            if 'One-off payments' not in t:
                errs.append('a month pulled away from its daily rate by one-off spending does not say so: %r' % t[:200])
            elif '2.7k' not in t:
                errs.append('the letter mentions one-off payments but not the amount: %r' % t[:200])
            elif 'mostly' in t:
                errs.append('a 2.7k payment is named as the largest while the month moved far more than that: %r' % t[:220])
            elif 'does not itemise' not in t:
                errs.append('the letter does not admit that the rest of the outflow is unaccounted for: %r' % t[:220])
        # and the opposite: one payment that really does explain the month must be named
        b.go(url, 3.0)
        for _ in range(20):
            if b.ev("!!(navigator.serviceWorker&&navigator.serviceWorker.controller)"): break
            time.sleep(0.3)
        b.ev("P3.testGame('EGY');try{closeModal()}catch(e){};S.hoff=1;S.speed=0;var s=document.getElementById('start');if(s)s.style.display='none';")
        time.sleep(0.5)
        named = b.ev("""(function(){
          S.day=29;S.coins=200000;S.sn22={day:1,coins:203000,pop:S.pop,appr:S.appr};
          window.__oo22=[];window.__ooL='A new barracks';try{pay({coins:20000})}catch(e){}window.__ooL='';
          var n0=(S.inbox10||[]).length;try{tickDay()}catch(e){return {err:String(e.message)}}
          var m=(S.inbox10||[]).slice(n0).filter(function(x){return /State of the nation/.test(String(x.title||''))})[0];
          if(!m)return {err:'no letter'};
          var d=document.createElement('div');d.innerHTML=m.body||'';
          return {text:d.textContent.replace(/\s+/g,' ').trim().slice(0,320)}})()""")
        if not isinstance(named, dict) or named.get('err'):
            errs.append('the named-payment case could not be built: %s' % (named or {}))
        elif 'mostly A new barracks' not in named['text']:
            errs.append('a payment that explains most of the month is not named: %r' % named['text'][:220])
        for k2, n in seen.items():
            if not n:
                errs.append('no %s letter was written' % k2)
    finally:
        try: b.close()
        except Exception: pass
        httpd.shutdown()
    if errs:
        print('report_gate: FAIL ' + json.dumps(errs))
        return 1
    print('report_gate: PASS both monthly letters state the treasury the HUD shows, and neither claims a month of +0 beside a daily income')
    return 0

if __name__ == '__main__':
    sys.exit(main())
