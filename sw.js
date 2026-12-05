const VERSION="20261206140000";
const CACHE="ws-"+VERSION;
const V="?v="+VERSION;
/* core files must all land in the cache or the install fails: no build may activate half-filled */
const CORE=["index.html","manifest.webmanifest","icon-192.png","icon-512.png",
 "prem/early60.css","prem/early60.js","prem/strings_en.js","prem/prem_data.js","prem/prem60.css","prem/prem60.js",
 "prem/kit60.css","prem/kit60.js","prem/end60.js","prem/sum13.js","prem/mig59.js","prem/ma3b.js","prem/p3.js","prem/nuc65.js","prem/res71.js","prem/battle73.js","prem/setup73.js","prem/ui70.css","prem/ui70.js","prem/un80.js",
 "map3/map3.js","map3/dossier3.js","map3/fix3.js"];
/* scripts and stylesheets are requested by the page with ?v=<build>, so a stale copy cannot be served: the URL only exists in this build's cache */
const STAMPED=CORE.filter(f=>/\.(js|css)$/.test(f)).map(f=>f+V);
/* pictures are best effort: a missing one must not block the build */
const OPTIONAL=["assets/relief_bg.jpg"];
for(let i=1;i<=11;i++)OPTIONAL.push("assets/prem/leader"+i+".webp");

function pre(urls){return caches.open(CACHE).then(c=>Promise.all(urls.map(u=>c.add(new Request(u,{cache:"no-cache"})))))}

/* a first install takes over at once; an update waits for the page's Update prompt, because taking over under a running page would leave that page on its old scripts while every new request came from the new cache */
self.addEventListener("install",e=>{
 e.waitUntil(
  pre(CORE.concat(STAMPED))
   .then(()=>pre(OPTIONAL).catch(()=>0))
   .then(()=>self.clients.matchAll({type:"window"}))
   .then(cs=>{if(!cs.some(c=>c.controller))return self.skipWaiting()})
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
 if(stamped){ /* a versioned script or stylesheet: this build's cache only, a miss is a hard failure */
  e.respondWith(caches.open(CACHE).then(c=>c.match(r,{ignoreSearch:false})).then(m=>{
   if(m)return m;
   console.warn("sw: "+u.pathname+" is not in build "+VERSION+" (asked with v="+stamped+")");
   return new Response("/* not in build "+VERSION+" */",{status:504,statusText:"not in this build",headers:{"Content-Type":"text/javascript"}});
  }));
  return;
 }
 const page=r.mode==="navigate"||u.pathname.endsWith("/")||u.pathname.endsWith("/index.html");
 if(page){ /* the page comes from the same versioned cache as its scripts, so HTML and scripts cannot be two different builds */
  e.respondWith(caches.open(CACHE).then(c=>c.match("index.html",{ignoreSearch:true})).then(m=>m||fetch(r).then(res=>{
   if(res&&res.ok){const cp=res.clone();caches.open(CACHE).then(c2=>c2.put("index.html",cp))}
   return res;
  })).catch(()=>fetch(r)));
  return;
 }
 e.respondWith(caches.match(r,{ignoreSearch:false}).then(m=>m||fetch(r).then(res=>{
  if(res&&res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp))}
  return res;
 })));
});
