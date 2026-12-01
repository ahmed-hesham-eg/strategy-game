#!/usr/bin/env python3
"""Inject the phase-3 builder-2 modules (src/p3/*.js, in name order) into index.html as one extra <script id="p3">.
Idempotent. Run after every normal build: python3 src/p3/inject.py [path/to/index.html]"""
import re,sys,glob,os
here=os.path.dirname(os.path.abspath(__file__))
path=sys.argv[1] if len(sys.argv)>1 else os.path.join(here,'..','..','index.html')
h=open(path,encoding='utf-8').read()
h=re.sub(r'<script id="p3">.*?</script>\n?','',h,flags=re.S)
if '#(p3t|' not in h:
    h=h.replace('const ISTEST=/^#(','const ISTEST=/^#(p3t|',1) if 'const ISTEST=/^#(' in h else h
h=h.replace("!(S.rdone||[]).length)return {n:'>',t:'Start your first research.'","!(S.rcur||(typeof S.rdone==='number'?S.rdone:(S.rdone||[]).length)))return {n:'>',t:'Start your first research.'")
h=h.replace("Egypt, '+CD.EGY.name+', sits at '+Math.round(S.rel.EGY)+' relations.","'+(function(){var t=null;try{t=relTable(MY).near[0]}catch(e){}return t?'Our nearest neighbour, '+t.name+', sits at '+Math.round(S.rel[t.iso]!=null?S.rel[t.iso]:t.v)+' relations.':''})()+'")
h=h.replace("Sends 5% of your infantry as a show of strength. They come back after the visit.","A show of strength. When the visit ends, relations with this country rise by 8. Your army stays at home at full strength.")
h=h.replace("for:'{patron} is watching what we choose.'}","for:(JSON.stringify(e).indexOf('{patron}')>=0?'{patron} is watching what we choose.':'Other governments will watch how we handle this.')}")
h=h.replace("t:'Decision: '+l+' days left'","t:(function(){var A=false;try{A=window.PREF22&&PREF22.lang==='ar'}catch(e){}var ti='';try{var c=card10(S.scene9);ti=(c&&c.title)||''}catch(e){}if(A){try{if(window.AR4&&AR4.s&&AR4.s[ti])ti=AR4.s[ti]}catch(e){}var d=(l===1?'باقٍ يوم واحد':(l===2?'باقٍ يومان':(l>=3&&l<=10?'باقٍ '+l+' أيام':'باقٍ '+l+' يومًا')));return 'قرار'+(ti?': '+ti:'')+' \u00b7 '+d}return 'Decision: '+(ti?ti+', ':'')+l+' days left'})()")
h=h.replace("Math.round(u.start*Math.pow(s,.9)*Math.pow(armyRel,.8))","Math.round(u.start*(armyRel<1?Math.min(Math.pow(s,.9)*Math.pow(armyRel,.8),c.army/6.5e6):Math.pow(s,.9)*Math.pow(armyRel,.8)))")
_uf="const UF=(function(){const S1=['Al','Bran','Cor','Dal','Em','Fen','Gor','Hal','Ivor','Jas','Kor','Lor','Mal','Nor','Os','Per','Ras','Sal','Tor','Ven','Yar','Zan'],E1=['an','ar','en','ik','im','on','or','os','us','el','id','ak','ir'];const L=[];S1.forEach(function(a){E1.forEach(function(b){L.push(a+b)})});let R=null;return function(iso){if(!R){R={};Object.keys(CD).sort().forEach(function(k,i){R[k]=L[(i*37)%L.length]})}return R[iso]||L[0]}})();\n"
if "const UF=(function(){" not in h:
    h=h.replace("function leader(iso){\n  const h=H('L26'+iso)",_uf+"function leader(iso){\n  const h=H('L26'+iso)",1)
h=h.replace("f=FIRST[((h>>>3)%FIRST.length)]","f=UF(iso)",1)
_o="f=r.f[(h>>>3)%r.f.length],l=r.l[(h>>>7)%r.l.length];"
if _o in h and "P3LS" not in h:
    h=h.replace(_o,"hn=h+((window.P3LS&&window.P3LS[iso])|0),f=r.f[(hn>>>3)%r.f.length],l=r.l[(hn>>>7)%r.l.length];",1)
js=''.join(open(f,encoding='utf-8').read()+'\n' for f in sorted(glob.glob(os.path.join(here,'p3_*.js'))))
assert '</script>' not in js
blk='<script id="p3">\n'+js+'</script>\n'
# deterministic position: directly after the lane4 block (<!--L4-END-->) so window.AR4 exists when p3 loads; else before </body>
j=h.find('<!--L4-END-->')
if j>=0:
    j+=len('<!--L4-END-->')
    if h[j:j+1]=='\n':j+=1
    h=h[:j]+blk+h[j:]
else:
    i=h.rindex('</body>')
    h=h[:i]+blk+h[i:]
open(path,'w',encoding='utf-8').write(h)
print('p3 injected',len(js),'bytes into',path)
