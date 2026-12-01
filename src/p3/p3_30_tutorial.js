/* p3_30_tutorial.js (lane 5): guided tutorial for the first 5 minutes after New Game.
   Greets the player by name and role, pauses time until they press Play, shows one step at a time with a pulsing ring on the
   button to use, and moves on by itself when the player really does the thing (build, research, play, embassy, missions).
   Replaces the old welcome popup and the day-1 hint bar (those showed hints in the wrong order). English; Arabic goes through the game's dictionary. */
(function(){
const KEYOFF='ws_tut_off';
function T(){return P3.st().tut}
function cnt(id){return(S.bcnt&&S.bcnt[id]||0)+(S.bq&&S.bq[id]||0)}
function hasEmbassy(){try{return Object.keys(S.fl||{}).some(i=>S.fl[i]&&S.fl[i].embassy)||S.q.some(q=>q.t==='act'&&q.k==='embassy')}catch(e){return false}}
const ROLE_ISO={CAN:'Prime Minister',GBR:'Prime Minister',ESP:'Prime Minister',ITA:'Prime Minister',JPN:'Prime Minister',IND:'Prime Minister',PAK:'Prime Minister',AUS:'Prime Minister',NZL:'Prime Minister',SWE:'Prime Minister',NOR:'Prime Minister',DNK:'Prime Minister',NLD:'Prime Minister',BEL:'Prime Minister',IRL:'Prime Minister',GRC:'Prime Minister',HUN:'Prime Minister',CZE:'Prime Minister',SVK:'Prime Minister',SVN:'Prime Minister',HRV:'Prime Minister',EST:'Prime Minister',LVA:'Prime Minister',MLT:'Prime Minister',ISL:'Prime Minister',LUX:'Prime Minister',PRT:'Prime Minister',ALB:'Prime Minister',MKD:'Prime Minister',MNE:'Prime Minister',ISR:'Prime Minister',BGD:'Prime Minister',NPL:'Prime Minister',THA:'Prime Minister',MYS:'Prime Minister',SGP:'Prime Minister',KHM:'Prime Minister',ETH:'Prime Minister',IRQ:'Prime Minister',LBN:'Prime Minister',JAM:'Prime Minister',TTO:'Prime Minister',BHS:'Prime Minister',BRB:'Prime Minister',BLZ:'Prime Minister',ATG:'Prime Minister',KNA:'Prime Minister',LCA:'Prime Minister',VCT:'Prime Minister',DMA:'Prime Minister',GRD:'Prime Minister',FJI:'Prime Minister',PNG:'Prime Minister',SLB:'Prime Minister',VUT:'Prime Minister',WSM:'Prime Minister',TON:'Prime Minister',MUS:'Prime Minister',BTN:'Prime Minister',TLS:'Prime Minister',BGR:'Prime Minister',DEU:'Chancellor',AUT:'Chancellor',SAU:'King',JOR:'King',MAR:'King',BHR:'King',SWZ:'King',QAT:'Emir',KWT:'Emir',ARE:'Emir',OMN:'Sultan',BRN:'Sultan',IRN:'Supreme Leader',PRK:'Supreme Leader',AFG:'Supreme Leader',VNM:'General Secretary',BLR:'Strongman President',SYR:'Strongman President',MMR:'Strongman President',ERI:'Strongman President',UZB:'Strongman President',TKM:'Strongman President',TJK:'Strongman President',AZE:'Strongman President',GNQ:'Strongman President',TCD:'Strongman President',SDN:'Strongman President',LBY:'Strongman President',RWA:'Strongman President',CMR:'Strongman President',KAZ:'Strongman President',CHN:'President',RUS:'President',CUB:'President',EGY:'President',TUR:'President',USA:'President',FRA:'President',MEX:'President',BRA:'President',ARG:'President',KOR:'President',IDN:'President',NGA:'President',ZAF:'President',POL:'President',UKR:'President',CHE:'President',ROU:'President',FIN:'President'};
const ROLE_IDE={Monarchy:'President',Theocracy:'President',Communism:'President',Conservatism:'President',Democracy:'President',Socialism:'President',Authoritarian:'President'};
function role(){try{return ROLE_ISO[MY]||ROLE_IDE[CD[MY].ide]||'Leader'}catch(e){return'Leader'}}

/* Arabic: the guide is authored in Arabic for the coach card, buttons, inbox note and tooltips */
function isAr(){try{return PREF22&&PREF22.lang==='ar'}catch(e){return false}}
function nA(x){return '\u2066'+x+'\u2069'}
function cnA(iso){try{return window.P3S&&P3S.cnAr?P3S.cnAr(iso):CD[iso].name}catch(e){return iso}}
const ROLE_AR={'Prime Minister':'رئيس الوزراء','Sultan':'السلطان','Chancellor':'المستشار','President':'الرئيس','Supreme Leader':'المرشد الأعلى','King':'الملك','Emir':'الأمير','General Secretary':'الأمين العام','Strongman President':'الرئيس القوي','Leader':'الزعيم'};
const AR_STEPS={
 hello:{t:function(){const nm=(S.name||'').trim();const def=!nm||/^commander$/i.test(nm);return (def?'أهلًا أيها القائد':'أهلًا يا '+nm)+'. أنت '+(ROLE_AR[role()]||role())+'، وبلدك '+cnA(MY)},txt:function(){let extra='';try{const p=profile(MY);const t=p.t;const lst=function(a){return (a||[]).map(function(x){return cnA(typeof x==='string'?x:(x&&x.iso)||x)}).join('، ')};if(t&&t.allies&&t.allies.length)extra+=' <b>الحلفاء:</b> '+lst(t.allies)+'.';if(t&&t.rivals&&t.rivals.length)extra+=' <b>الخصوم:</b> '+lst(t.rivals)+'.'}catch(e){}
   return 'القرار الآن بين يديك.'+extra+' البداية الموجَّهة تستغرق نحو '+nA(5)+' دقائق. الوقت متوقف حتى تضغط تشغيل.'},btn:'ابدأ الدليل'},
 top:{t:function(){return 'أرقامك'},txt:function(){return 'الشريط العلوي يعرض <b>الهيبة</b> (الاحترام الذي تكسبه من الأهداف)، <b>الحديد</b>، <b>الخشب</b>، <b>السكان</b>، و<b>العملات</b> (مع التغيّر اليومي). اضغط مطولًا على أي رقم لترى ما الذي يحرّكه. الأخضر يعني نموًّا والأحمر يعني تراجعًا.'}},
 power:{t:function(){return nA(1)+'. ابنِ الطاقة'},txt:function(){return 'المصانع والمناجم تحتاج إلى طاقة. افتح <b>البناء</b> (زر الرافعة) وابنِ <b>محطة طاقة حرارية</b> واحدة.'}},
 farm:{t:function(){return nA(2)+'. ابنِ مزرعة'},txt:function(){return 'الناس يحتاجون إلى الطعام وإلا رحلوا. من شاشة البناء ابنِ <b>مزرعة</b> واحدة.'}},
 research:{t:function(){return nA(3)+'. ابدأ بحثًا'},txt:function(){return 'افتح <b>المختبر</b> (زر القارورة أسفل اليسار) وابدأ أي بحث. يعمل في الخلفية ويجعل بلدك أقوى.'}},
 play:{t:function(){return nA(4)+'. دع الوقت يمضي'},txt:function(){return 'اضغط <b>تشغيل</b> (أسفل اليمين). البناء والبحث لا يتقدمان إلا والوقت يجري. ويمكنك الإيقاف المؤقت في أي لحظة.'}},
 wait:{t:function(){return nA(5)+'. شاهده ينمو'},txt:function(){return 'تكتمل مبانيك خلال أيام قليلة. راقب التاريخ والشريط العلوي. زر التسريع يختصر الانتظار.'}},
 embassy:{t:function(){return nA(6)+'. تعرّف على العالم'},txt:function(){return 'افتح <b>الدبلوماسية</b> (زر الكرة الأرضية) أو اضغط على جار في الخريطة، وابنِ <b>سفارة</b>. المعاهدات والتجارة تحتاج إلى سفارة.'}},
 trade:{t:function(){return nA(7)+'. تاجر مع العالم'},txt:function(){return 'افتح <b>التجارة</b> (زر السفينة أو السهمين في الأعلى). اختر دولة ثم مادة، و<b>اشترِ</b> ما ينقصك أو <b>بِع</b> ما يزيد عندك. الدول الصديقة تبيع بسعر أقل، واتفاقية التجارة تخصم '+nA('15%')+'.'}},
 missions:{t:function(){return nA(8)+'. تابع المهام'},txt:function(){return 'افتح <b>المهام</b> (زر القائمة أسفل اليسار). تعطيك الخطوة التالية ومكافأة في كل مرة.'}},
 end:{t:function(){return 'أنت جاهز'},txt:function(){return 'المكافأة: عملات وهيبة. أهدافك التالية: اكسب حليفًا، ونمِّ جيشك (القائمة، الاستراتيجية الكبرى، عقيدة الجيش)، وصِر قوة عظمى. قائمة المهام تتواصل. بالتوفيق يا '+S.name+'.'},btn:'إنهاء'}};
function sT(s){if(isAr()&&AR_STEPS[s.id])return AR_STEPS[s.id].t();return s.t()}
function sX(s){if(isAr()&&AR_STEPS[s.id])return AR_STEPS[s.id].txt();return s.txt()}
function sB(s,d){if(isAr()){const a=AR_STEPS[s.id];if(a&&a.btn)return a.btn;return {'Next':'التالي'}[d]||d}return s.btn||d}
function uA(en,ar){return isAr()?ar:en}
const STEPS=[
 {id:'hello',t:function(){return'Welcome, '+S.name+'. You are the '+role()+' of '+CD[MY].name},big:1,txt:function(){let p;try{p=profile(MY);const t=p.t;return p.text+' <b>Allies:</b> '+relNames(t.allies)+'. <b>Rivals:</b> '+relNames(t.rivals)+'. A short guided start takes about 5 minutes. Time is paused until you press Play.'}catch(e){return'A short guided start takes about 5 minutes. Time is paused until you press Play.'}},btn:'Start the guide'},
 {id:'top',t:function(){return'Your numbers'},txt:function(){return'The top bar shows <b>Prestige</b> (respect, earned by goals), <b>Iron</b>, <b>Wood</b>, <b>Population</b> and <b>Coins</b> (with the change per day). Hold your finger on any of them to see what moves it. Green means growing, red means falling.'},tgt:'#top',next:1},
 {id:'power',t:function(){return'1. Build power'},txt:function(){return'Machines and mines need power. Open <b>Construction</b> (crane button) and build 1 <b>Thermal Power Plant</b>.'},tgt:'.rb22[onclick*="openBuild"],.rb22[title="Construction"],.rb22[title="Build"]',done:function(){return cnt('thermal')>T().b0.thermal}},
 {id:'farm',t:function(){return'2. Build a farm'},txt:function(){return'People need food or they leave. In Construction, build 1 <b>Farm</b>.'},tgt:'.rb22[onclick*="openBuild"],.rb22[title="Construction"],.rb22[title="Build"]',done:function(){return cnt('farm')>T().b0.farm}},
 {id:'research',t:function(){return'3. Start research'},txt:function(){return'Open the <b>lab</b> (flask button, bottom left) and start any research. It runs in the background and makes your country stronger.'},tgt:'#bl [onclick="openResearch()"]',done:function(){return!!S.rcur||(S.rdone||0)>T().b0.rdone}},
 {id:'play',t:function(){return'4. Let time run'},txt:function(){return'Press <b>Play</b> (bottom right). Builds and research only move forward while time runs. You can pause at any time.'},tgt:'#br [onclick="setSpeed(1)"]',done:function(){return S.speed>0}},
 {id:'wait',t:function(){return'5. Watch it grow'},txt:function(){return'Your buildings finish in a few days. Watch the date and the top bar. The fast button speeds things up.'},tgt:'#br [onclick="setSpeed(5)"]',done:function(){return S.day>=T().d0+3},next:1},
 {id:'embassy',t:function(){return'6. Meet the world'},txt:function(){return'Open <b>Diplomacy</b> (globe button) or tap a neighbour on the map, and build an <b>embassy</b>. Treaties and trade need one.'},tgt:'.rb22[onclick*="openEmbassy"],.rb22[title="Diplomacy"]',done:hasEmbassy},
 {id:'trade',t:function(){return'7. Trade with the world'},txt:function(){return'Open <b>Trade</b> (ship button, or the arrows at the top). Pick a country, choose a material, then <b>buy</b> what you lack or <b>sell</b> what you have extra. Friendly countries sell cheaper, and a trade agreement takes 15% off.'},tgt:'.rb22[onclick*="openTrade"],.rb22[title="Trade"],#xchg',done:function(){return!!T().topen}},
 {id:'missions',t:function(){return'8. Follow the missions'},txt:function(){return'Open <b>Missions</b> (list button, bottom left). They give the next step and a reward each time.'},tgt:'#bl [onclick="openQuests()"]',done:function(){return!!T().qopen}},
 {id:'end',t:function(){return'You are ready'},big:1,txt:function(){return'Reward: coins and prestige. Next goals: make an ally, grow your army (Menu, Grand strategy, Army doctrine) and become a superpower. The Mission list keeps going. Good luck, '+S.name+'.'},btn:'Finish'}];
P3.TUT_STEPS=STEPS;
function active(){const t=S&&S.p3&&S.p3.tut;return!!(t&&!t.done&&!t.skipped)}
function start(replay){const t=P3.st().tut={i:0,d0:S.day,b0:{thermal:cnt('thermal'),farm:cnt('farm'),rdone:S.rdone||0},done:0,skipped:0,replay:!!replay};S.hoff=1;if(S.speed&&!replay){setSpeed(0)}render()}
function ensureUi(){const app=document.getElementById('app')||document.body;let c=document.getElementById('p3coach');if(!c){c=document.createElement('div');c.id='p3coach';c.style.cssText='position:fixed;left:50%;top:40px;transform:translateX(-50%);z-index:400;max-width:min(520px,calc(100% - 16px));min-width:260px;background:#fdf6e3;color:#3b2f1c;border:2px solid #b8912f;border-radius:10px;padding:6px 10px;font:13px/1.3 Georgia,serif;box-shadow:0 4px 14px rgba(0,0,0,.5);display:none';document.body.appendChild(c)}
 let r=document.getElementById('p3ring');if(!r){r=document.createElement('div');r.id='p3ring';r.style.cssText='position:fixed;z-index:390;pointer-events:none;border:3px solid #ffd24a;border-radius:12px;box-shadow:0 0 0 3px rgba(0,0,0,.35),0 0 14px 4px rgba(255,210,74,.85);display:none;animation:p3pulse 1s ease-in-out infinite';document.body.appendChild(r);const st=document.createElement('style');st.textContent='@keyframes p3pulse{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(1.08);opacity:.75}}';document.head.appendChild(st)}
 return{c:c,r:r}}
function screenOpen(){try{const d=document.querySelector('.dlg');if(d&&d.offsetWidth>0)return true;return (document.getElementById('f2')&&document.getElementById('f2').style.display==='block')||(document.getElementById('fl')&&document.getElementById('fl').style.display==='block')}catch(e){return false}}
function render(){
 const u=ensureUi();if(!active()){u.c.style.display='none';u.r.style.display='none';return}
 const t=T(),s=STEPS[t.i];if(!s){finish();return}
 if(s.big&&screenOpen()){u.c.style.display='none';u.c._h=null;u.r.style.display='none';return}
 const open=screenOpen()&&!s.big,done=s.done?s.done():false,can=s.next||done||s.big;
 let h='';
 if(open){const side=innerWidth>innerHeight*1.5,ex=!!t.exp;h='<div style="display:flex;gap:4px;align-items:center;flex-wrap:wrap"><b style="font-size:10px;color:#7a4a00;flex:1 1 100%">'+uA('Guide ','الدليل ')+nA(t.i+'/'+(STEPS.length-1))+'</b><span style="flex:1 1 100%;font-size:11px;line-height:1.25;cursor:pointer" onclick="P3TUT.exp()"><b>'+sT(s)+'</b>'+(ex||!side?': '+sX(s).replace(/<[^>]+>/g,''):' <u>'+uA('more','المزيد')+'</u>')+'</span>'+(can?P3.btn(uA('Next','التالي'),'P3TUT.next()','green'):'')+'<span style="font-size:10px;text-decoration:underline;cursor:pointer" onclick="P3TUT.skip()">'+uA('Skip','تخطَّ')+'</span></div>'}
 else{h='<div style="font-size:11px;color:#7a4a00;font-weight:700">'+(s.big?uA('WELCOME','البداية'):uA('GUIDE ','الدليل ')+nA(t.i+'/'+(STEPS.length-1)))+'</div><div style="font-size:'+(s.big?15:13)+'px;font-weight:700;margin:1px 0">'+sT(s)+'</div><div style="font-size:12px">'+sX(s)+'</div><div style="display:flex;gap:6px;justify-content:flex-end;align-items:center;margin-top:5px">'
  +(done?'<span style="color:#2a8a3a;font-weight:700;font-size:12px;margin-right:auto">&#10003; '+uA('Done','تم')+'</span>':'')+'<span style="font-size:11px;text-decoration:underline;cursor:pointer;margin-right:auto" onclick="P3TUT.skip()">'+uA('Skip guide','تخطَّ الدليل')+'</span>'+(s.big&&t.i===0?'<span style="font-size:11px;text-decoration:underline;cursor:pointer" onclick="P3TUT.never()">'+uA('Never show','لا تعرضه ثانية')+'</span>':'')+(!s.big&&!can?'<span style="font-size:11px;text-decoration:underline;cursor:pointer" onclick="P3TUT.next()">'+uA('Skip step','تخطَّ الخطوة')+'</span>':'')
  +(can?P3.btn(sB(s,'Next'),'P3TUT.next()','gold'):'')+'</div>'}
 {const side=open&&innerWidth>innerHeight*1.5;u.c.style.top=side?'44px':open?'2px':'40px';u.c.style.left=side?'8px':'50%';u.c.style.transform=side?'none':'translateX(-50%)';u.c.style.maxWidth=side?(t.exp?'236px':'104px'):'min(520px,calc(100% - 16px))';u.c.style.minWidth=side?'0':'260px';u.c.style.width=side?(t.exp?'236px':'104px'):'';}u.c.dir=isAr()?'rtl':'ltr';if(u.c._h!==h){u.c.innerHTML=h;u.c._h=h}u.c.style.display='block';
 /* ring on the target */
 let el=null;if(s.tgt&&!open){try{el=document.querySelector(s.tgt)}catch(e){}}
 if(el){const b=el.getBoundingClientRect();if(b.width>0){u.r.style.display='block';u.r.style.left=(b.left-4)+'px';u.r.style.top=(b.top-4)+'px';u.r.style.width=(b.width+2)+'px';u.r.style.height=(b.height+2)+'px'}else u.r.style.display='none'}else u.r.style.display='none'}
window._p3guard=0;document.addEventListener('click',function(e){if(Date.now()<window._p3guard&&!(e.target.closest&&e.target.closest('#p3coach'))){e.stopPropagation();e.preventDefault()}},true);
function advance(){window._p3guard=Date.now()+600;const t=T();t.i++;t.d0=Math.max(t.d0,S.day);if(t.i>=STEPS.length){finish();return}
 const s=STEPS[t.i];if(s.id==='wait'||s.id==='embassy')t.d0=S.day;render()}
function finish(){const t=T();if(t.done)return;t.done=1;S.hoff=1;const r=Math.round(P3.scale()*.5/1000)*1000+20000;if(!t.replay){S.coins+=r;S.gems=(S.gems||0)+5}
 P3.inbox('home',uA('Guide complete','اكتمل الدليل'),isAr()?('أنهيتَ البداية الموجَّهة'+(t.replay?'.':'. المكافأة: '+nA(fmt(r))+' عملة و'+nA(5)+' هيبة.')+' في القائمة، الاستراتيجية الكبرى، أهدافك التالية.'):('You finished the guided start'+(t.replay?'.':'. Reward: '+fmt(r)+' coins and 5 prestige.')+' Menu, Grand strategy has your next goals.'),null,uA('Advisor','المستشار'));try{toast(uA('Guide complete','اكتمل الدليل'))}catch(e){}
 render();try{updHUD()}catch(e){}}
function skip(){const t=T();if(!t||t.done)return;t.skipped=1;S.hoff=1;render()}
function never(){try{localStorage.setItem(KEYOFF,'1')}catch(e){}skip()}
window.P3TUT={exp:function(){const t=T();if(t){t.exp=!t.exp;render()}},next:function(){const t=T(),s=STEPS[t.i];if(!s)return;if(t.i===0){advance();return}advance()},skip:skip,never:never,start:start,render:render,active:active,tick:tick};
function tick(){try{if(!MY||!S||S.pick||!S.p3)return;if(active()){const t=T();if(t.i===0&&S.speed>0)setSpeed(0);const s=STEPS[t.i];if(s&&s.done&&s.done()&&!s.big){t.flash=(t.flash||0)+1;if(t.flash>=2){t.flash=0;advance();return}}else t.flash=0;render()}else render()}catch(e){}}
setInterval(tick,600);
const _l30=window.lang22;window.lang22=function(){const r=_l30&&_l30.apply(this,arguments);try{render()}catch(e){}return r};
const _ot=openTrade;openTrade=function(){const r=_ot.apply(this,arguments);try{if(S.p3&&S.p3.tut)S.p3.tut.topen=1}catch(e){}return r};
setInterval(function(){try{const TA={0:'الهيبة: الاحترام الذي تكسبه من الأهداف والانتصارات. اضغط مطولًا للمزيد.',1:'مخزون الحديد. اضغط مطولًا لترى ما ينتجه وما يستهلكه.',2:'مخزون الخشب. اضغط مطولًا لترى ما ينتجه وما يستهلكه.',3:'السكان. اضغط مطولًا لترى المواليد والوفيات.',4:'العملات. اضغط لترى من أين يأتي المال وإلى أين يذهب.'};const T={0:'Prestige: respect earned by goals and wins. Hold to see more.',1:'Iron in store. Hold to see what makes and uses it.',2:'Wood in store. Hold to see what makes and uses it.',3:'Population. Hold to see births and deaths.',4:'Coins. Tap to see where money comes from and goes.'};document.querySelectorAll('#topin .cnt').forEach(function(e,i){if(!e.title||e._p3t!==isAr()){e.title=(isAr()?TA:T)[i]||'';e._p3t=isAr()}})}catch(e){}},2000);
const _oq=openQuests;openQuests=function(){const r=_oq.apply(this,arguments);try{if(S.p3&&S.p3.tut)S.p3.tut.qopen=1}catch(e){}return r};
const _bg=beginGame;
beginGame=function(iso){const r=_bg.apply(this,arguments);try{const off=(function(){try{return localStorage.getItem(KEYOFF)==='1'}catch(e){return false}})();
  if(/^#p3t30/.test(location.hash)||!ISTEST){closeModal();S.hoff=1;try{hintTick()}catch(e){}if(off&&!/^#p3t30/.test(location.hash)){return r}start(false)}}catch(e){console.log('p3 tut',e)}return r};
P3.reg('tutorial','Guided start','Replay the first-5-minutes guide (no reward on replay).',function(){closeModal();start(true)},function(){const t=S.p3&&S.p3.tut;return t?(t.done?'Finished':t.skipped?'Skipped':'Step '+t.i+' of '+(STEPS.length-1)):''});
/* ---- test ---- */
if(/^#p3t30/.test(location.hash)){setTimeout(async function(){const out={err:[],steps:[]};window.addEventListener('error',function(e){out.err.push(String(e.message))});
 try{S.name='Ahmed';S.pick=false;beginGame('EGY');S.coins=5e8;
  if(!active())out.err.push('tutorial not active');out.paused=S.speed===0;if(S.speed!==0)out.err.push('not paused at start');
  let c=document.getElementById('p3coach');out.greet=c&&/Welcome, Ahmed/.test(c.textContent)&&/President|Prime|King|Leader|Emir|Chancellor|Supreme|General/i.test(c.textContent)?1:0;if(!c||!/Welcome, Ahmed/.test(c.textContent))out.err.push('no greeting by name');
  out.hint=document.getElementById('hint')&&document.getElementById('hint').classList.contains('on')?1:0;if(out.hint)out.err.push('old hint bar still on');
  const sh=location.hash.slice(6);if(sh==='s0'){P3.report('P3T30',out);return}
  const stepId=function(){return STEPS[T().i]&&STEPS[T().i].id};
  P3TUT.next();out.steps.push(stepId());P3TUT.next();out.steps.push(stepId());   /* hello -> top -> power */
  if(stepId()!=='power')out.err.push('expected power step, got '+stepId());
  /* ring points at the construction button */
  await new Promise(function(z){setTimeout(z,900)});render();const r=document.getElementById('p3ring');out.ring=r&&r.style.display==='block'?1:0;if(!out.ring)out.err.push('no ring on construction button');
  if(sh==='s2'){P3.report('P3T30',out);return}
  /* doing the real thing advances the guide */
  tick();if(stepId()!=='power')out.err.push('advanced without doing it');
  S.bcnt.thermal=(S.bcnt.thermal||0)+1;tick();tick();out.steps.push(stepId());if(stepId()!=='farm')out.err.push('power did not advance');
  S.bq.farm=(S.bq.farm||0)+1;tick();tick();out.steps.push(stepId());if(stepId()!=='research')out.err.push('farm did not advance');
  S.rcur={b:'eco',r:0,c:0,left:5,total:5};tick();tick();out.steps.push(stepId());if(stepId()!=='play')out.err.push('research did not advance');
  if(S.speed!==0)out.err.push('time ran before play');
  setSpeed(1);tick();tick();out.steps.push(stepId());if(stepId()!=='wait')out.err.push('play did not advance');
  setSpeed(0);for(let i=0;i<4;i++)tickDay();tick();tick();out.steps.push(stepId());if(stepId()!=='embassy')out.err.push('wait did not advance, at '+stepId()+' day '+S.day+' d0 '+T().d0);
  fl(Object.keys(CD).find(i=>i!==MY)).embassy=true;tick();tick();out.steps.push(stepId());if(stepId()!=='trade')out.err.push('embassy did not advance');
  openTrade();closeModal();tick();tick();out.steps.push(stepId());if(stepId()!=='missions')out.err.push('trade did not advance');
  openQuests();closeModal();tick();tick();out.steps.push(stepId());if(stepId()!=='end')out.err.push('missions did not advance');
  const c0=S.coins;P3TUT.next();out.done=T().done;if(!T().done)out.err.push('not finished');out.reward=Math.round(S.coins-c0)>0?1:0;if(!out.reward)out.err.push('no reward');
  if(document.getElementById('p3coach').style.display!=='none')out.err.push('coach still visible after finish');
  /* skip path */
  beginGame('EGY');P3TUT.skip();out.skipOk=!active()&&S.speed===0;if(!out.skipOk)out.err.push('skip released time');setSpeed(1);out.playOk=S.speed===1;if(!out.playOk)out.err.push('play did not start time');setSpeed(0);
  /* save and load keeps tutorial state */
  beginGame('EGY');P3TUT.next();P3TUT.next();const snap=JSON.stringify(S.p3);out.saveKeep=JSON.parse(snap).tut.i===2?1:0;
  openMenu();out.hubBtn=!!document.querySelector('.p3hub');closeModal();
  for(let i=0;i<20;i++)tickDay();if(!isFinite(S.coins))out.err.push('nan')
 }catch(e){out.err.push(String(e)+' '+(e.stack||'').slice(0,300))}
 P3.report('P3T30',out)},1500)}
})();
