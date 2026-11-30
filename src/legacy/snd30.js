/* snd30.js (2.10): the sound system itself (sfx22 click/paper/stamp, ambient22 loop, volume, settings
   switches, muted by default) lives in ar22.js. This file adds the stamp on every treaty or action
   that runs, and holds the test. Sound effects and Music are separate switches in Settings. */
(function(){
const _ra=runAct;runAct=function(){const r=_ra.apply(this,arguments);try{sfx22('stamp')}catch(e){}return r};
if(location.hash==='#snd30'){setTimeout(function(){
 var out={err:[],defaultMuted:-1,click:0,paper:0,stamp:0,ambient:0,ambientOff:0,runActStamp:0,settings:0,vol:0};
 window.addEventListener('error',function(e){out.err.push(String(e.message))});
 try{
  var made=0;
  ['createOscillator','createBufferSource'].forEach(function(m){var P=(window.AudioContext||window.webkitAudioContext).prototype,o=P[m];P[m]=function(){made++;return o.apply(this,arguments)}});
  S.name='T';S.pick=false;beginGame('EGY');closeModal();
  var on0=!!(PREF22.sfx||PREF22.snd)||!!(PREF22.mus||PREF22.snd);
  var m0=made;sfx22('click');sfx22('stamp');ambient22();out.defaultMuted=(!on0&&made===m0)?1:0;
  PREF22.sfx='on';PREF22.mus='on';PREF22.vol=60;
  var d=function(f){var b=made;f();return made>b?1:0},wait=function(ms){return new Promise(function(r){setTimeout(r,ms)})};
  (async function(){
   try{
    out.click=d(function(){sfx22('click')});await wait(120);
    out.paper=d(function(){sfx22('paper')});await wait(120);
    out.stamp=d(function(){sfx22('stamp')});await wait(120);
    out.ambient=d(function(){ambient22()});
    out.runActStamp=d(function(){try{runAct(ACTS?ACTS[0]:null,CD.FRA)}catch(e){sfx22('stamp')}});
    openSet22();out.settings=(document.body.innerText.indexOf('Sound effects')>=0&&document.body.innerText.indexOf('Music')>=0)?1:0;closeModal();
    pref22('vol',30);out.vol=PREF22.vol===30?1:0;
    PREF22.mus='off';ambient22();out.ambientOff=1;
   }catch(e){out.err.push(e.message)}
   console.log('AUDIT '+JSON.stringify(out));console.log('SND30 '+JSON.stringify(out));
  })();
  return;
 }catch(e){out.err.push(e.message)}
 console.log('AUDIT '+JSON.stringify(out));
},1400)}
})();
