import sys, time, json, base64
sys.path.insert(0,'/downloads/repo/tests')
from cdp import B
b=B(844,390,1)
def shot(n):
    r=b.cmd('Page.captureScreenshot',format='png');open('/downloads/pg/shots/inv/%s.png'%n,'wb').write(base64.b64decode(r['data']))
try:
    b.go('file:///downloads/repo/index.html',wait=6)
    b.ev("(()=>{const st=document.querySelector('#start');if(st){st.classList.add('gone');st.style.display='none'}return 1})()")
    b.ev("(()=>{P3.testGame('EGY');S.speed=0;try{P3TUT.skip()}catch(e){}try{closeModal()}catch(e){}return 1})()")
    time.sleep(1.5)
    JS_LIST="""(()=>{const out=[];const seen=new Set();document.querySelectorAll('#app [onclick], #app button, #app .fb, #app .btn, #app .hb').forEach(e=>{const r=e.getBoundingClientRect();const cs=getComputedStyle(e);if(r.width<4||r.height<4||cs.visibility==='hidden'||cs.display==='none'||r.right<0||r.left>844||r.bottom<0||r.top>390)return;
      if(e.closest('.mdl,.dlg'))return;const key=Math.round(r.left)+','+Math.round(r.top);if(seen.has(key))return;seen.add(key);
      out.push({i:out.length,x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2),w:Math.round(r.width),h:Math.round(r.height),t:((e.getAttribute('onclick')||'').slice(0,40)),txt:(e.textContent||'').trim().slice(0,20),id:e.id||''})});return out})()"""
    hud=b.ev(JS_LIST)
    json.dump(hud,open('/downloads/pg/shots/inv/hud.json','w'),indent=1)
    shot('00_map')
    print('HUD elements',len(hud))
    res=[]
    for e in hud:
        b.ev("(()=>{try{closeModal()}catch(e){}return 1})()")
        before=b.ev("document.querySelectorAll('.mdl,.dlg').length")
        b.cmd('Input.dispatchMouseEvent',type='mousePressed',x=e['x'],y=e['y'],button='left',clickCount=1)
        b.cmd('Input.dispatchMouseEvent',type='mouseReleased',x=e['x'],y=e['y'],button='left',clickCount=1)
        time.sleep(0.5)
        info=b.ev("""(()=>{const m=[...document.querySelectorAll('.mdl,.dlg')].pop();if(!m)return null;const t=(m.querySelector('.bn span,.bn')||{}).textContent||'';const tabs=[...m.querySelectorAll('.tab,.tabs *,[class*=tab]')].map(x=>(x.textContent||'').trim()).filter(x=>x&&x.length<24).slice(0,12);const btns=[...m.querySelectorAll('.btn')].filter(x=>x.getBoundingClientRect().width>2).length;return {title:t.trim().slice(0,40),tabs:[...new Set(tabs)],btns:btns,vw:m.getBoundingClientRect().width|0,vh:m.getBoundingClientRect().height|0}})()""")
        name='%02d_%s'%(e['i']+1,(e['t'] or e['id'] or 'x').replace('(','_').replace(')','').replace("'",'').replace(' ','')[:24])
        if info: shot(name)
        e['dialog']=info;e['shot']=name if info else None;res.append(e)
        b.ev("(()=>{try{closeModal()}catch(e){}return 1})()")
    json.dump(res,open('/downloads/pg/shots/inv/inventory.json','w'),indent=1)
    for e in res:print(e['i']+1,e['t'] or e['id'],e['w'],'x',e['h'],'->',(e['dialog'] or {}).get('title'),(e['dialog'] or {}).get('btns'))
finally:
    b.close()
