#!/usr/bin/env python3
"""A pulse stamped ahead of the clock must not break the map draw loop. usage: pulse_gate.py [index.html]"""
import sys,os,json,time,subprocess,urllib.request,websocket
F=os.path.abspath(sys.argv[1]) if len(sys.argv)>1 else os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'index.html')
port=9500+os.getpid()%400
p=subprocess.Popen(['google-chrome','--headless=new','--no-sandbox','--disable-gpu','--remote-debugging-port=%d'%port,'--allow-file-access-from-files','--user-data-dir=/tmp/prof_p%d'%port,'about:blank'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
try:
  for i in range(60):
    try: tabs=json.load(urllib.request.urlopen('http://127.0.0.1:%d/json'%port));break
    except Exception: time.sleep(.3)
  t=[x for x in tabs if x['type']=='page'][0];ws=websocket.create_connection(t['webSocketDebuggerUrl'],max_size=None,timeout=60);n=[0];errs=[]
  def cmd(m,**a):
    n[0]+=1;ws.send(json.dumps({'id':n[0],'method':m,'params':a}))
    while True:
      r=json.loads(ws.recv())
      if r.get('method')=='Runtime.exceptionThrown':errs.append(r['params']['exceptionDetails'].get('exception',{}).get('description','exc')[:160])
      if r.get('id')==n[0]:return r.get('result',r.get('error'))
  def ev(js):return cmd('Runtime.evaluate',expression=js,returnByValue=True,awaitPromise=True).get('result',{}).get('value')
  cmd('Page.enable');cmd('Runtime.enable');cmd('Emulation.setDeviceMetricsOverride',width=844,height=477,deviceScaleFactor=1,mobile=False)
  cmd('Page.navigate',url='file://%s#sc9:EGY:3:map'%F);time.sleep(7)
  ev("window.reduced60=function(){return false};beginGame('EGY');closeModal();window.ERR3=null;window.__t=map3t&&map3t(0)")
  ev("map3t(-9000);map3t(5000)")
  time.sleep(2)
  r=ev("JSON.stringify({err:window.ERR3||null,m:map3(),dts:document.title})")
  d=json.loads(r);ok=d['err'] is None and not errs
  print('PULSE GATE','PASS' if ok else 'FAIL',json.dumps(d['err']),errs[:2],d['m']['pulses'])
  sys.exit(0 if ok else 1)
finally: p.terminate()
