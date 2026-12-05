/* ar22.js: sound effects, ambient loop, Arabic (RTL text) */
window.AR22={D:{},I3:{}};

(function(){
 /* ---------- sound (muted by default) ---------- */
 let AC=null,amb=null;
 function ctx(){if(AC)return AC;try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}return AC}
 function on(){return !!PREF22&&(PREF22.sfx||PREF22.snd)==='on'}
 function mon(){return !!PREF22&&(PREF22.mus||PREF22.snd)==='on'}
 function vol(){const v=PREF22&&PREF22.vol;return (v===undefined||v===null?60:v)/100}
 let OUTG=null;function OUT(c){if(!OUTG||OUTG.context!==c){OUTG=c.createGain();OUTG.connect(c.destination)}OUTG.gain.value=vol();return OUTG}
 window.vol22=function(){if(OUTG)OUTG.gain.value=vol()};
 let lastS=0,act=0;
 function noise(c,d){const n=c.createBuffer(1,Math.max(1,c.sampleRate*d|0),c.sampleRate),a=n.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;const tp=Math.min(a.length>>1,(c.sampleRate*.08)|0);for(let i=0;i<tp;i++){const w=i/tp;a[i]*=w;a[a.length-1-i]*=w}const s=c.createBufferSource();s.buffer=n;return s}
 window.sfx22=function(k){if(!on())return;const nw=Date.now();if(nw-lastS<80||act>=3)return;lastS=nw;act++;setTimeout(()=>act--,250);const c=ctx();if(!c)return;if(c.state==='suspended')c.resume();const t=c.currentTime,g=c.createGain();g.connect(OUT(c));
  if(k==='click'){const o=c.createOscillator();o.type='triangle';o.frequency.setValueAtTime(1300,t);o.frequency.exponentialRampToValueAtTime(700,t+.05);g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+.07);o.connect(g);o.start(t);o.stop(t+.08)}
  else if(k==='paper'){const s=noise(c,.18),f=c.createBiquadFilter();f.type='bandpass';f.frequency.value=2600;f.Q.value=.8;g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(.1,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+.17);s.connect(f);f.connect(g);s.start(t)}
  else if(k==='stamp'){const o=c.createOscillator();o.type='sine';o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(45,t+.14);g.gain.setValueAtTime(.4,t);g.gain.exponentialRampToValueAtTime(.001,t+.2);o.connect(g);o.start(t);o.stop(t+.22);const s=noise(c,.05),h=c.createGain();h.gain.setValueAtTime(.15,t);h.gain.exponentialRampToValueAtTime(.001,t+.05);s.connect(h);h.connect(OUT(c));s.start(t)}};
 window.ambient22=function(){const c=ctx();if(!c)return;if(mon()){if(amb)return;if(c.state==='suspended')c.resume();const m=c.createGain();m.gain.value=.0001;m.connect(OUT(c));m.gain.exponentialRampToValueAtTime(.05,c.currentTime+3);const os=[110,164.8,220.3].map((f,i)=>{const o=c.createOscillator();o.type='sine';o.frequency.value=f;const l=c.createOscillator(),lg=c.createGain();l.frequency.value=.07+i*.04;lg.gain.value=f*.004;l.connect(lg);lg.connect(o.frequency);l.start();const g=c.createGain();g.gain.value=[.5,.3,.2][i];o.connect(g);g.connect(m);o.start();return[o,l]});
   const n=noise(c,4);n.loop=true;const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=380;const ng=c.createGain();ng.gain.value=.25;n.connect(f);f.connect(ng);ng.connect(m);n.start();amb={m,os,n}}
  else if(amb){const a=amb;amb=null;a.m.gain.setTargetAtTime(.0001,c.currentTime,.4);setTimeout(()=>{try{a.os.forEach(x=>{x[0].stop();x[1].stop()});a.n.stop()}catch(e){}},1500)}};
 document.addEventListener('pointerdown',e=>{if(mon())ambient22();if(!on())return;const t=e.target.closest&&e.target.closest('.btn,.xb,.mmi,.rcard,.ncell,.gcard22,.upbtn,.pster');if(!t)return;sfx22(t.classList&&t.classList.contains('gold')?'stamp':'click')},true);
 const _fm=fmodal;fmodal=function(){_fm.apply(this,arguments);sfx22('paper')};
 const _ps=pref22;pref22=function(k,v){_ps(k,v);if(k==='vol')vol22();if(k==='snd'||k==='sfx'||k==='mus'){ambient22();if(v==='on')sfx22('click')}if(k==='lang'||k==='dig')lang22()};
 window.lang22=function(){};
;


})();

/* settings v2 */
window.openSet22=function(){const o=(k,v,t)=>'<div class="btn '+((PREF22[k]||'')===v?'green':'teal')+'" onclick="pref22(\''+k+'\',\''+v+'\');openSet22()">'+t+'</div>';
 const sf=(PREF22.sfx||PREF22.snd)==='on'?'on':'off',mu=(PREF22.mus||PREF22.snd)==='on'?'on':'off',v=PREF22.vol===undefined?60:PREF22.vol;
 const row=(t,b)=>'<b>'+t+'</b><div style="display:flex;gap:8px;flex-wrap:wrap">'+b+'</div>';
 const sw=(k,cur,t)=>row(t,'<div class="btn '+(cur==='on'?'green':'teal')+'" onclick="pref22(\''+k+'\',\'on\');openSet22()">On</div><div class="btn '+(cur==='off'?'green':'teal')+'" onclick="pref22(\''+k+'\',\'off\');openSet22()">Off</div>');
 const body='<div id="setsc" style="display:flex;flex-direction:column;gap:10px;max-height:max(150px,calc(100vh - 230px));overflow-y:auto;padding:4px 12px 4px 6px">'+sw('sfx',sf,'Sound effects')+sw('mus',mu,'Music')+'<b>Volume '+v+'%</b><input type="range" min="0" max="100" value="'+v+'" style="width:100%" oninput="pref22(\'vol\',+this.value);this.previousSibling.textContent=\'Volume \'+this.value+\'%\'">'+row('Text size',o('size','','Normal')+o('size','l','Large')+o('size','xl','Extra large'))+row('Color-blind mode',PREF22.cb?'<div class="btn green" onclick="pref22(\'cb\',0);openSet22()">On</div>':'<div class="btn teal" onclick="pref22(\'cb\',1);openSet22()">Off</div>')+'</div>';
 fmodal(mdl('<div class="bn"><span>Settings</span></div><div class="ibody" style="display:block;overflow:visible">'+body+'</div><div class="mfoot"><div class="btn green" onclick="closeModal()">Close</div></div>','min(520px,calc(100% - 16px))'));
};
/* color-blind v2: safe palette + a pattern per relation level */
(function(){const ORIG=LVL11.map(l=>l[2]),CBC=['#b35806','#f1a340','#e6e6e6','#8ea8d8','#2a4a9a'];
 function defs(){const sv=document.querySelector('#map svg');if(!sv)return;let d=document.getElementById('cbdefs');if(!d){d=document.createElementNS('http://www.w3.org/2000/svg','defs');d.id='cbdefs';sv.insertBefore(d,sv.firstChild);
  const P=(n,c,inner)=>'<pattern id="cbp'+n+'" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="scale(1)"><rect width="10" height="10" fill="'+c+'"/>'+inner+'</pattern>';
  d.innerHTML=P(0,CBC[0],'<path d="M0 10L10 0M-2 2L2 -2M8 12L12 8" stroke="#2a1000" stroke-width="2.2"/>')+P(1,CBC[1],'<circle cx="5" cy="5" r="2" fill="#5a3000"/>')+P(2,CBC[2],'')+P(3,CBC[3],'<path d="M0 3H10M0 8H10" stroke="#1d2f66" stroke-width="1.6"/>')+P(4,CBC[4],'<path d="M0 0L10 10M10 0L0 10" stroke="#c9d6ff" stroke-width="1.6"/>')}}
 function lv(i){const v=relBadge11(i);for(let n=0;n<LVL11.length;n++)if(v<LVL11[n][0])return n;return LVL11.length-1}
 window.cb22apply=function(){LVL11.forEach((l,n)=>l[2]=PREF22.cb?CBC[n]:ORIG[n]);try{drawMap();if(S.mm10)legend11()}catch(e){}};
 const _c=colOf11;colOf11=function(i){if(!PREF22.cb)return _c(i);if(i===MY)return'#1d1d1d';if(S.mm10==='war'){const r=_c(i);return r==='#c8281e'?'#d95f02':r==='#2f9e44'?'#2a4a9a':r}return _c(i)};
 const _p=paintMap;paintMap=function(){_p();if(!PREF22.cb||S.pick||S.mm10!=='rel')return;try{defs();document.querySelectorAll('.cp').forEach(p=>{const i=p.dataset.i;if(i===MY||!CD[i])return;p.setAttribute('fill','url(#cbp'+lv(i)+')');p.setAttribute('fill-opacity','.45')})}catch(e){}};
 const _pr=pref22;pref22=function(k,v){_pr(k,v);if(k==='cb')cb22apply()};
 if(PREF22.cb)setTimeout(cb22apply,800)})();
/* coverage scan: lists English text nodes that have no Arabic yet (test #arcov22) */
window.arScan22=function(){const o=new Set();const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let x;while((x=w.nextNode())){const t=x.nodeValue.trim();const p=x.parentNode;if(!t||/SCRIPT|STYLE/.test(p.nodeName)||/^[\d\s.,%+\-\/:xKMkm]+$/.test(t))continue;if(/[A-Za-z]{3,}/.test(t))o.add(t.slice(0,80))}return[...o]};
if(location.hash==='#arcov22')setTimeout(()=>{try{S.name='T';S.pick=false;beginGame('EGY');closeModal();PREF22.lang='ar';PREF22.dig='ar';lang22();const scr={menu:()=>openMenu(),set:()=>openSet22(),gov:()=>openGov(),res:()=>openResearch(),tre:()=>openTreasury(),army:()=>openArmy(),quests:()=>openQuests(),mail:()=>openMail(),news:()=>openNews(),rocket:()=>openRocket(),trade:()=>openTrade(),pop:()=>popRules(),resrc:()=>openRes(0),country:()=>onCountry('DEU'),build:()=>{try{openBuild()}catch(e){openBuildSheet&&openBuildSheet()}}};const out={};let i=0;const ks=Object.keys(scr);const next=()=>{if(i>=ks.length){const pre=document.createElement('pre');pre.id='arcov';pre.textContent='ARCOV '+JSON.stringify(out);document.body.appendChild(pre);return}const k=ks[i++];try{scr[k]()}catch(e){out[k]=['ERR '+e]}setTimeout(()=>{if(!out[k])out[k]=arScan22();try{closeModal()}catch(e){}setTimeout(next,150)},300)};next()}catch(e){document.body.innerHTML='<pre>ARCOV ERR '+e+'</pre>'}},1500);
