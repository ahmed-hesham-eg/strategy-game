const VERSION="20261211800000";
const CACHE="ws-"+VERSION;
const V="?v="+VERSION;
/* core files must all land in the cache or the install fails: no build may activate half-filled */
const CORE=["index.html","manifest.webmanifest","icon-192.png","icon-512.png",
 "prem/early60.js","map3/map3.js","map3/dossier3.js","map3/fix3.js","prem/p3.js","prem/nuc65.js","prem/res71.js",
 "prem/battle73.js","prem/setup73.js","prem/occ74.js","prem/ui70.js","prem/strings_en.js","prem/prem_data.js","prem/prem60.js",
 "prem/kit60.js","prem/end60.js","prem/sum13.js","prem/ma3b.js","prem/un80.js","prem/early60.css","prem/ui70.css",
 "prem/prem60.css","prem/kit60.css","prem/look1.css","prem/deploy75.css","prem/deploy76.css","prem/mig59.js"
];
/* scripts and stylesheets are requested by the page with ?v=<build>, so a stale copy cannot be served: the URL only exists in this build's cache */
const STAMPED=CORE.filter(f=>/\.(js|css)$/.test(f)).map(f=>f+V);
/* pictures are best effort: a missing one must not block the build */
const OPTIONAL=["assets/relief_bg.jpg","assets/prem/atkground76.webp"];
for(let i=1;i<=11;i++)OPTIONAL.push("assets/prem/leader"+i+".webp");

function pre(urls){return caches.open(CACHE).then(c=>Promise.all(urls.map(u=>c.add(new Request(u,{cache:"no-cache"})))))}

/* refuse to bake a mixed build: if the network handed this install a page from another build,
   fail the install so this worker never activates over a page it cannot serve. The page keeps
   its current worker (or none) instead of being stranded on 504s */
function checkBaked(){
 return caches.open(CACHE).then(c=>c.match("index.html",{ignoreSearch:true})).then(m=>m&&m.text()).then(t=>{
  const m=t&&t.match(/window\.BUILD50='(\d+)'/);
  if(!m||m[1]!==VERSION)throw new Error("mixed build refused: cached page is build "+(m?m[1]:"unknown")+", worker is "+VERSION);
 });
}

/* every install takes over at once: a client poisoned by a mixed build runs a dead page that can never send SKIP_WAITING, so waiting for the page's prompt would strand it. A stamped miss falls back to the network (below), so an old page under a new worker is no longer fatal */
self.addEventListener("install",e=>{
 e.waitUntil(
  pre(CORE.concat(STAMPED))
   .then(()=>pre(OPTIONAL).catch(()=>0))
   .then(checkBaked)
   .then(()=>self.skipWaiting())
 );
});
self.addEventListener("message",e=>{if(e.data&&e.data.type==="SKIP_WAITING")self.skipWaiting()});
self.addEventListener("activate",e=>{
 e.waitUntil(caches.keys()
  .then(ks=>Promise.all(ks.filter(k=>k!==CACHE&&k.indexOf("ws-")===0).map(k=>caches.delete(k))))
  .then(()=>self.clients.claim()));
});
self.addEventListener("fetch",e=>{
 const r=e.request;if(r.method!=="GET")return;
 const u=new URL(r.url);if(u.origin!==location.origin)return;
 const stamped=u.searchParams.get("v");
 if(stamped){ /* a versioned script or stylesheet: this build's cache first, a miss falls back to the network */
  e.respondWith(caches.open(CACHE).then(c=>c.match(r,{ignoreSearch:false})).then(m=>{
   if(m)return m;
   /* a miss means a version-skewed page, not a missing file: fetch it. The query string only versions the cache; the network serves the file itself */
   console.warn("sw: "+u.pathname+" is not in build "+VERSION+" (asked with v="+stamped+"), fetching from network");
   return fetch(r);
  }));
  return;
 }
 const page=r.mode==="navigate"||u.pathname.endsWith("/")||u.pathname.endsWith("/index.html");
 if(page){ /* network first, the cache is only the offline fallback: a page can never be more than one online visit stale, whatever the worker update check does. no-cache revalidates, so the HTTP cache cannot sit between us and the deploy */
  e.respondWith(fetch(r,{cache:"no-cache"}).then(res=>{
   if(res&&res.ok){const cp=res.clone();caches.open(CACHE).then(c2=>c2.put("index.html",cp))}
   return res;
  }).catch(()=>caches.open(CACHE).then(c=>c.match("index.html",{ignoreSearch:true})).then(m=>m||new Response("<h1>Offline</h1>",{status:503,headers:{"Content-Type":"text/html"}}))));
  return;
 }
 e.respondWith(caches.match(r,{ignoreSearch:false}).then(m=>m||fetch(r).then(res=>{
  if(res&&res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp))}
  return res;
 })));
});
