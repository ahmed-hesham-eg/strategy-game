<<<<<<< HEAD
const VERSION="20261202200747";
=======
const VERSION="20261202200514";
>>>>>>> dcb7fff (M8 victory, stock list, space flow)
const CACHE="ws-"+VERSION;
const FILES=["./","assets/prem/leader1.webp","assets/prem/leader2.webp","assets/prem/leader3.webp","assets/prem/leader4.webp","assets/prem/leader5.webp","assets/prem/leader6.webp","assets/prem/leader7.webp","assets/prem/leader8.webp","assets/prem/leader9.webp","assets/prem/leader10.webp","assets/prem/leader11.webp","index.html","manifest.webmanifest","icon-192.png","icon-512.png","prem/prem_data.js","prem/prem60.js","prem/prem60.css","prem/kit60.js","prem/kit60.css","prem/end60.js","map3/map3.js","map3/dossier3.js","map3/fix3.js","prem/early60.css","prem/early60.js","prem/strings_en.js","prem/mig59.js","prem/ui70.css","prem/ui70.js"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.all(FILES.map(f=>c.add(new Request(f,{cache:"reload"})).catch(()=>0)))))});
self.addEventListener("message",e=>{if(e.data&&e.data.type==="SKIP_WAITING")self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE&&k.startsWith("ws-")).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET")return;const u=new URL(r.url);if(u.origin!==location.origin)return;
 const nf=r.mode==="navigate"||u.pathname.endsWith("/sw.js")||u.pathname.endsWith("/index.html")||u.pathname==="/";
 if(nf){e.respondWith(fetch(r,{cache:"no-cache"}).then(res=>{if(res&&res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match("index.html"))));return}
 e.respondWith(caches.match(r,{ignoreSearch:true}).then(m=>m||fetch(r).then(res=>{if(res&&res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp))}return res}).catch(()=>r.mode==="navigate"?caches.match("index.html"):Response.error())))});
