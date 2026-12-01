/* lane4/art4.js  (Lane 4: art and sound). One self-contained file, injected after the normal build by inject.py.
   Adds: event picture variety, minister portraits, building category pictures, big full-screen moments,
   a newspaper front page, layered synthesized sound (calm and tense music, new effects), and a haptics switch.
   Original art and code only. Never throws into the game: every hook is wrapped. Reads PREF22.reduce (Reduced effects) if present. */
(function(){
'use strict';
var G=window;
function V(n){try{return (0,eval)(n)}catch(e){return undefined}}
function safe(f){return function(){try{return f.apply(this,arguments)}catch(e){try{console.log('l4',e)}catch(_){}}}}
function reduced(){try{if(typeof G.reduced60==='function')return !!G.reduced60()}catch(e){}if(document.documentElement.classList.contains('reduce60'))return true;return !!(G.PREF22&&(G.PREF22.reduce||G.PREF22.fx==='low'||G.PREF22.reduced))}
function au(p){return 'assets/'+p+'.webp'}
function H(s){var h=0;s=String(s);for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;h^=h>>>16;h=Math.imul(h,0x85ebca6b)>>>0;h^=h>>>13;h=Math.imul(h,0xc2b2ae35)>>>0;h^=h>>>16;return h>>>0}

/* ---------- 1. event picture variety: 3+ pictures for every theme ---------- */
var THEMES=[
 ['economy_crisis','budget_meeting','stock_market_fall','bank_queue','factory_closed'],
 ['border_buildup','army_parade','naval_patrol','troops_train','tank_column','air_defense'],
 ['election_day','new_law_signing','parliament','ballot'],
 ['corruption_scandal','coup_attempt','media_censorship','parliament'],
 ['blackout_city','power_plant_failure','wind_solar'],
 ['oil_price_shock','refinery','power_plant_failure'],
 ['earthquake','flood','wildfire','storm_coast','volcano','drought'],
 ['epidemic_hospital','vaccine','ward'],
 ['summit_meeting','un_assembly','ambassadors','airport_greet'],
 ['sanctions_announced','ambassadors','un_assembly','summit_meeting'],
 ['press_conference','tv_studio','press_print','media_censorship'],
 ['protest_crowd','riot_police','strike','empty_shelves'],
 ['food_shortage','empty_shelves','drought'],
 ['refugees_border','terror_aftermath','riot_police'],
 ['school_reform','new_law_signing','parliament']];
/* fixed pictures: some events fell back to a shared category photo (the port jam and the factory
   halt both showed the bank queue), and world-crisis mails had no photo at all and showed the
   plain category symbol. These ids always get their own picture, no pool, no hash. */
var FIX4={'e2_port_crowded':'l4/port_crowded','e2_port_strike':'l4/port_strike','e2_wage_strike':'events/factory_closed','a4_pandemic':'l4/pandemic_world','a4_oilshock':'events/oil_price_shock','a4_famine':'events/food_shortage'};
G.L4={THEMES:THEMES,FIX:FIX4};
/* extra leader portraits: widen the prem60 pools with the lane-4 additions */
safe(function(){
 var L26=V('LEAD26');if(typeof G.portrait60!=='function'||!L26)return;
 G.portrait60=function(iso){var L=L26.leader(iso);var P=L.g==='f'?[2,4,7,9,10,11]:[1,3,5,6,8];return{L:L,n:P[(L.h>>>4)%P.length]}};
})();
safe(function(){
 var old=G.evArt13;
 if(typeof old!=='function'||!G.IMG13)return;
 G.evArt13=function(id,cat){
  var fx=FIX4[id];if(fx)return 'ev:'+fx+':'+cat;
  var p=G.IMG13.ev[id]||G.IMG13.cat[cat];
  if(!p||p.indexOf('events/')!==0)return old(id,cat);
  var name=p.slice(7),pool=null;
  for(var i=0;i<THEMES.length;i++)if(THEMES[i].indexOf(name)>=0){pool=THEMES[i];break}
  if(!pool)return old(id,cat);
  var all=[name].concat(pool.filter(function(x){return x!==name}));
  var day=(V('S')&&V('S').day)||0;
  /* the picture that was made for the event stays the most likely one */
  var pick=(H(id+':'+Math.floor(day/3))%100<40)?name:all[H(id+'#'+day)%all.length];
  return 'ev:events/'+pick+':'+cat;
 };
})();

/* world-crisis mails (pandemic, oil shock, famine) arrive with no event id, so they used to show the
   bare category symbol. Tag them at the door so they get a real photo like every other mail. */
safe(function(){
 var o=G.inbox10;if(typeof o!=='function')return;
 G.inbox10=function(m){
  try{
   if(m&&!m.ev){
    var t=String(m.title||'');
    var k=/pandemic|epidemic|plague|virus|جائحة|وباء|طاعون/i.test(t)?'a4_pandemic':/^oil shock|oil prices jump/i.test(t)?'a4_oilshock':/^famine|harvests fail/i.test(t)?'a4_famine':'';
    if(k)m.ev=k;
   }
  }catch(e){}
  return o.apply(this,arguments);
 };
})();

/* ---------- 2. minister portraits on the advisor popups ---------- */
var MIN4={'Interior Minister':'ppl_m','Treasurer':'fin_f','Chief of Protocol':'for_m','Industry Minister':'ind_m','Energy Minister':'ene_f','Labour Minister':'lab_m','Chief of Staff':'ppl_f','Defence Minister':'war_m'};
G.L4.MIN=MIN4;
function mountMinister(root){
 var bn=root.querySelector('.bn span');if(!bn)return;
 var key=MIN4[bn.textContent.trim()];if(!key||root.querySelector('.l4min'))return;
 var face=root.querySelector('div[style*="width:64px;height:64px"]');if(!face)return;
 face.style.cssText+=';position:relative;width:76px;height:100px';face.classList.add('l4min');
 var im=new Image();im.alt='';im.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:cover;background:#1b1712';
 im.onload=function(){face.firstChild&&(face.firstChild.style.visibility='hidden')};
 im.onerror=function(){im.remove()};im.src=au('l4/min_'+key);face.appendChild(im);
}
new MutationObserver(safe(function(ms){ms.forEach(function(m){m.addedNodes.forEach(function(n){
 if(n.nodeType!==1)return;var r=n.matches&&n.matches('.mdl')?n:(n.querySelector&&n.querySelector('.mdl'));if(r&&r.querySelector('.adv31go'))mountMinister(r)})})})).observe(document.documentElement,{childList:true,subtree:true});

/* ---------- 3. building category pictures in the build panel ---------- */
var BCAT={f:'food',m:'mining',p:'energy',w:'industry',x:'services'},BMIL={airbase:1,barracks:1,shipyard:1,armor:1,barrel:1};
var BSPR={concrete:'concrete_plant',rubber:'rubber_factory',premium:'premium',rare:'rare_earth_factory'},BL4={sawmill:'cat_wood'};
safe(function(){
 var o=G.renderBM;if(typeof o!=='function')return;
 G.renderBM=function(){
  o.apply(this,arguments);
  try{
   var b=V('BYID')&&V('BYID')[V('BM').id];if(!b)return;
   var c=BMIL[b.id]?'military':(BCAT[b.cat]||'industry');
   var m=document.querySelector('.mdl .mbody');if(!m||m.parentNode.querySelector('.l4cat'))return;
   var d=document.createElement('div');d.className='l4cat';
   d.style.cssText='height:84px;margin:0 8px 6px;border:2px solid #b8912f;border-radius:6px;overflow:hidden;background:#1b2630;box-shadow:inset 0 0 18px #0009';
   var im=new Image();im.alt='';im.style.cssText='width:100%;height:100%;object-fit:cover;display:block';im.onerror=function(){d.remove()};var l4b=BL4[b.id];if(l4b){im.src=au('l4/'+l4b)}else{var sp=BSPR[b.id];if(sp){d.style.background='radial-gradient(ellipse at 50% 60%,#6b5230,#2a1f12)';im.style.cssText='width:100%;height:100%;object-fit:cover;object-position:50% 62%;transform:scale(1.5);display:block';im.src=au('buildings/'+sp)}else im.src=au('l4/cat_'+c)}d.appendChild(im);
   m.parentNode.insertBefore(d,m);
  }catch(e){}
 };
})();


/* ---------- 4. haptics (switch in Settings, off by default) ---------- */
function hapticOn(){return !!(G.PREF22&&G.PREF22.hap==='on')&&!!navigator.vibrate}
function vib(p){try{if(hapticOn())navigator.vibrate(p)}catch(e){}}
G.L4.vib=vib;
safe(function(){
 var o=G.openSet22;if(typeof o!=='function')return;
 G.openSet22=function(){
  o.apply(this,arguments);
  try{
   var m=document.querySelector('.mdl');if(!m||m.querySelector('.l4hap'))return;
   var hdr=[].slice.call(m.querySelectorAll('b')).filter(function(e){return /^Sound$/.test(e.textContent.trim())})[0];
   var anchor=m.querySelector('#setsc')||(hdr?hdr.parentNode:m.querySelector('.ibody')||m);
   var on=G.PREF22.hap==='on';
   var w=document.createElement('div');w.className='l4hap';w.style.cssText='display:flex;flex-direction:column;gap:8px;margin-top:10px';
   w.innerHTML='<b>Haptics (vibration)</b><div style="display:flex;gap:8px"><div class="btn '+(on?'green':'teal')+'" onclick="pref22(\'hap\',\'on\');L4.vib(40);openSet22()">On</div><div class="btn '+(on?'teal':'green')+'" onclick="pref22(\'hap\',\'off\');openSet22()">Off</div></div>'+(navigator.vibrate?'':'<p class="pt">This device does not support vibration.</p>');
   anchor.appendChild(w);
   var sc=m.querySelector('#setsc'),ft=m.querySelector('.mfoot');
   if(sc&&ft){sc.style.maxHeight='none';var k=sc.offsetHeight?sc.getBoundingClientRect().height/sc.offsetHeight:1,room=(ft.getBoundingClientRect().top-sc.getBoundingClientRect().top-8)/k;sc.style.maxHeight=Math.max(120,Math.floor(room))+'px'}
  }catch(e){}
 };
})();

/* ---------- 5. sound: new effects and layered music (all synthesized, no files) ---------- */
var AC=null,MG=null;
function ctx(){if(AC)return AC;try{AC=new(G.AudioContext||G.webkitAudioContext)()}catch(e){}return AC}
function sfxOn(){return !!G.PREF22&&(G.PREF22.sfx||G.PREF22.snd)==='on'}
function musOn(){return !!G.PREF22&&(G.PREF22.mus||G.PREF22.snd)==='on'}
function volume(){var v=G.PREF22&&G.PREF22.vol;return (v===undefined||v===null?60:v)/100}
function master(c){if(!MG||MG.context!==c){MG=c.createGain();MG.connect(c.destination)}MG.gain.value=volume();return MG}
function noiseBuf(c,d){var n=c.createBuffer(1,Math.max(1,c.sampleRate*d|0),c.sampleRate),a=n.getChannelData(0);for(var i=0;i<a.length;i++)a[i]=Math.random()*2-1;var tp=Math.min(a.length>>1,(c.sampleRate*.05)|0);for(var j=0;j<tp;j++){var w=j/tp;a[j]*=w;a[a.length-1-j]*=w}return n}
function tone(c,out,type,f0,f1,t,dur,peak,delay){
 var o=c.createOscillator(),g=c.createGain();o.type=type;t=t+(delay||0);
 o.frequency.setValueAtTime(f0,t);if(f1&&f1!==f0)o.frequency.exponentialRampToValueAtTime(f1,t+dur);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+Math.min(.02,dur/4));g.gain.exponentialRampToValueAtTime(.0001,t+dur);
 o.connect(g);g.connect(out);o.start(t);o.stop(t+dur+.05)}
function burst(c,out,t,dur,fq,peak,type){
 var s=c.createBufferSource();s.buffer=noiseBuf(c,dur);var f=c.createBiquadFilter();f.type=type||'lowpass';f.frequency.value=fq;
 var g=c.createGain();g.gain.setValueAtTime(peak,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(f);f.connect(g);g.connect(out);s.start(t)}
var NEWFX={
 build:function(c,o,t){burst(c,o,t,.06,900,.25,'bandpass');tone(c,o,'triangle',220,150,t,.09,.25);burst(c,o,t,.06,1100,.22,'bandpass');tone(c,o,'triangle',210,140,t,.09,.22,.14);tone(c,o,'sine',784,784,t,.5,.12,.3);tone(c,o,'sine',1175,1175,t,.5,.09,.38)},
 research:function(c,o,t){[523,659,784,1047,1319].forEach(function(f,i){tone(c,o,'sine',f,f,t,.35,.13,i*.07)});tone(c,o,'triangle',2093,2093,t,.5,.04,.4)},
 treaty:function(c,o,t){tone(c,o,'sawtooth',196,196,t,.5,.07);tone(c,o,'sawtooth',294,294,t,.5,.06);tone(c,o,'sawtooth',392,392,t,.9,.07,.28);tone(c,o,'sawtooth',494,494,t,.9,.06,.28);tone(c,o,'sine',130,45,t+.55,.3,.3)},
 alert:function(c,o,t){tone(c,o,'square',880,880,t,.14,.07);tone(c,o,'square',660,660,t,.18,.07,.2);tone(c,o,'square',880,880,t,.14,.07,.48);tone(c,o,'square',660,660,t,.22,.07,.68)},
 battle:function(c,o,t){burst(c,o,t,.5,300,.55,'lowpass');tone(c,o,'sine',90,35,t,.5,.5);burst(c,o,t+.22,.4,500,.35,'lowpass');burst(c,o,t+.55,.25,1800,.12,'highpass')},
 coin:function(c,o,t){tone(c,o,'square',1568,1568,t,.07,.05);tone(c,o,'square',2093,2093,t,.28,.05,.07);tone(c,o,'sine',3136,3136,t,.3,.03,.07)},
 moment:function(c,o,t){tone(c,o,'sine',65,32,t,1.4,.6);burst(c,o,t,1.2,200,.3,'lowpass');tone(c,o,'sawtooth',98,98,t,1.6,.05,.3);tone(c,o,'sawtooth',147,147,t,1.6,.04,.3)}};
var lastFx={};
function play(k){
 if(!sfxOn()||!NEWFX[k])return false;
 var now=Date.now();if(lastFx[k]&&now-lastFx[k]<(k==='coin'?3000:250))return true;lastFx[k]=now;
 var c=ctx();if(!c)return true;if(c.state==='suspended')c.resume();
 var o=c.createGain();o.gain.value=1;o.connect(master(c));NEWFX[k](c,o,c.currentTime+.01);return true}
G.L4.play=play;
safe(function(){
 var old=G.sfx22;
 G.sfx22=function(k){if(NEWFX[k]){play(k);return}if(old)return old.apply(this,arguments)};
})();

/* music: calm pad with bells; tense layer fades in at war, low mood or crisis */
var MU=null,tension=0;
function tensionNow(){
 try{
  var S=V('S');if(!S||S.over)return 0;var t=0;
  if(S.w47&&S.w47.wars&&S.w47.wars.length)t=.9;
  if(S.appr<35)t=Math.max(t,.6);
  if(typeof G.elecGen==='function'&&G.elecGen()<G.elecUse()*.8)t=Math.max(t,.35);
  if(S.coins<0)t=Math.max(t,.5);
  return t}catch(e){return 0}}
var CH=[[220,261.6,329.6],[174.6,220,261.6],[196,246.9,293.7],[164.8,196,246.9]],PENT=[440,493.9,587.3,659.3,784,880];
function startMusic(){
 var c=ctx();if(!c||MU)return;if(c.state==='suspended')c.resume();
 var m=c.createGain();m.gain.value=.0001;m.connect(master(c));m.gain.exponentialRampToValueAtTime(.5,c.currentTime+3);
 var calm=c.createGain(),tense=c.createGain();calm.gain.value=1;tense.gain.value=.0001;calm.connect(m);tense.connect(m);
 var dl=c.createDelay(1);dl.delayTime.value=.42;var fb=c.createGain();fb.gain.value=.35;dl.connect(fb);fb.connect(dl);var wet=c.createGain();wet.gain.value=.4;dl.connect(wet);wet.connect(calm);
 /* tense drone: two close low saws (beating) through a low pass, plus a slow heartbeat */
 var lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=180;lp.connect(tense);
 var d1=c.createOscillator(),d2=c.createOscillator(),dg=c.createGain();d1.type=d2.type='sawtooth';d1.frequency.value=55;d2.frequency.value=58.3;dg.gain.value=.18;d1.connect(dg);d2.connect(dg);dg.connect(lp);d1.start();d2.start();
 var st=c.createOscillator(),sg=c.createGain(),stf=c.createGain();st.type='sine';st.frequency.value=466.2;sg.gain.value=.0;var lf=c.createOscillator(),lfg=c.createGain();lf.frequency.value=5.5;lfg.gain.value=.012;lf.connect(lfg);lfg.connect(sg.gain);st.connect(sg);sg.connect(tense);st.start();lf.start();
 var ci=0,alive=true;
 function chord(){
  if(!alive)return;var t=c.currentTime,ch=CH[ci++%CH.length];
  ch.forEach(function(f){[1,2.003].forEach(function(mult,j){var o=c.createOscillator(),g=c.createGain();o.type=j?'sine':'triangle';o.frequency.value=f*mult/2;
   g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(j?.015:.03,t+2.5);g.gain.linearRampToValueAtTime(.0001,t+8.5);o.connect(g);g.connect(calm);o.start(t);o.stop(t+9)})});
  setTimeout(chord,8000)}
 function bell(){
  if(!alive)return;var t=c.currentTime,f=PENT[(Math.random()*PENT.length)|0];
  var o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.05,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+2.2);o.connect(g);g.connect(calm);g.connect(dl);o.start(t);o.stop(t+2.3);
  setTimeout(bell,2500+Math.random()*5000)}
 function beat(){
  if(!alive)return;if(tension>.1){var t=c.currentTime;tone(c,tense,'sine',70,38,t,.22,.35*tension);tone(c,tense,'sine',62,34,t,.22,.25*tension,.3)}
  setTimeout(beat,tension>.7?800:1200)}
 function mix(){
  if(!alive)return;tension=tensionNow();var t=c.currentTime;
  calm.gain.setTargetAtTime(1-.75*tension,t,1.5);tense.gain.setTargetAtTime(Math.max(.0001,tension),t,1.5);sg.gain.setTargetAtTime(.0+.02*tension,t,1.5);
  setTimeout(mix,2000)}
 chord();setTimeout(bell,1500);beat();mix();
 MU={m:m,stop:function(){alive=false;try{m.gain.setTargetAtTime(.0001,c.currentTime,.4)}catch(e){}setTimeout(function(){try{d1.stop();d2.stop();st.stop();lf.stop()}catch(e){}},1600)}}}
function stopMusic(){if(!MU)return;var u=MU;MU=null;u.stop()}
G.ambient22=function(){try{if(musOn())startMusic();else stopMusic()}catch(e){}};
G.vol22=function(){if(MG)MG.gain.value=volume()};
G.L4.tension=function(){return tension};

/* hook game events to sound and haptics */
safe(function(){
 var f=G.finish;if(typeof f==='function')G.finish=function(it){
  var r=f.apply(this,arguments);
  try{
   if(it.t==='build'){play('build');vib([30,40,30])}
   else if(it.t==='act'){var a=V('ACTS')&&V('ACTS').find(function(x){return x.k===it.k});
    if(a&&/pact|alliance|trade|embassy|research|improve/.test(a.k)){play('treaty');vib(60)}
    if(a&&(a.k==='pact'||a.k==='alliance')&&V('CD')&&V('CD')[it.iso])moment('treaty',(a.k==='pact'?'Pact signed with ':'Alliance signed with ')+V('CD')[it.iso].name,'The treaty is sealed. Both capitals announce it today.');
    if(a&&a.k==='coup'&&V('CD')&&V('CD')[it.iso])moment('election','Coup in '+V('CD')[it.iso].name,'Their government has fallen. The new leaders are watching you.')}
   else if(it.t==='attack'){play('battle');vib([80,40,80])}
  }catch(e){}
  return r};
})();
safe(function(){var f=G.finishRes;if(typeof f==='function')G.finishRes=function(){var r=f.apply(this,arguments);try{play('research');vib([20,30,20,30,60])}catch(e){}return r}})();
safe(function(){var f=G.tickDay;if(typeof f==='function')G.tickDay=function(){var r=f.apply(this,arguments);try{if(V('S')&&V('S').day%6===0&&G.perDay&&G.perDay().coins>0)play('coin')}catch(e){}return r}})();
safe(function(){var f=G.pickEvent10;if(typeof f==='function')G.pickEvent10=function(){
 var it=f.apply(this,arguments);
 try{if(it){var bad=/disaster|crisis|military/.test(it.cat||'');if(bad){play('alert');vib([60,60,60])}
  if(/elect|coup/i.test(it.id||'')&&V('S')&&V('S').day>10)setTimeout(function(){moment('election',it.title?String(it.title).replace(/\{[a-z0-9]+\}/g,'').trim()||'Election day':'Election day','The country is watching how you answer.')},300)}}catch(e){}
 return it}})();
safe(function(){var f=G.newWar47;if(typeof f==='function')G.newWar47=function(i,role){
 var before=G.w47?G.w47().wars.length:0,r=f.apply(this,arguments);
 try{if(G.w47&&G.w47().wars.length>before&&V('CD')&&V('CD')[i]){play('battle');vib([120,60,120]);moment('war',role==='att'?'War declared on '+V('CD')[i].name:V('CD')[i].name+' declares war on you','Armies move to the border. Your people expect leadership.')}}catch(e){}
 return r}})();
safe(function(){var f=G.nuke;if(typeof f==='function')G.nuke=function(c){var r=f.apply(this,arguments);try{moment('nuclear','Nuclear strike on '+(c&&c.name||'the target'),'The world will not forget this day.');vib([200,80,200,80,300])}catch(e){}return r}})();
safe(function(){var f=G.infoModal;if(typeof f==='function')G.infoModal=function(t){
 var r=f.apply(this,arguments);
 try{if(/^Battle won/.test(String(t))){play('battle');moment('victory',String(t),'Your soldiers hold the ground.')}}catch(e){}
 return r}})();

/* ---------- 6. big full-screen moments ---------- */
var MOM_ART={treaty:'moment_treaty',war:'moment_war',victory:'moment_victory',nuclear:'moment_nuclear',election:'moment_election'};
var momLast={},momOpen=false,momQ=[];
function moment(kind,title,line){
 /* FIX53bg: a splash must never sit over an open dialog and swallow its taps; skip it while any dialog is open */
 try{if(document.querySelector('.dlg'))return}catch(e){}
 if(!MOM_ART[kind])return;
 if(G.AR4tu&&G.PREF22&&G.PREF22.lang==='ar'){try{var t0=G.AR4tu(String(title==null?'':title));if(t0)title=t0;var l0=G.AR4tu(String(line==null?'':line));if(l0)line=l0}catch(e){}}
 var day=(V('S')&&V('S').day)||0;if(kind!=='nuclear'&&kind!=='war'&&momLast[kind]!==undefined&&day-momLast[kind]<8)return;
 momLast[kind]=day;
 if(momOpen){momQ.push([kind,title,line]);return}
 momOpen=true;play('moment');vib([100,50,100]);
 var d=document.createElement('div');d.id='l4mom';
 var kb=reduced()?'':'animation:l4kb 9s ease-out forwards;';
 d.style.cssText='position:fixed;inset:0;z-index:9000;background:#000;display:flex;align-items:flex-end;justify-content:center;opacity:0;transition:opacity .5s';
 d.innerHTML='<div style="position:absolute;inset:0;overflow:hidden"><img alt="" src="'+au('l4/'+MOM_ART[kind])+'" style="width:100%;height:100%;object-fit:cover;'+kb+'" onerror="this.remove()"></div><div style="position:absolute;inset:0;background:linear-gradient(transparent 45%,#000d)"></div>'
  +'<div style="position:relative;max-width:560px;padding:0 18px 36px;text-align:center;color:#f3e6c4;font-family:Georgia,serif"><div class="l4h" style="font-size:24px;font-weight:700;letter-spacing:.5px;text-shadow:0 2px 8px #000;min-height:30px"></div><div style="font-size:14px;margin-top:8px;opacity:0;transition:opacity 1s 1.2s" class="l4s"></div><div style="font-size:11px;margin-top:14px;opacity:.6">Tap to continue</div></div>';
 document.body.appendChild(d);
 d.querySelector('.l4s').textContent=line||'';
 var h=d.querySelector('.l4h'),i=0,tm=null,T=String(title||'');
 setTimeout(function(){d.style.opacity=1;d.querySelector('.l4s').style.opacity=1},30);
 if(reduced())h.textContent=T;else tm=setInterval(function(){h.textContent=T.slice(0,++i);if(i>=T.length)clearInterval(tm)},38);
 function close(){if(!momOpen)return;momOpen=false;clearInterval(tm);d.style.opacity=0;setTimeout(function(){d.remove();var n=momQ.shift();if(n)setTimeout(function(){moment(n[0],n[1],n[2])},200)},500)}
 ['pointerdown','pointerup','mousedown','mouseup','touchstart','touchend'].forEach(function(ev){d.addEventListener(ev,function(e){e.stopPropagation();if(e.cancelable)e.preventDefault()},{passive:false})});d.addEventListener('click',function(e){e.stopPropagation();e.preventDefault();close();d.style.pointerEvents='auto'});setTimeout(close,6500)}
G.moment4=moment;
(function(){var s=document.createElement('style');s.textContent='#end60 .sh{background:linear-gradient(90deg,#000b,#0005 55%,#0001),radial-gradient(ellipse at 50% 50%,#0000 55%,#0006)!important}#end60 .im{filter:brightness(1.5) contrast(1.05)}@keyframes l4kb{from{transform:scale(1.02)}to{transform:scale(1.14) translate(-1.5%,-1%)}}';document.head.appendChild(s)})();

/* ---------- 7. newspaper front page (from real game events) ---------- */
function paperPick(){
 var S=V('S')||{},L=(S.hist||[]).slice(0,40),log=(S.log||[]).slice(0,30),items=[];
 L.forEach(function(x){items.push({d:x.d,t:x.t,k:x.k})});
 log.forEach(function(x){if(!items.some(function(y){return y.t===x.t&&y.d===x.d}))items.push({d:x.d,t:x.t,k:/war|attack|captur|battle/i.test(x.t)?'War':/trade|deal|treaty|pact|alliance|embassy/i.test(x.t)?'Deals':'Other'})});
 var rank={War:0,UN:1,Deals:2,Other:3};
 function rk(x){return /agreed to sell/i.test(x.t)?4:rank[x.k]}
 items.sort(function(a,b){return (rk(a)-rk(b))||(b.d-a.d)});
 return items}
function paperHtml(){
 var S=V('S')||{},it=paperPick(),day=S.day||0,my=(V('CD')&&V('MY')&&V('CD')[V('MY')])?V('CD')[V('MY')].name:'Your country';
 var hl=it[0],kind=hl?hl.k:'Other',
  pic={War:'paper_war',UN:'paper_un',Deals:'paper_deals',Other:'paper_other'}[kind];
 if(hl&&/won|victory/i.test(hl.t))pic='paper_victory';
 if(hl&&/nuclear|warhead/i.test(hl.t))pic='paper_nuclear';
 var head=hl?hl.t.split(/ Reason:/)[0].replace(/\.$/,''):'Quiet days in '+my+'. Markets wait.';
 var rest=it.slice(1,4);
 var fill=['Treasury stands at '+(G.fmt?G.fmt(Math.round(S.coins||0)):Math.round(S.coins||0))+' coins.','Public mood is '+Math.round(S.appr||0)+' percent.','Army strength: '+(V('CD')&&V('CD')[V('MY')]&&G.fmt?G.fmt(Math.round(V('CD')[V('MY')].army||0)):'n/a')+'.'];
 while(rest.length<3)rest.push({d:day,t:fill[rest.length],k:'Other'});
 function esc(s){return String(s).replace(/[&<>]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;'}[c]})}
 return '<div style="background:#e9dfc4;color:#1d1a14;font-family:Georgia,\'Times New Roman\',serif;padding:10px 12px;border:2px solid #7a6a3c;background-image:radial-gradient(#0000 60%,#6b5a2d33)">'
  +'<div style="text-align:center;border-bottom:3px double #1d1a14;padding-bottom:4px"><div style="font-size:11px;letter-spacing:3px">DAY '+day+' &bull; '+esc(my).toUpperCase()+'</div><div style="font-size:30px;font-weight:900;letter-spacing:1px;font-family:Georgia,serif">THE WORLD GAZETTE</div></div>'
  +'<div style="display:flex;gap:10px;margin-top:8px;flex-wrap:wrap"><div style="flex:1 1 230px"><div style="font-size:21px;font-weight:900;line-height:1.1;text-transform:uppercase">'+esc(head)+'</div><div style="font-size:11px;margin-top:5px;font-style:italic">Day '+(hl?hl.d:day)+' &mdash; '+esc(kind==='War'?'War desk':kind==='Deals'?'Trade desk':kind==='UN'?'Council desk':'Home desk')+'</div></div>'
  +'<div style="flex:1 1 200px;height:130px;border:2px solid #1d1a14;overflow:hidden;filter:sepia(.55) contrast(1.05)"><img alt="" src="'+au('l4/'+pic)+'" style="width:100%;height:100%;object-fit:cover" onerror="this.parentNode.style.background=\'#b9ab85\';this.remove()"></div></div>'
  +'<div style="display:flex;gap:10px;margin-top:10px;border-top:1px solid #1d1a14;padding-top:6px;flex-wrap:wrap">'+rest.map(function(x){var t=String(x.t).replace(/\.$/,''),hd=t,bd='',m;if(m=/^(.+?)\.? Reason: (.+)$/.exec(t)){hd=m[1];bd='Reason: '+m[2]}else if(m=/^(.+?) because (.+)$/.exec(t)){hd=m[1];m[2]=m[2].replace(/^of /,'');bd='Reason: '+m[2].charAt(0).toUpperCase()+m[2].slice(1)}else{bd={War:'Neighbours are watching the fighting closely.',UN:'Other nations are weighing their reply.',Deals:'Both sides expect it to change trade.'}[x.k]||''}return '<div style="flex:1 1 140px;font-size:12px;line-height:1.35"><b style="font-size:13px">'+esc(hd)+'</b><br>'+esc(bd)+'<div style="font-size:10px;opacity:.7;margin-top:2px">Day '+x.d+'</div></div>'}).join('')+'</div></div>'}
G.openPaper4=function(){
 try{G.fmodal(G.mdl('<div class="bn"><span>Newspaper</span></div><div style="padding:8px 10px;overflow:auto;max-height:70vh">'+paperHtml()+'</div><div class="mfoot"><div class="btn green" onclick="closeModal()">Close</div></div>','min(560px,calc(100% - 16px))'));play('paper')}catch(e){console.log('paper4',e)}};
safe(function(){
 var o=G.openMenu;if(typeof o!=='function')return;
 G.openMenu=function(){
  o.apply(this,arguments);
  try{var g=document.querySelector('.dlg [style*="grid-template-columns"]')||document.querySelector('[style*="grid-template-columns:1fr 1fr"]');
   if(g&&!g.querySelector('.l4np')){var b=document.createElement('div');b.className='btn gold l4np';b.textContent='Newspaper';b.setAttribute('onclick','openPaper4()');g.insertBefore(b,g.children[3]||null)}}catch(e){}};
})();
function play4(k){return play(k)}
G.L4.paper=paperHtml;G.L4.moment=moment;G.L4.sfx=play4;


/* visual test pages: index.html#l4v-paper | l4v-moment | l4v-adv | l4v-build | l4v-set */
if(/^#l4v-/.test(location.hash))setTimeout(function(){try{
 var k=location.hash.slice(5),SS=V('S');SS.name='T';SS.pick=false;G.beginGame('EGY');G.closeModal();G.PREF22.sfx='off';var st0=document.getElementById('start');if(st0)st0.style.display='none';
 SS.day=40;try{SS.log.unshift({d:38,t:'Battle won near Tel Aviv, the front moves forward'});SS.log.unshift({d:39,t:'Trade pact with France signed'});SS.log.unshift({d:40,t:'War with Israel ended: ceasefire'});SS.hist=[{d:40,t:'War with Israel ended: ceasefire',k:'War'},{d:39,t:'Trade pact with France signed',k:'Deals'},{d:38,t:'UN Council votes on sanctions',k:'UN'},{d:37,t:'Oil deal with Saudi Arabia',k:'Deals'}]}catch(e){}
 if(k==='paper')G.openPaper4();
 if(k==='moment'){momLast={};moment('victory','Battle won at Tel Aviv','Your soldiers hold the ground.');setTimeout(function(){var m=document.getElementById('l4mom');console.log('L4V mom '+(m?getComputedStyle(m).opacity+' '+m.offsetHeight+' '+m.parentNode.nodeName:'none'))},900)}
 if(k==='adv'){G.advisor31('army')}
 if(k==='build'){G.openBuildModal('bakery')}
 if(k==='set'){G.openSet22()}
 if(k==='end'||k==='endwin'){setTimeout(function(){var w=k==='endwin';var _cm=G.closeModal;G.closeModal=function(){console.log('L4V closeModal '+new Error().stack.split('\\n').slice(2,5).join(' <- '));return _cm.apply(this,arguments)};SS.over=w?'win':'revolt';try{G.showEnd(w?'win':'revolt');console.log('L4V sync f2='+document.getElementById('f2').innerHTML.length+' fn='+String(G.showEnd).slice(0,60))}catch(e){console.log('L4V showEnd threw '+e.message+' '+e.stack.split('\\n')[1])};setTimeout(function(){var m=document.querySelector('.mdl');var f=m&&m.closest('.flr,.ov,[id]');console.log('L4V txt '+(document.body.innerText.indexOf('The people fell')>=0)+' '+[].map.call(document.querySelectorAll('.ov,.flr'),function(e){return e.id+':'+e.className+':'+getComputedStyle(e).display+':'+e.innerHTML.length}).join(' ; '));console.log('L4V end '+(m?('in '+(f&&f.id)+' op='+getComputedStyle(m).opacity+' disp='+getComputedStyle(f||m).display+' h='+m.offsetHeight+' imgs='+[].map.call(m.querySelectorAll('img'),function(i){return i.src.slice(-26)+':'+i.naturalWidth})):'nomdl'))},700)},900)}
}catch(e){console.log('L4V err '+e.message)}},1500);

/* ---------- self test: open index.html#l4t ---------- */
if(location.hash==='#l4t')setTimeout(function(){
 var out={err:[],evVariety:{},min:0,cat:0,paper:0,moment:0,fx:{},music:0,hap:0};
 window.addEventListener('error',function(e){out.err.push(String(e.message))});
 try{
  V('S').name='T';V('S').pick=false;G.beginGame('EGY');G.closeModal();
  var n=0;
  THEMES.forEach(function(t){var seen={};for(var d=0;d<30;d++){V('S').day=d;seen[G.evArt13('t'+(d%4),'economy')]=1}});
  var sets={};for(var d=0;d<40;d++){V('S').day=d;sets[G.evArt13('treasury_low','economy')]=1}out.evVariety.economy=Object.keys(sets).length;
  sets={};for(d=0;d<40;d++){V('S').day=d;sets[G.evArt13('unrest','crisis')]=1}out.evVariety.unrest=Object.keys(sets).length;
  sets={};for(d=0;d<40;d++){V('S').day=d;sets[G.evArt13('blackout','energy')]=1}out.evVariety.blackout=Object.keys(sets).length;
  V('S').day=12;G.openPaper4();out.paper=document.body.innerText.indexOf('THE WORLD GAZETTE')>=0?1:0;G.closeModal();
  G.PREF22.sfx='on';G.PREF22.mus='on';G.PREF22.hap='on';
  ['build','research','treaty','alert','battle','coin','moment'].forEach(function(k){out.fx[k]=play(k)?1:0});
  G.ambient22();out.music=MU?1:0;
  G.openSet22();out.hap=document.body.innerText.indexOf('Haptics')>=0?1:0;G.closeModal();
  G.openBuildModal('bakery');out.cat=document.querySelector('.l4cat')?1:0;G.closeModal();
  moment('war','War declared on Test','Armies move.');out.moment=document.getElementById('l4mom')?1:0;
  G.advisor31&&G.advisor31('army');setTimeout(function(){out.min=document.querySelector('.l4min img')?1:0;console.log('L4T '+JSON.stringify(out))},700);
  return;
 }catch(e){out.err.push(e.message)}
 console.log('L4T '+JSON.stringify(out));
},1500);
})();
