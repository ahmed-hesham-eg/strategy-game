/* ===== autosave: continue where you left off ===== */
const SV={ver:1,max:44000,last:'',busy:false,base:{},err:'',saves:0};
(function(){Object.keys(CD).forEach(i=>{const o={};for(const k in CD[i]){const v=CD[i][k];if(v===null||/^(number|string|boolean)$/.test(typeof v)||(Array.isArray(v)&&v.every(x=>x===null||typeof x!=='object')))o[k]=JSON.stringify(v)}SV.base[i]=o})})();
if(!window.WSAVE){window.WSAVE={get:async()=>{try{return localStorage.getItem('ws_save')}catch(e){return null}},set:async(s)=>{try{localStorage.setItem('ws_save',s)}catch(e){}},clear:async()=>{try{localStorage.removeItem('ws_save')}catch(e){}}}}
function svSnap(){const cd={};for(const i in SV.base){const o={};let n=0;for(const k in SV.base[i]){const v=CD[i][k];if(JSON.stringify(v)!==SV.base[i][k]){o[k]=v;n++}}if(n)cd[i]=o}
  return{v:SV.ver,my:MY,S:S,cd:cd,pr:PARTRES,b0:{r:base0.r,i:base0.i}}}
async function svEnc(str){if(typeof CompressionStream==='undefined')return 'r1:'+str;
  const cs=new Blob([str]).stream().pipeThrough(new CompressionStream('gzip'));const buf=new Uint8Array(await new Response(cs).arrayBuffer());let s='';for(let i=0;i<buf.length;i+=8192)s+=String.fromCharCode.apply(null,buf.subarray(i,i+8192));return 'g1:'+btoa(s)}
async function svDec(t){if(t.slice(0,3)==='r1:')return t.slice(3);if(t.slice(0,3)!=='g1:')throw new Error('bad save');
  const b=atob(t.slice(3));const u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);
  const ds=new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'));return await new Response(ds).text()}
async function svSave(force){if(SV.busy||!S||S.pick||!S.missions||!S.name)return;SV.busy=true;
  try{if(S.over){await WSAVE.clear();SV.last='';return}
    const j=JSON.stringify(svSnap());if(j===SV.last&&!force)return;const e=await svEnc(j);
    if(e.length>SV.max){SV.err='Save is too large ('+e.length+')';return}
    await WSAVE.set(e);SV.last=j;SV.saves++;SV.err=''}
  catch(er){SV.err=String(er&&er.message||er)}finally{SV.busy=false}}
function svRestore(d){if(!d||d.v!==SV.ver||!CD[d.my]||!d.S||typeof d.S.day!=='number'||!d.S.missions)throw new Error('bad data');
  MY=d.my;S=d.S;S.pick=false;S.sel=null;
  for(const i in d.cd){if(CD[i])Object.assign(CD[i],d.cd[i])}
  Object.keys(PARTRES).forEach(k=>delete PARTRES[k]);Object.assign(PARTRES,d.pr||{});base0.r=d.b0.r;base0.i=d.b0.i;
  clearInterval(window._tm);S.speed=0;
  const pb=$('#pickbar');pb.style.display='none';$('#app').classList.remove('picking');closeMain();_LY=null;
  $('#flagw').innerHTML=flag(MY,40,40,'width:100%;height:100%');const sv=$('#flagw svg');if(sv)sv.setAttribute('preserveAspectRatio','xMidYMid slice');
  $('#rlegend').style.display=S.rmode?'flex':'none';const rb=$('#rmbtn');if(rb)rb.classList.toggle('on',!!S.rmode);
  centerOn(MY,.55);updHUD();measure();drawMap();SV.last=JSON.stringify(svSnap())}
async function svLoad(){try{const t=await WSAVE.get();if(!t)return null;const d=JSON.parse(await svDec(t));if(!d||d.v!==SV.ver||!CD[d.my])return null;return d}catch(e){SV.err='load: '+(e&&e.message||e);return null}}
function svContinue(){const d=SV.pending;if(!d)return;
  try{const de=document.documentElement;const rq=de.requestFullscreen||de.webkitRequestFullscreen;if(rq){const p=rq.call(de,{navigationUI:'hide'});if(p&&p.then)p.then(lockLand,lockLand);else lockLand()}else lockLand()}catch(e){try{lockLand()}catch(_){}}
  try{svRestore(d)}catch(e){SV.err='restore: '+e.message;toast('The saved game could not be opened. Starting fresh.');return startGame()}
  const s=$('#start');s.classList.add('gone');setTimeout(()=>{s.style.display='none'},400);toast('Game loaded. Press play to continue.')}
async function svInit(){if(ISTEST&&!/svt/.test(location.hash))return;
  const d=await svLoad();if(!d)return;SV.pending=d;const s=$('#start');if(!s)return;
  const stc=s.querySelector('.stc'),go=$('#stbtn');if(!stc||!go||$('#stcont'))return;
  const b=document.createElement('div');b.className='btn green stgo';b.id='stcont';
  b.innerHTML='Continue<br><span style="font-size:12px;font-weight:600">'+CD[d.my].name+', day '+d.S.day+(d.__slot50?' ('+d.__slot50+')':'')+'</span>';b.addEventListener('click',svContinue);
  go.parentNode.insertBefore(b,go);go.textContent='New Game'}
const _ng8=newGame;newGame=function(){if(S&&!S.pick&&S.missions&&S.day>0){infoModal('Start a new game?','<p class="pt">Your saved game stays until the new game starts. Then it is replaced. Start over?</p>','man',['Yes, new game','enterPick()'])}else _ng8()};
if(!ISTEST||/svt/.test(location.hash)){setInterval(()=>{},15000);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)svSave()});window.addEventListener('pagehide',()=>{svSave()})}
setTimeout(svInit,50);
