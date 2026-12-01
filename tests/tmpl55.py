import re,glob,json
fs=[f for f in glob.glob('/tmp/strategy-game/src/**/*.js',recursive=True) if not re.search(r'/ar4\.js|/ar22\.js|lane4/|/art4|_data|unl22|/audit|/tests|lead26|symart|/art\.js|data_events',f)]
CALLS=r'\b(popup|infoModal|note|toast|wnews|mailAdd10|addMail\w*|news\w*|logC\w*)\('
def bal(t,i):
    d=0;q=None;j=i
    while j<len(t):
        c=t[j]
        if q:
            if c=='\\': j+=1
            elif c==q: q=None
        else:
            if c in '\'"`': q=c
            elif c in '([{': d+=1
            elif c in ')]}':
                d-=1
                if d==0: return t[i+1:j]
        j+=1
    return None
def split(s,sep):
    out=[];d=0;q=None;cur='';k=0
    while k<len(s):
        c=s[k]
        if q:
            cur+=c
            if c=='\\': cur+=s[k+1];k+=1
            elif c==q:q=None
        else:
            if c in '\'"`': q=c;cur+=c
            elif c in '([{': d+=1;cur+=c
            elif c in ')]}': d-=1;cur+=c
            elif c==sep and d==0: out.append(cur);cur=''
            else: cur+=c
        k+=1
    out.append(cur);return out
def build(a):
    ps=split(a,'+');r='';lit=False
    for p in ps:
        p=p.strip()
        m=re.fullmatch(r"'((?:[^'\\]|\\.)*)'|\"((?:[^\"\\]|\\.)*)\"",p,re.S)
        if m: r+=re.sub(r'\\(.)',r'\1',m.group(1) if m.group(1) is not None else m.group(2));lit=True
        else: r+='12'
    return r if lit else None
res={}
for f in fs:
    t=open(f,errors='ignore').read()
    for m in re.finditer(CALLS,t):
        a=bal(t,m.end()-1)
        if a is None: continue
        for arg in split(a,',')[:3]:
            s=build(arg)
            if s and re.search(r'[A-Za-z]{3,}',re.sub(r'<[^>]*>','',s)) and len(s)>5: res.setdefault(s,f.split('/')[-1])
json.dump(res,open('/tmp/tmpl55.json','w'),ensure_ascii=False);print(len(res))
