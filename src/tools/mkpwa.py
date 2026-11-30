import re,time,json,os
from PIL import Image,ImageDraw,ImageFilter
out='/downloads/pwa'
ver=time.strftime('%Y%m%d%H%M%S')
h=open('game.html').read()
head='''<link rel="manifest" href="manifest.webmanifest"><meta name="theme-color" content="#0d2a4a"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="World Strategy"><link rel="icon" href="icon-192.png"><link rel="apple-touch-icon" href="icon-192.png">'''
h=h.replace('<title>',head+'<title>',1)
reg='''<script>
(function(){if(!('serviceWorker' in navigator))return;
var prompted=false;
function ui(w){if(prompted||!w)return;prompted=true;
 var d=document.createElement('div');d.id='updbar';d.style.cssText='position:fixed;left:50%;bottom:62px;transform:translateX(-50%);z-index:99999;background:#1f4f5c;color:#fff;border:2px solid #d8b24a;border-radius:10px;padding:8px 12px;font:13px Georgia,serif;display:flex;gap:10px;align-items:center;max-width:calc(100% - 20px);box-shadow:0 4px 14px rgba(0,0,0,.5)';
 d.innerHTML='<span>A new version of the game is ready.</span>';
 function b(t,c,f){var x=document.createElement('button');x.textContent=t;x.style.cssText='font:bold 13px Georgia,serif;padding:6px 14px;border-radius:7px;border:1px solid #6a4a10;background:'+c+';color:#2a1a00;min-height:32px';x.onclick=f;d.appendChild(x)}
 b('Update','#f2c24a',function(){try{if(window.svSave)svSave()}catch(e){}d.firstChild.textContent='Updating...';w.postMessage({type:'SKIP_WAITING'});setTimeout(function(){location.reload()},4000)});
 b('Later','#cfd6dc',function(){d.remove();prompted=false;later=true});
 document.body.appendChild(d)}
var later=false,reloading=false;
navigator.serviceWorker.addEventListener('controllerchange',function(){if(reloading)return;reloading=true;try{if(window.svSave)svSave()}catch(e){}location.reload()});
window.addEventListener('load',function(){
 navigator.serviceWorker.register('sw.js').then(function(reg){
  if(reg.waiting&&navigator.serviceWorker.controller)ui(reg.waiting);
  function check(){try{reg.update()}catch(e){}}
  check();document.addEventListener('visibilitychange',function(){if(!document.hidden){check();if(reg.waiting&&navigator.serviceWorker.controller&&!prompted)ui(reg.waiting)}});setInterval(check,3600000);
  reg.addEventListener('updatefound',function(){var w=reg.installing;if(!w)return;w.addEventListener('statechange',function(){
   if(w.state==='installed'&&navigator.serviceWorker.controller)ui(w)})});
 }).catch(function(){})})})();
</script>'''
h=h.replace('</body>',reg+'</body>',1)
open(out+'/index.html','w').write(h)
json.dump({"id":"./","name":"World Strategy","short_name":"World Strategy","description":"Trade, research, build an army and take the world.","start_url":"./index.html","scope":"./","display":"fullscreen","display_override":["fullscreen","standalone"],"orientation":"landscape","background_color":"#0d2a4a","theme_color":"#0d2a4a","lang":"en","icons":[{"src":"icon-192.png","sizes":"192x192","type":"image/png","purpose":"any maskable"},{"src":"icon-512.png","sizes":"512x512","type":"image/png","purpose":"any maskable"}]},open(out+'/manifest.webmanifest','w'),indent=1)
sw='''const VERSION="%s";
const CACHE="ws-"+VERSION;
const FILES=["./","index.html","manifest.webmanifest","icon-192.png","icon-512.png"];
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:"reload"})))))});
self.addEventListener("message",e=>{if(e.data&&e.data.type==="SKIP_WAITING")self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE&&k.startsWith("ws-")).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET")return;const u=new URL(r.url);if(u.origin!==location.origin)return;
 e.respondWith(caches.match(r,{ignoreSearch:true}).then(m=>m||fetch(r).then(res=>{if(res&&res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp))}return res}).catch(()=>r.mode==="navigate"?caches.match("index.html"):Response.error())))});
'''%ver
open(out+'/sw.js','w').write(sw)

def icon(n,pad):
    S=n*4;im=Image.new('RGB',(S,S),'#0d2a4a');d=ImageDraw.Draw(im)
    for y in range(S):
        t=y/S;d.line([(0,y),(S,y)],fill=(int(13+20*t),int(42+50*t),int(74+60*t)))
    c=S//2;R=int(S*(0.5-pad)*0.82)
    d.ellipse([c-R,c-R,c+R,c+R],fill='#2f7fb8',outline='#f2c24a',width=max(4,S//42))
    for k in (-0.55,0,0.55):
        w=int(R*abs(1-abs(k))*0.0+R*(1-abs(k)*0.6));d.ellipse([c-int(R*0.5*(1-abs(k)*0.8)),c-R,c+int(R*0.5*(1-abs(k)*0.8)),c+R],outline='#bfe0f5',width=max(2,S//110))
    for k in (-0.5,0,0.5):
        y=c+int(R*k);hw=int((R*R-(R*k)**2)**.5);d.line([(c-hw,y),(c+hw,y)],fill='#bfe0f5',width=max(2,S//110))
    # star
    import math
    pts=[]
    r1=R*0.42;r2=r1*0.42
    for i in range(10):
        a=-math.pi/2+i*math.pi/5;r=r1 if i%2==0 else r2;pts.append((c+r*math.cos(a),c+r*math.sin(a)))
    d.polygon(pts,fill='#f2c24a',outline='#7a5a10')
    return im.resize((n,n),Image.LANCZOS)
icon(192,0.12).save(out+'/icon-192.png');icon(512,0.12).save(out+'/icon-512.png')
print(ver,os.path.getsize(out+'/index.html'))
