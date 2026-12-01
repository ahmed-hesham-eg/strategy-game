/* p3_10_core.js (builder 2, phase 3, ideas 21-32): shared helpers, state S.p3 and the "Grand strategy" hub (Menu > Grand strategy).
   Every phase-3 system registers a screen here with P3.reg(). All state lives in S.p3 so it is saved and loaded with the game. */
(function(){
const P3=window.P3=window.P3||{};
P3.sys=[];
P3.st=function(){if(!S.p3)S.p3={v:1};return S.p3};
P3.sub=function(k,d){const s=P3.st();if(!s[k])s[k]=d;return s[k]};
P3.reg=function(id,title,desc,fn,sum){P3.sys.push({id,title,desc,fn,sum})};
P3.bar=function(v,col,h){return'<div style="height:'+(h||8)+'px;border-radius:4px;background:rgba(0,0,0,.18);overflow:hidden;margin:2px 0 3px"><div style="height:100%;width:'+Math.round(Math.max(0,Math.min(1,v))*100)+'%;background:'+(col||'#2a8a3a')+'"></div></div>'};
P3.btn=function(t,js,cls,dis){return'<div class="btn '+(dis?'':(cls||'gold'))+'" style="font-size:12px;height:26px;line-height:24px;padding:0 10px;min-height:0;'+(dis?'opacity:.45;background:#8a8070;color:#2a2418;cursor:default':'')+'" '+(dis?'':'onclick="'+js+'"')+'>'+t+'</div>'};
P3.card=function(title,body,foot,w){fmodal(mdl('<div class="bn"><span>'+title+'</span></div><div style="padding:6px 10px;max-height:290px;overflow:auto;font-size:12px">'+body+'</div><div class="mfoot">'+(foot||'')+'<div class="btn green" onclick="closeModal()">Close</div></div>',w||'min(560px,calc(100% - 16px))'))};
P3.row=function(a,b,c){return'<div style="display:flex;justify-content:space-between;gap:8px;align-items:center;padding:3px 0;border-bottom:1px solid rgba(120,90,30,.25)"><div style="min-width:0">'+a+'</div><div style="flex:none;text-align:right">'+(b||'')+(c||'')+'</div></div>'};
P3.name=function(i){return CD[i]?CD[i].name:i};
P3.inbox=function(cat,title,body,iso,from){try{inbox10({cat:cat,title:title,from:from||'Your office',iso:iso,body:'<p class="pt" style="font-size:12px">'+body+'</p>'})}catch(e){}};
P3.income=function(){try{return perDay().coins||0}catch(e){return 0}};
P3.scale=function(){return Math.max(150000,Math.abs(P3.income())*30)};
P3.live=function(){return Object.keys(CD).filter(i=>i!==MY&&!(S.cap&&S.cap[i]))};
P3.hooks={day:[]};
P3.onDay=function(fn){P3.hooks.day.push(fn)};
P3.isAr=function(){try{return PREF22&&PREF22.lang==='ar'}catch(e){return false}};
P3.HAR={doctrine:['عقيدة الجيش ومرتبته','طوّر التدريب والإمداد والتقنية. اصعد من قوة إقليمية إلى قوة عظمى.'],
 reports:['تقارير الحروب','ملخصات النصر أو الهزيمة في حروبك المنتهية.'],
 tutorial:['البداية الموجَّهة','أعد دليل الدقائق الخمس الأولى (دون مكافأة عند الإعادة).'],
 explain:['اشرح لي رقمًا','اضغط "؟" على اليمين ثم أي رقم لتعرف أسبابه الحية. أو اضغط مطولًا على أي رقم.'],
 story:['الحملة القصصية','أربعة فصول من الحلقات. كل حلقة تبدأ من أرقام بلدك، وتذكر سببها، وتتذكر الفصول التالية اختياراتك.']};
P3.sumAr=function(t){if(!t)return t;let m;const N=function(x){return '\u2066'+x+'\u2069'};
 const TNA={'Regional power':'قوة إقليمية','Great power':'قوة كبرى','Superpower':'قوة عظمى'};
 if((m=/^(Regional power|Great power|Superpower), doctrine (\d+)\/15$/.exec(t)))return TNA[m[1]]+'، العقيدة '+N(m[2]+'/15');
 if((m=/^(\d+) reports$/.exec(t)))return N(m[1])+' تقارير';
 if(t==='Finished')return 'اكتمل';if(t==='Skipped')return 'تم التخطي';
 if((m=/^Step (\d+) of (\d+)$/.exec(t)))return 'الخطوة '+N(m[1])+' من '+N(m[2]);
 if((m=/^(\d+) explanation rules$/.exec(t)))return N(m[1])+' قاعدة شرح';
 return t};
P3.openHub=function(){const A=P3.isAr();
  let h='<div style="font-size:11px;opacity:.8;margin-bottom:4px">'+(A?'كل نظام أدناه يقرأ اقتصادك ورضا الناس وجيشك وعلاقاتك، ويغذي أهدافك ونهاياتك.':'Every system below reads your economy, mood, army and relations, and feeds your goals and endings.')+'</div>';
  P3.sys.forEach(function(s){let sm='';try{sm=s.sum?s.sum():''}catch(e){}
    const ar=A&&P3.HAR[s.id];const ti=ar?ar[0]:s.title,ds=ar?ar[1]:s.desc;if(A&&!/[\u0600-\u06ff]/.test(sm))sm=P3.sumAr(sm);
    h+=P3.row('<b>'+ti+'</b><br><span style="opacity:.8">'+ds+'</span>'+(sm?'<br><span style="color:#7a4a00">'+sm+'</span>':''),'',P3.btn(A?'افتح':'Open',"P3.go('"+s.id+"')"))});
  P3.card(A?'الاستراتيجية الكبرى':'Grand strategy',h)};
P3.go=function(id){const s=P3.sys.find(x=>x.id===id);if(s){closeModal();s.fn()}};
const _om=openMenu;
openMenu=function(){_om.apply(this,arguments);try{const g=document.querySelector('.dlg [style*="grid-template-columns"]')||document.querySelector('[style*="grid-template-columns:1fr 1fr"]');if(g&&!g.querySelector('.p3hub')){const b=document.createElement('div');b.className='btn gold p3hub';b.textContent=P3.isAr()?'الاستراتيجية الكبرى':'Grand strategy';b.setAttribute('onclick','P3.openHub()');g.insertBefore(b,g.children[4]||null)}}catch(e){}};
const _td=tickDay;
tickDay=function(){const r=_td.apply(this,arguments);try{if(MY&&!S.over&&S.day&&!S.pick){P3.st();P3.hooks.day.forEach(function(f){try{f()}catch(e){console.log('p3 day',e)}})}}catch(e){}return r};
/* test helpers */
P3.testGame=function(iso){S.name='T';S.pick=false;beginGame(iso||'EGY');closeModal();S.hoff=1;S.speed=0;S.coins=5e8;Object.keys(S.res).forEach(k=>S.res[k]=Math.max(S.res[k],1e7))};
P3.report=function(tag,out){const p=document.createElement('pre');p.textContent='AUDIT '+JSON.stringify({err:out.err})+'\n'+tag+' '+JSON.stringify(out);document.body.appendChild(p);console.log('AUDIT '+JSON.stringify({err:out.err}));console.log(tag+' '+JSON.stringify(out))};
})();
