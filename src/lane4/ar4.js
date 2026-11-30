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
function nm(x){var l=String(x).toLowerCase();return EXTRA[l]||nameAr(x)}
function sg(x){return '\u2066'+x.replace('-','\u2212')+'\u2069'}
var RULES=[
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
var NUM=/[+-]?\d[\d,]*(?:\.\d+)?[kKMB]?/g;
function ttpl(t){var nums=t.match(NUM);if(!nums)return null;var k=t.replace(NUM,'{n}');var a=G.AR4&&AR4.s&&AR4.s[k];if(!a)return null;var i=0;
 return a.replace(/\{n\}/g,function(){var v=nums[i++];return v===undefined?'':'\u2066'+v.replace('-','\u2212')+'\u2069'})}
function tu(s){var t=s.trim();if(!t)return null;
 if(t.charAt(0)==='\u2022'){var q=tu(t.slice(1).trim());return q?s.replace(t,'\u2022 '+q.trim()):null}var r=ROLE[t]||EXTRA[t]||(G.AR4&&AR4.s&&AR4.s[t])||tseg(t)||ttpl(t);
 if(!r)for(var i=0;i<RULES.length;i++){var m=RULES[i][0].exec(t);if(m){r=RULES[i][1](m);break}}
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
