#!/usr/bin/env python3
"""Idempotent: adds the lane-2 premium UI files to index.html and sw.js. Run after any rebase that touched either file."""
import re,sys,time
FILES=['prem/strings_en.js','prem/prem_data.js','prem/prem60.js','prem/kit60.js','prem/end60.js','prem/sum13.js']
EXTRA_CACHE=['prem/mig59.js']  # precached by the service worker but loaded on demand (Arabic save migration map)
CSS=['prem/prem60.css','prem/kit60.css','prem/look1.css']
EARLY_CSS=['prem/early60.css']
EARLY_JS=['prem/early60.js']
h=open('index.html').read()
h=re.sub(r'\n?<!--prem60-->.*?<!--/prem60-->','',h,flags=re.S)
h=re.sub(r'\n?<!--early60-->.*?<!--/early60-->','',h,flags=re.S)
etag='\n<!--early60-->'+''.join('<link rel="stylesheet" href="%s">'%c for c in EARLY_CSS)+''.join('<script src="%s"></script>'%f for f in EARLY_JS)+'<!--/early60-->'
h=h.replace('</head>',etag+'\n</head>',1)
tag='\n<!--prem60-->'+''.join('<link rel="stylesheet" href="%s">'%c for c in CSS)+''.join('<script src="%s"></script>'%f for f in FILES)+'<!--/prem60-->'
i=h.rindex('</body>')
h=h[:i]+tag+'\n'+h[i:]
open('index.html','w').write(h)
s=open('sw.js').read()
m=re.search(r'const FILES=\[(.*?)\];',s)
cur=m.group(1)
for f in FILES+CSS+EARLY_CSS+EARLY_JS+EXTRA_CACHE:
    if '"%s"'%f not in cur: cur+=',"%s"'%f
s=s.replace(m.group(0),'const FILES=[%s];'%cur)
if '--bump' in sys.argv:
    s=re.sub(r'const VERSION="\d+"','const VERSION="%s"'%time.strftime('%Y%m%d%H%M%S'),s)
open('sw.js','w').write(s)
print('ok')
