#!/usr/bin/env python3
"""Law by law, tier by tier: buy it, read the number before and after, fail if it did not move.
usage: ma3b_gate.py [index.html]  (exit 0 = every row moved)"""
import sys,os,json,time,subprocess,urllib.request,websocket
F=os.path.abspath(sys.argv[1]) if len(sys.argv)>1 else '/tmp/strategy-game/index.html'
js=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'ma3b_gate.js')).read()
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
  r=cmd('Runtime.evaluate',expression=js,returnByValue=True,awaitPromise=True)
  v=r.get('result',{}).get('value')
  if not v: print('GATE ERROR',json.dumps(r)[:600]);sys.exit(2)
  d=json.loads(v);print('MA3B GATE','PASS' if d['pass'] else 'FAIL',d['n'],'rows')
  for f in d['fail']:print('  FAIL',f)
  sys.exit(0 if d['pass'] else 1)
finally: p.terminate()
