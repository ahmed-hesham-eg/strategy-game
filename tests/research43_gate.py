#!/usr/bin/env python3
"""Research ladder gate: days per COLUMN 44/87/174/348/696 (43.5 doubled, rounded up; ref06 and ref17) on every card of every branch, gem rush ceil(days/2),
card figure on screen, and no day figure on a finished 5/5 card. usage: research43_gate.py [index.html]"""
import sys,os,json,time,subprocess,websocket,urllib.request
F=os.path.abspath(sys.argv[1]) if len(sys.argv)>1 else '/tmp/strategy-game/index.html'
JS=r"""(function(){var out={fail:[],rows:[]};var D=[44,87,174,348,696];
function chk(n,got,want){var ok=JSON.stringify(got)===JSON.stringify(want);out.rows.push([n,got,want,ok?1:0]);if(!ok)out.fail.push(n+' got '+JSON.stringify(got)+' want '+JSON.stringify(want))}
var _seed=12345;Math.random=function(){_seed=(_seed*1664525+1013904223)%4294967296;return _seed/4294967296};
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
 chk(b+' level-I unfinished card shows 44',[figs[0]],['44']);
 closeModal()});

/* card and dialog must agree, fresh game (speed x1.00) and with a speed bonus */
function pair(tag,b,r,c,want){
 S.rs[b]=S.rs[b].map(function(x){return x.map(function(){return 0})});
 for(var cc=0;cc<c;cc++)for(var rr=0;rr<5;rr++)S.rs[b][rr][cc]=1;
 S.rpar={};S.rcur=null;S.rcur2=null;RB=b;openBranch(b);
 var node=document.querySelector('.bnode[data-n="'+r+'-'+c+'"]')||document.querySelectorAll('.bnode')[c*5+r];
 var card=((node.querySelector('.bcos')||{}).textContent||'').replace(/\u26a1/g,'').trim();
 nodeClick(r,c);var d=document.querySelector('.mdl');var tx=d?d.innerText.replace(/\s+/g,' '):'';
 var tm=(/Time: (\d+) days/.exec(tx)||[])[1],bt=(/Research\s*(\d+) d\./.exec(tx)||[])[1];
 var sp=(/Speed: x([\d.]+)/.exec(tx)||[])[1];
 chk(tag+' card/dialog/button agree',[card,tm,bt],[String(want),String(want),String(want)]);
 closeModal();return sp}
S.bcnt.lab=1;S.min=S.min||{};S.min.hea=1;S.min.eco=1;S.fl={};
var sp0=pair('fresh eco col I','eco',0,0,44);chk('fresh game lab speed',sp0,'1');
D.forEach(function(d,c){['eco','war','dip','space'].forEach(function(b){pair('fresh '+b+' col '+(c+1),b,2,c,d)})});
S.bcnt.lab=3;var sp3=pair('lab 3 eco col I','eco',0,0,Math.ceil(44/(.75+.25*3)));chk('lab 3 is faster, not slower',[parseFloat(sp3)>1],[true]);
pair('lab 3 war col V','war',1,4,Math.ceil(696/(.75+.25*3)));
S.bcnt.lab=1;
S.rs.eco[0][0]=5;RB='eco';openBranch('eco');nodeClick(0,0);var dt=(document.querySelector('.mdl')||{innerText:''}).innerText.replace(/\s+/g,' ');
chk('finished card dialog says completed, no Time',[/Completed/.test(dt),/Time:/.test(dt)],[true,false]);closeModal();


var _eu=window.elecUse;window.elecUse=function(){return 1e12};S.bcnt.lab=1;
var rb=rate42();var spb=pair('blackout eco col I','eco',0,0,Math.ceil(44/rb.r-1e-9));chk('blackout power factor is half',[rb.pw],[0.5]);spb='0.5';
var nodeB=document.querySelector('.bnode[data-n="0-0"]');RB='eco';S.rs.eco=S.rs.eco.map(function(x){return x.map(function(){return 0})});openBranch('eco');
var mk=!!document.querySelector('.bnode[data-n="0-0"] .pwm');
nodeClick(0,0);var tb=(document.querySelector('.mdl')||{innerText:''}).innerText.replace(/\s+/g,' ');closeModal();
chk('blackout doubles days, dialog gives the reason, card carries a marker',[spb,/Power shortage/.test(tb),mk],['0.5',true,true]);
window.elecUse=_eu;

/* header marker: present and visible only in a blackout */
window.elecUse=function(){return 1e12};S.bcnt.lab=1;RB='war';openBranch('war');var m1=document.querySelector('.bhd .hsm');var emv=!!(document.querySelector('.bhd em')&&document.querySelector('.bhd em').getClientRects().length);var v1=!!m1&&(m1.getBoundingClientRect().width>0)!==emv;
window.elecUse=_eu;openBranch('war');var m0=document.querySelector('.bhd .hsm');
chk('header states half speed once (long line or marker, never both), nothing when powered',[v1,!!m0],[true,false]);

/* tick count equals the card at x1.00 and with a science-focus bonus, and the Speed line names the bonus */
function run(tag,b,r,c){S.rs[b]=S.rs[b].map(function(x){return x.map(function(){return 0})});for(var cc=0;cc<c;cc++)for(var rr=0;rr<5;rr++)S.rs[b][rr][cc]=1;S.rpar={};S.rcur=null;S.rcur2=null;S.over=null;
 var shown=effDays(b,r,c);doRes(r,c,0,b);var n=0;for(var i=0;i<2000&&S.rpar[b];i++){S.over=null;tickDay();n++}chk(tag+' ticks equal the card',[n],[shown])}
var _nc=window.nc43,_dm=window.dom43;window.nc43=function(){return{}};window.dom43=function(){return null};window.elecUse=function(){return 0};
S.bcnt.lab=1;S.min.hea=1;S.min.eco=1;S.ncb43=null;
run('x1.00 eco col I','eco',0,0);run('x1.00 war col III','war',0,2);
window.nc43=function(){return{sci:50}};window.dom43=function(){return['sci']};run('science focus eco col I','eco',0,0);
RB='eco';S.rs.eco=S.rs.eco.map(function(x){return x.map(function(){return 0})});openBranch('eco');nodeClick(0,0);var tf=(document.querySelector('.mdl')||{innerText:''}).innerText.replace(/\s+/g,' ');closeModal();
chk('Speed line names the science bonus',[/Speed: x1\.1/.test(tf),/science focus x1\.10/.test(tf)],[true,true]);
window.nc43=_nc;window.dom43=_dm;window.elecUse=_eu;S.ncb43=null;
out.pass=out.fail.length===0;return JSON.stringify({pass:out.pass,n:out.rows.length,fail:out.fail.slice(0,12),nf:out.fail.length})})()"""
JS2=r"""(async function(){var out={fail:[],rows:[]};function chk(n,g,w){var ok=JSON.stringify(g)===JSON.stringify(w);out.rows.push(n);if(!ok)out.fail.push(n+' got '+JSON.stringify(g)+' want '+JSON.stringify(w))}
var sl=function(ms){return new Promise(function(r){setTimeout(r,ms)})};
var _eu=window.elecUse,_nc=window.nc43,_dm=window.dom43;window.nc43=function(){return{}};window.dom43=function(){return null};window.elecUse=function(){return 0};
beginGame('EGY');closeModal();S.over=null;S.bcnt.lab=1;S.min=S.min||{};S.min.hea=1;S.min.eco=1;S.fl={};S.rpar={};RB='war';openBranch('war');
function card(r,c){var e=document.querySelector('.bnode[data-n="'+r+'-'+c+'"] .bcos');return e?e.textContent.replace(/\u26a1/g,'').replace(/[^\d]/g,''):null}
function hdr(){var h=document.querySelector('.bhd'),em=h&&h.querySelector('em'),m=h&&h.querySelector('.hsm');var l=!!(em&&/half speed/.test(em.textContent)&&em.getClientRects().length),k=!!(m&&m.getClientRects().length&&getComputedStyle(m).display!=='none');return [l,k]}
chk('open: idle card reads 44',[card(1,0)],['44']);
window.elecUse=function(){return 1e12};await sl(1200);
chk('power drops with the screen open: idle card re-reads 88',[card(1,0)],['88']);
var h1=hdr();chk('power drops: header states it exactly once',[h1[0]!==h1[1]],[true]);
window.elecUse=function(){return 0};await sl(1200);
chk('power back: card re-reads 44 and no marker',[card(1,0),hdr()[0]||hdr()[1]],['44',false]);
window.nc43=function(){return{sci:50}};window.dom43=function(){return['sci']};await sl(1200);
chk('science focus on with the screen open: card re-reads 40',[card(1,0)],['40']);
window.nc43=function(){return{}};window.dom43=function(){return null};await sl(1200);
chk('science focus gone: card re-reads 44',[card(1,0)],['44']);
function dt(){var e=document.querySelector('.mbody .pt .r43dt');return e?e.textContent:null}
function dbtn(){var e=document.querySelector('.mfoot .btn.green .sub');return e?e.textContent.replace(/[^\d]/g,''):null}
function dpw(){return !!document.querySelector('.mbody .pt .r43dp b')}
nodeClick(1,0);await sl(100);
chk('dialog open: Time, button and card say 44, no power line',[dt(),dbtn(),card(1,0),dpw()],['44 days','44','44',false]);
window.elecUse=function(){return 1e12};await sl(1200);
chk('power drops with the dialog open: Time, button and card say 88 and the warning appears',[dt(),dbtn(),card(1,0),dpw()],['88 days','88','88',true]);
window.elecUse=function(){return 0};await sl(1200);
chk('power back with the dialog open: all say 44, warning gone',[dt(),dbtn(),card(1,0),dpw()],['44 days','44','44',false]);
window.nc43=function(){return{sci:50}};window.dom43=function(){return['sci']};await sl(1200);
chk('science focus on with the dialog open: all say 40',[dt(),dbtn(),card(1,0)],['40 days','40','40']);
window.nc43=function(){return{}};window.dom43=function(){return null};await sl(1200);
closeModal();
doRes(0,0,0,'war');openBranch('war');window.elecUse=function(){return 0};await sl(300);nodeClick(0,0);await sl(300);
function rl(){var n=[].slice.call(document.querySelectorAll('.mbody .pt b')).filter(function(x){return /^Researching now/.test(x.textContent)});return n.map(function(x){return x.textContent})}
function lf(){var a=S.rpar.war;return Math.ceil(a.left/rate42().r)}
var q=function(){var m=/Researching now: (\d+) d left/.exec(rl()[0]||'');return [rl().length,dt(),dbtn(),card(0,0),m?m[1]:null]};
var w0=lf();chk('running dialog: one Researching-now line, Time, button, card and line all say days left',q(),[1,w0+' days',''+w0,''+w0,''+w0]);
window.elecUse=function(){return 1e12};await sl(1200);var w1=lf();
chk('running dialog after power drop: all five say the new days left and it grew',[q(),w1>w0],[[1,w1+' days',''+w1,''+w1,''+w1],true]);
closeModal();S.rpar={};S.rcur=null;S.rcur2=null;window.elecUse=function(){return 0};
doRes(0,0,0,'war');openBranch('war');var a0=parseInt(card(0,0));window.elecUse=function(){return 1e12};await sl(1200);var a1=parseInt(card(0,0));
chk('running card re-reads at the new rate',[a1>a0&&a1===Math.ceil(S.rpar.war.left/rate42().r)],[true]);
window.elecUse=_eu;window.nc43=_nc;window.dom43=_dm;
return JSON.stringify({pass:out.fail.length===0,n:out.rows.length,fail:out.fail})})()"""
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
  r2=cmd('Runtime.evaluate',expression=JS2,returnByValue=True,awaitPromise=True);v2=r2.get('result',{}).get('value')
  if not v2: print('GATE2 ERROR',json.dumps(r2)[:600]);sys.exit(2)
  d2=json.loads(v2)
  d=json.loads(v);d['n']+=d2['n'];d['fail']+=d2['fail'];d['nf']+=len(d2['fail']);d['pass']=d['pass'] and d2['pass']
  print('RESEARCH43 GATE','PASS' if d['pass'] else 'FAIL',d['n'],'rows',d['nf'],'failing')
  for f in d['fail']:print('  FAIL',f)
  sys.exit(0 if d['pass'] else 1)
finally: p.terminate()
