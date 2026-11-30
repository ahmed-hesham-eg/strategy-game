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
/* leader-name transliteration for Arabic mode. Overrides restore names of Arabic/Iranian/Turkish
   origin exactly; other names go through a letter-pattern transliterator. Only words that appear
   in real leader names are affected. */
var L4NO=(function(){var M={'ahmed':'أحمد','omar':'عمر','khalid':'خالد','tariq':'طارق','samir':'سمير','faisal':'فيصل','nasser':'ناصر','youssef':'يوسف','layla':'ليلى','amira':'أميرة','nadia':'نادية','fatima':'فاطمة','rania':'رانيا','salma':'سلمى','al-rashid':'الرشيد','mansour':'منصور','haddad':'حداد','el-amin':'الأمين','khalifa':'خليفة','barakat':'بركات','sayed':'سيد','aziz':'عزيز','hamdan':'حمدان','saleh':'صالح','reza':'رضا','shirin':'شيرين','leila':'ليلى','nasrin':'نسرين','parisa':'بريسا','yasamin':'ياسمين','tehrani':'طهراني','parsa':'بارسا','karimi':'كريمي','hosseini':'حسيني','ahmadi':'أحمدي','shirazi':'شيرازي','rahimi':'رحيمي','naderi':'نادري','arash':'آرش','farhad':'فرهاد','mehmet':'محمد','elif':'إليف','zeynep':'زينب','yilmaz':'يلماز','ozturk':'أوزتورك','aydin':'أيدين','arslan':'أرسلان','emre':'إمرة','selim':'سليم','aylin':'آيلين','ibrahim':'إبراهيم','amina':'أمينة','zainab':'زينب','fatou':'فاتو','aisha':'عائشة','imran':'عمران','hamza':'حمزة','maryam':'مريم','ayesha':'عائشة','khan':'خان','ahmedzai':'أحمدزاي','durrani':'دراني','afridi':'أفريدي','iqbal':'إقبال','rahman':'رحمن','hossain':'حسين','islam':'إسلام','chowdhury':'شودهري','james':'جيمس','george':'جورج','william':'ويليام','henry':'هينري','emma':'إيما','maria':'ماريا','sofia':'صوفيا','lucia':'لوشيا','carmen':'كارمن','elena':'إيلينا','giulia':'جوليا','louis':'لويس','camille':'كاميل','hannah':'حنة','anna':'آنا','marie':'ماري','gabriel':'جابرييل','rafael':'رافائيل','daniel':'دانيال','miriam':'مريم','yosef':'يوسف','moshe':'موشيه','noa':'نوعا','yael':'ياعيل','cohen':'كوهين','levi':'ليفي','ivan':'إيفان','petro':'بيترو','oksana':'أوكسانا','iryna':'إيرينا','shevchenko':'شيفتشينكو','kovalenko':'كوفالينكو','melnyk':'ميلنيك','olga':'أولغا','natasha':'ناتاشا','irina':'إيرينا','dmitri':'دميتري','sergei':'سيرغي','nikolai':'نيكولاي','ivanov':'إيفانوف','petrov':'بيتروف','volkov':'فولكوف','sokolov':'سوكولوف','morozov':'موروزوف','orlov':'أورلوف','viktor':'فيكتور','igor':'إيغور','alexei':'أليكسي','svetlana':'سفيتلانا','jose':'خوسيه','miguel':'ميغيل','javier':'خافيير','pablo':'بابلو','diego':'دييغو','lucas':'لوكاس','marco':'ماركو','luca':'لوكا','matteo':'ماتيو','giovanni':'جوفاني','julien':'جوليان','antoine':'أنتوان','hugo':'هوغو','erik':'إيريك','lars':'لارس','sven':'سفين','astrid':'أستريد','ingrid':'إنغريد','arjun':'أرجون','vikram':'فيكرام','rohan':'روهان','aditya':'أديتيا','raj':'راج','priya':'بريا','ananya':'أنانيا','lakshmi':'لاكشمي','kavita':'كافيتا','sharma':'شارما','patel':'باتيل','singh':'سينغ','mehta':'ميهتا','rao':'راو','gupta':'جوبتا','iyer':'آير','kwame':'كوامي','kofi':'كوفي','thabo':'ثابو','farai':'فاراي'};return M})();
function l4trw(w){
 var lw=w.toLowerCase();if(L4NO[lw])return L4NO[lw];
 var dg=[['sch','ش'],['tch','تش'],['sh','ش'],['ch','تش'],['th','ث'],['ph','ف'],['kh','خ'],['gh','غ'],['zh','ج'],['ts','تس'],['ck','ك'],['qu','كو'],['oo','و'],['ee','ي'],['ei','ي'],['ai','اي'],['ay','اي'],['ey','ي'],['au','او'],['ou','و'],['oi','وي'],['eu','يو'],['ia','يا']];
 var s1={a:'ا',b:'ب',c:'ك',d:'د',e:'ي',f:'ف',g:'غ',h:'ه',i:'ي',j:'ج',k:'ك',l:'ل',m:'م',n:'ن',o:'و',p:'ب',q:'ك',r:'ر',s:'س',t:'ت',u:'و',v:'ف',w:'و',x:'كس',y:'ي',z:'ز','-':'-','\u2019':'',"'":''};
 if(lw.length>2&&/[^aeiou]e$/.test(lw))lw=lw.slice(0,-1);
 var out='',i=0;
 while(i<lw.length){var hit=null;for(var d=0;d<dg.length;d++){var k=dg[d][0];if(lw.substr(i,k.length)===k){hit=dg[d][1];i+=k.length;break}}
  if(hit){out+=hit;continue}
  var ch=lw[i];out+=s1[ch]!==undefined?s1[ch]:ch;i++}
 return out}
var L4WORDS=null;
function l4name(full){
 if(!window.LEAD26||typeof CD==='undefined')return null;
 if(!L4WORDS){L4WORDS={};try{for(var iso in CD){var nm0=LEAD26.leader(iso).name;nm0.split(' ').forEach(function(w){L4WORDS[w]=1})}}catch(e){}}
 var ws=full.split(' ');
 for(var i=0;i<ws.length;i++)if(!L4WORDS[ws[i]])return null;
 return ws.map(l4trw).join(' ')}
var _cnre=null;function cnames(s){try{if(!_cnre){var N=names(),ks=Object.keys(N).filter(function(k){return k.length>3&&/^[a-z .'-]+$/.test(k)}).sort(function(a,b){return b.length-a.length});_cnre=[new RegExp('\\b('+ks.map(function(k){return k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}).join('|')+')\\b','gi'),N]}return s.replace(_cnre[0],function(x){return _cnre[1][x.toLowerCase()]||x})}catch(e){return s}}
function mx(x){x=String(x).replace(/[\u2066-\u2069]/g,'');if(/^[\d.,%\-+ kKM]+$/.test(x))return x;var q=nm(x);if(q===x&&/[A-Za-z]/.test(x)){var t2=tu(x);if(t2)return t2.trim()}return q}
var RULES=[
/* mail templates (lane1) */
[/^Annexation\ accepted:\ ((?:(?!\. [A-Z]).)+?)$/,function(m){return "الضم مقبول: "+mx(m[1])}],
[/^Annexation\ refused:\ ((?:(?!\. [A-Z]).)+?)$/,function(m){return "الضم مرفوض: "+mx(m[1])}],
[/^((?:(?!\. [A-Z]).)+?)\ refused\ your\ demand\.$/,function(m){return mx(m[1])+" رفضت مطلبك."}],
[/^The\ war\ with\ ((?:(?!\. [A-Z]).)+?)\ is\ over$/,function(m){return "انتهت الحرب مع "+mx(m[1])}],
[/^A\ ceasefire\ was\ agreed\.$/,function(m){return "تم الاتفاق على وقف إطلاق النار."}],
[/^There\ was\ no\ fighting\ for\ 70\ days,\ so\ the\ war\ faded\ out\.\ No\ treaty\ was\ signed\.$/,function(m){return "لم يقع قتال لمدة 70 يومًا، فخمدت الحرب. لم تُوقَّع أي معاهدة."}],
[/^Terms:\ ((?:(?!\. [A-Z]).)+?)\.$/,function(m){return "الشروط: "+mx(m[1])+"."}],
[/^Trade\ and\ diplomacy\ with\ ((?:(?!\. [A-Z]).)+?)\ are\ open\ again,\ and\ war\ exhaustion\ will\ fade\.$/,function(m){return "التجارة والدبلوماسية مع "+mx(m[1])+" مفتوحتان من جديد، وسيتلاشى إرهاق الحرب."}],
[/^Show\ of\ strength\ in\ ((?:(?!\. [A-Z]).)+?)$/,function(m){return "استعراض قوة في "+mx(m[1])}],
[/^UN\ proposal\ filed:\ sanctions\ on\ ((?:(?!\. [A-Z]).)+?)$/,function(m){return "اقتراح أممي مقدَّم: عقوبات على "+mx(m[1])}],
[/^Your\ proposal\ to\ sanction\ ((?:(?!\. [A-Z]).)+?)\ is\ on\ the\ Council\ agenda\.$/,function(m){return "اقتراحك بفرض عقوبات على "+mx(m[1])+" مدرج على جدول أعمال المجلس."}],
[/^The\ vote\ is\ in\ 7\ days\ \(day\ ((?:(?!\. [A-Z]).)+?)\)\.$/,function(m){return "التصويت بعد 7 أيام (اليوم "+mx(m[1])+")."}],
[/^Votes\ follow\ world\ opinion\ of\ you\.$/,function(m){return "الأصوات تتبع رأي العالم فيك."}],
[/^UN\ resolution\ passed:\ ((?:(?!\. [A-Z]).)+?)$/,function(m){return "صدر قرار أممي: "+mx(m[1])}],
[/^UN\ resolution\ failed:\ ((?:(?!\. [A-Z]).)+?)$/,function(m){return "فشل قرار أممي: "+mx(m[1])}],
[/^The\ Council\ voted\ for\ sanctions\ on\ ((?:(?!\. [A-Z]).)+?)\.$/,function(m){return "صوّت المجلس لصالح عقوبات على "+mx(m[1])+"."}],
[/^Their\ trade\ routes\ end\ for\ now\.$/,function(m){return "تتوقف طرقهم التجارية الآن."}],
[/^The\ vote\ on\ ((?:(?!\. [A-Z]).)+?)\ did\ not\ reach\ a\ majority\.\ Nothing\ changes\.$/,function(m){return "لم يبلغ التصويت على "+mx(m[1])+" الأغلبية. لا شيء يتغير."}],
[/^Battle\ won\ at\ ((?:(?!\. [A-Z]).)+?)$/,function(m){return "انتصار في معركة "+mx(m[1])}],
[/^Battle\ lost\ at\ ((?:(?!\. [A-Z]).)+?)$/,function(m){return "خسارة في معركة "+mx(m[1])}],
[/^Your\ troops\ won\.$/,function(m){return "انتصرت قواتك."}],
[/^Your\ attack\ was\ repelled\.$/,function(m){return "تم صد هجومك."}],
[/^Sent:\ ((?:(?!\. [A-Z]).)+?)\.$/,function(m){return "المُرسَل: "+mx(m[1])+"."}],
[/^Front\ ((?:(?!\. [A-Z]).)+?)%\.$/,function(m){return "الجبهة "+mx(m[1])+"%."}],
[/^Surviving\ troops\ return\ to\ your\ army\.$/,function(m){return "القوات الناجية تعود إلى جيشك."}],
[/^Aid\ received\ from\ ((?:(?!\. [A-Z]).)+?)$/,function(m){return "مساعدات واردة من "+mx(m[1])}],
[/^((?:(?!\. [A-Z]).)+?)\ sent\ you\ ((?:(?!\. [A-Z]).)+?)\ coins\.$/,function(m){return "أرسلت لك "+mx(m[1])+" "+mx(m[2])+" عملة."}],
[/^Relations\ with\ them\ fell\ a\ little\.$/,function(m){return "تراجعت العلاقات معهم قليلًا."}],
[/^((?:(?!\. [A-Z]).)+?)\ refused:\ ((?:(?!\. [A-Z]).)+?)$/,function(m){return mx(m[1])+" رفضت: "+mx(m[2])}],
[/^((?:(?!\. [A-Z]).)+?)\ done:\ ((?:(?!\. [A-Z]).)+?)$/,function(m){return mx(m[1])+" تم: "+mx(m[2])}],
[/^((?:(?!\. [A-Z]).)+?)\ refused\ your\ ((?:(?!\. [A-Z]).)+?)\.$/,function(m){return mx(m[1])+" رفضت "+mx(m[2])+" الخاص بك."}],
[/^Your\ coins\ were\ refunded\.$/,function(m){return "تم رد عملاتك."}],
[/^((?:(?!\. [A-Z]).)+?)\ with\ ((?:(?!\. [A-Z]).)+?)\ is\ complete\.$/,function(m){return mx(m[1])+" مع "+mx(m[2])+" اكتمل."}],
[/^((?:(?!\. [A-Z]).)+?)\ gave\ in\ to\ your\ demand\ because\ your\ army\ is\ more\ than\ ten\ times\ theirs\.$/,function(m){return mx(m[1])+" رضخت لمطلبك لأن جيشك يزيد عشرة أضعاف على جيشها."}],
[/^Their\ land\ is\ now\ yours\.$/,function(m){return "أرضهم صارت أرضك."}],
[/^They\ give\ in\ only\ if\ your\ army\ is\ ten\ times\ theirs;\ yours\ is\ ((?:(?!\. [A-Z]).)+?)\ times\ theirs\.$/,function(m){return "لا ترضخ إلا إذا كان جيشك عشرة أضعاف جيشها؛ جيشك "+mx(m[1])+" أضعاف جيشها."}],
[/^Relations\ fell\ from\ ((?:(?!\. [A-Z]).)+?)\ to\ ((?:(?!\. [A-Z]).)+?)\.$/,function(m){return "تراجعت العلاقات من "+mx(m[1])+" إلى "+mx(m[2])+"."}],
[/^No\ war\ has\ started\.$/,function(m){return "لم تبدأ أي حرب."}],
[/^UN\ condemns\ your\ attack\ on\ ((?:(?!\. [A-Z]).)+?)$/,function(m){return "الأمم المتحدة تدين هجومك على "+mx(m[1])}],
[/^You\ attacked\ without\ a\ reason\.$/,function(m){return "هاجمت دون سبب."}],
[/^Your\ reputation\ fell\ and\ ((?:(?!\. [A-Z]).)+?)\ countries\ put\ sanctions\ on\ you\.$/,function(m){return "تراجعت سمعتك وفرضت "+mx(m[1])+" دولة عقوبات عليك."}],
[/^((?:(?!\. [A-Z]).)+?)\ pushed\ into\ your\ land$/,function(m){return mx(m[1])+" توغلت في أرضك"}],
[/^Their\ forces\ took\ ground\.$/,function(m){return "سيطرت قواتهم على أرض."}],
[/^They\ now\ hold\ ((?:(?!\. [A-Z]).)+?)%\ of\ what\ they\ need\.$/,function(m){return "يسيطرون الآن على "+mx(m[1])+"% مما يحتاجون إليه."}],
[/^Your\ army\ lost\ ((?:(?!\. [A-Z]).)+?)%\.$/,function(m){return "خسر جيشك "+mx(m[1])+"%."}],
[/^You\ lost\ the\ war\ with\ ((?:(?!\. [A-Z]).)+?)$/,function(m){return "خسرت الحرب مع "+mx(m[1])}],
[/^A\ harsh\ peace:\ you\ paid\ 30%\ of\ your\ coins\ and\ lost\ 5%\ of\ your\ people\.$/,function(m){return "سلام قاسٍ: دفعت 30% من عملاتك وخسرت 5% من شعبك."}],
[/^((?:(?!\. [A-Z]).)+?)\ asks\ for\ a\ ceasefire$/,function(m){return mx(m[1])+" تطلب وقف إطلاق النار"}],
[/^You\ held\ the\ line\.$/,function(m){return "ثبتَّ على الخط."}],
[/^The\ war\ is\ over\.$/,function(m){return "انتهت الحرب."}],
[/^Ultimatum\ from\ ((?:(?!\. [A-Z]).)+?)$/,function(m){return "إنذار نهائي من "+mx(m[1])}],
[/^((?:(?!\. [A-Z]).)+?)\ demands\ that\ you\ stop\ opposing\ it\ or\ face\ war\.$/,function(m){return mx(m[1])+" تطالبك بالتوقف عن معارضتها وإلا واجهت الحرب."}],
[/^They\ will\ strike\ in\ about\ 15\ days\ if\ nothing\ changes\.$/,function(m){return "ستضرب بعد نحو 15 يومًا إن لم يتغير شيء."}],
[/^You\ can\ raise\ relations,\ grow\ your\ army,\ or\ find\ allies\.$/,function(m){return "يمكنك تحسين العلاقات أو تقوية جيشك أو إيجاد حلفاء."}],
[/^((?:(?!\. [A-Z]).)+?)\ declares\ war\ on\ you$/,function(m){return mx(m[1])+" تعلن الحرب عليك"}],
[/^The\ warnings\ were\ ignored\.$/,function(m){return "تم تجاهل التحذيرات."}],
[/^Their\ army\ is\ moving\.$/,function(m){return "جيشهم يتحرك."}],
[/^Open\ the\ War\ room\.$/,function(m){return "افتح غرفة الحرب."}],
[/^((?:(?!\. [A-Z]).)+?)\ backed\ down$/,function(m){return mx(m[1])+" تراجعت"}],
[/^They\ did\ not\ think\ the\ attack\ was\ worth\ it\.$/,function(m){return "لم يروا أن الهجوم يستحق العناء."}],
[/^Keep\ your\ guard\ up\.$/,function(m){return "ابقَ يقظًا."}],
[/^First\ 30\ days\ done:\ well\ started$/,function(m){return "انتهت الأيام الثلاثون الأولى: بداية موفقة"}],
[/^First\ 30\ days\ are\ over$/,function(m){return "انتهت الأيام الثلاثون الأولى"}],
[/^You\ finished\ the\ starter\ plan\.$/,function(m){return "أنهيت خطة البداية."}],
[/^Bonus:\ \+20\ prestige\.$/,function(m){return "مكافأة: +20 هيبة."}],
[/^The\ starter\ plan\ is\ over\.$/,function(m){return "انتهت خطة البداية."}],
[/^Keep\ following\ your\ missions\ at\ your\ own\ pace\.$/,function(m){return "واصل مهامك بالوتيرة التي تناسبك."}],
[/^Choose\ in\ 10\ days\ or\ the\ answer\ is\ to\ wait\.$/,function(m){return "اختر خلال 10 أيام وإلا يكون الجواب الانتظار."}],
[/^Danger:\ officers\ plot\ against\ you$/,function(m){return "خطر: الضباط يتآمرون عليك"}],
[/^Army\ loyalty\ is\ very\ low\ and\ the\ people\ are\ unhappy\.$/,function(m){return "ولاء الجيش منخفض جدًا والشعب غير راضٍ."}],
[/^A\ coup\ is\ near\.$/,function(m){return "الانقلاب وشيك."}],
[/^Pay\ the\ army\ or\ lower\ corruption\ now\.$/,function(m){return "ادفع للجيش أو خفّض الفساد الآن."}],
[/^Politics\ screen$/,function(m){return "شاشة السياسة"}],
[/^Corruption\ scandal$/,function(m){return "فضيحة فساد"}],
[/^The\ press\ exposed\ your\ corruption\.$/,function(m){return "كشفت الصحافة فسادك."}],
[/^Mood\ and\ reputation\ fell\.$/,function(m){return "تراجع المزاج والسمعة."}],
[/^Spies\ exposed\ in\ ((?:(?!\. [A-Z]).)+?)$/,function(m){return "كشف جواسيس في "+mx(m[1])}],
[/^Your\ spies\ were\ caught\.$/,function(m){return "تم القبض على جواسيسك."}],
[/^((?:(?!\. [A-Z]).)+?)\ is\ angry\ and\ your\ reputation\ dropped\.$/,function(m){return mx(m[1])+" غاضبة وتراجعت سمعتك."}],
[/^Decision\ expired:\ ((?:(?!\. [A-Z]).)+?)$/,function(m){return "انتهت مهلة القرار: "+mx(m[1])}],
[/^You\ did\ not\ answer\ in\ time,\ so\ the\ matter\ passed\.$/,function(m){return "لم تجب في الوقت المناسب فمضى الأمر."}],
[/^No\ option\ was\ applied\ and\ nothing\ changed\.$/,function(m){return "لم يُطبَّق أي خيار ولم يتغير شيء."}],
[/^Treasurer:\ monthly\ report$/,function(m){return "أمين الخزانة: التقرير الشهري"}],
[/^Goal\ reached:\ ((?:(?!\. [A-Z]).)+?)$/,function(m){return "تحقق الهدف: "+mx(m[1])}],
[/^Well\ done\.$/,function(m){return "أحسنت."}],
[/^Prestige\ \+10\.$/,function(m){return "الهيبة +10."}],
[/^Challenge\ from\ ((?:(?!\. [A-Z]).)+?)$/,function(m){return "تحدٍّ من "+mx(m[1])}],
[/^Message\ from\ ((?:(?!\. [A-Z]).)+?)$/,function(m){return "رسالة من "+mx(m[1])}],
[/^War:\ ((?:(?!\. [A-Z]).)+?)\ is\ at\ war\ with\ you$/,function(m){return "حرب: "+mx(m[1])+" في حرب معك"}],
[/^A\ state\ of\ war\ now\ exists\ between\ you\ and\ ((?:(?!\. [A-Z]).)+?)\.$/,function(m){return "قامت حالة حرب بينك وبين "+mx(m[1])+"."}],
[/^Allies\ may\ be\ asked\ to\ help\.$/,function(m){return "قد يُطلب من الحلفاء المساعدة."}],
[/^Trade\ with\ them\ has\ stopped\.$/,function(m){return "توقفت التجارة معهم."}],
[/^Research\ complete$/,function(m){return "اكتمل البحث"}],
[/^A\ research\ level\ has\ been\ completed\.$/,function(m){return "اكتمل مستوى من البحث."}],
[/^New\ options\ may\ be\ open\ in\ the\ Research\ screen\.$/,function(m){return "قد تتوفر خيارات جديدة في شاشة البحث."}],
[/^Prestige\ \+((?:(?!\. [A-Z]).)+?)$/,function(m){return "الهيبة +"+mx(m[1])}],
[/^((?:(?!\. [A-Z]).)+?)\ moves\ troops\ near\ your\ border$/,function(m){return mx(m[1])+" تحرك قوات قرب حدودك"}],
[/^((?:(?!\. [A-Z]).)+?)\ is\ gathering\ forces\.$/,function(m){return mx(m[1])+" تحشد قوات."}],
[/^Raise\ your\ army,\ improve\ relations\ or\ find\ allies\ before\ it\ becomes\ an\ ultimatum\.$/,function(m){return "قوِّ جيشك أو حسّن العلاقات أو ابحث عن حلفاء قبل أن يتحول الأمر إلى إنذار."}],
[/^Warning\ about\ your\ nuclear\ program$/,function(m){return "تحذير بشأن برنامجك النووي"}],
[/^Other\ states\ noticed\ your\ enrichment\ work\.$/,function(m){return "لاحظت دول أخرى أعمال التخصيب لديك."}],
[/^They\ warn\ you\ to\ stop\.$/,function(m){return "تحذرك من الاستمرار."}],
[/^Relations\ fell\ by\ 5\.$/,function(m){return "تراجعت العلاقات بمقدار 5."}],
[/^UN\ resolution\ on\ your\ nuclear\ program$/,function(m){return "قرار أممي بشأن برنامجك النووي"}],
[/^The\ UN\ demands\ inspections\.$/,function(m){return "تطالب الأمم المتحدة بإجراء عمليات تفتيش."}],
[/^((?:(?!\. [A-Z]).)+?)\ powers\ put\ sanctions\ on\ you\ for\ 150\ days\.$/,function(m){return "فرضت "+mx(m[1])+" قوى عقوبات عليك لمدة 150 يومًا."}],
[/^Sabotage\ at\ a\ nuclear\ site$/,function(m){return "تخريب في موقع نووي"}],
[/^An\ unknown\ service\ damaged\ your\ equipment\.$/,function(m){return "جهاز مجهول أتلف معداتك."}],
[/^The\ stage\ was\ delayed\ 25\ days\.$/,function(m){return "تأخرت المرحلة 25 يومًا."}],
[/^((?:(?!\. [A-Z]).)+?)\ threatens\ a\ strike\ on\ your\ program$/,function(m){return mx(m[1])+" تهدد بضرب برنامجك"}],
[/^They\ say\ they\ will\ not\ accept\ a\ nuclear\ ((?:(?!\. [A-Z]).)+?)\.$/,function(m){return "يقولون إنهم لن يقبلوا "+mx(m[1])+" نووية."}],
[/^Talk,\ ally\ or\ get\ stronger\.$/,function(m){return "تفاوض أو تحالف أو ازدد قوة."}],
[/^Nuclear\ program:\ ((?:(?!\. [A-Z]).)+?)\ done$/,function(m){return "البرنامج النووي: اكتمل "+mx(m[1])}],
[/^Next:\ ((?:(?!\. [A-Z]).)+?)\.$/,function(m){return "التالي: "+mx(m[1])+"."}],
[/^All\ stages\ are\ done\.$/,function(m){return "اكتملت كل المراحل."}],
[/^You\ can\ build\ warheads\ now\.$/,function(m){return "يمكنك بناء الرؤوس الحربية الآن."}],
[/^Your\ nuclear\ test\ shook\ the\ world$/,function(m){return "تجربتك النووية هزّت العالم"}],
[/^The\ UN\ condemned\ the\ test\.$/,function(m){return "أدانت الأمم المتحدة التجربة."}],
[/^Relations\ fell\ by\ 12\ with\ every\ country\.$/,function(m){return "تراجعت العلاقات بمقدار 12 مع كل دولة."}],
[/^You\ are\ now\ a\ nuclear\ power\.$/,function(m){return "أنت الآن قوة نووية."}],
[/^Nuclear\ strike\ on\ ((?:(?!\. [A-Z]).)+?)$/,function(m){return "ضربة نووية على "+mx(m[1])}],
[/^The\ world\ is\ in\ shock\.$/,function(m){return "العالم في حالة صدمة."}],
[/^Sanctions\ come\ first\.$/,function(m){return "العقوبات أولًا."}],
[/^If\ tension\ does\ not\ fall,\ nuclear\ states\ may\ answer\ in\ stages\.$/,function(m){return "إن لم يخف التوتر قد تردّ الدول النووية على مراحل."}],
[/^Allies\ of\ ((?:(?!\. [A-Z]).)+?)\ threaten\ you$/,function(m){return "حلفاء "+mx(m[1])+" يهددونك"}],
[/^States\ that\ trusted\ them\ cut\ all\ contact\ and\ mass\ troops\.$/,function(m){return "دول وثقت بهم قطعت كل اتصال وتحشد قواتها."}],
[/^Step\ two\ is\ close\.$/,function(m){return "الخطوة الثانية قريبة."}],
[/^((?:(?!\. [A-Z]).)+?)\ nuclear\ state\(s\)\ answered$/,function(m){return "ردّت "+mx(m[1])+" دولة (دول) نووية"}],
[/^Limited\ strikes\ hit\ your\ cities\.$/,function(m){return "ضربات محدودة أصابت مدنك."}],
[/^You\ lost\ 12%\ of\ your\ people\ per\ strike\.$/,function(m){return "خسرت 12% من شعبك في كل ضربة."}],
[/^No\ state\ dared\ to\ strike\ back\.$/,function(m){return "لم تجرؤ أي دولة على الرد."}],
[/^Your\ national\ character\ is\ now\ ((?:(?!\. [A-Z]).)+?)$/,function(m){return "طابعك الوطني الآن "+mx(m[1])}],
[/^Riots\ in\ ((?:(?!\. [A-Z]).)+?)$/,function(m){return "شغب في "+mx(m[1])}],
[/^The\ region\ of\ ((?:(?!\. [A-Z]).)+?)\ is\ in\ unrest\.$/,function(m){return "إقليم "+mx(m[1])+" في اضطراب."}],
[/^Raise\ mood\ there:\ lower\ taxes,\ fix\ food\ and\ jobs\.$/,function(m){return "ارفع المزاج هناك: خفّض الضرائب وأصلح الغذاء والوظائف."}],
[/^Danger:\ the\ people\ are\ furious$/,function(m){return "خطر: الشعب غاضب جدًا"}],
[/^Mood\ has\ been\ under\ 10%\ for\ ((?:(?!\. [A-Z]).)+?)\ days\.$/,function(m){return "المزاج دون 10% منذ "+mx(m[1])+" يومًا."}],
[/^At\ 30\ days\ in\ a\ row\ there\ will\ be\ a\ revolt\ and\ your\ rule\ ends\.$/,function(m){return "بعد 30 يومًا متتالية ستقع ثورة وينتهي حكمك."}],
[/^Lower\ taxes,\ fix\ food\ and\ power\ now\.$/,function(m){return "خفّض الضرائب وأصلح الغذاء والطاقة الآن."}],
[/^Danger:\ the\ population\ keeps\ falling$/,function(m){return "خطر: عدد السكان يواصل الانخفاض"}],
[/^The\ population\ has\ fallen\ for\ ((?:(?!\. [A-Z]).)+?)\ days\ in\ a\ row\ and\ is\ under\ half\ of\ the\ start\.$/,function(m){return "انخفض عدد السكان "+mx(m[1])+" يومًا متتاليًا وهو أقل من نصف عدده عند البداية."}],
[/^At\ 90\ days\ there\ will\ be\ a\ revolt\.$/,function(m){return "بعد 90 يومًا ستقع ثورة."}],
[/^Fix\ food,\ taxes\ and\ health\.$/,function(m){return "أصلح الغذاء والضرائب والصحة."}],
[/^A\ coalition\ forms\ against\ you$/,function(m){return "يتشكل تحالف ضدك"}],
[/^Other\ states\ fear\ your\ strength\.$/,function(m){return "الدول الأخرى تخشى قوتك."}],
[/^Expect\ sanctions\ and\ pacts\ against\ you\.$/,function(m){return "توقع عقوبات واتفاقيات ضدك."}],
[/^Three\ of\ them\ put\ sanctions\ on\ you\ for\ 120\ days\.$/,function(m){return "فرضت ثلاث منها عقوبات عليك لمدة 120 يومًا."}],
[/^((?:(?!\. [A-Z]).)+?)\ hits\ the\ world$/,function(m){return mx(m[1])+" يضرب العالم"}],
[/^((?:(?!\. [A-Z]).)+?)\ AI\ countries\ are\ hit\ too,\ and\ many\ change\ plans\ for\ about\ 60\ days\.$/,function(m){return "الدول التي يديرها الحاسوب ("+mx(m[1])+") تتأثر أيضًا، وكثير منها يغيّر خططه نحو 60 يومًا."}],
[/^Your\ flag\ reaches\ ((?:(?!\. [A-Z]).)+?)$/,function(m){return "علمك يصل إلى "+mx(m[1])}],
[/^The\ mission\ to\ ((?:(?!\. [A-Z]).)+?)\ succeeded\.$/,function(m){return "نجحت المهمة إلى "+mx(m[1])+"."}],
[/^Prestige\ \+25\.$/,function(m){return "الهيبة +25."}],
[/^Next\ target:\ ((?:(?!\. [A-Z]).)+?)\.$/,function(m){return "الهدف التالي: "+mx(m[1])+"."}],
[/^The\ whole\ program\ is\ complete!$/,function(m){return "اكتمل البرنامج بأكمله!"}],
[/^Tension\ eased\ with\ ((?:(?!\. [A-Z]).)+?)$/,function(m){return "خفّ التوتر مع "+mx(m[1])}],
[/^Talks\ worked\.$/,function(m){return "نجحت المحادثات."}],
[/^((?:(?!\. [A-Z]).)+?)\ pulled\ its\ troops\ back\ from\ the\ border\.$/,function(m){return mx(m[1])+" سحبت قواتها من الحدود."}],
[/^Deadline\ passed:\ ((?:(?!\. [A-Z]).)+?)$/,function(m){return "انتهت المهلة: "+mx(m[1])}],
[/^You\ did\ not\ calm\ things\ down\ in\ time\.$/,function(m){return "لم تهدّئ الأمور في الوقت المناسب."}],
[/^Relations\ with\ ((?:(?!\. [A-Z]).)+?)\ fell\ by\ 10,\ to\ ((?:(?!\. [A-Z]).)+?)\.$/,function(m){return "تراجعت العلاقات مع "+mx(m[1])+" بمقدار 10 إلى "+mx(m[2])+"."}],
[/^No\ war\ has\ been\ declared\ and\ no\ army\ is\ moving\ against\ you\.$/,function(m){return "لم تُعلن حرب ولا يتحرك أي جيش ضدك."}],
[/^If\ relations\ keep\ falling,\ the\ next\ crisis\ can\ lead\ to\ war\.$/,function(m){return "إن استمر تراجع العلاقات فقد تؤدي الأزمة التالية إلى حرب."}],
[/^FINAL\ warning:\ ((?:(?!\. [A-Z]).)+?)\ \(((?:(?!\. [A-Z]).)+?)\ days\)$/,function(m){return "إنذار أخير: "+mx(m[1])+" ("+mx(m[2])+" يومًا)"}],
[/^((?:(?!\. [A-Z]).)+?)\ is\ moving\ forces\.$/,function(m){return mx(m[1])+" تحرك قواتها."}],
[/^You\ have\ ((?:(?!\. [A-Z]).)+?)\ days\.$/,function(m){return "أمامك "+mx(m[1])+" يومًا."}],
[/^Raise\ relations\ above\ 45\ with\ a\ gift,\ a\ pact\ or\ an\ embassy\.$/,function(m){return "ارفع العلاقات فوق 45 بهدية أو معاهدة أو سفارة."}],
[/^Raise\ relations\ above\ 45\ with\ a\ gift,\ a\ pact\ or\ an\ embassy,\ or\ they\ will\ fall\ further\.$/,function(m){return "ارفع العلاقات فوق 45 بهدية أو معاهدة أو سفارة وإلا ستتراجع أكثر."}],
[/^Warning:\ ((?:(?!\. [A-Z]).)+?)\ gathers\ troops$/,function(m){return "تحذير: "+mx(m[1])+" تحشد قوات"}],
[/^Our\ scouts\ report\ troops\ moving\ to\ the\ border\ of\ ((?:(?!\. [A-Z]).)+?)\.$/,function(m){return "أفاد كشافتنا بتحرك قوات إلى حدود "+mx(m[1])+"."}],
[/^You\ have\ 20\ days\.$/,function(m){return "أمامك 20 يومًا."}],
[/^Gifts,\ a\ pact\ or\ an\ embassy\ can\ still\ repair\ them\.$/,function(m){return "الهدايا أو المعاهدة أو السفارة ما زالت قادرة على إصلاحها."}],
[/^((?:(?!\. [A-Z]).)+?)\ does\ not\ trust\ you\ yet\.$/,function(m){return mx(m[1])+" لا تثق بك بعد."}],
[/^((?:(?!\. [A-Z]).)+?)\ is\ wary\ of\ your\ politics\.$/,function(m){return mx(m[1])+" حذرة من سياساتك."}],
[/^((?:(?!\. [A-Z]).)+?)\ is\ not\ ready\.$/,function(m){return mx(m[1])+" غير مستعدة."}],
[/^Improve\ relations\ and\ ask\ again\.$/,function(m){return "حسّن العلاقات واطلب مجددًا."}],
[/^Espionage\ report:\ ((?:(?!\. [A-Z]).)+?)$/,function(m){return "تقرير تجسس: "+mx(m[1])}],
[/^Our\ agents\ confirm\ the\ army\ of\ ((?:(?!\. [A-Z]).)+?):\ ((?:(?!\. [A-Z]).)+?)\ power\.$/,function(m){return "يؤكد عملاؤنا جيش "+mx(m[1])+": القوة "+mx(m[2])+"."}],
[/^It\ will\ show\ on\ the\ map\ and\ on\ their\ card\.$/,function(m){return "سيظهر على الخريطة وفي بطاقتهم."}],
[/^(.+) won the war against (.+)\. A peace deal was signed$/,function(m){return nm(m[1])+' انتصرت في الحرب على '+nm(m[2])+'. وُقّع اتفاق سلام'}],
[/^Warning: (.+) gathers troops\. (\d+) days?$/,function(m){return 'تحذير: '+nm(m[1])+' تحشد قوات. '+m[2]+' '+(+m[2]===1?'يوم':+m[2]===2?'يومان':+m[2]<=10?'أيام':'يومًا')}],
[/^(Final warning|Warning) from (.+)$/,function(m){return (m[1]==='Warning'?'تحذير':'تحذير أخير')+' من '+nm(m[2])}],
[/^(.+): (.+) is at war and searches ships\. Shipping costs rise$/,function(m){return nm(m[1])+': '+nm(m[2])+' في حالة حرب وتفتش السفن. ترتفع تكاليف الشحن'}],
[/^DAY ([\d\u0660-\u0669]+) \u2022 (.+)$/,function(m){return 'اليوم \u2066'+m[1]+'\u2069 \u2022 '+nm(m[2])}],
[/^Day ([\d\u0660-\u0669]+) \u2014 (.+)$/,function(m){var q=tu(m[2]);return 'اليوم \u2066'+m[1]+'\u2069 \u2014 '+(q?q.trim():m[2])}],
[/^Quiet days in (.+)\. Markets wait\.$/,function(m){return 'أيام هادئة في '+nm(m[1])+'. الأسواق تنتظر.'}],
[/^Reason: (.+)$/,function(m){var q=tu(m[1]);return 'السبب: '+(q?q.trim():cnames(m[1]))}],
[/^(.+?) refused your ([^.]+)\. (.+)$/,function(m){var q=tu(m[3]);return nm(m[1])+' رفضت '+(tu(m[2])||m[2]).trim()+' '+(q?q.trim():cnames(m[3]))}],
[/^(.+) does not trust you yet\.$/,function(m){return nm(m[1])+' لا تثق بك بعد.'}],
[/^(.+) is wary of your politics\.?$/,function(m){return nm(m[1])+' متوجسة من سياستك.'}],
[/^(.+) is not ready\. Improve relations and ask again\.$/,function(m){return nm(m[1])+' غير مستعدة. حسّن العلاقات واطلب مجددًا.'}],
[/^(.+?)(?:'s| Is\.'s|'s) economy is (booming|shrinking): (.+?)\.?$/,function(m){var w={'trade deals':'صفقات تجارية','at war':'في حالة حرب'}[m[3]]||(tu(m[3])||m[3]).trim();return 'اقتصاد '+nm(m[1])+' '+(m[2]==='booming'?'مزدهر':'يتقلص')+': '+w}],
[/^Paused while open$/,function(){return 'متوقفة أثناء الفتح'}],[/^Paused$/,function(){return 'متوقفة'}],
[/^(.+), day (\d+)(?: \((.+)\))?$/,function(m){var n=nm(m[1]);if(n===m[1]&&/^[A-Za-z]/.test(n)&&!/^[A-Z]/.test(n))return null;return nameAr(m[1])+'، اليوم \u2066'+m[2]+'\u2069'+(m[3]?' ('+m[3].replace(/autosave/,'حفظ تلقائي').replace(/manual slot (\d+)/,'حفظ يدوي في الخانة $1')+')':'')}],
[/^Build in (.+) \(rel (\d+)%\)$/,function(m){return 'ابنِ في '+nm(m[1])+' (العلاقات \u2066'+m[2]+'%\u2069)'}],
[/^Build \((\S+)\)$/,function(m){return 'ابنِ (\u2066'+m[1]+'\u2069)'}],
[/^Hostile$/,function(){return 'عدائية'}],[/^Gifts$/,function(){return 'الهدايا'}],
[/^Strait of Hormuz: (.+) is at war and searches ships\. Shipping costs rise\.$/,function(m){return 'مضيق هرمز: '+nm(m[1])+' في حالة حرب وتفتش السفن. ترتفع تكاليف الشحن.'}],
[/^(.+) and (.+) formed a coalition against (.+)\.$/,function(m){return nm(m[1])+' و'+nm(m[2])+' شكّلتا تحالفًا ضد '+nm(m[3])+'.'}],
[/^Resource cut-off: (\d+) trade deals? with (.+) (?:were|was) stopped\.$/,function(m){return 'قطع الموارد: أُوقفت '+m[1]+' اتفاقيات تجارية مع '+nm(m[2])+'.'}],
[/^(.+) steps in to defend (.+)\.$/,function(m){return nm(m[1])+' تتدخل للدفاع عن '+nm(m[2])+'.'}],
[/^(.+) declared war on (.+) after an ultimatum\.$/,function(m){return nm(m[1])+' أعلنت الحرب على '+nm(m[2])+' بعد إنذار.'}],
[/^(.+) and (.+) formed a defensive alliance(?: because of tension with (.+))?\.$/,function(m){return nm(m[1])+' و'+nm(m[2])+' شكّلتا حلفًا دفاعيًا'+(m[3]?' بسبب التوتر مع '+(m[3]==='you'?'بلدك':nm(m[3])):'')+'.'}],
[/^(.+) raises defense spending because of (?:tension with (.+)|its goal: (.+))\.$/,function(m){var w=m[2]?'التوتر مع '+(m[2]==='you'?'بلدك':nm(m[2])):('هدفها: '+(tu(m[3])||m[3]).trim());return nm(m[1])+' ترفع الإنفاق الدفاعي بسبب '+w+'.'}],
[/^(.+) buys (.+) from (.+) to cover a shortage\.$/,function(m){var r=tu(m[2]);return nm(m[1])+' تشتري '+(r?r.trim():m[2])+' من '+nm(m[3])+' لتغطية النقص.'}],
[/^The alliance between (.+) and (.+) expired\.$/,function(m){return 'انتهى التحالف بين '+nm(m[1])+' و'+nm(m[2])+'.'}],
[/^(.+) fell out of the superpower group\.$/,function(m){return nm(m[1])+' خرجت من مجموعة القوى العظمى.'}],
[/^You have no reason for war against (.+)\. If you attack anyway:$/,function(m){return 'ليس لديك سبب للحرب على '+nm(m[1])+'. إذا هاجمت رغم ذلك:'}],
[/^Your reputation drops by (\d+)$/,function(m){return 'تنخفض سمعتك بمقدار \u2066'+m[1]+'\u2069'}],
[/^Relations fall by (\d+) with every country$/,function(m){return 'تتراجع العلاقات بمقدار \u2066'+m[1]+'\u2069 مع كل دولة'}],
[/^Rivals put sanctions on you$/,function(){return 'يفرض خصومك عقوبات عليك'}],
[/^The UN condemns you$/,function(){return 'تدينك الأمم المتحدة'}],
[/^A coalition may form against you$/,function(){return 'قد يتشكل تحالف ضدك'}],
[/^Declare war anyway$/,function(){return 'أعلن الحرب رغم ذلك'}],
[/^Battle lost\. The front moved back (\d+)%\.$/,function(m){return 'خسرت المعركة. تراجعت الجبهة \u2066'+m[1]+'%\u2069.'}],
[/^Battle won\. The front moved forward (\d+)%\. They hold (\d+)% of their ground\.$/,function(m){return 'فزت بالمعركة. تقدمت الجبهة \u2066'+m[1]+'%\u2069. يسيطرون على \u2066'+m[2]+'%\u2069 من أرضهم.'}],
[/^Your attack was repelled\. The front stays at (\d+)%\.$/,function(m){return 'تم صد هجومك. تبقى الجبهة عند \u2066'+m[1]+'%\u2069.'}],
[/^Front (\d+)% \u00b7 Occupied (\d+)% \u00b7 War exhaustion (\d+)%\.$/,function(m){return 'الجبهة \u2066'+m[1]+'%\u2069 · المحتل \u2066'+m[2]+'%\u2069 · إرهاق الحرب \u2066'+m[3]+'%\u2069.'}],
[/^The country is not yours yet\. Send more troops or sign a peace deal\.$/,function(){return 'البلد لم يصبح لك بعد. أرسل المزيد من القوات أو وقّع اتفاق سلام.'}],
[/^Their defence has collapsed\.$/,function(){return 'انهار دفاعهم.'}],
[/^Open the War room to sign a peace deal\.$/,function(){return 'افتح غرفة الحرب لتوقيع اتفاق سلام.'}],
[/^Your losses: (\S+) units \(strength (\S+)\)\. Enemy losses: strength (\S+)\.$/,function(m){return 'خسائرك: \u2066'+m[1]+'\u2069 وحدة (القوة \u2066'+m[2]+'\u2069). خسائر العدو: القوة \u2066'+m[3]+'\u2069.'}],
[/^(Infantry|APC|Cannons|Tanks|Helicopters|Bombers|Submarines|Aircraft Carriers|Warships):$/,function(m){var U={Infantry:'المشاة',APC:'ناقلات الجند',Cannons:'المدفعية',Tanks:'الدبابات',Helicopters:'المروحيات',Bombers:'القاذفات',Submarines:'الغواصات','Aircraft Carriers':'حاملات الطائرات',Warships:'السفن الحربية'};return U[m[1]]+':'}],
[/^Sent force (\S+) vs defending force (\S+) \(each swings (\d+)% by luck\)$/,function(m){return 'القوة المرسلة \u2066'+m[1]+'\u2069 مقابل القوة المدافعة \u2066'+m[2]+'\u2069 (يتأرجح كل جانب \u2066'+m[3]+'%\u2069 بالحظ)'}],
[/^Your force: (\S+) vs their defence: (\S+?)(\. Likely to lose\.)?$/,function(m){return 'قوتك: \u2066'+m[1]+'\u2069 مقابل دفاعهم: \u2066'+m[2]+'\u2069'+(m[3]?'. الخسارة مرجحة.':'')}],
[/^Attack$/,function(){return 'هجوم'}],
[/^Strength (\d+)% \(readiness (\d+)%, morale (\d+)%\)\. Upkeep (\S+) \/ day\.$/,function(m){return 'القوة \u2066'+m[1]+'%\u2069 (الجاهزية \u2066'+m[2]+'%\u2069، المعنويات \u2066'+m[3]+'%\u2069). الصيانة \u2066'+m[4]+'\u2069 / يوم.'}],
[/^coins$/,function(){return 'عملات'}],[/^iron$/,function(){return 'حديد'}],[/^food$/,function(){return 'غذاء'}],[/^oil$/,function(){return 'نفط'}],
[/^Relations must be at least (\d+) \(now (\d+)\)\. Open the Gifts tab on this sheet for Send Gift or Improve Relations, or do a Send Troops visit\.$/,function(m){return 'يجب أن تبلغ العلاقات '+m[1]+' على الأقل (الآن '+m[2]+'). افتح تبويب الهدايا في هذه الصفحة لإرسال هدية أو تحسين العلاقات، أو أرسل قوات في زيارة.'}],
[/^Break Non-Aggression Pact$/,function(){return 'إنهاء معاهدة عدم الاعتداء'}],
[/^(.+): (final warning|warning), (\d+) days?$/,function(m){return nm(m[1])+': '+(m[2]==='warning'?'تحذير':'تحذير أخير')+'، '+m[3]+' '+(+m[3]===1?'يوم':+m[3]===2?'يومان':+m[3]<=10?'أيام':'يومًا')}],
[/^Day ([\d\u0660-\u0669]+): ([\s\S]+)$/,function(m){var r=m[2],q=tu(r);if(q)r=q.trim();else r=cnames(r);return 'يوم '+m[1]+': '+r}],
[/^(\d{1,2}) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)$/,function(m){var MA={Jan:'يناير',Feb:'فبراير',Mar:'مارس',Apr:'أبريل',May:'مايو',Jun:'يونيو',Jul:'يوليو',Aug:'أغسطس',Sep:'سبتمبر',Oct:'أكتوبر',Nov:'نوفمبر',Dec:'ديسمبر'};return m[1]+' '+MA[m[2]]}],
 [/^UN vote on (.+): Vetoed by (.+)\. (.+) protects its partner\.$/,function(m){return 'تصويت الأمم المتحدة بشأن '+nameAr(m[1])+': نقض '+nameAr(m[2])+'. '+nameAr(m[3])+' تحمي شريكها.'}],
 [/^(.+) is massing troops near (.+)\.$/,function(m){return nameAr(m[1])+' تحشد قواتها قرب '+nameAr(m[2])+'.'}],
 [/^(.+?)'s economy is (booming|shrinking): (trade deals|high oil prices|strong local demand|sanctions and boycotts)\.$/,function(m){var R={'trade deals':'صفقات التجارة','high oil prices':'ارتفاع أسعار النفط','strong local demand':'طلب محلي قوي','sanctions and boycotts':'العقوبات والمقاطعات'};return 'اقتصاد '+nameAr(m[1])+' '+(m[2]==='booming'?'ينتعش':'يتراجع')+': '+R[m[3]]+'.'}],
 [/^UN vote on (.+): (Passed|Failed) \((\d+) yes, needed (\d+)\)\.$/,function(m){return 'تصويت الأمم المتحدة بشأن '+nameAr(m[1])+': '+(m[2]==='Passed'?'أُقرّ':'رُفض')+' (\u2066'+m[3]+'\u2069 نعم، المطلوب \u2066'+m[4]+'\u2069).'}],
 [/^New mail: (.+)$/,function(m){var r=tu(m[1]);return 'بريد جديد: '+(r?r.trim():m[1])}],
 [/^(.+): (\d+) days? left!?$/,function(m){var r=tu(m[1]);return (r?r.trim():m[1])+': متبقي \u2066'+m[2]+'\u2069 يوم!'}],
 [/^(.+) now protects (.+)\.$/,function(m){return nameAr(m[1])+' تحمي الآن '+nameAr(m[2])+'.'}],
 [/^(.+) backed down from (.+)\.$/,function(m){return nameAr(m[1])+' تراجعت أمام '+nameAr(m[2])+'.'}],
 [/^(.+) buys (Food|Wood|Iron|Oil|Gold|Concrete|Steel|Uranium|Coal|Copper|Gas|Rubber|Rare Earth Metals|Aluminium|Aluminum) from (.+) to cover a shortage\.$/,function(m){return nameAr(m[1])+' تشتري '+nm(m[2])+' من '+nameAr(m[3])+' لسد النقص.'}],
 [/^The embargo between (.+) and (.+) ended on schedule\.$/,function(m){return 'انتهى الحظر بين '+nameAr(m[1])+' و'+nameAr(m[2])+' في موعده.'}],
 [/^The ([A-Za-z ]+) deal between (.+) and (.+) ended on schedule\.$/,function(m){return 'انتهت صفقة '+nm(m[1])+' بين '+nameAr(m[2])+' و'+nameAr(m[3])+' في موعدها.'}],
 [/^(.+) raises defense spending because of tension with (.+)\.$/,function(m){return nameAr(m[1])+' ترفع الإنفاق الدفاعي بسبب التوتر مع '+(m[2]==='you'?'بلدك':nameAr(m[2]))+'.'}],
 [/^(.+) signed a non-aggression pact with (.+)\.$/,function(m){return nameAr(m[1])+' وقّعت معاهدة عدم اعتداء مع '+nameAr(m[2])+'.'}],
 [/^Survey: ([\d.,]+) ([A-Za-z ]+) found in your land\.$/,function(m){return 'مسح: العثور على \u2066'+m[1]+'\u2069 '+nm(m[2])+' في أرضك.'}],
 [/^(.+) reshuffled its army\.$/,function(m){return nameAr(m[1])+' أعادت هيكلة جيشها.'}],
 [/^(.+) won the war against (.+)\. A peace deal was signed\.$/,function(m){return nameAr(m[1])+' فازت بالحرب ضد '+nameAr(m[2])+'. وُقّع اتفاق سلام.'}],
 [/^(.+) gave (.+) an ultimatum\.$/,function(m){return nameAr(m[1])+' وجّهت إنذاراً إلى '+nameAr(m[2])+'.'}],
 [/^(.+) rose to superpower rank\.$/,function(m){return nameAr(m[1])+' ارتقت إلى مرتبة القوة العظمى.'}],
 [/^Tap this bar or open the Inbox\.$/,function(){return 'اضغط هذا الشريط أو افتح الوارد.'}],
 [/^Chronicle$/,function(){return 'السجل'}],
 [/^No autosaves yet\. The game autosaves every (\d+) seconds per country\.$/,function(m){return 'لا حفظ تلقائي بعد. تحفظ اللعبة تلقائياً كل '+m[1]+' ثانية لكل بلد.'}],
 [/^Loading replaces your current game\. Save first if you want to keep it\.$/,function(){return 'التحميل يستبدل لعبتك الحالية. احفظ أولاً إذا أردت الاحتفاظ بها.'}],
 [/^Saved to slot (\d+) \(day (\d+)\)$/,function(m){return 'تم الحفظ في الخانة '+m[1]+' (اليوم '+m[2]+')'}],
 [/^Day (\d+) \((\d+) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{4})\), saved (\d+) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{4}), (\d\d:\d\d)(?:, (.+?), treasury (.+))?$/,function(m){var MA={Jan:'يناير',Feb:'فبراير',Mar:'مارس',Apr:'أبريل',May:'مايو',Jun:'يونيو',Jul:'يوليو',Aug:'أغسطس',Sep:'سبتمبر',Oct:'أكتوبر',Nov:'نوفمبر',Dec:'ديسمبر'};return 'اليوم \u2066'+m[1]+'\u2069 ('+m[2]+' '+MA[m[3]]+' '+m[4]+')، حُفظت في '+m[5]+' '+MA[m[6]]+' '+m[7]+'، \u2066'+m[8]+'\u2069'+(m[9]?'، '+nameAr(m[9])+'، الخزينة \u2066'+m[10].trim()+'\u2069':'')}],
 [/^Day (\d+) \((\d+) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{4})\)$/,function(m){return null}],
 [/^Slot (\d)$/,function(m){return 'الخانة '+m[1]}],
 [/^Autosave: (.+)$/,function(m){return 'حفظ تلقائي: '+nameAr(m[1])}],
 [/^Load this$/,function(){return 'تحميل هذا'}],
 [/^Save here$/,function(){return 'احفظ هنا'}],
 [/^empty$/,function(){return 'فارغ'}],
 [/^Open an embassy first\s*[\u2039\u203a>]?$/,function(){return 'افتح سفارة أولاً'}],
 [/^Game loaded\. Press play to continue\.$/,function(){return 'تم تحميل اللعبة. اضغط تشغيل للمتابعة.'}],
 [/^(\d+) of 3 manual slots used\s+\|\s+(.+)$/,function(m){var r=tu(m[2]);return '\u2066'+m[1]+'/3\u2069 خانات يدوية مستخدمة | '+(r?r.trim():m[2])}],
 [/^No manual saves yet\s+\|\s+(.+)$/,function(m){var r=tu(m[1]);return 'لا حفظ يدوي بعد | '+(r?r.trim():m[1])}],
 [/^Autosaves: (\d+) \(latest day (\d+)\)$/,function(m){return 'حفظ تلقائي: \u2066'+m[1]+'\u2069 (آخر يوم \u2066'+m[2]+'\u2069)'}],
 [/^No autosave yet$/,function(){return 'لا حفظ تلقائي بعد'}],
 [/^([\d.,]+) (day|days|month|months|year|years)(?: \((\d+) days\))? per level at your current speed\.$/,function(m){var u={day:'يوم',days:'أيام',month:'شهر',months:'أشهر',year:'سنة',years:'سنوات'}[m[2]];return m[1]+' '+u+(m[3]?' ('+m[3]+' يوماً)':'')+' لكل مستوى بسرعتك الحالية.'}],
 [/^(\d+) prestige$/,function(m){return m[1]+' مكانة'}],
 [/^\(([\d.,kM]+) per unit\)$/,function(m){return '('+m[1]+' للوحدة)'}],
 [/^Standing buy and sell need an embassy in (.+?)\.{1,2} Open one from its country card\.$/,function(m){var n=nameAr(m[1])!==m[1]?nameAr(m[1]):nameAr(m[1]+'.');return 'الشراء والبيع الدائمان يحتاجان سفارة في '+n+'. افتح واحدة من بطاقة الدولة.'}],
 [/^([A-Z][A-Za-z ]+)\.$/,function(m){var a=nm(m[1]);return a&&a!==m[1]?a+'.':null}],
 [/^Open Build, Food: build ([\d٠-٩]+) Farms\.$/,function(m){return 'افتح البناء، الغذاء: ابنِ '+m[1]+' مزارع.'}],
 [/^You were away for\s*$/,function(){return 'غبت لمدة '}],
 [/^(\d+) (minute|minutes|hour|hours|day|days)$/,function(m){var u={minute:'دقيقة',minutes:'دقيقة',hour:'ساعة',hours:'ساعة',day:'يوم',days:'يوماً'}[m[2]];return m[1]+' '+u}],
 [/^\. Your country waited for you, on day (\d+)\.$/,function(m){return '. بلدك كان بانتظارك، في اليوم '+m[1]+'.'}],
 [/^Battle lost at (.+)$/,function(m){return 'خسارة معركة في '+nameAr(m[1])}],
 [/^Battle won at (.+)$/,function(m){return 'فوز في معركة في '+nameAr(m[1])}],
 [/^Message from (.+)$/,function(m){return 'رسالة من '+nameAr(m[1])}],
 [/^Open the inbox$/,function(){return 'افتح البريد'}],
 [/^Start a research$/,function(){return 'ابدأ بحثاً'}],
 [/^Your lab is idle$/,function(){return 'مختبرك متوقف'}],
 [/^Nothing is being built$/,function(){return 'لا يُبنى شيء حالياً'}],
 [/^(\d+) unread messages?$/,function(m){return m[1]+' رسائل غير مقروءة'}],
 [/^Open Build, Power: build ([\d٠-٩]+) Thermal Power Plants\.$/,function(m){return 'افتح البناء، الطاقة: ابنِ '+m[1]+' محطات طاقة حرارية.'}],
 [/^(.+), day ([\d٠-٩]+)( \(.+\))?$/,function(m){return nameAr(m[1])+'، اليوم '+m[2]+(m[3]||'')}],
 [/^(.+) \u00b7 (.+)$/,function(m){var a=tu(m[1])||nm(m[1]),b=tu(m[2]);return a?a+' \u00b7 '+(b||m[2]):null}],
 [/^Embassy: (\d+) days left$/,function(m){return '\u0627\u0644\u0633\u0641\u0627\u0631\u0629: \u2066'+m[1]+'\u2069 \u064a\u0648\u0645\u0627\u064b \u0645\u062a\u0628\u0642\u064a\u0629'}],
 [/^(\d+) days left$/,function(m){return '\u2066'+m[1]+'\u2069 \u064a\u0648\u0645 \u0645\u062a\u0628\u0642\u064d'}],
 [/^Trade with (.+)$/,function(m){var a=nm(m[1]);return a?'\u0627\u0644\u062a\u062c\u0627\u0631\u0629 \u0645\u0639 '+a:null}],
 [/^(friendship|neutrality|hostility) \((\d+)\)$/,function(m){return {friendship:'\u0635\u062f\u0627\u0642\u0629',neutrality:'\u062d\u064a\u0627\u062f',hostility:'\u0639\u062f\u0627\u0621'}[m[1]]+' (\u2066'+m[2]+'\u2069)'}],
 [/^[A-Z][A-Za-z'\u2019.-]+ [A-Z][A-Za-z'\u2019.-]+(?: [A-Z][A-Za-z'\u2019.-]+)?$/,function(m){return l4name(m[0])}],
 [/^"(.+)"$/,function(m){var q=tu(m[1]);return q?'«'+q+'»':null}],
 [/^\s*· (.+)$/,function(m){var q=tu(m[1]);return q?'· '+q:null}],
 [/^(President|Prime Minister|Chancellor|Premier|Sovereign) (.+)$/,function(m){var q=tu(m[1]);return q?q+' '+(l4name(m[2])||m[2]):null}],
 [/^Welcome, (.+)$/,function(m){return 'أهلاً، '+(m[1]==='Commander'?'أيها القائد':m[1])}],
[/^(أهلاً|مرحباً)[,،] Commander$/,function(m){return m[1]+'، أيها القائد'}],
 [/^\(([^()]+)\)\. (.+)$/,function(m){var a=tu(m[1]),b=tu(m[2]);return a&&b?'('+a+'). '+b:null}],
 [/^(?:\(([^)]+)\)\. )?Population ([\d.,kKMB]+), (a large army for its size|a small army|a modest army|an elite army|a strong army|a token army)(?:, resources: (.+))?\. Little industry to start\. Build power, lumber and factories first\.$/,function(m){var A={'a large army for its size':'جيش كبير بالنسبة لحجمها','a small army':'جيش صغير','a modest army':'جيش متواضع','an elite army':'جيش نخبة','a strong army':'جيش قوي','a token army':'جيش رمزي'}[m[3]];var rs=m[4]?'، الموارد: '+m[4].split(', ').map(nm).join('، '):'';var cl=m[1]?'('+(nm(m[1])||m[1])+'). ':'';return cl+'السكان \u2066'+m[2]+'\u2069، '+A+rs+'. صناعة قليلة في البداية. ابنِ الكهرباء والأخشاب والمصانع أولاً.'}],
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
 [/^(\d+) d left [·\u00b7] (\d+)%$/,function(m){return 'متبقي '+m[1]+' يوم · '+m[2]+'%'}],
 [/^Not enough (.+) \(need (.+), have (.+)\)(?:\. Not enough .+)?$/,function(m){return 'لا يوجد ما يكفي من '+(m[1]==='coins'?'العملات':nm(m[1]))+' (المطلوب '+m[2]+'، المتاح '+m[3]+')'}],
 [/^Tax rate (\d+)% \(tax income x([\d.]+)\)$/,function(m){return 'معدل الضريبة '+m[1]+'% (دخل الضرائب ×'+m[2]+')'}],
 [/^Tax collected per day$/,function(){return 'الضرائب المحصلة يومياً'}],
 [/^Net income per day \(after all costs\)$/,function(){return 'صافي الدخل اليومي (بعد كل التكاليف)'}],
 [/^Declare war on (.+)$/,function(m){return 'إعلان الحرب على '+nm(m[1])}],
 [/^We have not dealt with you before\. Show us what kind of neighbour you will be\.$/,function(){return 'لم نتعامل معكم من قبل. أرونا أي نوع من الجيران ستكونون.'}],
 [/^We have heard good things about you\. Let us get to know each other\.$/,function(){return 'سمعنا عنكم كلاماً طيباً. دعونا نتعارف.'}],
 [/^Friendly states:$/,function(){return 'دول صديقة:'}],
 [/^We remember the war\. Do not expect warm words from us yet\.$/,function(){return 'نتذكر الحرب. لا تتوقعوا منا كلمات دافئة بعد.'}],
 [/^We have not dealt with you before\. Let us see what kind of partner you will be\.$/,function(){return 'لم نتعامل معكم من قبل. لنرَ أي نوع من الشركاء ستكونون.'}],
 [/^Research: (.+)$/,function(m){return 'بحث: '+m[1]}],
 [/^Aid received from (.+)$/,function(m){return 'وصلت مساعدة من '+m[1]}],
 [/^Other income and modifiers$/,function(){return 'دخل آخر وتعديلات'}],
 [/^Army upkeep$/,function(){return 'تكلفة الجيش'}],
 [/^Debt interest$/,function(){return 'فوائد الدين'}],
 [/^Need (.+)$/,function(m){return 'تحتاج '+m[1]}],
 [/^Tax rate (\d+)% \(tax income x([\d.]+)\)$/,function(m){return 'معدل الضريبة '+m[1]+'% (دخل الضرائب ×'+m[2]+')'}],
 [/^Country under threat$/,function(){return 'دولة تحت التهديد'}],
 [/^Russia masses troops on your border\. Allies send aid, but your factories and power grid are under pressure\.$/,function(){return 'روسيا تحشد قواتها على حدودكم. الحلفاء يرسلون المساعدات، لكن مصانعكم وشبكة الكهرباء تحت الضغط.'}],
 [/^Next, people need food\. Build (\d+) Farms the same way\.$/,function(m){return 'بعد ذلك، يحتاج الناس إلى الغذاء. ابنوا '+m[1]+' مزارع بالطريقة نفسها.'}],
 [/^Open Build, Power: build ([\d٠-٩]+) Thermal Power Plants\.$/,function(m){return 'افتح البناء، الطاقة: ابنِ '+m[1]+' محطات طاقة حرارية.'}],
 [/^Electricity deficit: ([\d.,]+)$/,function(m){return 'عجز الكهرباء: '+m[1]}],
 [/^Electricity surplus: (-?[\d.,]+)$/,function(m){return 'فائض الكهرباء: '+m[1]}],
 [/^Delivery:$/,function(){return 'التسليم:'}],
 [/^Your stock of (.+):$/,function(m){return 'مخزونك من '+nm(m[1])+':'}],
 [/^(.+) \u2192 (.+) after delivery$/,function(m){return m[1]+' \u2190 '+m[2]+' بعد التسليم'}],
 [/^Lab (\d): idle$/,function(m){return 'المختبر '+m[1]+': متاح'}],
 [/^Lab (\d): busy, (.+) \((\d+) d\.\)$/,function(m){var q=tu(m[2]);return 'المختبر '+m[1]+': مشغول، '+(q&&q.trim()||m[2])+' ('+m[3]+' يوم)'}],
 [/^Lab 2 opens after 8 different cards \((\d)\/8\)$/,function(m){return 'المختبر الثاني يفتح بعد 8 بطاقات مختلفة ('+m[1]+'/8)'}],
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

function thead(t){if(!/^(Branch b|B)onus /.test(t)||t.indexOf(' \u00b7 ')<0)return null;
 return t.split(' \u00b7 ').map(function(p){var m;
  if((m=/^(?:Branch b|B)onus \+(\d+)%$/.exec(p)))return (/^Branch/.test(p)?'مكافأة الفرع +':'المكافأة +')+m[1]+'%';
  if((m=/^Labs (\d)\/(\d)( \(2nd lab after 8 researches\))?$/.exec(p)))return 'المختبرات '+m[1]+'/'+m[2]+(m[3]?' (المختبر الثاني بعد 8 أبحاث)':'');
  if((m=/^Labs busy: (\d) of (\d)$/.exec(p)))return 'المختبرات المشغولة: '+m[1]+' من '+m[2];
  if((m=/^Lab 2 opens after 8 different cards \((\d)\/8\)$/.exec(p)))return 'المختبر الثاني يفتح بعد 8 بطاقات مختلفة ('+m[1]+'/8)';
  if((m=/^Labs at half speed: power shortage$/.exec(p)))return 'المختبرات بنصف السرعة: نقص الكهرباء';
  if((m=/^Contracts (\d+) \(-(\d+)% time\)$/.exec(p)))return 'العقود '+m[1]+' (\u2212'+m[2]+'% من الوقت)';
  return p}).join(' \u00b7 ')}
function tlabs(t){if(!/^Lab [12]/.test(t)||t.indexOf(' | ')<0)return null;
 return t.split(' | ').map(function(p){var m;
  if((m=/^Lab ([12]):? idle$/.exec(p)))return 'المختبر '+m[1]+': فارغ';
  if((m=/^Lab ([12]): (.+) \((\d+) d\.\)$/.exec(p))){var nm=tu(m[2]);return 'المختبر '+m[1]+': '+(nm&&nm.trim()||m[2])+' ('+m[3]+' يوم)'}
  if((m=/^Lab 2 opens after 8 different cards \((\d)\/8\)$/.exec(p)))return 'المختبر الثاني يفتح بعد 8 بطاقات مختلفة ('+m[1]+'/8)';
  if((m=/^Contracts: (\d+) \(-(\d+)% time\)$/.exec(p)))return 'العقود: '+m[1]+' (\u2212'+m[2]+'% من الوقت)';
  return p}).join(' | ')}
function tu(s){var t=s.trim();if(!t)return null;
 if(t.charAt(0)==='\u2022'){var q=tu(t.slice(1).trim());return q?s.replace(t,'\u2022 '+q.trim()):null}var dl=/^(\d+) d left \S (\d+)%$/.exec(t);if(dl)return s.replace(t,'متبقي '+dl[1]+' يوم · '+dl[2]+'%');var r=ROLE[t]||EXTRA[t]||(G.AR4&&AR4.s&&AR4.s[t])||tseg(t)||thead(t)||tlabs(t)||ttpl(t);
 if(!r){var RA=RULES.concat(SEG);for(var i=0;i<RA.length;i++){var m=RA[i][0].exec(t);if(m){var q=RA[i][1](m);if(q){r=q;break}}}}
 if(!r&&/[\d\u0660-\u0669\u06f0-\u06f9]{1,2} (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) [\d\u0660-\u0669]{4}/.test(t)){var MA={Jan:'يناير',Feb:'فبراير',Mar:'مارس',Apr:'أبريل',May:'مايو',Jun:'يونيو',Jul:'يوليو',Aug:'أغسطس',Sep:'سبتمبر',Oct:'أكتوبر',Nov:'نوفمبر',Dec:'ديسمبر'};r=t.replace(/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b/,function(x){return MA[x]});var pi=r.indexOf(' \u00b7 ');if(pi>0){var pq=tu(r.slice(0,pi));if(pq)r=pq.trim()+r.slice(pi)}}
 if((!r||r===t)&&G.NX51)r=G.NX51(t)||r;
 if(!r&&t.length>30&&/[.!?] [A-Z]/.test(t)){var ps=t.split(/(?<=[.!?]) (?=[A-Z])/),outp=[],okp=true;for(var pi=0;pi<ps.length&&okp;pi++){var q2=tu(ps[pi]);if(q2)outp.push(q2.trim());else okp=false}if(okp&&outp.length>1)r=outp.join(' ')}
 if(!r&&!/[.!?:]$/.test(t)&&t.length>12){var qq=tu(t+'.');if(qq)r=qq.trim().replace(/\.$/,'')}
 if(r&&/^Day [\d\u0660-\u0669]/.test(r))r=r.replace(/^Day /,'يوم ');
 if(r&&/[\u0600-\u06ff]/.test(r)&&/[A-Za-z]{4}/.test(r))r=cnames(r);
 if(r&&G.CAP51&&/ \u00b7 /.test(r)&&/[\u0600-\u06ff]/.test(r)){r=r.replace(/ \u00b7 ([A-Za-z' ]+)$/,function(x,c){return G.CAP51[c]?' \u00b7 '+G.CAP51[c]:x})}
 if(!r&&/^[\u0600-\u06ff]/.test(t)&&/\b(concrete|rubber|water|salt|rare earths?)\b/.test(t)){var RW={concrete:'الخرسانة',rubber:'المطاط',water:'المياه',salt:'الملح','rare earth':'المعادن النادرة','rare earths':'المعادن النادرة'};r=t.replace(/\b(concrete|rubber|water|salt|rare earths?)\b/g,function(x){return RW[x]})}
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
if(isAr()){setTimeout(apply,0);setTimeout(function(){try{ustart()}catch(e){}},0);document.addEventListener('DOMContentLoaded',function(){try{if(isAr())ustart()}catch(e){}});window.addEventListener('load',function(){try{if(isAr())ustart()}catch(e){}})}
G.AR4cov=function(){var EV=V('EVENTS')||[],n=0,m=0;EV.forEach(function(e){var o0=e._en||{title:e.title,text:e.text,opts:e.opts,adv:e.adv||{}};var L=[o0.title,o0.text];(o0.opts||[]).forEach(function(o){L.push(o.t);if(o.log)L.push(o.log)});Object.keys(o0.adv||{}).forEach(function(k){L.push(o0.adv[k])});L.forEach(function(s){n++;if(!(G.AR4&&AR4.s&&AR4.s[s]))m++})});return{total:n,missing:m}};
})();
