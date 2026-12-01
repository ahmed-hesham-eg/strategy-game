#!/usr/bin/env python3
"""Idempotent: put src/lane4/art4.js into index.html as one extra script before </body>. Run after the normal build.
Batch 1 (English-only): the Arabic layer (ar4_data.js, ar4.js) is gone; a tiny AR4 stub keeps old guarded lookups harmless."""
import os,re
here=os.path.dirname(os.path.abspath(__file__));root=os.path.join(here,'..','..')
p=os.path.join(root,'index.html');h=open(p,encoding='utf-8').read()
js='window.AR4=window.AR4||{s:{},n:{}};\n'+''.join(open(os.path.join(here,f),encoding='utf-8').read()+'\n' for f in ['art4.js'] if os.path.exists(os.path.join(here,f)))
a,b='<!--L4-BEGIN--><script>','</script><!--L4-END-->'
h=re.sub(re.escape('<!--L4-BEGIN-->')+r'.*?'+re.escape('<!--L4-END-->'),'',h,flags=re.S)
i=h.rfind('</body>')
h=h[:i]+a+js+b+h[i:]
open(p,'w',encoding='utf-8').write(h);print('injected',len(js))
