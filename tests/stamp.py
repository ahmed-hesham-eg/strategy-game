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
w=io.open(sw,encoding='utf-8').read()
w=re.sub(r'const VERSION="\d+"','const VERSION="%s"'%new,w,count=1)
io.open(sw,'w',encoding='utf-8').write(w)
print('index.html BUILD50 and sw.js VERSION set to',new)
print('stamped script tags:',len(re.findall(r'<script src="[^"]+\?v=\d+"',s)))
print('stamped stylesheet links:',len(re.findall(r'<link rel="stylesheet" href="[^"]+\?v=\d+"',s)))

# the build also lives inside each shipped script, so a server that hands back the previous
# build's bytes under the current stamped URL is visible to the gate instead of silent
SCRIPTS=['prem/early60.js','map3/map3.js','map3/dossier3.js','map3/fix3.js','prem/p3.js',
         'prem/ui70.js','prem/strings_en.js','prem/prem_data.js','prem/prem60.js','prem/kit60.js','prem/end60.js','prem/sum13.js','prem/mig59.js','prem/nuc65.js','prem/un80.js','prem/ma3b.js','prem/res71.js','prem/battle73.js','prem/setup73.js']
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
