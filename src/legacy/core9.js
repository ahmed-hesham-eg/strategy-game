/* Step A: country identity, Story Director (scene cards), symbolic advisers, chronicle */
const RESN9={oil:'oil',iron:'iron',wood:'wood',concrete:'concrete',rubber:'rubber',gold:'gold',rare:'rare earths',uranium:'uranium'};
function ident9(){const me=CD[MY];if(!me)return null;
 const L=Object.values(CD).filter(c=>c.iso!==MY&&c.m&&c.pop>1e6).map(c=>({c,d:Math.hypot(c.m.cx-me.m.cx,c.m.cy-me.m.cy)})).sort((a,b)=>a.d-b.d);
 const near=L.slice(0,6).map(x=>x.c);const rel=i=>S.rel&&S.rel[i]!==undefined?S.rel[i]:relBase(MY,i);
 let rival=near.slice().sort((a,b)=>(b.army*(rel(b.iso)<55?1.4:.8))-(a.army*(rel(a.iso)<55?1.4:.8)))[0]||near[0];
 const strong=L.filter(x=>x.c.army>=me.army*.9||x.c.pop>=me.pop).map(x=>x.c);
 let patron=strong.slice().sort((a,b)=>rel(b.iso)-rel(a.iso))[0]||near[0];
 if(patron&&rival&&patron.iso===rival.iso)patron=strong.filter(c=>c.iso!==rival.iso).sort((a,b)=>rel(b.iso)-rel(a.iso))[0]||patron;
 const need=['oil','iron','wood','concrete'].find(r=>!me.dep.includes(r))||null;
 const give=me.dep[0]||null;
 let agenda;if(rival&&rival.army>me.army*1.3)agenda='Deter '+rival.name;else if(need)agenda='Secure '+RESN9[need];else agenda='Grow the economy';
 return{near,rival,patron,need,give,agenda,rel}}
function agenda9(){const I=ident9();if(!I)return;if(S.agenda9&&S.day-(S.agDay||0)<28)return I;S.agenda9=I.agenda;S.agDay=S.day;return I}
function brief9(){const I=ident9();if(!I)return[];const me=CD[MY],sz=me.pop>1e8?'a great power':me.pop>3e7?'a regional power':me.pop>5e6?'a middle state':'a small state';
 const o=['You lead '+me.name+', '+sz+' of '+fmt(me.pop)+' people.'];
 if(I.rival)o.push('Your main worry is '+I.rival.name+(I.rival.army>me.army?', whose army is larger than yours.':', a neighbour you must watch.'));
 if(I.patron)o.push('Your best friend is '+I.patron.name+' (relations '+Math.round(I.rel(I.patron.iso))+').');
 o.push(I.need?'You lack '+RESN9[I.need]+'.':'You have the basic resources.');
 if(I.give)o.push('You can sell '+RESN9[I.give]+'.');
 return o}
function chron9(t){if(!S.chron)S.chron=[];S.chron.unshift({d:S.day,t});if(S.chron.length>60)S.chron.pop()}
const _wn9=wnews;wnews=function(t){_wn9(t);try{const I=ident9();if(!I||!S.chron&&S.day<1)return;const nm=[CD[MY].name].concat(I.near.slice(0,4).map(c=>c.name));if(nm.some(n=>t.indexOf(n)>=0)&&/war|alliance|embargo|boycott|trade deal/i.test(t))chron9(t)}catch(e){}};
function adv9(kind,s){const g=window.GLY||{},col={fin:['#9a7a22','trade'],war:['#7a2a2a','war'],for:['#2a5a8a','dip'],spy:['#2a2a38','spy'],ppl:['#a83a5a','improve']}[kind]||['#444','dip'];
 return '<div style="display:flex;gap:8px;align-items:flex-start;margin:0 0 7px"><svg viewBox="0 0 100 100" width="38" height="38" style="flex:none"><circle cx="50" cy="50" r="48" fill="'+col[0]+'" stroke="#e8c870" stroke-width="4"/><g transform="translate(15 15) scale(.7)">'+(g[col[1]]||'')+'</g></svg><div style="flex:1;min-width:0;font-size:12px;line-height:1.3;background:rgba(255,255,255,.55);border-radius:8px;padding:5px 8px"><b style="font-size:11px;opacity:.75">'+({fin:'Treasurer',war:'General',for:'Foreign adviser',spy:'Spymaster',ppl:'Voice of the people'}[kind])+'</b><br>'+s+'</div></div>'}
function pay9(f){return Math.max(1000,Math.round(S.coins*(f||.05)/500)*500)}
function openChron9(){const b=brief9(),I=ident9(),ch=(S.chron||[]).slice(0,14);let h='<div class="bn"><span>Chronicle of '+CD[MY].name+'</span></div><div class="ibody" style="flex-direction:column;overflow:auto;max-height:calc(100% - 90px)"><div class="itext" style="max-height:none;overflow:visible">';
 h+='<p class="pt" style="font-size:12px"><b>Agenda:</b> '+(S.agenda9||'Grow the economy')+'</p>';b.forEach(x=>h+='<p class="pt" style="font-size:12px;margin-bottom:4px">'+x+'</p>');
 h+='<div class="sub" style="margin-top:8px">The story so far</div>';if(!ch.length)h+='<p class="pt" style="font-size:12px">Nothing yet. Press play. The world will move around you.</p>';ch.forEach(x=>h+='<p class="pt" style="font-size:12px;margin-bottom:4px">Day '+x.d+': '+x.t+'</p>');
 h+='</div></div><div class="mfoot"><div class="btn green" onclick="closeModal()">Close</div></div>';fmodal(mdl(h,'min(560px,calc(100% - 16px))'))}
