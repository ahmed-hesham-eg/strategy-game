/* 4.3 National character: identity from my choices, bonuses and costs, bars, change direction. AI countries have one too. */
const NC43=[['ind','Industrial','Mines, factories, power. +3% income, -0.01 approval a day (pollution).'],['mil','Military','Army, barracks, arms factories. Army grows 0.03% a day, -0.015 approval a day (war weariness).'],['trd','Trade','Trade deals, ports, hubs. +3% income, food stock -0.02% a day (imports).'],['sci','Scientific','Labs and research. Research 10% faster, -2% income (funding).'],['agr','Agrarian','Farms and food. Food stock +0.05% a day, -2% income.'],['dip','Diplomatic','Treaties, embassies, relations. Relations +0.01 a day with all, army -0.01% a day.']];
function raw43(){const b=S.bcnt||{},u=S.units||{},f=S.fl||{};let t=0,al=0,emb=0;for(const i in f){if(i===MY||!CD[i])continue;if(f[i].trade)t++;if(f[i].alliance||f[i].pact)al++;if(f[i].embassy)emb++}
 const cards=typeof rcards22==='function'?rcards22():0;
 return{ind:(b.sawmill||0)+(b.concrete||0)+(b.iron||0)+(b.derrick||0)+(b.rare||0)+(b.rubber||0)+(b.refinery||0)+(b.thermal||0)*.1,
  mil:((b.barracks||0)+(b.airbase||0)+(b.armor||0)+(b.barrel||0)+(b.engine||0))*2+(u.tank||0)/400+(u.inf||0)/60000,
  trd:t*8+(b.port||0)*3+(b.railhub||0)*4+(b.bank||0)*2,sci:cards*3+(b.lab||0)*8,agr:((b.farm||0)+(b.fish||0)+(b.bakery||0)+(b.foodproc||0)+(b.meat||0)+(b.sugar||0))*1.2,
  dip:al*7+emb*3+(b.embassy||0)*3}}
function target43(){const r=raw43();let tot=0;NC43.forEach(x=>{r[x[0]]+=1;tot+=r[x[0]]});const o={};NC43.forEach(x=>{o[x[0]]=Math.min(100,r[x[0]]/tot*100*2.2)});return o}
function nc43(){if(!S.nc43){S.nc43=target43();S.fc43=null;S.fcd43=-99;S.ncb43={}}return S.nc43}
function dom43(v){let k=null,m=-1;NC43.forEach(x=>{if(v[x[0]]>m){m=v[x[0]];k=x}});return k}
function ai43(i){const c=CD[i];if(!c)return null;const pc=(c.coins||0)/Math.max(1,c.pop||1),ar=(c.army||0)/Math.max(1,c.pop||1);let h=0;for(let n=0;n<i.length;n++)h=(h*31+i.charCodeAt(n))%97;
 const o={ind:25+(h%13),mil:20+Math.min(40,ar*1500)+(NUC43l(i)?8:0),trd:22+Math.min(30,pc*3),sci:18+(c.pop>5e7?8:0)+((h>>2)%9),agr:20+(h%7)+(c.pop<2e7?6:0),dip:18+((h>>1)%11)+(c.ide==='Democracy'?6:0)};return o}
function NUC43l(i){return typeof NC43n!=='undefined'?false:['USA','RUS','CHN','GBR','FRA','IND','PAK','PRK','ISR'].indexOf(i)>=0}
function lab43(k){return k?k[1]:'Balanced'}
(function(){const _t=tickDay;tickDay=function(){const c0=S.coins;const r=_t.apply(this,arguments);try{if(!MY||S.over)return r;const v=nc43(),T=target43();NC43.forEach(x=>{const k=x[0];const tg=Math.min(100,T[k]*(S.fc43===k?1.5:1)+(S.fc43===k?8:0));v[k]+=(tg-v[k])*.02});
 const d=dom43(v),gain=Math.max(0,S.coins-c0),B={};S.ncb43=B;if(d&&v[d[0]]>=45){const k=d[0];
  if(k==='ind'){S.coins+=gain*.03;S.appr=Math.max(0,S.appr-.01)}
  if(k==='mil'){S.units.inf=Math.round(S.units.inf*1.0003);S.appr=Math.max(0,S.appr-.015)}
  if(k==='trd'){S.coins+=gain*.03;S.res.food*=.9998}
  if(k==='sci'){B.sci=.1;S.coins-=gain*.02}
  if(k==='agr'){S.res.food*=1.0005;S.coins-=gain*.02}
  if(k==='dip'){for(const i in S.rel){if(i!==MY&&!S.cap[i])S.rel[i]=Math.min(100,S.rel[i]+.01)}S.units.inf=Math.round(S.units.inf*.9999)}}
 if(S.day%30===0){const dn=d&&d[0];if(S.lastd43&&dn&&dn!==S.lastd43)inbox10({cat:'home',title:'Your national character is now '+d[1],from:'Advisors',body:'<p class="pt" style="font-size:12px">'+d[2]+'</p>'});S.lastd43=dn}}catch(e){console.log('c43',e)}return r}})();
function openChar43(){nc43();const v=S.nc43,d=dom43(v);let h='<div class="bn"><span>National character</span></div><div class="ibody" style="flex-direction:column;overflow:auto;max-height:calc(100% - 90px)"><div class="itext" style="max-height:none;overflow:visible"><p class="pt" style="font-size:12px;margin:0 0 6px">What you build, trade and sign shapes who you are. You are now: <b>'+lab43(v[d[0]]>=45?d:null)+'</b>.</p>';
 NC43.forEach(x=>{const k=x[0],val=Math.round(v[k]);h+='<div style="margin-bottom:5px"><div style="display:flex;justify-content:space-between;font-size:12px"><b>'+x[1]+(S.fc43===k?' (your focus)':'')+'</b><span>'+val+(v[k]>=45?' active':'')+'</span></div><div style="height:8px;border-radius:4px;background:rgba(0,0,0,.18);overflow:hidden"><div style="height:100%;width:'+val+'%;background:'+(v[k]>=45?'#2a8a3a':'#8a7a5a')+'"></div></div><div style="font-size:11px;opacity:.8">'+x[2]+'</div><div class="btn gold" style="display:inline-block;font-size:11px;height:22px;line-height:20px;padding:0 8px;min-height:0;margin-top:2px" onclick="focus43(\''+k+'\')">Focus here</div></div>'});
 const cs=Math.round(10000*Math.max(.4,Math.min(4,Math.sqrt(S.s||1))));h+='<p class="pt" style="font-size:11px;margin-top:4px">Changing focus costs '+fmt(cs)+' coins and can be done once every 30 days. Bars move slowly.</p></div></div><div class="mfoot"><div class="btn green" onclick="closeModal()">Close</div></div>';fmodal(mdl(h,'min(440px,calc(100% - 16px))'))}
function focus43(k){nc43();const cs=Math.round(10000*Math.max(.4,Math.min(4,Math.sqrt(S.s||1))));if(S.day-S.fcd43<30){toast('You can change focus again in '+(30-(S.day-S.fcd43))+' days');return}if(S.coins<cs){toast('Needs '+fmt(cs)+' coins');return}S.coins-=cs;S.fc43=k;S.fcd43=S.day;updHUD();openChar43()}
(function(){const _om=openMenu;openMenu=function(){_om.apply(this,arguments);try{const g=document.querySelector('.dlg [style*="grid-template-columns"]')||document.querySelector('[style*="grid-template-columns:1fr 1fr"]');if(g&&!g.querySelector('.nc43')){const b=document.createElement('div');b.className='btn gold nc43';b.textContent='National character';b.setAttribute('onclick','openChar43()');g.insertBefore(b,g.children[4]||null)}}catch(e){}}})();
(function(){const _m=modeCard11;modeCard11=function(i){_m.apply(this,arguments);try{if(!(S.mm10==='rel'||S.mm10==='war'||S.mm10==='bloc'))return;const a=ai43(i),d=dom43(a);const t=document.querySelector('.itext');if(t&&d)t.insertAdjacentHTML('beforeend','<p class="pt" style="font-size:12px;margin-top:6px"><b>Character:</b> '+d[1]+' ('+Math.round(a[d[0]])+')</p>')}catch(e){}}})();
if(location.hash==='#char43')setTimeout(()=>{const out={err:[]},o={};try{S.name='T';S.pick=false;beginGame('EGY');closeModal();S.speed=0;S.hoff=1;const v=nc43();o.start=Object.fromEntries(NC43.map(x=>[x[0],Math.round(v[x[0]])]));
 S.bcnt.lab=12;S.bcnt.embassy=8;for(let i=0;i<150;i++)tickDay();o.after=Object.fromEntries(NC43.map(x=>[x[0],Math.round(S.nc43[x[0]])]));if(!(S.nc43.sci>o.start.sci+3))out.err.push('no shift');
 S.coins=1e6;S.fcd43=-99;focus43('agr');if(S.fc43!=='agr')out.err.push('focus');const a1=S.nc43.agr;for(let i=0;i<20;i++)tickDay();if(!(S.nc43.agr>a1))out.err.push('focus no effect');
 focus43('mil');if(S.fc43!=='agr')out.err.push('cooldown');
 const ai=ai43('TUR');if(!ai||NC43.some(x=>!isFinite(ai[x[0]])))out.err.push('ai');o.ai=dom43(ai)[1];
 for(let i=0;i<100;i++)tickDay();if(NC43.some(x=>!isFinite(S.nc43[x[0]])))out.err.push('nan');
 openMenu();o.btn=document.querySelectorAll('.nc43').length;if(!o.btn)out.err.push('menu');closeModal();openChar43();if(!/National character/.test(document.body.innerText))out.err.push('modal')}catch(e){out.err.push(String(e))}
 const p=document.createElement('pre');p.textContent='AUDIT '+JSON.stringify({err:out.err})+'\nCHAR43 '+JSON.stringify(o);document.body.appendChild(p)},1500);
