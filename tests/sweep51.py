import sys,time,json
sys.path.insert(0,'/tmp/strategy-game/tests')
from cdp import B
b=B(844,390,1); b.go('file:///tmp/strategy-game/index.html?r=1#x',4.5)
def clk(t): b.ev("(()=>{const e=[...document.querySelectorAll('#menu60 *,#intro60 *,#start *')].filter(x=>x.children.length===0||x.tagName==='BUTTON').find(x=>x.textContent.trim().toLowerCase()==='%s');if(e)e.click()})()"%t)
b.ev("PREF22.lang='ar';lang22()")
clk('new game'); time.sleep(.8); b.ev("document.querySelector('#nm60').value='T'")
clk('begin'); time.sleep(1.5); clk('skip'); time.sleep(1)
b.ev("beginGame('RUS')"); time.sleep(2); b.ev("closeModal();S.hoff=1")
JS="""(()=>{const out=new Set();const roots=[...document.querySelectorAll('.dlg,.mdl,#bl,#nav,#hudl,#hudr,#top,#stat,#newsbar,#hint,#rlegend,#next23')];const seen=new Set();for(const root of roots){const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){const t=n.nodeValue.trim();if(t.length<3||seen.has(n))continue;seen.add(n);if(/[A-Za-z]{3}/.test(t)&&!/[\\u0600-\\u06ff]/.test(t))out.add(t)}[...root.querySelectorAll('input[placeholder]')].forEach(i=>{const p=i.placeholder||i.title;if(p&&/[A-Za-z]{3}/.test(p)&&!/[\\u0600-\\u06ff]/.test(p))out.add('ATTR:'+p)})}return JSON.stringify([...out])})()"""
S=json.loads(open('/tmp/w/screens.json').read()) if len(sys.argv)<2 else [sys.argv[1]]
res={}
BASE=['hostile']
for js in S:
    b.ev("try{closeModal()}catch(e){}");
    r=b.ev("try{"+js+";'ok'}catch(e){'ERR '+e.message}");time.sleep(1.3)
    res[js]=json.loads(b.ev(JS) or '[]'); 
    if r!='ok': res[js].append(r)
base=set()
for k,v in res.items():
    print(k[:50],'=>',json.dumps([x for x in v if x not in BASE],ensure_ascii=False))
b.close()
