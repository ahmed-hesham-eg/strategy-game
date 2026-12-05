#!/usr/bin/env python3
"""sum13 gate: on the State affairs Budget tab every printed total equals the sum of the numbers printed under it.
Reads the screen text: tax lines vs Tax collected per day, Net income vs tax + printed breakdown rows, Monthly report rows vs Net, All-taxes % vs the printed line %. 48 states, seeded."""
import sys,os,json,time,subprocess,urllib.request,websocket
F=os.environ.get('F',os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'index.html'))
JS=r"""(async function(){var sl=function(m){return new Promise(function(r){setTimeout(r,m)})};var bad=[],n=0;
function num(s){return parseInt(String(s).replace(/[^\d\-]/g,'').replace(/^$/,'0'),10)*(/-/.test(s)?1:1)}
function sgn(s){s=String(s).trim().replace(/\u2212/g,'-').replace(/,/g,'');var m=/(-?)\+?\s*(-?\d+(?:\.\d+)?)\s*([kKmM]?)/.exec(s);if(!m)return NaN;var v=parseFloat(m[2]);if(/k/i.test(m[3]))v*=1e3;if(/m/i.test(m[3]))v*=1e6;return (m[1]==='-'||/^-/.test(m[2])?-Math.abs(v):v)}
beginGame('EGY');closeModal();S.over=null;
var seed=12345;function rnd(){seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff}var seeds=[[227,20,62],[317,23,75],[101,31,40],[999,17,80],[455,26,71],[12,9,50],[777,41,90],[1234,19,55]];for(var z=0;z<40;z++)seeds.push([Math.round(5+rnd()*rnd()*9000),Math.round(8+rnd()*37),Math.round(20+rnd()*75)]);
for(var i=0;i<seeds.length;i++){S.taxes=seeds[i][0];S.taxr=seeds[i][1];S.appr=seeds[i][2];S.tx10=null;if(i>=8){var tt=sync12();TAXES10.forEach(function(x){tt[x.k]=Math.round(8+rnd()*37)});S.taxr=Math.max(8,Math.min(45,Math.round(TAXES10.reduce(function(a,x){return a+x.w*tt[x.k]},0))))}
 var _tx=Math.round(S.taxes*S.taxr/20*(S.appr>70?1.05:1)),_mc=Math.round(rnd()*400*10)/10,_ip=Math.round(rnd()*30),_g=_tx+rnd()*800;S.fin12=[{d:30,tax:_tx*30,oth:Math.round(_g-_tx)*30,min:_mc*30,int:_ip*30,net:Math.round(_g-_mc-_ip)*30}];
 openNation('bud');await sl(150);
 var rows=[].slice.call(document.querySelectorAll('.sbody .row'));
 var tot=null,lines=[];
 rows.forEach(function(r){var t=r.firstChild&&r.firstChild.textContent||''; if(/^Tax collected per day/.test(t))tot=sgn(r.querySelector('.rv').textContent)});
 TAXES10.forEach(function(x){var el=document.getElementById('tp12_'+x.k);var b=el.querySelectorAll('b');lines.push(sgn(b[1].textContent))});
 var s1=lines.reduce(function(a,b){return a+b},0);n++;if(s1!==tot)bad.push('seed'+i+' tax lines '+lines.join('+')+'='+s1+' total '+tot);
 var pc=[].slice.call(document.querySelectorAll('[id^=tp12_]')).map(function(e){return parseInt(e.querySelector('b').textContent)});var wa=Math.round(TAXES10.reduce(function(a,x,j){return a+x.w*pc[j]},0));n++;if(wa!==S.taxr)bad.push('seed'+i+' All taxes '+S.taxr+' vs lines avg '+wa);
 // net vs parts
 var net=null,parts=[];var after=false;rows.forEach(function(r){var t=r.firstChild&&r.firstChild.textContent||'';if(/^Net income per day/.test(t)){net=sgn(r.querySelector('.rv').textContent);after=true;return}if(r.dataset&&r.dataset.b50){parts.push(sgn(r.querySelector('.rv').textContent))}});
 var ps=parts.reduce(function(a,b){return a+b},0);n++;if(net!==tot+ps)bad.push('seed'+i+' net '+net+' != tax '+tot+' + parts '+parts.join(',')+'='+(tot+ps));
 // monthly
 var rep=[].slice.call(document.querySelectorAll('.sbody div[style*="justify-content:space-between"]')).map(function(d){return [d.children[0].textContent,sgn(d.children[1].textContent)]});
 var g=function(re){var f=rep.find(function(p){return re.test(p[0])});return f?f[1]:NaN};
 var mt=g(/taxes/),mo=g(/balancing figure/),mm=g(/Ministries/),mi=g(/Debt interest/),mn=g(/^Net/);
 n++;if(mt+mo+mm+mi!==mn)bad.push('seed'+i+' monthly '+mt+'+'+mo+''+mm+''+mi+'!='+mn);
}
{
 // plug row: same name on both tabs, colour follows sign
 function rgb(c){var m=/(\d+)\D+(\d+)\D+(\d+)/.exec(c);return m?[+m[1],+m[2],+m[3]]:[0,0,0]}
 function isGreen(c){var k=rgb(c);return k[1]>k[0]+20}
 var Bs=Object.assign({},S.bcnt);Object.keys(S.bcnt).forEach(function(k){S.bcnt[k]=0});S.fin12=[{d:30,tax:3000,oth:-2400,min:900,int:0,net:-300}];
 openNation('bud');await sl(200);
 var dr=[].slice.call(document.querySelectorAll('.sbody .row[data-b50]')).filter(function(r){return /balancing figure|Other/.test(r.firstChild.textContent)})[0];
 var mr=[].slice.call(document.querySelectorAll('.sbody div[style*="justify-content:space-between"]')).filter(function(d){return /balancing figure|Other/.test(d.children[0].textContent)})[0];
 var dn=dr&&dr.firstChild.textContent,mn2=mr&&mr.children[0].textContent;n++;if(!dn||dn!==mn2||!/balancing figure/.test(dn))bad.push('plug names daily "'+dn+'" monthly "'+mn2+'"');
 [[dr&&dr.querySelector('.rv'),'daily'],[mr&&mr.children[1],'monthly']].forEach(function(p){if(!p[0]){bad.push('plug row missing '+p[1]);return}n++;var v=sgn(p[0].textContent);if(v<0&&isGreen(getComputedStyle(p[0]).color))bad.push('plug '+p[1]+' prints '+p[0].textContent+' in a positive colour')});
 S.bcnt=Bs;
 // Borrow and Repay rows hold at a huge debt
 ex().debt=1157820000;S.coins=1e9;openNation('bud');await sl(200);
 [].slice.call(document.querySelectorAll('.sbody .row')).filter(function(r){return /^(Borrow|Repay) /.test(r.firstChild.textContent)}).forEach(function(r){var b=r.querySelector('.btn'),rr=r.getBoundingClientRect(),br=b.getBoundingClientRect(),lr=r.firstChild.getBoundingClientRect();n++;if(br.bottom>rr.bottom+1||br.top<rr.top-1||lr.height>24)bad.push(r.firstChild.textContent+' clips: button '+Math.round(br.top)+'-'+Math.round(br.bottom)+' row '+Math.round(rr.top)+'-'+Math.round(rr.bottom)+' label h '+Math.round(lr.height))});
 // one name everywhere, incl. the money tooltip; no stale names left in the source; axis reads day-month; Borrow at 1e18
 var src=document.documentElement.outerHTML;n++;if(/Other income \(mines|Buildings, trade, other|Other income and modifiers/.test(src))bad.push('stale name for the balancing figure still in the page source');
 var NM='Other items (balancing figure)';
 [1,-1].forEach(function(sg){var t0=document.getElementById('inc50');if(t0)t0.remove();var pd0=perDay;S.taxes=300;perDay=function(){var o=pd0.apply(this,arguments);return Object.assign({},o,{coins:(S.taxes*(S.taxr||20)/20)-upkeep18()-(ex().debt*.0004*(1+ex().rate/10))+sg*50})};incomeTip22();perDay=pd0;var t=document.getElementById('inc50');var names=t?[].slice.call(t.querySelectorAll('.r span')).map(function(e){return e.firstChild.textContent}):[];n++;if(names.indexOf(NM)<0)bad.push('tooltip (oth '+(sg>0?'+':'-')+') has no row named "'+NM+'": '+names.join('|'));var o2=[].slice.call(t?t.querySelectorAll('.r'):[]).filter(function(r){return r.firstChild.firstChild.textContent===NM})[0];if(o2){var b=o2.querySelector('b');n++;if(sgn(b.textContent)<0&&isGreen(getComputedStyle(b).color))bad.push('tooltip plug negative in green');}if(t)t.remove()});
 S.fin12=[{d:0,tax:3000,oth:1000,min:900,int:0,net:3100},{d:30,tax:3000,oth:1000,min:900,int:0,net:3100}];openNation('bud');await sl(200);
 var tx=[].slice.call(document.querySelectorAll('.sbody svg text')).map(function(e){return e.textContent});n++;if(!tx.length||tx.some(function(x){return !/^\d{1,2} (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)$/.test(x)}))bad.push('chart axis labels not day-month: '+tx.join('|'));
 ex().debt=1e18;S.coins=1e18;openNation('bud');await sl(200);
 [].slice.call(document.querySelectorAll('.sbody .row')).filter(function(r){return /^(Borrow|Repay) /.test(r.firstChild.textContent)}).forEach(function(r){var b=r.querySelector('.btn'),rr=r.getBoundingClientRect(),br=b.getBoundingClientRect(),lr=r.firstChild.getBoundingClientRect();n++;if(br.bottom>rr.bottom+1||br.top<rr.top-1||br.right>rr.right+1||lr.right>br.left+1||lr.height>24||/e\+|\d{7,}B|\.\dB/.test(r.firstChild.textContent))bad.push('1e18 '+r.firstChild.textContent+' clips: label r '+Math.round(lr.right)+' button l '+Math.round(br.left)+' row r '+Math.round(rr.right)+' h '+Math.round(lr.height))});

}
return JSON.stringify({n:n,bad:bad,err:window.ERRSUM13||null})})()
"""
port=9500+os.getpid()%400
p=subprocess.Popen(['google-chrome','--headless=new','--no-sandbox','--disable-gpu','--remote-debugging-port=%d'%port,'--allow-file-access-from-files','--user-data-dir=/tmp/profs%d'%port,'about:blank'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
try:
  for i in range(60):
    try: tabs=json.load(urllib.request.urlopen('http://127.0.0.1:%d/json'%port));break
    except Exception: time.sleep(.3)
  t=[x for x in tabs if x['type']=='page'][0];ws=websocket.create_connection(t['webSocketDebuggerUrl'],max_size=None,timeout=110);n=[0]
  def cmd(m,**a):
    n[0]+=1;ws.send(json.dumps({'id':n[0],'method':m,'params':a}))
    while True:
      r=json.loads(ws.recv())
      if r.get('id')==n[0]:return r.get('result',r.get('error'))
  cmd('Page.enable');cmd('Runtime.enable');cmd('Emulation.setDeviceMetricsOverride',width=390,height=844,deviceScaleFactor=1,mobile=False)
  cmd('Page.navigate',url='file://%s#sc9:EGY:3:map'%F);time.sleep(7)
  r=cmd('Runtime.evaluate',expression=JS,returnByValue=True,awaitPromise=True);v=r.get('result',{}).get('value')
  if not v: print('GATE ERROR',json.dumps(r)[:600]);sys.exit(2)
  d=json.loads(v)
  print('SUM13 GATE','PASS' if not d['bad'] and not d['err'] else 'FAIL',d['n'],'rows',len(d['bad']),'failing')
  for b in d['bad'][:80]:print('  FAIL',b)
  sys.exit(0 if not d['bad'] and not d['err'] else 1)
finally: p.terminate()
