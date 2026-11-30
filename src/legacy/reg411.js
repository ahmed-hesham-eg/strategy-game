/* 4.11 Depth: regions and cities, migration, unreliable intel, scenarios, short tutorial */
const RGN411=['Capital region','North','South','East','West','Coast'];
function rg411(){if(!MY)return[];if(!S.rg411){const c=CD[MY],n=Math.max(3,Math.min(6,Math.round(c.pop/2e7)+3));let wt=[],t=0;for(let i=0;i<n;i++){const w=i===0?2.2:1+(hash('rw'+MY+i)%10)/10;wt.push(w);t+=w}
 S.rg411=wt.map((w,i)=>({n:RGN411[i],sh:w/t,hap:62+(hash('rh'+MY+i)%16)-8,un:5+hash('ru'+MY+i)%10,city:i===0?'Capital city':RGN411[i]+' main city',ref:0}))}return S.rg411}
function rgStat411(r){const c=CD[MY];return{pop:Math.round(c.pop*r.sh),prod:Math.round((S.units&&S.units.inf?S.units.inf:0)*0+Math.max(1,c.coins||S.coins||1)*0+ (c.pop*r.sh)/1e4*(1+r.hap/200))}}
function intel411(){const L=top49().slice(0,6).map(x=>x[0]).filter(i=>i!==MY);const q=Math.min(100,30+(S.spyLv||0)*20);let h='<div style="font-size:12px"><div class="pt" style="font-size:12px;opacity:.85">Reports from your spies. They are never exact. Numbers can be off by up to '+Math.round(30*Math.max(.25,1-.12*(S.spyLv||0)))+'%. More spies means better reports. Reliability: '+q+'%.</div>';
 L.forEach(i=>{h+='<div style="margin-top:4px"><b>'+CD[i].name+'</b>: army about '+fmt(seen44(i,'army'))+', coins about '+fmt(seen44(i,'coins'))+', people about '+fmt(seen44(i,'pop'))+'</div>'});return h+'</div>'}
function openReg411(){const R=rg411();let h='<div style="font-size:12px">';R.forEach(r=>{const s=rgStat411(r);h+='<div style="margin-bottom:6px;border-bottom:1px solid #0002;padding-bottom:4px"><b>'+r.n+'</b> ('+r.city+') &middot; people '+fmt(s.pop)+' &middot; production '+fmt(Math.round(s.prod))+' &middot; mood '+Math.round(r.hap)+'% &middot; unrest '+Math.round(r.un)+'%'+(r.un>60?' <span style="color:#8a1a1a;font-weight:700">Riots</span>':'')+(r.ref>0?' &middot; refugees '+fmt(Math.round(r.ref)):'')+'</div>'});
 h+='<div style="font-weight:700">Spy reports</div>'+intel411()+'</div>';infoModal('Regions and cities',h,'adv')}
(function(){const _t=tickDay;tickDay=function(){const rin=S.refugeesIn||0;const r=_t.apply(this,arguments);try{if(!MY||S.over)return r;const R=rg411(),d=S.day;if(rin>0){const g=R[hash('rf'+Math.floor(d/10))%R.length];g.ref=(g.ref||0)+rin*.2;g.un=Math.min(100,g.un+.2)}
 R.forEach((g,i)=>{const tgt=S.appr+((hash('o'+MY+i)%21)-10)-(g.ref>0?Math.min(10,g.ref/CD[MY].pop*1e4):0);g.hap+=(tgt-g.hap)*.05;g.hap=Math.max(0,Math.min(100,g.hap));
  if(g.hap<35)g.un=Math.min(100,g.un+.6);else g.un=Math.max(0,g.un-.4);
  if(g.un>80){S.appr=Math.max(0,S.appr-.15);CD[MY].pop=Math.round(CD[MY].pop*.99998);if(!g.riot||d-g.riot>60){g.riot=d;wnews('Riots in '+g.n+'.');inbox10({cat:'politics',title:'Riots in '+g.n,from:'Interior Minister',body:'<p class="pt" style="font-size:12px">The region of '+g.n+' is in unrest. Raise mood there: lower taxes, fix food and jobs.</p>'})}}});
 if(d%30===0){const hi=R.reduce((a,b)=>b.hap>a.hap?b:a),lo=R.reduce((a,b)=>b.hap<a.hap?b:a);if(hi!==lo&&hi.hap-lo.hap>15){const mv=Math.min(lo.sh*.01,.004);lo.sh-=mv;hi.sh+=mv}
  }
}catch(e){window.E411=String(e)}return r}})();
(function(){const _om=openMenu;openMenu=function(){_om.apply(this,arguments);try{const g=document.querySelector('.dlg [style*="grid-template-columns"]')||document.querySelector('[style*="grid-template-columns:1fr 1fr"]');if(g&&!g.querySelector('.rg411')){[['Regions and cities','openReg411()','rg411'],['Scenarios','openScen411()','sc411'],['Tutorial','openTut411()','tu411']].forEach((x,k)=>{const b=document.createElement('div');b.className='btn gold '+x[2];b.textContent=x[0];b.setAttribute('onclick',x[1]);g.insertBefore(b,g.children[7+k]||null)})}}catch(e){}}})();
/* scenarios */
function openScen411(){infoModal('Scenarios','<div style="font-size:12px"><p class="pt" style="font-size:12px">Start a new game with a special setup. Your saved game stays until you save over it.</p><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><div class="btn green" onclick="startScen411(\'random\')">Random world</div><div class="btn green" onclick="startScen411(\'poor\')">Poor start</div><div class="btn green" onclick="startScen411(\'rich\')">Rich start</div><div class="btn green" onclick="startScen411(\'war\')">Start at war</div></div><p class="pt" style="font-size:12px;opacity:.85">Random world picks a random country and mixes the power of every state. Other scenarios use your current country.</p></div>','adv')}
function startScen411(k){const keep=MY;const isos=Object.keys(CD);const iso=k==='random'?isos[Math.floor(Math.random()*isos.length)]:(keep||isos[0]);closeModal();beginGame(iso);closeModal();
 if(k==='random')Object.keys(CD).forEach(i=>{const f=.6+Math.random()*.9;CD[i].army=Math.round(CD[i].army*f);CD[i].coins=Math.round((CD[i].coins||0)*(.6+Math.random()*.9))});
 if(k==='poor'){S.coins=Math.round(S.coins*.4)}
 if(k==='rich'){S.coins=Math.round(S.coins*3+500)}
 if(k==='war'){const L=live44().filter(i=>i!==MY&&relBase(MY,i)<50);if(L.length&&typeof newWar47==='function')newWar47(L[0],MY)}
 S.scen411=k;wnews('Scenario: '+k+'.')}
/* tutorial */
const TUT411=[['Welcome','Open the Missions list (menu, Quests). The first missions teach the basics. Do them in order.'],['Your economy','Look at the top bar: coins, army, people. Build farms, houses and power first. Keep the mood above 50%.'],['Research','Build a lab, then open Research. Each idea costs coins and time. Start with food and economy.'],['The world','Open Diplomacy. Make one friend, then trade. Never start a war without a reason.'],['Keep calm','Check the Politics screen from time to time. Fix unrest early.']];
function openTut411(){const m=(S.missions||[])[S.mi];const nm=m?(m.title||m.t||m.name||m.txt||''):'';let h='<div style="font-size:12px">'+(nm?'<div style="margin-bottom:6px"><b>Your mission now:</b> '+nm+'</div>':'');TUT411.forEach((t,i)=>{h+='<div style="margin-bottom:5px"><b>'+(i+1)+'. '+t[0]+'.</b> '+t[1]+'</div>'});infoModal('Short tutorial',h+'</div>','man')}
(function(){const _t=tickDay;tickDay=function(){const r=_t.apply(this,arguments);try{if(MY&&!S.over&&S.day<=40){S.tut411=S.tut411||0;const st=[1,4,9,16,25];if(S.tut411<TUT411.length&&S.day>=st[S.tut411]){const t=TUT411[S.tut411];S.tut411++;inbox10({cat:'info',title:'Tutorial '+S.tut411+'/'+TUT411.length+': '+t[0],from:'Advisor',body:'<p class="pt" style="font-size:12px">'+t[1]+'</p>'})}}}catch(e){}return r}})();
if(location.hash==='#reg411')setTimeout(()=>{const out={err:[]},o={};try{S.name='T';S.pick=false;beginGame('EGY');closeModal();S.speed=0;S.hoff=1;const _i=infoModal;infoModal=function(){};
 const R=rg411();if(R.length<3)out.err.push('few regions');o.n=R.length;const s=R.reduce((a,b)=>a+b.sh,0);if(Math.abs(s-1)>.01)out.err.push('shares '+s);
 S.appr=10;R.forEach(g=>g.hap=10);for(let n=0;n<150;n++){S.appr=10;R.forEach(g=>g.hap=Math.min(g.hap,10));tickDay();if(S.over)S.over=0}if(!R.some(g=>g.un>60))out.err.push('no regional unrest');o.un=Math.round(R[0].un);
 S.over=0;S.appr=60;for(let n=0;n<35;n++){S.refugeesIn=(S.refugeesIn||0)+2000;tickDay()}o.rin=S.refugeesIn;o.day=S.day;if(!R.some(g=>g.ref>0))out.err.push('refugees not placed');
 const a=seen44('USA','army'),b=CD.USA.army;o.err_pct=Math.round(Math.abs(a-b)/b*100);if(a===b&&hash('USAarmy'+Math.floor(S.day/30))%61!==30)out.err.push('intel exact');
 S.tut411=0;S.day=Math.max(S.day,1);const n0=(S.inbox10||[]).length;if(S.day>40)S.day=2;tickDay();if(!(S.tut411>0))out.err.push('no tutorial msg');
 infoModal=_i;openTut411();if(!document.body.innerText.includes('Welcome'))out.err.push('tutorial empty');
 openScen411();if(!document.body.innerText.includes('Random world'))out.err.push('scen empty');
 startScen411('rich');if(!MY)out.err.push('scenario no start');S.over=0;
 startScen411('random');o.rnd=MY;for(let n=0;n<20;n++)tickDay();
 if(window.E411)out.err.push(window.E411);
 const bad=Object.keys(CD).filter(i=>!isFinite(CD[i].pop)||!isFinite(CD[i].army));if(bad.length)out.err.push('nan')}catch(e){out.err.push(String(e)+(e.stack||'').slice(0,240))}
 const p=document.createElement('pre');p.textContent='AUDIT '+JSON.stringify({err:out.err})+'\nREG411 '+JSON.stringify(o);document.body.appendChild(p)},1500);
