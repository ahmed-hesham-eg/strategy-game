import re,glob,json
srcs=[f for f in glob.glob('/tmp/strategy-game/src/**/*.js',recursive=True) if not re.search(r'/ar4\.js|/ar22\.js|lane4/|/art4|_data|unl22|/audit|/tests',f)]
lit=re.compile(r"""'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)"|`((?:[^`\\]|\\.)*)`""")
out={}
def add(s,f):
    s=re.sub(r'\\(.)',r'\1',s).replace('&middot;','·').replace('&amp;','&').replace('&nbsp;',' ')
    s=s.strip()
    if len(s)>=3 and re.search(r'[A-Za-z]{3,}',s) and not re.search(r'^[a-z0-9_.#\-:\[\]()=,;{}/ ]+$',s) or re.fullmatch(r'[A-Z][a-z]+( [a-z]+)*',s):
        if len(s)<400 and not s.startswith(('http','data:','M0','<svg')): out.setdefault(s,f)
for f in srcs:
    t=open(f,errors='ignore').read()
    for m in lit.finditer(t):
        s=m.group(1) or m.group(2) or m.group(3) or ''
        if '<' in s:
            for part in re.split(r'<[^>]*>',re.sub(r'\$\{[^}]*\}','',s)): add(part,f)
            for a in re.findall(r'(?:title|placeholder|aria-label)="([^"]+)"',s): add(a,f)
        else: add(re.sub(r'\$\{[^}]*\}','',s),f)
json.dump(out,open('/tmp/lits55.json','w'),ensure_ascii=False)
print(len(out))
