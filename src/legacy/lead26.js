/* lead26.js (2.6): rival leaders. Every AI country gets a FICTIONAL named leader, drawn portrait
   (no real person), a personality, and an attitude that follows the relation score. Rivals send
   short inbox messages and challenges. All made from the country code, so it is stable. */
(function(){
const FIRST=['Aren','Belor','Cadan','Dura','Edric','Farid','Galen','Hasan','Ilar','Joren','Kavi','Lucan','Marek','Nadir','Orin','Pavel','Qasim','Ruvan','Soren','Tarek','Ulric','Vasil','Wen','Xander','Yoran','Zahir','Amara','Britta','Calla','Dalia','Elin','Farah','Greta','Hana','Isra','Jana','Kira','Lena','Mira','Nora'];
const LAST=['Valdis','Marrow','Ostrand','Kessel','Darrow','Halvane','Brecken','Ismar','Tolven','Corvane','Medrin','Sarkov','Lunden','Averin','Pellor','Draven','Quill','Rosmer','Telmar','Wexler'];
const FEM=['Amara','Britta','Calla','Dalia','Elin','Farah','Greta','Hana','Isra','Jana','Kira','Lena','Mira','Nora'];
const TITLE=['President','Prime Minister','Chancellor','Premier','Sovereign'];
const PERS=[
 {k:'hawk',n:'Hawk',d:'Respects strength. Tests the weak.',up:'army',ch:'Your army is small. We may test your border.',fr:'A strong neighbour is a fair neighbour. Our armies could train together.'},
 {k:'trader',n:'Trader',d:'Loves deals. Hates embargoes.',up:'trade',ch:'Your tariffs hurt us. Lower them or we look elsewhere.',fr:'Our merchants like your ports. Let us sign a better deal.'},
 {k:'prince',n:'Proud',d:'Cares about honour and gifts.',up:'gift',ch:'You have ignored us for too long. This is an insult.',fr:'Your kindness is remembered in our capital.'},
 {k:'scholar',n:'Scholar',d:'Values research and calm.',up:'research',ch:'We hear you cut research. A poor choice for a great nation.',fr:'Share your research and we will share ours.'},
 {k:'fox',n:'Fox',d:'Plays both sides. Hard to read.',up:'any',ch:'Friends can change. Be careful whom you trust.',fr:'We would like to keep you close. For now.'}];
function H(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}h^=h>>>15;h=Math.imul(h,2246822507);h^=h>>>13;h=Math.imul(h,3266489909);h^=h>>>16;return h>>>0}
function leader(iso){
  const h=H('L26'+iso),p=PERS[h%PERS.length],f=FIRST[((h>>>3)%FIRST.length)],l=LAST[((h>>>7)%LAST.length)];
  return {iso:iso,g:FEM.indexOf(f)>=0?'f':'m',name:f+' '+l,title:TITLE[((h>>>11)%TITLE.length)],p:p,h:h};
}
/* a drawn bust: skin, hair and suit colours come from the hash. No real face. */
function face(L,sz){
  const h=L.h,skin=['#f1c9a5','#e0ac82','#c68a5e','#a56b43','#7d4b2c'][(h>>>2)%5],
   hair=['#2a1d14','#4a3322','#7a5a34','#b9b3a8','#1b1b1b','#8a4a22'][(h>>>5)%6],
   suit=['#2f3f5f','#3d2f4a','#2f4a3c','#4a2f2f','#3a3a3a','#27506a'][(h>>>8)%6],
   tie=['#b02828','#d9b45a','#2f6a9a','#3a8a4a'][(h>>>12)%4],
   fem=L.g==='f',style=(h>>>14)%4,glass=(h>>>16)%3===0,beard=!fem&&(h>>>18)%4===0;
  let s='<svg viewBox="0 0 100 100" style="width:'+sz+'px;height:'+sz+'px;display:block"><rect width="100" height="100" fill="#cfd8e2"/>'
   +'<rect y="62" width="100" height="38" fill="#b7c2cf"/>'
   +'<path d="M10 100c2-22 16-32 40-32s38 10 40 32z" fill="'+suit+'"/>'
   +'<path d="M42 68l8 16 8-16z" fill="#fff"/><path d="M47 72h6l2 22-5 4-5-4z" fill="'+tie+'"/>'
   +(fem?(style%2?'<path d="M28 44c-2-24 8-34 22-34s24 10 22 34c0 14-4 24-8 28H36c-4-4-8-14-8-28z" fill="'+hair+'"/>':'<circle cx="50" cy="12" r="9" fill="'+hair+'"/>'):'')
   +'<rect x="43" y="56" width="14" height="14" rx="4" fill="'+skin+'"/>'
   +'<ellipse cx="50" cy="40" rx="17" ry="21" fill="'+skin+'"/>';
  if(fem){s+='<path d="M32 40c-2-18 8-26 18-26s20 8 18 26c-3-9-8-14-18-14s-15 5-18 14z" fill="'+hair+'"/>'}
  else if(style===0)s+='<path d="M33 36c0-16 10-22 17-22s17 6 17 22c-4-8-10-11-17-11s-13 3-17 11z" fill="'+hair+'"/>';
  else if(style===1)s+='<path d="M32 40c-3-20 8-28 18-28s21 8 18 28c-2-10-6-16-18-16s-16 6-18 16z" fill="'+hair+'"/><path d="M32 40v14M68 40v14" stroke="'+hair+'" stroke-width="4"/>';
  else if(style===2)s+='<path d="M33 30c4-12 30-12 34 0-8-5-26-5-34 0z" fill="'+hair+'"/>';
  else s+='<path d="M32 34c2-14 12-20 18-20s16 6 18 20c-6-4-10-8-18-8s-12 4-18 8z" fill="'+hair+'"/><circle cx="32" cy="42" r="3" fill="'+hair+'"/>';
  s+='<circle cx="43" cy="41" r="2" fill="#222"/><circle cx="57" cy="41" r="2" fill="#222"/>'
   +'<path d="M40 36q3-2 6 0M54 36q3-2 6 0" stroke="'+hair+'" stroke-width="1.6" fill="none"/>'
   +'<path d="M50 42v8" stroke="#00000033" stroke-width="1.5"/>'
   +'<path d="M44 53q6 3 12 0" stroke="#7a3a2a" stroke-width="2" fill="none" stroke-linecap="round"/>';
  if(fem)s+='<path d="M39 39l-3-2M61 39l3-2" stroke="#222" stroke-width="1.4"/><path d="M44.5 53q5.5 4 11 0q-5.5 1.5-11 0z" fill="#b02848"/><circle cx="32.5" cy="52" r="2.2" fill="#d9b45a"/><circle cx="67.5" cy="52" r="2.2" fill="#d9b45a"/>';
  if(beard)s+='<path d="M35 46c2 14 10 16 15 16s13-2 15-16c-3 6-8 8-15 8s-12-2-15-8z" fill="'+hair+'" opacity=".92"/>';
  if(glass)s+='<circle cx="43" cy="41" r="5.4" fill="none" stroke="#222" stroke-width="1.3"/><circle cx="57" cy="41" r="5.4" fill="none" stroke="#222" stroke-width="1.3"/><path d="M48.4 41h3.2" stroke="#222" stroke-width="1.3"/>';
  return s+'</svg>';
}
/* attitude comes from the relation score, so it moves with every action the player takes */
function mood(iso){
  const r=Math.round(S.rel&&S.rel[iso]!=null?S.rel[iso]:40);
  if(S.cap&&S.cap[iso])return {t:'Defeated',r:r,c:'#777'};
  if(r>=75)return {t:'Friendly',r:r,c:'#2f9a46'};
  if(r>=55)return {t:'Warm',r:r,c:'#6aae3a'};
  if(r>=40)return {t:'Neutral',r:r,c:'#c9a22a'};
  if(r>=25)return {t:'Cold',r:r,c:'#e08a2a'};
  return {t:'Hostile',r:r,c:'#c93a2a'};
}
function openLeader26(iso){
  try{
    const L=leader(iso),m=mood(iso),c=CD[iso];
    const likes={army:'Likes a strong army.',trade:'Likes trade and open ports.',gift:'Likes gifts and respect.',research:'Likes research and peace.',any:'Hard to read.'}[L.p.up];
    const msg=m.r<40?L.p.ch:(m.r>=55?L.p.fr:'We are watching. Nothing more to say for now.');
    const h='<div class="bn">'+flag(iso,22,15)+'<span>'+L.title+' '+L.name+'</span></div>'
     +'<div class="mbody" style="display:flex;gap:10px;align-items:flex-start;padding:8px">'
     +'<div style="flex:none;width:96px;height:96px;border:2px solid #b8912f;border-radius:6px;overflow:hidden">'+face(L,96)+'</div>'
     +'<div style="flex:1;font-size:12px;line-height:1.35">'
     +'<div><b>'+c.name+'</b> &middot; '+L.p.n+'</div><div>'+L.p.d+'</div><div>'+likes+'</div>'
     +'<div style="margin:5px 0"><b>Attitude:</b> <span style="color:'+m.c+';font-weight:700">'+m.t+' ('+m.r+')</span></div>'
     +'<div style="background:#e8dcb8;border-radius:5px;padding:5px 7px"><i>"'+msg+'"</i></div></div></div>'
     +'<div class="mfoot"><div class="btn green" onclick="closeModal();openSheet(\''+iso+'\',0)">Open country</div></div>';
    fmodal(mdl(h,'min(520px,calc(100% - 16px))'));
  }catch(e){console.log('lead26',e)}
}
window.openLeader26=openLeader26;
/* a small portrait chip on every country sheet */
const _rs=renderSheet;
renderSheet=function(){const r=_rs.apply(this,arguments);
  try{if(SH.iso&&SH.iso!==MY&&CD[SH.iso]){const st=document.querySelector('.stats');
    if(st&&!st.querySelector('.ld26')){const L=leader(SH.iso);
      st.insertAdjacentHTML('afterbegin','<span class="ld26" onclick="openLeader26(\''+SH.iso+'\')" title="'+L.name+'" style="display:inline-flex;align-items:center;gap:4px;cursor:pointer;border:1px solid #b8912f;border-radius:12px;padding:0 6px 0 0;background:#f3e6bf;font:600 11px system-ui,sans-serif;color:#3a2708;margin-right:4px"><span style="width:22px;height:22px;border-radius:50%;overflow:hidden;display:inline-block">'+face(L,22)+'</span>'+L.name+'</span>')}}}catch(e){}
  return r};
/* rivals write to the inbox, calmly: one short message every 14-26 days, never a popup */
const _td=tickDay;
tickDay=function(){const r=_td.apply(this,arguments);
  try{
    if(!MY||S.over||!S.day||S.pick)return r;
    if(!S.l26next)S.l26next=S.day+14+H('l26'+S.day)%12;
    if(S.day<S.l26next)return r;
    S.l26next=S.day+14+H('n26'+S.day)%13;
    const ids=Object.keys(CD).filter(i=>i!==MY&&!(S.cap&&S.cap[i])&&CD[i].army).sort((a,b)=>CD[b].army-CD[a].army).slice(0,12);
    if(!ids.length)return r;
    const iso=ids[H('p26'+S.day)%ids.length],L=leader(iso),m=mood(iso),hostile=m.r<35;
    inbox10({cat:'diplomacy',title:hostile?'Challenge from '+CD[iso].name:'Message from '+CD[iso].name,from:L.title+' '+L.name,
      body:'<p class="pt" style="font-size:12px">'+(hostile?L.p.ch:L.p.fr)+'</p><p class="pt" style="font-size:12px">Attitude: <b>'+m.t+'</b>. Open their country to answer.</p>'});
    S.l26log=(S.l26log||0)+1;
  }catch(e){console.log('l26',e)}
  return r};
window.LEAD26={leader:leader,mood:mood,face:face};

if(location.hash==='#lead26'){setTimeout(function(){
 var out={err:[],n:0,names:0,uniq:0,pers:{},chip:0,modal:0,msgs:0,moodUp:''};
 window.addEventListener('error',function(e){out.err.push(String(e.message))});
 try{
  S.name='T';S.pick=false;beginGame('EGY');closeModal();S.hoff=1;S.coins=5e6;
  var ids=Object.keys(CD).filter(function(i){return i!==MY}),seen={};
  ids.forEach(function(i){var L=leader(i);out.n++;if(L.name)out.names++;seen[L.name]=1;out.pers[L.p.k]=(out.pers[L.p.k]||0)+1;face(L,40)});
  out.uniq=Object.keys(seen).length;
  openSheet('FRA',0);out.chip=document.querySelectorAll('.ld26').length;
  closeModal();openLeader26('FRA');out.modal=document.querySelectorAll('.dlg .mbody svg').length;
  var a=mood('FRA').t;S.rel.FRA=90;var b=mood('FRA').t;S.rel.FRA=10;var c2=mood('FRA').t;out.moodUp=a+'>'+b+'>'+c2;
  closeModal();
  var n0=(S.inbox10||[]).length;for(var d=0;d<120;d++)tickDay();
  out.msgs=(S.l26log||0);
 }catch(e){out.err.push(e.message)}
 console.log('LEAD26 '+JSON.stringify(out));
},1400)}
})();
