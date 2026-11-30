from cdp import B
import time,sys,os
res={}
for h in sys.argv[1:]:
    b=B(844,390,1)
    b.go('file://'+os.environ.get('GAME','/downloads/pg/game_tt.html')+'#'+h,2)
    out=''
    for i in range(25):
        time.sleep(2)
        r=b.ev('Array.from(document.querySelectorAll("pre")).map(p=>p.textContent).join("\\n")')
        if r and 'AUDIT' in str(r): out=r;break
    import re
    m=re.search(r'AUDIT (\{.*?\})',str(out))
    print(h,m.group(1)[:900] if m else 'NO AUDIT: '+str(out)[:150],b.logs[:2],flush=True)
    b.close()
