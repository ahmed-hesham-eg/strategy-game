/* lane4/ar4.js: Arabic text for the long game texts (events: titles, texts, choices, results, adviser lines).
   Data: ar4_data.js (AR4.s = {english: arabic}). English stays the default; Arabic only when Settings language is Arabic.
   Text only: it swaps strings inside the event data and token names, no layout change. */
(function(){
'use strict';
var G=window;
function V(n){try{return (0,eval)(n)}catch(e){return undefined}}
function isAr(){return !!(G.PREF22&&G.PREF22.lang==='ar')}
var NM=null;
var ALIAS51={'w. sahara':'الصحراء الغربية','s. sudan':'جنوب السودان','palestine':'فلسطين','taiwan':'تايوان','somaliland':'أرض الصومال','kosovo':'كوسوفو','french guiana':'غويانا الفرنسية','n. cyprus':'شمال قبرص','siachen glacier':'نهر سياتشين الجليدي'};
function names(){
 if(NM)return NM;NM=Object.assign({},ALIAS51);
 try{var cd=V('CD'),dn=new Intl.DisplayNames(['ar'],{type:'region'});
  for(var i in cd){var a2=G.AR22&&G.AR22.I3&&G.AR22.I3[i];if(!a2)continue;try{var ar=dn.of(a2);if(ar&&ar!==a2)NM[cd[i].name.toLowerCase()]=ar}catch(e2){}}}catch(e){}
 try{var SN=V('SHORTN'),NF=V('NAMEFIX');for(var i5 in cd){var c5=cd[i5],n5=NM[c5.name.toLowerCase()];if(!n5)continue;
  if(SN&&SN[i5])NM[String(SN[i5]).toLowerCase()]=n5;
  var mn=c5.m&&c5.m.n;if(mn){NM[String(mn).toLowerCase()]=n5;if(NF&&NF[mn])NM[String(NF[mn]).toLowerCase()]=n5}}}catch(e){}
 return NM}
function nameAr(v){
 var s=String(v==null?'':v),l=s.toLowerCase();if(ALIAS51[l])return ALIAS51[l];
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
var EXTRA={"isle of man":"جزيرة مان",'rare earths':'المعادن النادرة','neighbours':'الجيران','No direct effect':'لا تأثير مباشر','Opens the trade screen':'يفتح شاشة التجارة'};
var CAPAR={"Tripoli": "طرابلس", "Algiers": "الجزائر العاصمة", "Rabat": "الرباط", "Tunis": "تونس", "Khartoum": "الخرطوم", "N'Djamena": "إنجامينا", "Niamey": "نيامي", "Bamako": "باماكو", "Abuja": "أبوجا", "Addis Ababa": "أديس أبابا", "Mogadishu": "مقديشو", "Nairobi": "نيروبي", "Pretoria": "بريتوريا", "Kinshasa": "كينشاسا", "Luanda": "لواندا", "Dodoma": "دودوما", "Accra": "أكرا", "Yaounde": "ياوندي", "Bangui": "بانغي", "Juba": "جوبا", "Warsaw": "وارسو", "Kyiv": "كييف", "Tehran": "طهران", "Baghdad": "بغداد", "Jerusalem": "القدس", "Damascus": "دمشق", "Amman": "عمّان", "Abu Dhabi": "أبوظبي", "Muscat": "مسقط", "Sanaa": "صنعاء", "Beirut": "بيروت", "Islamabad": "إسلام آباد", "Kabul": "كابول", "Astana": "أستانا", "Pyongyang": "بيونغ يانغ", "Bangkok": "بانكوك", "Hanoi": "هانوي", "Manila": "مانيلا", "Kuala Lumpur": "كوالالمبور", "Wellington": "ويلينغتون", "Buenos Aires": "بوينس آيرس", "Santiago": "سانتياغو", "Bogota": "بوغوتا", "Lima": "ليما", "Caracas": "كاراكاس", "La Paz": "لاباز", "Havana": "هافانا", "Stockholm": "ستوكهولم", "Oslo": "أوسلو", "Helsinki": "هلسنكي", "Athens": "أثينا", "Bucharest": "بوخارست", "Minsk": "مينسك", "Tashkent": "طشقند", "Ulaanbaatar": "أولان باتور", "Naypyidaw": "نايبيداو", "Dhaka": "دكا", "Harare": "هراري", "Lusaka": "لوساكا", "Port Vila": "بورت فيلا", "Montevideo": "مونتيفيديو", "Palikir": "باليكير", "Majuro": "ماجورو", "Saipan": "سايبان", "Charlotte Amalie": "شارلوت أمالي", "Hagatna": "هاغاتنا", "Pago Pago": "باغو باغو", "San Juan": "سان خوان", "King Edward Point": "كينغ إدوارد بوينت", "Diego Garcia": "دييغو غارسيا", "Jamestown": "جيمستاون", "Adamstown": "آدامزتاون", "The Valley": "ذا فالي", "Stanley": "ستانلي", "George Town": "جورج تاون", "Hamilton": "هاميلتون", "Road Town": "رود تاون", "Cockburn Town": "كوكبيرن تاون", "Plymouth": "بلايموث", "Saint Helier": "سان هيلير", "Saint Peter Port": "سان بيتر بورت", "Douglas": "دوغلاس", "Kampala": "كمبالا", "Ashgabat": "عشق آباد", "Port of Spain": "بورت أوف سبين", "Nukualofa": "نوكو ألوفا", "Lome": "لومي", "Dili": "ديلي", "Dushanbe": "دوشانبي", "Taipei": "تايبيه", "Bern": "برن", "Mbabane": "مبابان", "Paramaribo": "باراماريبو", "Sri Jayawardenepura Kotte": "سري جايواردنابورا كوتي", "Hargeisa": "هرجيسا", "Honiara": "هونيارا", "Bratislava": "براتيسلافا", "Ljubljana": "ليوبليانا", "Freetown": "فريتاون", "Victoria": "فيكتوريا", "Belgrade": "بلغراد", "Dakar": "داكار", "Sao Tome": "ساو تومي", "Apia": "أبيا", "Kingstown": "كينغستاون", "Castries": "كاستريس", "Basseterre": "باستير", "Kigali": "كيغالي", "Doha": "الدوحة", "Lisbon": "لشبونة", "Asuncion": "أسونسيون", "Port Moresby": "بورت موريسبي", "Panama City": "مدينة بنما", "Ngerulmud": "نغيرولمود", "Managua": "ماناغوا", "Alofi": "ألوفي", "Avarua": "أفاروا", "Oranjestad": "أورانجستاد", "Willemstad": "فيلمستاد", "Kathmandu": "كاتماندو", "Yaren": "يارين", "Windhoek": "ويندهوك", "Maputo": "مابوتو", "Laayoune": "العيون", "Podgorica": "بودغوريتسا", "Chisinau": "كيشيناو", "Port Louis": "بورت لويس", "Nouakchott": "نواكشوط", "Valletta": "فاليتا", "Male": "ماليه", "Lilongwe": "ليلونغوي", "Antananarivo": "أنتاناناريفو", "Skopje": "سكوبيا", "Vilnius": "فيلنيوس", "Vaduz": "فادوز", "Monrovia": "مونروفيا", "Maseru": "ماسيرو", "Riga": "ريغا", "Vientiane": "فيينتيان", "Bishkek": "بيشكيك", "Kuwait City": "مدينة الكويت", "Pristina": "بريشتينا", "Tarawa": "تاراوا", "Kingston": "كينغستون", "Ramallah": "رام الله", "Dublin": "دبلن", "Reykjavik": "ريكيافيك", "Budapest": "بودابست", "Tegucigalpa": "تيغوسيغالبا", "Port-au-Prince": "بورت أو برنس", "Georgetown": "جورجتاون", "Bissau": "بيساو", "Conakry": "كوناكري", "Guatemala City": "مدينة غواتيمالا", "Saint George's": "سانت جورجز", "Tbilisi": "تبليسي", "Banjul": "بانجول", "Libreville": "ليبرفيل", "Cayenne": "كايين", "Saint-Pierre": "سان بيير", "Mata-Utu": "ماتا أوتو", "Marigot": "ماريغو", "Gustavia": "غوستافيا", "Papeete": "بابيتي", "Noumea": "نوميا", "Port-aux-Francais": "بور أو فرانسيه", "Mariehamn": "ماريهامن", "Suva": "سوفا", "Tallinn": "تالين", "Asmara": "أسمرة", "Malabo": "مالابو", "San Salvador": "سان سلفادور", "Quito": "كيتو", "Santo Domingo": "سانتو دومينغو", "Roseau": "روسو", "Nuuk": "نوك", "Torshavn": "تورشافن", "Copenhagen": "كوبنهاغن", "Prague": "براغ", "North Nicosia": "شمال نيقوسيا", "Nicosia": "نيقوسيا", "Zagreb": "زغرب", "Yamoussoukro": "ياموسوكرو", "San Jose": "سان خوسيه", "Brazzaville": "برازافيل", "Moroni": "موروني", "Praia": "برايا", "Phnom Penh": "بنوم بنه", "Gitega": "جيتيغا", "Ouagadougou": "واغادوغو", "Sofia": "صوفيا", "Bandar Seri Begawan": "بندر سري بغاوان", "Gaborone": "غابورون", "Sarajevo": "سراييفو", "Thimphu": "تيمفو", "Porto-Novo": "بورتو نوفو", "Belmopan": "بلموبان", "Brussels": "بروكسل", "Bridgetown": "بريدج تاون", "Manama": "المنامة", "Nassau": "ناسو", "Baku": "باكو", "Vienna": "فيينا", "West Island": "ويست آيلاند", "Heard Island": "جزيرة هيرد", "Ashmore Reef": "جزيرة أشمور", "Yerevan": "يريفان", "Saint John's": "سانت جونز", "Andorra la Vella": "أندورا لا فيلا", "Tirana": "تيرانا", "Siachen": "سياتشن", "Philipsburg": "فيليبسبورغ"};
function nm(x){var l=String(x).toLowerCase();return EXTRA[l]||CAPAR[x]||(G.AR4&&AR4.s&&AR4.s[x])||nameAr(x)}
function sg(x){return '\u0001'+String(x).replace('-','\u2212')+'\u0002'}
function setTx(n,rr){if(!n||rr==null)return;if(rr.indexOf('\u0001')<0){n.nodeValue=rr;return}var p=n.parentNode;if(!p){n.nodeValue=rr.replace(/[\u0001\u0002]/g,'');return}var parts=rr.split(/(\u0001[^\u0002]*\u0002)/),frag=document.createDocumentFragment();parts.forEach(function(pt){if(!pt)return;if(pt.charCodeAt(0)===1){var sp=document.createElement('span');sp.setAttribute('dir','ltr');sp.style.unicodeBidi='isolate';sp.textContent=pt.slice(1,-1);frag.appendChild(sp)}else frag.appendChild(document.createTextNode(pt))});p.replaceChild(frag,n)}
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
function ru(x){x=String(x).trim();if(x==='coins')return 'عملة';var R={concrete:'الخرسانة',wood:'الخشب',iron:'الحديد',oil:'النفط',coal:'الفحم',steel:'الصلب',rubber:'المطاط',water:'المياه',salt:'الملح',food:'الغذاء',gold:'الذهب',copper:'النحاس',stone:'الحجر',sand:'الرمل',uranium:'اليورانيوم',gas:'الغاز',silver:'الفضة',sulfur:'الكبريت',wheat:'القمح',cotton:'القطن',lumber:'الأخشاب',bricks:'الطوب',cement:'الإسمنت',glass:'الزجاج',fuel:'الوقود',electronics:'الإلكترونيات','rare earths':'المعادن النادرة'};if(R[x.toLowerCase()])return R[x.toLowerCase()];var q=tu(x.charAt(0).toUpperCase()+x.slice(1));return q?q.trim():x}
function mx(x){x=String(x).replace(/[\u2066-\u2069]/g,'');if(/^[\d.,%\-+ kKM]+$/.test(x))return x;var q=nm(x);if(q===x&&/[A-Za-z]/.test(x)){var t2=tu(x);if(t2)return t2.trim()}return q}
function pr2(x){var p=x.split(' and '),best=null;for(var i=1;i<p.length;i++){var A=p.slice(0,i).join(' and '),B=p.slice(i).join(' and ');var a=nm(A),b2=nm(B);if(a&&b2&&!/[A-Za-z]{3,}/.test(a+b2))return a+' و'+b2;best=best||(a||A)+' و'+(b2||B)}return best||x}
var RULES=[
 [/^(.+), skill (\d) of 5$/,function(m){return m[1]+'، المهارة \u2066'+m[2]+'\u2069 من \u20665\u2069'}],
 [/^Hire \((?:cost )?(.+)\)$/,function(m){return 'عيّن (\u2066'+m[1]+'\u2069)'}],
 [/^Start \((.+)\)$/,function(m){return 'ابدأ (\u2066'+m[1]+'\u2069)'}],
 [/^Meet \((.+)\)$/,function(m){return 'لقاء (\u2066'+m[1]+'\u2069)'}],
 [/^#(\d+) of (\d+)$/,function(m){return 'المرتبة \u2066'+m[1]+'\u2069 من \u2066'+m[2]+'\u2069'}],
 [/^We spend (.+) more than we earn each day\. Cut spending or raise taxes\.$/,function(m){return 'ننفق \u2066'+m[1]+'\u2069 أكثر مما نكسب كل يوم. خفّض الإنفاق أو ارفع الضرائب.'}],
 [/^Income is \+(.+) a day\. Keep about (.+) in reserve\.$/,function(m){return 'الدخل '+sg('+'+m[1])+' في اليوم. احتفظ بنحو \u2066'+m[2]+'\u2069 كاحتياطي.'}],
 [/^Food lasts about (\d+) days\.$/,function(m){return 'يكفي الغذاء نحو \u2066'+m[1]+'\u2069 أيام.'}],
 [/^(.+) is the biggest cold neighbour\. Army (.+) against your (.+)\.$/,function(m){return 'أكبر جار بارد: \u2066'+nm(m[1])+'\u2069. الجيش \u2066'+(m[2]==='unknown'?'غير معروف':m[2])+'\u2069 مقابل \u2066'+m[3]+'\u2069 لديك.'}],
 [/^Raise relations with (.+) \((\d+)%\)\. An embassy is within reach\.$/,function(m){return 'ارفع العلاقات مع \u2066'+nm(m[1])+'\u2069 (\u2066'+m[2]+'\u2069%). السفارة في المتناول.'}],
 [/^Borrow (.+) coins$/,function(m){return 'اقترض \u2066'+m[1]+'\u2069 عملة'}],
 [/^Repay (.+)$/,function(m){return 'سداد \u2066'+m[1]+'\u2069'}],
 [/^Print money \(\+(.+) coins now, the amount grows with your economy; inflation \+([\d.]+)\)$/,function(m){return 'طباعة النقود ('+sg('+'+m[1])+' عملة الآن، يكبر المبلغ مع اقتصادك؛ تضخم '+sg('+'+m[2])+')'}],
 [/^Run ads (.+)$/,function(m){return 'إعلانات \u2066'+m[1]+'\u2069'}],
 [/^Propose sanctions on a rival \((.+)\)$/,function(m){return 'اقترح عقوبات على منافس (\u2066'+m[1]+'\u2069)'}],
 [/^Emergency fund relief (.+)$/,function(m){return 'إغاثة من صندوق الطوارئ \u2066'+m[1]+'\u2069'}],
 [/^Vaccine program (.+)$/,function(m){return 'برنامج لقاحات \u2066'+m[1]+'\u2069'}],
 [/^Propaganda at home \((.+)\)$/,function(m){return 'دعاية في الداخل (\u2066'+m[1]+'\u2069)'}],
 [/^Propaganda abroad \((.+)\)$/,function(m){return 'دعاية في الخارج (\u2066'+m[1]+'\u2069)'}],
 [/^(\d+) trade partners$/,function(m){return '\u2066'+m[1]+'\u2069 شركاء تجارة'}],
[/^The war with (.+) is cooling down$/,function(m){return '\u0627\u0644\u062d\u0631\u0628 \u0645\u0639 '+nm(m[1])+' \u062a\u0641\u062a\u0631'}],
[/^(.+)\. Open it to decide\.$/,function(m){var q=tu(m[1]);return (q?q.trim():m[1])+'. \u0627\u0641\u062a\u062d\u0647\u0627 \u0644\u062a\u0642\u0631\u0631.'}],
[/^(.+)\. Tap this bar or open the Inbox\.$/,function(m){var q=tu(m[1]);return (q?q.trim():m[1])+'. \u0627\u0636\u063a\u0637 \u0647\u0630\u0627 \u0627\u0644\u0634\u0631\u064a\u0637 \u0623\u0648 \u0627\u0641\u062a\u062d \u0627\u0644\u0628\u0631\u064a\u062f.'}],
[/^A trade dispute with (.+)$/,function(m){return '\u0646\u0632\u0627\u0639 \u062a\u062c\u0627\u0631\u064a \u0645\u0639 '+nm(m[1])}],
[/^The reckoning with (.+)$/,function(m){return '\u062a\u0633\u0648\u064a\u0629 \u0627\u0644\u062d\u0633\u0627\u0628 \u0645\u0639 '+nm(m[1])}],
[/^IN PROGRESS: (\d+) d$/,function(m){return 'قيد التنفيذ: \u2066'+m[1]+'\u2069 يوم'}],
[/^(.+) cut trade with (.+) after the border incident\.$/,function(m){return nm(m[1])+' قطعت التجارة مع '+nm(m[2])+' بعد الحادث الحدودي.'}],
[/^Peace with (.+) \((truce|they pay tribute|reparations paid|territory taken|you lost and paid (.+) coins|they asked for a truce|it faded out with no fighting)\)\.?$/,function(m){var h=m[2],ha=m[3]?'خسرتَ ودفعتَ \u2066'+m[3]+'\u2069 عملة':({'truce':'هدنة','they pay tribute':'دفعوا جزية','reparations paid':'دُفعت تعويضات','territory taken':'أُخذت أرض','they asked for a truce':'طلبوا هدنة','it faded out with no fighting':'تلاشت الحرب دون قتال'})[h];return 'سلام مع '+nm(m[1])+' ('+ha+')'}],
[/^New mail: (.+)$/,function(m){var q=tu(m[1]);return q?'بريد جديد: '+q.trim():null}],
[/^Decision expired: (.+)$/,function(m){var q=tu(m[1]);return q?'انتهت مهلة القرار: '+q.trim():null}],
[/^(.+) sought protection\.$/,function(m){return nm(m[1])+' طلبت الحماية.'}],
[/^A coalition against (.+), which is seen as a threat to the region\.$/,function(m){return 'تحالف ضد '+nm(m[1])+' لأنها تُعدّ تهديدًا للمنطقة.'}],
[/^(.+) boycotts (.+) because it keeps fighting wars\.$/,function(m){return nm(m[1])+' تقاطع '+nm(m[2])+' لأنها تواصل خوض الحروب.'}],
[/^Ultimatum refused\.$/,function(){return 'رُفض الإنذار.'}],
[/^Defends an ally\.$/,function(){return 'تدافع عن حليف.'}],
[/^(Strait of Hormuz|Suez Canal): open again\.$/,function(m){return (m[1]==='Suez Canal'?'قناة السويس':'مضيق هرمز')+': عادت مفتوحة.'}],
[/^(Strait of Hormuz|Suez Canal): (.+) is at war and searches ships\. Shipping costs rise\.$/,function(m){return (m[1]==='Suez Canal'?'قناة السويس':'مضيق هرمز')+': '+nm(m[2])+' في حالة حرب وتفتش السفن. ترتفع تكاليف الشحن.'}],
[/^The (\w+) deal between (.+?) ended on schedule\.$/,function(m){var r=ru(m[1].toLowerCase())||m[1];return 'انتهت صفقة '+(String(r).trim())+' بين '+pr2(m[2])+' في موعدها.'}],
[/^The embargo between (.+) ended on schedule\.$/,function(m){return 'انتهى الحظر بين '+pr2(m[1])+' في موعده.'}],
[/^UN vote on (.+?): (Failed|Passed|Vetoed by) ?(.*)$/,function(m){var h='تصويت الأمم المتحدة على '+nm(m[1])+': ';var r=m[3],x;if(m[2]==='Failed'){x=/^\((\d+) yes, needed (\d+)\)\.?$/.exec(r);return h+'لم يُقرّ ('+(x?'\u2066'+x[1]+'\u2069 نعم، المطلوب \u2066'+x[2]+'\u2069':r)+').'}if(m[2]==='Passed'){x=/^\((\d+) yes\)\. Sanctions on (.+) for (\d+) days\.$/.exec(r);return h+(x?'أُقرّ (\u2066'+x[1]+'\u2069 نعم). عقوبات على '+nm(x[2])+' لمدة '+ard(x[3])+'.':'أُقرّ.')}x=/^(.+?)\. (.+) protects its partner\.$/.exec(r);return h+(x?'نقض '+nm(x[1])+' القرار. '+nm(x[2])+' تحمي شريكها.':'نقض القرار.')}],
[/^(Drought|Flood|Earthquake|Wildfire|Outbreak|Election won|Election lost|Foreign sabotage|UN resolution passed|UN resolution failed|UN sanctions|UN Security Council)\.?$/,function(m){return ({'Drought':'جفاف','Flood':'فيضان','Earthquake':'زلزال','Wildfire':'حرائق غابات','Outbreak':'تفشٍّ لمرض','Election won':'فزتَ في الانتخابات','Election lost':'خسرتَ الانتخابات','Foreign sabotage':'تخريب أجنبي','UN resolution passed':'أقرّت الأمم المتحدة القرار','UN resolution failed':'فشل قرار الأمم المتحدة','UN sanctions':'عقوبات الأمم المتحدة','UN Security Council':'مجلس الأمن'})[m[1]]+'.'}],
[/^Act (\d): (.+)$/,function(m){var a=G.P3S&&P3S.AR&&P3S.AR.acts&&P3S.AR.acts[m[1]];return 'الفصل '+m[1]+': '+((a&&a.name)||m[2])}],
[/^War report: (VICTORY|DEFEAT|DRAW) against (.+)$/,function(m){return 'تقرير الحرب: '+({VICTORY:'نصر',DEFEAT:'هزيمة',DRAW:'تعادل'})[m[1]]+' ضد '+nm(m[2])}],
[/^Result: (.+)\. The war lasted (\d+) days with (\d+) battles \((\d+) won\)\. Front at the end: (\d+)%\.$/,function(m){var h=m[1],x=/^you lost and paid (.+) coins$/.exec(h);var ha=x?'خسرتَ ودفعتَ \u2066'+x[1]+'\u2069 عملة':({'ceasefire':'وقف إطلاق النار','they pay tribute':'دفعوا جزية','reparations paid':'دُفعت تعويضات','territory taken':'أُخذت أرض','they asked for a ceasefire':'طلبوا وقف إطلاق النار','it faded out with no fighting':'تلاشت الحرب دون قتال'})[h]||h;return 'النتيجة: '+ha+'. استمرت الحرب '+ard(m[2])+' وخاضت \u2066'+m[3]+'\u2069 معارك (فاز منها \u2066'+m[4]+'\u2069). الجبهة في النهاية: \u2066'+m[5]+'%\u2069.'}],
/* lane1 treaty, stance, achievements, misc */
[/^\s*Holds:\s*$/,function(){return 'تملك:'}],
[/^\s*Army:\s*$/,function(){return 'الجيش:'}],
[/^\s*People:\s*$/,function(){return 'السكان:'}],
[/^\s*Relations:\s*$/,function(){return 'العلاقات:'}],
[/^\s*\(Send spies or raise your spy network to level 2 to see it\.\)\s*$/,function(){return '(أرسل جواسيس أو ارفع شبكة التجسس إلى المستوى 2 لتراه.)'}],
[/^\s*\((Much weaker than you|Weaker than you|About equal|Stronger than you|Far stronger than you)\)\s*$/,function(m){return '('+({'Much weaker than you':'أضعف منك بكثير','Weaker than you':'أضعف منك','About equal':'متكافئ تقريباً','Stronger than you':'أقوى منك','Far stronger than you':'أقوى منك بكثير'})[m[1]]+')'}],
[/^\s*(-?\d+)% \((Very friendly|Friendly|Neutral|Tense|Hostile)\)\s*$/,function(m){return '\u2066'+m[1]+'%\u2069 ('+({'Very friendly':'ودي جداً',Friendly:'ودي',Neutral:'محايد',Tense:'متوتر',Hostile:'عدائي'})[m[2]]+')'}],
[/^\s*(\d+(?:\.\d+)?[kMB]?)\s*$/,function(m){return '\u2066'+m[1]+'\u2069'}],
[/^No deposit$/,function(){return 'لا توجد رواسب'}],
[/^(\d+(?:\.\d+)?)y$/,function(m){return ard(m[1],'year')}],
[/^(\d+) mo$/,function(m){return ard(m[1],'month')}],
[/^(\d+) wk$/,function(m){return ard(m[1],'week')}],
[/^(?:\u0628\u062d\u062b:|Research:) ([A-Za-z].+)$/,function(m){var t=tu(m[1]);return '\u0628\u062d\u062b: '+(t?t.trim():m[1])}],
[/^Stock (.+)$/,function(m){return 'المخزون '+sg(m[1])}],
[/^Deposits:\s*$/,function(){return 'الرواسب: '}],
[/^(Friendly|Warm|Neutral|Cold|Defeated)$/,function(m){return ({Friendly:'ودي',Warm:'دافئ',Neutral:'محايد',Cold:'بارد',Defeated:'مهزوم'})[m[1]]}],
[/^Sign a non-aggression pact first$/,function(){return 'وقّع معاهدة عدم اعتداء أولاً'}],
[/^No battle with (.+) for (\d+) days\. Send troops or offer peace\.$/,function(m){return 'لا معارك مع '+nameAr(m[1])+' منذ '+sg(m[2])+' أيام. أرسل قوات أو اعرض السلام.'}],
[/^Achievement: (.+) \(\+(\d+) Prestige\)\.?$/,function(m){var A={'First Deal':'الصفقة الأولى',Allied:'متحالف','Open Doors':'أبواب مفتوحة',Builder:'البنّاء','Lights On':'الأنوار مضاءة',Conqueror:'الفاتح','Beloved Leader':'القائد المحبوب','One Year in Office':'عام في الحكم',Experienced:'ذو خبرة','Steady Hands':'أيادٍ ثابتة','In the Black':'في المنطقة الخضراء','First Battle':'المعركة الأولى'};return 'إنجاز: '+(A[m[1]]||m[1])+' ('+sg('+'+m[2])+' مكانة)'}],
[/^(Embassy opened|Trade agreement signed|Non-aggression pact signed|Defensive alliance signed|Research contract signed): (.+)$/,function(m){return ({'Embassy opened':'افتُتحت السفارة','Trade agreement signed':'تم توقيع اتفاقية تجارة','Non-aggression pact signed':'تم توقيع معاهدة عدم اعتداء','Defensive alliance signed':'تم توقيع تحالف دفاعي','Research contract signed':'تم توقيع عقد بحث'})[m[1]]+': '+nameAr(m[2])}],
[/^(Embassy opened|Trade agreement signed|Non-aggression pact signed|Defensive alliance signed|Research contract signed) with (.+)\.$/,function(m){return ({'Embassy opened':'افتُتحت السفارة','Trade agreement signed':'تم توقيع اتفاقية تجارة','Non-aggression pact signed':'تم توقيع معاهدة عدم اعتداء','Defensive alliance signed':'تم توقيع تحالف دفاعي','Research contract signed':'تم توقيع عقد بحث'})[m[1]]+' مع '+nameAr(m[2])+'.'}],
[/^Bonus: (.+)$/,function(m){var B={'Better relations and new options with this country.':'علاقات أفضل وخيارات جديدة مع هذا البلد.','Buy their goods at a 15% discount.':'اشترِ بضائعهم بخصم \u206615%\u2069.','Neither side will attack the other.':'لن يهاجم أي طرف الآخر.','Allies send troops if you are attacked. Relations with them rise.':'يرسل الحلفاء قوات إذا تعرضت للهجوم. وترتفع العلاقات معهم.','Adds 1% to every research branch.':'يضيف \u20661%\u2069 إلى كل فرع بحثي.'};return 'المكافأة: '+(B[m[1]]||m[1])}],
[/^Your government earned (\d+) prestige this month for (.+)\.$/,function(m){var R={'mood above 60%':'مزاج الشعب فوق \u206660%\u2069','power covers demand':'الطاقة تغطي الطلب','a healthy treasury':'خزينة سليمة'};return 'حصلت حكومتك على \u2066'+m[1]+'\u2069 مكانة هذا الشهر بسبب: '+m[2].split(', ').map(function(x){return R[x]||x}).join('، ')+'.'}],
[/^Cannot build: your country has no (.+) deposit\. Buy (.+) from other countries instead\.$/,function(m){var r=ru(m[1].toLowerCase());return 'لا يمكن البناء: لا توجد في بلدك رواسب '+r+'. اشترِ '+r+' من دول أخرى بدلًا من ذلك.'}],
[/^You chose:$/,function(){return 'اخترت:'}],
[/^\.? ?Income per day:$/,function(){return '. الدخل اليومي:'}],
[/^Power: (\d+) made, (\d+) used\. Mood: (\d+)%\. Tax rate: (\d+)\.$/,function(m){return 'الطاقة: المنتَج \u2066'+m[1]+'\u2069، المستخدَم \u2066'+m[2]+'\u2069. المزاج: \u2066'+m[3]+'%\u2069. الضريبة: \u2066'+m[4]+'\u2069.'}],
[/^Power: (\d+) made, (\d+) used$/,function(m){return 'الطاقة: المنتَج \u2066'+m[1]+'\u2069، المستخدَم \u2066'+m[2]+'\u2069'}],
[/^\. Mood: (\d+)%\. Tax rate: (\d+)\.$/,function(m){return '. المزاج: \u2066'+m[1]+'%\u2069. الضريبة: \u2066'+m[2]+'\u2069.'}],
[/^The power station is repaired\.$/,function(){return 'تم إصلاح محطة الطاقة.'}],
[/^short$/,function(){return 'نقص'}],
[/^(Christianity|Protestantism|Catholicism|Islam|Orthodoxy|Judaism|Atheism|Hinduism|Buddhism)$/,function(m){return {Christianity:'المسيحية',Protestantism:'البروتستانتية',Catholicism:'الكاثوليكية',Islam:'الإسلام',Orthodoxy:'الأرثوذكسية',Judaism:'اليهودية',Atheism:'الإلحاد',Hinduism:'الهندوسية',Buddhism:'البوذية'}[m[1]]}],
[/^([\d,.]+) km\u00b2 \(estimate\)$/,function(m){return '\u2066'+m[1]+'\u2069 كم\u00b2 (تقديري)'}],
[/^km\u00b2 \(estimate\) ([\d,.]+)$/,function(m){return '\u2066'+m[1]+'\u2069 كم\u00b2 (تقديري)'}],
[/^([\d,.]+[kM]?) km\u00b2$/,function(m){return '\u2066'+m[1]+'\u2069 كم\u00b2'}],
[/^(Amir|Karim|Laila|Omar|Nadia|Yusuf|John|Maria|Chen|Ivan|Sara|Pedro|Anna|Hans|Kenji|Fatima|Diego|Elena|Tariq|Mei) (Hassan|Smith|Wang|Petrov|Silva|Khan|Garcia|Mueller|Sato|Nasser|Ibrahim|Rossi|Okafor|Costa|Novak)$/,function(m){var F={Amir:'أمير',Karim:'كريم',Laila:'ليلى',Omar:'عمر',Nadia:'نادية',Yusuf:'يوسف',John:'جون',Maria:'ماريا',Chen:'تشن',Ivan:'إيفان',Sara:'سارة',Pedro:'بيدرو',Anna:'آنا',Hans:'هانس',Kenji:'كينجي',Fatima:'فاطمة',Diego:'دييغو',Elena:'إيلينا',Tariq:'طارق',Mei:'ماي'},L={Hassan:'حسن',Smith:'سميث',Wang:'وانغ',Petrov:'بيتروف',Silva:'سيلفا',Khan:'خان',Garcia:'غارسيا',Mueller:'مولر',Sato:'ساتو',Nasser:'ناصر',Ibrahim:'إبراهيم',Rossi:'روسي',Okafor:'أوكافور',Costa:'كوستا',Novak:'نوفاك'};return F[m[1]]+' '+L[m[2]]}],
[/^(\d+) \/ (\d+)$/,function(m){return '\u2066'+m[1]+' / '+m[2]+'\u2069'}],
[/^Need$/,function(){return 'يلزم'}],
[/^(Pandemic|Oil shock|Famine) hits the world(: all countries are affected\.)?$/,function(m){var N={'Pandemic':'جائحة','Oil shock':'صدمة النفط','Famine':'مجاعة'};return N[m[1]]+' تضرب العالم'+(m[2]?': كل الدول متأثرة.':'')}],
[/^(A new disease spreads\. Hospitals are full\.|Oil prices jump\. Budgets shrink everywhere\.|Harvests fail in many regions\. Food is short\.) AI countries are hit too, and many change plans for about (\d+) days\.$/,function(m){var B={'A':'ينتشر مرض جديد. المستشفيات ممتلئة.','O':'ترتفع أسعار النفط. تنكمش الميزانيات في كل مكان.','H':'تفشل المحاصيل في مناطق كثيرة. الغذاء شحيح.'};return B[m[1].charAt(0)]+' الدول التي يقودها الذكاء الاصطناعي متأثرة أيضًا، وكثير منها يغيّر خططها لنحو \u2066'+m[2]+'\u2069 يومًا.'}],
[/^Your losses: strength (\S+) \((\S+) units\)\. Enemy losses: strength (\S+)\.$/,function(m){return 'خسائرك: قوة \u2066'+m[1]+'\u2069 (\u2066'+m[2]+'\u2069 وحدة). خسائر العدو: \u2066'+m[3]+'\u2069 من قوته القتالية.'}],
[/^Your losses: (\S+) units \(strength (\S+)\)\. Enemy losses: strength (\S+)\.$/,function(m){return 'خسائرك: \u2066'+m[1]+'\u2069 وحدة (تعادل قوة \u2066'+m[2]+'\u2069). خسائر العدو: \u2066'+m[3]+'\u2069 من قوته القتالية.'}],
/* hand ui rules (lane1) */
[/^(.+) (iron|food|oil)(?: \(have (.+)\))?$/,function(m){return sg(m[1])+' '+ru(m[2])+(m[3]?' (المتوفر '+sg(m[3])+')':'')}],
[/^Occupied (\d+)%$/,function(m){return 'المحتل '+sg(m[1]+'%')}],
[/^Deadline passed\. Relations with (.+) fell\.?$/,function(m){return 'انتهت المهلة. تراجعت العلاقات مع '+nameAr(m[1])+'.'}],
[/^Reply needed by (.+)$/,function(m){return 'يلزم الرد بحلول '+(tu(m[1])||m[1])}],
[/^Reply by (.+) \((?:days left (\d+)|(\d+) days left)\)$/,function(m){return 'الرد بحلول '+(tu(m[1])||m[1])+' (متبقي '+ard(m[2]||m[3])+')'}],
[/^days left (\d+)$/,function(m){return 'متبقي '+ard(m[1])}],

[/^(.+) under way: (\d+) days?$/,function(m){return (tu(m[1])||m[1])+' قيد التنفيذ: '+sg(m[2])+' يوم'}],

[/^Learn the true size of their army\.$/,function(){return 'اعرف الحجم الحقيقي لجيشهم.'}],
[/^In progress, (\d+) d left$/,function(m){return 'قيد التنفيذ، متبقي '+ard(m[1])}],
[/^(\d+) d left$/,function(m){return 'متبقي '+ard(m[1])}],

[/^(Reason: )?Tension with (.+)\.?$/,function(m){return (m[1]?'السبب: ':'')+'التوتر مع '+nameAr(m[2].replace(/\.$/,''))}],

[/^(Allied|Friendly|Warm|Neutral|Cold|Tense|Hostile|Defeated|At war)\s+(-?\d+)$/,function(m){return ({Allied:'متحالف',Friendly:'ودي',Neutral:'محايد',Tense:'متوتر',Hostile:'عدائي',Warm:'دافئ',Cold:'بارد',Defeated:'مهزوم','At war':'في حالة حرب'})[m[1]]+' '+sg(m[2])}],

[/^Their army (?:vs|مقابل) yours:$/,function(){return 'جيشهم مقابل جيشك:'}],

[/^Overwrite slot (\d+) \(Day (\d+), (.+)\)\?$/,function(m){return 'هل تستبدل الخانة '+m[1]+' (اليوم '+m[2]+'، '+nameAr(m[3])+')؟'}],
[/^Slot (\d+) holds (.+), day (\d+)\. Overwrite it with (.+), day (\d+)\?$/,function(m){return 'تحتوي الخانة '+m[1]+' على '+nameAr(m[2])+'، اليوم '+m[3]+'. هل تستبدلها بـ '+nameAr(m[4])+'، اليوم '+m[5]+'؟'}],
[/^Overwrite$/,function(){return 'استبدال'}],

[/^(.+) imposed sanctions on (.+) after the border incident\.?$/,function(m){return nameAr(m[1])+' فرضت عقوبات على '+nameAr(m[2])+' بعد الحادث الحدودي.'}],

[/^You need a warhead \(Military, Nuclear Program\)$/,function(){return 'تحتاج إلى رأس نووي (العسكري، البرنامج النووي)'}],
[/^(\S+) (iron|food|oil)$/,function(m){return sg(m[1])+' '+ru(m[2])}],

[/^You have no reason for war against\s*$/,function(){return 'ليس لديك سبب للحرب على '}],
[/^\. If you attack anyway:$/,function(){return '. إذا هاجمت رغم ذلك:'}],
[/^Pick units to send$/,function(){return 'اختر الوحدات لإرسالها'}],
[/^Pick units$/,function(){return 'اختر الوحدات'}],
[/^At war$/,function(){return 'في حالة حرب'}],
[/^Trade is stopped while at war$/,function(){return 'التجارة متوقفة أثناء الحرب'}],
[/^Offer peace to (.+)$/,function(m){return 'اعرض السلام على '+nameAr(m[1])}],
[/^War declared on (.+)$/,function(m){return 'أُعلنت الحرب على '+nameAr(m[1])}],
[/^Armies move to the border\. Your people expect leadership\.$/,function(){return 'تتحرك الجيوش إلى الحدود. شعبك ينتظر منك القيادة.'}],
[/^Peace with (.+) \(truce\)\.?$/,function(m){return 'سلام مع '+nameAr(m[1])+' (هدنة)'}],
[/^(.+) raises defense spending\.?$/,function(m){return nameAr(m[1])+' ترفع الإنفاق الدفاعي'}],
[/^Reason: Tension with (.+)\.?$/,function(m){return 'السبب: التوتر مع '+nameAr(m[1].replace(/\.$/,''))}],
[/^Achievement: First Battle \(\+(\d+) Prestige\)\.?$/,function(m){return 'إنجاز: المعركة الأولى (+'+m[1]+' مكانة)'}],
[/^(بحث:|Research:) Hydroelectric Power Plant$/,function(){return 'بحث: محطة طاقة كهرومائية'}],
[/^(بحث:|Research:) Nuclear Power Plant$/,function(){return 'بحث: محطة طاقة نووية'}],
[/^Oil$/,function(){return 'النفط'}],

[/^Reason: (.+) lacks it\.?$/,function(m){return 'السبب: '+nameAr(m[1])+' تفتقر إليه.'}],

[/^(.+) sends you (a request|an offer)\. See the War room\.?$/,function(m){return nameAr(m[1])+' ترسل إليك '+(m[2]==='a request'?'طلباً':'عرضاً')+'. راجع غرفة الحرب.'}],
[/^Power shortage: grid at (\d+)%, factories run at that rate\.?$/,function(m){return 'نقص الكهرباء: الشبكة تعمل بنسبة '+m[1]+'%، وتعمل المصانع بهذه النسبة.'}],

[/^Friendly$/,function(){return 'ودود'}],
[/^Sent: (.+)\.$/,function(m){var U={inf:'مشاة',can:'مدافع',apc:'ناقلات جنود',tank:'دبابات',heli:'مروحيات',bomb:'قاذفات',sub:'غواصات',ship:'سفن',carr:'حاملات طائرات'};return 'القوة المرسلة: '+m[1].replace(/\b(inf|can|apc|tank|heli|bomb|sub|ship|carr)\b/g,function(k){return U[k]})+'.'}],
[/^(.+) refused\. They are winning and not tired of war yet\. Try after (\d+) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) or when the front moves\.$/,function(m){var M={Jan:'يناير',Feb:'فبراير',Mar:'مارس',Apr:'أبريل',May:'مايو',Jun:'يونيو',Jul:'يوليو',Aug:'أغسطس',Sep:'سبتمبر',Oct:'أكتوبر',Nov:'نوفمبر',Dec:'ديسمبر'};return nameAr(m[1])+' رفضت. هي تتقدم ولم تُنهكها الحرب بعد. حاول بعد '+m[2]+' '+M[m[3]]+' أو عندما تتحرك الجبهة.'}],
[/^\.?\s*Open their country to answer\.$/,function(){return '. افتح صفحة الدولة للرد.'}],
[/^Attitude:\s*$/,function(){return 'الموقف: '}],
[/^Open country$/,function(){return 'افتح صفحة الدولة'}],
[/^See the report in your inbox\.$/,function(){return 'راجع التقرير في صندوق الوارد.'}],

[/^((?:[A-Z][A-Za-z' .-]+ \(\S+\))(?:, [A-Z][A-Za-z' .-]+ \(\S+\))*)$/,function(m){var ok=true,o2=m[1].split(', ').map(function(x){var k=x.lastIndexOf(' ('),a=nm(x.slice(0,k));if(a===x.slice(0,k))ok=false;return a+' '+x.slice(k+1)});return ok?o2.join('، '):null}],
[/^Cost: ([\d.,]+[kMB]?) (.+)$/,function(m){return 'التكلفة: '+m[1]+' '+ru(m[2])}],
[/^([\d.,]+[kMB]?) coins$/,function(m){return m[1]+' عملة'}],
[/^\((.+)\)$/,function(m){var q=tu(m[1]);return q?'('+q.trim()+')':null}],
[/^((?:[A-Z][A-Za-z' .-]+ \d+)(?:, [A-Z][A-Za-z' .-]+ \d+)*)$/,function(m){var ok=true,o2=m[1].split(', ').map(function(x){var k=x.lastIndexOf(' '),a=nm(x.slice(0,k));if(a===x.slice(0,k))ok=false;return a+' '+x.slice(k+1)});return ok?o2.join('، '):null}],
[/^Research "(.+)" first$/,function(m){var q=tu(m[1]);return 'ابحث في "'+(q?q.trim():m[1])+'" أولًا'}],
[/^\u2713 (Economy|Army): reach the top (\d+)$/,function(m){return '\u2713 '+(m[1]==='Army'?'الجيش':'الاقتصاد')+': بلوغ أفضل '+m[2]}],
[/^\((Capital|North main|South main|East main|West main|Coast main) city\) \u00b7 people (\S+) \u00b7 production (\S+) \u00b7 mood (\S+) \u00b7 unrest (\S+)$/,function(m){var N={Capital:'العاصمة','North main':'مدينة الشمال الرئيسية','South main':'مدينة الجنوب الرئيسية','East main':'مدينة الشرق الرئيسية','West main':'مدينة الغرب الرئيسية','Coast main':'مدينة الساحل الرئيسية'};return '('+(m[1]==='Capital'?'مدينة العاصمة':N[m[1]])+') \u00b7 السكان '+m[2]+' \u00b7 الإنتاج '+m[3]+' \u00b7 المزاج '+m[4]+' \u00b7 الاضطراب '+m[5]}],
[/^: army about (\S+), coins about (\S+), people about (\S+)$/,function(m){return ': الجيش نحو '+m[1]+'، العملات نحو '+m[2]+'، السكان نحو '+m[3]}],
/* ui templates (lane1) */
[/^Only\ allies\ join\ your\ wars$/,function(m){return "الحلفاء وحدهم ينضمون إلى حروبك"}],
[/^Relations\ must\ be\ at\ least\ ((?:(?!\. [A-Z]).)+?)\ \(now\ ((?:(?!\. [A-Z]).)+?)\)\.\ Send\ Gift\ or\ Improve\ Relations\ here,\ or\ do\ a\ Send\ Troops\ visit\.$/,function(m){return "يجب أن تبلغ العلاقات "+mx(m[1])+" على الأقل (الآن "+mx(m[2])+"). أرسل هدية أو حسّن العلاقات هنا، أو قم بزيارة بإرسال قوات."}],
[/^Resource\ Deposits:$/,function(m){return "الموارد المتوفرة:"}],
[/^Number\ of\ votes\ in\ the\ UN:$/,function(m){return "عدد الأصوات في الأمم المتحدة:"}],
[/^Religion:$/,function(m){return "الدين:"}],
[/^Ideology:$/,function(m){return "الأيديولوجيا:"}],
[/^Balance\ of\ Forces:$/,function(m){return "ميزان القوى:"}],
[/^Attractions:$/,function(m){return "المعالم:"}],
[/^Stance:$/,function(m){return "الموقف:"}],
[/^Catholicism$/,function(m){return "الكاثوليكية"}],
[/^Protestantism$/,function(m){return "البروتستانتية"}],
[/^Conservatism$/,function(m){return "المحافظة"}],
[/^Democracy$/,function(m){return "الديمقراطية"}],
[/^It\ sees\ you\ as\ a\ rival\ and\ may\ support\ your\ enemies\.$/,function(m){return "ترى فيك خصمًا وقد تدعم أعداءك."}],
[/^Lobby\ this\ country\ for\ UN\ votes\ \(((?:(?!\. [A-Z]).)+?)\)$/,function(m){return "الضغط على هذه الدولة لكسب أصوات الأمم المتحدة ("+mx(m[1])+")"}],
[/^Lobby$/,function(m){return "ضغط"}],
[/^Permanent\ changes\ in\ relations$/,function(m){return "تغيرات دائمة في العلاقات"}],
[/^Different\ ideological\ and\ religious\ views$/,function(m){return "اختلاف الآراء الأيديولوجية والدينية"}],
[/^Balance:$/,function(m){return "الرصيد:"}],
[/^Have$/,function(m){return "لديك"}],
[/^Max$/,function(m){return "الأقصى"}],
[/^Production\ per\ day:$/,function(m){return "الإنتاج في اليوم:"}],
[/^Electricity\ consumption:$/,function(m){return "استهلاك الكهرباء:"}],
[/^Electricity\ surplus:\ ((?:(?!\. [A-Z]).)+?)$/,function(m){return "فائض الكهرباء: "+mx(m[1])}],
[/^Needs\ ((?:(?!\. [A-Z]).)+?)\ power,\ spare\ ((?:(?!\. [A-Z]).)+?)\.\ Grid\ stays\ stable\.$/,function(m){return "يحتاج "+mx(m[1])+" من الطاقة، والفائض "+mx(m[2])+". تبقى الشبكة مستقرة."}],
[/^Costs\ nothing\.$/,function(m){return "مجاني."}],
[/^Too\ dangerous$/,function(m){return "خطير جدًا"}],
[/^((?:(?!\. [A-Z]).)+?)\ has\ nuclear\ weapons\.\ Attacking\ without\ a\ reason\ would\ risk\ a\ nuclear\ answer\.\ A\ reason\ comes\ from\ them:\ they\ threaten\ you,\ put\ sanctions\ on\ you,\ are\ at\ war\ with\ your\ ally,\ or\ relations\ fall\ to\ ((?:(?!\. [A-Z]).)+?)\ or\ less\.\ Or\ choose\ another\ target\.$/,function(m){return mx(m[1])+" تملك أسلحة نووية. الهجوم دون سبب يعرّضك لرد نووي. السبب يأتي منهم: يهددونك، أو يفرضون عليك عقوبات، أو هم في حرب مع حليفك، أو تنخفض العلاقات إلى "+mx(m[2])+" أو أقل. أو اختر هدفًا آخر."}],
[/^Needs\ research$/,function(m){return "يتطلب بحثًا"}],
[/^This\ needs\ the$/,function(m){return "هذا يتطلب بطاقة"}],
[/^card\ in\ Warfare\.\ Research\ it\ in\ the\ Warfare\ branch,\ then\ it\ opens\ here\.$/,function(m){return "في فرع الحرب. ابحثها هناك ثم تُفتح هنا."}],
[/^Open\ Warfare$/,function(m){return "افتح الحرب"}],
[/^Capture\ ((?:(?!\. [A-Z]).)+?)\ of\ the\ ((?:(?!\. [A-Z]).)+?)\ countries\.$/,function(m){return "استولِ على "+mx(m[1])+" من أصل "+mx(m[2])+" دولة."}],
[/^of\ ((?:(?!\. [A-Z]).)+?)\ needed$/,function(m){return "من "+mx(m[1])+" مطلوب"}],
[/^Religious$/,function(m){return "ديني"}],
[/^Get\ ((?:(?!\. [A-Z]).)+?)\ countries\ to\ share\ ((?:(?!\. [A-Z]).)+?)\.\ Send\ missionaries\.$/,function(m){return "اجعل "+mx(m[1])+" دولة تتبنى "+mx(m[2])+". أرسل مبشرين."}],
[/^Ideological$/,function(m){return "أيديولوجي"}],
[/^Get\ ((?:(?!\. [A-Z]).)+?)\ countries\ to\ share\ ((?:(?!\. [A-Z]).)+?)\.\ Spread\ it\ with\ coups\ and\ aid\.$/,function(m){return "اجعل "+mx(m[1])+" دولة تتبنى "+mx(m[2])+". انشرها بالانقلابات والمساعدات."}],
[/^Space\ victory$/,function(m){return "نصر الفضاء"}],
[/^Win\ by\ doing\ all\ of\ this:\ research\ the\ Space\ branch,\ build\ a\ Spaceport,\ then\ reach\ the\ Moon,\ Mars\ and\ Venus\ in\ that\ order\.$/,function(m){return "اربح بفعل كل ما يلي: ابحث في فرع الفضاء، وابنِ ميناءً فضائيًا، ثم صِل إلى القمر والمريخ والزهرة بهذا الترتيب."}],
[/^1\.\ Space\ research$/,function(m){return "1. بحث الفضاء"}],
[/^Level\ ((?:(?!\. [A-Z]).)+?)\ of\ ((?:(?!\. [A-Z]).)+?)\ \(needed\ for\ Venus\)$/,function(m){return "المستوى "+mx(m[1])+" من "+mx(m[2])+" (مطلوب للزهرة)"}],
[/^2\.\ Spaceport$/,function(m){return "2. الميناء الفضائي"}],
[/^Not\ built\.\ Needs\ Space\ level\ ((?:(?!\. [A-Z]).)+?)\.$/,function(m){return "لم يُبنَ. يتطلب مستوى فضاء "+mx(m[1])+"."}],
[/^3\.\ Moon$/,function(m){return "3. القمر"}],
[/^4\.\ Mars$/,function(m){return "4. المريخ"}],
[/^5\.\ Venus$/,function(m){return "5. الزهرة"}],
[/^Needs\ Space\ level\ ((?:(?!\. [A-Z]).)+?),\ cost\ ((?:(?!\. [A-Z]).)+?),\ ((?:(?!\. [A-Z]).)+?)\ days$/,function(m){return "يتطلب مستوى فضاء "+mx(m[1])+"، التكلفة "+mx(m[2])+"، "+mx(m[3])+" يومًا"}],
[/^Launch$/,function(m){return "إطلاق"}],
[/^How\ you\ lose$/,function(m){return "كيف تخسر"}],
[/^Revolt:\ mood\ under\ ((?:(?!\. [A-Z]).)+?)\ for\ 30\ days\ in\ a\ row,\ or\ the\ population\ falling\ for\ 90\ days\ in\ a\ row\ while\ under\ half\ of\ the\ start,\ or\ under\ a\ tenth\ of\ the\ start\.\ Now:\ ((?:(?!\. [A-Z]).)+?)\/30\ days\ of\ fury,\ ((?:(?!\. [A-Z]).)+?)\/90\ days\ of\ decline\.$/,function(m){return "ثورة: مزاج أقل من "+mx(m[1])+" لمدة 30 يومًا متتاليًا، أو انخفاض السكان 90 يومًا متتاليًا وهم أقل من نصف العدد عند البداية، أو أقل من عُشره. الآن: "+mx(m[2])+"/30 يوم غضب، "+mx(m[3])+"/90 يوم تراجع."}],
[/^Days\ in\ office:\ ((?:(?!\. [A-Z]).)+?)\.\ Achievements:\ ((?:(?!\. [A-Z]).)+?)\.$/,function(m){return "أيام الحكم: "+mx(m[1])+". الإنجازات: "+mx(m[2])+"."}],
[/^Build\ Spaceport$/,function(m){return "ابنِ ميناءً فضائيًا"}],
[/^End\ the\ food\ shortage$/,function(m){return "أنهِ نقص الغذاء"}],
[/^People\ are\ going\ hungry\.\ Reward:$/,function(m){return "الناس جائعون. المكافأة:"}],
[/^Finish\ ((?:(?!\. [A-Z]).)+?)\ research\ levels$/,function(m){return "أنهِ "+mx(m[1])+" مستويات بحث"}],
[/^Technology\ is\ power\.\ Reward:$/,function(m){return "التقنية قوة. المكافأة:"}],
[/^Stars\ are\ your\ conquest\ score\.\ You\ start\ with\ ((?:(?!\. [A-Z]).)+?)\ and\ gain\ 3\ for\ every\ country\ you\ take\.\ Countries\ taken\ so\ far:\ ((?:(?!\. [A-Z]).)+?)\.$/,function(m){return "النجوم هي نقاط فتوحاتك. تبدأ بـ "+mx(m[1])+" وتكسب 3 عن كل دولة تستولي عليها. الدول المستولى عليها حتى الآن: "+mx(m[2])+"."}],
[/^Chief\ of\ Staff:$/,function(m){return "رئيس الأركان:"}],
[/^Treasurer:$/,function(m){return "أمين الخزانة:"}],
[/^Engineer:$/,function(m){return "المهندس:"}],
[/^Our\ army\ is\ ((?:(?!\. [A-Z]).)+?)\ strong\.\ ((?:(?!\. [A-Z]).)+?),\ sits\ at\ ((?:(?!\. [A-Z]).)+?)\ relations\.$/,function(m){return "جيشنا بقوة "+mx(m[1])+". "+mx(m[2])+" علاقاتنا معها "+mx(m[3])+"."}],
[/^Income\ is\ ((?:(?!\. [A-Z]).)+?)\ coins\ a\ day\.\ Food\ deficit:\ ((?:(?!\. [A-Z]).)+?)\ a\ day\.$/,function(m){return "الدخل "+mx(m[1])+" عملة في اليوم. عجز الغذاء: "+mx(m[2])+" في اليوم."}],
[/^Electricity\ surplus\ is\ ((?:(?!\. [A-Z]).)+?)\.\ Every\ new\ factory\ eats\ power\.\ Keep\ it\ above\ zero\ or\ output\ halves\.$/,function(m){return "فائض الكهرباء "+mx(m[1])+". كل مصنع جديد يستهلك الطاقة. أبقِه فوق الصفر وإلا انخفض الإنتاج للنصف."}],
[/^Net\ ((?:(?!\. [A-Z]).)+?)\ \/\ mo:\ uses\ more\ than\ it\ makes$/,function(m){return "الصافي "+mx(m[1])+" / شهر: يستهلك أكثر مما ينتج"}],
[/^Arsenal$/,function(m){return "الترسانة"}],
[/^Equipment\ for\ training\ units\.\ Build\ Armor,\ Barrel\ and\ Engine\ Factories\ in\ the\ weapons\ tab\ of\ Buildings\.$/,function(m){return "معدات لتدريب الوحدات. ابنِ مصانع الدروع والأسطوانات والمحركات في تبويب الأسلحة بالمباني."}],
[/^Warheads:\ ((?:(?!\. [A-Z]).)+?)$/,function(m){return "الرؤوس الحربية: "+mx(m[1])}],
[/^Food\ SHORT$/,function(m){return "نقص الغذاء"}],
[/^You\ have\ not\ captured\ any\ country\ yet\.\ Attack\ one\ from\ the\ military\ menu\.$/,function(m){return "لم تستولِ على أي دولة بعد. هاجم دولة من القائمة العسكرية."}],
[/^((?:(?!\. [A-Z]).)+?)\ agreed\ to\ sell\ ((?:(?!\. [A-Z]).)+?)\ to\ ((?:(?!\. [A-Z]).)+?)$/,function(m){return mx(m[1])+" وافقت على بيع "+mx(m[2])+" إلى "+mx(m[3])}],
[/^Corruption:\ ((?:(?!\. [A-Z]).)+?)$/,function(m){return "الفساد: "+mx(m[1])}],
[/^At\ ((?:(?!\. [A-Z]).)+?):\ about\ ((?:(?!\. [A-Z]).)+?)\ coins\ a\ day,\ mood\ ((?:(?!\. [A-Z]).)+?)\ a\ day,\ army\ loyalty\ ((?:(?!\. [A-Z]).)+?)\ a\ day\.$/,function(m){return "عند "+mx(m[1])+": نحو "+mx(m[2])+" عملة في اليوم، المزاج "+mx(m[3])+" في اليوم، ولاء الجيش "+mx(m[4])+" في اليوم."}],
[/^More\ corruption\ gives\ coins\ and\ keeps\ the\ army\ happy,\ but\ the\ people\ get\ angrier\ and\ spies\ and\ the\ press\ may\ expose\ it\.\ Less\ corruption\ does\ the\ opposite\.$/,function(m){return "مزيد من الفساد يمنح العملات ويُرضي الجيش، لكن الشعب يغضب وقد يكشفه الجواسيس والصحافة. وتقليل الفساد يفعل العكس."}],
[/^Mood\ of\ the\ people:$/,function(m){return "مزاج الشعب:"}],
[/^Army\ loyalty:$/,function(m){return "ولاء الجيش:"}],
[/^Pay\ the\ army\ \(((?:(?!\. [A-Z]).)+?)\ coins\)$/,function(m){return "ادفع للجيش ("+mx(m[1])+" عملة)"}],
[/^International\ organization\ duties$/,function(m){return "واجبات المنظمة الدولية"}],
[/^Member\ of\ the\ world\ council\.\ Dues\ every\ 90\ days:\ ((?:(?!\. [A-Z]).)+?)\ of\ coins\.\ Paid:\ ((?:(?!\. [A-Z]).)+?),\ missed:\ ((?:(?!\. [A-Z]).)+?)\.\ Votes\ taken:\ ((?:(?!\. [A-Z]).)+?)\.$/,function(m){return "عضو في المجلس العالمي. الرسوم كل 90 يومًا: "+mx(m[1])+" من العملات. المدفوع: "+mx(m[2])+"، الفائت: "+mx(m[3])+". الأصوات المأخوذة: "+mx(m[4])+"."}],
[/^Duties:\ pay\ dues,\ do\ not\ use\ nuclear\ weapons,\ do\ not\ attack\ without\ a\ reason\.\ Breaking\ them\ costs\ reputation\.$/,function(m){return "الواجبات: دفع الرسوم وعدم استخدام الأسلحة النووية وعدم الهجوم دون سبب. وكسرها يكلّف السمعة."}],
[/^Spy\ exposure$/,function(m){return "كشف الجواسيس"}],
[/^Spies\ exposed:\ ((?:(?!\. [A-Z]).)+?)\.\ Each\ exposure\ costs\ reputation\ and\ relations\.$/,function(m){return "الجواسيس المكشوفون: "+mx(m[1])+". كل كشف يكلّف سمعة وعلاقات."}],
[/^What\ the\ big\ powers\ are\ doing$/,function(m){return "ماذا تفعل القوى الكبرى"}],
[/^((?:(?!\. [A-Z]).)+?):\ Build\ up\ the\ army\ and\ look\ for\ a\ weak\ neighbour$/,function(m){return mx(m[1])+": تبني جيشها وتبحث عن جار ضعيف"}],
[/^((?:(?!\. [A-Z]).)+?):\ Grow\ money\ through\ trade$/,function(m){return mx(m[1])+": تنمّي المال عبر التجارة"}],
[/^((?:(?!\. [A-Z]).)+?):\ Sign\ pacts\ and\ keep\ calm$/,function(m){return mx(m[1])+": توقّع المعاهدات وتحافظ على الهدوء"}],
[/^((?:(?!\. [A-Z]).)+?):\ Spend\ on\ weapons\ and\ defence$/,function(m){return mx(m[1])+": تنفق على السلاح والدفاع"}],
[/^Reputation$/,function(m){return "السمعة"}],
[/^War\ exhaustion$/,function(m){return "إرهاق الحرب"}],
[/^Army\ loyalty$/,function(m){return "ولاء الجيش"}],
[/^You\ are\ at\ peace\.\ Attacking\ without\ a\ reason\ hurts\ your\ reputation\.$/,function(m){return "أنت في سلام. الهجوم دون سبب يضر بسمعتك."}],
[/^Cabinet\ and\ laws\ ·\ Leader\ level\ ((?:(?!\. [A-Z]).)+?)$/,function(m){return "الحكومة والقوانين · مستوى القائد "+mx(m[1])}],
[/^Factions$/,function(m){return "الفصائل"}],
[/^Society$/,function(m){return "المجتمع"}],
[/^Finance$/,function(m){return "المالية"}],
[/^Interior$/,function(m){return "الداخلية"}],
[/^Education$/,function(m){return "التعليم"}],
[/^Hawk:\ Urges\ strength\ first$/,function(m){return "صقر: يحث على القوة أولًا"}],
[/^Prudent:\ Warns\ about\ debt$/,function(m){return "حصيف: يحذّر من الدين"}],
[/^Dove:\ Prefers\ talks$/,function(m){return "حمامة: تفضّل المحادثات"}],
[/^Hardliner:\ Wants\ order$/,function(m){return "متشدد: يريد النظام"}],
[/^Caring:\ Puts\ people\ first$/,function(m){return "رحيم: يضع الناس أولًا"}],
[/^Reformer:\ Plans\ for\ decades$/,function(m){return "مصلح: يخطط لعقود"}],
[/^Skill\ ((?:(?!\. [A-Z]).)+?)\/((?:(?!\. [A-Z]).)+?),\ level\ ((?:(?!\. [A-Z]).)+?)$/,function(m){return "المهارة "+mx(m[1])+"/"+mx(m[2])+"، المستوى "+mx(m[3])}],
[/^Army\ strength\ and\ readiness$/,function(m){return "قوة الجيش وجاهزيته"}],
[/^Tax\ income$/,function(m){return "دخل الضرائب"}],
[/^Relations\ and\ trade\ terms$/,function(m){return "العلاقات وشروط التجارة"}],
[/^Order\ and\ coup\ resistance$/,function(m){return "النظام ومقاومة الانقلاب"}],
[/^Population\ mood$/,function(m){return "مزاج السكان"}],
[/^Research\ and\ long\-term\ mood$/,function(m){return "البحث والمزاج بعيد المدى"}],
[/^Loyalty\ ((?:(?!\. [A-Z]).)+?)$/,function(m){return "الولاء "+mx(m[1])}],
[/^Replace$/,function(m){return "استبدال"}],
[/^Ministers\ advise\ by\ their\ post\.\ Low\ loyalty\ leads\ to\ plots\ and\ resignations\.\ Coup\ risk\ now:$/,function(m){return "الوزراء ينصحون بحسب مناصبهم. الولاء المنخفض يؤدي إلى مؤامرات واستقالات. خطر الانقلاب الآن:"}],
[/^What\ you\ build,\ trade\ and\ sign\ shapes\ who\ you\ are\.\ You\ are\ now:$/,function(m){return "ما تبنيه وتتاجر به وتوقّعه يحدد من أنت. أنت الآن:"}],
[/^Agrarian$/,function(m){return "زراعي"}],
[/^Industrial$/,function(m){return "صناعي"}],
[/^Scientific$/,function(m){return "علمي"}],
[/^Diplomatic$/,function(m){return "دبلوماسي"}],
[/^Focus\ here$/,function(m){return "ركّز هنا"}],
[/^((?:(?!\. [A-Z]).)+?)\ active$/,function(m){return mx(m[1])+" نشط"}],
[/^Mines,\ factories,\ power\.\ ((?:(?!\. [A-Z]).)+?)\ income,\ ((?:(?!\. [A-Z]).)+?)\ approval\ a\ day\ \(pollution\)\.$/,function(m){return "مناجم ومصانع وطاقة. "+mx(m[1])+" دخل، "+mx(m[2])+" رضا في اليوم (التلوث)."}],
[/^Army,\ barracks,\ arms\ factories\.\ Army\ grows\ ((?:(?!\. [A-Z]).)+?)\ a\ day,\ ((?:(?!\. [A-Z]).)+?)\ approval\ a\ day\ \(war\ weariness\)\.$/,function(m){return "الجيش والثكنات ومصانع السلاح. ينمو الجيش "+mx(m[1])+" في اليوم، "+mx(m[2])+" رضا في اليوم (إرهاق الحرب)."}],
[/^Trade\ deals,\ ports,\ hubs\.\ ((?:(?!\. [A-Z]).)+?)\ income,\ food\ stock\ ((?:(?!\. [A-Z]).)+?)\ a\ day\ \(imports\)\.$/,function(m){return "صفقات تجارية وموانئ ومراكز. "+mx(m[1])+" دخل، مخزون الغذاء "+mx(m[2])+" في اليوم (الواردات)."}],
[/^Labs\ and\ research\.\ Research\ ((?:(?!\. [A-Z]).)+?)\ faster,\ ((?:(?!\. [A-Z]).)+?)\ income\ \(funding\)\.$/,function(m){return "مختبرات وبحث. البحث أسرع بنسبة "+mx(m[1])+"، "+mx(m[2])+" دخل (التمويل)."}],
[/^Farms\ and\ food\.\ Food\ stock\ ((?:(?!\. [A-Z]).)+?)\ a\ day,\ ((?:(?!\. [A-Z]).)+?)\ income\.$/,function(m){return "مزارع وغذاء. مخزون الغذاء "+mx(m[1])+" في اليوم، "+mx(m[2])+" دخل."}],
[/^Treaties,\ embassies,\ relations\.\ Relations\ ((?:(?!\. [A-Z]).)+?)\ a\ day\ with\ all,\ army\ ((?:(?!\. [A-Z]).)+?)\ a\ day\.$/,function(m){return "معاهدات وسفارات وعلاقات. العلاقات "+mx(m[1])+" في اليوم مع الجميع، الجيش "+mx(m[2])+" في اليوم."}],
[/^Changing\ focus\ costs\ 10k\ coins\ and\ can\ be\ done\ once\ every\ 30\ days\.\ Bars\ move\ slowly\.$/,function(m){return "تغيير التركيز يكلّف 10 آلاف عملة ويمكن مرة كل 30 يومًا. الأشرطة تتحرك ببطء."}],
[/^Chronicle\ of\ ((?:(?!\. [A-Z]).)+?)$/,function(m){return "سجل "+mx(m[1])}],
[/^Agenda:$/,function(m){return "جدول الأعمال:"}],
[/^Grow\ the\ economy$/,function(m){return "نمِّ الاقتصاد"}],
[/^You\ lead\ ((?:(?!\. [A-Z]).)+?),\ a\ great\ power\ of\ ((?:(?!\. [A-Z]).)+?)\ people\.$/,function(m){return "أنت تقود "+mx(m[1])+"، قوة عظمى سكانها "+mx(m[2])+"."}],
[/^Your\ main\ worry\ is\ ((?:(?!\. [A-Z]).)+?),\ a\ neighbour\ you\ must\ watch\.$/,function(m){return "همّك الأكبر هو "+mx(m[1])+"، جار عليك مراقبته."}],
[/^Your\ best\ friend\ is\ ((?:(?!\. [A-Z]).)+?)\ \(relations\ ((?:(?!\. [A-Z]).)+?)\)\.$/,function(m){return "أقرب أصدقائك هو "+mx(m[1])+" (العلاقات "+mx(m[2])+")."}],
[/^You\ lack\ oil\.$/,function(m){return "ينقصك النفط."}],
[/^You\ can\ sell\ concrete\.$/,function(m){return "يمكنك بيع الخرسانة."}],
[/^The\ story\ so\ far$/,function(m){return "القصة حتى الآن"}],
[/^Nothing\ yet\.\ Press\ play\.\ The\ world\ will\ move\ around\ you\.$/,function(m){return "لا شيء بعد. اضغط تشغيل وسيتحرك العالم من حولك."}],
[/^Permanent\ members\ \(can\ veto\)$/,function(m){return "الأعضاء الدائمون (يملكون حق النقض)"}],
[/^Elected\ members\ \(2\ year\ term\)$/,function(m){return "الأعضاء المنتخبون (مدة سنتين)"}],
[/^No\ vote\ now\.\ A\ draft\ appears\ when\ a\ country\ fights\ many\ wars\.\ Council\ seats\ change\ every\ year\.$/,function(m){return "لا تصويت الآن. يظهر مشروع قرار عندما تخوض دولة حروبًا كثيرة. مقاعد المجلس تتغير كل سنة."}],
[/^Your\ seat$/,function(m){return "مقعدك"}],
[/^Elected\ member\ this\ term$/,function(m){return "عضو منتخب في هذه الدورة"}],
[/^World\ view\ of\ you$/,function(m){return "نظرة العالم إليك"}],
[/^Peaceful$/,function(m){return "مسالم"}],
[/^Rename$/,function(m){return "إعادة تسمية"}],
[/^People$/,function(m){return "الشعب"}],
[/^Area$/,function(m){return "المساحة"}],
[/^Capital$/,function(m){return "العاصمة"}],
[/^Country$/,function(m){return "الدولة"}],
[/^Culture\ and\ sports$/,function(m){return "الثقافة والرياضة"}],
[/^Environment$/,function(m){return "البيئة"}],
[/^Law\ and\ crime$/,function(m){return "القانون والجريمة"}],
[/^Dashboard$/,function(m){return "لوحة المؤشرات"}],
[/^Charts$/,function(m){return "الرسوم البيانية"}],
[/^Production\ chain$/,function(m){return "سلسلة الإنتاج"}],
[/^World\ standing$/,function(m){return "المكانة العالمية"}],
[/^Population\ rank$/,function(m){return "ترتيب السكان"}],
[/^Army\ rank$/,function(m){return "ترتيب الجيش"}],
[/^At\ war\ with$/,function(m){return "في حرب مع"}],
[/^nobody$/,function(m){return "لا أحد"}],
[/^Best\ relations$/,function(m){return "أفضل العلاقات"}],
[/^Worst\ relations$/,function(m){return "أسوأ العلاقات"}],
[/^Economy\ now$/,function(m){return "الاقتصاد الآن"}],
[/^Net\ per\ day$/,function(m){return "الصافي في اليوم"}],
[/^Relationship\ levels$/,function(m){return "مستويات العلاقات"}],
[/^Relations\ run\ from\ 0\ to\ 100\.\ Below\ 30\ a\ country\ is\ hostile\.\ 30\ to\ 59\ is\ neutral\.\ 60\ to\ 74\ is\ friendly\.\ 75\ and\ above\ is\ very\ friendly\.\ Embassies\ need\ 30,\ pacts\ 40,\ alliances\ 65\ \(an\ alliance\ also\ needs\ a\ pact\)\.$/,function(m){return "تتراوح العلاقات من 0 إلى 100. دون 30 تكون الدولة عدائية. من 30 إلى 59 محايدة. من 60 إلى 74 ودية. و75 فما فوق ودية جدًا. السفارات تحتاج 30 والمعاهدات 40 والتحالفات 65 (والتحالف يحتاج معاهدة أيضًا)."}],
[/^Each\ country\ has\ votes\ in\ proportion\ to\ its\ population\.\ Sanctions\ pass\ when\ countries\ holding\ more\ than\ half\ of\ the\ weighted\ votes\ agree\.\ Backing\ a\ sanction\ on\ a\ country\ costs\ its\ friendship\.\ Lobbying\ a\ country\ raises\ its\ goodwill\ before\ a\ vote\.$/,function(m){return "لكل دولة أصوات بنسبة عدد سكانها. تمر العقوبات عندما توافق دول تملك أكثر من نصف الأصوات المرجحة. دعم عقوبة على دولة يكلّفك صداقتها. والضغط على دولة يرفع حسن نيتها قبل التصويت."}],
[/^International\ organizations$/,function(m){return "المنظمات الدولية"}],
[/^Blocs\ and\ alliances\ give\ shared\ defence\ and\ trade\ terms\.\ They\ also\ carry\ duties:\ members\ are\ asked\ to\ join\ wars\ and\ to\ help\ allies\.$/,function(m){return "الكتل والتحالفات تمنح دفاعًا مشتركًا وشروطًا تجارية. وتحمل واجبات: يُطلب من الأعضاء الانضمام إلى الحروب ومساعدة الحلفاء."}],
[/^Religion$/,function(m){return "الدين"}],
[/^Countries\ that\ share\ your\ religion\ start\ with\ better\ opinion\ of\ you\.\ Missionary\ work\ spreads\ yours,\ slowly,\ and\ may\ anger\ others\.$/,function(m){return "الدول التي تشاركك دينك تبدأ برأي أفضل فيك. العمل التبشيري ينشر دينك ببطء وقد يغضب الآخرين."}],
[/^Ideology$/,function(m){return "الأيديولوجيا"}],
[/^Shared\ ideology\ raises\ trust\ and\ trade\.\ Different\ ideologies\ lower\ it\ each\ day\ unless\ gifts\ and\ embassies\ offset\ the\ drift\.$/,function(m){return "الأيديولوجيا المشتركة ترفع الثقة والتجارة. والاختلاف يخفضها كل يوم ما لم تعوّض الهدايا والسفارات ذلك."}],
[/^Agents\ report\ on\ a\ country\.\ A\ higher\ spy\ level\ lowers\ the\ chance\ of\ exposure\.\ Exposed\ operations\ cost\ relations\ and\ may\ bring\ sanctions\.$/,function(m){return "العملاء يرفعون تقارير عن دولة. ارتفاع مستوى التجسس يقلل خطر الانكشاف. العمليات المكشوفة تكلّف علاقات وقد تجلب عقوبات."}],
[/^Achievements\ ((?:(?!\. [A-Z]).)+?)\ \/\ ((?:(?!\. [A-Z]).)+?)$/,function(m){return "الإنجازات "+mx(m[1])+" / "+mx(m[2])}],
[/^First\ Deal$/,function(m){return "أول صفقة"}],
[/^Sign\ a\ standing\ trade\ deal\.$/,function(m){return "وقّع صفقة تجارية دائمة."}],
[/^((?:(?!\. [A-Z]).)+?)\ Prestige$/,function(m){return mx(m[1])+" هيبة"}],
[/^Allied$/,function(m){return "متحالف"}],
[/^Form\ an\ alliance\.$/,function(m){return "أقم تحالفًا."}],
[/^Open\ Doors$/,function(m){return "أبواب مفتوحة"}],
[/^Open\ an\ embassy\.$/,function(m){return "افتح سفارة."}],
[/^Builder$/,function(m){return "البنّاء"}],
[/^Build\ ((?:(?!\. [A-Z]).)+?)\ new\ buildings\.$/,function(m){return "ابنِ "+mx(m[1])+" مباني جديدة."}],
[/^Lights\ On$/,function(m){return "الأنوار مضاءة"}],
[/^Keep\ full\ electricity\ for\ ((?:(?!\. [A-Z]).)+?)\ days\.$/,function(m){return "حافظ على الكهرباء الكاملة "+mx(m[1])+" يومًا."}],
[/^Conqueror$/,function(m){return "الفاتح"}],
[/^Beloved\ Leader$/,function(m){return "القائد المحبوب"}],
[/^Reach\ ((?:(?!\. [A-Z]).)+?)\ public\ mood\.$/,function(m){return "بلّغ المزاج العام "+mx(m[1])+"."}],
[/^One\ Year\ in\ Office$/,function(m){return "عام في الحكم"}],
[/^Reach\ day\ ((?:(?!\. [A-Z]).)+?)\.$/,function(m){return "بلغ اليوم "+mx(m[1])+"."}],
[/^Experienced$/,function(m){return "ذو خبرة"}],
[/^Reach\ leader\ level\ ((?:(?!\. [A-Z]).)+?)\.$/,function(m){return "بلغ مستوى القائد "+mx(m[1])+"."}],
[/^Steady\ Hands$/,function(m){return "أيادٍ ثابتة"}],
[/^Keep\ every\ minister\ loyal\ above\ ((?:(?!\. [A-Z]).)+?)\ on\ day\ ((?:(?!\. [A-Z]).)+?)\.$/,function(m){return "أبقِ كل وزير مواليًا فوق "+mx(m[1])+" في اليوم "+mx(m[2])+"."}],
[/^In\ the\ Black$/,function(m){return "في المنطقة الرابحة"}],
[/^Hold\ ((?:(?!\. [A-Z]).)+?)\ coins\.$/,function(m){return "امتلك "+mx(m[1])+" عملة."}],
[/^First\ Battle$/,function(m){return "أول معركة"}],
[/^Win\ a\ battle\.$/,function(m){return "اكسب معركة."}],
[/^Win\ and\ lose\ conditions$/,function(m){return "شروط الفوز والخسارة"}],
[/^Win:\ capture\ or\ lead\ 180\ countries,\ or\ have\ 181\ states\ follow\ your\ religion\ or\ ideology\ \(the\ ones\ that\ already\ share\ it\ count\),\ or\ finish\ the\ space\ program\.\ Lose:\ population\ falls\ below\ one\ tenth\ of\ its\ start,\ ending\ in\ revolt\.$/,function(m){return "الفوز: الاستيلاء على 180 دولة أو قيادتها، أو أن تتبع 181 دولة دينك أو أيديولوجيتك (وتُحسب الدول التي تشاركك بالفعل)، أو إنهاء برنامج الفضاء. الخسارة: انخفاض السكان إلى أقل من عُشر عددهم عند البداية وانتهاء الأمر بثورة."}],
[/^History$/,function(m){return "التاريخ"}],
[/^Nothing\ recorded\ yet\.$/,function(m){return "لا شيء مسجل بعد."}],
[/^Warheads\ ready:$/,function(m){return "الرؤوس الحربية الجاهزة:"}],
[/^\.\ You\ can\ only\ build\ more\ after\ all\ 6\ stages\.$/,function(m){return ". يمكنك بناء المزيد بعد إتمام المراحل الست."}],
[/^1\.\ Nuclear\ research$/,function(m){return "1. البحث النووي"}],
[/^((?:(?!\. [A-Z]).)+?)\ days,\ ((?:(?!\. [A-Z]).)+?)\ coins$/,function(m){return mx(m[1])+" يومًا، "+mx(m[2])+" عملة"}],
[/^Study\ the\ science\ of\ reactors\.$/,function(m){return "ادرس علم المفاعلات."}],
[/^2\.\ Uranium\ supply$/,function(m){return "2. إمدادات اليورانيوم"}],
[/^Secure\ ((?:(?!\. [A-Z]).)+?)\ uranium\ for\ the\ program\.$/,function(m){return "أمّن "+mx(m[1])+" من اليورانيوم للبرنامج."}],
[/^3\.\ Enrichment$/,function(m){return "3. التخصيب"}],
[/^Enrich\ fuel\ to\ weapon\ grade\.\ Needs\ 2\ labs\ and\ spare\ power\.$/,function(m){return "خصّب الوقود لدرجة السلاح. يحتاج مختبرين وطاقة فائضة."}],
[/^4\.\ Reactor$/,function(m){return "4. المفاعل"}],
[/^Run\ a\ reactor\ that\ breeds\ material\.$/,function(m){return "شغّل مفاعلًا ينتج المواد."}],
[/^5\.\ Weapon\ design$/,function(m){return "5. تصميم السلاح"}],
[/^Design\ a\ warhead\.\ Needs\ 3\ labs\.$/,function(m){return "صمّم رأسًا حربيًا. يحتاج 3 مختبرات."}],
[/^6\.\ Test$/,function(m){return "6. التجربة"}],
[/^A\ first\ test\.\ The\ world\ will\ notice\.$/,function(m){return "تجربة أولى. العالم سيلاحظ."}],
[/^Other\ states\ can\ detect\ the\ program\ from\ stage\ 3\ on:\ warnings,\ sanctions,\ sabotage\ and\ threats\.\ Nuclear\ states\ are\ rarely\ attacked\.\ Using\ a\ warhead\ starts\ an\ escalation\ that\ the\ whole\ world\ answers\.$/,function(m){return "يمكن للدول الأخرى كشف البرنامج من المرحلة 3: تحذيرات وعقوبات وتخريب وتهديدات. الدول النووية نادرًا ما تُهاجم. واستخدام رأس حربي يبدأ تصعيدًا يرد عليه العالم كله."}],
[/^Start:\ ((?:(?!\. [A-Z]).)+?)$/,function(m){return "ابدأ: "+mx(m[1])}],
[/^Top:\ ((?:(?!\. [A-Z]).)+?)$/,function(m){return "الأوائل: "+mx(m[1])}],
[/^You\ are\ first!$/,function(m){return "أنت الأول!"}],
[/^Long\-term\ goals$/,function(m){return "أهداف بعيدة المدى"}],
[/^Rival\ prestige\ is\ an\ estimate\.\ Each\ goal\ gives\ ((?:(?!\. [A-Z]).)+?)\ prestige\ once\.$/,function(m){return "هيبة الخصوم تقديرية. كل هدف يمنح "+mx(m[1])+" هيبة مرة واحدة."}],
[/^Capital\ region$/,function(m){return "إقليم العاصمة"}],
[/^North$/,function(m){return "الشمال"}],
[/^South$/,function(m){return "الجنوب"}],
[/^East$/,function(m){return "الشرق"}],
[/^West$/,function(m){return "الغرب"}],
[/^Coast$/,function(m){return "الساحل"}],
[/^Spy\ reports$/,function(m){return "تقارير التجسس"}],
[/^Reports\ from\ your\ spies\.\ They\ are\ never\ exact\.\ Numbers\ can\ be\ off\ by\ up\ to\ ((?:(?!\. [A-Z]).)+?)\.\ More\ spies\ means\ better\ reports\.\ Reliability:\ ((?:(?!\. [A-Z]).)+?)\.$/,function(m){return "تقارير من جواسيسك. ليست دقيقة أبدًا. قد تنحرف الأرقام حتى "+mx(m[1])+". مزيد من الجواسيس يعني تقارير أفضل. الموثوقية: "+mx(m[2])+"."}],
[/^Trade\ report$/,function(m){return "تقرير التجارة"}],
[/^Totals$/,function(m){return "الإجماليات"}],
[/^Imports\ \(value\)$/,function(m){return "الواردات (القيمة)"}],
[/^Exports\ \(value\)$/,function(m){return "الصادرات (القيمة)"}],
[/^Trade\ balance$/,function(m){return "الميزان التجاري"}],
[/^Imports\ by\ product$/,function(m){return "الواردات حسب المنتج"}],
[/^Exports\ by\ product$/,function(m){return "الصادرات حسب المنتج"}],
[/^None\ yet\.$/,function(m){return "لا شيء بعد."}],
[/^Standing\ deals$/,function(m){return "الصفقات الدائمة"}],
[/^No\ standing\ deals\.\ Open\ Trade,\ choose\ a\ product\ and\ partner,\ then\ tap\ Standing\ buy\ or\ Standing\ sell\.$/,function(m){return "لا صفقات دائمة. افتح التجارة واختر منتجًا وشريكًا ثم اضغط شراء دائم أو بيع دائم."}],
[/^Standing\ deals\ pay\ ((?:(?!\. [A-Z]).)+?)\ less\ than\ the\ spot\ price\ when\ buying\.\ War,\ an\ embargo\ or\ sanctions\ end\ a\ deal\ at\ once\.$/,function(m){return "الصفقات الدائمة تدفع أقل بنسبة "+mx(m[1])+" من السعر الفوري عند الشراء. الحرب أو الحظر أو العقوبات تنهي الصفقة فورًا."}],
[/^Economy\ research:\ ((?:(?!\. [A-Z]).)+?)\ production\ on\ every\ building\.$/,function(m){return "بحث الاقتصاد: "+mx(m[1])+" إنتاج في كل مبنى."}],
[/^Diplomacy\ research:\ ((?:(?!\. [A-Z]).)+?)\ on\ relations\ you\ gain\ and\ shorter\ diplomatic\ actions\.$/,function(m){return "بحث الدبلوماسية: "+mx(m[1])+" على العلاقات التي تكسبها وإجراءات دبلوماسية أقصر."}],
[/^Warfare\ research:\ ((?:(?!\. [A-Z]).)+?)\ attack\ power\.$/,function(m){return "بحث الحرب: "+mx(m[1])+" قوة هجوم."}],
[/^Research\ contracts\ signed:\ ((?:(?!\. [A-Z]).)+?)\ \(((?:(?!\. [A-Z]).)+?)\ each\ to\ every\ branch\)\.$/,function(m){return "العقود البحثية الموقعة: "+mx(m[1])+" ("+mx(m[2])+" لكل فرع)."}],
[/^Ten\ thousand\ coins\ as\ a\ present\.$/,function(m){return "عشرة آلاف عملة كهدية."}],
[/^Distance\ about\ ((?:(?!\. [A-Z]).)+?)\ km,\ so\ it\ takes$/,function(m){return "المسافة نحو "+mx(m[1])+" كم، لذا يستغرق"}],
[/^to\ build\.\ An\ embassy\ raises\ relations\ every\ day\ and\ is\ needed\ for\ trade,\ research\ contracts,\ pacts\ and\ alliances\.$/,function(m){return "للبناء. السفارة ترفع العلاقات كل يوم وهي مطلوبة للتجارة والعقود البحثية والمعاهدات والتحالفات."}],
[/^Chance\ they\ accept:\ about\ ((?:(?!\. [A-Z]).)+?)\.\ If\ they\ refuse,\ your\ coins\ are\ returned\.$/,function(m){return "فرصة قبولهم: نحو "+mx(m[1])+". إن رفضوا تُرد عملاتك."}],
[/^Both\ sides\ promise\ not\ to\ attack\.\ They\ may\ refuse\.\ Needs\ relations\ of\ 40\.$/,function(m){return "يتعهد الطرفان بعدم الاعتداء. قد يرفضون. يتطلب علاقات 40."}],
[/^Buy\ goods\ at\ ((?:(?!\. [A-Z]).)+?)\ off\.\ They\ may\ refuse\.\ Needs\ an\ embassy\.$/,function(m){return "اشترِ السلع بخصم "+mx(m[1])+". قد يرفضون. يتطلب سفارة."}],
[/^Sends\ ((?:(?!\. [A-Z]).)+?)\ of\ your\ infantry\ as\ a\ show\ of\ strength\.\ They\ come\ back\ after\ the\ visit\.$/,function(m){return "يرسل "+mx(m[1])+" من مشاتك كاستعراض للقوة. يعودون بعد الزيارة."}],
[/^Declare\ war\ and\ send\ an\ army\.\ Attacking\ a\ country\ with\ no\ reason\ hurts\ your\ reputation\.$/,function(m){return "أعلن الحرب وأرسل جيشًا. مهاجمة دولة دون سبب تضر بسمعتك."}],
[/^Start$/,function(m){return "ابدأ"}],
[/^They\ attack\ you$/,function(m){return "هم يهاجمونك"}],
[/^You\ attack\ them$/,function(m){return "أنت تهاجمهم"}],
[/^Their\ gains\ in\ your\ land:$/,function(m){return "مكاسبهم في أرضك:"}],
[/^Your\ gains\ in\ their\ land:$/,function(m){return "مكاسبك في أرضهم:"}],
[/^Your\ allies:$/,function(m){return "حلفاؤك:"}],
[/^Enemy\ bloc:\ none$/,function(m){return "كتلة العدو: لا شيء"}],
[/^Enemy\ bloc:\ ((?:(?!\. [A-Z]).)+?)$/,function(m){return "كتلة العدو: "+mx(m[1])}],
[/^Offer\ peace$/,function(m){return "اعرض السلام"}],
[/^Peace\ deal:\ ((?:(?!\. [A-Z]).)+?)$/,function(m){return "اتفاق سلام: "+mx(m[1])}],
[/^Front\ ((?:(?!\. [A-Z]).)+?)\.\ Better\ results\ need\ more\ progress\ on\ the\ front\.$/,function(m){return "الجبهة "+mx(m[1])+". النتائج الأفضل تحتاج تقدمًا أكبر على الجبهة."}],
[/^Ceasefire$/,function(m){return "وقف إطلاق النار"}],
[/^Stop\ fighting\.\ Nothing\ changes\ hands\.\ Exhaustion\ falls\.\ If\ you\ are\ losing\ it\ costs\ ((?:(?!\. [A-Z]).)+?)\ of\ your\ coins\ and\ 5\ reputation\.\ They\ may\ refuse\ while\ they\ are\ winning\.$/,function(m){return "أوقف القتال. لا شيء يتغير. يتراجع الإرهاق. إن كنت تخسر فهذا يكلّف "+mx(m[1])+" من عملاتك و5 سمعة. قد يرفضون وهم يربحون."}],
[/^Sign$/,function(m){return "وقّع"}],
[/^Tribute$/,function(m){return "جزية"}],
[/^They\ pay\ about\ ((?:(?!\. [A-Z]).)+?)\ coins\.$/,function(m){return "يدفعون نحو "+mx(m[1])+" عملة."}],
[/^Needs\ front\ ((?:(?!\. [A-Z]).)+?)$/,function(m){return "يتطلب جبهة "+mx(m[1])}],
[/^Reparations$/,function(m){return "تعويضات"}],
[/^They\ pay\ about\ ((?:(?!\. [A-Z]).)+?)\ coins\ and\ their\ army\ shrinks\ ((?:(?!\. [A-Z]).)+?)\.$/,function(m){return "يدفعون نحو "+mx(m[1])+" عملة ويتقلص جيشهم "+mx(m[2])+"."}],
[/^Territory$/,function(m){return "أرض"}],
[/^Take\ the\ country\.\ Its\ people\ and\ treasury\ join\ you\.$/,function(m){return "استولِ على الدولة. شعبها وخزينتها ينضمان إليك."}],
[/^Readiness$/,function(m){return "الجاهزية"}],
[/^Morale$/,function(m){return "المعنويات"}],
[/^Army\ power$/,function(m){return "قوة الجيش"}],
[/^Strength\ factor$/,function(m){return "عامل القوة"}],
[/^Upkeep\ per\ day$/,function(m){return "الصيانة في اليوم"}],
[/^Oil\ in\ store$/,function(m){return "النفط في المخزن"}],
[/^Armies\ marching$/,function(m){return "الجيوش الزاحفة"}],
[/^Last\ battle$/,function(m){return "آخر معركة"}],
[/^No\ battles\ yet$/,function(m){return "لا معارك بعد"}],
[/^Readiness\ ((?:(?!\. [A-Z]).)+?)$/,function(m){return "الجاهزية "+mx(m[1])}],
[/^Morale\ ((?:(?!\. [A-Z]).)+?)$/,function(m){return "المعنويات "+mx(m[1])}],
[/^War\ exhaustion\ ((?:(?!\. [A-Z]).)+?)$/,function(m){return "إرهاق الحرب "+mx(m[1])}],
[/^Victory\ at\ ((?:(?!\. [A-Z]).)+?)$/,function(m){return "نصر في "+mx(m[1])}],
[/^Defeat\ at\ ((?:(?!\. [A-Z]).)+?)$/,function(m){return "هزيمة في "+mx(m[1])}],
[/^((?:(?!\. [A-Z]).)+?)\ vs\ ((?:(?!\. [A-Z]).)+?)$/,function(m){return mx(m[1])+" مقابل "+mx(m[2])}],
[/^No\ battles\ yet\.$/,function(m){return "لا معارك بعد."}],
[/^Low\ oil\ lowers\ readiness\.\ Defeats\ lower\ morale\ and\ cost\ coins\.\ Exhaustion\ fades\ with\ time\.$/,function(m){return "انخفاض النفط يقلل الجاهزية. الهزائم تخفض المعنويات وتكلّف عملات. الإرهاق يتلاشى مع الوقت."}],
[/^·\ relations\ ((?:(?!\. [A-Z]).)+?)$/,function(m){return "· العلاقات "+mx(m[1])}],
[/^Troops$/,function(m){return "القوات"}],
[/^Supplies$/,function(m){return "الإمدادات"}],
[/^Money$/,function(m){return "المال"}],
[/^Join\ war$/,function(m){return "الانضمام إلى الحرب"}],
[/^Each\ ally\ decides\ by\ relations,\ treaty\ age,\ its\ own\ wars\ and\ army:\ full\ help,\ limited\ help,\ a\ delay,\ or\ refusal\.\ Trust\ with\ allies:\ ((?:(?!\. [A-Z]).)+?)\.\ Next\ attack\ bonus\ from\ allies:\ ((?:(?!\. [A-Z]).)+?)\.$/,function(m){return "يقرر كل حليف بحسب العلاقات وعمر المعاهدة وحروبه وجيشه: مساعدة كاملة أو محدودة أو تأجيل أو رفض. الثقة مع الحلفاء: "+mx(m[1])+". مكافأة الهجوم القادم من الحلفاء: "+mx(m[2])+"."}],
[/^Readiness\ and\ morale\ set\ your\ strength\ at\ ((?:(?!\. [A-Z]).)+?)\.$/,function(m){return "الجاهزية والمعنويات تحدد قوتك عند "+mx(m[1])+"."}],
[/^Readiness\ and\ morale\ set\ your\ strength\ at\ ((?:(?!\. [A-Z]).)+?)\.\ Economic\ damage:\ ((?:(?!\. [A-Z]).)+?)\ coins\.$/,function(m){return "الجاهزية والمعنويات تحدد قوتك عند "+mx(m[1])+". الضرر الاقتصادي: "+mx(m[2])+" عملة."}],
[/^Strength\ ((?:(?!\. [A-Z]).)+?)\ \(readiness\ ((?:(?!\. [A-Z]).)+?),\ morale\ ((?:(?!\. [A-Z]).)+?)\)\.\ Upkeep\ ((?:(?!\. [A-Z]).)+?)\ \/\ day\.$/,function(m){return "القوة "+mx(m[1])+" (الجاهزية "+mx(m[2])+"، المعنويات "+mx(m[3])+"). الصيانة "+mx(m[4])+" / يوم."}],
[/^Readiness,\ morale,\ upkeep,\ last\ battle\.$/,function(m){return "الجاهزية والمعنويات والصيانة وآخر معركة."}],
[/^Open$/,function(m){return "افتح"}],
[/^\+5\ prestige\ from\ the\ gift$/,function(m){return "+5 هيبة من الهدية"}],
[/^\+5\ gems\ from\ the\ gift$/,function(m){return "+5 جواهر من الهدية"}],
[/^The\ daily\ gift\ is\ not\ ready\ yet$/,function(m){return "الهدية اليومية ليست جاهزة بعد"}],
/* end ui templates */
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
[/^Sent:\ ((?:(?!\. [A-Z]).)+?)\.$/,function(m){return "القوة المرسلة: "+mx(m[1])+"."}],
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
[/^((?:(?!\. [A-Z]).)+?)\ AI\ countries\ are\ hit\ too,\ and\ many\ change\ plans\ for\ about\ 60\ days\.$/,function(m){return "الدول التي يديرها الحاسوب ("+mx(m[1])+") تتأثر أيضًا، وكثير منها يغيّر خططها نحو 60 يومًا."}],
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
[/^(.+?)'s economy is (booming|shrinking): (.+?)\.?$/,function(m){var w=({'trade deals':'اتفاقيات التجارة','at war':'الحرب','sanctions and boycotts':'العقوبات والمقاطعة','high oil prices':'ارتفاع أسعار النفط','low oil prices':'انخفاض أسعار النفط','heavy military spending':'الإنفاق العسكري الكبير','allies':'الحلفاء','strong local demand':'قوة الطلب المحلي','weak local demand':'ضعف الطلب المحلي'})[m[3].toLowerCase()]||(tu(m[3])||m[3]).trim();return 'اقتصاد '+nm(m[1])+' '+(m[2]==='booming'?'مزدهر':'يتقلص')+': '+w}],
[/^Paused while open$/,function(){return 'متوقفة أثناء الفتح'}],[/^Paused$/,function(){return 'متوقفة'}],
[/^(.+), day (\d+)(?: \((.+)\))?$/,function(m){var n=nm(m[1]);if(n===m[1]&&/^[A-Za-z]/.test(n)&&!/^[A-Z]/.test(n))return null;return nameAr(m[1])+'، اليوم \u2066'+m[2]+'\u2069'+(m[3]?' ('+m[3].replace(/autosave/,'حفظ تلقائي').replace(/manual slot (\d+)/,'حفظ يدوي في الخانة $1')+')':'')}],
[/^Build in (.+) \(rel (\d+)%\)$/,function(m){return 'ابنِ في '+nm(m[1])+' (العلاقات \u2066'+m[2]+'%\u2069)'}],
[/^Build \((\S+)\)$/,function(m){return 'ابنِ (\u2066'+m[1]+'\u2069)'}],
[/^Hostile$/,function(){return 'عدائية'}],[/^Gifts$/,function(){return 'الهدايا'}],
[/^(! )?(.+): (final warning|warning), (\d+) days?$/,function(m){return (m[1]?'\u200f! ':'')+(m[3]==='warning'?'تحذير':'تحذير أخير')+': '+nm(m[2])+'\u060c '+ard(m[4])}],
[/^(! )?(.+): (\d+) days? left$/,function(m){var q=tu(m[2]);return '\u2067'+(m[1]?'! ':'')+((q&&q.trim())||m[2])+': متبقي '+ard(m[3])+'\u2069'}],
[/^([\d.,]+[kKMB]?) coins \(have ([\d.,]+[kKMB]?)\)$/,function(m){return '\u2066'+m[1]+'\u2069 عملة (المتوفر \u2066'+m[2]+'\u2069)'}],
[/^Strait of Hormuz: (.+) charges you extra because relations are bad \((\d+)%\)\.$/,function(m){return 'مضيق هرمز: '+nm(m[1])+' تفرض عليك رسومًا إضافية لأن العلاقات سيئة (\u2066'+m[2]+'%\u2069).'}],
[/^Strait of Hormuz: (.+) is at war and searches ships\. Shipping costs rise\.$/,function(m){return 'مضيق هرمز: '+nm(m[1])+' في حالة حرب وتفتش السفن. ترتفع تكاليف الشحن.'}],
[/^(.+) and (.+) formed a coalition against (.+)\.$/,function(m){return nm(m[1])+' و'+nm(m[2])+' شكّلتا تحالفًا ضد '+nm(m[3])+'.'}],
[/^Resource cut-off: (\d+) trade deals? with (.+) (?:were|was) stopped\.$/,function(m){return 'قطع الموارد: أُوقفت '+m[1]+' اتفاقيات تجارية مع '+nm(m[2])+'.'}],
[/^(.+) steps in to defend (.+)\.$/,function(m){return nm(m[1])+' تتدخل للدفاع عن '+nm(m[2])+'.'}],
[/^(.+) declared war on (.+) after an ultimatum\.$/,function(m){return nm(m[1])+' أعلنت الحرب على '+nm(m[2])+' بعد إنذار.'}],
[/^(.+) and (.+) formed a defensive alliance(?: because of tension with (.+))?\.$/,function(m){return nm(m[1])+' و'+nm(m[2])+' شكّلت تحالفًا دفاعيًا'+(m[3]?' بسبب التوتر مع '+(m[3]==='you'?'بلدك':nm(m[3])):'')+'.'}],
[/^(.+) raises defense spending because of (?:tension with (.+)|its goal: (.+))\.$/,function(m){var w=m[2]?'التوتر مع '+(m[2]==='you'?'بلدك':nm(m[2])):('هدفها: '+(tu(m[3])||m[3]).trim());return nm(m[1])+' ترفع الإنفاق الدفاعي بسبب '+w+'.'}],
[/^(.+) buys (.+) from (.+) to cover a shortage\.$/,function(m){var r=ru(m[2]);return nm(m[1])+' تشتري '+r+' من '+nm(m[3])+' لتغطية النقص.'}],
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
[/^(Infantry|APC|Cannons|Tanks|Helicopters|Bombers|Submarines|Aircraft Carriers|Warships):$/,function(m){var U={Infantry:'المشاة',APC:'ناقلات الجند',Cannons:'المدفعية',Tanks:'الدبابات',Helicopters:'المروحيات',Bombers:'القاذفات',Submarines:'الغواصات','Aircraft Carriers':'حاملات الطائرات',Warships:'السفن الحربية'};return U[m[1]]+':'}],
[/^(?:Sent|Your attack) force (\S+) (?:vs|مقابل) defending force (\S+) \(each swings (\d+)% by luck\)$/,function(m){return 'قوة هجومك \u2066'+m[1]+'\u2069 مقابل القوة المدافعة \u2066'+m[2]+'\u2069 (يتأرجح كل جانب \u2066'+m[3]+'%\u2069 بالحظ)'}],
[/^Your force: (\S+) (?:vs|مقابل) their defence: (\S+?)(\. Likely to lose\.)?$/,function(m){return 'قوتك: \u2066'+m[1]+'\u2069 مقابل دفاعهم: \u2066'+m[2]+'\u2069'+(m[3]?'. الخسارة مرجحة.':'')}],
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
 [/^(.+) buys (Food|Wood|Iron|Oil|Gold|Concrete|Steel|Uranium|Coal|Copper|Gas|Rubber|Rare Earth Metals|Aluminium|Aluminum) from (.+) to cover a shortage\.$/,function(m){return nameAr(m[1])+' تشتري '+ru(m[2])+' من '+nameAr(m[3])+' لسد النقص.'}],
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
 [/^([\d.,]+) (day|days|month|months|year|years)(?: \((\d+) days\))? per level at your current speed\.$/,function(m){var u={day:'يوم',days:'أيام',month:'شهر',months:'أشهر',year:'سنة',years:'سنوات'}[m[2]];return m[1]+' '+u+(m[3]?' ('+ard(m[3])+')':'')+' لكل مستوى بسرعتك الحالية.'}],
 [/^(\d+) prestige$/,function(m){return m[1]+' مكانة'}],
 [/^\(([\d.,kM]+) per unit\)$/,function(m){return '('+m[1]+' للوحدة)'}],
 [/^Standing buy and sell need an embassy in (.+?)\.{1,2} Open one from its country card\.$/,function(m){var n=nameAr(m[1])!==m[1]?nameAr(m[1]):nameAr(m[1]+'.');return 'الشراء والبيع الدائمان يحتاجان سفارة في '+n+'. افتح واحدة من بطاقة الدولة.'}],
 [/^([A-Z][A-Za-z ]+)\.$/,function(m){var a=nm(m[1]);return a&&a!==m[1]?a+'.':null}],
 [/^Open Build, Food: build ([\d٠-٩]+) Farms\.$/,function(m){return 'افتح البناء، الغذاء: ابنِ '+m[1]+' مزارع.'}],
 [/^You were away for\s*$/,function(){return 'غبت لمدة '}],
 [/^(\d+) (minute|minutes|hour|hours|day|days)$/,function(m){var u={minute:'دقيقة',minutes:'دقيقة',hour:'ساعة',hours:'ساعة',day:'يوم',days:'يوماً'}[m[2]];return (m[2]==='day'||m[2]==='days')?ard(m[1]):m[1]+' '+u}],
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
 [/^(\d+)d$/,function(m){return ard(m[1])}],[/^(\d+) ?wk$/,function(m){return m[1]+'أس'}],[/^(\d+) ?mo$/,function(m){return m[1]+'شه'}],[/^([\d.]+)y$/,function(m){return m[1]+'س'}],
 [/^(.+) \u00b7 (\d\d-\d\d-\d{4})$/,function(m){var a=G.AR4&&AR4.s&&AR4.s[m[1]];return a?a+' \u00b7 \u2066'+m[2]+'\u2069':null}],
 [/^(\d\d-\d\d-\d{4})$/,function(m){return '\u2066'+m[1]+'\u2069'}],
 [/^Army marching on (.+): arrives in (\d+) days$/,function(m){return 'الجيش يزحف نحو '+nm(m[1])+': يصل خلال '+ard(m[2])}],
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
 [/^(\d+) days?$/,function(m){return ard(m[1])}],
 [/^Cost:$/,function(){return 'التكلفة:'}],[/^Speed:$/,function(){return 'السرعة:'}],
 [/^(.+?) \((\d+) days\) at your current speed\.$/,function(m){return dur(m[1])+' ('+ard(m[2])+') بسرعتك الحالية.'}],
 [/^needs a Research Lab\.$/,function(){return 'يحتاج مختبر أبحاث.'}],
 [/^([\d.,kKM]+) coins\.$/,function(m){return m[1]+' عملة.'}],
 [/^x([\d.]+) \(labs x([\d.]+), scientists x([\d.]+), power x([\d.]+), funding x([\d.]+)\)\.$/,function(m){return '\u2066x'+m[1]+'\u2069 (المختبرات x'+m[2]+'، العلماء x'+m[3]+'، الكهرباء x'+m[4]+'، التمويل x'+m[5]+').'}],
 [/^0, build a lab\.$/,function(){return '0، ابنِ مختبراً.'}],
 [/^(.+)\.$/,function(m){var a=G.AR4&&AR4.s&&AR4.s[m[1]];return a?a+'.':null}],
 [/^Tier (\w+)\. Level (\d)\/5\.$/,function(m){return 'الفئة '+m[1]+'. المستوى '+m[2]+'/5.'}],
 [/^Effect:$/,function(){return 'الأثر:'}],[/^Opens:$/,function(){return 'يفتح:'}],[/^Needs:$/,function(){return 'يتطلب:'}],[/^Time:$/,function(){return 'الوقت:'}],
 [/^(.+)\. Now: \+(\d+)%\.$/,function(m){var e=effT(m[1].replace(/^\+/,'+'));return e?e+'. الآن: '+sg('+'+m[2]+'%')+'.':null}],
 [/^nothing, a starting card\.$/,function(){return 'لا شيء، بطاقة بداية.'}],
 [/^nothing, last tier\.$/,function(){return 'لا شيء، آخر فئة.'}],
 [/^(.+ \(\d\/5\))\.$/,function(m){return nl(m[1])+'.'}],
 [/^(\d+) days\. Research contracts with other countries make it shorter\.$/,function(m){return ard(m[1])+'. عقود البحث مع الدول الأخرى تجعله أقصر.'}],
 [/^(\d+) days \((\d+)% shorter from (\d+) research contracts\)\.$/,function(m){return ard(m[1])+' ('+m[2]+'% أقصر بفضل '+m[3]+' عقود بحث).'}],
 [/^Labs are busy\.$/,function(){return 'المختبرات مشغولة.'}],
 [/^(\d+) d\.$/,function(m){return ard(m[1])}],
 [/^(\d+)\/(\d+) cards$/,function(m){return m[1]+'/'+m[2]+' بطاقة'}],
 [/^Cost (.+)$/,function(m){return 'التكلفة '+LRM+m[1]}],
 [/^Prestige \+(\d+)$/,function(m){return 'المكانة '+sg('+'+m[1])}],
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
 [/^(\d+) d left [·\u00b7] (\d+)%$/,function(m){return 'متبقي '+ard(m[1])+' · '+m[2]+'%'}],
 [/^Not enough (.+) \(need (.+), have (.+)\)(?:\. Not enough .+)?$/,function(m){return 'لا يوجد ما يكفي من '+(m[1]==='coins'?'العملات':nm(m[1]))+' (المطلوب '+m[2]+'، المتاح '+m[3]+')'}],
 [/^Tax rate (\d+)% \(tax income x([\d.]+)\)$/,function(m){return 'معدل الضريبة '+m[1]+'% (دخل الضرائب ×'+m[2]+')'}],
 [/^Tax collected per day$/,function(){return 'الضرائب المحصلة يومياً'}],
 [/^Net income per day \(after all costs\)$/,function(){return 'صافي الدخل اليومي (بعد كل التكاليف)'}],
 [/^Declare war on (.+?)(\?)?$/,function(m){return 'إعلان الحرب على '+nm(m[1])+(m[2]?'\u061f':'')}],
 [/^We have not dealt with you before\. Show us what kind of neighbour you will be\.$/,function(){return 'لم نتعامل معكم من قبل. أرونا أي نوع من الجيران ستكونون.'}],
 [/^We have heard good things about you\. Let us get to know each other\.$/,function(){return 'سمعنا عنكم كلاماً طيباً. دعونا نتعارف.'}],
 [/^Friendly states:$/,function(){return 'دول صديقة:'}],
 [/^We remember the war\. Do not expect warm words from us yet\.$/,function(){return 'نتذكر الحرب. لا تتوقعوا منا كلمات دافئة بعد.'}],
 [/^We have not dealt with you before\. Let us see what kind of partner you will be\.$/,function(){return 'لم نتعامل معكم من قبل. لنر أي نوع من الشركاء ستكونون.'}],
 [/^Research: (.+)$/,function(m){return 'بحث: '+(tu(m[1])||m[1])}],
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
 [/^Lab (\d): busy, (.+) \((\d+) d\.\)$/,function(m){var q=tu(m[2]);return 'المختبر '+m[1]+': مشغول، '+(q&&q.trim()||m[2])+' ('+ard(m[3])+')'}],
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
 if((m=/^\+(\d+)% (.+) output per level$/.exec(e)))return sg('+'+m[1]+'%')+' إنتاج '+nm(m[2])+' لكل مستوى';
 if((m=/^\+(\d+)% tax income per level$/.exec(e)))return sg('+'+m[1]+'%')+' دخل الضرائب لكل مستوى';
 if((m=/^\+(\d+)% production on all buildings per level$/.exec(e)))return sg('+'+m[1]+'%')+' إنتاج كل المباني لكل مستوى';
 if((m=/^\+(\d+)% power for (.+) per level$/.exec(e)))return sg('+'+m[1]+'%')+' قوة '+nm(m[2])+' لكل مستوى';
 if((m=/^\+(\d+)% attack power per level$/.exec(e)))return sg('+'+m[1]+'%')+' قوة الهجوم لكل مستوى';
 if((m=/^\+(\d+)% relation gains per level$/.exec(e)))return sg('+'+m[1]+'%')+' مكاسب العلاقات لكل مستوى';
 if((m=/^Moves your space program forward \((\d+) step per level\)$/.exec(e)))return 'يدفع برنامج الفضاء خطوة إلى الأمام ('+m[1]+' لكل مستوى)';
 return null}

function ard(n,u){u=u||'day';var W={day:['يوم','يوم واحد','يومان','أيام','يومًا'],week:['أسبوع','أسبوع واحد','أسبوعان','أسابيع','أسبوعًا'],month:['شهر','شهر واحد','شهران','أشهر','شهرًا'],year:['سنة','سنة واحدة','سنتان','سنوات','سنة']}[u];var v=parseFloat(n),w;if(!(v===Math.floor(v)))w=W[0];else if(v===1)w=W[1];else if(v===2)w=W[2];else if(v>=3&&v<=10)w=W[3];else w=W[4];return(v===1||v===2)&&v===Math.floor(v)?w:'\u2066'+n+'\u2069 '+w}
function dur(x){var m=/^([\d.]+) (day|days|week|weeks|month|months|year|years)$/.exec(x);if(!m)return x;return ard(m[1],m[2].replace(/s$/,''))}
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
  if((m=/^(?:Branch b|B)onus \+(\d+)%$/.exec(p)))return (/^Branch/.test(p)?'مكافأة الفرع ':'المكافأة ')+sg('+'+m[1]+'%');
  if((m=/^Labs (\d)\/(\d)( \(2nd lab after 8 researches\))?$/.exec(p)))return 'المختبرات '+m[1]+'/'+m[2]+(m[3]?' (المختبر الثاني بعد 8 أبحاث)':'');
  if((m=/^Labs busy: (\d) of (\d)$/.exec(p)))return 'المختبرات المشغولة: '+m[1]+' من '+m[2];
  if((m=/^Lab 2 opens after 8 different cards \((\d)\/8\)$/.exec(p)))return 'المختبر الثاني يفتح بعد 8 بطاقات مختلفة ('+m[1]+'/8)';
  if((m=/^Labs at half speed: power shortage$/.exec(p)))return 'المختبرات بنصف السرعة: نقص الكهرباء';
  if((m=/^Contracts (\d+) \(-(\d+)% time\)$/.exec(p)))return 'العقود '+m[1]+' (\u2212'+m[2]+'% من الوقت)';
  return p}).join(' \u00b7 ')}
function tlabs(t){if(!/^Lab [12]/.test(t)||t.indexOf(' | ')<0)return null;
 return t.split(' | ').map(function(p){var m;
  if((m=/^Lab ([12]):? idle$/.exec(p)))return 'المختبر '+m[1]+': فارغ';
  if((m=/^Lab ([12]): (.+) \((\d+) d\.\)$/.exec(p))){var nm=tu(m[2]);return 'المختبر '+m[1]+': '+(nm&&nm.trim()||m[2])+' ('+ard(m[3])+')'}
  if((m=/^Lab 2 opens after 8 different cards \((\d)\/8\)$/.exec(p)))return 'المختبر الثاني يفتح بعد 8 بطاقات مختلفة ('+m[1]+'/8)';
  if((m=/^Contracts: (\d+) \(-(\d+)% time\)$/.exec(p)))return 'العقود: '+m[1]+' (\u2212'+m[2]+'% من الوقت)';
  return p}).join(' | ')}
var SW54={"The plan":"الخطة","The factory question":"سؤال المصنع","The line, again":"الخط مرة أخرى","The election date":"موعد الانتخابات","Your own people":"شعبك","The hard winter":"الشتاء القاسي","The verdict of the third act":"حكم الفصل الثالث","The question of who comes next":"سؤال من يأتي بعدك","The generals ask again":"الجنرالات يسألون مرة أخرى","The historians ask for the files":"المؤرخون يطلبون الملفات","Other governments will watch how we handle this.":"ستراقب الحكومات الأخرى كيف نتعامل مع هذا.","Grand strategy":"الاستراتيجية الكبرى","Famine":"مجاعة","Oil shock":"صدمة نفط","A new disease spreads. Hospitals are full.":"ينتشر مرض جديد. المستشفيات ممتلئة.","Oil prices jump. Budgets shrink everywhere.":"ترتفع أسعار النفط. الميزانيات تتقلص في كل مكان.","Harvests fail in many regions. Food is short.":"تفشل المحاصيل في مناطق كثيرة. الغذاء شحيح.","Coalition against the strongest state.":"تحالف ضد الدولة الأقوى.","Isle of Man":"جزيرة مان","Votes in the UN":"الأصوات في الأمم المتحدة","Towards you":"تجاه بلدك","Status":"الحالة","Balance of forces":"ميزان القوى","Trade routes with you":"الطرق التجارية معك","Their world":"عالمهم","none known":"لا معروف","Resource deposits":"رواسب الموارد","Actions":"الإجراءات","Trade deal":"صفقة تجارية","Seller":"البائع","Buyer":"المشتري","Goods":"البضائع","Why:":"السبب:","Started":"بدأت","Ends":"تنتهي","Price":"السعر","Raid risk":"خطر الغارات","Front:":"الجبهة:","none":"لا أحد","Since":"منذ","Runs until":"يستمر حتى","How it started:":"كيف بدأت:","when you cancel it":"عند إلغائك لها","You attack":"أنت تهاجم","They attack you":"هم يهاجمونك","Their gains in your land:":"مكاسبهم في أرضك:","Your allies:":"حلفاؤك:","Enemy bloc:":"كتلة العدو:","Standing":"المكانة","World standing":"المكانة العالمية","Strongest armies abroad":"أقوى الجيوش في الخارج","Diplomacy":"الدبلوماسية","Economy now":"الاقتصاد الآن","Allies":"الحلفاء","Area":"المساحة","Army rank":"ترتيب الجيش","Army":"الجيش","At war with":"في حرب مع","Best relations":"أفضل العلاقات","Capital":"العاصمة","Country":"الدولة","Ideology":"الأيديولوجيا","Neighbours":"الجيران","Population rank":"ترتيب السكان","Religion":"الدين","Treasury":"الخزينة","Worst relations":"أسوأ العلاقات","Captured":"محتلة","Neutral":"محايد","Alliance":"تحالف","Your allies: none":"حلفاؤك: لا أحد","Resources (bar: days of cover when falling, stock vs 30 days of output when growing)":"الموارد (الشريط: أيام التغطية عند التراجع، المخزون مقابل 30 يومًا من الإنتاج عند النمو)","concrete":"خرسانة","gold":"ذهب","iron":"حديد","wood":"خشب","rare":"نادرة","oil":"نفط","food":"غذاء","uranium":"يورانيوم","coal":"فحم","gas":"غاز","copper":"نحاس","stone":"حجر","No answer was given. The matter passed.":"لم تُعطَ إجابة. فات الأمر.","Talk to their leader":"تحدث مع قائدهم","Destroy":"دمّر","Keep it":"احتفظ به","Power plants":"محطات الطاقة","Government":"الحكومة","Claim":"استلم","Add":"أضف","Business":"الأعمال","Calm":"تهدئة","Drop":"إسقاط","Attack anyway":"هاجم على أي حال","Send troops":"أرسل القوات","Peace deal":"اتفاق سلام","End":"إنهاء","Prudent":"حذر","Dove":"حمامة","Hardliner":"متشدد","Caring":"رعوي","Reformer":"إصلاحي","Country sheet":"بطاقة الدولة","Build a warhead":"ابنِ رأساً حربياً","Agree":"موافق","Appoint":"عيّن","Replace":"استبدل","Repeal":"ألغِ","Locked":"مقفل","Pass":"أقرّ","Haptics (vibration)":"الاهتزاز","Germany declared war on Poland.":"أعلنت ألمانيا الحرب على بولندا.","Samir Hadley":"سمير هادلي","Leila Corvane":"ليلى كورفين","Tomas Verin":"توماس فيرين","Marek Ostrand":"مارك أوستراند","Nadia Pellor":"نادية بيلور","Karim Darrow":"كريم دارو","Hana Lunden":"هناء لوندن","Tarek Halvane":"طارق هالفان","French Lands":"الأراضي الفرنسية","The people fell below a tenth of what they were. They rose against you and the government is gone. The game is over.":"انخفض الشعب إلى أقل من عُشر ما كان عليه. ثاروا عليك وسقطت الحكومة. انتهت اللعبة.","Approval among the people. Food, power, jobs, taxes and your decisions move it. Below 40% expect protests.":"التأييد بين الشعب. يحركه الغذاء والطاقة والوظائف والضرائب وقراراتك. تحت 40% توقع احتجاجات.","Panama Canal":"قناة بنما","Strait of Gibraltar":"مضيق جبل طارق","Strait of Malacca":"مضيق ملقا","Strait of Hormuz":"مضيق هرمز","Oil and coal": "النفط والفحم", "Medium: breakdowns and fires": "متوسطة: أعطال وحرائق", "None (river water)": "لا شيء (مياه النهر)", "Low: dams are costly to repair": "منخفضة: إصلاح السدود مكلف", "Low air, hazardous waste": "تلوث هواء منخفض، ونفايات خطرة", "Low chance, severe if it happens": "احتمال منخفض، وخطورة شديدة إن وقع", "None (sun and wind)": "لا شيء (الشمس والرياح)", "Armed forces": "القوات المسلحة", "A strong army, order, conscription": "جيش قوي، ونظام، وتجنيد", "Raise the defence budget": "رفع ميزانية الدفاع", "Business owners": "أصحاب الأعمال", "Low taxes, privatization, open trade": "ضرائب منخفضة، وخصخصة، وتجارة مفتوحة", "Create jobs and cut unemployment": "توفير الوظائف وخفض البطالة", "Religious leaders": "رجال الدين", "Stable order, education, restrained media": "نظام مستقر، وتعليم، وإعلام منضبط", "Limit corrosive media": "الحد من الإعلام الهدّام", "Compulsory service. Larger army, lower mood.": "خدمة إلزامية. جيش أكبر ومزاج أقل.", "Food and fuel subsidies": "دعم الغذاء والوقود", "Cheaper basics. Higher mood, costs the treasury.": "سلع أساسية أرخص. مزاج أعلى، ويكلف الخزينة.", "Sell state firms. Income now, anger among workers.": "بيع شركات الدولة. دخل الآن، وغضب بين العمال.", "Open immigration": "فتح باب الهجرة", "Population grows. Some voters object.": "يزداد السكان. ويعترض بعض الناخبين.", "Universal healthcare": "رعاية صحية شاملة", "Healthier people. High cost.": "شعب أكثر صحة. تكلفة عالية.", "Free education": "تعليم مجاني", "Long-term mood and skills. High cost.": "مزاج ومهارات على المدى البعيد. تكلفة عالية.", "Security law": "قانون الأمن", "More police powers. Lower coup risk, less media freedom.": "صلاحيات شرطة أوسع. خطر انقلاب أقل، وحرية إعلام أقل.", "Destroy embassy": "هدم السفارة", "Both labs are busy": "كلا المختبرين مشغول", "You have the basic resources.": "لديك الموارد الأساسية.", "The strike is over.": "انتهى الإضراب.", "Sabotage at a power station": "تخريب في محطة كهرباء", "Foreign sabotage": "تخريب أجنبي", "Output factor (power x workers x mood)": "معامل الإنتاج (الطاقة × العمال × المزاج)", "Already at zero": "وصل إلى الصفر بالفعل", "Maximum level": "أقصى مستوى", "All missions complete. Keep ruling.": "اكتملت كل المهام. واصل الحكم.", "Blow up their grid: their army power drops 6% and their people riot.": "تفجير شبكتهم: تنخفض قوة جيشهم 6% ويثور شعبهم.", "Burn their stores: their population drops 1% and refugees may flee.": "حرق مخازنهم: ينخفض سكانهم 1% وقد يفرّ لاجئون.", "Sink shipping": "إغراق الشحن", "Sink their convoys: all their trade routes end.": "إغراق قوافلهم: تنتهي كل طرقهم التجارية.", "Food is short. People eat more than your farms grow.": "الغذاء شحيح. الناس يأكلون أكثر مما تنتجه مزارعك.", "Trade between them grew, so they made it a defence pact.": "نمت التجارة بينهما، فحوّلاها إلى معاهدة دفاع.", "Army on the march": "جيش في طريقه", "An ally helps in war. They may refuse. Needs a pact and relations of 65.": "الحليف يساعد في الحرب. وقد يرفض. يتطلب معاهدة وعلاقات 65.", "Repaired the damaged grid.": "تم إصلاح الشبكة المتضررة.", "Keep some spare power (builds plants)": "الاحتفاظ بطاقة احتياطية (تبني محطات)", "Never let food run out (buys grain)": "عدم نفاد الغذاء أبدًا (يشتري الحبوب)", "Repair damage after sabotage": "إصلاح الأضرار بعد التخريب", "Open embassies in friendly neighbours": "فتح سفارات في الجيران الأصدقاء", "Embassies in friendly neighbours": "سفارات في الجيران الأصدقاء", "Send spies or raise your spy network to level 2 to see it.": "أرسل جواسيس أو ارفع شبكتك إلى المستوى 2 لتراه.", "Much weaker than you": "أضعف منك بكثير", "Weaker than you": "أضعف منك", "Stronger than you": "أقوى منك", "Far stronger than you": "أقوى منك بكثير", "No special resources": "لا موارد خاصة", "Open an embassy in this country. Relations grow slowly every day.": "افتح سفارة في هذا البلد. تنمو العلاقات ببطء كل يوم.", "Both sides promise not to attack. Needs relations of 40 or more.": "يتعهد الطرفان بعدم الهجوم. يتطلب علاقات 40 أو أكثر.", "Relations must be at least 40": "يجب ألا تقل العلاقات عن 40", "An ally sends troops when you call. Needs a pact and relations of 65.": "يرسل الحليف قوات عند طلبك. يتطلب معاهدة وعلاقات 65.", "Relations must be at least 65": "يجب ألا تقل العلاقات عن 65", "Terminate Trade Agreement": "إنهاء الاتفاقية التجارية", "Buy resources from this country at a 15% discount.": "اشترِ الموارد من هذا البلد بخصم 15%.", "Lift Sanctions": "رفع العقوبات", "Cut their trade. Their treasury shrinks every day and relations fall.": "قطع تجارتهم. تتقلص خزينتهم كل يوم وتتراجع العلاقات.", "Sabotage failed. Your agents were caught.": "فشل التخريب. تم القبض على عملائك.", "Build Premium Products Factory": "بناء مصنع المنتجات الفاخرة", "Collect Food": "جمع الغذاء", "Sign a Trade Agreement": "توقيع اتفاقية تجارية", "Finish a Research Level": "إنهاء مستوى بحث", "No money for culture and sports. Funding stopped.": "لا مال للثقافة والرياضة. توقف التمويل.", "Military: countries captured": "العسكرية: دول تم الاستيلاء عليها", "Army upkeep per day": "تكلفة الجيش في اليوم", "Health funding": "تمويل الصحة", "No deposits. Buy what you lack.": "لا توجد مكامن. اشترِ ما ينقصك.", "Open for 90 days after talks.": "مفتوح لمدة 90 يومًا بعد المحادثات.", "No cold neighbour with a large army. Borders are calm.": "لا جار بارد لديه جيش كبير. الحدود هادئة.", "Every friendly neighbour already has an embassy.": "كل جار صديق لديه سفارة بالفعل.", "No fresh reports.": "لا تقارير جديدة.", "Faith groups": "الجماعات الدينية", "Jobs are staffed": "الوظائف مشغولة", "Food is short": "الغذاء شحيح", "Food is enough": "الغذاء كافٍ", "Welfare helps": "الرعاية تساعد", "Conscription hurts": "التجنيد يضر", "Flat tax hurts": "الضريبة الثابتة تضر", "The army feels small": "يشعر الجيش بأنه صغير", "Conscription pleases them": "التجنيد يرضيهم", "Peaceful times": "أوقات سلمية", "Open borders please them": "الحدود المفتوحة ترضيهم", "Closed borders upset them": "الحدود المغلقة تزعجهم", "High taxes hurt": "الضرائب المرتفعة تضر", "Taxes are fair": "الضرائب عادلة", "Sanctions hurt": "العقوبات تضر", "Lend to which country?": "أي بلد تقرضه؟", "Send food to which country?": "إلى أي بلد ترسل الغذاء؟", "Send coins to which country?": "إلى أي بلد ترسل العملات؟", "Traders complain about your high canal tolls.": "يشتكي التجار من رسوم القناة المرتفعة.", "No reports yet. They come once a week.": "لا تقارير بعد. تصل مرة في الأسبوع.", "Costly for you": "مكلف لك", "You earn coins from every ship. High tolls annoy traders.": "تكسب عملات من كل سفينة. الرسوم المرتفعة تزعج التجار.", "Low oil prices": "أسعار النفط منخفضة", "Heavy military spending": "إنفاق عسكري كبير", "Weak local demand": "طلب محلي ضعيف", "UN sanctions on you: trade costs more for 90 days.": "عقوبات الأمم المتحدة عليك: التجارة أغلى لمدة 90 يومًا.", "None. Win favour with members to sway votes.": "لا أحد. اكسب ود الأعضاء لتغيير الأصوات.", "Power runs every factory.": "الطاقة تشغّل كل مصنع.", "More food means a calmer people.": "الغذاء الأوفر يعني شعبًا أهدأ.", "Wood is needed for most buildings.": "الخشب مطلوب لمعظم المباني.", "Concrete is needed for almost everything.": "الخرسانة مطلوبة لكل شيء تقريبًا.", "Iron builds tanks and factories.": "الحديد يبني الدبابات والمصانع.", "A small army keeps borders safe.": "جيش صغير يحمي الحدود.", "Better services lift approval.": "الخدمات الأفضل ترفع التأييد.", "People are going hungry.": "الناس يعانون الجوع.", "Raise approval to 60%": "ارفع التأييد إلى 60%", "The people are unhappy.": "الشعب غير راضٍ.", "You rule well. Prove it.": "تحكم جيدًا. أثبت ذلك.", "Embassies need good relations.": "السفارات تحتاج علاقات جيدة.", "Friends abroad help in crises.": "الأصدقاء في الخارج يساعدون في الأزمات.", "Trade gives goods you lack.": "التجارة تمنحك سلعًا ينقصك.", "Trade with 3 partners": "تاجر مع 3 شركاء", "Many partners make you hard to starve.": "كثرة الشركاء تجعل تجويعك صعبًا.", "An ally will fight for you.": "الحليف سيقاتل من أجلك.", "Research opens better tools.": "البحث يفتح أدوات أفضل.", "Technology is power.": "التقنية قوة.", "Needed to build tanks.": "مطلوب لبناء الدبابات.", "Oil keeps armies and cities moving.": "النفط يبقي الجيوش والمدن في حركة.", "A hard step. The world will watch.": "خطوة صعبة. العالم سيراقب.", "Hold 3 captured countries": "احتفظ بـ 3 دول تم الاستيلاء عليها", "Warning: others may call you a threat.": "تحذير: قد يعدّك الآخرون تهديدًا.", "Build up the army and look for a weak neighbour": "بناء الجيش والبحث عن جار ضعيف", "Spend on weapons and defence": "الإنفاق على الأسلحة والدفاع", "Grow money through trade": "تنمية المال عبر التجارة", "Sign pacts and keep calm": "توقيع المعاهدات والحفاظ على الهدوء", "Workers strike": "إضراب العمال", "Workers stop work in the big cities. They want better pay and safer jobs.": "يتوقف العمال عن العمل في المدن الكبرى. يريدون أجرًا أفضل ووظائف أكثر أمانًا.", "Raise pay (cost coins, mood up)": "رفع الأجور (تكلفة عملات، والمزاج يرتفع)", "Send police (mood down, army loyal)": "إرسال الشرطة (المزاج ينخفض، والجيش وفيّ)", "Wait it out (mood down a little)": "الانتظار (المزاج ينخفض قليلًا)", "Street protests": "احتجاجات الشوارع", "People gather in the capital. They are angry about prices and corruption.": "يتجمع الناس في العاصمة. وهم غاضبون من الأسعار والفساد.", "Hold talks and cut corruption": "إجراء محادثات وخفض الفساد", "Relations with countries where you have an embassy grow by +0.01 a day per level.": "تنمو العلاقات مع الدول التي لك فيها سفارة بمقدار +0.01 في اليوم لكل مستوى.", "Relations with your allies grow by +0.02 a day per level.": "تنمو العلاقات مع حلفائك بمقدار +0.02 في اليوم لكل مستوى.", "Strong army and cool relations. It may test you.": "جيش قوي وعلاقات فاترة. قد يختبرك.", "Friendly partner": "شريك ودود", "Shared ideology and good relations. Open to deals.": "أيديولوجيا مشتركة وعلاقات جيدة. منفتح على الصفقات.", "Pragmatic power": "قوة عملية", "Weighs every deal by its own interest and its rivals.": "يقيّم كل صفقة بحسب مصلحته ومنافسيه.", "Looks for safe agreements and avoids quarrels.": "يبحث عن اتفاقيات آمنة ويتجنب الخلافات.", "Power made / power used. If use is higher, mines and factories slow down and people get angry.": "الطاقة المنتجة / الطاقة المستخدمة. إذا زاد الاستخدام تبطؤ المناجم والمصانع ويغضب الناس.", "Share of jobs that have workers. Falls when population or health spending is too low.": "نسبة الوظائف التي لها عمال. تنخفض عندما يقل السكان أو الإنفاق الصحي.", "Public mood target": "المزاج العام المستهدف", "Country lost.": "سقط البلد.", "The global oil shock has ended. Prices return to normal.": "انتهت صدمة النفط العالمية. تعود الأسعار إلى طبيعتها.", "Urges strength first": "يحث على القوة أولًا", "Warns about debt": "يحذّر من الدين", "Prefers talks": "يفضّل المفاوضات", "Puts people first": "يضع الناس أولًا", "Plans for decades": "يخطط لعقود", "Last month: taxes": "الشهر الماضي: الضرائب", "Other income (mines, premium goods)": "دخل آخر (المناجم، السلع الفاخرة)", "Income growth, month on month": "نمو الدخل شهرًا بعد شهر", "Your country has one.": "بلدك لديه واحد.", "Your country has none, so you cannot build this. Buy the product from other countries.": "بلدك ليس لديه أي منها، فلا يمكنك بناء هذا. اشترِ المنتج من دول أخرى.", "Defensive alliance": "تحالف دفاعي", "Non-aggression pact": "معاهدة عدم اعتداء", "Trade agreement": "اتفاقية تجارية", "Different ideology": "أيديولوجيا مختلفة", "Same religion": "الدين نفسه", "Different religion": "دين مختلف", "At war with you": "في حرب معك", "Shared enemy": "عدو مشترك", "Shared allies": "حلفاء مشتركون", "Starting point between states": "نقطة البداية بين الدول", "Past actions, gifts and good history": "أفعال سابقة وهدايا وتاريخ جيد", "Past actions and incidents": "أفعال وحوادث سابقة", "Fighting others": "قتال الآخرين", "Defensive alliance signed": "تم توقيع تحالف دفاعي", "Allies send troops if you are attacked. Relations with them rise.": "يرسل الحلفاء قوات إذا تعرضت للهجوم. وترتفع العلاقات معهم.", "Trade agreement signed": "تم توقيع اتفاقية تجارية", "Buy their goods at a 15% discount.": "اشترِ بضائعهم بخصم 15%.", "Non-aggression pact signed": "تم توقيع معاهدة عدم اعتداء", "Neither side will attack the other.": "لن يهاجم أي طرف الآخر.", "Embassy opened": "تم افتتاح السفارة", "Better relations and new options with this country.": "علاقات أفضل وخيارات جديدة مع هذا البلد.", "Research contract signed": "تم توقيع عقد بحث", "Adds 1% to every research branch.": "يضيف 1% إلى كل فرع بحثي.", "War declared against you": "تم إعلان الحرب عليك", "Construction complete": "اكتمل البناء", "Your diplomatic action": "إجراؤك الدبلوماسي", "Response to your proposal": "رد على اقتراحك", "Request to an ally": "طلب إلى حليف", "Answer to an ally request": "رد على طلب حليف", "Conquest in the region": "غزو في المنطقة", "Nuclear strike": "ضربة نووية", "Military attack": "هجوم عسكري", "Daily events": "أحداث يومية", "An event that affected the region": "حدث أثّر في المنطقة", "Diplomatic incident": "حادث دبلوماسي", "Slow drift toward the natural level (loss)": "انجراف بطيء نحو المستوى الطبيعي (خسارة)", "Money per day": "المال في اليوم", "Loan interest": "فائدة القرض", "Tap: where money comes from and goes": "اضغط: من أين يأتي المال وأين يذهب", "Leader and missions": "القائد والمهام", "Avoids risk, arms only when threatened": "يتجنب المخاطرة ويتسلح عند التهديد فقط", "Strikes when a neighbour is weak": "يضرب عندما يضعف جاره", "Pressures and expands": "يضغط ويتوسع", "Looks for trade and growth": "يبحث عن التجارة والنمو", "Avoids treaties and foreign trouble": "يتجنب المعاهدات والمتاعب الخارجية", "Secure its borders": "تأمين حدوده", "Win regional influence": "كسب نفوذ إقليمي", "Become self-sufficient": "تحقيق الاكتفاء الذاتي", "Build a stronger army": "بناء جيش أقوى", "Middle power": "قوة متوسطة", "Different ideological views": "آراء أيديولوجية مختلفة", "Different religious views": "آراء دينية مختلفة", "Shared ideology and religion": "أيديولوجيا ودين مشتركان", "Lab is idle. Pick a branch.": "المختبر خامل. اختر فرعًا.", "Military Victory": "نصر عسكري", "Religious Victory": "نصر ديني", "Ideological Victory": "نصر أيديولوجي", "Nuclear research": "البحث النووي", "Uranium supply": "إمداد اليورانيوم", "Needs 20 uranium (Uranium Mine or trade)": "يتطلب 20 يورانيوم (منجم يورانيوم أو تجارة)", "Needs 20 spare power": "يتطلب 20 طاقة احتياطية", "Needs 2 research labs": "يتطلب مختبري بحث", "Needs a Nuclear Power Plant": "يتطلب محطة طاقة نووية", "Weapon design": "تصميم السلاح", "Needs 3 research labs": "يتطلب 3 مختبرات بحث", "Saboteurs hit your nuclear program. It lost 25 days.": "ضرب مخربون برنامجك النووي. وخسر 25 يومًا.", "Paused: not enough power or money": "متوقف: لا طاقة أو مال كافٍ", "Started a secret nuclear program.": "بدأ برنامجًا نوويًا سريًا.", "Became a nuclear state.": "أصبح دولة نووية.", "Your economy": "اقتصادك", "No session scheduled": "لا جلسة مجدولة", "UN resolution failed": "فشل قرار الأمم المتحدة", "State media lifted approval by 5.": "رفع الإعلام الرسمي التأييد بمقدار 5.", "Your counter-intelligence limited a sabotage.": "حدّت مكافحة التجسس لديك من عملية تخريب.", "Election won": "فوز في الانتخابات", "Election lost": "خسارة في الانتخابات", "Envoys calmed the region: relations improved.": "هدّأ المبعوثون المنطقة: تحسنت العلاقات.", "Counter-intelligence tightened. +2 experience.": "تشددت مكافحة التجسس. +2 خبرة.", "The world reacts": "العالم يتفاعل", "Food shortage": "نقص الغذاء", "Spy ring uncovered": "كشف شبكة تجسس", "Past actions": "أفعال سابقة", "That slot is empty.": "هذه الخانة فارغة.", "No manual saves yet": "لا حفظ يدوي بعد", "Time is paused while a window is open. Close it to resume.": "الوقت متوقف ما دامت نافذة مفتوحة. أغلقها للمتابعة.", "Compulsory service. Army grows 0.2% a day, lower mood.": "خدمة إلزامية. ينمو الجيش 0.2% في اليوم، والمزاج أقل.", "A proposal is already waiting for a vote.": "هناك اقتراح ينتظر التصويت بالفعل.", "Proposal filed. The Council votes in 7 days.": "تم تقديم الاقتراح. يصوّت المجلس خلال 7 أيام.", "Open the Gifts tab on this sheet for Send Gift or Improve Relations, or do a Send Troops visit.": "افتح تبويب الهدايا في هذه الصفحة لإرسال هدية أو تحسين العلاقات، أو قم بزيارة بإرسال قوات.", "Your capital is the only gathering point. Capture a state to add more.": "عاصمتك هي نقطة التجمع الوحيدة. استولِ على دولة لإضافة المزيد.", "War not declared. No reputation or relations penalty applied.": "لم تُعلن الحرب. لم تُطبّق أي عقوبة على السمعة أو العلاقات.", "That did not go through. Try again.": "لم تتم العملية. حاول مرة أخرى.", "Quantity set so the deal costs at most half your coins. Type a number for more.": "تم ضبط الكمية بحيث لا تكلف الصفقة أكثر من نصف عملاتك. اكتب رقمًا للمزيد.", "They already share your religion": "يشاركونك دينك بالفعل", "Quiet diplomacy. Relations rise.": "دبلوماسية هادئة. تتحسن العلاقات."};
var SWT54=[["^Prestige: your standing in the world$", "الهيبة: مكانتك في العالم"], ["^Population: tap for the rules$", "السكان: اضغط لمعرفة القواعد"], ["^Treasury: coins you can spend now\\. The small number is coins per day\\.$", "الخزينة: العملات التي يمكنك إنفاقها الآن. الرقم الصغير هو العملات في اليوم."], ["^Trade$", "التجارة"], ["^Showing only my routes\\. Tap to show all\\.$", "تُعرض مساراتي فقط. اضغط لعرض الكل."], ["^Treasury$", "الخزينة"], ["^Leader$", "القائد"],["^Needs ([\\d,]+(?:\\.\\d+)?[kKMB]?) power, spare ([\\d,]+(?:\\.\\d+)?[kKMB]?)\\.?$", "يحتاج {1} من الطاقة، والفائض {2}."],["^Not enough: the whole grid slows down and people get angry\\.$", "لا تكفي: الشبكة كلها تبطؤ والناس يغضبون."], ["^Workers will be short too\\.$", "سيقل عدد العمال أيضًا."], ["^Needs (.+?) power, spare (.+?)\\. ?Not enough: the whole grid slows down and people get angry\\.$", "يحتاج {1} من الطاقة، والفائض {2}. لا تكفي: الشبكة كلها تبطؤ والناس يغضبون."],["^Terms: they pay tribute\\.$", "الشروط: يدفعون الجزية."], ["^Terms: reparations paid\\.$", "الشروط: دُفعت التعويضات."], ["^Terms: territory taken\\.$", "الشروط: تم الاستيلاء على الأرض."], ["^Terms: ceasefire\\.$", "الشروط: وقف إطلاق نار."], ["^Terms: status quo\\.$", "الشروط: الوضع القائم."],["^Publicly back their borders\\. They like it\\.$", "ادعم حدودها علنًا. سيعجبها ذلك."], ["^Topple their government\\. 40% chance to work\\. If it does, they adopt your ideology and love you\\.$", "أطح بحكومتها. فرصة النجاح 40%. إن نجح الانقلاب تتبنى أيديولوجيتك وتحبك."], ["^Demand their land\\. If your army is ten times theirs, they give in\\.$", "اطلب أرضها. إذا كان جيشك عشرة أضعاف جيشها فإنها تستسلم."], ["^An ally strikes a state of your choice\\. Needs an alliance\\.$", "يضرب حليف دولة تختارها. يحتاج إلى تحالف."], ["^Free\\. Relations drop\\. Why would you\\?$", "مجاني. تتراجع العلاقات. لماذا تفعل ذلك؟"], ["^Gives them 2% of your infantry\\. They remember it\\.$", "تمنحها 2% من مشاتك. ستتذكر ذلك."], ["^Ask for money\\. Works if relations are 50 or more\\.$", "اطلب مالًا. ينجح إذا كانت العلاقات 50 أو أكثر."], ["^Give a province\\. Costs you 1% of your people\\. Relations jump\\.$", "امنحها إقليمًا. يكلفك 1% من شعبك. ترتفع العلاقات كثيرًا."], ["^Push your ideology on them\\. Needs relations of 30 or more or they refuse\\.$", "افرض أيديولوجيتك عليها. تحتاج علاقات 30 أو أكثر وإلا رفضت."], ["^Send missionaries\\. Their religion may change to yours\\.$", "أرسل مبشرين. قد يتغير دينها إلى دينك."], ["^Open an embassy here\\. They can refuse\\. Needs relations of 30 or more\\.$", "افتح سفارة هنا. يمكنها الرفض. تحتاج علاقات 30 أو أكثر."], ["^Share research with this country\\. Adds 1% to every research branch for good\\.$", "شارك الأبحاث مع هذه الدولة. يضيف 1% إلى كل فرع بحث بشكل دائم."], ["^Your allies add 15% to the power of your next attack\\.$", "يضيف حلفاؤك 15% إلى قوة هجومك القادم."], ["^Blow up their arsenals\\. Costs them 10% of their army\\. May fail and hurt relations\\.$", "فجّر ترساناتها. تخسر 10% من جيشها. قد يفشل ويضر بالعلاقات."], ["^Fire one warhead\\. The target is destroyed and the world reacts\\. Needs a warhead from the Nuclear Program\\.$", "أطلق رأسًا حربيًا واحدًا. يُدمَّر الهدف ويتحرك العالم. يحتاج إلى رأس حربي من البرنامج النووي."], ["^They already share your ideology$", "تشاركك الأيديولوجيا نفسها"], ["^They already share your religion$", "تشاركك الدين نفسه"], ["^Sign a non-aggression pact first$", "وقّع معاهدة عدم اعتداء أولًا"], ["^Open an embassy first$", "افتح سفارة أولًا"], ["^Contract already signed$", "العقد موقّع بالفعل"], ["^Only allies answer the call$", "الحلفاء فقط يلبّون النداء"], ["^Only allies join your wars$", "الحلفاء فقط ينضمون إلى حروبك"], ["^You need a warhead \\(Military, Nuclear Program\\)$", "تحتاج إلى رأس حربي (العسكري، البرنامج النووي)"], ["^Relations must be at least (\\d+)$", "يجب ألا تقل العلاقات عن {1}"],["^(.+?) and (.+?) formed an alliance\\. (.+?) and (.+?) both distrust (.+?) and agreed to defend each other\\.$", "شكّلت {1} و{2} تحالفًا. {3} و{4} لا تثقان في {5} واتفقتا على الدفاع عن بعضهما."], ["^(.+?) and (.+?) formed an alliance\\. Trade between them grew, so they made it a defence pact\\.$", "شكّلت {1} و{2} تحالفًا. نمت التجارة بينهما فحوّلتاه إلى معاهدة دفاع."],["^(.+?) and (.+?) formed a defensive alliance\\.$", "شكّلت {1} و{2} تحالفًا دفاعيًا."], ["^Allied with (.+?) for protection against (.+?)\\.$", "تحالفت مع {1} للحماية من {2}."], ["^Allied with (.+?) for protection\\.$", "تحالفت مع {1} للحماية."], ["^(.+?) buys (.+?) from (.+?) to cover a shortage\\.$", "{1} تشتري {2} من {3} لسد النقص."], ["^Boycott against (.+?) by (.+?)\\. Reason: too many wars\\.$", "مقاطعة ضد {1} من {2}. السبب: حروب كثيرة."], ["^(.+?) imposed sanctions on (.+?) after the border incident\\.$", "فرضت {1} عقوبات على {2} بعد الحادث الحدودي."], ["^(.+?) declared war on (.+?) after an ultimatum\\.$", "أعلنت {1} الحرب على {2} بعد إنذار نهائي."],["^(.+?) and (.+?) formed a defensive alliance because of tension with you\\.$", "شكّلت {1} و{2} تحالفًا دفاعيًا بسبب التوتر معك."], ["^(.+?) and (.+?) formed a defensive alliance because of tension with (.+?)\\.$", "شكّلت {1} و{2} تحالفًا دفاعيًا بسبب التوتر مع {3}."], ["^(.+?) raises defense spending because of tension with you\\.$", "{1} ترفع الإنفاق الدفاعي بسبب التوتر معك."], ["^(.+?) raises defense spending because of tension with (.+?)\\.$", "{1} ترفع الإنفاق الدفاعي بسبب التوتر مع {2}."], ["^Raised defense spending because of tension with you\\.$", "رفعت الإنفاق الدفاعي بسبب التوتر معك."], ["^Raised defense spending because of tension with (.+?)\\.$", "رفعت الإنفاق الدفاعي بسبب التوتر مع {1}."], ["^(.+?) raises defense spending because of its goal: grow the economy\\.$", "{1} ترفع الإنفاق الدفاعي بسبب هدفها: تنمية الاقتصاد."], ["^Raised defense spending because of its goal: grow the economy\\.$", "رفعت الإنفاق الدفاعي بسبب هدفها: تنمية الاقتصاد."], ["^(.+?) raises defense spending because of its goal: secure its borders\\.$", "{1} ترفع الإنفاق الدفاعي بسبب هدفها: تأمين حدودها."], ["^Raised defense spending because of its goal: secure its borders\\.$", "رفعت الإنفاق الدفاعي بسبب هدفها: تأمين حدودها."], ["^(.+?) raises defense spending because of its goal: win regional influence\\.$", "{1} ترفع الإنفاق الدفاعي بسبب هدفها: كسب النفوذ الإقليمي."], ["^Raised defense spending because of its goal: win regional influence\\.$", "رفعت الإنفاق الدفاعي بسبب هدفها: كسب النفوذ الإقليمي."], ["^(.+?) raises defense spending because of its goal: become self-sufficient\\.$", "{1} ترفع الإنفاق الدفاعي بسبب هدفها: تحقيق الاكتفاء الذاتي."], ["^Raised defense spending because of its goal: become self-sufficient\\.$", "رفعت الإنفاق الدفاعي بسبب هدفها: تحقيق الاكتفاء الذاتي."], ["^(.+?) raises defense spending because of its goal: build a stronger army\\.$", "{1} ترفع الإنفاق الدفاعي بسبب هدفها: بناء جيش أقوى."], ["^Raised defense spending because of its goal: build a stronger army\\.$", "رفعت الإنفاق الدفاعي بسبب هدفها: بناء جيش أقوى."],["^(.+?) agreed to sell (.+?) to (.+?)\\. Reason: (.+?) lacks it\\.$","{1} وافقت على بيع {2} إلى {3}. السبب: {4} تفتقر إليه."],["^Peace with (.+?) \\(truce\\)\\.$","سلام مع {1} (هدنة)."],["^Peace with (.+?) \\(ceasefire\\)\\.$","سلام مع {1} (وقف إطلاق نار)."],["^Peace with (.+?) \\(they pay tribute\\)\\.$","سلام مع {1} (يدفعون الجزية)."],["^Peace with (.+?) \\(reparations paid\\)\\.$","سلام مع {1} (دُفعت التعويضات)."],["^Peace with (.+?) \\(territory taken\\)\\.$","سلام مع {1} (تم الاستيلاء على الأرض)."],["^You let the matter of \"(.+?)\" pass\\.$","تركتَ مسألة \"{1}\" تفوت."],["^Deputy: (.+?)$","النائب: {1}"],["^(.+?)\\. Tap here or open the Inbox\\.$","{1}. اضغط هنا أو افتح صندوق الوارد."],["^(.+?)\\. Tap this bar or open the Inbox\\.$","{1}. اضغط هذا الشريط أو افتح صندوق الوارد."],["^Tap here or open the Inbox\\.$","اضغط هنا أو افتح صندوق الوارد."],["^Tap here or open the Inbox$","اضغط هنا أو افتح صندوق الوارد"],["^Slot (.+?) was changed by another window after saving\\. Save again\\.$","تم تغيير الخانة {1} من نافذة أخرى بعد الحفظ. احفظ مرة أخرى."],["^Could not save: (.+?)$","تعذر الحفظ: {1}"],["^Could not load: (.+?)$","تعذر التحميل: {1}"],["^Troops back from (.+?): relations (.+?)$","عادت القوات من {1}: العلاقات {2}"],["^(.+?) has moved troops near your border and is warning you\\. Relations are (.+?)\\. Raise them to 45 or more within (.+?) days \\(gifts, Improve Relations, a pact or an embassy\\) and the crisis ends\\.$","{1} حرّكت قوات قرب حدودك وتحذرك. العلاقات {2}. ارفعها إلى 45 أو أكثر خلال {3} أيام (هدايا أو تحسين العلاقات أو معاهدة أو سفارة) وتنتهي الأزمة."],["^If the days run out with relations still low, relations fall by 10 and a later crisis can lead to war\\.$","إذا انتهت الأيام والعلاقات ما زالت منخفضة، تنخفض العلاقات بمقدار 10 وقد تؤدي أزمة لاحقة إلى حرب."],["^Ceasefire signed\\. You paid (.+?) coins and lost 5 reputation\\.$","تم توقيع وقف إطلاق النار. دفعت {1} عملة وخسرت 5 من السمعة."],["^Ceasefire signed\\. The war with (.+?) is over\\.$","تم توقيع وقف إطلاق النار. انتهت الحرب مع {1}."],["^(.+?) level ([\\d.,]+[kKMB]?)\\. No one\\-off price; upkeep (.+?) by (.+?) coins a day \\(ministries now cost (.+?) a day\\)\\.$","{1} المستوى {2}. لا سعر لمرة واحدة؛ التكلفة اليومية {3} بمقدار {4} عملة في اليوم (الوزارات تكلف الآن {5} في اليوم)."],["^Standing deal with (.+?) ended\\. (.+?)$","انتهى الاتفاق الدائم مع {1}. {2}"],["^Standing deal with (.+?) ended$","انتهى الاتفاق الدائم مع {1}"],["^(.+?) refused\\. Coins refunded$","رفضت {1}. أُعيدت العملات"],["^Embassy closed in (.+?)\\. Treaties that needed it have ended\\.$","أُغلقت السفارة في {1}. انتهت المعاهدات التي كانت تحتاجها."],["^Not enough prestige: Instantly needs ([\\d.,]+[kKMB]?), you have ([\\d.,]+[kKMB]?)$","الهيبة غير كافية: الإجراء الفوري يحتاج {1}، ولديك {2}"],["^Labor shortage: only (.+?)% of jobs are staffed\\.$","نقص العمالة: {1}% فقط من الوظائف مشغولة."],["^Strike$","إضراب"],["^Workers walked out because approval is only (.+?)%\\. Labor drops 30% for 5 days\\.$","ترك العمال أعمالهم لأن الرضا {1}% فقط. تنخفض العمالة 30% لمدة 5 أيام."],["^Fund Health and Security, lower taxes, or fix shortages to calm them\\.$","موّل الصحة والأمن، أو اخفض الضرائب، أو عالج النقص لتهدئتهم."],["^Unknown saboteurs hit the grid\\. You lose 18% of your power for 6 days\\. More security funding lowers the odds\\.$","مخربون مجهولون ضربوا الشبكة. تخسر 18% من طاقتك لمدة 6 أيام. زيادة تمويل الأمن تقلل الاحتمال."],["^Agents of (.+?) blew up part of your grid: \\-10% power for 5 days\\.$","عملاء {1} فجّروا جزءًا من شبكتك: -10% من الطاقة لمدة 5 أيام."],["^Warning: the grid is overloaded by (.+?) units\\. Output is cut\\.$","تحذير: الشبكة محمّلة فوق طاقتها بمقدار {1} وحدة. الإنتاج مخفّض."],["^Your speech lifted approval by 4 points\\.$","رفع خطابك الرضا بمقدار 4 نقاط."],["^New mission: (.+?)$","مهمة جديدة: {1}"],["^Raiders hit your (.+?) convoy and took (.+?)\\. The rest is on its way\\.$","هاجم قراصنة قافلتك ({1}) وأخذوا {2}. والباقي في الطريق."],["^(.+?) won the war against (.+?)\\. Peace signed\\.$","فازت {1} في الحرب ضد {2}. تم توقيع السلام."],["^The alliance between (.+?) and (.+?) expired\\.$","انتهى التحالف بين {1} و{2}."],["^The trade deal of (.+?) and (.+?) expired\\.$","انتهت الصفقة التجارية بين {1} و{2}."],["^The embargo on (.+?) and (.+?) expired\\.$","انتهى الحظر بين {1} و{2}."],["^(.+?) signed a trade deal with (.+?)\\.$","وقّعت {1} صفقة تجارية مع {2}."],["^(.+?) and (.+?) formed an alliance\\.$","شكّلت {1} و{2} تحالفًا."],["^(.+?) imposed sanctions on (.+?)\\.$","فرضت {1} عقوبات على {2}."],["^(.+?) declared war on (.+?)\\.$","أعلنت {1} الحرب على {2}."],["^Blackout in (.+?): their army power fell 6%\\.$","انقطاع الكهرباء في {1}: تراجعت قوة جيشها 6%."],["^Grain fire in (.+?): population down 1%, refugees on the move\\.$","حريق الحبوب في {1}: انخفض السكان 1% واللاجئون في حركة."],["^Shipping sunk: (.+?) lost (.+?) trade routes\\.$","غرق السفن: خسرت {1} {2} من الطرق التجارية."],["^Foreign press suspects you in (.+?)\\.$","الصحافة الأجنبية تشتبه بك في {1}."],["^Your agents were caught in (.+?)\\. Relations fell by 25\\.$","قُبض على عملائك في {1}. تراجعت العلاقات بمقدار 25."],["^Retaliation$","رد انتقامي"],["^(.+?) answered your sabotage by hitting your grid: \\-10% power for 5 days\\.$","ردّت {1} على تخريبك بضرب شبكتك: -10% من الطاقة لمدة 5 أيام."],["^(.+?) answered your sanctions with a trade ban\\.$","ردّت {1} على عقوباتك بحظر تجاري."],["^(.+?) answered your sanctions with a trade ban \\(\\-3,000 coins\\)\\.$","ردّت {1} على عقوباتك بحظر تجاري (-3,000 عملة)."],["^The fall of (.+?) alarmed its neighbours\\.$","أثار سقوط {1} قلق جيرانها."],["^The fall of (.+?) alarmed its neighbours\\. Several capitals demand an explanation\\.$","أثار سقوط {1} قلق جيرانها. عدة عواصم تطلب تفسيرًا."],["^Send envoys to calm the region, or ignore it and let relations cool\\.$","أرسل مبعوثين لتهدئة المنطقة، أو تجاهل الأمر ودع العلاقات تبرد."],["^Neighbours of (.+?) are alarmed\\.$","جيران {1} قلقون."],["^(.+?) and (.+?) formed an alliance\\. (.+?)$","شكّلت {1} و{2} تحالفًا. {3}"],["^Border incident between (.+?) and (.+?)\\. Tension is rising\\.$","حادث حدودي بين {1} و{2}. التوتر يتصاعد."],["^(.+?) declared war on (.+?) after weeks of tension\\.$","أعلنت {1} الحرب على {2} بعد أسابيع من التوتر."],["^(.+?) and (.+?) talked and calmed the crisis\\.$","تحدثت {1} و{2} وهدّأتا الأزمة."],["^Raiders(.*?)looted (.+?) (.+?) from your convoy near (.+?)\\.$","نهب قراصنة{1} {2} {3} من قافلتك قرب {4}."],["^Espionage report: (.+?) fields (.+?) power\\.$","تقرير تجسس: {1} تملك قوة {2}."],["^Sabotage worked\\. (.+?) lost 10% of its army\\.$","نجح التخريب. خسرت {1} 10% من جيشها."],["^The coup in (.+?) succeeded\\.$","نجح الانقلاب في {1}."],["^The coup in (.+?) failed\\.$","فشل الانقلاب في {1}."],["^(.+?) refused to give up its land\\.$","رفضت {1} التخلي عن أرضها."],["^(.+?) struck (.+?)\\. Its army is down 7%\\.$","ضربت {1} {2}. جيشها انخفض 7%."],["^(.+?) sent (.+?) coins\\.$","أرسلت {1} {2} عملة."],["^(.+?) now follows (.+?)\\.$","{1} تتبع الآن {2}."],["^(.+?) rejected your ideology\\.$","رفضت {1} أيديولوجيتك."],["^(.+?) now confesses (.+?)\\.$","{1} تعتنق الآن {2}."],["^The missionaries were expelled from (.+?)\\.$","طُرد المبشرون من {1}."],["^(.+?) x([\\d.,]+[kKMB]?) built$","تم بناء {1} × {2}"],["^([\\d.,]+[kKMB]?) (.+?) ready$","{1} {2} جاهز"],["^([\\d.,]+[kKMB]?) (.+?) arrived$","وصل {1} {2}"],["^(.+?) is now yours\\. (.+?) people joined\\.$","{1} أصبحت لك. انضم {2} شخص."],["^Nuclear strike on (.+?)\\. (.+?) states answered with missiles\\.$","ضربة نووية على {1}. ردّت {2} دول بالصواريخ."],["^(.+?) agreed to ease passage for 90 days\\.$","وافقت {1} على تسهيل المرور لمدة 90 يومًا."],["^(.+?) refused\\. Improve relations first\\.$","رفضت {1}. حسّن العلاقات أولًا."],["^Hired (.+?) as (.+?)\\.$","تم تعيين {1} {2}."],["^(.+?) left the cabinet\\.$","غادر {1} الحكومة."],["^Reform started: (.+?)\\. It takes 30 days\\.$","بدأ الإصلاح: {1}. يستغرق 30 يومًا."],["^Reform repealed: (.+?)\\.$","أُلغي الإصلاح: {1}."],["^You met the (.+?)\\. They are calmer\\.$","التقيت بـ{1}. أصبحوا أهدأ."],["^A base is being built in (.+?)\\. Ready in 30 days\\.$","يجري بناء قاعدة في {1}. ستكون جاهزة خلال 30 يومًا."],["^You closed your base in (.+?)\\.$","أغلقت قاعدتك في {1}."],["^Your base in (.+?) shortens the march and cuts fuel use\\.$","قاعدتك في {1} تقصّر المسير وتقلل استهلاك الوقود."],["^(.+?) took the aid but sees it as interference\\.$","قبلت {1} المساعدة لكنها تراها تدخلًا."],["^(.+?) thanks you for the (.+?)\\.$","{1} تشكرك على {2}."],["^You lent (.+?) to (.+?)\\. Due in 120 days\\.$","أقرضت {1} إلى {2}. موعد السداد بعد 120 يومًا."],["^(.+?) repaid (.+?)\\. Trust grows\\.$","سدّدت {1} مبلغ {2}. الثقة تنمو."],["^(.+?) could not repay\\. You got back (.+?)\\.$","لم تستطع {1} السداد. استرددت {2}."],["^Spy report: (.+?) is skimming money from the treasury\\.$","تقرير جاسوس: {1} يختلس المال من الخزينة."],["^Fuel shortage slows your army on its way to (.+?)\\.$","نقص الوقود يبطئ جيشك في طريقه إلى {1}."],["^Your base in (.+?) annoys (.+?)\\.$","قاعدتك في {1} تزعج {2}."],["^(.+?) asked you to close the base\\. Relations fell\\.$","طلبت {1} منك إغلاق القاعدة. تراجعت العلاقات."],["^(.+?) are angry\\. Expect trouble\\.$","{1} غاضبون. توقع المتاعب."],["^Reform in force: (.+?)\\.$","الإصلاح ساري المفعول: {1}."],["^Power (.+?) each\\. Costs (.+?) coins(.*?)\\. Training takes about (.+?) days\\.$","القوة {1} لكل وحدة. التكلفة {2} عملة{3}. يستغرق التدريب نحو {4} أيام."],["^Units you own add to your army power \\((.+?)\\) and are what you send in an attack\\.$","الوحدات التي تملكها تضيف إلى قوة جيشك ({1}) وهي ما ترسله في الهجوم."],["^([\\d.,]+[kKMB]?) (.+?) trained$","تم تدريب {1} {2}"],["^Losses$","الخسائر"],["^\\. One warhead is needed for the Nuclear War action in a country sheet\\.$",". تلزم رأس حربي واحد لإجراء الحرب النووية في بطاقة الدولة."],["^Each warhead costs 20 uranium, 50 rare earth metals and 100k coins, and takes 20 days\\. Uranium comes from Uranium Mines\\.$","يكلف كل رأس حربي 20 يورانيوم و50 من المعادن النادرة و100k عملة ويستغرق 20 يومًا. يأتي اليورانيوم من مناجم اليورانيوم."],["^A strike wipes out the target\\. Every nuclear power that does not trust you fires back\\.$","الضربة تمحو الهدف. وكل قوة نووية لا تثق بك سترد عليها."],["^Prestige pays for Instantly actions\\. It is earned by playing: missions, good decisions, a stable mood and power\\. It cannot be bought\\.$","الهيبة تدفع ثمن الإجراءات الفورية. تُكتسب باللعب: المهام والقرارات الجيدة والمزاج المستقر والقوة. لا يمكن شراؤها."],["^Stars grow by 3 for every country you hold\\.$","تزيد النجوم بمقدار 3 عن كل دولة تحتلها."],["^\\+10 gems$","+10 جواهر"],["^Income is (.+?) coins a day\\. (.*?) a day\\.$","الدخل {1} عملة في اليوم. {2} في اليوم."],["^Welcome, President\\.$","أهلًا بك، سيادة الرئيس."],["^Tap a country on the map to open its sheet\\. Build in Buildings, research in the lab, train in the Army, and send armies from the Military menu\\.$","اضغط على دولة في الخريطة لفتح بطاقتها. ابنِ من المباني، وابحث في المختبر، ودرّب في الجيش، وأرسل الجيوش من القائمة العسكرية."],["^Play, pause and fast\\-forward at the bottom right move the calendar\\. Each day runs production, builds, research and treaties\\.$","التشغيل والإيقاف والتسريع في الأسفل يمينًا يحرّكون التقويم. كل يوم يشغّل الإنتاج والبناء والأبحاث والمعاهدات."],["^(.+?) cancelled its trade with you\\.$","ألغت {1} تجارتها معك."],["^The world sees you as (.+?)\\. Boycotts have begun\\.$","العالم يراك {1}. بدأت المقاطعات."],["^The UN Security Council is debating sanctions on (.+?)\\.$","مجلس الأمن يناقش عقوبات على {1}."],["^Mission done: (.+?)$","اكتملت المهمة: {1}"],["^Embassy plan cancelled by war, (.+?) coins refunded$","أُلغيت خطة السفارة بسبب الحرب، وأُعيدت {1} عملة"],["^Peace with (.+?) \\((.+?)\\)\\.$","سلام مع {1} ({2})."],["^(.+?) broke its pact with (.+?)\\.$","نقضت {1} معاهدتها مع {2}."],["^(.+?): handled$","{1}: تمت المعالجة"],["^Your envoys lobbied (.+?)\\. Relations improved\\.$","ضغط مبعوثوك على {1}. تحسنت العلاقات."],["^The Minister of (.+?) resigned\\. The post is vacant\\.$","استقال وزير {1}. المنصب شاغر."],["^Intelligence reports that the Minister of (.+?) is plotting against the government\\.$","تفيد الاستخبارات أن وزير {1} يتآمر ضد الحكومة."],["^(.+?) are openly angry\\. (.+?)\\.$","{1} غاضبون علنًا. {2}."],["^A new Minister of (.+?) was appointed\\.$","عُيّن وزير جديد لـ{1}."],["^Standing deal signed: (.*?) (.+?) every (.+?) days with (.+?)\\.$","تم توقيع اتفاق دائم: {1} {2} كل {3} أيام مع {4}."],["^Delivered (.+?) (.+?) from (.+?) for (.+?) coins\\.$","تم تسليم {1} {2} من {3} مقابل {4} عملة."],["^Standing order from (.+?) skipped: not enough coins\\.$","تم تخطي الطلب الدائم من {1}: لا عملات كافية."],["^Sold (.+?) (.+?) to (.+?) for (.+?) coins\\.$","تم بيع {1} {2} إلى {3} مقابل {4} عملة."],["^Sale to (.+?) skipped: not enough (.+?)\\.$","تم تخطي البيع إلى {1}: لا يوجد {2} كافٍ."],["^Standing deal with (.+?) cancelled after repeated misses\\.$","أُلغي الاتفاق الدائم مع {1} بعد إخفاقات متكررة."],["^Global oil shock: oil prices jump for (.+?) days\\. Trade costs rise and the stock market falls\\.$","صدمة نفط عالمية: ترتفع أسعار النفط لمدة {1} يومًا. ترتفع تكاليف التجارة وتنخفض البورصة."],["^(.+?) raises defense spending because of (.+?)\\.$","{1} ترفع الإنفاق الدفاعي بسبب {2}."],["^(.+?) and (.+?) formed a defensive alliance(.*?)$","شكّلت {1} و{2} تحالفًا دفاعيًا{3}"],["^(.+?) started: (.+?) days$","بدأ بناء {1}: {2} يومًا"],["^Inspectors suspect (.+?) of enriching uranium\\.$","يشتبه المفتشون في أن {1} تخصّب اليورانيوم."],["^(.+?) tested a nuclear weapon\\.$","اختبرت {1} سلاحًا نوويًا."],["^A new bloc formed: (.+?) \\((.+?) states\\)\\.$","تشكّل تكتل جديد: {1} ({2} دول)."],["^(.+?) dissolved\\.$","تفكك {1}."],["^(.+?) needs (.+?) more days$","يحتاج {1} إلى {2} أيام أخرى"],["^(.+?) will answer in 10 days\\.$","سترد {1} خلال 10 أيام."],["^(.+?) refused to send (.+?)\\.$","رفضت {1} إرسال {2}."],["^(.+?) sent its answer: help is on the way\\.$","أرسلت {1} ردها: المساعدة في الطريق."],["^(.+?) received no answer to its request\\.$","لم تتلقَّ {1} ردًا على طلبها."],["^You agreed to stay out of (.+?)'s dispute\\.$","وافقت على البقاء خارج نزاع {1}."],["^You sent help to (.+?)\\. Trust rose\\.$","أرسلت مساعدة إلى {1}. ارتفعت الثقة."],["^You declined (.+?)'s request\\. Trust fell\\.$","رفضت طلب {1}. تراجعت الثقة."],["^Research started: (.+?) days at current speed$","بدأ البحث: {1} أيام بالسرعة الحالية"],["^(.+?) is a captured territory$","{1} أرض محتلة"],["^(.+?)\\. Tap \\+ to buy more\\.$","{1}. اضغط + لشراء المزيد."],["^([\\d.,]+[kKMB]?) (.+?) bought$","تم شراء {1} {2}"],["^If the population declines by more than ten times, the game ends with a revolt\\.$","إذا انخفض السكان أكثر من عشرة أضعاف، تنتهي اللعبة بثورة."],["^To increase the birth rate: keep taxes low, keep a food surplus, and raise funding for healthcare, law enforcement and environmental safety\\.$","لزيادة المواليد: أبقِ الضرائب منخفضة، واحتفظ بفائض غذائي، وارفع تمويل الرعاية الصحية وإنفاذ القانون والسلامة البيئية."],["^Annexing territory is the fastest way to grow your population\\.$","ضم الأراضي هو أسرع طريقة لزيادة سكانك."],["^Now: (.+?) people, (.*?) a day\\. (.*?) a day\\.$","الآن: {1} شخص، {2} في اليوم. {3} في اليوم."],["^Scenario: (.+?)\\.$","السيناريو: {1}."],["^Printed (.+?) coins\\. Prices will rise\\.$","تمت طباعة {1} عملة. ستزداد الأسعار."],["^Spy network upgraded to level (.+?)\\.$","تمت ترقية شبكة التجسس إلى المستوى {1}."],["^Agent report: (.+?)$","تقرير العميل: {1}"],["^Army (.+?), population (.+?)\\.$","الجيش {1}، السكان {2}."],["^Relations with you: (.+?)%\\.$","العلاقات معك: {1}%."],["^Allies: (.+?)\\.$","الحلفاء: {1}."],["^At war: (.+?)\\.$","في حالة حرب: {1}."],["^Raid chance on your sabotage: (.+?)%\\.$","احتمال اكتشاف تخريبك: {1}%."],["^You voted for the sanctions on (.+?)\\.$","صوّتَّ لصالح العقوبات على {1}."],["^UN resolution passed$","أُقرّ قرار الأمم المتحدة"],["^Sanctions on (.+?) pass\\. All their trade routes end for now\\.$","أُقرت العقوبات على {1}. تنتهي كل طرقها التجارية الآن."],["^The vote on (.+?) did not reach a majority\\.$","لم يبلغ التصويت على {1} الأغلبية."],["^Police raided the smuggling\\. Fine: (.+?) coins\\.$","داهمت الشرطة التهريب. الغرامة: {1} عملة."],["^Smuggled oil sold for (.+?) coins\\.$","بيع النفط المهرّب بـ{1} عملة."],["^2,000 iron bought on the black market for (.+?)\\.$","تم شراء 2,000 حديد من السوق السوداء بـ{1}."],["^Your campaign improved opinion in (.+?)\\.$","حملتك حسّنت الرأي العام في {1}."],["^Crops are failing\\. Food output falls 45% for about 20 days\\. Use relief funds or buy grain\\.$","المحاصيل تفشل. ينخفض إنتاج الغذاء 45% لنحو 20 يومًا. استخدم أموال الإغاثة أو اشترِ الحبوب."],["^Rivers burst\\. Repairs cost (.+?) coins and people are upset\\.$","فاضت الأنهار. الإصلاحات تكلف {1} عملة والناس غاضبون."],["^Earthquake$","زلزال"],["^A strong quake damages power lines \\(\\-(.+?)% power for 6 days\\) and costs (.+?) coins in repairs\\.$","زلزال قوي يتلف خطوط الكهرباء (-{1}% من الطاقة لمدة 6 أيام) ويكلف {2} عملة للإصلاح."],["^Outbreak$","تفشٍّ"],["^A new virus spreads\\. Workers fall ill: labor drops (.+?)% for (.+?) days\\. A higher Health level and a vaccine program shorten it\\.$","ينتشر فيروس جديد. يمرض العمال: تنخفض العمالة {1}% لمدة {2} يومًا. مستوى صحة أعلى وبرنامج لقاح يقصّران المدة."],["^Wildfire$","حريق غابات"],["^Forests burned\\. You lost 10% of your wood\\.$","احترقت الغابات. خسرت 10% من خشبك."],["^A vote is open: (.+?)\\. Decide in State affairs\\.$","هناك تصويت مفتوح: {1}. قرر في شؤون الدولة."],["^UN sanctions$","عقوبات الأمم المتحدة"],["^The world condemns your conquest\\. Trade costs rise 25% and income falls 15% for 40 days\\.$","العالم يدين غزوك. ترتفع تكاليف التجارة 25% ويتراجع الدخل 15% لمدة 40 يومًا."],["^You won with a score of (.+?)\\. Opposition: (.+?)% of seats\\.$","فزت بنتيجة {1}. المعارضة: {2}% من المقاعد."],["^Your coalition fell\\. Every ministry loses one level and approval resets to 45\\. Rebuild trust\\.$","سقط ائتلافك. تخسر كل وزارة مستوى واحدًا ويعود الرضا إلى 45. أعد بناء الثقة."],["^Danger: revolt in (.+?) days\\.$","خطر: ثورة خلال {1} أيام."],["^2M food bought\\. The shortage is over for now\\.$","تم شراء 2M غذاء. انتهى النقص الآن."],["^Trade boom: (.+?) partner(.*?) brought in (.+?) coins\\.$","طفرة تجارية: جلب {1} شريك{2} {3} عملة."],["^Your people eat more than your farms produce\\. The population is shrinking\\.$","شعبك يأكل أكثر مما تنتجه مزارعك. السكان يتناقصون."],["^Buy grain now, or build farms and food plants\\.$","اشترِ الحبوب الآن، أو ابنِ مزارع ومصانع غذاء."],["^Food shortage: the population is shrinking\\.$","نقص الغذاء: السكان يتناقصون."],["^Discovery: (.+?) (.+?) found in your territory\\.$","اكتشاف: تم العثور على {1} {2} في أراضيك."],["^Your security services caught agents from (.+?)\\. Tighten counter\\-intelligence\\?$","أمسكت أجهزتك الأمنية عملاء من {1}. هل تشدد مكافحة التجسس؟"],["^A coalition formed against (.+?): (.+?)\\.$","تشكّل تحالف ضد {1}: {2}."],["^A coalition formed against you\\.$","تشكّل تحالف ضدك."],["^(.+?) hits the world: all countries are affected\\.$","{1} يضرب العالم: كل الدول متأثرة."],["^Research the card for the (.+?) mission first \\(Space branch\\)\\.$","ابحث أولًا عن بطاقة مهمة {1} (فرع الفضاء)."],["^(.+?) mission launched: (.+?) days$","أُطلقت مهمة {1}: {2} أيام"],["^Launch! The (.+?) mission is on its way\\.$","انطلاق! مهمة {1} في طريقها."],["^Success! Your country reached (.+?)\\.$","نجاح! وصلت دولتك إلى {1}."],["^Warning: (.+?) gathers troops\\. (.+?) days\\.$","تحذير: {1} تحشد قوات. {2} أيام."],["^(.+?) dossier$","ملف {1}"],["^capital (.+?)$","العاصمة {1}"],["^([\\d.,]+[kKMB]?)% you$","{1}% أنت"],["^(.+?), ([\\d.,]+[kKMB]?) per day$","{1}، {2} في اليوم"],["^day ([\\d.,]+[kKMB]?)$","اليوم {1}"],["^day ([\\d.,]+[kKMB]?) \\(in ([\\d.,]+[kKMB]?) days\\)$","اليوم {1} (بعد {2} يومًا)"],["^([\\d.,]+[kKMB]?) per unit$","{1} للوحدة"],["^(.+?)% per shipment$","{1}% لكل شحنة"],["^(.+?) lacks (.+?)\\.$","{1} تفتقر إلى {2}."],["^(.+?) needs (.+?) and (.+?) has a surplus\\.$","{1} تحتاج {2} و{3} لديها فائض."],["^Your allies: (.+?)$","حلفاؤك: {1}"],["^Enemy bloc: (.+?)$","كتلة العدو: {1}"],["^Cost: (.+?)$","التكلفة: {1}"],["^(.+?): warning, (.+?) days$","{1}: تحذير، {2} أيام"],["^(.+?): warning, 1 day$","{1}: تحذير، يوم واحد"],["^(.+?): final warning, (.+?) days$","{1}: تحذير أخير، {2} أيام"],["^(.+?): final warning, 1 day$","{1}: تحذير أخير، يوم واحد"],["^Bloc of (.+?) dissolved\\.$","تفكك تكتل {1}."],["^Bloc of (.+?)$","تكتل {1}"]].sort(function(a,b){return b[0].replace(/\(\.[+*]\?\)/g,'').length-a[0].replace(/\(\.[+*]\?\)/g,'').length}).map(function(r){return[new RegExp(r[0]),r[1]]});
function cnNum(x){var v=parseFloat(String(x).replace(/[,\u2066\u2069]/g,''))||0;var u=/[kK]/.test(x)?1e3:/M/.test(x)?1e6:/[Bb]/.test(x)?1e9:1;return v*u}
function cnCoins(nv){return nv===1?'\u0639\u0645\u0644\u0629 \u0648\u0627\u062d\u062f\u0629':nv===2?'\u0639\u0645\u0644\u062a\u0627\u0646':nv>=3&&nv<=10?'\u0639\u0645\u0644\u0627\u062a':'\u0639\u0645\u0644\u0629'}
function cn60(n,p){try{if(!p||p.nodeType!==1||!/\bcn60\b/.test(p.className||''))return false;if(!/^\s*coins?\s*$/i.test(n.nodeValue))return false;var prev=p.previousSibling,txt=(prev&&prev.textContent)||'';var nv=cnNum(txt);if(!nv)return false;var orig=n.nodeValue;n.nodeValue=' '+cnCoins(nv);uo.set(n,orig);return true}catch(e){return false}}
function swSlot(v){v=String(v).trim();if(!v)return v;if(v==='none')return 'لا أحد';if(/^[\d.,+\-%kKMB ()\/x×]+$/.test(v))return '\u2066'+v+'\u2069';if(v.indexOf(', ')>0){return v.split(', ').map(swSlot).join('، ')}var m=/^([\d.,+\-]+[kKMB%]?) (.+)$/.exec(v);if(m){var w54=m[2];if(/^coins?$/i.test(w54)){var nv=cnNum(m[1]);return '\u2066'+m[1]+'\u2069 '+cnCoins(nv)}return '\u2066'+m[1]+'\u2069 '+swSlot(m[2])}var q=mx(v);return /[A-Za-z]/.test(q)&&/\d/.test(q)&&!/[\u0600-\u06FF]/.test(q)?'\u2066'+q+'\u2069':q}
function SWT54run(t){if(/^[a-z]+(?: [a-z]+)?(?:, [a-z]+(?: [a-z]+)?)+$/.test(t)&&t.split(', ').every(function(w){return /^(concrete|gold|iron|wood|rare|oil|food|uranium|coal|gas|copper|stone|rare earths|rare earth)$/.test(w)}))return swSlot(t);if(t.indexOf(' \u00b7 ')>0&&/Inbox/.test(t)){var ps=t.split(' \u00b7 '),o=ps.map(function(x){return tu(x)||x});return o.join(' \u00b7 ')}for(var i=0;i<SWT54.length;i++){var m=SWT54[i][0].exec(t);if(m)return SWT54[i][1].replace(/\{(\d)\}/g,function(x,k){return swSlot(m[+k])})}return null}
function SWR54(t){var m,I='\u2066',P='\u2069';var z=SWT54run(t);if(z)return z;
 if((m=/^(.+?) Choose in (\d+) days or the answer is to wait\.$/.exec(t))){var a=tu(m[1]);if(a)return a+' اختر خلال '+I+m[2]+P+' أيام وإلا فالجواب هو الانتظار.'}
 if((m=/^(.+) is blocked: (.+)\. Trade not opened\.$/.exec(t)))return nm(m[1])+' محظور: '+(tu(m[2])||m[2])+'. لم تُفتح التجارة.';
 if((m=/^Blocked by war or an embargo with (.+)$/.exec(t)))return 'محظور بسبب حرب أو حظر مع '+nm(m[1]);
 if(/^your sanctions are on\. Lift them from the country sheet first$/.test(t))return 'عقوباتك قائمة. ارفعها من صفحة الدولة أولًا';
 if((m=/^Raid risk on this route: (\d+)%( \(escorted\))?\. Strong armies are rarely raided\.$/.exec(t)))return 'خطر الغارات على هذا الطريق: '+I+m[1]+'%'+P+(m[2]?' (بمرافقة)':'')+'. الجيوش القوية نادرًا ما تتعرض للغارات.';
 if((m=/^(Workers strike|Street protests): handled$/.exec(t)))return (SW54[m[1]])+': تمت المعالجة';
 if((m=/^(Workers strike|Street protests) in (.+)\.$/.exec(t)))return SW54[m[1]]+' في '+nm(m[2])+'.';
 if((m=/^Not enough coins: paying the army costs (\S+)$/.exec(t)))return 'لا عملات كافية: دفع رواتب الجيش يكلف '+I+m[1]+P;
 if((m=/^Army paid (\S+) coins, loyalty \+(\d+)$/.exec(t)))return 'تم دفع رواتب الجيش '+I+m[1]+P+' عملة، الولاء +'+I+m[2]+P;
 if(t==='Danger: officers plot against you')return 'خطر: الضباط يتآمرون عليك';
 if(t==='Army loyalty is very low and the people are unhappy. A coup is near. Pay the army or lower corruption now.')return 'ولاء الجيش منخفض جدًا والشعب غير راضٍ. الانقلاب وشيك. ادفع رواتب الجيش أو اخفض الفساد الآن.';
 if(t==='Corruption scandal')return 'فضيحة فساد';
 if(t==='The press exposed your corruption. Mood and reputation fell.')return 'كشفت الصحافة فسادك. تراجع المزاج والسمعة.';
 if((m=/^A corruption scandal in (.+)\.$/.exec(t)))return 'فضيحة فساد في '+nm(m[1])+'.';
 if((m=/^Spies exposed in (.+)$/.exec(t)))return 'كشف جواسيس في '+nm(m[1]);
 if((m=/^Your spies were caught\. (.+) is angry and your reputation dropped\.$/.exec(t)))return 'تم القبض على جواسيسك. '+nm(m[1])+' غاضب وتراجعت سمعتك.';
 if((m=/^Spies of (.+) were caught in (.+)\.$/.exec(t)))return 'تم القبض على جواسيس '+nm(m[1])+' في '+nm(m[2])+'.';
 return null}
function tu(s){var t=s.trim();if(!t)return null;var mt54=/^(New mail|Decision expired): ([\s\S]+)$/.exec(t);if(mt54){var q9=tu(mt54[2]);if(q9)return (mt54[1]==='New mail'?'\u0628\u0631\u064a\u062f \u062c\u062f\u064a\u062f: ':'\u0627\u0646\u062a\u0647\u062a \u0645\u0647\u0644\u0629 \u0627\u0644\u0642\u0631\u0627\u0631: ')+q9.trim()}var tb54=/^([\s\S]+)\. (Tap this bar|Tap here) or open the Inbox\.$/.exec(t)||/^([\s\S]+)\. (Open it to decide)\.$/.exec(t);if(tb54){var q8=tu(tb54[1]);if(q8)return q8.trim().replace(/\.$/,'')+'. '+(tb54[2]==='Open it to decide'?'\u0627\u0641\u062a\u062d\u0647\u0627 \u0644\u062a\u0642\u0631\u0631.':'\u0627\u0636\u063a\u0637 \u0647\u0630\u0627 \u0627\u0644\u0634\u0631\u064a\u0637 \u0623\u0648 \u0627\u0641\u062a\u062d \u0627\u0644\u0628\u0631\u064a\u062f.')}if(typeof EVENTS!=='undefined'&&!tu._tt&&G.AR4&&AR4.s){tu._tt=[];EVENTS.forEach(function(e){var ar=AR4.s[e.title];if(!ar||!/\{/.test(e.title))return;var re=new RegExp('^'+e.title.replace(/[.*+?^$()|[\]\\]/g,'\\$&').replace(/\{[a-z]+\}/g,'(.+?)')+'$');tu._tt.push([re,ar])})}if(tu._tt){for(var ti=0;ti<tu._tt.length;ti++){var tm=tu._tt[ti][0].exec(t);if(!tm)continue;var tv=tm[1];if(/[:\u00b7]/.test(tv))continue;return tu._tt[ti][1].replace(/\{[a-z]+\}/,(/[A-Za-z]/.test(tv)&&nm(tv))||tv)}}if(/^! \S/.test(t)){var bq=tu(t.slice(2));if(bq)return '\u200f! '+bq.trim()}var dm=/^Day ([\d\u0660-\u0669]+): ([\s\S]+)$/.exec(t);if(dm){var dq=tu(dm[2]);if(dq)return 'يوم '+dm[1]+': '+dq.trim()}var rn=/^Researching now: (\d+) d left \(\u2066?(\d+)%\u2069?\)$/.exec(t);if(rn)return 'قيد البحث الآن: متبقي '+ard(rn[1])+' (\u2066'+rn[2]+'%\u2069)';var wm=/^Why: (.+)$/.exec(t);if(wm){var wq=tu(wm[1]);if(wq)return 'السبب: '+wq.trim()}var sm=/^Shortage: (.+?)(?:\. (Power deficit))?$/.exec(t);if(sm){var sp=sm[1].split(', ').map(function(x){var y=tu(x)||ru(x.toLowerCase());return y&&y.trim()||x});return 'نقص: '+sp.join('، ')+(sm[2]?'. عجز الطاقة':'')}if(t==='Power deficit')return 'عجز الطاقة';if(t==='Strike.')return 'إضراب.';
 if(SW54[t])return s.replace(t,SW54[t]);
 var w54=SWR54(t);if(w54)return s.replace(t,w54);
 if(G.CAP51&&G.CAPAR53&&!G._cm53){for(var ck in G.CAPAR53)if(!G.CAP51[ck])G.CAP51[ck]=G.CAPAR53[ck];G._cm53=1}
 if(/^Your force: \S+ vs their defence: /.test(t)){var q9=tu(s.replace(' vs ',' \u0645\u0642\u0627\u0628\u0644 '));if(q9)return q9}
 var nd=/^Need ([a-z]+(?:, [a-z]+)*)$/.exec(t);if(nd){return s.replace(t,'يلزم '+nd[1].split(', ').map(function(x){return ru(x)}).join('، '))}
 var un=/^Upgrade network (\S+)$/.exec(t);if(un)return s.replace(t,'ترقية الشبكة \u2066'+un[1]+'\u2069');
 var rj=/^(.+?) refused your ([^.]+)\. (.+)$/.exec(t);if(rj&&!/Demand|demand/.test(rj[2])){var r2=tu(rj[3]);if(r2)return s.replace(t,nameAr(rj[1])+' رفضت '+(tu(rj[2])||rj[2])+'. '+r2)}
 var sf=/^(?:Sent|Your attack) force (\S+) vs defending force (\S+) \(each swings (\d+)% by luck\)$/.exec(t);if(sf)return s.replace(t,'قوة هجومك \u2066'+sf[1]+'\u2069 مقابل القوة المدافعة \u2066'+sf[2]+'\u2069 (يتأرجح كل جانب \u2066'+sf[3]+'%\u2069 بالحظ)');
 if(/[\u0600-\u06ff]/.test(t)&&/Occupied \d+%/.test(t))return s.replace(/Occupied (\d+)%/g,function(_,n){return 'المحتل '+sg(n+'%')});

 if(t.charAt(0)==='\u2022'){var q=tu(t.slice(1).trim());return q?s.replace(t,'\u2022 '+q.trim()):null}var dl=/^(\d+) d left \S (\d+)%$/.exec(t);if(dl)return s.replace(t,'متبقي '+ard(dl[1])+' · '+dl[2]+'%');var r=ROLE[t]||EXTRA[t]||(G.AR4&&AR4.s&&AR4.s[t])||tseg(t)||thead(t)||tlabs(t)||ttpl(t);
 if(!r){var RA=RULES.concat(SEG);for(var i=0;i<RA.length;i++){var m=RA[i][0].exec(t);if(m){var q=RA[i][1](m);if(q){r=q;break}}}}
 if(!r&&/[\d\u0660-\u0669\u06f0-\u06f9]{1,2} (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) [\d\u0660-\u0669]{4}/.test(t)){var MA={Jan:'يناير',Feb:'فبراير',Mar:'مارس',Apr:'أبريل',May:'مايو',Jun:'يونيو',Jul:'يوليو',Aug:'أغسطس',Sep:'سبتمبر',Oct:'أكتوبر',Nov:'نوفمبر',Dec:'ديسمبر'};r=t.replace(/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b/,function(x){return MA[x]});var pi=r.indexOf(' \u00b7 ');if(pi>0){var pq=tu(r.slice(0,pi));if(pq)r=pq.trim()+r.slice(pi)}}
 if((!r||r===t)&&G.NX51)r=G.NX51(t)||r;
 if(!r&&t.length>30&&/[.!?] [A-Z]/.test(t)){var pr=t.split(/([.!?]) (?=[A-Z])/),ps=[];for(var pz=0;pz<pr.length;pz+=2)ps.push(pr[pz]+(pr[pz+1]||''));var outp=[],okp=true;for(var pi=0;pi<ps.length&&okp;pi++){var q2=tu(ps[pi]);if(q2)outp.push(q2.trim());else okp=false}if(okp&&outp.length>1)r=outp.join(' ')}
 if(!r&&!/[.!?:]$/.test(t)&&t.length>12){var qq=tu(t+'.');if(qq)r=qq.trim().replace(/\.$/,'')}
 if(!r&&G.CAP51&&Object.prototype.hasOwnProperty.call(G.CAP51,t))r=G.CAP51[t];
 if(!r&&t.length<40&&!/[\u0600-\u06ff]/.test(t)){var nn=nameAr(t);if(nn&&nn!==t&&/^[\u0600-\u06ff]/.test(nn))r=nn}
 if(r&&/^Day [\d\u0660-\u0669]/.test(r))r=r.replace(/^Day /,'يوم ');
 if(r&&/[\u0600-\u06ff]/.test(r)&&/[A-Za-z]{4}/.test(r))r=cnames(r);
 if(r&&G.CAP51&&/ \u00b7 /.test(r)&&/[\u0600-\u06ff]/.test(r)){r=r.replace(/ \u00b7 ([A-Za-z' ]+)$/,function(x,c){return G.CAP51[c]?' \u00b7 '+G.CAP51[c]:x})}
 if(!r&&/^[\u0600-\u06ff]/.test(t)&&/\b(concrete|rubber|water|salt|rare earths?)\b/.test(t)){var RW={concrete:'الخرسانة',rubber:'المطاط',water:'المياه',salt:'الملح','rare earth':'المعادن النادرة','rare earths':'المعادن النادرة'};r=t.replace(/\b(concrete|rubber|water|salt|rare earths?)\b/g,function(x){return RW[x]})}
 return r?s.replace(t,r):null}
var uo=new WeakMap(),uobs=null;
function uwalk(n){var w=document.createTreeWalker(n,NodeFilter.SHOW_TEXT),x,L=[];while((x=w.nextNode()))L.push(x);
 L.forEach(function(x){var p=x.parentNode;if(p&&cn60(x,p))return;if(uo.has(x)&&tu(uo.get(x))===x.nodeValue)return;if(!p||/SCRIPT|STYLE/.test(p.nodeName))return;var r=tu(x.nodeValue);if(r){uo.set(x,x.nodeValue);setTx(x,r)}})}
function ustart(){
 if(uobs){uobs.disconnect();uobs=null}
 if(isAr()){uwalk(document.body);
  uobs=new MutationObserver(function(ms){ms.forEach(function(m){if(m.type==='characterData'){var n=m.target,p=n.parentNode;if(!p||/SCRIPT|STYLE/.test(p.nodeName))return;var prev=uo.get(n);if(prev!==undefined&&tu(prev)===n.nodeValue)return;if(cn60(n,p))return;var rr=tu(n.nodeValue);if(rr){uo.set(n,n.nodeValue);setTx(n,rr)}return}m.addedNodes.forEach(function(n){
   if(n.nodeType===3){if(cn60(n,n.parentNode))return;var r=tu(n.nodeValue);if(r&&r!==n.nodeValue){uo.set(n,n.nodeValue);setTx(n,r)}}else if(n.nodeType===1)uwalk(n)})})});
  uobs.observe(document.body,{childList:true,subtree:true,characterData:true})}
 else{var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),x;while((x=w.nextNode()))if(uo.has(x)){x.nodeValue=uo.get(x);uo.delete(x)}}}
var l1=G.lang22;
G.lang22=function(){try{ustart()}catch(e){}return l1&&l1.apply(this,arguments)};
G.AR4tu=tu;
G.AR4apply=apply;
if(isAr()){setTimeout(apply,0);setTimeout(function(){try{ustart()}catch(e){}},0);document.addEventListener('DOMContentLoaded',function(){try{if(isAr())ustart()}catch(e){}});window.addEventListener('load',function(){try{if(isAr())ustart()}catch(e){}})}
G.AR4cov=function(){var EV=V('EVENTS')||[],n=0,m=0;EV.forEach(function(e){var o0=e._en||{title:e.title,text:e.text,opts:e.opts,adv:e.adv||{}};var L=[o0.title,o0.text];(o0.opts||[]).forEach(function(o){L.push(o.t);if(o.log)L.push(o.log)});Object.keys(o0.adv||{}).forEach(function(k){L.push(o0.adv[k])});L.forEach(function(s){n++;if(!(G.AR4&&AR4.s&&AR4.s[s]))m++})});return{total:n,missing:m}};
})();
