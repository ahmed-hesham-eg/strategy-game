/* lane 3 (living map). map3.js
   1) Vignette fix: the old SVG rect #vig22 was fixed at 844x316 map units, so when the viewBox is
      zoomed or the screen is larger it only covered a rectangle. Replace it with an HTML overlay
      that always covers #mapw. */
(function(){
 function fixVig(){
  try{
   var sv=document.getElementById('map'),w=document.getElementById('mapw');if(!sv||!w)return;
   var r=sv.querySelector('#vig22');if(r)r.remove();
   var d=sv.querySelector('defs');
   if(!document.getElementById('vig3')){
    var v=document.createElement('div');v.id='vig3';
    v.style.cssText='position:absolute;inset:0;pointer-events:none;z-index:2;background:radial-gradient(ellipse 74% 74% at 50% 46%,rgba(0,0,0,0) 52%,rgba(3,16,31,.40) 100%)';
    w.appendChild(v);
   }
  }catch(e){window.ERR3=''+e}
 }
 var _dm=window.drawMap;
 if(typeof drawMap==='function'){var _d=drawMap;drawMap=function(){var r=_d.apply(this,arguments);fixVig();return r}}
 setInterval(fixVig,1500);fixVig();
})();
