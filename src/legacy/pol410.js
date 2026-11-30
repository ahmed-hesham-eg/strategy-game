/* 4.10 Politics: protests with choices, corruption slider, coup, spy exposure, organization duties, AI agendas */
function p410(){if(!S.p410)S.p410={cor:15,ev:null,evD:0,low:0,spyD:0,spyN:0,orgD:0,org:{paid:0,missed:0,votes:0},log:[]};return S.p410}
const AG410={expand:'Build up the army and look for a weak neighbour',arms:'Spend on weapons and defence',trade:'Grow money through trade',peace:'Sign pacts and keep calm'};
function agenda410(i){return ['expand','arms','trade','peace'][hash('ag'+i)%4]}
const EV410=[
 {k:'strike',t:'Workers strike',b:'Workers stop work in the big cities. They want better pay and safer jobs.',o:[['Raise pay (cost coins, mood up)','pay'],['Send police (mood down, army loyal)','police'],['Wait it out (mood down a little)','wait']]},
 {k:'protest',t:'Street protests',b:'People gather in the capital. They are angry about prices and corruption.',o:[['Hold talks and cut corruption','talk'],['Send police (mood down, army loyal)','police'],['Wait it out (mood down a little)','wait']]}];
function cl410(){return S.appr=Math.max(0,Math.min(100,S.appr))}
function evAct410(id){const P=p410(),e=P.ev;if(!e)return;const c=Math.max(200,Math.round(S.coins*.03));
 if(id==='pay'){S.coins-=c;S.appr+=5;w47().loy=Math.min(100,w47().loy+2)}
 else if(id==='talk'){P.cor=Math.max(0,P.cor-10);S.appr+=3}
 else if(id==='police'){S.appr-=6;w47().loy=Math.min(100,w47().loy+4);P.cor=Math.min(100,P.cor+3)}
 else{S.appr-=3;w47().loy=Math.max(0,w47().loy-2)}
 cl410();P.log.unshift({d:S.day,t:e.t,c:id});P.ev=null;toast(e.t+': handled');if(window.closeModal)closeModal()}
function setCor410(v){p410().cor=Math.max(0,Math.min(100,Math.round(v)));if(document.getElementById('cor410'))openPol410()}
function armyCost410(){return Math.max(300,Math.round(S.coins*.05))}
function prev410(v){v=+v;const c=Math.round(Math.max(3,S.coins*.0001)*v/10),m=(v*.003).toFixed(2),l=((v-30)*.004).toFixed(2);return 'At '+v+'%: about +'+fmt(c)+' coins a day, mood -'+m+' a day, army loyalty '+(l>=0?'+':'')+l+' a day.'}
function payArmy410(){const c=armyCost410();if(S.coins<c){toast('Not enough coins: paying the army costs '+fmt(c));return}const l0=w47().loy;S.coins-=c;w47().loy=Math.min(100,w47().loy+10);toast('Army paid '+fmt(c)+' coins, loyalty +'+Math.round(w47().loy-l0));updHUD();openPol410()}
function openPol410(){const P=p410(),w=w47(),A=A44();
 let h='<div id="cor410" style="font-size:12px"><div style="font-weight:700;display:flex;align-items:center;gap:6px">'+ic('coin',16)+'Corruption: '+P.cor+'%</div><input type="range" min="0" max="100" value="'+P.cor+'" oninput="document.getElementById(\'corp410\').textContent=prev410(this.value)" onchange="setCor410(this.value)" style="width:100%"><div id="corp410" class="pt" style="font-size:12px;color:#1d5a2a">'+prev410(P.cor)+'</div><div class="pt" style="font-size:12px;opacity:.85">More corruption gives coins and keeps the army happy, but the people get angrier and spies and the press may expose it. Less corruption does the opposite.</div>'
 +'<div style="margin:6px 0">Mood of the people: <b>'+Math.round(S.appr)+'%</b> &nbsp; Army loyalty: <b>'+Math.round(w.loy)+'</b> <span class="btn green" style="display:inline-block;padding:2px 8px" onclick="payArmy410()">Pay the army ('+fmt(armyCost410())+' coins)</span></div>'
 +(w.loy<35?'<div style="color:#8a1a1a;font-weight:700">Danger: officers may plot a coup.</div>':'')
 +'<div style="font-weight:700;margin-top:10px;padding-top:6px;border-top:1px solid rgba(120,90,30,.45);display:flex;align-items:center;gap:6px">'+ic('embassy',16)+'International organization duties</div><div>Member of the world council. Dues every 90 days: 1% of coins. Paid: '+P.org.paid+', missed: '+P.org.missed+'. Votes taken: '+P.org.votes+'.</div><div style="opacity:.85">Duties: pay dues, do not use nuclear weapons, do not attack without a reason. Breaking them costs reputation.</div>'
 +'<div style="font-weight:700;margin-top:10px;padding-top:6px;border-top:1px solid rgba(120,90,30,.45);display:flex;align-items:center;gap:6px">'+ic('eye',16)+'Spy exposure</div><div>Spies exposed: '+P.spyN+'. Each exposure costs reputation and relations.</div>'
 +'<div style="font-weight:700;margin-top:10px;padding-top:6px;border-top:1px solid rgba(120,90,30,.45);display:flex;align-items:center;gap:6px">'+ic('helmet',16)+'What the big powers are doing</div>';
 top49().slice(0,5).forEach(x=>{const i=x[0],a=agenda410(i);h+='<div>'+CD[i].name+': '+AG410[a]+'</div>'});
 h+='</div>';infoModal('Politics and order',h,'adv')}
(function(){const _t=tickDay;tickDay=function(){const r=_t.apply(this,arguments);try{if(!MY||S.over)return r;const P=p410(),w=w47(),d=S.day;
 if(isFinite(P.cor)){S.coins+=Math.round(Math.max(3,S.coins*.0001)*P.cor/10);S.appr-=P.cor*.003;w.loy=Math.min(100,w.loy+(P.cor-30)*.004)}
 cl410();
 if(P.ev&&d-P.evD>=10)evAct410('wait');
 if(!P.ev&&d-P.evD>=40&&(S.appr<55||P.cor>50)&&hash('ev'+d)%3===0){const e=EV410[hash('e'+d)%2];P.ev=e;P.evD=d;
  inbox10({cat:'politics',title:e.t,from:'Interior Minister',body:'<p class="pt" style="font-size:12px">'+e.b+' Choose in 10 days or the answer is to wait.</p><div style="display:grid;gap:6px">'+e.o.map(o=>'<div class="btn gold" onclick="evAct410(\''+o[1]+'\')">'+o[0]+'</div>').join('')+'</div>'});wnews(e.t+' in '+CD[MY].name+'.')}
 if(w.loy<30&&S.appr<40)P.low++;else P.low=Math.max(0,P.low-2);
 if(P.low===10)inbox10({cat:'politics',title:'Danger: officers plot against you',from:'Interior Minister',body:'<p class="pt" style="font-size:12px">Army loyalty is very low and the people are unhappy. A coup is near. Pay the army or lower corruption now.</p><div class="btn gold" onclick="openPol410()">Politics screen</div>'});
 if(P.low>=25&&hash('coup'+d)%5===0){P.low=0;S.over='revolt';showEnd('revolt');return r}
 if(P.cor>25&&hash('exp'+d)%Math.max(40,400-P.cor*3)===0){S.appr-=4;w.rep=Math.max(0,w.rep-4);wnews('A corruption scandal in '+CD[MY].name+'.');inbox10({cat:'politics',title:'Corruption scandal',from:'Press',body:'<p class="pt" style="font-size:12px">The press exposed your corruption. Mood and reputation fell.</p>'})}
 if((S.spyLv||0)>0&&d-P.spyD>=60&&hash('spy'+d)%6===0){P.spyD=d;P.spyN++;const L=live44().filter(i=>i!==MY);const t=L[hash('st'+d)%L.length];pers44(t).mem[MY]=(pers44(t).mem[MY]||0)-2;w.rep=Math.max(0,w.rep-5);wnews('Spies of '+CD[MY].name+' were caught in '+CD[t].name+'.');inbox10({cat:'diplomacy',title:'Spies exposed in '+CD[t].name,from:'Foreign office',body:'<p class="pt" style="font-size:12px">Your spies were caught. '+CD[t].name+' is angry and your reputation dropped.</p>'})}
 if(d-P.orgD>=90){P.orgD=d;const c=Math.round(S.coins*.01);if(S.coins>c){S.coins-=c;P.org.paid++}else{P.org.missed++;w.rep=Math.max(0,w.rep-3)}
  if(P.org.votes<99){P.org.votes++}}
 if(d%30===0){live44().filter(i=>i!==MY).forEach(i=>{const c=CD[i],a=agenda410(i);if(a==='expand'||a==='arms')c.army=Math.round(c.army*(a==='arms'?1.03:1.02));else if(a==='trade')c.coins=Math.round((c.coins||0)*1.03);else if(a==='peace'){const L=live44().filter(j=>j!==i&&j!==MY&&relBase(i,j)>55);if(L.length&&!has44(i,L[0],'pact'))sign44(i,L[0],'pact',200)}})}
}catch(e){window.E410=String(e)+(e.stack||'').slice(0,200)}return r}})();
(function(){const _om=openMenu;openMenu=function(){_om.apply(this,arguments);try{const g=document.querySelector('.dlg [style*="grid-template-columns"]')||document.querySelector('[style*="grid-template-columns:1fr 1fr"]');if(g&&!g.querySelector('.pl410')){const b=document.createElement('div');b.className='btn gold pl410';b.textContent='Politics and order';b.setAttribute('onclick','openPol410()');g.insertBefore(b,g.children[6]||null)}}catch(e){}}})();
if(location.hash==='#pol410')setTimeout(()=>{const out={err:[]},o={};try{S.name='T';S.pick=false;beginGame('EGY');closeModal();S.speed=0;S.hoff=1;const _i=infoModal;infoModal=function(){};
 const P=p410();S.appr=30;S.coins=100000;const c0=S.coins;P.cor=0;tickDay();const d0=S.coins-c0;S.coins=c0;P.cor=100;tickDay();const d1=S.coins-c0;if(d1<=d0)out.err.push('corruption gives no coins '+d0+' '+d1);S.coins=c0;
 S.over=0;w47().loy=70;P.cor=10;P.evD=-100;S.appr=40;let got=0;for(let n=0;n<300&&!got;n++){tickDay();if(P.ev)got=1;if(S.over)break}if(!got)out.err.push('no protest event');else{const a0=S.appr;evAct410('pay');if(P.ev)out.err.push('event not resolved');o.log=P.log.length}
 S.over=0;w47().loy=70;S.appr=60;S.spyLv=2;P.spyD=-100;let sp=0;for(let n=0;n<400&&!sp&&!S.over;n++){tickDay();if(P.spyN>0)sp=1}if(!sp)out.err.push('no spy exposure');
 S.over=0;P.org.paid=0;P.orgD=-100;tickDay();if(!P.org.paid)out.err.push('no dues');
 S.over=0;w47().loy=5;S.appr=10;P.low=0;let coup=0;for(let n=0;n<400&&!coup;n++){w47().loy=5;S.appr=10;tickDay();if(S.over==='revolt')coup=1}if(!coup)out.err.push('no coup');o.coup=coup;o.ov=S.over;o.loy=w47().loy;o.low=P.low;o.ap=S.appr;o.E=window.E410;S.over=0;
 infoModal=_i;openPol410();if(!document.body.innerText.includes('Corruption'))out.err.push('screen empty');
 const bad=[S.coins,S.appr,w47().loy].some(v=>!isFinite(v));if(bad)out.err.push('nan')}catch(e){out.err.push(String(e)+(e.stack||'').slice(0,240))}
 const p=document.createElement('pre');p.textContent='AUDIT '+JSON.stringify({err:out.err})+'\nPOL410 '+JSON.stringify(o);document.body.appendChild(p)},1500);
