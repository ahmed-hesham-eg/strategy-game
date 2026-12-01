#!/usr/bin/env python3
"""Merge src/lane4/ar/*.tsv (English TAB Arabic per line) into ar4_data.js, then reinject. Idempotent."""
import glob,json,os
here=os.path.dirname(os.path.abspath(__file__));d={}
for f in sorted(glob.glob(here+'/ar/*.tsv')):
    for i,l in enumerate(open(f,encoding='utf-8').read().split('\n')):
        l=l.rstrip('\r')
        if not l.strip() or l.startswith('#'):continue
        p=l.split('\t')
        if len(p)!=2 or not p[0].strip() or not p[1].strip():raise SystemExit('bad line %s:%d'%(f,i+1))
        d[p[0].strip()]=p[1].strip()
open(here+'/ar4_data.js','w',encoding='utf-8').write('window.AR4=window.AR4||{};AR4.s=Object.assign('+json.dumps(d,ensure_ascii=False)+',AR4.s||{});try{window.P3S&&P3S.arInstall&&P3S.arInstall()}catch(e){}\n')
print('strings',len(d))
