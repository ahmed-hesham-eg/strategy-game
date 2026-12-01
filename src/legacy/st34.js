/* st34.js (3.4): country identity and stats. Tap the flag: top bar (name you can edit, capital, people, army,
   area, religion, ideology) and side tabs Victory, Economy, Culture and sports, Environment, Law and crime.
   Environment and crime REALLY act on the game (mood, birth rate). A map box shows your deposits. */
(function(){
/* ---------- area from the map shape (km2, estimate) ---------- */
const AREA={};
function area34(iso){
  if(AREA[iso]!=null)return AREA[iso];
  let km=0;
  try{const m=MAP.find(function(x){return x.id===iso}),c=CD[iso];
    if(m){const t=m.d.match(/[MmLlHhVvZz]|-?\d*\.?\d+/g)||[];let i=0,x=0,y=0,sx=0,sy=0,pts=[],tot=0,cmd='';
      const flush=function(){if(pts.length>2){let a=0;for(let k=0;k<pts.length;k++){const p=pts[k],q=pts[(k+1)%pts.length];a+=p[0]*q[1]-q[0]*p[1]}tot+=Math.abs(a/2)}pts=[]};
      while(i<t.length){const s=t[i];if(/[A-Za-z]/.test(s)){cmd=s;i++;if(cmd==='z'||cmd==='Z'){x=sx;y=sy}continue}
        if(cmd==='M'||cmd==='m'){flush();x=cmd==='M'?+t[i]:x+ +t[i];y=cmd==='M'?+t[i+1]:y+ +t[i+1];sx=x;sy=y;pts.push([x,y]);i+=2;cmd=cmd==='M'?'L':'l'}
        else if(cmd==='L'||cmd==='l'){x=cmd==='L'?+t[i]:x+ +t[i];y=cmd==='L'?+t[i+1]:y+ +t[i+1];pts.push([x,y]);i+=2}
        else if(cmd==='H'||cmd==='h'){x=cmd==='H'?+t[i]:x+ +t[i];pts.push([x,y]);i++}
        else if(cmd==='V'||cmd==='v'){y=cmd==='V'?+t[i]:y+ +t[i];pts.push([x,y]);i++}
        else i++}
      flush();km=tot*(111/20)*(111/20)*Math.pow(Math.cos((c.lat||0)*Math.PI/180),2)}}catch(e){}
  AREA[iso]=Math.round(km);return AREA[iso]}
/* ---------- environment and crime ---------- */
function load34(){let l=0;try{const b=S.bcnt||{};l=(b.thermal||0)*1+(b.nuclear||0)*.25;let o=0;for(const k in b){if(k!=='thermal'&&k!=='nuclear'&&k!=='hydro'&&k!=='alt')o+=b[k]||0}l+=o*.04}catch(e){}return l/Math.max(1,(CD[MY].pop||1e7)/1e6)}
function envTarget(){return Math.max(10,Math.min(95,90-load34()*8+((S.min&&S.min.hea)||0)*1.2))}
function crimeTarget(){return Math.max(5,Math.min(90,22+(45-(S.appr||50))*.5+((S.taxr||20)-20)*.4-((S.min&&S.min.sec)||0)*3-(window.RL36?RL36():0)))}
function ensure(){if(S.env31==null)S.env31=Math.round(envTarget());if(S.crm34==null)S.crm34=Math.round(crimeTarget());if(!S.cf34)S.cf34={cul:0,spo:0}}
window.area34=area34;window.ENV31={idx:function(){ensure();return S.env31}};
function cost34(){ensure();return(S.cf34.cul+S.cf34.spo)*Math.round(UNIT()/30)}
const _td=tickDay;
tickDay=function(){const r=_td.apply(this,arguments);
  try{if(!MY||S.over||!S.day||S.pick)return r;ensure();
    S.env31+=Math.max(-.5,Math.min(.5,(envTarget()-S.env31)*.05));S.crm34+=Math.max(-.5,Math.min(.5,(crimeTarget()-S.crm34)*.05));
    const c=cost34();if(c>0){if(S.coins>=c)S.coins-=c;else{S.cf34.cul=0;S.cf34.spo=0;wnews('No money for culture and sports. Funding stopped.')}}
    let d=S.cf34.cul*.02+S.cf34.spo*.02-Math.max(0,(40-S.env31))/400-Math.max(0,(S.crm34-50))/500;
    S.appr=Math.max(0,Math.min(100,S.appr+d));
    if(S.cf34.cul>0&&S.day%Math.max(8,Math.round(40/S.cf34.cul))===0)S.gems=(S.gems||0)+1;
  }catch(e){console.log('st34',e)}
  return r};
/* ---------- the panel ---------- */
const TABS=[['id','Country'],['vic','Victory'],['eco','Economy'],['cul','Culture and sports'],['env','Environment'],['law','Law and crime']];
function bar(v,good){const c=good?'#2a8a3a':'#b3261e';return'<div style="height:8px;border-radius:4px;background:rgba(0,0,0,.18);overflow:hidden;margin:2px 0 4px"><div style="height:100%;width:'+Math.round(Math.max(0,Math.min(100,v)))+'%;background:'+c+'"></div></div>'}
function row(t,v){return'<div style="display:flex;justify-content:space-between;gap:8px;font-size:12px;margin:2px 0"><span>'+t+'</span><b>'+v+'</b></div>'}
function btn(t,fn){return'<div class="btn gold" style="display:inline-block;margin:4px 4px 0 0;font-size:12px;height:26px;line-height:24px;padding:0 10px;min-height:0" onclick="'+fn+'">'+t+'</div>'}
function pane(k){
  ensure();const me=CD[MY];let h='';
  if(k==='id'){h+=row('Country',me.name)+row('Capital',me.cap||'-')+row('People',Math.round(S.pop).toLocaleString('en-US'))+row('Army',fmt(Math.round(me.army||0)))+row('Area',area34(MY).toLocaleString('en-US')+' km&sup2; (estimate)')+row('Religion',me.rel)+row('Ideology',me.ide)+btn('Population screen','popRules()')+btn('World ranking','openRank29()')}
  else if(k==='vic'){const tot=Object.keys(CD).length-1,caps=Object.keys(S.cap||{}).length,rs=Object.keys(CD).filter(function(i){return i!==MY&&CD[i].rel===me.rel}).length,is=Object.keys(CD).filter(function(i){return i!==MY&&CD[i].ide===me.ide}).length,A34=(function(){try{return window.PREF22&&PREF22.lang==='ar'}catch(e){return false}})(),SG=function(v){try{return sg(v)}catch(e){return v}},OF=function(a,b){return A34?SG(a+' من '+b):SG(a+' of '+b)},RN=function(x){if(!A34)return x;var R={Christianity:'المسيحية',Protestantism:'البروتستانتية',Catholicism:'الكاثوليكية',Islam:'الإسلام',Orthodoxy:'الأرثوذكسية',Judaism:'اليهودية',Atheism:'الإلحاد',Hinduism:'الهندوسية',Buddhism:'البوذية'};return R[x]||x},IDN=function(x){if(!A34)return x;try{return (P3.arIdeology&&P3.arIdeology[x])||x}catch(e){return x}};
   h+=row(A34?'عسكري: الدول المحتلة':'Military: countries captured',OF(caps,tot))+bar(caps/tot*100,1)+row(A34?'ديني: انشر دينك ('+RN(me.rel)+')':'Religious: share your religion ('+me.rel+')',OF(rs,tot))+bar(rs/tot*100,1)+row(A34?'فكري: انشر أيديولوجيتك ('+IDN(me.ide)+')':'Ideological: share your ideology ('+me.ide+')',OF(is,tot))+bar(is/tot*100,1)+row(A34?'الفضاء: البرنامج':'Space: program',SG(Math.round((typeof spaceProg==='function'?spaceProg():0)*100)+'%'))+bar((typeof spaceProg==='function'?spaceProg():0)*100,1)+btn(A34?'شاشة النصر':'Victory screen','openVictory()')}
  else if(k==='eco'){const pd=perDay().coins,A34=(function(){try{return window.PREF22&&PREF22.lang==='ar'}catch(e){return false}})(),SG=function(v){try{return sg(v)}catch(e){return v}};
   h+=row(A34?'الخزينة':'Treasury',SG(fmt(S.coins)))+row(A34?'الصافي في اليوم':'Net per day',SG((pd>=0?'+':'-')+fmt(Math.abs(Math.round(pd)))))+row(A34?'الضرائب':'Taxes',SG((S.taxr||20)+'%'))+row(A34?'صيانة الجيش في اليوم':'Army upkeep per day',SG('-'+fmt(Math.round(upkeep18()))))+row(A34?'تمويل الثقافة والرياضة في اليوم':'Culture and sports funding per day',SG('-'+fmt(cost34())))+btn(A34?'شؤون الدولة':'State affairs','openNation()')+btn(A34?'أين يذهب المال':'Where money goes','incomeTip22()')}
  else if(k==='cul'){const f=S.cf34,A34=(function(){try{return window.PREF22&&PREF22.lang==='ar'}catch(e){return false}})(),SG=function(v){try{return sg(v)}catch(e){return v}},lv=function(n,key){return'<div style="margin:3px 0"><div style="display:flex;justify-content:space-between;align-items:center;font-size:12px"><span><b>'+(A34?n[1]:n[0])+'</b> '+(A34?'المستوى ':'level ')+SG(f[key]+'/5')+'</span><span><span class="btn teal" style="display:inline-block;padding:0 12px" onclick="cf34(\''+key+'\',-1)">-</span> <span class="btn green" style="display:inline-block;padding:0 12px" onclick="cf34(\''+key+'\',1)">+</span></span></div>'+bar(f[key]*20,1)+'</div>'};
   h+=lv(['Culture','الثقافة'],'cul')+lv(['Sports','الرياضة'],'spo')+row(A34?'التكلفة اليومية':'Cost per day',SG('-'+fmt(cost34())))+'<div class="pt" style="font-size:12px">'+(A34?'ترفع الثقافة هيبة بلدك على المدى الطويل، وتُحسّن مزاج الناس. والرياضة ترفع المزاج والصحة. كلتاهما تكلّف عملات كل يوم، وتتوقف إذا فرغت الخزينة.':'Culture gives prestige over time and lifts mood. Sports lift mood and health. Both cost coins every day and stop if the treasury is empty.')+'</div>'}
  else if(k==='env'){const e=S.env31,A34=(function(){try{return window.PREF22&&PREF22.lang==='ar'}catch(e){return false}})(),SG=function(v){try{return sg(v)}catch(e){return v}};
   h+=row(A34?'مؤشر البيئة':'Environment index',SG(Math.round(e)+' / 100'))+bar(e,e>=50)+row(A34?'حجم التلوث':'Pollution load',A34?(SG(load34().toFixed(2))+' لكل مليون نسمة'):(load34().toFixed(2)+' per million people'))+row(A34?'الهدف الآن':'Goal now',SG(Math.round(envTarget())+' / 100'))+'<div class="pt" style="font-size:12px">'+(A34?'تحت 60 ينخفض معدل المواليد. وتحت 40 يزداد الناس غضبًا كل يوم. المحطات الحرارية هي الأكثر تلويثًا، أما الماء والشمس والرياح فلا تلوّث. والإنفاق على الصحة يساعد في التنظيف.':'Below 60 the birth rate falls. Below 40 people also get unhappy every day. Thermal plants pollute most. Hydro and sun and wind do not. Health funding helps clean up.')+'</div>'+btn(A34?'بناء محطات طاقة':'Build power','openBuild()')+btn(A34?'تمويل الصحة':'Health funding','openNation()')}
  else if(k==='law'){const c=S.crm34,A34=(function(){try{return window.PREF22&&PREF22.lang==='ar'}catch(e){return false}})(),SG=function(v){try{return sg(v)}catch(e){return v}};
   h+=row(A34?'مؤشر الجريمة':'Crime index',SG(Math.round(c)+' / 100'))+bar(c,c<40)+row(A34?'تمويل إنفاذ القانون':'Law enforcement funding',SG(((S.min&&S.min.sec)||0)+' / 10'))+row(A34?'الهدف الآن':'Goal now',SG(Math.round(crimeTarget())+' / 100'))+'<div class="pt" style="font-size:12px">'+(A34?'المزاج المنخفض والضرائب المرتفعة يرفعان الجريمة. فوق 50 تضر الاستقرار: يهبط المزاج كل يوم. زيادة تمويل إنفاذ القانون تخفضها.':'Unhappy people and high taxes raise crime. Above 50 it hurts stability: mood falls every day. More law enforcement funding lowers it.')+'</div>'+btn(A34?'التمويل':'Funding','openNation()')}
  return h}
window.cf34=function(k,d){ensure();S.cf34[k]=Math.max(0,Math.min(5,S.cf34[k]+d));openCountry34('cul')};
window.renameCountry34=function(){const e=document.getElementById('cn34');if(!e)return;const v=(e.value||'').replace(/[<>&"]/g,'').trim().slice(0,24);if(v.length<2){toast('Name is too short.');return}if(!S.cname&&window.AR4tu&&v===String(AR4tu(CD[MY].name)).replace(/[<>&"]/g,'').trim())return;CD[MY].name=v;S.cname=v;toast('Your country is now called '+v);updHUD();openCountry34(S.t34||'id')};
function openCountry34(tab){
  try{tab=tab||'id';S.t34=tab;ensure();const me=CD[MY];
   const chip=function(t,v){return'<div style="flex:1;min-width:0;background:rgba(255,255,255,.6);border:1px solid #b8912f;border-radius:8px;padding:2px 6px"><div style="font-size:11px;opacity:.8">'+t+'</div><div style="font-size:12px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+v+'</div></div>'};
   let h='<div class="bn"><span>'+me.name+'</span></div><div style="padding:4px 8px 0"><div style="display:flex;gap:4px;align-items:center;margin-bottom:4px"><div style="width:34px;height:23px;flex:none">'+flag(MY,34,23)+'</div><input id="cn34" value="'+((!S.cname&&window.AR4tu)?String(AR4tu(me.name)).replace(/["<>&]/g,''):me.name)+'" maxlength="24" style="flex:1;min-width:0;font:700 13px system-ui,sans-serif;padding:3px 6px;border:1px solid #b8912f;border-radius:6px;background:#fff8e6"><div class="btn green" style="padding:0 10px;font-size:12px" onclick="renameCountry34()">Rename</div></div>'
    +'<div style="display:flex;gap:4px">'+chip('People',fmt(Math.round(S.pop)))+chip('Army',fmt(Math.round(me.army||0)))+chip('Area',fmt(area34(MY))+' km&sup2;')+chip('Religion',me.rel)+chip('Ideology',me.ide)+chip('Capital',me.cap||'-')+'</div></div>'
    +'<div style="display:flex;gap:6px;padding:6px 8px"><div style="flex:none;width:128px;display:flex;flex-direction:column;gap:2px">'+TABS.map(function(t){return'<div class="btn '+(t[0]===tab?'green':'teal')+'" style="font-size:12px;height:24px;line-height:22px;padding:0 6px;min-height:0" onclick="openCountry34(\''+t[0]+'\')">'+t[1]+'</div>'}).join('')+'</div>'
    +'<div style="flex:1;min-width:0;max-height:178px;overflow:auto;background:rgba(255,255,255,.35);border-radius:8px;padding:4px 8px">'+pane(tab)+'</div></div>'
    +'<div class="mfoot"><div class="btn green" onclick="closeModal()">Close</div></div>';
   fmodal(mdl(h,'min(640px,calc(100% - 16px))'))}catch(e){console.log('country34',e)}}
window.openCountry34=openCountry34;
/* ---------- deposits box on the map ---------- */
function dep34(){
  try{const w=document.getElementById('mapw');if(!w||S.pick||S.over||!MY)return;let b=document.getElementById('dep34');
   if(!b){b=document.createElement('div');b.id='dep34';b.style.cssText='position:absolute;left:62px;top:72px;z-index:29;font:700 11px system-ui,sans-serif;color:#3a2708';w.appendChild(b)}
   const on=!!S.dep34,L=(CD[MY].dep||[]);
   b.innerHTML='<div onclick="S.dep34=!S.dep34;dep34()" style="display:inline-flex;align-items:center;gap:5px;cursor:pointer;background:#f3e6bf;border:1px solid #b8912f;border-radius:10px;padding:2px 8px"><span style="width:12px;height:12px;border:2px solid #3a2708;border-radius:3px;display:inline-block;text-align:center;line-height:10px;font-size:10px">'+(on?'&#10003;':'')+'</span>My deposits</div>'
    +(on?'<div style="margin-top:3px;background:rgba(243,230,191,.96);border:1px solid #b8912f;border-radius:8px;padding:4px 8px;max-width:190px;font-size:11px">'+(L.length?L.map(function(r){return'<div style="display:flex;gap:5px;align-items:center;margin:1px 0">'+ic(r,16)+(RNAME[r]||r)+'</div>'}).join(''):'No deposits. Buy what you lack.')+'</div>':'')}catch(e){}}
window.dep34=dep34;
const _uh=updHUD;updHUD=function(){_uh.apply(this,arguments);try{const f=document.getElementById('flagbtn');if(f&&f.getAttribute('onclick')!=='openCountry34()')f.setAttribute('onclick','openCountry34()');dep34()}catch(e){}};
if(location.hash==='#st34'){setTimeout(function(){
 var out={err:[],areaEGY:0,areaRUS:0,areaVAT:0,tabs:0,rename:0,envLow:0,crimeHit:0,cultureCost:0,dep:0,flag:0};
 window.addEventListener('error',function(e){out.err.push(String(e.message))});
 try{
  S.name='T';S.pick=false;beginGame('EGY');closeModal();S.hoff=1;S.coins=5e6;
  out.areaEGY=area34('EGY');out.areaRUS=area34('RUS');out.areaVAT=area34(Object.values(CD).sort(function(a,b){return a.pop-b.pop})[0].iso);
  ['id','vic','eco','cul','env','law'].forEach(function(k){openCountry34(k);if(document.querySelectorAll('.mdl .btn').length>3&&document.body.innerText.indexOf('Culture and sports')>=0)out.tabs++});
  document.getElementById('flagbtn').click();out.flag=document.getElementById('cn34')?1:0;
  document.getElementById('cn34').value='Nilia';renameCountry34();out.rename=CD[MY].name==='Nilia'?1:0;closeModal();
  var p0=S.pop;S.env31=20;S.appr=70;var a0=S.appr;for(var i=0;i<20;i++)tickDay();out.envLow=(S.appr<a0)?1:0;out.envMultLow=POP32.mult();
  S.crm34=95;S.env31=80;S.appr=70;S.taxr=20;a0=S.appr;tickDay();out.crimeHit=S.appr<a0+0.0?1:0;
  S.cf34={cul:3,spo:2};var c0=S.coins;S.crm34=10;S.env31=90;tickDay();out.cultureCost=(c0-S.coins>0)?1:0;
  dep34();S.dep34=true;dep34();out.dep=document.querySelectorAll('#dep34 div').length>1?1:0;
 }catch(e){out.err.push(e.message)}
 console.log('AUDIT '+JSON.stringify(out));console.log('ST34 '+JSON.stringify(out));
},1400)}
})();
