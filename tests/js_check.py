#!/usr/bin/env python3
# Extract EVERY <script ...>...</script> block (attribute-aware) and node --check each.
import re, subprocess, sys
src = open(sys.argv[1] if len(sys.argv)>1 else 'index.html', encoding='utf-8').read()
blocks=[];i=0
while True:
    m=re.search(r'<script[^>]*>',src[i:])
    if not m: break
    s=i+m.end(); e=src.find('</script>',s)
    if e<0: break
    tag=src[i+m.start():i+m.end()]
    if 'src=' not in tag: blocks.append((src[:i+m.start()].count('\n')+1,src[s:e]))
    i=e+9
bad=0
for ln,b in blocks:
    open('/tmp/jscheck.js','w',encoding='utf-8').write(b)
    r=subprocess.run(['node','--check','/tmp/jscheck.js'],capture_output=True,text=True)
    if r.returncode!=0:
        bad+=1; print('BLOCK at html line',ln,'FAILS'); print(r.stderr[:400])
print(('ALL %d BLOCKS PARSE OK'%len(blocks)) if not bad else 'FAILURES: %d'%bad)
sys.exit(1 if bad else 0)
