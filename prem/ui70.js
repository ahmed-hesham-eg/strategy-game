/*bld*/window.__B=(window.__B||[]);window.__B.push('ui70.js@20261205160000');/*bld*/
/* UI70 (UI-STABILITY lane): scroll hints + current-screen name for Report a problem. */
(function(){
  var cur='map';
  function name(){
    var el=document.querySelector('#f2 .dlg,#fl .dlg,#f1 .dlg');
    if(!el)return 'map';
    if(el.classList.contains('sheet'))return 'country-sheet';
    var t=el.querySelector('.bn span,.ttl,h2,h3');
    return (t&&t.textContent.trim().slice(0,40))||'window';
  }
  function hint(){
    document.querySelectorAll('.dlg.sheet,.dlg.mdl,.sbody,.scroll').forEach(function(e){
      var more=e.scrollHeight>e.clientHeight+4&&e.scrollTop+e.clientHeight<e.scrollHeight-4;
      e.classList.toggle('ui70-more',!!more);
    });
  }
  document.addEventListener('scroll',hint,true);
  setInterval(function(){cur=name();hint()},500);
  window.UI70={screen:function(){cur=name();return cur}};
})();
