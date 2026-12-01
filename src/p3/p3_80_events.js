/* p3_80_events.js (lane 5, phase 3): event library top-up. 20 random events that are drawn only while their
   cause is true. Each card opens with "Why now:" and the live numbers read when it fired, and every effect
   chip is built from the same fx the choice applies. They join the normal EVENTS list (not chain-only), so the
   weekly director, the inbox, the news bar, the chronicle and pick9 all work as for the older events.
   Arabic is authored beside each event (ar:{...}) and installed into AR4.s, like the story. */
(function(){
const P3=window.P3,ST=window.P3S;if(!P3||!ST)return;
const LB=window.P3LB=window.P3LB||{defs:[]};
const r0=Math.round,N=function(x){return '\u2066'+x+'\u2069'};
const nmE=function(i){try{return CD[i].name}catch(e){return i||''}};
const nmA=function(i){try{return ST.cnAr(i)}catch(e){return i||''}};
const resE=function(k){try{return RESN9[k]||k}catch(e){return k}};
const resA=function(k){try{return ST.RAr(k)}catch(e){return k}};
const fl=function(n){return !!(S.fl10&&S.fl10[n])};
const isAr=function(){try{return PREF22&&PREF22.lang==='ar'}catch(e){return false}};
function withLang(l,fn){const o=PREF22.lang;PREF22.lang=l;try{return fn()}finally{PREF22.lang=o}}
LB.wl=withLang;
LB.e=function(d){LB.defs.push(d);return d};
LB.byId=function(id){for(let i=0;i<LB.defs.length;i++)if(LB.defs[i].id===id)return LB.defs[i];return null};

/* live readings: the story's reader plus the tokens the event engine bound for this draw */
LB.cx=function(c){const x=ST.cx();const k=c||(function(){try{return ctx10()||{}}catch(e){return{}}})();const t=k.tok||{};
 x.nb=t.nb||null;x.rv=t.rival||(x.rival&&x.rival.iso)||null;x.pt=t.patron||(x.patron&&x.patron.iso)||null;
 x.warNear=!!k.warNear;
 const pk=S.peak10||{};x.fpct=pk.food>0&&S.res?r0(100*S.res.food/pk.food):100;
 x.rs=null;['iron','oil','wood','concrete'].forEach(function(q){if(!x.rs&&(x.short||[]).indexOf(q)>=0)x.rs=q});
 x.rpct=function(q){return pk[q]>0&&S.res?r0(100*S.res[q]/pk[q]):100};
 x.hea=S.min&&S.min.hea!=null?S.min.hea:1;
 return x};
const ratio=function(x){return (Math.round(x.ra*10)/10).toFixed(1)};

/* ================= the 20 events ================= */
LB.e({id:'lb_bread',cat:'economy',w:2,cd:70,
 when:function(x){return x.fpct<60&&x.appr<72},
 c:function(x){return 'Your food stock is at '+x.fpct+'% of its peak and mood is '+r0(x.appr)+'%.'},
 ca:function(x){return 'مخزون الغذاء عندك عند '+N(x.fpct+'%')+' من أعلى مستوى وصل إليه، والرضا '+N(r0(x.appr)+'%')+'.'},
 t:'Bread prices jump',x:'Bakeries in the big cities have raised the price of bread twice this month. Queues form before dawn and the mood in the poor districts is turning.',
 opts:[{t:'Subsidize bread',cost:{coins:.04},fx:{appr:+3},log:'You subsidized bread.'},
       {t:'Import grain',cost:{coins:.06},fx:{res:{food:+0.2},appr:+1},log:'You imported grain to calm the bakeries.'},
       {t:'Wait it out',fx:{appr:-3},log:'You left the bread price alone.'}],
 ar:{t:'قفزة في سعر العيش',x:'رفعت المخابز في المدن الكبرى سعر العيش مرتين هذا الشهر. الطوابير تبدأ قبل الفجر، والمزاج في الأحياء الفقيرة يتغير.',
  o:[['ادعم العيش','دعمت العيش.'],['استورد قمحًا','استوردت قمحًا لتهدئة المخابز.'],['انتظر','تركت سعر العيش على حاله.']]}});

LB.e({id:'lb_invest',cat:'economy',w:1.5,cd:90,
 when:function(x){return x.pt&&x.days>50&&x.rel(x.pt)>35&&!fl('lb_invest')},
 c:function(x){return 'The treasury covers '+r0(x.days)+' days and relations with '+nmE(x.pt)+' stand at '+r0(x.rel(x.pt))+'.'},
 ca:function(x){return 'الخزينة تكفي '+N(r0(x.days))+' يومًا، والعلاقات مع '+nmA(x.pt)+' عند '+N(r0(x.rel(x.pt)))+'.'},
 t:'{patron} wants a stake in your ports',x:'A fund from {patron} offers to buy a share of your ports. The money would come at once, but the fund wants a seat on the board.',
 opts:[{t:'Sell the stake',fx:{coins:+0.12,appr:-2,rel:{patron:+3},flag:'lb_invest'},log:'You sold a stake in the ports to {patron}.'},
       {t:'Offer a smaller stake',fx:{coins:+0.05,rel:{patron:+1}},log:'You sold a small stake in the ports.'},
       {t:'Decline',fx:{prestige:+1,appr:+1},log:'You kept the ports in national hands.'}],
 ar:{t:'{patron} تريد حصة في موانئك',x:'يعرض صندوق من {patron} شراء حصة من موانئك. المال يصل فورًا، لكن الصندوق يطلب مقعدًا في مجلس الإدارة.',
  o:[['بع الحصة','بعت حصة في الموانئ إلى {patron}.'],['اعرض حصة أصغر','بعت حصة صغيرة في الموانئ.'],['ارفض','أبقيت الموانئ في يد الدولة.']]}});

LB.e({id:'lb_windfall',cat:'economy',w:1.5,cd:80,
 when:function(x){return x.days>110},
 c:function(x){return 'The treasury covers '+r0(x.days)+' days of spending, well above a safe cushion.'},
 ca:function(x){return 'الخزينة تكفي '+N(r0(x.days))+' يومًا من الإنفاق، أكثر بكثير من الاحتياطي الآمن.'},
 t:'A surplus after a strong quarter',x:'The finance ministry reports more money than the budget needs. Every ministry already has a plan for it.',
 opts:[{t:'Cut taxes',fx:{taxr:-2,appr:+3},log:'You cut taxes from the surplus.'},
       {t:'Fund schools and clinics',cost:{coins:.06},fx:{min:{edu:+1,hea:+1},appr:+1},log:'You spent the surplus on schools and clinics.'},
       {t:'Keep it in reserve',fx:{prestige:+1},log:'You kept the surplus in reserve.'}],
 ar:{t:'فائض بعد ربع قوي',x:'تقول وزارة المالية إن المال أكثر مما تحتاجه الميزانية. وكل وزارة عندها خطة له.',
  o:[['اخفض الضرائب','خفضت الضرائب من الفائض.'],['موّل المدارس والعيادات','أنفقت الفائض على المدارس والعيادات.'],['احتفظ به احتياطيًا','أبقيت الفائض احتياطيًا.']]}});

LB.e({id:'lb_taxcheat',cat:'economy',w:1.5,cd:70,
 when:function(x){return x.tax>=24&&x.days<60},
 c:function(x){return 'The tax rate is '+r0(x.tax)+'% and the treasury covers only '+r0(x.days)+' days.'},
 ca:function(x){return 'معدل الضريبة '+N(r0(x.tax)+'%')+' والخزينة لا تكفي إلا '+N(r0(x.days))+' يومًا.'},
 t:'Big firms pay less than shops',x:'The revenue office finds that large companies pay a smaller share of their profit than the corner shops do.',
 opts:[{t:'Audit the big firms',fx:{coins:+0.06,appr:+1},log:'You ordered audits of the big firms.'},
       {t:'Raise rates on everyone',fx:{taxr:+2,appr:-3},log:'You raised the tax rate on everyone.'},
       {t:'Leave it',log:'You left the tax system as it was.'}],
 ar:{t:'الشركات الكبرى تدفع أقل من المحلات',x:'يكتشف مكتب الضرائب أن الشركات الكبيرة تدفع من أرباحها نسبة أقل مما تدفعه المحلات الصغيرة.',
  o:[['دقّق في حسابات الكبار','أمرت بتدقيق حسابات الشركات الكبرى.'],['ارفع النسبة على الجميع','رفعت الضريبة على الجميع.'],['اتركها','تركت نظام الضرائب كما هو.']]}});

LB.e({id:'lb_youth',cat:'politics',w:2,cd:70,
 when:function(x){return x.appr<62&&x.opp>40},
 c:function(x){return 'Mood is '+r0(x.appr)+'% and the opposition holds '+r0(x.opp)+' points.'},
 ca:function(x){return 'الرضا '+N(r0(x.appr)+'%')+' والمعارضة عند '+N(r0(x.opp))+' نقطة.'},
 t:'Graduates write an open letter',x:'Thousands of graduates have no work. Their letter is read in every café, and the opposition has offered to carry it to parliament.',
 opts:[{t:'Launch a jobs programme',cost:{coins:.05},fx:{appr:+4},log:'You launched a jobs programme for graduates.'},
       {t:'Open army recruitment',cost:{coins:.03},fx:{army:+0.02,appr:+1},log:'You opened army recruitment to graduates.'},
       {t:'Dismiss the letter',fx:{appr:-3,opp:+2},log:'You dismissed the graduates\' letter.'}],
 ar:{t:'الخريجون يكتبون رسالة مفتوحة',x:'آلاف الخريجين بلا عمل. رسالتهم تُقرأ في كل مقهى، وعرضت المعارضة أن تحملها إلى البرلمان.',
  o:[['أطلق برنامج وظائف','أطلقت برنامج وظائف للخريجين.'],['افتح التجنيد في الجيش','فتحت باب الجيش أمام الخريجين.'],['تجاهل الرسالة','تجاهلت رسالة الخريجين.']]}});

LB.e({id:'lb_arrears',cat:'military',w:2,cd:60,
 when:function(x){return x.loy<58},
 c:function(x){return 'Army loyalty is '+r0(x.loy)+' out of 100.'},
 ca:function(x){return 'ولاء الجيش '+N(r0(x.loy))+' من '+N(100)+'.'},
 t:'The barracks report unpaid allowances',x:'A colonel tells your office that his men sell their boots to feed their families. Other units are asking if the same is true for them.',
 opts:[{t:'Pay the arrears',cost:{coins:.05},fx:{loy:+8},log:'You paid the army its arrears.'},
       {t:'Promise payment next month',fx:{loy:+2},log:'You promised the army its pay next month.'},
       {t:'Ignore it',fx:{loy:-6},log:'You ignored the army\'s complaint about pay.'}],
 ar:{t:'الثكنات تشكو بدلات متأخرة',x:'يقول عقيد لمكتبك إن جنوده يبيعون أحذيتهم ليطعموا أسرهم. وتسأل وحدات أخرى إن كان هذا حالها أيضًا.',
  o:[['ادفع المتأخرات','دفعت للجيش متأخراته.'],['وعد بالدفع الشهر القادم','وعدت الجيش بدفع مستحقاته الشهر القادم.'],['تجاهل الأمر','تجاهلت شكوى الجيش من الرواتب.']]}});

LB.e({id:'lb_vets',cat:'military',w:1.5,cd:80,
 when:function(x){return x.exh>=15||x.atWar},
 c:function(x){return (x.atWar?'Your country is at war and w':'W')+'ar exhaustion stands at '+r0(x.exh)+'.'},
 ca:function(x){return (x.atWar?'بلدك في حرب، وإ':'إ')+'نهاك الحرب عند '+N(r0(x.exh))+'.'},
 t:'Veterans march on the ministry',x:'Wounded soldiers and widows gather outside the defence ministry. They ask for pensions that were promised before the fighting began.',
 opts:[{t:'Pay the pensions',cost:{coins:.04},fx:{loy:+4,appr:+2},log:'You paid the veterans\' pensions.'},
       {t:'Offer land instead',fx:{appr:+1,loy:+1},log:'You offered the veterans land instead of pensions.'},
       {t:'Refuse',fx:{appr:-3,loy:-3},log:'You refused the veterans\' demands.'}],
 ar:{t:'المحاربون القدامى يتجهون إلى الوزارة',x:'يتجمع جنود مصابون وأرامل أمام وزارة الدفاع. يطلبون معاشات وُعدوا بها قبل بدء القتال.',
  o:[['ادفع المعاشات','دفعت معاشات المحاربين القدامى.'],['اعرض أرضًا بدلًا منها','عرضت على المحاربين أرضًا بدل المعاش.'],['ارفض','رفضت مطالب المحاربين القدامى.']]}});

LB.e({id:'lb_spyplane',cat:'military',w:2,cd:70,
 when:function(x){return x.rv&&x.ra>0.8&&x.rel(x.rv)<35},
 c:function(x){return nmE(x.rv)+'\'s army is '+ratio(x)+' times yours and relations stand at '+r0(x.rel(x.rv))+'.'},
 ca:function(x){return 'جيش '+nmA(x.rv)+' يساوي '+N(ratio(x))+' من جيشك، والعلاقات عند '+N(r0(x.rel(x.rv)))+'.'},
 t:'{rival} flies along your coast',x:'Surveillance aircraft from {rival} have followed your coastline for three days. Your air force asks for orders.',
 opts:[{t:'Protest formally',fx:{rel:{rival:-2},prestige:+1},log:'You protested the {rival} flights.'},
       {t:'Open quiet talks',cost:{coins:.02},fx:{rel:{rival:+4}},log:'You opened quiet talks with {rival}.'},
       {t:'Raise the alert',fx:{army:+0.01,rel:{rival:-4}},log:'You raised the alert along the coast.'}],
 ar:{t:'طائرات {rival} تحلق على طول ساحلك',x:'تتبعت طائرات استطلاع من {rival} خط ساحلك ثلاثة أيام. وتطلب قوتك الجوية تعليماتك.',
  o:[['احتج رسميًا','احتججت على طلعات {rival}.'],['افتح محادثات هادئة','فتحت محادثات هادئة مع {rival}.'],['ارفع حالة التأهب','رفعت حالة التأهب على الساحل.']]}});

LB.e({id:'lb_defector',cat:'military',w:1.5,cd:90,
 when:function(x){return x.rv&&x.ra>1.05},
 c:function(x){return nmE(x.rv)+'\'s army is '+ratio(x)+' times yours.'},
 ca:function(x){return 'جيش '+nmA(x.rv)+' يساوي '+N(ratio(x))+' أضعاف جيشك.'},
 t:'A colonel from {rival} crosses the line',x:'An officer from {rival} reached your border post at night with maps of his army\'s positions. He asks for protection.',
 opts:[{t:'Grant him asylum',fx:{rel:{rival:-5},army:+0.01,prestige:+1},log:'You gave asylum to an officer from {rival}.'},
       {t:'Hand him back',fx:{rel:{rival:+3},prestige:-1},log:'You handed the officer back to {rival}.'},
       {t:'Hold him quietly',fx:{rel:{rival:-1},army:+0.005},log:'You held the officer without announcing it.'}],
 ar:{t:'عقيد من {rival} يعبر الخط',x:'وصل ضابط من {rival} إلى نقطة حدودك ليلًا ومعه خرائط مواقع جيشه. يطلب الحماية.',
  o:[['امنحه اللجوء','منحت ضابطًا من {rival} اللجوء.'],['سلّمه','سلّمت الضابط إلى {rival}.'],['احتجزه بهدوء','احتجزت الضابط دون إعلان.']]}});

LB.e({id:'lb_transit',cat:'diplomacy',w:1.5,cd:60,
 when:function(x){return x.nb&&x.rel(x.nb)>15},
 c:function(x){return 'Relations with '+nmE(x.nb)+' stand at '+r0(x.rel(x.nb))+'.'},
 ca:function(x){return 'العلاقات مع '+nmA(x.nb)+' عند '+N(r0(x.rel(x.nb)))+'.'},
 t:'{nb} asks to move supplies through your land',x:'{nb} wants to send trucks of relief goods across your territory to a third country. The route saves it two weeks.',
 opts:[{t:'Grant free transit',fx:{rel:{nb:+6},prestige:+1},log:'You allowed {nb} free transit.'},
       {t:'Charge a toll',fx:{coins:+0.03,rel:{nb:+1}},log:'You allowed {nb} to cross for a toll.'},
       {t:'Refuse',fx:{rel:{nb:-3}},log:'You refused {nb} transit.'}],
 ar:{t:'{nb} تطلب نقل إمدادات عبر أرضك',x:'تريد {nb} إرسال شاحنات إغاثة عبر أراضيك إلى بلد ثالث. الطريق يوفر عليها أسبوعين.',
  o:[['اسمح بالعبور مجانًا','سمحت بعبور {nb} مجانًا.'],['اشترط رسم عبور','سمحت بعبور {nb} مقابل رسم.'],['ارفض','رفضت عبور {nb}.']]}});

LB.e({id:'lb_refugees',cat:'diplomacy',w:2,cd:80,
 when:function(x){return x.warNear&&x.nb},
 c:function(x){return 'There is a war near your borders and mood stands at '+r0(x.appr)+'%.'},
 ca:function(x){return 'هناك حرب قرب حدودك والرضا عند '+N(r0(x.appr)+'%')+'.'},
 t:'Families flee the fighting near {nb}',x:'Families from the war zone are gathering at your border crossings. Local towns are divided on what to do.',
 opts:[{t:'Open the border',cost:{coins:.03},fx:{pop:+0.01,appr:-2,prestige:+2},log:'You opened the border to families fleeing the war.'},
       {t:'Camps near the border only',cost:{coins:.02},fx:{prestige:+1},log:'You set up camps near the border.'},
       {t:'Close the border',fx:{rel:{nb:-3},appr:+1},log:'You closed the border to refugees.'}],
 ar:{t:'عائلات تفر من القتال قرب {nb}',x:'تتجمع عائلات من منطقة الحرب عند معابرك الحدودية. والبلدات المحلية منقسمة حول ما يجب فعله.',
  o:[['افتح الحدود','فتحت الحدود أمام العائلات الفارة من الحرب.'],['مخيمات قرب الحدود فقط','أقمت مخيمات قرب الحدود.'],['أغلق الحدود','أغلقت الحدود أمام اللاجئين.']]}});

LB.e({id:'lb_donor',cat:'health',w:1.5,cd:90,
 when:function(x){return x.days>35&&x.appr>45},
 c:function(x){return 'The treasury covers '+r0(x.days)+' days, enough to match a gift.'},
 ca:function(x){return 'الخزينة تكفي '+N(r0(x.days))+' يومًا، وهذا يكفي لمجاراة التبرع.'},
 t:'A foundation offers to build a university',x:'A foundation will pay for a new university if the state matches its gift. The ministry says the site is ready.',
 opts:[{t:'Match the gift',cost:{coins:.06},fx:{min:{edu:+1},appr:+1,prestige:+1},log:'You matched the foundation\'s gift for a university.'},
       {t:'Accept a smaller gift',cost:{coins:.02},fx:{prestige:+1},log:'You took a smaller gift for a college.'},
       {t:'Decline',log:'You declined the foundation\'s offer.'}],
 ar:{t:'مؤسسة تعرض بناء جامعة',x:'ستدفع مؤسسة ثمن جامعة جديدة إذا ساوت الدولة تبرعها. وتقول الوزارة إن الموقع جاهز.',
  o:[['ساوِ التبرع','ساويت تبرع المؤسسة لإنشاء جامعة.'],['اقبل تبرعًا أصغر','قبلت تبرعًا أصغر لإنشاء كلية.'],['ارفض','رفضت عرض المؤسسة.']]}});

LB.e({id:'lb_fever',cat:'health',w:1.5,cd:70,
 when:function(x){return x.appr<70&&x.day>30&&x.hea<=2},
 c:function(x){return 'The health ministry stands at level '+r0(x.hea)+' and mood is '+r0(x.appr)+'%.'},
 ca:function(x){return 'وزارة الصحة عند المستوى '+N(r0(x.hea))+' والرضا '+N(r0(x.appr)+'%')+'.'},
 t:'A fever spreads in the crowded districts',x:'Clinics in the old districts are full by noon. Doctors say it will reach the rest of the city within weeks.',
 opts:[{t:'Open field hospitals',cost:{coins:.06},fx:{min:{hea:+1},appr:+2},log:'You opened field hospitals.'},
       {t:'Quarantine the districts',fx:{min:{hea:+1},appr:-2},log:'You put the affected districts under quarantine.'},
       {t:'Wait and watch',fx:{appr:-4,pop:-0.01},log:'You waited while the fever spread.'}],
 ar:{t:'حمى تنتشر في الأحياء المزدحمة',x:'عيادات الأحياء القديمة تمتلئ قبل الظهر. ويقول الأطباء إنها ستصل إلى بقية المدينة خلال أسابيع.',
  o:[['افتح مستشفيات ميدانية','فتحت مستشفيات ميدانية.'],['اعزل الأحياء المصابة','وضعت الأحياء المصابة في الحجر الصحي.'],['انتظر وراقب','انتظرت بينما انتشرت الحمى.']]}});

LB.e({id:'lb_inquiry',cat:'media',w:2,cd:70,
 when:function(x){return x.opp>50&&x.appr<62},
 c:function(x){return 'The opposition holds '+r0(x.opp)+' points and mood is '+r0(x.appr)+'%.'},
 ca:function(x){return 'المعارضة عند '+N(r0(x.opp))+' نقطة والرضا '+N(r0(x.appr)+'%')+'.'},
 t:'A paper prints the contract figures',x:'A newspaper prints how state contracts were awarded. It names no one, but the whole capital is asking questions.',
 opts:[{t:'Open an inquiry',fx:{appr:+2,prestige:+1,opp:-1},log:'You opened an inquiry into state contracts.'},
       {t:'Press the editor',fx:{appr:-3,opp:-2},log:'You pressed the editor to stop.'},
       {t:'Say nothing',fx:{opp:+2},log:'You said nothing about the contract story.'}],
 ar:{t:'صحيفة تنشر أرقام العقود',x:'تنشر صحيفة كيف رُسيت عقود الدولة. لا تذكر اسمًا، لكن العاصمة كلها تسأل.',
  o:[['افتح تحقيقًا','فتحت تحقيقًا في عقود الدولة.'],['اضغط على رئيس التحرير','ضغطت على رئيس التحرير ليتوقف.'],['اصمت','صمتُّ إزاء قصة العقود.']]}});

LB.e({id:'lb_broadcast',cat:'media',w:1.5,cd:80,
 when:function(x){return x.rv&&x.rel(x.rv)<28},
 c:function(x){return 'Relations with '+nmE(x.rv)+' stand at '+r0(x.rel(x.rv))+'.'},
 ca:function(x){return 'العلاقات مع '+nmA(x.rv)+' عند '+N(r0(x.rel(x.rv)))+'.'},
 t:'{rival} starts a programme about you',x:'State television in {rival} has begun a daily programme in your language that mocks your government. Ratings are high.',
 opts:[{t:'Jam the signal',fx:{rel:{rival:-3},appr:+1},log:'You jammed the {rival} broadcast.'},
       {t:'Answer with your own programme',cost:{coins:.02},fx:{prestige:+1},log:'You answered with your own programme.'},
       {t:'Ignore it',fx:{appr:-1},log:'You ignored the {rival} programme.'}],
 ar:{t:'{rival} تبث برنامجًا عنك',x:'بدأ التلفزيون الرسمي في {rival} برنامجًا يوميًا بلغتك يسخر من حكومتك. ونسب المشاهدة عالية.',
  o:[['شوّش على البث','شوّشت على بث {rival}.'],['رد ببرنامج من عندك','رددت ببرنامج من إنتاجك.'],['تجاهل','تجاهلت برنامج {rival}.']]}});

LB.e({id:'lb_quake',cat:'disaster',w:1,cd:100,
 when:function(x){return x.nb&&x.days>30},
 c:function(x){return 'The treasury covers '+r0(x.days)+' days and relations with '+nmE(x.nb)+' stand at '+r0(x.rel(x.nb))+'.'},
 ca:function(x){return 'الخزينة تكفي '+N(r0(x.days))+' يومًا، والعلاقات مع '+nmA(x.nb)+' عند '+N(r0(x.rel(x.nb)))+'.'},
 t:'An earthquake strikes {nb}',x:'A quake hit {nb} overnight. Whole streets are down, and its government has asked the world for rescuers and supplies.',
 opts:[{t:'Send aid and rescuers',cost:{coins:.04},fx:{rel:{nb:+8},prestige:+2},log:'You sent aid and rescuers to {nb}.'},
       {t:'Send rescuers only',cost:{coins:.01},fx:{rel:{nb:+3}},log:'You sent rescuers to {nb}.'},
       {t:'Stay out of it',fx:{prestige:-1},log:'You stayed out of the {nb} disaster.'}],
 ar:{t:'زلزال يضرب {nb}',x:'ضرب زلزال {nb} ليلًا. شوارع كاملة انهارت، وطلبت حكومتها من العالم فرق إنقاذ وإمدادات.',
  o:[['أرسل مساعدات وفرق إنقاذ','أرسلت مساعدات وفرق إنقاذ إلى {nb}.'],['أرسل فرق الإنقاذ فقط','أرسلت فرق إنقاذ إلى {nb}.'],['ابقَ بعيدًا','ابتعدت عن كارثة {nb}.']]}});

LB.e({id:'lb_mine',cat:'disaster',w:2,cd:60,
 when:function(x){return !!x.rs},
 c:function(x){return 'Your '+resE(x.rs)+' stock is at '+x.rpct(x.rs)+'% of its peak, so sites are running extra shifts.'},
 ca:function(x){return 'مخزون '+resA(x.rs)+' عندك عند '+N(x.rpct(x.rs)+'%')+' من أعلى مستوى، فالمواقع تعمل نوبات إضافية.'},
 t:'A collapse at an overworked site',x:'A shaft caved in at a site working extra shifts to keep {res} flowing. Rescuers are digging and families wait at the gate.',
 opts:[{t:'Tighten the safety rules',cost:{coins:.04},fx:{appr:+2},log:'You tightened safety rules after the collapse.'},
       {t:'Pay compensation',cost:{coins:.02},fx:{appr:+1},log:'You paid compensation to the families.'},
       {t:'Deny blame',fx:{appr:-3,prestige:-1},log:'You denied blame for the collapse.'}],
 ar:{t:'انهيار في موقع مُرهَق',x:'انهار نفق في موقع يعمل نوبات إضافية ليبقى {res} متدفقًا. فرق الإنقاذ تحفر، والأسر تنتظر عند البوابة.',
  o:[['شدّد قواعد السلامة','شددت قواعد السلامة بعد الانهيار.'],['ادفع تعويضات','دفعت تعويضات للأسر.'],['أنكر المسؤولية','أنكرت مسؤوليتي عن الانهيار.']]}});

LB.e({id:'lb_fair',cat:'diplomacy',w:1.5,cd:90,
 when:function(x){return x.pt&&x.rel(x.pt)>45},
 c:function(x){return 'Relations with '+nmE(x.pt)+' stand at '+r0(x.rel(x.pt))+'.'},
 ca:function(x){return 'العلاقات مع '+nmA(x.pt)+' عند '+N(r0(x.rel(x.pt)))+'.'},
 t:'{patron} invites you to its trade fair',x:'{patron} asks you to open its national trade fair. Cameras will be there, and so will your rivals\' envoys.',
 opts:[{t:'Attend in person',cost:{coins:.02},fx:{prestige:+2,rel:{patron:+3}},log:'You opened the trade fair in {patron}.'},
       {t:'Send a deputy',fx:{prestige:+1},log:'You sent a deputy to the {patron} trade fair.'},
       {t:'Decline politely',fx:{rel:{patron:-1}},log:'You declined the {patron} trade fair.'}],
 ar:{t:'{patron} تدعوك إلى معرضها التجاري',x:'تطلب {patron} أن تفتتح معرضها التجاري الوطني. ستكون الكاميرات هناك، ومعها مبعوثو خصومك.',
  o:[['احضر بنفسك','افتتحت المعرض التجاري في {patron}.'],['أرسل نائبًا','أرسلت نائبًا إلى المعرض التجاري في {patron}.'],['اعتذر بلطف','اعتذرت عن معرض {patron} التجاري.']]}});

LB.e({id:'lb_rally',cat:'politics',w:2,cd:60,
 when:function(x){return x.opp>55},
 c:function(x){return 'The opposition holds '+r0(x.opp)+' points.'},
 ca:function(x){return 'المعارضة عند '+N(r0(x.opp))+' نقطة.'},
 t:'The opposition asks to march',x:'The opposition has asked for permission to march on the main square on Friday. Both sides say they want it peaceful.',
 opts:[{t:'Allow the march',fx:{appr:+1,opp:+1,prestige:+1},log:'You allowed the opposition march.'},
       {t:'Ban it',fx:{appr:-3,opp:-2},log:'You banned the opposition march.'},
       {t:'Meet the organisers',cost:{coins:.01},fx:{prestige:+1,opp:-2},log:'You met the march organisers.'}],
 ar:{t:'المعارضة تطلب تنظيم مسيرة',x:'طلبت المعارضة إذنًا بالسير إلى الميدان الرئيسي يوم الجمعة. ويقول الطرفان إنهما يريدانها سلمية.',
  o:[['اسمح بالمسيرة','سمحت بمسيرة المعارضة.'],['امنعها','منعت مسيرة المعارضة.'],['قابل المنظمين','قابلت منظمي المسيرة.']]}});

LB.e({id:'lb_power',cat:'energy',w:1.5,cd:70,
 when:function(x){return x.nb&&x.pw>0},
 c:function(x){return 'You generate '+r0(x.pw)+' more power than you use.'},
 ca:function(x){return 'تولّد '+N(r0(x.pw))+' من الطاقة أكثر مما تستهلك.'},
 t:'{nb} asks to buy your spare power',x:'{nb} faces shortages and asks to buy power from your grid through the border lines.',
 opts:[{t:'Sell at market price',fx:{coins:+0.04,rel:{nb:+3}},log:'You sold spare power to {nb}.'},
       {t:'Sell at cost',fx:{coins:+0.01,rel:{nb:+6},prestige:+1},log:'You sold power to {nb} at cost.'},
       {t:'Keep it for industry',log:'You kept the spare power for your own industry.'}],
 ar:{t:'{nb} تطلب شراء فائض كهربائك',x:'تعاني {nb} من نقص وتطلب شراء كهرباء من شبكتك عبر خطوط الحدود.',
  o:[['بع بسعر السوق','بعت فائض الكهرباء إلى {nb}.'],['بع بسعر التكلفة','بعت الكهرباء إلى {nb} بسعر التكلفة.'],['احتفظ بها للصناعة','احتفظت بفائض الكهرباء لصناعتي.']]}});


/* ================= adviser lines: what each voice at the table says ================= */
const ADV={
 lb_bread:{en:{fin:'Subsidies cost us about a month of road repairs. Waiting costs us the bakeries.',ppl:'People do not read budget tables. They read the price of bread.'},
  ar:{fin:'الدعم يكلّفنا نحو شهر من إصلاح الطرق. والانتظار يكلّفنا الأفران.',ppl:'الناس لا تقرأ جداول الموازنة، بل سعر الخبز.'}},
 lb_invest:{en:{fin:'The money is real and it arrives this month.',for:'A board seat is a flag on the pier. Their rivals will read it that way.'},
  ar:{fin:'المال حقيقي ويصل هذا الشهر.',for:'مقعد في مجلس الإدارة علم يُرفع على الرصيف، وخصومهم سيقرأونه كذلك.'}},
 lb_windfall:{en:{fin:'A surplus that is not spent is a surplus someone else will spend.',ppl:'Schools and clinics are what people remember in ten years, not the reserve.'},
  ar:{fin:'الفائض الذي لا يُنفق سيُنفقه غيرك.',ppl:'المدارس والعيادات هي ما يتذكره الناس بعد عشر سنوات، لا الاحتياطي.'}},
 lb_taxcheat:{en:{fin:'Every coin we do not collect from them, a shop pays twice.',ppl:'The corner shop pays in full and knows the company next door does not.'},
  ar:{fin:'كل عملة لا نجمَعها منهم يدفعها دكان مرتين.',ppl:'الدكان الصغير يدفع كاملًا ويعرف أن الشركة المجاورة لا تدفع.'}},
 lb_youth:{en:{fin:'A jobs programme is the most expensive of the three, and the only one that pays back.',ppl:'They are not asking for much. They are asking to be answered.'},
  ar:{fin:'برنامج الوظائف أغلى الخيارات، وهو الوحيد الذي يعود بالفائدة.',ppl:'هم لا يطلبون الكثير، يطلبون ردًّا.'}},
 lb_arrears:{en:{war:'A soldier who sells his boots will not hold a line for you.',fin:'Paying now is cheaper than paying after the first refusal.'},
  ar:{war:'الجندي الذي يبيع حذاءه لن يصمد في خط لك.',fin:'الدفع الآن أرخص من الدفع بعد أول رفض.'}},
 lb_vets:{en:{war:'They were promised before the fighting. Their sons are in the ranks now.',fin:'Land costs us nothing today. Pensions cost us every month.'},
  ar:{war:'وُعدوا قبل القتال، وأبناؤهم الآن في الصفوف.',fin:'الأرض لا تكلّفنا شيئًا اليوم، والمعاشات تكلّفنا كل شهر.'}},
 lb_spyplane:{en:{war:'Every pass is a photograph of our radar. The third day is not an accident.',spy:'A formal protest goes in a drawer. A quiet channel gets an answer.'},
  ar:{war:'كل مرور صورة لراداراتنا، واليوم الثالث ليس مصادفة.',spy:'الاحتجاج الرسمي ينتهي في درج، والقناة الهادئة تحصل على جواب.'}},
 lb_defector:{en:{spy:'The maps are worth more than the man. Keep both and say nothing.',for:'If we hand him back, no officer will cross again.'},
  ar:{spy:'الخرائط أغلى من الرجل، احتفظ بالاثنين ولا تقل شيئًا.',for:'إن أعدناه فلن يعبر ضابط آخر أبدًا.'}},
 lb_transit:{en:{for:'Free transit buys a friend at the border for years.',fin:'The toll pays for the road they will wear out.'},
  ar:{for:'العبور المجاني يشتري صديقًا على الحدود لسنوات.',fin:'الرسم يدفع ثمن الطريق الذي سيهلكونه.'}},
 lb_refugees:{en:{ppl:'Our towns will take them in, and our towns will ask us for help next month.',for:'Closing the border is a decision your neighbours will quote for a decade.'},
  ar:{ppl:'بلداتنا ستستقبلهم، وستطلب منا المساعدة الشهر القادم.',for:'إغلاق الحدود قرار سيقتبسه جيرانك عشر سنوات.'}},
 lb_donor:{en:{fin:'Matching their gift doubles a building we did not plan for.',ppl:'A university outlives every government that argues about it.'},
  ar:{fin:'مضاعفة هبتهم تضاعف مبنى لم نخطط له.',ppl:'الجامعة تعيش أطول من كل حكومة تتجادل بشأنها.'}},
 lb_fever:{en:{ppl:'Clinics fill by noon. By evening the corridors are full.',fin:'Field hospitals cost a month of the health budget. An epidemic costs the year.'},
  ar:{ppl:'العيادات تمتلئ قبل الظهر، وبالليل تمتلئ الممرات.',fin:'المستشفيات الميدانية تكلّف شهرًا من موازنة الصحة، والوباء يكلّف السنة.'}},
 lb_inquiry:{en:{spy:'An inquiry finds what you let it find. Say that before it starts.',ppl:'The capital is already asking. Silence is an answer they will not like.'},
  ar:{spy:'التحقيق يجد ما تسمح له أن يجده، قل ذلك قبل أن يبدأ.',ppl:'العاصمة تسأل الآن، والصمت جواب لا يعجبهم.'}},
 lb_broadcast:{en:{for:'Jamming gives them a second programme, about our jamming.',spy:'Answering costs money. Ignoring costs the audience.'},
  ar:{for:'التشويش يمنحهم برنامجًا ثانيًا عن تشويشنا.',spy:'الرد يكلّف مالًا، والتجاهل يكلّف الجمهور.'}},
 lb_quake:{en:{for:'Rescuers in their streets are remembered longer than any treaty.',fin:'Aid and rescuers is the cheapest diplomacy we will do this year.'},
  ar:{for:'المنقذون في شوارعهم يُذكرون أطول من أي معاهدة.',fin:'المساعدات والمنقذون أرخص دبلوماسية سنفعلها هذا العام.'}},
 lb_mine:{en:{fin:'Safety rules cost a month of output. The families will cost the site its licence.',ppl:'The families are at the gate. They are not leaving.'},
  ar:{fin:'قواعد السلامة تكلّف شهرًا من الإنتاج، والعائلات تكلّف الموقع رخصته.',ppl:'العائلات على البوابة، ولن تذهب.'}},
 lb_fair:{en:{for:'Opening their fair is a photograph your rivals will study.',spy:'Their envoys will be there. So will ours, if you send a deputy.'},
  ar:{for:'افتتاح معرضهم صورة سيدرسها خصومك.',spy:'مبعوثوهم سيكونون هناك، ومبعوثونا أيضًا إن أرسلت نائبًا.'}},
 lb_rally:{en:{spy:'A permitted march is a crowd we can count. A banned one is a crowd we cannot.',ppl:'They asked first. That is the part people will remember.'},
  ar:{spy:'المسيرة المسموح بها حشد نستطيع عَدّه، والممنوعة حشد لا نستطيع.',ppl:'هم طلبوا الإذن أولًا، وهذا ما سيتذكره الناس.'}},
 lb_power:{en:{fin:'At market price the surplus pays for itself. At cost it is a gift with a receipt.',for:'Selling at cost is how a border becomes a friendship.'},
  ar:{fin:'بسعر السوق يدفع الفائض ثمن نفسه، وبسعر التكلفة هدية بإيصال.',for:'البيع بسعر التكلفة هو كيف يصبح الحد صداقة.'}}};
LB.defs.forEach(function(d){const a=ADV[d.id];if(!a)return;d.adv=a.en;d.ar=d.ar||{};d.ar.adv=a.ar});

/* ================= install ================= */
const EN_WHY='<b>Why now:</b> ',AR_WHY='<b>لماذا الآن:</b> ';
LB.reg=function(){let EV=null;try{EV=EVENTS}catch(e){}if(!EV)return;
 LB.defs.forEach(function(d){for(let i=0;i<EV.length;i++)if(EV[i].id===d.id)return;
  EV.push({id:d.id,cat:d.cat,lib:1,title:d.t,text:EN_WHY+'{why}<br>'+d.x,when:{custom:function(c){try{return !!d.when(LB.cx(c))}catch(e){return false}}},
   weight:(d.w||1)*3,cooldown:d.cd||60,adv:d.adv||{},opts:d.opts.map(function(o){const q={t:o.t,log:o.log};if(o.cost)q.cost=o.cost;if(o.fx)q.fx=o.fx;return q})})})};
LB.arInstall=function(){try{window.AR4=window.AR4||{};AR4.s=AR4.s||{};
 LB.defs.forEach(function(d){const a=d.ar;if(!a)return;
  AR4.s[d.t]=a.t;AR4.s[EN_WHY+'{why}<br>'+d.x]=AR_WHY+'{why}<br>'+a.x;
  (a.o||[]).forEach(function(x,i){const o=d.opts[i];if(!o)return;AR4.s[o.t]=x[0];if(o.log&&x[1])AR4.s[o.log]=x[1]})
  if(a.adv&&d.adv)for(const q in a.adv)if(d.adv[q])AR4.s[d.adv[q]]=a.adv[q]});
 if(isAr()&&window.AR4apply)AR4apply()}catch(e){console.log('lb ar',e)}};
LB.reg();LB.arInstall();

/* the cause words bound at draw time: both languages are stored, so a card keeps its numbers when the language flips */
const _t0=tok10;
tok10=function(t,tk){if(tk&&tk.whyE!==undefined&&typeof t==='string'&&t.indexOf('{why}')>=0){t=t.replace(/\{why\}/g,isAr()?tk.whyA:tk.whyE)}return _t0.apply(this,arguments)};
/* resolved strings (names filled in) are kept in both languages, so news, toast, chronicle and journal lines made in one language read right after a switch */
LB.bind=function(d,tk){try{window.AR4=window.AR4||{};AR4.s=AR4.s||{};
 const en=function(x){return withLang('en',function(){return tok10(x,tk)})},ar=function(x){return withLang('ar',function(){return tok10(x,tk)})};
 const pair=function(e,a){const E=en(e),A=ar(a);if(E&&A&&E!==A)AR4.s[E]=A};
 pair(d.t,d.ar.t);d.opts.forEach(function(o,i){const q=d.ar.o[i];if(!q)return;pair(o.t,q[0]);if(o.log&&q[1])pair(o.log,q[1])});if(d.adv&&d.ar.adv)for(const q in d.ar.adv)if(d.adv[q])pair(d.adv[q],d.ar.adv[q])}catch(e){console.log('lb bind',e)}};
const _pe=pickEvent10;
pickEvent10=function(){const it=_pe.apply(this,arguments);try{const d=it&&LB.byId(it.id);if(d){const x=LB.cx();
  it.tk.whyE=withLang('en',function(){return d.c(x)});it.tk.whyA=withLang('ar',function(){return d.ca(x)});if(x.rs)it.tk.res=x.rs;LB.bind(d,it.tk)}}catch(e){console.log('lb pick',e)}return it};
const _ib=inbox10;
inbox10=function(m){try{if(m&&m.ev&&LB.byId(m.ev)&&S.scene9&&S.scene9.id===m.ev)m.lbk={id:m.ev,tk:Object.assign({},S.scene9.tk)}}catch(e){}return _ib.apply(this,arguments)};
/* A coin amount in a decision is a share of the treasury (amt10). The option chip shows it before the choice, but the charge, any coin effect and the result line were computed after the cost came off, so the result line could read a different figure (-2.8k against a -2.9k chip). Inside a pick, and when the result line is rebuilt later, amt10 now reads the treasury as it was when the option was chosen. */
let SNAP=null;const _a10=amt10;
amt10=function(f){if(SNAP===null)return _a10(f);const c=S.coins;S.coins=SNAP;try{return _a10(f)}finally{S.coins=c}};
function withSnap(c0,fn){const o=SNAP;SNAP=(typeof c0==='number')?c0:null;try{return fn()}finally{SNAP=o}}
LB.withSnap=withSnap;
const _p9=pick9;
pick9=function(i){const it=S.scene9;const d=it&&LB.byId(it.id);const c0=S.coins;const o=SNAP;SNAP=c0;let r;try{r=_p9.apply(this,arguments)}finally{SNAP=o}
 try{if(d&&!S.scene9){const ib=(S.inbox10||[]).find(function(m){return m.lbk&&m.lbk.id===d.id&&!m.lbd});if(ib){ib.lbd={i:i,c0:c0};LB.sync()}}}catch(e){console.log('lb pick9',e)}return r};
/* inbox titles and decided answers follow the language */
LB.sync=function(){const A=isAr();let ev;
 (S.inbox10||[]).forEach(function(m){if(!m.lbk)return;const d=LB.byId(m.lbk.id);if(!d)return;
  try{ev=EVENTS.find(function(e){return e.id===d.id})}catch(e){ev=null}if(!ev)return;
  m.title=tok10(A&&d.ar&&d.ar.t?d.ar.t:d.t,m.lbk.tk);
  if(m.lbd&&ev.opts[m.lbd.i]){const o=ev.opts[m.lbd.i];
   m.body='<p class="pt">'+(A?'اخترت: ':'You chose: ')+'<b>'+tok10(A&&d.ar&&d.ar.o&&d.ar.o[m.lbd.i]?d.ar.o[m.lbd.i][0]:o.t,m.lbk.tk)+'</b>.</p><p class="pt" style="font-size:12px">'+withSnap(m.lbd.c0,function(){return pv10(d.opts[m.lbd.i],m.lbk.tk)})+'</p>'}})};
const _ms=ST.mailSync;
ST.mailSync=function(){try{_ms&&_ms.apply(this,arguments)}catch(e){}try{LB.sync()}catch(e){console.log('lb sync',e)}};
const _l=window.lang22;
window.lang22=function(){const r=_l&&_l.apply(this,arguments);try{LB.sync()}catch(e){}return r};
})();
