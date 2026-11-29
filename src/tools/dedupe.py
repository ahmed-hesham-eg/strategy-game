import re,sys
v=open('view.js').read()
c2=open('core2.js').read()
names=set(re.findall(r'^function\s+(\w+)',v,re.M))
names_c=set(re.findall(r'^function\s+(\w+)',c2,re.M))
for f in ['app1.js','app2.js','app3.js','view.js','game2.js']:
    names=names_c if f in('view.js','game2.js') else names|names_c
    L=open(f).read().split('\n');out=[];skip=False;n=0
    for ln in L:
        m=re.match(r'function\s+(\w+)',ln)
        if m:
            skip=m.group(1) in names
            if skip:n+=1
        elif skip and not (ln.startswith(' ') or ln.startswith('\t')) :
            skip=False
        if not skip:out.append(ln)
    open(f,'w').write('\n'.join(out));print(f,n)
