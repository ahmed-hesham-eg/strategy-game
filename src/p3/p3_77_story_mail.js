/* p3_77_story_mail.js (lane 5): the chapter mail follows the language. The mail is stamped with both
   language versions of its cause when it is filed (so a decided chapter keeps the numbers it had), and
   its title, sender and body are rebuilt from the chapter id each time the inbox opens or the language flips. */
(function(){
const ST=window.P3S;if(!ST)return;
const ar=function(){return !!(window.PREF22&&PREF22.lang==='ar')};
function withLang(l,fn){const o=PREF22.lang;PREF22.lang=l;try{return fn()}finally{PREF22.lang=o}}
ST.mailStamp=function(b,tk){const m=(S.inbox10||[])[0];if(!m||m.story!==b.id)return;
 const cx=ST.cx();m.sc={en:withLang('en',function(){return ST.cause(b,cx)}),ar:withLang('ar',function(){return ST.cause(b,cx)})};
 m.stk=Object.assign({},tk);m.sen=m.title;m.sfrom=m.from;m.sbody=m.body};
ST.mailSync=function(){(S.inbox10||[]).forEach(function(m){if(!m.story||!m.sc)return;
 const b=ST.byId(m.story);if(!b)return;const A=ar();
 const ev=(function(){try{return EVENTS.find(function(e){return e.id===b.id})}catch(e){return null}})();
 const tk=Object.assign({},m.stk||{});
 try{ST.res(b,tk)}catch(e){}
 m.title=A?((ST.arTitle&&ST.arTitle(b,tk))||tok10((ev&&ev.title)||b.title,tk)):tok10((ev&&ev.title)||b.title,tk);
 m.from=A?(ST.AR&&ST.AR.alt[m.sfrom])||m.sfrom:m.sfrom;
 const lap=b.lapse||14;
 m.body='<p class="pt" style="font-size:12px">'+(A?'لماذا الآن: ':'Why now: ')+(A?m.sc.ar:m.sc.en)+'</p><p class="pt" style="font-size:12px;opacity:.85">'+(A?'القرار مفتوح '+ST.NAr(lap)+' يومًا. عدم الرد هو أيضًا رد.':'The decision is open for '+lap+' days. No answer is also an answer.')+'</p>'+(S.scene9&&S.scene9.id===b.id?'<div class="btn gold" style="margin-top:6px" onclick="openScene9()">'+(A?'افتح الحلقة':'Open the chapter')+'</div>':'')})};
/* is the inbox on screen? the list buttons, or the Inbox title in either language */
ST.mailShown=function(){const ds=document.querySelectorAll('.dlg');const d=ds[ds.length-1];if(!d)return false;
 if(d.querySelector('[onclick*="mailPick11"],[onclick*="mailOpen10"]'))return true;
 const bn=d.querySelector('.bn');return !!bn&&/^\s*(Inbox|صندوق الوارد|الوارد)\s*$/.test(bn.textContent||'')};
const _om=openMail;
ST.mailOn=false;
openMail=function(){ST.mailOn=true;try{ST.mailSync()}catch(e){console.log('mailSync',e)}return _om.apply(this,arguments)};
const _cm=closeModal;closeModal=function(){ST.mailOn=false;return _cm.apply(this,arguments)};
const _l=window.lang22;
window.lang22=function(){const r=_l&&_l.apply(this,arguments);try{ST.mailSync();if(ST.mailShown()&&typeof S.msel11==='number'){openMail(S.msel11)}}catch(e){console.log('lang mail',e)}return r};
})();
