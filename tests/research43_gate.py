#!/usr/bin/env python3
"""Research ladder gate: days per COLUMN 43/86/172/344/688 on every card of every branch, gem rush ceil(days/2),
card figure on screen, and no day figure on a finished 5/5 card. usage: research43_gate.py [index.html]"""
import sys,os,json,time,subprocess,websocket,urllib.request
F=os.path.abspath(sys.argv[1]) if len(sys.argv)>1 else '/tmp/strategy-game/index.html'
JS=r"""(function(){var out={fail:[],rows:[]};var D=[43,86,172,344,688];
function chk(n,got,want){var ok=JSON.stringify(got)===JSON.stringify(want);out.rows.push([n,got,want,ok?1:0]);if(!ok)out.fail.push(n+' got '+JSON.stringify(got)+' want '+JSON.stringify(want))}
beginGame('EGY');closeModal();S.bcnt.lab=Math.max(1,S.bcnt.lab||0);S.fl={};
['eco','war','dip','space'].forEach(function(b){
 var days=[],gems=[],per=[];
 for(var c=0;c<5;c++){var rowsd=[],rowsg=[];
  for(var r=0;r<5;r++){
   S.rs[b]=S.rs[b].map(function(x){return x.map(function(){return 0})});S.rpar={};S.rcur=null;S.rcur2=null;
   for(var cc=0;cc<c;cc++)for(var rr=0;rr<5;rr++)S.rs[b][rr][cc]=1;
   doRes(r,c,0,b);var a=S.rpar&&S.rpar[b];rowsd.push(a?a.total:-1);delete S.rpar[b];S.rcur=null;
   S.gems=1e5;var g0=S.gems;doRes(r,c,1,b);rowsg.push(g0-S.gems)}
  days.push(rowsd);gems.push(rowsg)}
 for(var c=0;c<5;c++){chk(b+' col '+(c+1)+' days (all 5 rows)',days[c],[D[c],D[c],D[c],D[c],D[c]]);chk(b+' col '+(c+1)+' gems',gems[c],[0,1,2,3,4].map(function(){return Math.ceil(D[c]/2)}))}
 /* screen */
 S.rs[b]=S.rs[b].map(function(x){return x.map(function(){return 0})});S.rs[b][0][0]=5;S.rs[b][1][0]=2;
 RB=b;openBranch(b);
 var t=document.body.innerText;
 var cards=[].slice.call(document.querySelectorAll('.node2,.bnode'));
 var done=cards.filter(function(e){return /5\/5/.test(e.innerText)});
 chk(b+' finished card prints no day figure',done.map(function(e){return e.innerText.replace(/\s+/g,' ').replace(/[^\d\/ ]/g,'').trim().split(' ').filter(function(x){return x&&x!=='5/5'}).length}).slice(0,1),[0]);
 var c2=cards.filter(function(e){return /0\/5/.test(e.innerText)});
 var figs=c2.map(function(e){return (e.innerText.match(/(\d+)\s*(?=\n?\s*0\/5)/)||[])[1]});
 chk(b+' level-I unfinished card shows 43',[figs[0]],['43']);
 closeModal()});
out.pass=out.fail.length===0;return JSON.stringify({pass:out.pass,n:out.rows.length,fail:out.fail.slice(0,12),nf:out.fail.length})})()"""
port=9500+os.getpid()%400
p=subprocess.Popen(['google-chrome','--headless=new','--no-sandbox','--disable-gpu','--remote-debugging-port=%d'%port,'--allow-file-access-from-files','--user-data-dir=/tmp/prof_r%d'%port,'about:blank'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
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
  r=cmd('Runtime.evaluate',expression=JS,returnByValue=True)
  v=r.get('result',{}).get('value')
  if not v: print('GATE ERROR',json.dumps(r)[:700]);sys.exit(2)
  d=json.loads(v);print('RESEARCH43 GATE','PASS' if d['pass'] else 'FAIL',d['n'],'rows',d['nf'],'failing')
  for f in d['fail']:print('  FAIL',f)
  sys.exit(0 if d['pass'] else 1)
finally: p.terminate()
