/* prem_data.js: premium feel pass. All numbers (PCFG) and all content (PDATA) live here. */
window.PCFG={
  menuDriftSec:42, menuDriftScale:1.1,
  introSceneSec:3.3, introFadeSec:1.0, introKenBurns:1.07,
  loadMinMs:1700, loadTipMs:2600,
  camMs:650, camZoomSel:9,camFit:.55,camMinK:.35,camMaxK:7, camPanelFrac:.4,
  diff:{base:58,rival:8,ally:-2,armyPct:-14,econPct:-18,foodShort:12,oilShort:6,hostileMax:5,easy:32,normal:44,hard:56},
  res:{foodRichT:1.1,foodShortT:.38,oilRichRatio:1.25,oilShortRatio:.45,woodRichT:.22,woodShortT:.02,minOilMt:5},
  econ:[[8e8,'Giant'],[1.5e8,'Very large'],[5e7,'Large'],[1.2e7,'Medium'],[2.5e6,'Small'],[0,'Tiny']],
  army:[[.9,'Elite'],[.7,'Strong'],[.4,'Average'],[.15,'Weak'],[0,'Token']],
  weakDeviceCores:4, weakDeviceMemGB:2
};
window.PDATA={
  title:'WORLD STRATEGY', tag:'Lead a nation. Write its history.',
  intro:[
    ['intro1','The world is waiting for a new leader.'],
    ['intro2','Every decision has a price, and every ally has a limit.'],
    ['intro3','Build. Trade. Negotiate. Endure.'],
    ['intro4','Choose your country. Write its story.']],
  loadImgs:['load1','load2','load3'],
  tips:[
    'Tap the coin counter to see where your money comes from.',
    'A country with a port can trade by sea. Landlocked ones need a border.',
    'Research opens new buildings and units. Start your first lab early.',
    'Friends remember gifts. Rivals remember insults.',
    'Keep a little power and food in reserve. Shortages hurt fast.',
    'Allies can send troops, but only if they like you enough.',
    'Taxes fund everything, but angry citizens stop working.',
    'Your army costs upkeep every day. Do not build more than you can pay for.'],
  diffName:['Easy','Normal','Hard','Very hard'],
  diffNote:['A comfortable start.','A fair start.','You will have to work for it.','Few friends and many problems.']
};
window.PCFG.kit={winMs:190,closeMs:150,tickEase:.18,tickMinMs:350,flashPct:.012,flashMs:900,parallaxPx:5};
window.PCFG.score={perDay:1,perMPop:2,perCoin100k:1,perCapture:50,perAlly:20,perResearch:15,winBonus:2000,tickMs:1400,timelineMax:7};
window.PDATA.end={
 win:{title:'Victory',sub:'You hold the world. Your name goes into the books.',img:'victory'},
 revolt:{title:'The Government Has Fallen',sub:'The people rose against you. The game is over.',img:'defeat'}};
/* Arabic for every premium string (optional language). T60(s) returns the Arabic text only when the game language is Arabic. */
window.PDATA.ar={
'Paused. Press <b>Play</b> to start.':'متوقفة. اضغط <b>تشغيل</b> للبدء.','Paused. Press <b>Play</b> to continue.':'متوقفة. اضغط <b>تشغيل</b> للمتابعة.',
'autosave':'حفظ تلقائي','manual slot':'حفظ يدوي في الخانة',
'The Grand Game of Nations':'لعبة الأمم الكبرى','WORLD STRATEGY':'استراتيجية العالم','Lead a nation. Write its history.':'قُد أمة. واكتب تاريخها.',
'New Game':'لعبة جديدة','Continue':'متابعة','Settings':'الإعدادات','Your name':'اسمك','Begin':'ابدأ','Back':'رجوع','Skip':'تخطي','Loading':'جارٍ التحميل','Build':'الإصدار','Commander':'القائد',
'The world is waiting for a new leader.':'العالم ينتظر قائدًا جديدًا.','Every decision has a price, and every ally has a limit.':'لكل قرار ثمن، ولكل حليف حدود.','Build. Trade. Negotiate. Endure.':'ابنِ. تاجر. فاوض. اصمد.','Choose your country. Write its story.':'اختر بلدك. واكتب قصته.',
'Tap the coin counter to see where your money comes from.':'المس عداد العملات لترى من أين تأتي أموالك.','A country with a port can trade by sea. Landlocked ones need a border.':'الدولة التي لها ميناء تتاجر بحرًا. والدول المغلقة تحتاج حدودًا برية.','Research opens new buildings and units. Start your first lab early.':'البحث يفتح مباني ووحدات جديدة. ابدأ أول معمل مبكرًا.','Friends remember gifts. Rivals remember insults.':'الأصدقاء يتذكرون الهدايا، والخصوم يتذكرون الإهانات.','Keep a little power and food in reserve. Shortages hurt fast.':'احتفظ بقليل من الطاقة والغذاء. النقص يؤلم بسرعة.','Allies can send troops, but only if they like you enough.':'الحلفاء يرسلون قوات، لكن فقط إن كانوا يحبونك بما يكفي.','Taxes fund everything, but angry citizens stop working.':'الضرائب تموّل كل شيء، لكن المواطنين الغاضبين يتوقفون عن العمل.','Your army costs upkeep every day. Do not build more than you can pay for.':'جيشك له تكلفة يومية. لا تبنِ أكثر مما تستطيع دفعه.',
'Easy':'سهل','Normal':'عادي','Hard':'صعب','Very hard':'صعب جدًا','A comfortable start.':'بداية مريحة.','A fair start.':'بداية عادلة.','You will have to work for it.':'ستحتاج إلى الكثير من الجهد.','Few friends and many problems.':'أصدقاء قليلون ومشاكل كثيرة.',
'Economy':'الاقتصاد','Army':'الجيش','Resources':'الموارد','Difficulty':'الصعوبة','Allies':'الحلفاء','Rivals':'الخصوم','people':'نسمة','soldiers':'جندي','coins':'عملة','Country budget':'ميزانية الدولة','Start coins':'عملات البداية','Your coins':'عملاتك','Gold':'الذهب','Leader':'القائد','Govt':'الحكومة','Build':'بناء','World':'العالم','none':'لا أحد','No major deposits':'لا خامات كبيرة','Balanced resources, no big strengths.':'موارد متوازنة، بلا نقاط قوة كبيرة.',
'Giant':'عملاق','Very large':'كبير جدًا','Large':'كبير','Medium':'متوسط','Small':'صغير','Tiny':'صغير جدًا','Elite':'نخبة','Strong':'قوي','Average':'متوسط','Weak':'ضعيف','Token':'رمزي','Elite for its size':'نخبة نسبةً لحجمه','Strong for its size':'قوي نسبةً لحجمه','Average for its size':'متوسط نسبةً لحجمه','Weak for its size':'ضعيف نسبةً لحجمه','Token for its size':'رمزي نسبةً لحجمه',
'oil':'النفط','food':'الغذاء','wood':'الأخشاب','iron':'الحديد','rare earths':'المعادن النادرة','uranium':'اليورانيوم','gold':'الذهب','concrete':'الخرسانة','rubber':'المطاط','Rich in':'غنية بالموارد:','Short of':'تحتاج إلى','and':'و',
'Key moments':'أهم اللحظات','SCORE':'النتيجة','Days in office':'أيام الحكم','Population':'السكان','Treasury':'الخزينة','Countries captured':'دول محتلة','Research cards':'بطاقات البحث','Keep looking':'استمر في المشاهدة','Your rule was short and quiet.':'كان حكمك قصيرًا وهادئًا.','Day':'اليوم',
'Victory':'النصر','You hold the world. Your name goes into the books.':'العالم بين يديك. اسمك يدخل كتب التاريخ.','The Government Has Fallen':'سقطت الحكومة','The people rose against you. The game is over.':'ثار الشعب ضدك. انتهت اللعبة.',
'Oil':'النفط','Rubber':'المطاط','Wood':'الأخشاب','Concrete':'الخرسانة','Iron':'الحديد','Rare Earth Metals':'المعادن النادرة','Uranium':'اليورانيوم','Water':'المياه','Salt':'الملح','Food':'الغذاء',
'Visual effects':'المؤثرات البصرية','Full':'كاملة','Reduced':'مخفّضة','Reduced turns off slow camera drift and heavy animation. Recommended for older phones.':'الوضع المخفّض يوقف حركة الكاميرا البطيئة والحركات الثقيلة. يُنصح به للهواتف القديمة.'};
window.T60=function(s){try{if(window.PREF22&&PREF22.lang==='ar'){const a=PDATA.ar[s];if(a)return a}}catch(e){}return s};
window.ar60=function(){try{return !!(window.PREF22&&PREF22.lang==='ar')}catch(e){return false}};
