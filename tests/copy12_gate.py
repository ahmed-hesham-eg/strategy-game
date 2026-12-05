#!/usr/bin/env python3
"""Treasury-horizon copy gate (playtester findings on 20261206160000):
  1. a surplus is not a countdown: no cause line claims the treasury runs out, and no clamp
     value (999) can reach the copy in any branch;
  2. a deficit prints treasury / deficit, computed, never clamped;
  3. every decision 'Why now' cause in the corpus (ST beats, LB defs, the guessed-cause
     fallback) ends with a terminator, on both horizons.
usage: copy12_gate.py [index.html]  (exit 0 = all rows pass)
"""
import sys,os,json,time,subprocess,urllib.request,websocket
F=os.path.abspath(sys.argv[1]) if len(sys.argv)>1 else '/tmp/strategy-game/index.html'
JS=r"""(function(){var out={fail:[],rows:[]};
function chk(n,got,want){var ok=JSON.stringify(got)===JSON.stringify(want);out.rows.push([n,got,want,ok?1:0]);if(!ok)out.fail.push(n+' got '+JSON.stringify(got)+' want '+JSON.stringify(want))}
try{
beginGame('EGY');closeModal();
var _pd=perDay;
perDay=function(){var o=_pd();o.coins=80;return o};
S.coins=91600;
var cs=P3S.cx();
var cls=P3LB.cx();
chk('surplus: days is not a finite countdown',[isFinite(cs.days)],[false]);
var msg=(P3S.byId('a1_books').cause)(cs);
chk('surplus books: no run-out claim, no clamp, says so',[/999/.test(msg),/days of spending/.test(msg),/does not run out/.test(msg)],[false,false,true]);
perDay=function(){var o=_pd();o.coins=-1155;return o};
var cd=P3S.cx();
var cld=P3LB.cx();
chk('deficit: days computed from the deficit',[Math.round(cd.days)],[79]);
var msg2=(P3S.byId('a1_books').cause)(cd);
chk('deficit books: about 79 days, no clamp',[/about 79 days/.test(msg2),/999/.test(msg2)],[true,false]);
perDay=function(){var o=_pd();o.coins=-1;return o};
var c1=P3S.cx();
var msg3=(P3S.byId('a1_books').cause)(c1);
chk('tiny deficit: 91600 days, unclamped',[/91600 days/.test(msg3),/999/.test(msg3)],[true,false]);
var badT=[];
var term=function(s){return /[.!?)"'\u201d]$/.test((s||'').trim())};
P3S.beats.forEach(function(b){if(!b.cause)return;[cs,cd].forEach(function(cc){var s='';try{s=b.cause(cc)}catch(e){s='EXC '+e.message}
 if(!s||!term(s))badT.push(b.id+': '+(s||'(empty)').slice(-40))})});
P3LB.defs.forEach(function(d){if(!d.c)return;[cls,cld].forEach(function(cc){var s='';try{s=d.c(cc)}catch(e){s='EXC '+e.message}
 if(!s||!term(s))badT.push(d.id+': '+(s||'(empty)').slice(-40))})});
var fb=causeGuess10({},{});if(!term(fb))badT.push('fallback: '+fb.slice(-40));
var mj=causeGuess10({when:{taxr:1}},{});if(!term(mj))badT.push('guessed join: '+mj.slice(-40));
chk('every cause in the corpus ends with a terminator',badT,[]);
var bad9=[];
P3S.beats.forEach(function(b){if(!b.cause)return;var s='';try{s=b.cause(cs)}catch(e){};if(/999/.test(s))bad9.push(b.id)});
P3LB.defs.forEach(function(d){if(!d.c)return;var s='';try{s=d.c(cls)}catch(e){};if(/999/.test(s))bad9.push(d.id)});
chk('no clamp reaches any cause under a surplus',bad9,[]);
perDay=_pd;
}catch(e){out.fail.push('EXC '+e.message)}
return JSON.stringify(out)})()"""
port=9500+os.getpid()%400
p=subprocess.Popen(['google-chrome','--headless=new','--no-sandbox','--disable-gpu','--remote-debugging-port=%d'%port,'--allow-file-access-from-files','--user-data-dir=/tmp/prof_g%d'%port,'about:blank'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
try:
  for i in range(60):
    try: tabs=json.load(urllib.request.urlopen('http://127.0.0.1:%d/json'%port));break
    except Exception: time.sleep(.3)
  t=[x for x in tabs if x['type']=='page'][0];ws=websocket.create_connection(t['webSocketDebuggerUrl'],max_size=None,timeout=100);n=[0]
  def cmd(m,**a):
    n[0]+=1;ws.send(json.dumps({'id':n[0],'method':m,'params':a}))
    while True:
      r=json.loads(ws.recv())
      if r.get('id')==n[0]:return r.get('result',r.get('error'))
  cmd('Page.enable');cmd('Runtime.enable');cmd('Emulation.setDeviceMetricsOverride',width=844,height=477,deviceScaleFactor=1,mobile=False)
  cmd('Page.navigate',url='file://%s#sc9:EGY:3:map'%F);time.sleep(7)
  r=cmd('Runtime.evaluate',expression=JS,returnByValue=True,awaitPromise=True)
  v=r.get('result',{}).get('value')
  if not v: print('GATE ERROR',json.dumps(r)[:600]);sys.exit(2)
  d=json.loads(v);print('COPY12 GATE','PASS' if not d['fail'] else 'FAIL',len(d['rows']),'rows')
  for f in d['fail']:print('  FAIL',f)
  sys.exit(0 if not d['fail'] else 1)
finally: p.terminate()
