/* p3_76_story_ui.js (lane 5): Arabic layer and fixed layout for the story campaign.
   Arabic strings are authored in p3_73/p3_74 (ST.AR). arInstall() puts them into the game's own Arabic tables
   (AR4.s for event text, AR4.n for token values), so the existing language switch swaps the whole campaign. */
(function(){
const P3=window.P3,ST=window.P3S;if(!P3||!ST)return;
const isAr=function(){try{return PREF22&&PREF22.lang==='ar'}catch(e){return false}};
ST.isAr=isAr;
ST.t=function(en,ar){return isAr()&&ar?ar:en};
ST.AR=ST.AR||{beats:{},vars:{},alt:{},acts:{},ui:{}};
ST.tr=function(s){try{return isAr()&&AR4.s[s]||s}catch(e){return s}};
ST.arInstall=function(){try{
 if(!window.AR4)return;AR4.s=AR4.s||{};AR4.n=AR4.n||{};
 const A=ST.AR;
 ST.beats.forEach(function(b){const a=A.beats[b.id];if(!a)return;
  if(a.ti)AR4.s[b.title]=a.ti;if(a.tx)AR4.s[b.text]=a.tx;
  if(a.adv&&b.adv)for(const k in a.adv)if(b.adv[k])AR4.s[b.adv[k]]=a.adv[k];
  (a.o||[]).forEach(function(x,i){const o=b.opts[i];if(!o)return;if(x[0])AR4.s[o.t]=x[0];if(x[1]&&o.log)AR4.s[o.log]=x[1]});
  if(a.c)b.causeAr=a.c});
 for(const k in A.alt)AR4.s[k]=A.alt[k];
 for(const k in A.vars)AR4.n[k.toLowerCase()]=A.vars[k];
 AR4.n['supplies']=AR4.n['supplies']||'المؤن';AR4.n['goods']=AR4.n['goods']||'البضائع';
 ST.acts.forEach(function(a){if(A.acts[a.n])a.ar=A.acts[a.n]});
 if(isAr()&&window.AR4apply)AR4apply()}catch(e){console.log('story ar install',e)}};
/* resolved chapter strings: the Arabic text with its tokens filled in for this firing, and the same
   English/Arabic pair registered in AR4.s so every surface that renders the title (inbox row, card,
   mail, ticker, banner) swaps language with the rest of the game */
function arPut(en,ar){try{if(!en||!ar||en===ar)return;window.AR4.s[en]=ar}catch(e){}}
ST.res=function(b,tk){try{
 const A=ST.AR&&ST.AR.beats&&ST.AR.beats[b.id];if(!A)return null;const k=tk||{};
 const tE=function(x){try{return tok10(x,k)}catch(e){return x}};
 const o={title:A.ti?tE(A.ti):'',text:A.tx?tE(A.tx):'',opts:[],adv:{}};
 (A.o||[]).forEach(function(x){o.opts.push(x?[x[0]?tE(x[0]):'',x[1]?tE(x[1]):'']:null)});
 if(A.adv)for(const q in A.adv)o.adv[q]=tE(A.adv[q]);
 arPut(tE(b.title),o.title);arPut(tE(b.text),o.text);
 (b.opts||[]).forEach(function(op,i){const x=(A.o||[])[i];if(!x)return;if(x[0])arPut(tE(op.t),tE(x[0]));if(x[1]&&op.log)arPut(tE(op.log),tE(x[1]))});
 if(A.adv&&b.adv)for(const q in A.adv)if(b.adv[q])arPut(tE(b.adv[q]),o.adv[q]);
 return o}catch(e){return null}};
ST.arTitle=function(b,tk){const r=ST.res(b,tk);return (r&&r.title)||''};
ST.arText=function(b,tk){const r=ST.res(b,tk);return (r&&r.text)||''};
ST.cause=function(b,cx){let c='';try{c=(isAr()&&b.causeAr)?b.causeAr(cx):(b.cause?b.cause(cx):'')}catch(e){}return c};
ST.actT=function(a,k){return isAr()&&a.ar&&a.ar[k]?a.ar[k]:a[k]};
const U=function(en){return ST.AR.ui[en]&&isAr()?ST.AR.ui[en]:en};
ST.U=U;
const num=function(n){return '\u2066'+n+'\u2069'};
const numL=function(n){return '<span dir="ltr" style="unicode-bidi:isolate">'+n+'</span>'};

/* the tokens the story builds (cause) follow the language */
const _tk=ST.tk;
ST.tk=function(b,cx){const t=_tk.apply(this,arguments);try{t.cause=ST.cause(b,cx||ST.cx())}catch(e){}return t};

/* chips for the story's own effect keys */
const _pv=pv10;
const MINAR={hea:'الصحة',edu:'التعليم',eco:'الاقتصاد',def:'الدفاع',for:'الخارجية',sec:'الأمن'};
function pvAr(o,tk){const P=[],G='#17701f',R0='#a81818',A='#7a4e00';
 const g=function(t,c){P.push('<span style="color:'+c+';display:inline-block;unicode-bidi:isolate">'+t+'</span>')};
 const sg=function(v){return numL((v>0?'+':'\u2212')+Math.abs(v))};const f=o.fx||{};
 if(o.cost&&o.cost.coins)g('التكلفة '+numL(fmt(amt10(o.cost.coins))),R0);
 if(f.coins)g(numL((f.coins>0?'+':'\u2212')+fmt(amt10(f.coins))),f.coins>0?G:R0);
 if(f.prestige)g('الهيبة '+sg(f.prestige),G);
 if(f.appr)g('الرضا '+sg(f.appr),f.appr>0?G:R0);
 if(f.army)g('الجيش '+numL((f.army>0?'+':'\u2212')+Math.abs(Math.round(f.army*1000)/10)+'%'),f.army>0?G:R0);
 if(f.taxr)g('الضريبة '+sg(f.taxr),A);
 if(f.rel)for(const k in f.rel){const v=f.rel[k];if(!v)continue;const nm=k==='region'?'الجيران':ST.cnAr(tk[k]);g('العلاقات مع '+nm+' '+sg(v),v>0?G:R0)}
 if(f.min)for(const k in f.min)g('وزارة '+(MINAR[k]||k)+' '+sg(f.min[k]),G);
 if(f.res)for(const k in f.res)g('مخزون '+ST.RAr(RESN9[k]||k)+' '+numL((f.res[k]>0?'+':'\u2212')+Math.abs(Math.round(f.res[k]*100))+'%'),f.res[k]>0?G:R0);
 if(f.loy)g('ولاء الجيش '+sg(f.loy),f.loy>0?G:R0);
 if(f.exh)g('إنهاك الحرب '+sg(f.exh),f.exh>0?R0:G);
 if(f.opp)g('المعارضة '+sg(f.opp)+' نقطة',f.opp>0?R0:G);
 if(f.pop)g('السكان '+numL((f.pop>0?'+':'\u2212')+Math.abs(Math.round(f.pop*100))+'%'),f.pop>0?G:R0);
 if(o.go)g('يفتح شاشة التجارة',A);
 return P.join(' &middot; ')||'<span style="opacity:.7">لا تأثير مباشر</span>'}
pv10=function(o,tk){if(isAr()){try{return pvAr(o||{},tk||{})}catch(e){}}let s=_pv.apply(this,arguments);if(!isAr()){
  try{const f=(o&&o.fx)||{};const e=[];const sp=function(t,ok){return '<span style="color:'+(ok?'#17701f':'#a81818')+';display:inline-block;unicode-bidi:isolate">'+t+'</span>'};const sg=function(v){return (v>0?'+':'\u2212')+Math.abs(v)};
   if(f.loy)e.push(sp('Army loyalty '+sg(f.loy),f.loy>0));
   if(f.exh)e.push(sp('War exhaustion '+sg(f.exh),f.exh<0));
   if(f.opp)e.push(sp('Opposition '+sg(f.opp)+' points',f.opp<0));
   if(f.pop)e.push(sp('Population '+sg(Math.round(f.pop*100))+'%',f.pop>0));
   if(e.length){const keep=s.replace(/ &middot; (Army loyalty|War exhaustion|Opposition|Population)[^&]*/g,'').replace(/^(Army loyalty|War exhaustion|Opposition|Population)[^&]*$/,'');
    s=(keep&&!/No direct effect/.test(keep)?keep+' &middot; ':'')+e.join(' &middot; ')}
  }catch(err){}
  return s}
 try{const f=(o&&o.fx)||{};const e=[];const sg=function(v){return numL((v>0?'+':'\u2212')+Math.abs(v))};
  if(f.loy)e.push('ولاء الجيش '+sg(f.loy));
  if(f.exh)e.push('إنهاك الحرب '+sg(f.exh));
  if(f.opp)e.push('المعارضة '+sg(f.opp)+' نقطة');
  if(f.pop)e.push('السكان '+sg(Math.round(f.pop*100))+'%');
  if(e.length){const keep=s.replace(/ &middot; (Army loyalty|War exhaustion|Opposition|Population)[^&]*/g,'').replace(/^(Army loyalty|War exhaustion|Opposition|Population)[^&]*$/,'');
   s=(keep&&!/لا تأثير مباشر|No direct effect/.test(keep)?keep+' &middot; ':'')+e.join(' &middot; ')}
 }catch(err){}return s};

/* ---------- chapter card (options come from the registered event, so optsFor and Arabic both apply) ---------- */
const ROLEN={fin:['Treasurer','أمين الخزانة'],war:['General','الجنرال'],for:['Foreign adviser','مستشار الخارجية'],spy:['Spymaster','رئيس المخابرات'],ppl:['Voice of the people','صوت الشعب']};
ST.cardOn=false;
ST.card=function(){const it=S.scene9;const b=it&&ST.byId(it.id);if(!b)return false;
 const q=ST.q();const a=ST.actOf(q.act);const tk=it.tk||{};const c=ST.cx();
 let ev=null;try{ev=EVENTS.find(function(e){return e.id===b.id})}catch(e){}
 const t=function(x){return tok10(x||'',tk)};
 const idx=a?a.chapters.indexOf(b.id)+1:0,n=a?a.chapters.length:0;
 const title=t((ev&&ev.title)||b.title),text=t((ev&&ev.text)||b.text);
 let h='<div class="bn"><span style="display:flex;align-items:center;gap:6px;min-width:0"><span style="font-size:11px;opacity:.85;flex:none">'+U('Act')+' '+(a?ST.actW(a):'')+' &middot; '+num(idx+'/'+n)+'</span><b style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+title+'</b></span></div>';
 h+='<div style="padding:6px 10px;overflow:auto;max-height:calc(100% - 118px);font-size:12px">';
 h+='<div style="padding:4px 7px;background:rgba(255,244,214,.9);border-'+(isAr()?'right':'left')+':3px solid #b8912f;border-radius:4px;font-size:11px;line-height:1.3"><b>'+U('Why now:')+'</b> '+ST.cause(b,c)+'</div>';
 h+='<p class="pt" style="font-size:12px;margin:6px 0 4px">'+text+'</p>';
 ['war','fin','for','spy','ppl'].forEach(function(k){const s=(ev&&ev.adv&&ev.adv[k])||(b.adv&&b.adv[k]);if(s)h+='<div style="font-size:11px;line-height:1.3;margin:2px 0"><b style="opacity:.7">'+(isAr()?ROLEN[k][1]:ROLEN[k][0])+':</b> '+t(s)+'</div>'});
 h+='<div style="font-size:11px;opacity:.7;margin-top:5px">'+(isAr()?'القرار مفتوح '+num(b.lapse||14)+' يومًا. عدم الرد هو أيضًا رد.':'Open for '+(b.lapse||14)+' days. No answer is also an answer.')+'</div>';
 h+='</div><div class="mfoot" style="flex-wrap:wrap;gap:6px">';
 ((ev&&ev.opts)||b.opts||[]).forEach(function(o,i){h+='<div class="btn '+(i?'green':'gold')+'" style="flex:1 1 180px;min-width:140px;flex-direction:column;line-height:1.2;padding:3px 8px;height:auto" onclick="pick9('+i+')"><b style="font-size:12px">'+t(o.t)+'</b><span style="font-size:11px;font-weight:700;background:rgba(255,248,224,.95);border-radius:6px;padding:1px 6px;margin-top:2px;text-shadow:none">'+pv10(o,tk)+'</span></div>'});
 h+='</div>';
 fmodal(mdl(h,'min(680px,calc(100% - 12px))'));ST.cardOn=true;return true};
const _cm=closeModal;closeModal=function(){ST.cardOn=false;return _cm.apply(this,arguments)};
const _l=window.lang22;
window.lang22=function(){const r=_l&&_l.apply(this,arguments);try{if(ST.cardOn&&S.scene9&&ST.byId(S.scene9.id)){ST.card()}}catch(e){}return r};

/* ---------- the screen: one scrolling body between a fixed header and footer, stacked readings ---------- */
ST.sum=function(){const q=ST.q();const a=ST.actOf(q.act);if(!a)return'';
 if(a.stub)return U('Act')+' '+ST.actW(a)+' '+U('is locked');
 const n=a.chapters.filter(function(id){return q.done[id]}).length;
 return isAr()?'الفصل '+ST.actW(a)+'، الحلقة '+num(Math.min(n+1,a.chapters.length))+' من '+num(a.chapters.length):'Act '+a.roman+', chapter '+Math.min(n+1,a.chapters.length)+' of '+a.chapters.length};
ST.open=function(){ST.reg();const q=ST.q();const cx=ST.cx();const a=ST.actOf(q.act);if(!a)return;
 const row=function(l,r){return '<div style="display:flex;justify-content:space-between;gap:8px;align-items:flex-start;padding:4px 0;border-bottom:1px solid rgba(120,90,30,.25)"><div style="min-width:0;flex:1 1 auto">'+l+'</div><div style="flex:none;max-width:48%;text-align:'+(isAr()?'left':'right')+'">'+(r||'')+'</div></div>'};
 const sm='font-size:11px';
 let h='<div style="background:rgba(255,255,255,.5);border:1px solid rgba(120,90,30,.35);border-radius:8px;padding:6px 8px;margin-bottom:6px"><b style="font-size:13px">'+U('Act')+' '+ST.actW(a)+': '+ST.actT(a,'name')+'</b><div style="'+sm+';opacity:.85;margin-top:2px">'+ST.actT(a,'goal')+'</div></div>';
 const rv=cx.rival?(isAr()?ST.cnAr(cx.rival.iso):P3.name(cx.rival.iso)):'';
 h+='<div style="'+sm+';background:rgba(255,255,255,.4);border-radius:6px;padding:5px 7px;margin-bottom:4px"><b>'+U('What the story reads right now')+'</b><div style="margin-top:2px;line-height:1.5">'
  +(isAr()?'الرضا الشعبي '+num(Math.round(cx.appr)+'%')+' &middot; الخزينة تكفي '+num(Math.round(cx.days))+' يومًا &middot; <span style="white-space:nowrap">جيش '+rv+' يعادل '+num(Math.round(cx.ra*100)+'%')+' من جيشك</span>'+(cx.weak?' &middot; <span style="white-space:nowrap">العلاقات مع '+ST.cnAr(cx.weak.iso)+' '+num(Math.round(cx.rel(cx.weak.iso)))+'</span>':'')
  :'Mood '+Math.round(cx.appr)+'% &middot; treasury '+Math.round(cx.days)+' days &middot; army vs '+rv+' '+cx.ra.toFixed(2)+'x'+(cx.weak?' &middot; '+cx.weak.name+' relations '+Math.round(cx.rel(cx.weak.iso)):''))+'</div></div>';h+='<!--NX-->';
 a.chapters.forEach(function(id,i){const b=ST.byId(id);if(!b)return;const d=q.done[id];const tk=ST.tk(b,cx);
  let ev=null;try{ev=EVENTS.find(function(e){return e.id===id})}catch(e){}
  const title=tok10((ev&&ev.title)||b.title,tk);
  const right=d?('<span style="'+sm+';color:#2e6a2a">'+(d.c==='none'?U('No answer'):tok10(ST.tr(d.t0||d.t),tk))+'</span>'):(q.pending===id?P3.btn(U('Decide'),"closeModal();openScene9()",'gold'):'<span style="'+sm+';opacity:.55">'+U('waiting')+'</span>');
  h+=row('<span style="opacity:'+(d?.7:1)+'"><b>'+num(i+1)+'.</b> '+title+'</span>',right)});
 const nx=a.chapters.filter(function(id){return !q.done[id]})[0];
 if(nx&&q.pending!==nx){const b=ST.byId(nx);if(b)h=h.replace('<!--NX-->','<div style="'+sm+';background:rgba(255,244,214,.8);border-radius:6px;padding:5px 7px;margin:0 0 6px"><b>'+U('Next chapter starts when:')+'</b> '+ST.cause(b,cx)+'</div>')}
 h=h.replace('<!--NX-->','');
 const L=(q.log||[]).slice(0,7);
 if(L.length){h+='<div style="margin-top:7px"><b style="font-size:12px">'+U('The story so far')+'</b></div>';
  L.forEach(function(x){if(x.act)h+=row('<span style="'+sm+'">'+U('Day')+' '+num(x.d)+'</span>','<span style="'+sm+'">'+U('Act')+' '+x.act+' '+U('begins')+'</span>');
   else h+=row('<span style="'+sm+'">'+U('Day')+' '+num(x.d)+': '+tok10(ST.tr(x.title0||x.title),{})+'</span>','<span style="'+sm+';opacity:.85">'+(x.c==='none'?U('No answer'):tok10(ST.tr(x.t0||x.t),{}))+'</span>')})}
 h+='<div style="margin-top:7px"><b style="font-size:12px">'+U('Acts')+'</b></div>';
 ST.acts.forEach(function(x){const cur=x.n===q.act;const done=x.chapters&&x.chapters.length&&x.chapters.every(function(id){return q.done[id]});
  const state=cur?'<b style="color:#8a5a00">'+U('now')+'</b>':(done?'<span style="color:#2e6a2a">'+U('done')+'</span>':(x.stub?'<span style="opacity:.55">'+U('locked')+'</span>':'<span style="opacity:.55">'+U('after Act')+' '+(x.n-1)+'</span>'));
  h+=row('<span>'+U('Act')+' '+ST.actW(x)+': '+ST.actT(x,'name')+'</span>',state)});
 if(ST.ended&&ST.ended())h+='<div style="margin-top:8px"><div class="btn gold" onclick="closeModal();P3S.ending()">'+(isAr()?'اقرأ النهاية':'Read the ending')+'</div></div>';
 const dlg='<div class="dlg mdl" style="width:min(600px,calc(100% - 12px));height:calc(100% - 10px)"><div class="bn"><span>'+U('Story campaign')+'</span></div><div style="flex:1;min-height:0;overflow:auto;padding:6px 10px;font-size:12px">'+h+'</div><div class="mfoot" style="flex:none"><div class="btn green" onclick="closeModal();openChron9()">'+U('Chronicle')+'</div><div class="btn green" onclick="closeModal()">'+U('Close')+'</div></div><div class="xb" onclick="closeModal()">'+ic('x',16)+'</div></div>';
 fmodal(dlg)};
P3.sys.forEach(function(s){if(s.id==='story'){s.fn=ST.open;s.sum=ST.sum;s.title=isAr()?'الحملة القصصية':s.title}});
ST.arInstall();
})();
