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
  for(var i in cd){var a2=G.AR22&&G.AR22.I3&&G.AR22.I3[i];if(!a2)continue;var ar=dn.of(a2);if(ar&&ar!==a2)NM[cd[i].name.toLowerCase()]=ar}}catch(e){}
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
G.AR4apply=apply;
if(isAr())setTimeout(apply,0);
G.AR4cov=function(){var EV=V('EVENTS')||[],n=0,m=0;EV.forEach(function(e){var o0=e._en||{title:e.title,text:e.text,opts:e.opts,adv:e.adv||{}};var L=[o0.title,o0.text];(o0.opts||[]).forEach(function(o){L.push(o.t);if(o.log)L.push(o.log)});Object.keys(o0.adv||{}).forEach(function(k){L.push(o0.adv[k])});L.forEach(function(s){n++;if(!(G.AR4&&AR4.s&&AR4.s[s]))m++})});return{total:n,missing:m}};
})();
