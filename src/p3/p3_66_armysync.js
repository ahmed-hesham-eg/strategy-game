/* p3_66_armysync: the army you start with must equal the army the country card showed. The card prints CD[iso].army; the HUD pill prints armyPower() (units x power, with tech and minister bonuses). The old start-unit formula drifted from it (Vietnam 1.30M on the card, 1.38M on the HUD; tiny territories 30x too big, Israel 30% too small). After beginGame (the minister and research state settle after applyProfile, so that is too early), rescale the units so armyPower() equals the card figure for every country. */
(function(){
 if(typeof beginGame!=='function'||typeof UNITS==='undefined')return;
 const _bg=beginGame;
 function raw(){let p=0;UNITS.forEach(function(u){p+=(S.units[u.id]||0)*u.pw});return p}
 P3.armySync=function(){try{
  const c=CD[MY];if(!c||!c.army)return;
  armyPower();/* settles tech power first */
  const bonus=raw()>0?armyPower()/raw():1,T=c.army/(bonus||1);
  /* heavy units keep their mix but are scaled so they never exceed 70% of the target; infantry (power 2) carries the rest */
  let o=0;UNITS.forEach(function(u){if(u.id!=='inf')o+=(S.units[u.id]||0)*u.pw});
  const k=o>T*.7?T*.7/o:1;
  UNITS.forEach(function(u){if(u.id!=='inf')S.units[u.id]=Math.round((S.units[u.id]||0)*k)});
  o=0;UNITS.forEach(function(u){if(u.id!=='inf')o+=(S.units[u.id]||0)*u.pw});
  S.units.inf=Math.max(0,Math.round((T-o)/2))
  /* tech bonuses can settle after the first read: nudge infantry until the HUD number equals the card */
  for(let i=0;i<4;i++){const d=c.army-armyPower();if(Math.abs(d)<=1)break;S.units.inf=Math.max(0,S.units.inf+Math.round(d/(2*(armyPower()/Math.max(1,raw())))))}
 }catch(e){}};
 beginGame=function(){const r=_bg.apply(this,arguments);P3.armySync();return r};
 if(/^#p3t66a/.test(location.hash)){setTimeout(function(){const out={err:[]};try{
  const bad=[];let n=0;Object.keys(CD).forEach(function(i){S.name='T';S.pick=false;beginGame(i);closeModal();n++;const a=CD[i].army,h=armyPower();if(Math.abs(h-a)>Math.max(2,a*.01)||fmt(Math.round(h))!==fmt(a))bad.push(i+':'+fmt(a)+'/'+fmt(Math.round(h)))});
  out.n=n;out.bad=bad.length;if(bad.length)out.err.push('card vs HUD '+bad.slice(0,8).join(' '));
  beginGame('VNM');closeModal();out.vnm=fmt(CD.VNM.army)+' card vs '+fmt(Math.round(armyPower()))+' HUD'}catch(e){out.err.push('x '+e.message)}
  P3.report('P3T66A',out)},3500)}
})();
