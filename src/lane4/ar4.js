/* lane4/ar4.js: Arabic text for the long game texts (events: titles, texts, choices, results, adviser lines).
   Data: ar4_data.js (AR4.s = {english: arabic}). English stays the default; Arabic only when Settings language is Arabic.
   Text only: it swaps strings inside the event data and token names, no layout change. */
(function(){
'use strict';
var G=window;
function V(n){try{return (0,eval)(n)}catch(e){return undefined}}
function isAr(){return !!(G.PREF22&&G.PREF22.lang==='ar')}
var NM=null;
function names(){
 if(NM)return NM;NM={};
 try{var cd=V('CD'),dn=new Intl.DisplayNames(['ar'],{type:'region'});
  for(var i in cd){var a2=G.AR22&&G.AR22.I3&&G.AR22.I3[i];if(!a2)continue;try{var ar=dn.of(a2);if(ar&&ar!==a2)NM[cd[i].name.toLowerCase()]=ar}catch(e2){}}}catch(e){}
 return NM}
function nameAr(v){
 var s=String(v==null?'':v),l=s.toLowerCase();
 var d=G.AR22&&G.AR22.D;if(d){for(var k in d)if(k.toLowerCase()===l)return d[k]}
 return names()[l]||(G.AR4&&AR4.n&&AR4.n[l])||s}
function tr(s){return (G.AR4&&AR4.s&&AR4.s[s])||s}
function apply(){
 try{
  var EV=V('EVENTS');if(!EV)return;var ar=isAr();
  EV.forEach(function(e){
   if(!e._en){e._en={title:e.title,text:e.text,opts:(e.opts||[]).map(function(o){return{t:o.t,log:o.log}}),adv:Object.assign({},e.adv||{})}}
   var o0=e._en;
   e.title=ar?tr(o0.title):o0.title;e.text=ar?tr(o0.text):o0.text;
   (e.opts||[]).forEach(function(o,i){var q=o0.opts[i];if(!q)return;o.t=ar?tr(q.t):q.t;if(q.log!==undefined)o.log=ar?tr(q.log):q.log});
   if(e.adv)for(var k in o0.adv)e.adv[k]=ar?tr(o0.adv[k]):o0.adv[k];
  });
 }catch(e){try{console.log('ar4',e)}catch(_){}}}
/* token names (country, resource) inside Arabic text */
var t0=G.tok10;
if(typeof t0==='function')G.tok10=function(t,tk){
 if(!isAr())return t0.apply(this,arguments);
 return String(t||'').replace(/\{(\w+)\}/g,function(m,k){return nameAr(t0('{'+k+'}',tk))})};
var l0=G.lang22;
G.lang22=function(){var r=l0&&l0.apply(this,arguments);apply();return r};

/* ---- UI text layer: adviser labels, effect chips, world-news lines (text nodes only) ---- */
var LRM='\u200E';
var ROLE={'Treasurer':'أمين الخزانة','General':'الجنرال','Foreign adviser':'مستشار الخارجية','Spymaster':'رئيس المخابرات','Voice of the people':'صوت الشعب'};
var MIN={Health:'الصحة',Education:'التعليم',Economy:'الاقتصاد',Defense:'الدفاع',Foreign:'الخارجية',Security:'الأمن'};
var EXTRA={'rare earths':'المعادن النادرة','neighbours':'الجيران','No direct effect':'لا تأثير مباشر','Opens the trade screen':'يفتح شاشة التجارة'};
function nm(x){var l=String(x).toLowerCase();return EXTRA[l]||(G.AR4&&AR4.s&&AR4.s[x])||nameAr(x)}
function sg(x){return '\u2066'+x.replace('-','\u2212')+'\u2069'}
var RULES=[
 [/^"(.+)"$/,function(m){var q=tu(m[1]);return q?'«'+q+'»':null}],
 [/^\s*· (.+)$/,function(m){var q=tu(m[1]);return q?'· '+q:null}],
 [/^(President|Prime Minister|Chancellor|Premier|Sovereign) (.+)$/,function(m){var q=tu(m[1]);return q?q+' '+m[2]:null}],
 [/^Welcome, (.+)$/,function(m){return 'أهلاً، '+m[1]}],
 [/^\(([^()]+)\)\. (.+)$/,function(m){var a=tu(m[1]),b=tu(m[2]);return a&&b?'('+a+'). '+b:null}],
 [/^Population ([\d.,kKMB]+), (a large army for its size|a small army|a modest army)(?:, resources: (.+))?\. Little industry to start\. Build power, lumber and factories first\.$/,function(m){var A={'a large army for its size':'جيش كبير بالنسبة لحجمها','a small army':'جيش صغير','a modest army':'جيش متواضع'}[m[2]];var rs=m[3]?'، الموارد: '+m[3].split(', ').map(nm).join('، '):'';return 'السكان \u2066'+m[1]+'\u2069، '+A+rs+'. صناعة قليلة في البداية. ابنِ الكهرباء والأخشاب والمصانع أولاً.'}],
 [/^(.+)$/,function(m){var cs=[],r=cre();if(!r)return null;var k=m[1].replace(r,function(x){cs.push(x);return '{c}'});if(!/^\{c\}(?:, \{c\})*\.?$/.test(k))return null;return cs.map(nm).join('، ')+(k.slice(-1)==='.'?'.':'')}],
 [/^First 30 days (\d)\/5: (.+)$/,function(m){var q=tu(m[2]);return q?'أول 30 يوماً '+m[1]+'/5: '+q:null}],
 [/^Decision waiting: (.+)$/,function(m){var q=tu(m[1]);return q?'قرار ينتظر: '+q:null}],
 [/^Unlocks per level: (.+)$/,function(m){var q=tu(m[1]);return q?'يفتح لكل مستوى: '+q:null}],
 [/^(\d+)d$/,function(m){return m[1]+'ي'}],[/^(\d+) ?wk$/,function(m){return m[1]+'أس'}],[/^(\d+) ?mo$/,function(m){return m[1]+'شه'}],[/^([\d.]+)y$/,function(m){return m[1]+'س'}],
 [/^(.+) \u00b7 (\d\d-\d\d-\d{4})$/,function(m){var a=G.AR4&&AR4.s&&AR4.s[m[1]];return a?a+' \u00b7 \u2066'+m[2]+'\u2069':null}],
 [/^(\d\d-\d\d-\d{4})$/,function(m){return '\u2066'+m[1]+'\u2069'}],
 [/^Army marching on (.+): arrives in (\d+) days$/,function(m){return 'الجيش يزحف نحو '+nm(m[1])+': يصل خلال '+m[2]+' يوم'}],
 [/^First research: (.+)$/,function(m){return 'ابحث أولاً في: '+nl(m[1])}],
 [/^Researched (.+)$/,function(m){return 'تم البحث في '+nm(m[1])}],
 [/^Quest started: (.+)$/,function(m){return 'بدأت المهمة: '+nm(m[1])}],
 [/^Mission complete: (.+)\. Claim your reward\.$/,function(m){return 'اكتملت المهمة: '+nm(m[1])+'. استلم مكافأتك.'}],
 [/^Mission complete: (.+)\. Open Missions to claim\.$/,function(m){return 'اكتملت المهمة: '+nm(m[1])+'. افتح المهام للاستلام.'}],
 [/^Reach (.+) first\.$/,function(m){return 'بلغ '+nm(m[1])+' أولاً.'}],
 [/^No war with (.+)$/,function(m){return 'لا حرب مع '+nm(m[1])}],
 [/^Troops now gather in (.+)$/,function(m){return 'القوات تتجمع الآن في '+nm(m[1])}],
 [/^Your country is now called (.+)$/,function(m){return 'اسم بلدك الآن '+m[1]}],
 [/^Your country: (.+), (.+)$/,function(m){return 'بلدك: '+nm(m[1])+'، '+nm(m[2])}],
 [/^No (.*) deposit in your country\. Buy it from others\.$/,function(m){return 'لا يوجد مخزون '+nm(m[1])+' في بلدك. اشتره من الآخرين.'}],
 [/^(\d+) days?$/,function(m){return m[1]+' يوم'}],
 [/^Cost:$/,function(){return 'التكلفة:'}],[/^Speed:$/,function(){return 'السرعة:'}],
 [/^(.+?) \((\d+) days\) at your current speed\.$/,function(m){return dur(m[1])+' ('+m[2]+' يوم) بسرعتك الحالية.'}],
 [/^needs a Research Lab\.$/,function(){return 'يحتاج مختبر أبحاث.'}],
 [/^([\d.,kKM]+) coins\.$/,function(m){return m[1]+' عملة.'}],
 [/^x([\d.]+) \(labs x([\d.]+), scientists x([\d.]+), power x([\d.]+), funding x([\d.]+)\)\.$/,function(m){return '\u2066x'+m[1]+'\u2069 (المختبرات x'+m[2]+'، العلماء x'+m[3]+'، الكهرباء x'+m[4]+'، التمويل x'+m[5]+').'}],
 [/^0, build a lab\.$/,function(){return '0، ابنِ مختبراً.'}],
 [/^(.+)\.$/,function(m){var a=G.AR4&&AR4.s&&AR4.s[m[1]];return a?a+'.':null}],
 [/^Tier (\w+)\. Level (\d)\/5\.$/,function(m){return 'الفئة '+m[1]+'. المستوى '+m[2]+'/5.'}],
 [/^Effect:$/,function(){return 'الأثر:'}],[/^Opens:$/,function(){return 'يفتح:'}],[/^Needs:$/,function(){return 'يتطلب:'}],[/^Time:$/,function(){return 'الوقت:'}],
 [/^(.+)\. Now: \+(\d+)%\.$/,function(m){var e=effT(m[1].replace(/^\+/,'+'));return e?e+'. الآن: +'+m[2]+'%.':null}],
 [/^nothing, a starting card\.$/,function(){return 'لا شيء، بطاقة بداية.'}],
 [/^nothing, last tier\.$/,function(){return 'لا شيء، آخر فئة.'}],
 [/^(.+ \(\d\/5\))\.$/,function(m){return nl(m[1])+'.'}],
 [/^(\d+) days\. Research contracts with other countries make it shorter\.$/,function(m){return m[1]+' يوم. عقود البحث مع الدول الأخرى تجعله أقصر.'}],
 [/^(\d+) days \((\d+)% shorter from (\d+) research contracts\)\.$/,function(m){return m[1]+' يوم ('+m[2]+'% أقصر بفضل '+m[3]+' عقود بحث).'}],
 [/^Labs are busy\.$/,function(){return 'المختبرات مشغولة.'}],
 [/^(\d+) d\.$/,function(m){return m[1]+' يوم'}],
 [/^(\d+)\/(\d+) cards$/,function(m){return m[1]+'/'+m[2]+' بطاقة'}],
 [/^Cost (.+)$/,function(m){return 'التكلفة '+LRM+m[1]}],
 [/^Prestige \+(\d+)$/,function(m){return 'المكانة '+LRM+'+'+m[1]}],
 [/^Mood ((?:\+|-)?\d+)$/,function(m){return 'المزاج '+sg(m[1])}],
 [/^Army ((?:\+|-)?[\d.]+)%$/,function(m){return 'الجيش '+sg(m[1])+'%'}],
 [/^Tax rate ((?:\+|-)\d+)$/,function(m){return 'معدل الضريبة '+sg(m[1])}],
 [/^Relations with (.+) ((?:\+|-)\d+)$/,function(m){return 'العلاقات مع '+nm(m[1])+' '+sg(m[2])}],
 [/^(Health|Education|Economy|Defense|Foreign|Security) ministry ((?:\+|-)\d+)$/,function(m){return 'وزارة '+MIN[m[1]]+' '+sg(m[2])}],
 [/^(.+) stock ((?:\+|-)\d+)%$/,function(m){return 'مخزون '+nm(m[1])+' '+sg(m[2])+'%'}],
 [/^Day (\d+): (.+) agreed to sell (.+) to (.+)\. Reason: (.+) lacks it\.$/,function(m){return 'يوم '+m[1]+': '+nm(m[2])+' وافقت على بيع '+nm(m[3])+' إلى '+nm(m[4])+'. السبب: '+nm(m[5])+' تفتقر إليه.'}],
 [/^(.+) agreed to sell (.+) to (.+)\. Reason: (.+) lacks it\.$/,function(m){return nm(m[1])+' وافقت على بيع '+nm(m[2])+' إلى '+nm(m[3])+'. السبب: '+nm(m[4])+' تفتقر إليه.'}],
 [/^Boycott against (.+) by (.+)\. Reason: too many wars\.$/,function(m){return 'مقاطعة ضد '+nm(m[1])+' من '+m[2].split(', ').map(nm).join('، ')+'. السبب: حروب كثيرة.'}]
];

var SEG=[
 [/^Lab (\d) idle$/,function(m){return 'المختبر '+m[1]+' متاح'}],
 [/^Lab (\d): (.+)$/,function(m){return 'المختبر '+m[1]+': '+m[2]}],
 [/^Lab 2 opens at (\d+) researches \((\d+)\/(\d+)\)$/,function(m){return 'المختبر 2 يفتح بعد '+m[1]+' أبحاث ('+m[2]+'/'+m[3]+')'}],
 [/^Contracts: (\d+) \(-(\d+)% time\)$/,function(m){return 'العقود: '+m[1]+' (\u2212'+m[2]+'% من الوقت)'}]
];
function tseg(t){if(t.indexOf(' | ')<0||!/^Lab \d/.test(t))return null;var ch=0;
 var out=t.split(' | ').map(function(p){for(var i=0;i<SEG.length;i++){var m=SEG[i][0].exec(p);if(m){ch=1;return SEG[i][1](m)}}return p});return ch?out.join(' | '):null}

function nl(x){return x.split(', ').map(function(y){var m=/^(.+?)( \((\d+)\/5\))?$/.exec(y),n=m[1],a=(G.AR4&&AR4.s&&AR4.s[n])||nm(n);return a+(m[3]!==undefined?' ('+m[3]+'/5)':'')}).join('، ')}
function effT(e){var m;
 if((m=/^\+(\d+)% (.+) output per level$/.exec(e)))return '+'+m[1]+'% إنتاج '+nm(m[2])+' لكل مستوى';
 if((m=/^\+(\d+)% tax income per level$/.exec(e)))return '+'+m[1]+'% دخل الضرائب لكل مستوى';
 if((m=/^\+(\d+)% production on all buildings per level$/.exec(e)))return '+'+m[1]+'% إنتاج كل المباني لكل مستوى';
 if((m=/^\+(\d+)% power for (.+) per level$/.exec(e)))return '+'+m[1]+'% قوة '+nm(m[2])+' لكل مستوى';
 if((m=/^\+(\d+)% attack power per level$/.exec(e)))return '+'+m[1]+'% قوة الهجوم لكل مستوى';
 if((m=/^\+(\d+)% relation gains per level$/.exec(e)))return '+'+m[1]+'% مكاسب العلاقات لكل مستوى';
 if((m=/^Moves your space program forward \((\d+) step per level\)$/.exec(e)))return 'يدفع برنامج الفضاء خطوة إلى الأمام ('+m[1]+' لكل مستوى)';
 return null}

function dur(x){var m=/^([\d.]+) (day|days|week|weeks|month|months|year|years)$/.exec(x);if(!m)return x;var u={day:'يوم',days:'يوم',week:'أسبوع',weeks:'أسبوع',month:'شهر',months:'شهر',year:'سنة',years:'سنة'}[m[2]];return m[1]+' '+u}
var NUM=/[+-]?\d+(?:,\d{3})*(?:\.\d+)?[kKMB]?/g;
var CRE=null;
function cre(){if(CRE!==null)return CRE;try{var cd=V('CD'),a=[];for(var i in cd){var n=cd[i].name;if(n&&n.length>3)a.push(n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'))}a.sort(function(x,y){return y.length-x.length});CRE=new RegExp('\\b('+a.join('|')+')\\b','g')}catch(e){CRE=false}return CRE}
function ttpl(t){var cs=[],k=t,r=cre();
 if(r)k=k.replace(r,function(m){cs.push(m);return '{c}'});
 var nums=k.match(NUM)||[];k=k.replace(NUM,'{n}');
 if(!cs.length&&!nums.length)return null;
 var a=G.AR4&&AR4.s&&AR4.s[k];if(!a)return null;var i=0,j=0;
 return a.replace(/\{([nc])\}/g,function(m,x){if(x==='c'){var v=cs[j++];return v===undefined?'':nm(v)}var v2=nums[i++];return v2===undefined?'':'\u2066'+v2.replace('-','\u2212')+'\u2069'})}

function thead(t){if(!/^Bonus /.test(t)||t.indexOf(' \u00b7 ')<0)return null;
 return t.split(' \u00b7 ').map(function(p){var m;
  if((m=/^Bonus \+(\d+)%$/.exec(p)))return 'المكافأة +'+m[1]+'%';
  if((m=/^Labs (\d)\/(\d)( \(2nd lab after 8 researches\))?$/.exec(p)))return 'المختبرات '+m[1]+'/'+m[2]+(m[3]?' (المختبر الثاني بعد 8 أبحاث)':'');
  if((m=/^Contracts (\d+) \(-(\d+)% time\)$/.exec(p)))return 'العقود '+m[1]+' (\u2212'+m[2]+'% من الوقت)';
  return p}).join(' \u00b7 ')}
function tu(s){var t=s.trim();if(!t)return null;
 if(t.charAt(0)==='\u2022'){var q=tu(t.slice(1).trim());return q?s.replace(t,'\u2022 '+q.trim()):null}var r=ROLE[t]||EXTRA[t]||(G.AR4&&AR4.s&&AR4.s[t])||tseg(t)||thead(t)||ttpl(t);
 if(!r)for(var i=0;i<RULES.length;i++){var m=RULES[i][0].exec(t);if(m){var q=RULES[i][1](m);if(q){r=q;break}}}
 return r?s.replace(t,r):null}
var uo=new WeakMap(),uobs=null;
function uwalk(n){var w=document.createTreeWalker(n,NodeFilter.SHOW_TEXT),x,L=[];while((x=w.nextNode()))L.push(x);
 L.forEach(function(x){if(uo.has(x))return;var p=x.parentNode;if(!p||/SCRIPT|STYLE/.test(p.nodeName))return;var r=tu(x.nodeValue);if(r){uo.set(x,x.nodeValue);x.nodeValue=r}})}
function ustart(){
 if(uobs){uobs.disconnect();uobs=null}
 if(isAr()){uwalk(document.body);
  uobs=new MutationObserver(function(ms){ms.forEach(function(m){m.addedNodes.forEach(function(n){
   if(n.nodeType===3){var r=tu(n.nodeValue);if(r&&!uo.has(n)){uo.set(n,n.nodeValue);n.nodeValue=r}}else if(n.nodeType===1)uwalk(n)})})});
  uobs.observe(document.body,{childList:true,subtree:true})}
 else{var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),x;while((x=w.nextNode()))if(uo.has(x)){x.nodeValue=uo.get(x);uo.delete(x)}}}
var l1=G.lang22;
G.lang22=function(){try{ustart()}catch(e){}return l1&&l1.apply(this,arguments)};
G.AR4tu=tu;
G.AR4apply=apply;
if(isAr())setTimeout(apply,0);
G.AR4cov=function(){var EV=V('EVENTS')||[],n=0,m=0;EV.forEach(function(e){var o0=e._en||{title:e.title,text:e.text,opts:e.opts,adv:e.adv||{}};var L=[o0.title,o0.text];(o0.opts||[]).forEach(function(o){L.push(o.t);if(o.log)L.push(o.log)});Object.keys(o0.adv||{}).forEach(function(k){L.push(o0.adv[k])});L.forEach(function(s){n++;if(!(G.AR4&&AR4.s&&AR4.s[s]))m++})});return{total:n,missing:m}};
})();
