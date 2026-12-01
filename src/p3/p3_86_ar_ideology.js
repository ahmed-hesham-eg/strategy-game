/* p3_86_ar_ideology (lane 5): Arabic for every ideology name that can show (country dossier chip and body, relation reasons, victory text, laws, elections, mails).
   Neutral encyclopaedic terms. Only Democracy and Conservatism were translated before. Registered as exact strings so every surface that prints the bare name follows the language. */
(function(){
 const W={'Socialism':'الاشتراكية','Capitalism':'الرأسمالية','Communism':'الشيوعية','Liberalism':'الليبرالية','Nationalism':'القومية','Monarchy':'الملكية','Republic':'الجمهورية','Dictatorship':'الدكتاتورية','Theocracy':'الحكم الديني','Centrism':'الوسطية','Social Democracy':'الديمقراطية الاجتماعية','Fascism':'الفاشية','Military rule':'الحكم العسكري','Military Rule':'الحكم العسكري','Provisional':'حكومة انتقالية','Authoritarian':'سلطوي','Authoritarianism':'السلطوية','Democracy':'الديمقراطية','Conservatism':'المحافظة'};
 /* the dataset stores the adjective "Authoritarian" as the ideology: as a name it reads "الحكم السلطوي" */
 W['Authoritarian']='الحكم السلطوي';
 P3.arIdeology=W;
 function install(){try{window.AR4=window.AR4||{};AR4.s=AR4.s||{};Object.keys(W).forEach(function(k){AR4.s[k]=W[k]});
  /* the sentence forms that carry a name */
  Object.keys(W).forEach(function(k){
   AR4.s['Same ideology ('+k+')']='الأيديولوجيا نفسها ('+W[k]+')';
   AR4.s['Get 60 countries to share '+k+'.']=AR4.s['Get 60 countries to share '+k+'.']||null;
  });
  Object.keys(AR4.s).forEach(function(k){if(AR4.s[k]===null)delete AR4.s[k]})}catch(e){}}
 install();
 if(typeof AR4apply==='function'){const _a=AR4apply;window.AR4apply=function(){install();return _a.apply(this,arguments)}}

 if(/^#p3t86/.test(location.hash)){setTimeout(function(){const out={err:[]};try{
  PREF22.lang='ar';S.name='T';S.pick=false;beginGame('DZA');closeModal();try{lang22()}catch(e){};
  const names={};Object.values(CD).forEach(function(c){names[c.ide]=1});Object.keys(W).forEach(function(k){names[k]=1});
  const box=document.createElement('div');document.body.appendChild(box);const rows=[];
  Object.keys(names).forEach(function(k){[k,'Same ideology ('+k+')','Get 30 countries to share '+k+'. Spread it with coups and aid.'].forEach(function(t){const e=document.createElement('div');e.textContent=t;box.appendChild(e);rows.push([k,e])})});
  AR4apply();
  openSheet('MAR',3);AR4apply();
  setTimeout(function(){try{
  const bad=[];rows.forEach(function(r){const t=r[1].textContent;if(/[A-Za-z]{2,}/.test(t))bad.push(r[0]+' -> '+t.slice(0,50))});
  out.names=Object.keys(names).length;out.surfaces=rows.length;out.leaks=bad.length;if(bad.length)out.err.push('latin left: '+bad.slice(0,5).join(' | '));
  const d=document.querySelector('.dlg');out.sheet=!!d&&/الملكية/.test(d.innerText);if(!out.sheet)out.err.push('dossier chip not Arabic');closeModal();
  /* the country's own sheet (openCountry34) is a different render path */
  openCountry34();AR4apply();setTimeout(function(){try{AR4apply();const od=[].slice.call(document.querySelectorAll('.dlg')).pop();const ot=od?od.innerText:'';
   const lat=(ot.replace(/[\u0600-\u06FF]+/g,' ').match(/[A-Za-z]{3,}/g)||[]);out.ownArabic=/\u0627\u0644\u0623\u064a\u062f\u064a\u0648\u0644\u0648\u062c\u064a\u0627/.test(ot);out.ownLatin=lat.slice(0,6).join(',');
   if(lat.indexOf(CD[MY].ide)>=0||!out.ownArabic)out.err.push('own sheet ideology not Arabic: '+out.ownLatin);closeModal()}catch(e){out.err.push('o '+e.message)}P3.report('P3T86',out)},700);return}catch(e){out.err.push('y '+e.message)}P3.report('P3T86',out)},600);return
 }catch(e){out.err.push('x '+e.message)}P3.report('P3T86',out)},4000)}
})();
