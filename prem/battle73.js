/*bld*/window.__B=(window.__B||[]);window.__B.push('battle73.js@20261206250100');/*bld*/
/* MA 3 parity: the BATTLE screen, the 2.5 seconds between an army arriving and the result.
   Lane ma3-battle, base a1b59e7 (the setup package head). Decision 79 in DECISIONS.md.

   The recording does not contain a battle screen at all: the evidence log says in as many words that no
   combat animation appears in the 157 frames, so the shape of this screen is OURS and is named ours.

   What it may show is fixed by the result screen, which is already built and passed: this screen plays
   before it, prints only figures the result screen also holds, and hands over to it. It reads its numbers
   from the same place the result screen reads them (S.war.last: att, def, lost, win), so the two screens
   cannot disagree, and it prints no per-type defender counts: the engine keeps a defender as one power
   number and any per-type breakdown mid-fight would be invented twice over.
   Numbers on it: your attack force (att), their defence (def), and the strength you lose (sum over the
   lost counts of count x that type's power), which is exactly the sum of the result screen's own red
   numbers. Nothing else.
   2.5s, a tap anywhere skips it, and reduced motion plays no card at all: the result screen opens directly. */
(function(){
if(window.BAT73)return;window.BAT73=1;
var R0=window.RES71;
if(!R0||typeof R0.build!=='function'){console.log('battle73: RES71 missing');return}
var B0=R0.build;
var DUR=2500;

try{
 var st=document.createElement('style');st.id='b73css';st.textContent=[
  '#b73ov{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:6px;box-sizing:border-box;background:rgba(20,16,8,.55)}',
  '#b73{box-sizing:border-box;width:min(520px,calc(100% - 8px));background:linear-gradient(#f3e8cc,#e0cd9c);border:3px solid #8a6b22;border-radius:8px;box-shadow:0 6px 18px rgba(0,0,0,.45);padding:10px 12px 12px;display:flex;flex-direction:column;gap:7px;font-family:system-ui,-apple-system,sans-serif}',
  '#b73 .b73hd{display:flex;align-items:center;gap:6px;font:800 13px/1.15 system-ui,-apple-system,sans-serif;color:#3a2c12}',
  '#b73 .b73side{flex:1 1 0;min-width:0;display:flex;align-items:center;gap:5px;font:700 12px/1.2 system-ui,-apple-system,sans-serif}',
  '#b73 .b73side.r{justify-content:flex-end;text-align:right}',
  '#b73 .b73side span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
  '#b73 .b73bar{height:16px;border-radius:9px;background:#1f5f5f;border:2px solid #0f3a3a;overflow:hidden}',
  '#b73 .b73bar i{display:block;height:100%;width:0;background:linear-gradient(#4ccf5a,#2a8a3a);transition:width '+DUR+'ms linear}',
  '#b73 .b73num{display:flex;justify-content:space-between;font:700 12px/1.2 system-ui,-apple-system,sans-serif;color:#3a2c12}',
  '#b73 .b73cap{font:600 10.5px/1.2 system-ui,-apple-system,sans-serif;color:#5a4520;text-align:center}',
  '#b73 .b73line{font:600 11.5px/1.2 system-ui,-apple-system,sans-serif;color:#5a4520;text-align:center;min-height:14px}',
  'body.b73dim #pz33,body.b73dim #pz50,body.b73dim #bot{visibility:hidden!important}',
  '#b73 .b73skip{font:400 10px/1.2 system-ui,-apple-system,sans-serif;opacity:.6;text-align:center}'
 ].join('');document.head.appendChild(st)
}catch(e){}

/* the two figures this screen is allowed to print, read from the same record the result screen reads */
function nums(it){
 var L=(S.war&&S.war.last)||{};
 var att=Math.round(L.att||0),def=Math.round(L.def||0),lost=0;
 UNITS.forEach(function(u){lost+=((L.lost&&L.lost[u.id])||0)*(u.pw||0)});
 return {iso:(it&&it.iso)||'',att:att,def:def,lost:Math.round(lost),win:!!L.win};
}
/* exact figures, thousands-separated: the card must print the same number the result screen holds, not a
   rounded 1.5M, or the two screens disagree the moment anyone reads them side by side */
function money(n){try{return fc(n)}catch(e){try{return Number(n).toLocaleString('en-US')}catch(x){return String(n)}}}
function nm(iso){try{return (CD[iso]&&CD[iso].name)||iso}catch(e){return iso}}
function fl(iso,w,h){try{return flag(iso,w||26,h||17)}catch(e){return ''}}

function cardHTML(n){
 var p=(n.att+n.def)>0?Math.round(n.att/(n.att+n.def)*100):50;
 return '<div id="b73ov" data-keep="1"><div id="b73">'
  +'<div class="b73hd"><div class="b73side">'+fl(MY)+'<span>'+nm(MY)+'</span></div><b style="flex:none;opacity:.7">VS</b>'
  +'<div class="b73side r"><span>'+nm(n.iso)+'</span>'+fl(n.iso)+'</div></div>'
  +'<div class="b73bar"><i id="b73fill" data-p="'+p+'"></i></div>'
  +'<div class="b73num"><span>Your force <b id="b73att">'+money(n.att)+'</b></span><span>Their defence <b id="b73def">'+money(n.def)+'</b></span></div>'
  +'<div class="b73cap" id="b73cap">Strength: yours '+p+'% of the two forces, theirs '+(100-p)+'%</div>'
  +'<div class="b73line" id="b73line">Fighting at '+nm(n.iso)+'... strength lost <b id="b73lost">'+money(n.lost)+'</b></div>'
  +'<div class="b73skip">Tap to skip</div>'
  +'</div></div>';
}

function whenFree(fn){
 var mom=document.getElementById('l4mom');
 if(!mom)return fn();
 var done=false,mo=null,tm=null;
 function go(){if(done)return;done=true;if(tm)clearTimeout(tm);try{if(mo)mo.disconnect()}catch(e){}fn()}
 try{mo=new MutationObserver(function(){if(!document.getElementById('l4mom'))go()});mo.observe(document.body,{childList:true,subtree:true})}catch(e){}
 tm=setTimeout(go,9000);
}

function play(n,done){
 whenFree(function(){
  var f=document.getElementById('f2');
  if(!f)return done();
  try{f.innerHTML=cardHTML(n);f.style.display='block'}catch(e){return done()}
  /* for these 2.5 seconds the card owns the screen: the paused cue, the pause pill and the bottom HUD are
     not telling the player to press anything behind it, and they come back the moment it hands over. */
  try{document.body.classList.add('b73dim')}catch(e){}
  var ov=document.getElementById('b73ov'),bar=document.getElementById('b73fill'),ended=false,tm=null;
  function end(){
   if(ended)return;ended=true;
   if(tm)clearTimeout(tm);
   try{if(ov)ov.remove()}catch(e){}
   try{document.body.classList.remove('b73dim')}catch(e){}
   try{document.getElementById('f2').innerHTML=''}catch(e){}
   try{done()}catch(e){console.log('battle73 done',e)}
  }
  /* the fill animates on the transition; a frame later so the browser sees the change */
  try{requestAnimationFrame(function(){if(bar)bar.style.width=(bar.getAttribute('data-p')||'50')+'%'})}catch(e){if(bar)bar.style.width=(bar.getAttribute('data-p')||'50')+'%'}
  window.__b73end=end;
  tm=setTimeout(end,DUR);
  if(ov)ov.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();end()},true);
  if(ov)ov.addEventListener('touchstart',function(e){e.preventDefault();e.stopPropagation();end()},{passive:false,capture:true});
 });
}

function shouldPlay(){
 if(window.BAT73off)return false;
 if(window.BAT73force)return true;   /* the gate's own switch: the page harness turns animations off */
 try{if(/^#p3t7[12]/.test(location.hash))return false}catch(e){}
 try{if(document.documentElement.classList.contains('reduce60'))return false}catch(e){}
 try{if(typeof reduced==='function'&&reduced())return false}catch(e){}
 try{if(S&&S.pick)return false}catch(e){}
 return true;
}

/* the hook res71 calls in build(), after S.res71 is filled and before the result screen opens: this screen
   plays, then the result screen opens. Numbers are read from S.res71 itself, so the two cannot disagree. */
function hold(show){
 if(!shouldPlay())return false;
 var R=S.res71||{};
 var n={iso:R.iso||'',att:Math.round(R.att||0),def:Math.round(R.def||0),lost:0,win:!!R.win};
 (R.mine||[]).forEach(function(x){var u=UNITS.filter(function(q){return q.id===x.id})[0];n.lost+=(x.lost||0)*((u&&u.pw)||0)});
 n.lost=Math.round(n.lost);
 /* capture the result object now. show() reads the S.res71 slot, so if anything empties or replaces the slot
    while the card is up, the slot is put back to this object before show() runs and the handover cannot be
    stranded. A falsy capture means build() never filled it: that is an engine bug, so it fails loudly. */
 var cap=S.res71;
 if(!cap){window.__b73bad='hold() ran with S.res71 empty: build() did not fill it';console.log('battle73: '+window.__b73bad);return false}
 try{play(n,function(){if(S.res71!==cap){window.__b73restored=(window.__b73restored||0)+1;S.res71=cap}show()})}catch(e){console.log('battle73',e);return false}
 return true;
}
window.BAT73={play:play,nums:nums,hold:hold,shouldPlay:shouldPlay,card:cardHTML,DUR:DUR,end:function(){try{if(window.__b73end)window.__b73end()}catch(e){}}};

/* ---------------- gate #p3t73b ----------------
   One battle played for real, and what this screen is allowed to be:
   - the card is up and the result screen is NOT yet in the page while it plays;
   - it prints your force and their defence, and both equal what the result screen ends up holding;
   - the strength it says you lose equals the sum of the result screen's own red numbers;
   - it prints no per-type defender counts, and no unit type name at all;
   - a tap skips it and the result screen opens at once;
   - an untapped run hands over inside the 2.5s plus a margin;
   - reduced motion plays no card at all. */
function battle73Gate(){
 var out={err:[]},sent=false;
 function report(){if(sent)return;sent=true;try{P3.report('#p3t73b',out)}catch(e){}}
 setTimeout(function(){if(!sent){out.timeout=1;report()}},13000);
 function once(send,onCard,onDone){
  try{
   P3.testGame('EGY');var s=document.getElementById('start');if(s){s.style.display='none';s.classList.add('gone')}
   P3.st().tut={i:0,done:1};closeModal();[].forEach.call(document.querySelectorAll('.dlg'),function(d){d.remove()});
   S.hoff=1;S.speed=0;S.p3.story.nextDay=99999;S.d24next=99999;S.calm50=0;S.scene9=null;S.q=[];S.cbok47=1;
   try{if(S.res71)S.res71.done='gate';}catch(e){}
   [].forEach.call(document.querySelectorAll('#r71,#r71ov,#b73,#b73ov'),function(e){try{e.remove()}catch(x){}});
   S.res71=null;
   if(!window.__b73reduce)window.BAT73force=1;else window.BAT73force=0;
   UNITS.forEach(function(u){S.units[u.id]=u.start});AT.iso='VEN';AT.u=send;atGo();
   var it=S.q.filter(function(x){return x.t==='attack'})[0];
   if(!it){out.err.push('no attack queued');return}
   S.q=S.q.filter(function(x){return x!==it});it.left=0;
   var mom=document.getElementById('l4mom');if(mom){mom.click();mom.remove()}
   resolveAttack(it);
   onCard();
  }catch(e){out.err.push('threw: '+e)}
 }
 /* the card prints the game's own short numbers (857.5k, 1.2M), so the gate has to read them back the
    way a player reads them, not by stripping the suffix */
 function parseNum(t){var x=String(t||'').replace(/[^0-9.]/g,'');var m=String(t||'').match(/([kKmMbB])\s*$/);var v=parseFloat(x)||0;
  if(m){var c=m[1].toLowerCase();v*=c==='k'?1e3:c==='m'?1e6:1e9}
  return Math.round(v)}
 function numsOf(el){return {att:parseNum((el.querySelector('#b73att')||{}).textContent),def:parseNum((el.querySelector('#b73def')||{}).textContent)}}
 var SEND={inf:120000,tank:9000,apc:6000,can:1200,heli:800,bomb:300};

 /* 1. the card is up, the result is not, and its numbers are the result screen's numbers */
 once(SEND,function(){
  setTimeout(function(){
   try{
    var c=document.getElementById('b73');
    out.card=!!c;out.resultEarly=!!document.getElementById('r71');
    if(!c)out.err.push('the battle screen did not open');
    if(out.resultEarly)out.err.push('the result screen was in the page while the battle screen played');
    if(c){
     var n=numsOf(c);out.cardAtt=n.att;out.cardDef=n.def;
     out.cardLost=parseNum((c.querySelector('#b73lost')||{}).textContent);
     var txt=c.textContent||'';
     out.unitWords=(txt.match(/Infantry|Cannon|Tank|Helicopter|Submarine|Carrier|Bomber|Warship|APC/g)||[]);
     if(out.unitWords.length)out.err.push('the battle screen prints unit types: '+out.unitWords.join(','));
     out.lostText=((c.querySelector('#b73line')||{}).textContent||'');
     /* a tap skips it */
     var ov=document.getElementById('b73ov'),r=ov?ov.getBoundingClientRect():{left:0,top:0,width:0,height:0};
     var x=Math.round(r.left+r.width/2),y=Math.round(r.top+r.height/2);
     window.__t73=Date.now();
     var ev=new MouseEvent('click',{bubbles:true,cancelable:true,clientX:x,clientY:y});
     (ov||c).dispatchEvent(ev);
     setTimeout(function(){
      try{
       out.skipMs=Date.now()-window.__t73;
       out.afterSkip=!!document.getElementById('r71');
       out.cardAfterSkip=!!document.getElementById('b73');
       if(!out.afterSkip)out.err.push('the result screen did not open after a tap on the battle screen');
       if(out.cardAfterSkip)out.err.push('the battle screen stayed up after a tap');
       var R=S.res71||{};
       out.resAtt=R.att;out.resDef=R.def;
       if(out.cardAtt!==R.att)out.err.push('the battle printed your force '+out.cardAtt+' and the result screen holds '+R.att);
       if(out.cardDef!==R.def)out.err.push('the battle printed their defence '+out.cardDef+' and the result screen holds '+R.def);
       var lost=0;(R.mine||[]).forEach(function(x){var u=UNITS.filter(function(q){return q.id===x.id})[0];lost+=(x.lost||0)*((u&&u.pw)||0)});
       out.resLost=Math.round(lost);
       if(out.cardLost!==out.resLost)out.err.push('the battle printed '+out.cardLost+' lost and the result screen adds up to '+out.resLost);
       /* 2. an untapped run hands over inside the duration plus a margin */
       once(SEND,function(){
        var t0=Date.now();out.autoSeen=!!document.getElementById('b73');if(window.__b73bad)out.err.push(window.__b73bad);
        (function wait(){
         if(document.getElementById('r71')){out.autoMs=Date.now()-t0;out.autoOk=out.autoMs<=BAT73.DUR+1500;if(!out.autoOk)out.err.push('the battle screen took '+out.autoMs+'ms to hand over');return chain()}
         if(Date.now()-t0>BAT73.DUR+6000){out.autoTrace={card:!!document.getElementById('b73'),r71:!!document.getElementById('r71'),res:S.res71?1:0};out.err.push('the battle screen never handed over (card at start: '+out.autoSeen+')');return chain()}
         setTimeout(wait,100)})()
       })
      }catch(e){out.err.push('threw: '+e)}
     },250);
    }
   }catch(e){out.err.push('threw: '+e)}
  },300);
 });

 /* 2b. the normal case: a battle starts while the previous result screen is still open, nothing resets
    between them and nobody taps. Two in a row must both hand over. */
 function chain(){
  out.chain=[];var k=0;
  function fire(){
   try{
    if(!document.getElementById('r71')){out.err.push('chain: no result screen open to start from');return checkReduce()}
    S.cbok47=1;S.hoff=1;S.speed=0;S.coins=1e12;['oil','iron','food'].forEach(function(r){S.res[r]=1e12});UNITS.forEach(function(u){S.units[u.id]=u.start});AT.iso='VEN';AT.u=SEND;atGo();
    var it=S.q.filter(function(x){return x.t==='attack'})[0];
    if(!it){out.err.push('chain: no attack queued, dialog '+!!document.querySelector('.dlg,#l4mom')+', toast '+((document.getElementById('toast')||{}).textContent||''));return checkReduce()}
    S.q=S.q.filter(function(x){return x!==it});it.left=0;
    var mom=document.getElementById('l4mom');if(mom){mom.click();mom.remove()}
    resolveAttack(it);
    var t0=Date.now();
    (function wait(){
     var r=document.getElementById('r71'),c=document.getElementById('b73');
     if(r&&!c&&Date.now()-t0>400){out.chain.push(Date.now()-t0);k++;return k<2?setTimeout(fire,300):done()}
     if(Date.now()-t0>BAT73.DUR+6000){out.err.push('chain: battle '+(k+1)+' never handed over (card '+!!c+', result '+!!r+')');return done()}
     setTimeout(wait,100)})()
   }catch(e){out.err.push('chain threw: '+e);checkReduce()}
  }
  function done(){out.restored=window.__b73restored||0;checkReduce()}
  fire();
 }

 /* 3. reduced motion: no card at all */
 function checkReduce(){
  try{
   window.__b73reduce=1;document.documentElement.classList.add('reduce60');
   once(SEND,function(){
    setTimeout(function(){
     try{
      out.reduceCard=!!document.getElementById('b73');
      out.reduceResult=!!document.getElementById('r71');
      if(out.reduceCard)out.err.push('the battle screen played under reduced motion');
      if(!out.reduceResult)out.err.push('reduced motion did not open the result screen directly');
     }catch(e){out.err.push('threw: '+e)}
     document.documentElement.classList.remove('reduce60');window.__b73reduce=0;window.BAT73force=0;
     report();
    },300);
   });
  }catch(e){out.err.push('threw: '+e);P3.report('#p3t73b',out)}
 }
}
if(/^#p3t73b/.test(location.hash))setTimeout(function(){try{battle73Gate()}catch(e){P3.report('#p3t73b',{err:['threw: '+e]})}},1600);
})();
