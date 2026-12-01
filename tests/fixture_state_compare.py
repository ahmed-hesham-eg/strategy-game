"""Batch 2 gate: decisions and event state, field by field, baseline build vs this build, on the audit fixtures.
Usage: python3 fixture_state_compare.py BASE_INDEX NEW_INDEX  (paths to index.html)"""
import sys,os,json,time
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault('PORT','9540')
from cdp import B
FIX=os.environ.get('FIX','/downloads/AUDIT/fixtures')
FIELDS=['scene9','inbox10','hist','chron','log','fl10','chain10','fl','day','coins','appr','inbox10.length']
GET="""(()=>{const o={};const f=%s;f.forEach(k=>{if(k.indexOf('.')>0)return;try{o[k]=JSON.parse(JSON.stringify(S[k]===undefined?null:S[k]))}catch(e){o[k]='ERR'}});
o.dec=null;try{o.dec=JSON.parse(JSON.stringify(S.dec||null))}catch(e){}
o.story=null;try{o.story=JSON.parse(JSON.stringify(P3.st().story||null))}catch(e){}
return JSON.stringify(o)})()"""%json.dumps(FIELDS)
def run(index,fx):
    d=json.load(open(os.path.join(FIX,fx)))
    b=B(844,390,1); b.go('file://'+index,3)
    for k,v in d['dump'].items(): b.ev("localStorage.setItem(%s,%s)"%(json.dumps(k),json.dumps(v)))
    b.go('file://'+index,4)
    raw=b.ev("(async()=>{const d=await svLoad();if(!d)return 'null';const S0=d.S||{};const o={};%s.forEach(k=>{try{o[k]=JSON.parse(JSON.stringify(S0[k]===undefined?null:S0[k]))}catch(e){}});window.__d=d;return JSON.stringify(o)})()"%json.dumps(FIELDS[:-1]))
    time.sleep(.5)
    b.ev("(()=>{SV.pending=window.__d;svContinue();return 1})()"); time.sleep(2.5)
    live=b.ev(GET); b.close()
    return json.loads(raw) if raw and raw!='null' else None, json.loads(live)
def diff(a,b,path=''):
    out=[]
    if type(a)!=type(b): return [path+': type %s vs %s'%(type(a).__name__,type(b).__name__)]
    if isinstance(a,dict):
        for k in sorted(set(a)|set(b)):
            if k not in a: out.append(path+'/'+k+': only in B')
            elif k not in b: out.append(path+'/'+k+': only in A')
            else: out+=diff(a[k],b[k],path+'/'+k)
    elif isinstance(a,list):
        if len(a)!=len(b): out.append(path+': len %d vs %d'%(len(a),len(b)))
        for i,(x,y) in enumerate(zip(a,b)): out+=diff(x,y,path+'[%d]'%i)
    elif a!=b: out.append(path+': %r vs %r'%(a,b))
    return out
base,new=sys.argv[1],sys.argv[2]
bad=0
for fx in ['base_ar_d30.json','base_ar_d365.json']:
    rb,lb=run(base,fx); rn,ln=run(new,fx)
    print('==',fx,'saved fields present:',bool(rb),bool(rn))
    nf=0
    import re
    AR=re.compile('[\u0600-\u06FF]')
    for k in lb:
        d=diff(lb[k],ln.get(k)); nf+=1
        st=[x for x in d if not AR.search(x.split(' vs ')[0])]
        tx=len(d)-len(st); bad+=len(st)
        if d: print('  %s: %d text-language diffs (Arabic in baseline, English now), %d STRUCTURAL'%(k,tx,len(st)),st[:3])
    print('  fields compared (live, base vs new):',nf)
    if rn:
        for k in rn:
            d=diff(rn[k],ln.get(k))
            if d: print('  SAVED-vs-LOADED(new)',k,len(d),d[:2])
print('TOTAL STRUCTURAL field diffs base vs new:',bad)
