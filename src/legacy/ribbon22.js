/* ribbon22.js (2.2): the bottom ribbon - six round embossed brass buttons with their own emblems,
   and a small progress bar under a button while work is running. */
(function(){
/* --- the six emblems, drawn in the same 32x32 space as the rest of the icons --- */
const B='#f2d79a',D='#7a5410',SW='#fff6d8';
const EM={
 medal:'<circle cx="16" cy="13" r="8.4" fill="#e8c24a" stroke="'+D+'" stroke-width="1.8"/><path d="M16 8.4l1.7 3.4 3.7.5-2.7 2.6.7 3.7L16 16.9l-3.4 1.7.7-3.7-2.7-2.6 3.7-.5z" fill="'+SW+'"/><path d="M11 20l-3 9 4-2.2 4 2.2 4-2.2 4 2.2-3-9" fill="none" stroke="'+D+'" stroke-width="2" stroke-linejoin="round"/><path d="M6 15c-2 4-2 8 1 11M26 15c2 4 2 8-1 11" fill="none" stroke="#2f6a34" stroke-width="2" stroke-linecap="round"/>',
 chart:'<path d="M4 12l7 6 5-4 8-7" fill="none" stroke="'+SW+'" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M24 7h4v4" fill="none" stroke="'+SW+'" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="8" cy="26" rx="5" ry="2.2" fill="#e8c24a" stroke="'+D+'" stroke-width="1.4"/><ellipse cx="8" cy="23" rx="5" ry="2.2" fill="#f2d79a" stroke="'+D+'" stroke-width="1.4"/><ellipse cx="20" cy="26" rx="5" ry="2.2" fill="#e8c24a" stroke="'+D+'" stroke-width="1.4"/><ellipse cx="20" cy="23" rx="5" ry="2.2" fill="#f2d79a" stroke="'+D+'" stroke-width="1.4"/>',
 dome:'<path d="M16 4c-5 2-8 6-8 11h16c0-5-3-9-8-11z" fill="'+B+'" stroke="'+D+'" stroke-width="1.6"/><path d="M16 4v11" stroke="'+D+'" stroke-width="1"/><rect x="6" y="16" width="20" height="2.6" fill="'+B+'" stroke="'+D+'" stroke-width="1.2"/><path d="M8 19h2.6v7H8zM14.7 19h2.6v7h-2.6zM21.4 19h2.6v7h-2.6z" fill="'+B+'" stroke="'+D+'" stroke-width="1.2"/><rect x="6" y="26" width="20" height="2.4" fill="'+B+'" stroke="'+D+'" stroke-width="1.2"/><path d="M16 1v3" stroke="'+D+'" stroke-width="1.6"/><path d="M16 1h5l-1.4 1.6L21 4h-5z" fill="#c8281e" stroke="#7a1010" stroke-width=".8"/>',
 crane:'<path d="M7 29V8h2.6v21z" fill="'+B+'" stroke="'+D+'" stroke-width="1.4"/><path d="M7 8h18v2.4H7z" fill="'+B+'" stroke="'+D+'" stroke-width="1.4"/><path d="M22 10v6" stroke="'+D+'" stroke-width="1.2"/><path d="M22 16l2 2-2 2-2-2z" fill="'+B+'" stroke="'+D+'" stroke-width="1"/><path d="M4 29h12v2H4z" fill="'+D+'"/><path d="M13 20c0-3 6-3 6 0v3h-6z" fill="#f2a63a" stroke="#6b3a08" stroke-width="1.4"/><path d="M11 23h10v1.8H11z" fill="#e08a1a" stroke="#6b3a08" stroke-width="1.2"/>',
 shield:'<path d="M16 3l10 3.4v8c0 6.6-4.4 10.6-10 13-5.6-2.4-10-6.4-10-13v-8z" fill="'+B+'" stroke="'+D+'" stroke-width="1.8"/><path d="M8 20h15l-2 4H10z" fill="#5f6a52" stroke="#20261a" stroke-width="1.2"/><path d="M11 15h8l2 5H9z" fill="#7c8768" stroke="#20261a" stroke-width="1.2"/><path d="M19 16h6" stroke="#20261a" stroke-width="2"/>',
 flask:'<path d="M12 3h8v8l7 14a3 3 0 01-3 4H8a3 3 0 01-3-4l7-14z" fill="#dff1ff" stroke="#3a6a9a" stroke-width="2"/><path d="M8 22h16l3 4a2 2 0 01-2 3H7a2 2 0 01-2-3z" fill="#e84a3a"/>',
 globe:'<circle cx="15" cy="16" r="10" fill="#4a8fc0" stroke="'+D+'" stroke-width="1.8"/><path d="M5 16h20M15 6c-3.4 3-3.4 17 0 20M15 6c3.4 3 3.4 17 0 20" fill="none" stroke="#dff0ff" stroke-width="1.3"/><path d="M22 22c4-2 7-1 8 1-3-1-5 0-6 2" fill="none" stroke="#3f8a46" stroke-width="2" stroke-linecap="round"/><ellipse cx="24" cy="25" rx="2.4" ry="1.4" fill="#3f8a46" transform="rotate(-25 24 25)"/><ellipse cx="20.6" cy="22.6" rx="2.2" ry="1.3" fill="#2f7a38" transform="rotate(30 20.6 22.6)"/>'
};
const NAV22=[
 ['medal','Leader and missions','openQuests()','q'],
 
 ['dome','Government','openGov()','g'],
 ['crane','Construction','openBuild()','b'],
 ['shield','Military','openArmy()','m'],
 ['globe','Diplomacy','openEmbassy()','d'],
 ['flask','Research','openResearch()','r']];
const st=document.createElement('style');
st.textContent='#nav{display:flex;align-items:center;justify-content:center;gap:5px;position:absolute;left:55%;transform:translateX(-50%);bottom:3px}'
 +'.rb22{position:relative;width:34px;height:34px;border-radius:50%;cursor:pointer;display:flex;align-items:center;justify-content:center;'
 +'background:radial-gradient(circle at 34% 26%,#fbeec4,#e2b957 42%,#b07f24 76%,#6b4a12 100%);'
 +'border:2px solid #5e3f0e;box-shadow:inset 0 2px 3px #fff9,inset 0 -3px 6px #00000055,0 2px 4px #00000066;transition:transform .08s}'
 +'.rb22:active{transform:translateY(1px) scale(.97)}.rb22.on{box-shadow:inset 0 2px 3px #fff9,inset 0 -3px 6px #00000055,0 0 0 2px #ffe9a8,0 0 9px #ffd465aa}'
 +'.rb22 svg{width:21px;height:21px;filter:drop-shadow(0 1px 0 #fff6)}'
 +'.rb22 .rpb22{position:absolute;left:5px;right:5px;bottom:-3px;height:3px;background:#2a1d08;border:1px solid #6b4a12;border-radius:2px;overflow:hidden}'
 +'.rb22 .rpb22 i{display:block;height:100%;background:linear-gradient(#ffe9a8,#e2a83a)}'
 +'@media (max-height:360px){.rb22{width:30px;height:30px}.rb22 svg{width:19px;height:19px}}';
document.head.appendChild(st);
function bar22(kind){
  try{
    
    if(kind==='b'){const q=(S.q||[]).filter(x=>x.t==='build');if(!q.length)return 0;
      const x=q[0];return Math.max(4,Math.round(100*(1-x.left/Math.max(1,x.qty||x.total||x.days||1))))}
    if(kind==='m'){const q=(S.q||[]).filter(x=>x.t==='train');if(!q.length)return 0;
      const x=q[0];return Math.max(4,Math.round(100*(1-x.left/Math.max(1,x.qty||x.total||x.days||1))))}
    if(kind==='e'){const q=(S.q||[]).filter(x=>x.t==='trade');if(!q.length)return 0;
      const x=q[0];return Math.max(4,Math.round(100*(1-x.left/Math.max(1,x.total||1))))}
    if(kind==='g'){return 0}
    if(kind==='d'){return 0}
    if(kind==='q'){try{const M=S.missions||[],m=M[S.mi];if(!m||!S.mReady)return 0;
      const p=Math.min(100,Math.round(100*Math.min(mprog(m),m.n)/Math.max(1,m.n)));return Math.max(4,p)}catch(e){return 0}}
  }catch(e){}
  return 0;
}
const _setNav=setNav;
setNav=function(g,tab){
  if(g)return _setNav.apply(this,arguments);       /* a country sheet keeps its own hex tabs */
  try{
    let h='';
    NAV22.forEach(n=>{const w=bar22(n[3]);
      h+='<div class="rb22" title="'+n[1]+'" onclick="'+n[2]+'"><svg viewBox="0 0 32 32">'+EM[n[0]]+'</svg>'+(w?'<div class="rpb22"><i style="width:'+w+'%"></i></div>':'')+'</div>'});
    const el=document.getElementById('nav');if(el)el.innerHTML=h;
  }catch(e){_setNav.apply(this,arguments)}
};
/* refresh the bars as the game runs */
const _uh=updHUD;
updHUD=function(){const r=_uh.apply(this,arguments);try{if(!document.querySelector('#nav .rb22,#nav .hex'))setNav(null);
  else{const w={b:bar22('b'),m:bar22('m'),e:bar22('e'),q:bar22('q')};const bs=document.querySelectorAll('#nav .rb22');
    NAV22.forEach((n,i)=>{const el=bs[i];if(!el)return;const v=w[n[3]]||0;let b=el.querySelector('.rpb22');
      if(!v){if(b)b.remove();return}
      if(!b){el.insertAdjacentHTML('beforeend','<div class="rpb22"><i></i></div>');b=el.querySelector('.rpb22')}
      const it=b.querySelector('i');if(it)it.style.width=v+'%'})}}catch(e){}return r};
window.RIB22={EM,NAV22,bar:bar22,refresh:function(){setNav(null)}};
if(location.hash==='#bar22'){setTimeout(function(){
 var out={err:[],btns:0,bars:0,w:'',open:false};
 window.addEventListener('error',function(e){out.err.push(String(e.message))});
 try{
  S.name='T';S.pick=false;beginGame('EGY');closeModal();S.speed=0;
  out.frozen=Object.isFrozen(S);out.qt=typeof S.q;out.seal=Object.isSealed(S);out.keys=Object.keys(S).join(',');out.win=typeof window.S;out.same=(window.S===S);out.wq=(window.S&&window.S.q)?window.S.q.length:'-';out.wfz=window.S?Object.isFrozen(window.S):'-';
  setNav(null);
  out.btns=document.querySelectorAll('#nav .rb22').length;
  try{if(S.q)S.q.push({t:'build',id:'farm',qty:3,left:2})}catch(e2){out.perr=e2.message}
  setNav(null);
  out.bars=document.querySelectorAll('#nav .rpb22').length;out.b=bar22('b');out.f=(S.q||[]).filter(function(x){return x.t==='build'}).length;out.tt=(S.q||[]).map(function(x){return x.t}).join('+');out.ql=S.q.length;
  var i=document.querySelector('#nav .rpb22 i');out.w=i?i.style.width:'';
  out.open=document.querySelectorAll('#nav .rb22').length===6;
 }catch(e){out.err.push(e.message)}
 console.log('BAR22 '+JSON.stringify(out));
},1200)}

})();
