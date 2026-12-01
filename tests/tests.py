from cdp import B
import time,sys,os,json
res={}
for h in sys.argv[1:]:
    b=B(844,390,1)
    b.go('file://'+os.environ.get('GAME','/downloads/pg/game_tt.html')+'#'+h,2)
    if h=='countries':
        ref=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'ref_countries.json')))
        js="(()=>{const ref=%s;const err=[];Object.keys(ref).forEach(i=>{const c=CD[i];if(!c){err.push(i+' missing');return}if(c.cap!==ref[i].cap)err.push(i+' cap: '+c.cap+' != '+ref[i].cap);if(c.flag!==ref[i].flag)err.push(i+' flag drift')});Object.keys(CD).forEach(i=>{if(!ref[i])err.push(i+' not in reference')});const gray=Object.keys(CD).filter(i=>flagInner(CD[i].flag).includes('#888'));if(gray.length)err.push('unrenderable flags: '+gray.join(','));return JSON.stringify({err:err,n:Object.keys(ref).length})})()" % json.dumps(ref,ensure_ascii=False)
        print(h,b.ev(js),b.logs[:2],flush=True)
        b.close()
        continue
    out=''
    for i in range(25):
        time.sleep(2)
        r=b.ev('Array.from(document.querySelectorAll("pre")).map(p=>p.textContent).join("\\n")')
        if r and 'AUDIT' in str(r): out=r;break
    import re
    m=re.search(r'AUDIT (\{.*?\})',str(out))
    print(h,m.group(1)[:900] if m else 'NO AUDIT: '+str(out)[:150],b.logs[:2],flush=True)
    b.close()
