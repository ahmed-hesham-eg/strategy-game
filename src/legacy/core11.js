/* systems/relations.js + ui/mapmodes.js + inbox v2 + alert banner + prestige */
/* ---------- prestige replaces gems: earned by playing ---------- */
RNAME.gems='Prestige';
ICONS.gem='<g transform="translate(16 16)"><circle r="12" fill="#e8c24a" stroke="#6a4a10" stroke-width="2"/><path d="M0-8l2.4 5 5.4.7-4 3.8 1 5.4L0 4.2-4.8 6.9l1-5.4-4-3.8 5.4-.7z" fill="#fff4c0" stroke="#6a4a10" stroke-width="1" stroke-linejoin="round"/></g>';
exGem=function(){toast('Prestige is earned by playing, not bought')};
(function(){const _g=claimGift;claimGift=function(){if(S.gift<1){toast('The daily gift is not ready yet');return}S.gift--;S.gems+=5;toast('+5 prestige from the gift');updHUD()}})();
/* ---------- relations: itemized from real state ---------- */
const LVL11=[[20,'Hostility','#8a1a14'],[40,'Tension','#e8892f'],[60,'Neutral','#cfc86a'],[80,'Friendship','#7ccf6a'],[101,'Alliance','#117a2e']];
function lvl11(v){return LVL11.find(x=>v<x[0]+(x[0]===20?1:x[0]===40?1:x[0]===60?1:x[0]===80?1:0)-0)||LVL11[4]}
function lvlOf11(v){return v<=20?LVL11[0]:v<=40?LVL11[1]:v<=60?LVL11[2]:v<=80?LVL11[3]:LVL11[4]}
function wars11(i){return (W().r||[]).filter(x=>x.kind==='war'&&(x.a===i||x.b===i))}
function enemiesOf11(i){const s=new Set();wars11(i).forEach(x=>s.add(x.a===i?x.b:x.a));return s}
function allies11(i){const s=new Set();(W().r||[]).forEach(x=>{if(x.kind==='alliance'&&(x.a===i||x.b===i))s.add(x.a===i?x.b:x.a)});if(i===MY)Object.keys(S.fl).forEach(k=>{if(S.fl[k].alliance&&!S.cap[k])s.add(k)});else if(S.fl[i]&&S.fl[i].alliance)s.add(MY);return s}
function relWhy11(i){const c=CD[i],me=CD[MY],R=[],f=S.fl[i]||{},add=(v,t)=>{if(v)R.push([v,t])};
 add(f.alliance?25:0,'Defensive alliance');add(f.pact?10:0,'Non-aggression pact');add(f.trade?8:0,'Trade agreement');add(f.embassy?4:0,'Embassy open');add(f.research?3:0,'Research contract');
 add(c.ide===me.ide?8:-6,c.ide===me.ide?'Same ideology ('+c.ide+')':'Different ideology');add(c.rel===me.rel?6:-4,c.rel===me.rel?'Same religion':'Different religion');
 const w=W().r;if(w.some(x=>x.kind==='embargo'&&((x.a===MY&&x.b===i)||(x.b===MY&&x.a===i))))add(-12,'Sanctions between you');
 if(wars11(i).some(x=>x.a===MY||x.b===MY))add(-30,'At war with you');
 const en=enemiesOf11(MY),he=enemiesOf11(i);let sh=0;en.forEach(e=>{if(he.has(e))sh++});if(sh)add(5*sh,'Shared enemy');
 const ar=allies11(MY),al=allies11(i);let sa=0;ar.forEach(e=>{if(al.has(e))sa++});if(sa)add(3*sa,'Shared allies');
 const ne=[...enemiesOf11(i)].filter(e=>allies11(MY).has(e));if(ne.length)add(-6,'At war with your ally '+CD[ne[0]].name);
 if(S.cap[i])add(0,'');
 const sum=R.reduce((a,x)=>a+x[0],0),base=40,score=Math.round(S.rel[i]!==undefined?S.rel[i]:40),rest=score-base-sum;
 R.unshift([base,'Starting point between states']);if(Math.abs(rest)>=1)R.push([Math.round(rest),rest>0?'Past actions, gifts and good history':'Past actions and incidents']);
 return{score,lvl:lvlOf11(score),R}}
function relBadge11(i){return i===MY?100:Math.round(S.rel[i]!==undefined?S.rel[i]:40)}
(function(){const _t=tickDay;tickDay=function(){const p=S.rp11||{};if(S.day%14===0){S.rp11=S.rrec11||null;S.rrec11={};Object.keys(CD).forEach(i=>S.rrec11[i]=relBadge11(i))}_t()}})();
function relDelta11(i){const p=S.rp11;if(!p||p[i]===undefined)return 0;const d=relBadge11(i)-p[i];return d>=2?1:d<=-2?-1:0}
/* ---------- map modes ---------- */
const MM11=[['pol','Political','flag'],['rel','Relations','shake'],['eco','Economy','coin'],['res','Resources','iron'],['war','War','swords'],['bloc','Blocs','embassy']];
function setMode11(m){S.rmode=false;S.cmode=false;S.mm10=m==='pol'?null:m;['rmbtn','cmbtn'].forEach(id=>{const e=document.getElementById(id);if(e)e.classList.remove('on')});const b=document.getElementById('rmbtn');if(b)b.classList.toggle('on',!!S.mm10);
 const fl=document.getElementById('mm11');if(fl)fl.style.display='none';legend11();drawMap()}
function legend11(){const lg=$('#rlegend');if(!S.mm10){lg.style.display='none';return}lg.style.display='flex';lg.style.cssText+=';flex-wrap:wrap;max-width:300px;justify-content:flex-end;font-size:11px';let h='';const sw=(c,t)=>h+='<i style="background:'+c+';width:11px;height:11px;border-radius:2px;display:inline-block"></i>'+t+' ';
 if(S.mm10==='rel')LVL11.forEach(l=>sw(l[2],l[1]));
 if(S.mm10==='eco'){['#d8e8c0','#a8cf8a','#6fae5a','#3f8a46','#1f5f34'].forEach((c,i)=>sw(c,['small','','medium','','large'][i]));h='Economy size '+h}
 if(S.mm10==='res'){h='Deposits: ';['wood','iron','oil','concrete','rubber','rare','uranium','gold'].forEach(r=>h+='<svg viewBox="0 0 32 32" width="14" height="14">'+(ICONS[r]||ICONS.coin)+'</svg>'+(RNAME[r]||r)+' ')}
 if(S.mm10==='war'){sw('#c8281e','Enemy');sw('#2f9e44','Ally');sw('#f09a3a','Fighting others');sw('#8a8f96','Peace')}
 if(S.mm10==='bloc'){const B=blocs11();B.slice(0,3).forEach(b=>sw(b.col,b.name));Object.keys(IDC11).forEach(k=>sw(IDC11[k],k))}
 lg.innerHTML=h}
function blocs11(){const par={};const f=x=>par[x]===undefined||par[x]===x?(par[x]=x):(par[x]=f(par[x]));const u=(a,b)=>{par[f(a)]=f(b)};
 Object.keys(CD).forEach(i=>par[i]=i);(W().r||[]).forEach(x=>{if(x.kind==='alliance'&&CD[x.a]&&CD[x.b])u(x.a,x.b)});Object.keys(S.fl).forEach(k=>{if(S.fl[k].alliance&&!S.cap[k])u(MY,k)});
 const g={};Object.keys(CD).forEach(i=>{const r=f(i);(g[r]=g[r]||[]).push(i)});const pal=['#3a8bff','#e8892f','#9a5fc8','#2fae9a','#d8c030','#c8506a','#6a9a2a'];
 const L=Object.values(g).filter(a=>a.length>1).sort((a,b)=>(b.includes(MY)-a.includes(MY))||b.length-a.length);
 return L.map((a,n)=>({m:a,col:a.includes(MY)?'#3a8bff':pal[1+(n%6)],name:a.includes(MY)?'Your bloc':'Bloc of '+CD[a.slice().sort((p,q)=>CD[q].pop-CD[p].pop)[0]].name}))}
const IDC11={Democracy:'#8fc0e8',Authoritarian:'#b89a7a',Conservatism:'#c8b0d8',Socialism:'#e89a9a',Monarchy:'#e8d890'};
function ecoQ11(i){const v=CD[i].coins||CD[i].pop*.01;return v>3e7?4:v>1.2e7?3:v>4e6?2:v>1.2e6?1:0}
function colOf11(i){const m=S.mm10;if(i===MY)return'#3a8bff';
 if(m==='rel')return lvlOf11(relBadge11(i))[2];
 if(m==='eco')return['#d8e8c0','#a8cf8a','#6fae5a','#3f8a46','#1f5f34'][ecoQ11(i)];
 if(m==='res')return'#d9cfa6';
 if(m==='war'){const mine=wars11(MY).some(x=>x.a===i||x.b===i);if(mine)return'#c8281e';if(allies11(MY).has(i))return'#2f9e44';if(wars11(i).length)return'#f09a3a';return'#8a8f96'}
 if(m==='bloc'){const b=blocs11().find(b=>b.m.includes(i));return b?b.col:IDC11[CD[i].ide]||'#8a8f96'}return'#888'}
const _pm11=paintMap;paintMap=function(){_pm11();if(!S.mm10||S.pick)return;try{const bl=S.mm10==='bloc'?blocs11():null;document.querySelectorAll('.cp').forEach(p=>{const i=p.dataset.i,me=i===MY;p.setAttribute('fill',colOf11(i));p.setAttribute('fill-opacity',me?'.3':S.mm10==='rel'?'.2':S.mm10==='res'?'.4':'.42');p.setAttribute('stroke',me?'#d9b45a':'#fff');p.setAttribute('stroke-opacity',me?1:.8);p.setAttribute('stroke-width',me?2.6:1)});
 const k=V.k,ov=$('#ov');let ex='';const P=i=>[V.x+CD[i].m.cx*k,V.y+CD[i].m.cy*k];
 if(S.mm10==='rel'||S.mm10==='war'){const O=(S.hl22&&CD[S.hl22]&&!S.cap[S.hl22])?S.hl22:MY;const A=allies11(O),E=new Set([...enemiesOf11(O)]);
  const fade=k>1.4?Math.max(.2,1.4/k*.5):.6,me=P(O),cnt={a:0,e:0};
  const ln=(i,col,dash)=>{const q=P(i);if(q[0]<-50||q[0]>MW+50||q[1]<-50||q[1]>MH+50)return;const mx=(me[0]+q[0])/2,my=(me[1]+q[1])/2-Math.hypot(q[0]-me[0],q[1]-me[1])*.16;ex+='<path d="M'+me[0].toFixed(1)+' '+me[1].toFixed(1)+' Q'+mx.toFixed(1)+' '+my.toFixed(1)+' '+q[0].toFixed(1)+' '+q[1].toFixed(1)+'" fill="none" stroke="'+col+'" stroke-width="1" stroke-linecap="round"'+(dash?' stroke-dasharray="6 5"':'')+' opacity="'+fade.toFixed(2)+'" pointer-events="none"/>'};
  const al=[...A].filter(i=>CD[i]&&i!==O).slice(0,4),en=[...E].filter(i=>CD[i]&&i!==O&&(S.mm10==='war'||(S.war&&0)||true)).slice(0,4);
  al.forEach(i=>ln(i,'#2f9e44',0));en.forEach(i=>ln(i,'#c01c1c',1));S.more22=Math.max(0,A.size+E.size-al.length-en.length)}
 ov.insertAdjacentHTML('afterbegin',ex)}catch(e){console.log('pm11',e)}};
const _l611=labels6;labels6=function(k){let o=_l611(k);if(!S.mm10||S.pick)return o;let b='';const RP=[];const re=/<g data-i="(\w+)"[^>]*><svg x="([\d.-]+)" y="([\d.-]+)" width="(\d+)" height="(\d+)"/g;let m;
 while((m=re.exec(o))){const i=m[1],x=+m[2],y=+m[3],w=+m[4],h=+m[5],cx=x+w/2;if(y<42)continue;
  if(S.mm10==='rel'){const v=relBadge11(i),d=i===MY?0:relDelta11(i);const t=(i===MY?'YOU':v)+(d?(d>0?' \u25B2':' \u25BC'):'');const bw=t.length*7+10;b+='<g pointer-events="none"><rect x="'+(cx-bw/2).toFixed(1)+'" y="'+(y-16).toFixed(1)+'" width="'+bw+'" height="14" rx="7" fill="#1d2a1c" fill-opacity=".85" stroke="'+(i===MY?'#3a8bff':lvlOf11(v)[2])+'" stroke-width="1.5"/><text x="'+cx.toFixed(1)+'" y="'+(y-5.5).toFixed(1)+'" text-anchor="middle" font-size="11" font-weight="700" font-family="sans-serif" fill="'+(d>0?'#7cf08a':d<0?'#ff8a7a':'#fff')+'">'+t+'</text></g>'}
  if(S.mm10==='res'&&CD[i]){const D=(CD[i].dep||[]).slice(0,5),n=D.length;if(!n)continue;const kk=V.k;const full=kk>=.75&&n*16;const w=full||20,rc=[cx-w/2,y-18,w,16];
   const clash=RP.some(q=>rc[0]<q[0]+q[2]&&rc[0]+rc[2]>q[0]&&rc[1]<q[1]+q[3]&&rc[1]+rc[3]>q[1]);
   if(!clash&&full){RP.push(rc);D.forEach((r,j)=>{const ix=cx-n*8+j*16;b+='<g pointer-events="none"><circle cx="'+(ix+8).toFixed(1)+'" cy="'+(y-10).toFixed(1)+'" r="8" fill="#1d2a1c" fill-opacity=".85"/><svg x="'+(ix+2).toFixed(1)+'" y="'+(y-16).toFixed(1)+'" width="12" height="12" viewBox="0 0 32 32">'+(ICONS[r]||ICONS.coin)+'</svg></g>'})}
   else{const rc2=[cx-9,y-18,18,16];if(RP.some(q=>rc2[0]<q[0]+q[2]&&rc2[0]+rc2[2]>q[0]&&rc2[1]<q[1]+q[3]&&rc2[1]+rc2[3]>q[1]))continue;RP.push(rc2);b+='<g pointer-events="none"><circle cx="'+cx.toFixed(1)+'" cy="'+(y-10).toFixed(1)+'" r="8" fill="#1d2a1c" fill-opacity=".9" stroke="#d9b24f"/><text x="'+cx.toFixed(1)+'" y="'+(y-6).toFixed(1)+'" text-anchor="middle" font-size="11" font-weight="700" font-family="sans-serif" fill="#fff">'+n+'</text></g>'}}
  if(S.mm10==='eco'){const q=ecoQ11(i);let bars='';for(let j=0;j<5;j++)bars+='<rect x="'+(cx-14+j*6).toFixed(1)+'" y="'+(y-6-(j+1)*2).toFixed(1)+'" width="4" height="'+((j+1)*2)+'" fill="'+(j<=q?'#ffe48a':'#555')+'" stroke="#1d2a1c" stroke-width=".6"/>';b+='<g pointer-events="none">'+bars+'</g>'}
  if(S.mm10==='war'&&i!==MY){const mine=wars11(MY).some(x=>x.a===i||x.b===i);const oth=wars11(i).length;if(mine||oth||allies11(MY).has(i)){const ch=mine?'WAR':oth?'WAR':'ALLY';const col=mine?'#c8281e':oth?'#f09a3a':'#2f9e44',bw=ch.length*7+10;b+='<g pointer-events="none"><rect x="'+(cx-bw/2).toFixed(1)+'" y="'+(y-16).toFixed(1)+'" width="'+bw+'" height="14" rx="7" fill="'+col+'" stroke="#1d2a1c"/><text x="'+cx.toFixed(1)+'" y="'+(y-5.5).toFixed(1)+'" text-anchor="middle" font-size="11" font-weight="700" font-family="sans-serif" fill="#fff">'+ch+'</text></g>'}}}
 return o+b};
/* mode picker flyout on the globe button; tap a country in a mode = why/info card */
(function(){const hr=document.getElementById('hudr');const fl=document.createElement('div');fl.id='mm11';fl.style.cssText='position:fixed;z-index:60;right:46px;top:40px;display:none;background:#e8d7b0;border:2px solid #b8912f;border-radius:8px;padding:4px;box-shadow:0 4px 12px #0008';
 fl.innerHTML=MM11.map(m=>'<div class="mmi" title="'+m[1]+'" data-m="'+m[0]+'" style="display:flex;align-items:center;justify-content:center;gap:7px;padding:3px 8px;font:12px/1.2 Georgia,serif;color:#2a2418;cursor:pointer;border-radius:5px;min-height:28px"><svg viewBox="0 0 32 32" width="26" height="26">'+(m[0]==='pol'?'<rect x="4" y="8" width="24" height="16" fill="#e8c24a" stroke="#2a2a30" stroke-width="2"/>':(ICONS[m[2]]||ICONS.coin))+'</svg></div>').join('');document.body.appendChild(fl);
 fl.addEventListener('click',e=>{const t=e.target.closest('.mmi');if(t){setMode11(t.dataset.m);fl.style.display='none'}});
 const rb=document.getElementById('rmbtn');if(rb){rb.setAttribute('onclick','');rb.onclick=()=>{const o=fl.style.display==='block';fl.style.display=o?'none':'block';legend11();if(!o)$('#rlegend').style.display='none'}}})();
toggleRel=function(){document.getElementById('rmbtn').onclick()};
(function(){const _o=onCountry;onCountry=function(i){if(S.mm10&&!S.pick&&i!==MY&&CD[i]){modeCard11(i);return}_o(i)}})();
function modeCard11(i){const c=CD[i];let b='';const fg='<svg viewBox="0 0 90 60" width="44" height="29" style="border:1px solid #2a2418;flex:none">'+flagInner(c.flag)+'</svg>';
 if(S.mm10==='rel'||S.mm10==='war'||S.mm10==='bloc'){const r=relWhy11(i);b='<div style="display:flex;align-items:center;gap:10px;margin-bottom:6px">'+fg+'<div><b style="font-size:14px">'+c.name+'</b><br><span style="font-size:12px">Relations with you: <b style="color:'+(r.score>60?'#17701f':r.score<=40?'#a81818':'#7a6a00')+'">'+r.score+' / 100, '+r.lvl[1]+'</b></span></div></div>';
  b+='<div style="font-size:12px;font-weight:700;margin:2px 0">Why</div>';r.R.forEach(x=>b+='<div style="display:flex;justify-content:space-between;gap:10px;font-size:12px;padding:3px 0;border-bottom:1px solid rgba(120,90,30,.25)"><span>'+x[1]+'</span><span style="font-weight:700;color:'+(x[0]>0?'#17701f':'#a81818')+'">'+(x[0]>0?'+':'')+x[0]+'</span></div>');
  const w=wars11(i);if(w.length)b+='<p class="pt" style="font-size:12px;margin-top:5px">At war with '+w.map(x=>CD[x.a===i?x.b:x.a].name).join(', ')+'.</p>'}
 else if(S.mm10==='eco'){b='<div style="display:flex;align-items:center;gap:10px;margin-bottom:6px">'+fg+'<b style="font-size:14px">'+c.name+'</b></div><div style="display:flex;justify-content:space-between;gap:10px;font-size:12px;padding:3px 0;border-bottom:1px solid rgba(120,90,30,.25)"><span>Population</span><span>'+fmt(c.pop)+'</span></div><div style="display:flex;justify-content:space-between;gap:10px;font-size:12px;padding:3px 0;border-bottom:1px solid rgba(120,90,30,.25)"><span>Treasury</span><span>'+fmt(c.coins||0)+'</span></div><div style="display:flex;justify-content:space-between;gap:10px;font-size:12px;padding:3px 0;border-bottom:1px solid rgba(120,90,30,.25)"><span>Army</span><span>'+fmt(c.army)+'</span></div><div style="display:flex;justify-content:space-between;gap:10px;font-size:12px;padding:3px 0;border-bottom:1px solid rgba(120,90,30,.25)"><span>Trade agreement with you</span><span>'+((S.fl[i]||{}).trade?'Yes':'No')+'</span></div>'}
 else{b='<div style="display:flex;align-items:center;gap:10px;margin-bottom:6px">'+fg+'<b style="font-size:14px">'+c.name+'</b></div><div style="font-size:12px;margin-bottom:4px">Deposits:</div><div style="display:flex;flex-wrap:wrap;gap:8px;font-size:12px">'+((c.dep||[]).map(r=>'<span style="display:flex;align-items:center;gap:3px"><svg viewBox="0 0 32 32" width="18" height="18">'+(ICONS[r]||ICONS.coin)+'</svg>'+(RNAME[r]||r)+'</span>').join('')||'None known')+'</div>'}
 fmodal(mdl('<div class="bn"><span>'+({rel:'Relations',eco:'Economy',res:'Resources',war:'War',bloc:'Blocs'}[S.mm10])+'</span></div><div class="ibody" style="flex-direction:column;overflow:auto;max-height:calc(100% - 90px)"><div class="itext" style="max-height:none;overflow:visible">'+b+'</div></div><div class="mfoot"><div class="btn green" onclick="closeModal()">Close</div><div class="btn gold" onclick="closeModal();_oc11(\''+i+'\')">Country sheet</div></div>','min(420px,calc(100% - 16px))'))}
const _oc11src=onCountry;function _oc11(i){const m=S.mm10;S.mm10=null;try{_oc11src(i)}finally{S.mm10=m}}
/* ---------- inbox v2: two panes, tabs, deadlines, delete all ---------- */
const TABS11=[['all','All'],['dip','Diplomacy'],['mil','Military'],['int','Intelligence'],['res','Research'],['home','Home']];
function tabOf11(m){if(m.tab)return m.tab;const c=m.cat,id=m.ev||m.id||'';if(/spy|agent|cover|intel/.test(id+m.title))return'int';if(c==='diplomacy')return'dip';if(c==='military'||c==='crisis')return'mil';if(/research|univers|lab/i.test(id+m.title))return'res';return'home'}
function mailItem11(m,flagIso){return m}
function senderIcon11(m){if(m.iso&&CD[m.iso])return'<svg viewBox="0 0 90 60" width="36" height="24" style="border:1px solid #2a2418;flex:none">'+flagInner(CD[m.iso].flag)+'</svg>';return ic('c_'+m.cat,30)}
S.mtab11=S.mtab11||'all';
openMail=function(sel){const b=S.inbox10||[];const tab=CFG_PARK.inbox_tabs?'all':(S.mtab11||'all');const L=b.map((m,i)=>[m,i]).filter(x=>tab==='all'||tabOf11(x[0])===tab);
 if(sel===undefined||typeof sel!=='number')sel=S.msel11;const cur=L.find(x=>x[1]===sel)||L[0];S.msel11=cur?cur[1]:undefined;if(cur&&!cur[0].read){cur[0].read=1}badge10();
 let t='';TABS11.forEach(x=>{const n=b.filter(m=>(x[0]==='all'||tabOf11(m)===x[0])&&!m.read).length;t+='<div onclick="S.mtab11=\''+x[0]+'\';S.msel11=undefined;openMail()" style="padding:3px 8px;font:700 12px Georgia,serif;border-radius:6px 6px 0 0;cursor:pointer;white-space:nowrap;background:'+(x[0]===tab?'#f6efd8':'rgba(255,255,255,.3)')+';border:1px solid #9a7a2a;border-bottom:0">'+x[1]+(n?' <span style="background:#c8102e;color:#fff;border-radius:7px;padding:0 4px;font-size:11px">'+n+'</span>':'')+'</div>'});
 let l='';if(!L.length)l='<p style="font-size:12px;padding:8px;margin:0">Nothing here.</p>';
 L.forEach(x=>{const m=x[0],i=x[1];const pend=m.ev&&S.scene9&&S.scene9.id===m.ev;l+='<div class="mr11" onclick="mailPick11('+i+')" style="display:flex;gap:7px;align-items:center;padding:5px;border-bottom:1px solid rgba(120,90,30,.3);cursor:pointer;background:'+(cur&&cur[1]===i?'rgba(255,224,130,.75)':m.read?'transparent':'rgba(255,255,255,.55)')+'">'+senderIcon11(m)+'<div style="flex:1;min-width:0"><div style="font-size:12px;line-height:1.2;font-weight:'+(m.read?'400':'700')+'">'+m.title+'</div><div style="font-size:11px;opacity:.75">'+dd10(m.d)+'</div>' +(pend?(window.decHold9&&decHold9()?'<div style="font-size:11px;font-weight:700;color:#7a4e00">Decision waits for you</div>':'<div style="font-size:11px;font-weight:700;color:#a81818">Reply needed by '+dd10(S.scene9.d0+scene9Lapse22()-1)+'</div>'):'')+'<div style="display:none">'+'</div></div>'+(m.read?'':'<i class="md11" style="width:8px;height:8px;border-radius:50%;background:#c8102e;flex:none"></i>')+'</div>'});
 let r='<p style="font-size:12px;padding:10px;margin:0">Select a message.</p>';
 if(cur){const m=cur[0];const pend=m.ev&&S.scene9&&S.scene9.id===m.ev,c=pend?card10(S.scene9):null;
  r='<div style="display:flex;gap:8px;align-items:center;margin-bottom:5px">'+senderIcon11(m)+'<div><b style="font-size:13px;line-height:1.2">'+m.title+'</b><div style="font-size:11px;opacity:.75">'+(m.from||'')+' &middot; '+dd10(m.d)+'</div></div></div>';
  if(pend){if(window.decHold9&&decHold9()){r+='<div style="font-size:11px;font-weight:700;color:#7a4e00;margin-bottom:4px">This decision waits for you. It does not expire.</div>'}else{const left=Math.max(0,scene9Lapse22()-(S.day-S.scene9.d0));r+='<div style="font-size:11px;font-weight:700;color:'+(left<=7?'#a81818':'#7a4e00')+';margin-bottom:4px">Reply by '+dd10(S.scene9.d0+scene9Lapse22()-1)+' ('+left+' days left)</div>'}}
  const _ah2=(window.innerHeight||800)<420?40:64;r+='<div style="height:'+_ah2+'px;border-radius:6px;overflow:hidden;border:1.5px solid #b8912f;display:flex;justify-content:center;background:#2a3a4a;margin-bottom:4px"><div style="width:100%;height:'+_ah2+'px">'+actThumb(evArt13(m.ev,m.cat),_ah2-12).replace('slice','meet')+'</div></div>';
  if(c){const tk3=c.tk||{};r+='<p class="pt" style="font-size:12px;margin:0 0 4px">'+c.text+'</p>';
   if(tk3.whyE)r+='<p class="pt" style="font-size:12px;margin:0 0 4px"><b>Why now:</b> '+tk3.whyE+' <span style="background:#5a3f12;color:#f6e7c6;border-radius:6px;padding:0 9px;min-height:34px;line-height:1.15;font-weight:700;cursor:pointer;white-space:nowrap;display:inline-flex;align-items:center" onclick="whyChain9()">Why is this happening? &#8250;</span></p>';
   if(c.ev.mean)r+='<p class="pt" style="font-size:12px;margin:0 0 4px"><b>What it means for you:</b> '+tok10(c.ev.mean,tk3)+'</p>';
   const AO3=({economy:['fin','ppl','war'],military:['war','for','fin'],politics:['ppl','for','fin'],energy:['fin','ppl','war'],disaster:['ppl','fin','war'],health:['ppl','fin','war'],diplomacy:['for','fin','war'],media:['ppl','spy','for'],crisis:['for','war','fin']})[m.cat]||['war','fin','for'];let sh3=0;
   const sn3={};for(const k of AO3.concat(['war','fin','for','spy','ppl'])){if(sh3>=3)break;if(sn3[k])continue;sn3[k]=1;if(c.ev.adv&&c.ev.adv[k]){r+=adv9(k,tok10(c.ev.adv[k],c.tk));sh3++}}
   r+='<div style="position:sticky;bottom:-7px;background:#f6efd8;padding-top:3px;margin:0 -2px">';
   c.ev.opts.forEach((o,j)=>{const nx=o.next?(((EVENTS.find(x=>x.id===o.next.id)||{}).title)||''):'';r+='<div class="btn '+(j?'green':'gold')+'" style="margin:4px 0 0;flex-direction:column;line-height:1.25;padding:3px 8px;height:auto" onclick="pickMail11('+j+')"><b style="font-size:12px">'+tok10(o.t,c.tk)+'</b><span style="font-size:11px;font-weight:700;background:rgba(255,248,224,.95);border-radius:6px;padding:2px 6px;margin-top:2px">'+pv10(o,c.tk)+(nx?' &middot; <span style="color:#7a4e00">Later: '+tok10(nx,c.tk)+'</span>':'')+'</span></div>'});
   r+='</div>'}
  else r+=(m.body||(m.ev?'<p class="pt">No answer was given. The matter passed.</p>':'<p class="pt" style="font-size:12px">'+(m.text||'')+'</p>'))}
 fmodal('<div class="dlg mdl" style="width:min(720px,calc(100% - 12px));height:calc(100% - 10px)"><div class="bn"><span>Inbox</span></div>'+(CFG_PARK.inbox_tabs?'':'<div style="display:flex;gap:3px;padding:4px 8px 0;overflow-x:auto;flex:none">'+t+'</div>')+'<div style="display:flex;flex:1;min-height:0;margin:0 8px;border:1px solid #9a7a2a;background:#f6efd8"><div style="width:42%;overflow:auto;border-right:1px solid #9a7a2a">'+l+'</div><div style="flex:1;overflow:auto;padding:7px">'+r+'</div></div><div class="mfoot" style="flex:none"><div class="btn green" onclick="closeModal()">Close</div><div class="btn gold" onclick="delMail11()">Delete all messages</div></div><div class="xb" onclick="closeModal()">'+ic('x',16)+'</div></div>')};
function mailPick11(i){const m=(S.inbox10||[])[i];if(!m)return;m.read=1;S.msel11=i;badge10();openMail(i)}
function pickMail11(j){pick9(j);openMail()}
function delMail11(){S.inbox10=[];S.msel11=undefined;badge10();openMail()}
mailOpen10=function(i){mailPick11(i)};
const _sc11=openScene9;openScene9=function(){const it=S.scene9;if(!it){openChron9();return}const ix=(S.inbox10||[]).findIndex(m=>m.ev===it.id);if(ix>=0&&!window._sc9solo){S.mtab11='all';mailPick11(ix);return}_sc11()};
/* ---------- messages from real events: treaties, wars, research, construction ---------- */
function snapS11(){return{fl:JSON.stringify(S.fl),war:(W().r||[]).filter(x=>x.kind==='war'&&(x.a===MY||x.b===MY)).map(x=>x.a+x.b).join(','),rd:S.rdone,bc:Object.values(S.bcnt||{}).reduce((a,b)=>a+b,0),nuke:0}}
const TREATY11={alliance:['Defensive alliance signed','Allies send troops if you are attacked. Relations with them rise.'],trade:['Trade agreement signed','Buy their goods at a 15% discount.'],pact:['Non-aggression pact signed','Neither side will attack the other.'],embassy:['Embassy opened','Better relations and new options with this country.'],research:['Research contract signed','Adds 1% to every research branch.']};
(function(){const _t=tickDay;tickDay=function(){const a=S.s11||snapS11();_t();if(S.over||!MY)return;try{const b=snapS11();
 const o=JSON.parse(a.fl),n=JSON.parse(b.fl);Object.keys(n).forEach(i=>{if(!CD[i])return;Object.keys(TREATY11).forEach(k=>{if(n[i][k]&&!(o[i]&&o[i][k])){const T=TREATY11[k];inbox10({cat:'diplomacy',tab:'dip',iso:i,title:T[0]+': '+CD[i].name,from:CD[i].name,body:'<p class="pt" style="font-size:12px">'+T[0]+' with '+CD[i].name+'.</p><p class="pt" style="font-size:12px">Bonus: '+T[1]+'</p>'})}})});
 if(b.war!==a.war){const nw=b.war.split(',').filter(x=>x&&!a.war.split(',').includes(x));nw.forEach(x=>{const iso=x.replace(MY,'');inbox10({cat:'military',tab:'mil',iso:CD[iso]?iso:undefined,title:'War: '+(CD[iso]?CD[iso].name:'a state')+' is at war with you',from:'Foreign ministry',body:'<p class="pt" style="font-size:12px">A state of war now exists between you and '+(CD[iso]?CD[iso].name:'another country')+'. Allies may be asked to help. Trade with them has stopped.</p>'});alert11('War declared against you','swords',4)})}
 if(b.rd>a.rd){inbox10({cat:'economy',tab:'res',title:'Research complete',from:'Ministry of Science',body:'<p class="pt" style="font-size:12px">A research level has been completed. New options may be open in the Research screen.</p>'});alert11('Research complete','flask',3)}
 if(b.bc>a.bc){alert11('Construction complete','hammer',3)}
 S.s11=b;
 if(S.day%30===0&&S.day>0){const pd=perDay();let g=0;const why=[];if(S.appr>=60){g++;why.push('mood above 60%')}if(elecGen()>=elecUse()){g++;why.push('power covers demand')}if(S.coins>pd.coins*30){g++;why.push('a healthy treasury')}if(g){S.gems+=g;inbox10({cat:'politics',tab:'home',title:'Prestige +'+g,from:'Your office',body:'<p class="pt" style="font-size:12px">Your government earned '+g+' prestige this month for '+why.join(', ')+'.</p>'})}}
 }catch(e){console.log('ev11',e)}}})();
/* ---------- top alert banner ---------- */
function alert11(t,icn,days){S.al11={t,ic:icn,until:S.day+days}}
(function(){const el=document.createElement('div');el.id='alert10';el.style.cssText='position:fixed;z-index:12;top:37px;left:50%;transform:translateX(-50%);display:none;align-items:center;gap:6px;max-width:60%;padding:3px 12px;border-radius:12px;font:700 12px Georgia,serif;color:#fff;cursor:pointer;box-shadow:0 2px 6px #0008;border:1.5px solid #1d2a1c;white-space:nowrap;overflow:hidden';document.body.appendChild(el);
 el.onclick=()=>{if(el.dataset.k==='short')openRes(0);else{el.style.display='none';S.al11=null}}})();
function alertUpd11(){const el=document.getElementById('alert10');if(!el||!MY||S.pick){return}if(document.querySelector('.dlg')){el.style.display='none';return}let t='',icn='',col='';
 if(S.al11&&S.al11.until>=S.day){t=S.al11.t;icn=S.al11.ic;col='#2e7d4a';el.dataset.k='msg'}
 else{const c=ctx10();const lst=[];if(c&&c.short.length)lst.push('Shortage: '+c.short.map(r=>RNAME[r]||r).join(', '));if(elecUse()>elecGen())lst.push('Power deficit');if(lst.length){t=lst.join('. ');icn='bolt';col='#b0341f';el.dataset.k='short'}}
 if(!t){el.style.display='none';return}el.style.background=col;el.innerHTML='<svg viewBox="0 0 32 32" width="16" height="16" style="flex:none">'+(ICONS[icn]||ICONS.info)+'</svg><span style="overflow:hidden;text-overflow:ellipsis">'+t+'</span>';el.style.display='flex'}
(function(){const _u=updHUD;updHUD=function(){_u();try{alertUpd11()}catch(e){}}})();
/* ---- test: every library decision mail renders a body and options; a displaced decision mail never renders empty ---- */
if(location.hash==='#mail59')setTimeout(()=>{const out={err:[]};try{
 S.name='T';S.pick=false;beginGame('EGY');closeModal();S.speed=0;S.hoff=1;PREF22.lang='ar';lang22();
 let checked=0;const D=EVENTS;
 for(let k=0;k<D.length;k++){const d=D[k];
  S.inbox10=[];S.msel11=undefined;S.scene9={id:d.id,d0:S.day,tk:{}};
  inbox10({cat:d.cat,title:d.title,from:'test',ev:d.id});
  openMail(0);
  const f2=document.getElementById('f2'),txt=(f2&&f2.innerText)||'';
  const opts=[...document.querySelectorAll('#f2 .btn')].filter(b=>/pickMail11\(/.test(b.getAttribute('onclick')||''));
  if(!opts.length)out.err.push('no options '+d.id);
  if(!/<p class="pt"/.test((f2&&f2.innerHTML)||''))out.err.push('no body '+d.id);
  checked++;closeModal()}
 out.checked=checked;
 S.inbox10=[];S.msel11=undefined;S.scene9={id:'e2_doctors_leave',d0:S.day,tk:{}};
 inbox10({cat:'health',title:'Doctors are leaving',from:'test',ev:'e2_doctors_leave'});
 S.scene9={id:'a1_books',tk:{},d0:S.day};
 openMail(0);
 const t2=(document.getElementById('f2')||{}).innerText||'';
 out.disp=t2.slice(0,90);
 if(!/No answer was given/.test(t2))out.err.push('displaced mail empty');
 closeModal();
}catch(e){out.err.push(String(e))}
 const pre=document.createElement('pre');pre.textContent='AUDIT '+JSON.stringify(out);document.body.appendChild(pre)},600)
