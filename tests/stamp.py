import io,re,sys,os
new=sys.argv[1] if len(sys.argv)>1 else None
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(root)
idx='index.html'; sw='sw.js'
s=io.open(idx,encoding='utf-8').read()
if new is None:
    m=re.search(r"window\.BUILD50='(\d+)'",s); new=m.group(1)
    print('stamp stays',new)
else:
    s=re.sub(r"window\.BUILD50='\d+'","window.BUILD50='%s'"%new,s,count=1)
# every stamped URL follows the build
s=re.sub(r"\?v=\d+","?v="+new,s)
# stamp bare local scripts and stylesheets that carry no version yet
def js(m):
    u=m.group(1)
    return '<script src="%s?v=%s">'%(u,new) if not u.startswith(('http','//')) else m.group(0)
def css(m):
    u=m.group(1)
    return '<link rel="stylesheet" href="%s?v=%s">'%(u,new) if not u.startswith(('http','//')) else m.group(0)
s=re.sub(r'<script src="([^"?]+\.js)">',js,s)
s=re.sub(r'<link rel="stylesheet" href="([^"?]+\.css)">',css,s)
io.open(idx,'w',encoding='utf-8').write(s)
# CORE comes from the page, not from a typed list: every local script and stylesheet the page
# tags lands in the worker's precache, in page order, plus the non-tag assets below. A reference
# to a file that does not exist, or the same URL tagged twice, fails the build here.
EXTRA=['index.html','manifest.webmanifest','icon-192.png','icon-512.png']
DYNAMIC=['prem/mig59.js']  # loaded on demand by ensureMig59(), never by a tag
refs=re.findall(r'<script src="([^"?]+\.js)(?:\?v=\d+)?">',s)+re.findall(r'<link rel="stylesheet" href="([^"?]+\.css)(?:\?v=\d+)?">',s)
refs=[u for u in refs if not u.startswith(('http','//'))]
dupes=sorted(set(u for u in refs if refs.count(u)>1))
if dupes:
    print('stamp: FAIL the page tags the same URL twice:',dupes); sys.exit(1)
missing=[u for u in refs+EXTRA+DYNAMIC if not os.path.exists(u)]
if missing:
    print('stamp: FAIL the page references files that do not exist:',missing); sys.exit(1)
CORE=EXTRA+refs+DYNAMIC
w=io.open(sw,encoding='utf-8').read()
w=re.sub(r'const VERSION="\d+"','const VERSION="%s"'%new,w,count=1)
body=refs+DYNAMIC
block='const CORE=[%s,\n%s\n];'%(','.join('"%s"'%u for u in EXTRA),',\n'.join(' '+','.join('"%s"'%u for u in body[i:i+7]) for i in range(0,len(body),7)))
w2,n=re.subn(r'const CORE=\[.*?\];',lambda m:block,w,count=1,flags=re.S)
if n!=1:
    print('stamp: FAIL could not find the CORE list in sw.js'); sys.exit(1)
w=w2
io.open(sw,'w',encoding='utf-8').write(w)
print('CORE regenerated from the page:',len(CORE),'entries (%d tagged, %d extra, %d dynamic)'%(len(refs),len(EXTRA),len(DYNAMIC)))
print('index.html BUILD50 and sw.js VERSION set to',new)
print('stamped script tags:',len(re.findall(r'<script src="[^"]+\?v=\d+"',s)))
print('stamped stylesheet links:',len(re.findall(r'<link rel="stylesheet" href="[^"]+\?v=\d+"',s)))

# the build also lives inside each shipped script, so a server that hands back the previous
# build's bytes under the current stamped URL is visible to the gate instead of silent
# one stamp everywhere: every script the worker holds carries the build in its own text
SCRIPTS=[f for f in CORE if f.endswith('.js')]
for f in SCRIPTS:
    try:
        body=io.open(f,encoding='utf-8').read()
    except Exception as e:
        print('missing script',f,e); continue
    body=re.sub(r'^/\*bld\*/.*\n','',body)
    name=f.split('/')[-1]
    body="/*bld*/window.__B=(window.__B||[]);window.__B.push('%s@%s');/*bld*/\n"%(name,new)+body
    io.open(f,'w',encoding='utf-8').write(body)
print('build string written into',len(SCRIPTS),'scripts')
