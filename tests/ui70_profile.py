#!/usr/bin/env python3
"""UI70 profiler: per-screen open time, long tasks, frame time, scroll audit. usage: ui70_profile.py OUT.json [W H] [throttle]"""
import sys,time,json,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from cdp import B
GAME=os.environ.get('GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','index.html'))
out=sys.argv[1]; W=int(sys.argv[2]) if len(sys.argv)>2 else 740; H=int(sys.argv[3]) if len(sys.argv)>3 else 360; TH=float(sys.argv[4]) if len(sys.argv)>4 else 4
SHOTS=os.environ.get('SHOTS')
screens=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'sweep51_screens.json')))
b=B(W,H,1); b.go('file://'+os.path.abspath(GAME)+'?r=9#x',4.5)
def clk(t): b.ev("(()=>{const e=[...document.querySelectorAll('#menu60 *,#intro60 *,#start *')].filter(x=>x.children.length===0||x.tagName==='BUTTON').find(x=>x.textContent.trim().toLowerCase()==='%s');if(e)e.click()})()"%t)
clk('new game'); time.sleep(.8); b.ev("document.querySelector('#nm60')&&(document.querySelector('#nm60').value='T')")
clk('begin'); time.sleep(1.5); clk('skip'); time.sleep(1.5)
b.ev("S.pick&&beginGame('FRA')");time.sleep(2.5);b.ev("closeModal();closeModal();setSpeed(0)")
b.cmd('Emulation.setCPUThrottlingRate',rate=TH)
b.ev("""window.__lt=[];try{new PerformanceObserver(l=>l.getEntries().forEach(e=>__lt.push(e.duration))).observe({entryTypes:['longtask']})}catch(e){}
window.__fr=[];(function f(t){if(window.__p)__fr.push(t-window.__p);window.__p=t;requestAnimationFrame(f)})(0);""")
AUDIT="""(()=>{const vh=innerHeight,vw=innerWidth,r=[];const all=[...document.querySelectorAll('body *')].filter(e=>{const s=getComputedStyle(e);return s.display!=='none'&&s.visibility!=='hidden'});
const sc=all.filter(e=>{const s=getComputedStyle(e);return /(auto|scroll)/.test(s.overflowY)&&e.scrollHeight>e.clientHeight+2&&e.clientHeight>0});
const noContain=sc.filter(e=>getComputedStyle(e).overscrollBehaviorY==='auto').length;
let nested=0;sc.forEach(e=>{if(sc.some(o=>o!==e&&o.contains(e)))nested++});
const hs=all.filter(e=>{const s=getComputedStyle(e);return /(auto|scroll)/.test(s.overflowX)&&e.scrollWidth>e.clientWidth+2&&e.clientWidth>0}).length;
const tall=all.filter(e=>{const s=getComputedStyle(e);if(s.position!=='absolute'&&s.position!=='fixed')return false;const b=e.getBoundingClientRect();return b.height>vh*0.9+1&&b.width<vw*0.99&&b.width>100&&b.height<vh*2}).map(e=>(e.id||e.className||e.tagName)+':'+Math.round(e.getBoundingClientRect().height)).slice(0,5);
const small=all.filter(e=>{const t=e.tagName==='BUTTON'||(e.onclick&&e.className&&/btn|x|close/.test(String(e.className)));if(!t)return false;const b=e.getBoundingClientRect();return b.width>0&&(b.height<44||b.width<44)}).length;
return {nodes:document.getElementsByTagName('*').length,scrollers:sc.length,noContain,nested,hscroll:hs,tall,small,heap:performance.memory?Math.round(performance.memory.usedJSHeapSize/1e6):0}})()"""
res=[]
for i,s in enumerate(screens):
    b.ev("window.__lt=[];window.__fr=[]")
    t0=b.ev("(()=>{const t=performance.now();try{%s}catch(e){return -1}return performance.now()-t})()"%s)
    time.sleep(.9)
    a=b.ev(AUDIT) or {}
    lt=b.ev("__lt.slice()") or []; fr=b.ev("__fr.slice()") or []
    fr.sort(); p95=fr[int(len(fr)*.95)] if fr else 0
    res.append(dict(screen=s,open_ms=round(t0 or 0,1),long_tasks=len(lt),max_long=round(max(lt),1) if lt else 0,frame_p95=round(p95,1),**a))
    if SHOTS: b.cmd('Page.captureScreenshot',format='png'); 
    b.ev("for(let k=0;k<4;k++){try{closeModal()}catch(e){}};try{closeSheet&&closeSheet()}catch(e){}")
    time.sleep(.2)
json.dump(dict(viewport=[W,H],throttle=TH,errors=b.logs,results=res),open(out,'w'),indent=1)
bad=[r for r in res if r['open_ms']>150 or r['max_long']>50]
print('screens',len(res),'slow',len(bad),'errors',len(b.logs))
for r in sorted(res,key=lambda r:-r['open_ms'])[:12]: print(r['open_ms'],r['max_long'],r['frame_p95'],r['noContain'],r['nested'],r['hscroll'],r['tall'],r['screen'])
b.close()
