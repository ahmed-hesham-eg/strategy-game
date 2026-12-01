/* ---------- batch 2: the Android back button closes the top window first ----------
   One history entry is pushed while any window is open. Back (popstate) closes the top window: the popup first, then the main window. */
(function(){
 let armed=false,skip=0;
 function open2(){return !!(F2&&F2.innerHTML&&F2.style.display!=='none')}
 function open1(){return !!((F1&&F1.innerHTML&&F1.style.display!=='none')||(FL&&FL.innerHTML&&FL.style.display!=='none'))}
 function any(){return open2()||open1()}
 function arm(){if(armed||!any())return;try{history.pushState({win:1},'');armed=true}catch(e){}}
 function disarm(){/* no history.back(): a queued back can land after a new pushState and navigate away. The sentinel stays; a real Back with nothing open disarms it. */}
 window.topWinClose90=function(){if(open2()){closeModal();return 'modal'}if(open1()){closeMain();return 'main'}return ''};
 const _fm=fmodal;fmodal=function(){const r=_fm.apply(this,arguments);arm();return r};
 const _fs=fshow;fshow=function(){const r=_fs.apply(this,arguments);arm();return r};
 const _cm=closeModal;closeModal=function(){const r=_cm.apply(this,arguments);setTimeout(disarm,0);return r};
 const _cM=closeMain;closeMain=function(){const r=_cM.apply(this,arguments);setTimeout(disarm,0);return r};
 window.addEventListener('popstate',function(){
  if(skip>0){skip--;return}
  if(!armed)return;
  armed=false;
  if(any()){window.topWinClose90();if(any())arm()}
  /* nothing open: the back press stands, the sentinel is gone, stay disarmed */
 });
})();
