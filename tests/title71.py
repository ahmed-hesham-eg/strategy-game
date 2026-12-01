"""fix71: leader titles follow the government (same table as the tutorial) and masculine-only titles get male names.
Run: GAME=/path/to/index.html python3 tests/title71.py   Exit code 1 and FAIL lines if any listed country disagrees."""
import os,re,sys,json,time
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from cdp import B
GAME=os.environ.get('GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','index.html'))
EXPECT={'USA':'President','CAN':'Prime Minister','MEX':'President','BRA':'President','ARG':'President','COL':'President','CHL':'President','PER':'President','VEN':'President',
'GBR':'Prime Minister','FRA':'President','DEU':'Chancellor','ITA':'Prime Minister','ESP':'Prime Minister','NLD':'Prime Minister','BEL':'Prime Minister','SWE':'Prime Minister','NOR':'Prime Minister','DNK':'Prime Minister','POL':'President','UKR':'President','GRC':'Prime Minister','PRT':'Prime Minister','AUT':'Chancellor','CHE':'President','IRL':'Prime Minister',
'RUS':'President','TUR':'President','CHN':'President','JPN':'Prime Minister','IND':'Prime Minister','PAK':'Prime Minister','KOR':'President','IDN':'President','THA':'Prime Minister','VNM':'General Secretary','PRK':'Supreme Leader','IRN':'Supreme Leader','ISR':'Prime Minister','SAU':'King','JOR':'King','ARE':'Emir','QAT':'Emir','KWT':'Emir','OMN':'Sultan','MAR':'King','EGY':'President','NGA':'President','ZAF':'President','ETH':'Prime Minister','KEN':'President','AUS':'Prime Minister','NZL':'Prime Minister','CUB':'President','BLR':'Strongman President','AFG':'Supreme Leader','LAO':'President','FIN':'President','ROU':'President'}
MASC=('King','Emir','Sultan','Supreme Leader')
fail=[]
h=open(GAME,encoding='utf-8').read()
a=re.search(r"^const ROLE_ISO26=(\{.*\});$",h,re.M);t=re.search(r"^const ROLE_ISO=(\{.*\});$",h,re.M)
a2=re.search(r"^const ROLE_IDE26=(\{.*\});$",h,re.M);t2=re.search(r"^const ROLE_IDE=(\{.*\});$",h,re.M)
if not(a and t and a.group(1)==t.group(1)):fail.append('leader ROLE_ISO26 and tutorial ROLE_ISO differ')
if not(a2 and t2 and a2.group(1)==t2.group(1)):fail.append('leader ROLE_IDE26 and tutorial ROLE_IDE differ')
b=B(1280,720,1);b.go('file://'+os.path.abspath(GAME),4.5)
r=json.loads(b.ev("JSON.stringify(Object.keys(CD).map(i=>{const L=LEAD26.leader(i);return [i,L.title,L.g,L.name]}))"))
got={i:(t,g,n) for i,t,g,n in r}
for iso,exp in EXPECT.items():
    if iso not in got:fail.append('%s missing'%iso)
    elif got[iso][0]!=exp:fail.append('%s expected %s got %s'%(iso,exp,got[iso][0]))
for iso,(t,g,n) in got.items():
    if t in MASC and g!='m':fail.append('%s %s has non-male name %s'%(iso,t,n))
b.close()
print('checked',len(EXPECT),'countries,',len(got),'leaders')
for f in fail:print('FAIL',f)
print('PASS' if not fail else 'FAILED');sys.exit(1 if fail else 0)
