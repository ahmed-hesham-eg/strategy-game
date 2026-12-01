#!/usr/bin/env python3
"""usage: shot.py HASH NAME [W H] [wait_s] [extra_js] -> /tmp/p3shots/NAME.png, prints AUDIT/P3T lines from the page"""
import sys,os,json,time,base64,subprocess,urllib.request,websocket
h,name=sys.argv[1],sys.argv[2];W=int(sys.argv[3]) if len(sys.argv)>3 else 844;H=int(sys.argv[4]) if len(sys.argv)>4 else 390
wait=float(sys.argv[5]) if len(sys.argv)>5 else 6;js=sys.argv[6] if len(sys.argv)>6 else ''
F=os.environ.get('F',os.path.expanduser('~/w/strategy-game/index.html'));port=9400+os.getpid()%500
p=subprocess.Popen(['google-chrome','--headless=new','--no-sandbox','--disable-gpu','--hide-scrollbars','--remote-debugging-port=%d'%port,'--allow-file-access-from-files','--user-data-dir=/tmp/p3prof%d'%port,'about:blank'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
try:
  for i in range(60):
    try: tabs=json.load(urllib.request.urlopen('http://127.0.0.1:%d/json'%port));break
    except Exception: time.sleep(.3)
  t=[x for x in tabs if x['type']=='page'][0];ws=websocket.create_connection(t['webSocketDebuggerUrl'],max_size=None);n=[0]
  def cmd(m,**a):
    n[0]+=1;ws.send(json.dumps({'id':n[0],'method':m,'params':a}))
    while True:
      r=json.loads(ws.recv())
      if r.get('id')==n[0]:return r.get('result',r.get('error'))
  cmd('Page.enable');cmd('Emulation.setDeviceMetricsOverride',width=W,height=H,deviceScaleFactor=1,mobile=False)
  cmd('Page.navigate',url='file://%s#%s'%(F,h));time.sleep(wait)
  if js: cmd('Runtime.evaluate',expression=js,awaitPromise=True);time.sleep(float(os.environ.get('XW',1.5)))
  r=cmd('Page.captureScreenshot',format='png');os.makedirs('/tmp/p3shots',exist_ok=True);open('/tmp/p3shots/%s.png'%name,'wb').write(base64.b64decode(r['data']))
  v=cmd('Runtime.evaluate',expression="[...document.querySelectorAll('pre')].map(e=>e.textContent).join('\\n')",returnByValue=True)
  print(str(v.get('result',{}).get('value',''))[:5000])
finally: p.terminate()
