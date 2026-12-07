/*bld*/window.__B=(window.__B||[]);window.__B.push('early60.js@20261207940000');/*bld*/
/* early60.js: cold-load polish that must run before first paint.
   1. Language is English only. A saved 'ar' preference is migrated to 'en' so
      old saves and old devices never boot into Arabic again.
   2. Preload the title art so it starts downloading during script parsing, not after. */
(function(){try{
  var p=JSON.parse(localStorage.getItem('ws_pref')||'{}');
  if(p.lang!=='en'){p.lang='en';try{localStorage.setItem('ws_pref',JSON.stringify(p))}catch(e){}}
  var l=document.createElement('link');l.rel='preload';l.as='image';l.href='assets/prem/menu_bg.webp';document.head.appendChild(l)
}catch(e){}})();
