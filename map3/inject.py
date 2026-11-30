#!/usr/bin/env python3
"""Idempotent: adds the lane-3 map files to index.html and sw.js. Run after any rebase that touched either file."""
import re,sys
FILES=['map3/map3.js','map3/dossier3.js','map3/fix3.js']
h=open('index.html').read()
h=re.sub(r'\n?<!--map3-->.*?<!--/map3-->','',h,flags=re.S)
tag='\n<!--map3-->'+''.join('<script src="%s"></script>'%f for f in FILES)+'<!--/map3-->'
i=h.rindex('</body>')
h=h[:i]+tag+'\n'+h[i:]
open('index.html','w').write(h)
s=open('sw.js').read()
m=re.search(r'const FILES=\[(.*?)\];',s)
cur=m.group(1)
for f in FILES:
    if '"%s"'%f not in cur: cur+=',"%s"'%f
s=s.replace(m.group(0),'const FILES=[%s];'%cur)
open('sw.js','w').write(s)
print('ok')
