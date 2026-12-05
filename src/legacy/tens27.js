/* tens27.js (2.7): crisis tension. A countdown chip shows the days left on the pending decision.
   Before trouble with a hostile neighbour there are two clear warnings and a deadline.
   Calm: inbox messages only, no popups. If the deadline passes with relations still bad, relations fall. */
(function(){
function left27(){try{if(S.scene9){const c=(typeof card10==='function')?card10(S.scene9):null;const ti=c?c.title:'Decision';if(window.decHold9&&decHold9())return{k:'dec',l:9999,t:ti+': waits for you'};const l=Math.max(0,scene9Lapse22()-(S.day-S.scene9.d0));return{k:'dec',l:l,t:ti+': '+l+' day'+(l===1?'':'s')+' left'}}}catch(e){}return null}
function ten27(){const t=S.t27;if(!t||t.done)return null;const l=Math.max(0,t.d0+t.dl-S.day);return{k:'ten',l:l,iso:t.iso,t:CD[t.iso].name+': '+(t.st>=2?'final warning, ':'warning, ')+l+(l===1?' day':' days')}}
function chip27(){
  try{
    const w=document.getElementById('mapw');if(!w)return;let e=document.getElementById('ten27');
    const a=ten27(),b=left27();const x=(a&&b)?(a.l<=b.l?a:b):(a||b);
    if(!x||S.pick||S.over){if(e)e.style.display='none';return}
    if(!e){e=document.createElement('div');e.id='ten27';e.style.cssText='position:absolute;left:62px;top:46px;z-index:30;padding:3px 10px;border-radius:12px;font:700 11px system-ui,sans-serif;cursor:pointer;border:1px solid #7a1a1a;box-shadow:0 1px 4px rgba(0,0,0,.4)';
      e.addEventListener('click',function(){try{const y=e._x;if(y&&y.k==='ten')openLeader26(y.iso);else openScene9()}catch(_){}});w.appendChild(e)}
    e._x=x;e.style.display='block';const hot=x.l<=7;e.style.background=hot?'#a81818':'#f3e6bf';e.style.color=hot?'#fff':'#3a2708';e.textContent=(hot?'! ':'')+x.t}
  catch(e){}
}
const _td=tickDay;
tickDay=function(){const r=_td.apply(this,arguments);
  try{
    if(!MY||S.over||!S.day||S.pick)return r;
    const t=S.t27;
    if(t&&!t.done){
      const c=CD[t.iso],age=S.day-t.d0,rel=S.rel[t.iso];
      if(rel>=45){t.done=1;inbox10({cat:'diplomacy',title:'Tension eased with '+c.name,from:'Foreign office',body:'<p class="pt" style="font-size:12px">Talks worked. '+c.name+' pulled its troops back from the border.</p>'});wnews('Tension eased with '+c.name+'.');S.t27next=S.day+40+Math.floor(Math.random()*30)}
      else if(age>=t.dl){t.done=1;S.rel[t.iso]=Math.max(0,rel-10);try{rlog22(t.iso,S.rel[t.iso]-rel,'Deadline passed: '+c.name)}catch(e){}S.t27fail=(S.t27fail||0)+1;inbox10({cat:'diplomacy',title:'Deadline passed: '+c.name,from:'Foreign office',body:'<p class="pt" style="font-size:12px">You did not calm things down in time. Relations with '+c.name+' fell by 10, to '+Math.round(S.rel[c.iso])+'. No war has been declared and no army is moving against you. If relations keep falling, the next crisis can lead to war. Gifts, a pact or an embassy can still repair them.</p>'});wnews('Deadline passed. Relations with '+c.name+' fell.');S.t27next=S.day+40+Math.floor(Math.random()*30)}
      else if(age>=Math.floor(t.dl/2)&&t.st<2){t.st=2;inbox10({cat:'diplomacy',title:'FINAL warning: '+c.name+' ('+(t.dl-age)+' days)',from:'Foreign office',body:'<p class="pt" style="font-size:12px">'+c.name+' is moving forces. You have '+(t.dl-age)+' days. Raise relations above 45 with a gift, a pact or an embassy.</p>'});wnews('Final warning from '+c.name+'.')}
    }else if(S.day>=(S.t27next||(S.t27next=S.day+30))&&!evOpen()){
      const ids=Object.keys(CD).filter(i=>i!==MY&&!(S.cap&&S.cap[i])&&CD[i].army&&S.rel[i]<35).sort((a,b)=>CD[b].army-CD[a].army).slice(0,6);
      if(ids.length){const iso=ids[Math.floor(Math.random()*ids.length)],c=CD[iso];
        S.t27={iso:iso,d0:S.day,dl:20,st:1};S.t27log=(S.t27log||0)+1;
        inbox10({cat:'diplomacy',title:'Warning: '+c.name+' gathers troops',from:'Foreign office',body:'<p class="pt" style="font-size:12px">Our scouts report troops moving to the border of '+c.name+'. You have 20 days. Raise relations above 45 with a gift, a pact or an embassy, or they will fall further.</p>'});
        wnews('Warning: '+c.name+' gathers troops. 20 days.')}
      else S.t27next=S.day+10}
    chip27();
  }catch(e){console.log('t27',e)}
  return r};
setInterval(chip27,1500);
window.TENS27={chip:chip27,left:left27,ten:ten27};
if(location.hash==='#tens27'){setTimeout(function(){
 var out={err:[],chip:'',hot:0,warn:0,final:0,eased:0,failed:0,relDrop:0};
 window.addEventListener('error',function(e){out.err.push(String(e.message))});
 try{
  S.name='T';S.pick=false;beginGame('EGY');closeModal();S.hoff=1;S.coins=5e6;
  Object.keys(CD).forEach(function(i){if(i!==MY)S.rel[i]=10});
  S.scene9={id:Object.keys(window.EV10||{})[0]||'x',d0:S.day-20,tk:{}};
  out.chipDec=(left27()||{}).t;
  S.scene9=null;
  for(var z=0;z<3;z++)tickDay();S.t27next=S.day;tickDay();out.warn=S.t27?1:0;var iso=S.t27&&S.t27.iso;
  out.chip=(document.getElementById('ten27')||{}).textContent;
  for(var d=0;d<10;d++)tickDay();out.final=(S.t27&&S.t27.st===2)?1:0;
  var r0=S.rel[iso];for(var d=0;d<12;d++)tickDay();out.failed=S.t27fail||0;out.relDrop=r0-S.rel[iso]>0?1:0;
  S.t27next=S.day;tickDay();var iso2=S.t27&&S.t27.iso;S.rel[iso2]=60;tickDay();out.eased=S.t27&&S.t27.done?1:0;
  var hot=document.getElementById('ten27');out.hot=hot?1:0;
 }catch(e){out.err.push(e.message)}
 console.log('AUDIT '+JSON.stringify(out));console.log('TENS27 '+(out.err.length?'FAIL ':'PASS ')+JSON.stringify(out));
},1400)}
})();
