/* early60.js (fix65): cold-load polish that must run before first paint.
   1. Arabic players: apply the document classes and font stack immediately, so the first frame already uses the Arabic display font instead of falling back to a Latin serif for seconds (lang22 re-applies the same classes later; this just closes the gap).
   2. Preload the title art so it starts downloading during script parsing, not after. */
(function(){try{
  var p=JSON.parse(localStorage.getItem('ws_pref')||'{}');
  /* fix73: first visit with no saved language on an Arabic browser starts in Arabic. A saved pref (ar or en) always wins. Written through the normal ws_pref key so every later reader (PREF22, lang22, settings) sees a plain 'ar'. */
  /* FIX53be: Arabic-first. No saved language means Arabic whatever the browser locale is (a saved ar or en still wins, so a visitor who picks English keeps it). */
  if(p.lang===undefined||p.lang===null||p.lang===''){p.lang='ar';try{localStorage.setItem('ws_pref',JSON.stringify(p))}catch(e){}}
  if(p.lang==='ar'){var d=document.documentElement;d.classList.add('ar','arfont');d.lang='ar';
    var s=document.createElement('style');s.id='arfont60';
    s.textContent='html.ar,html.ar *{font-family:Noto Naskh Arabic,Amiri,Scheherazade New,Geeza Pro,Traditional Arabic,Tahoma,serif!important}';
    document.head.appendChild(s)}
  var l=document.createElement('link');l.rel='preload';l.as='image';l.href='assets/prem/menu_bg.webp';document.head.appendChild(l)
}catch(e){}})();
