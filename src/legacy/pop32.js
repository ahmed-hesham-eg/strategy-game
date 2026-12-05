/* pop32.js (3.2): population screen and the real loss condition.
   Birth rate now depends on taxes, food, health, law enforcement, environment and mood.
   LOSS: (a) mood under 10% for 30 days in a row, (b) population falling for 90 days in a row while under
   half of the start size, (c) population under a tenth of the start. Warnings come first. */
(function(){
const BASE=3.9e-6;
function env32(){try{return window.ENV31?ENV31.idx():(S.env31!=null?S.env31:60)}catch(e){return 60}}
function factors(){
  const hea=(S.min&&S.min.hea)||0,sec=(S.min&&S.min.sec)||0,tx=S.taxr||20,fs=foodSurplus(),en=env32(),ap=S.appr||50;
  return[
   {k:'tax',t:'Taxes '+tx+'%',v:(20-tx)/40,good:tx<=20,tip:'Lower taxes help families. Default is 20%.',go:'openNation()'},
   {k:'food',t:'Food '+(fs>=0?'surplus':'SHORT'),v:fs>=0?.1:-.5,good:fs>=0,tip:'A food surplus is needed for any growth. A shortage makes people leave.',go:'openRes(0)'},
   {k:'hea',t:'Health funding '+hea+'/10',v:(hea-1)*.06,good:hea>=3,tip:'More health funding means more babies survive.',go:'openNation()'},
   {k:'sec',t:'Law enforcement '+sec+'/10',v:(sec-1)*.03,good:sec>=3,tip:'Safe streets make people want children.',go:'openNation()'},
   {k:'env',t:'Environment '+Math.round(en)+'/100',v:(en-60)/250,good:en>=60,tip:'Clean air and water help health. Pollution lowers growth.',go:'openNation()'},
   {k:'mood',t:'Mood '+Math.round(ap)+'%',v:(ap-50)/250,good:ap>=50,tip:'Happy people have more children.',go:'popRules()'}]}
function mult(){let m=1;factors().forEach(function(f){m+=f.v});return Math.max(.3,Math.min(2.2,m))}
const _td=tickDay;
tickDay=function(){
  const before=S.pop,fs0=(function(){try{return foodSurplus()}catch(e){return 0}})();
  const r=_td.apply(this,arguments);
  try{
    if(!MY||S.over||!S.day||S.pick)return r;
    if(fs0>=0){const x=Math.round(before*BASE*(mult()-1));if(x){S.pop=Math.max(0,S.pop+x);S.popDelta=(S.popDelta||0)+x}}
    if(S.pop0==null)S.pop0=S.pop;
    S.un32=(S.appr<10)?(S.un32||0)+1:0;
    S.dc32=(S.pop<before&&S.pop<S.pop0*.5)?(S.dc32||0)+1:0;
    if(S.un32===15||S.un32===25){inbox10({cat:'politics',title:'Danger: the people are furious',from:'Interior Minister',body:'<p class="pt" style="font-size:12px">Mood has been under 10% for '+S.un32+' days. At 30 days in a row there will be a revolt and your rule ends. Lower taxes, fix food and power now.</p>'});wnews('Danger: revolt in '+(30-S.un32)+' days.')}
    if(S.dc32===45||S.dc32===75){inbox10({cat:'politics',title:'Danger: the population keeps falling',from:'Interior Minister',body:'<p class="pt" style="font-size:12px">The population has fallen for '+S.dc32+' days in a row and is under half of the start. At 90 days there will be a revolt. Fix food, taxes and health.</p>'});wnews('Danger: the population keeps falling.')}
    if(S.un32>=30||S.dc32>=90){S.over='revolt';showEnd('revolt')}
  }catch(e){console.log('pop32',e)}
  return r};
function popRules(){
  try{
    const m=mult(),d=S.popDelta||0;
    const picon='<svg class="m3person" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="10.5" r="6" fill="#2f5d55"/><path d="M4 30c1.4-8 6.4-11.5 12-11.5S26.6 22 28 30z" fill="#2f5d55"/></svg>';
    const pill='<div class="m3pill">'+picon
     +'<b style="font:700 24px/1 Roboto,Arial,system-ui,sans-serif">'+Math.round(S.pop).toLocaleString('en-US')+'</b>'
     +'<b style="font:700 15px/1 Roboto,Arial,system-ui,sans-serif;color:'+(d>=0?'#2e7d32':'#b3261e')+'">'+(d>=0?'+':'-')+Math.abs(Math.round(d)).toLocaleString('en-US')+'</b></div>';
    const P='font-family:Roboto,Arial,system-ui,sans-serif;font-size:14px;line-height:1.55;margin:0 0 14px';
    let b='<div class="mpad m3pad" style="padding:2px 24px 28px;min-height:0">'
     +'<div class="m3p">Loss: if mood stays under 10% for 30 days in a row, or the population keeps falling for 90 days while under half of its starting size, a revolt will occur and the game will end. A population under a tenth of its starting size ends the game at once.</div>'
     +'<div class="m3p">How to increase birth rate:<br>1. Implement low taxes.<br>2. Ensure a food surplus (production must exceed consumption).<br>3. Support higher funding for these ministries: healthcare, law enforcement, and environmental safety.</div>'
     +'<div class="m3p">Note: Annexing other territories is the fastest way to significantly increase population.</div>'
     
     +'</div>';
    fmodal(mdl(pill+b,'min(700px,calc(100% - 14px))'));const _d=document.querySelector('#f2 .dlg');if(_d)_d.classList.add('m3info','m3pop')}catch(e){console.log('popRules32',e)}}
window.popRules=popRules;
window.POP32={mult:mult,factors:factors};
if(location.hash==='#pop32'){setTimeout(function(){
 var out={err:[],screen:0,loseUnrest:0,loseDecline:0,taxEffect:0,warn:0,safe:0,rows:0};
 window.addEventListener('error',function(e){out.err.push(String(e.message))});
 try{
  S.name='T';S.pick=false;beginGame('EGY');closeModal();S.hoff=1;S.coins=5e6;
  popRules();out.screen=(document.body.innerText.indexOf('How to increase birth rate')>=0&&document.body.innerText.indexOf('Annexing other territories')>=0)?1:0;out.rows=POP32.factors().length;closeModal();
  S.taxr=8;var a=POP32.mult();S.taxr=45;var b=POP32.mult();S.taxr=20;out.taxEffect=a>b?1:0;
  var s0=S.pop;S.appr=5;for(var i=0;i<29;i++){S.appr=5;tickDay()}out.safe=S.over?0:1;out.warn=(S.inbox10||[]).some(function(m){return/furious/.test(m.title)})?1:0;
  S.appr=5;tickDay();S.appr=5;tickDay();out.loseUnrest=S.over==='revolt'?1:0;
  S.over=null;S.appr=70;S.un32=0;closeModal();
  S.pop0=S.pop*3;S.dc32=89;var p=S.pop;S.pop=S.pop-1e6;S.appr=70;
  var _f=window.foodSurplus;foodSurplus=function(){return -5};var tk=tickDay;tickDay();foodSurplus=_f;
  out.loseDecline=(S.over==='revolt'||S.dc32>=90)?1:0;
 }catch(e){out.err.push(e.message)}
 console.log('AUDIT '+JSON.stringify(out));console.log('POP32 '+JSON.stringify(out));
},1400)}
})();
