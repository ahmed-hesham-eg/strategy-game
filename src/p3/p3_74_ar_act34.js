/* p3_74_ar_act34.js (lane 5): Arabic for Acts III and IV, authored as prose. */
(function(){
const ST=window.P3S;if(!ST||!ST.AR)return;const A=ST.AR,B=A.beats;
const N=ST.NAr,cn=ST.cnAr,R=ST.RAr;
const F=function(n){return !!(S.fl10&&S.fl10[n])};
const pw=function(c){return N((c.pw>=0?'+':'\u2212')+Math.abs(Math.round(c.pw)))};
/* ---- Act III ---- */
B.a3_plan={ti:'الخطة',
 tx:'{past} أعدّ مكتبك خطة خمسية تتسع لصفحة واحدة، وهذه هي المشكلة: لا تستطيع أن تبدأ إلا بشيء واحد.',
 c:function(c){return 'اليوم '+N(c.day)+'. الرضا '+N(Math.round(c.appr)+'%')+'، الخزينة '+N(Math.round(c.days))+' يومًا، ولاء الجيش '+N(Math.round(c.loy))+'.'},
 adv:{fin:'ما يتصدر الخطة يأخذ الميزانية، وما يليه يأخذ الفتات.',war:'خطة بلا جيش خلفها منشور دعائي.',ppl:'يريدون أول نتيجة بعد سنة، لا بعد خمس.'},
 o:[['ابدأ بالصناعة','جعلتَ الصناعة رأس الخطة الخمسية.'],['ابدأ بالجيش والحدود','جعلتَ الجيش والحدود رأس الخطة.'],['ابدأ بالتجارة والمعاهدات','جعلتَ التجارة والمعاهدات رأس الخطة.']]};
B.a3_factory={ti:'سؤال المصنع',
 tx:'يعرض ائتلاف شركات بناء مصنع كبير خارج العاصمة. يحتاج إلى أرض وإعفاء ضريبي وقرار فيمن يملكه. {path}',
 c:function(c){return 'الخزينة '+N(fmt(c.coins))+'، أي نحو '+N(Math.round(c.days))+' يومًا من الإنفاق. الضريبة '+N(c.tax+'%')+'.'+((F('debt')||F('bad_debt'))?' والقرض ما زال في الدفاتر.':'')},
 adv:{fin:'الإعفاء الضريبي إيراد تتنازل عنه اليوم لإيراد قد لا يأتي أبدًا.',ppl:'الوظائف هي الكلمة الوحيدة التي يسمعونها.',for:'الائتلاف قادم من {patron}.'},
 o:[['ابنِه شركة مملوكة للدولة','بنيتَ المصنع شركةً مملوكة للدولة.'],['دع الائتلاف يملكه','تركتَ الائتلاف الأجنبي يملك المصنع.'],['ارفض وأبقِ الأرض','رفضتَ المصنع وأبقيتَ الأرض.']]};
B.a3_border={ti:'الخط مرة أخرى',
 tx:'لم تعد {rival} تختبر الحدود. صارت تسأل ماذا تريد. {past}',
 c:function(c){return c.rival?('جيش '+cn(c.rival.iso)+' نحو '+N(c.ra.toFixed(1))+' ضعف جيشك. العلاقات عند '+N(Math.round(c.rel(c.rival.iso)))+'، وولاء جيشك '+N(Math.round(c.loy))+'.'):'أكبر جيرانك ينتظر موقفًا منك.'},
 adv:{war:'القوة التي تُرى قوة لا تحتاج إلى استخدامها.',for:'المعاهدة أرخص من الحامية.',spy:'هيئة أركانهم منقسمة حول هذا.'},
 o:[['عزّز قواتك على الحدود','عززتَ القوات على الحدود في مواجهة {rival}.'],['اعرض معاهدة عدم اعتداء','عرضتَ على {rival} معاهدة عدم اعتداء.'],['أدخل {patron} في المحادثات','أدخلتَ {patron} في محادثات الحدود.']]};
B.a3_vote={ti:'موعد الانتخابات',
 tx:'{past} الدستور يقول إن التصويت مستحق هذا العام، والمعارضة بدأت تنطق بالموعد جهرًا.',
 c:function(c){return 'الرضا '+N(Math.round(c.appr)+'%')+' والمعارضة تملك '+N(Math.round(c.opp)+'%')+' من المقاعد.'},
 adv:{ppl:'فرز نزيه تخسره خير من فرز لا يصدقه أحد.',spy:'تنظيمهم ضعيف خارج المدن.',fin:'الحملة تكلّف الطرفين مالًا.'},
 o:[['أجرِها في موعدها واسمح بالمراقبين','أجريتَ الانتخابات في موعدها بحضور مراقبين.'],['أجّلها سنة','أجّلتَ الانتخابات سنة.'],['أجرِها ووجّه الحملة','أجريتَ الانتخابات ووجّهتَ الحملة.']]};
B.a3_graft={ti:'رجالك أنفسهم',
 tx:'{scandal} ليست المعارضة هذه المرة. الملف جاء من حزبك، ويسمّي من وقف بجانبك منذ القَسَم.',
 c:function(c){return F('dirty')?'أبقيتَ على شركة في التحقيق السابق، وهي الشركة نفسها.':(F('cover_up')?'حميتَ وزيرًا من قبل، والحزب يتذكر السابقة.':'لم يضطر الحزب من قبل إلى الاختيار بين الولاء والقانون.')},
 adv:{spy:'يختبرون هل تحمي أهلك.',ppl:'لا أحد يصوّت لحكومة نظيفة. هم يعاقبون الفاسدة.',fin:'التراخيص أقل قيمة من الضرر.'},
 o:[['أبعده وانشر الملف','أبعدتَ حليفك ونشرتَ الملف.'],['انقله بهدوء إلى منصب آخر','نقلتَه بهدوء إلى منصب آخر.'],['اترك القضاء يحكم','تركتَ الأمر للقضاء.']]};
B.a3_winter={ti:'الشتاء القاسي',
 tx:'جاء البرد قبل موعده بثلاثة أسابيع. {winterline} هذا النوع من الأزمات يمتحن هل كانت الخطة حقيقية.',
 c:function(c){return 'الخزينة '+N(Math.round(c.days))+' يومًا، الرضا '+N(Math.round(c.appr)+'%')+'، ميزان الطاقة '+pw(c)+(c.short.length?('، ومخزون '+c.short.map(R).join(' و')+' منخفض.'):'.')},
 adv:{fin:'رخيص اليوم، ومستحيل في يناير.',ppl:'سيتذكرون من تجمّد.',war:'مخازن الجيش تُفتح أسبوعًا ثم تُملأ.'},
 o:[['قنّن كهرباء الصناعة واحمِ البيوت','قننتَ كهرباء الصناعة لحماية البيوت.'],['استورد الوقود بأي ثمن','استوردتَ الوقود بأي ثمن.'],['افتح مخازن الجيش','فتحتَ مخازن الجيش للمدن.']]};
B.a3_verdict={ti:'حكم الفصل الثالث',
 tx:'{past} أخذت الخطة سنتها. يعدّ مكتبك صفحة واحدة للسجل، وسيُكتب الفصل الأخير منها.',
 c:function(c){return 'اليوم '+N(c.day)+'. الرضا '+N(Math.round(c.appr)+'%')+'، المعارضة '+N(Math.round(c.opp)+'%')+'، ولاء الجيش '+N(Math.round(c.loy))+'، الخزينة '+N(Math.round(c.days))+' يومًا.'},
 adv:{ppl:'اكتب ما حدث، لا ما وعدت به.',fin:'الفصل الأخير يرث كل ما تعترف به هذه الصفحة.',for:'الشركاء يقرأونها ليقرروا هل ينتظرون رحيلك.'},
 o:[['اكتب أن الخطة نجحت','كتبتَ أن الخطة نجحت.'],['اكتب ما فشل وما ستغيّره','كتبتَ ما فشل وما ستغيّره.'],['ألقِ اللوم على الشتاء وامضِ','ألقيتَ اللوم على الشتاء ومضيتَ.']]};
B.a3_factory_after={ti:'افتتاح المصنع',
 tx:'{fline} بدأت الوردية الأولى في السادسة، وكانت الكاميرات هناك في الخامسة.',
 adv:{ppl:'المصنع وعد يرونه من الطريق.',fin:'السنة الأولى تحسم هل يغطي نفسه.'},
 o:[['ارفع الأجور وأبقِ الورديات ممتلئة','رفعتَ الأجور في المصنع.'],['ثبّت الأجور وادّخر الربح','ثبّتَّ الأجور في المصنع وادّخرتَ الربح.']]};
B.a3_border_after={ti:'{rival} ترد',
 tx:'جاء الرد عبر السفير في فقرة واحدة. قرأت {rival} خطوتك وهي تختار خطوتها.',
 adv:{war:'جار يرد هو جار يسمع.',for:'خذ أول تنازل مكتوبًا.'},
 o:[['التقِ بهم في منتصف الطريق','التقيتَ {rival} في منتصف الطريق على الحدود.'],['ثبّت موقفك','ثبّتَّ موقفك أمام {rival}.']]};
B.a3_vote_after={ti:'الفرز',
 tx:'{vline} الأوراق في الصناديق، والصناديق في قاعة فيها كاميرات أكثر من اللازم.',
 adv:{ppl:'يقبلون خسارة يثقون بها.',spy:'المعسكران يجهزان ادعاءات التزوير.'},
 o:[['اقبل النتيجة علنًا','قبلتَ النتيجة علنًا.'],['اطعن في الأرقام','طعنتَ في الأرقام علنًا.']]};
/* ---- Act IV ---- */
B.a4_heir={ti:'من يأتي بعدك؟',
 tx:'{past} للمرة الأولى قال أحدهم كلمة الخلافة في غرفة لم تكن فيها.',
 c:function(c){return 'اليوم '+N(c.day)+'. الرضا '+N(Math.round(c.appr)+'%')+'، المعارضة '+N(Math.round(c.opp)+'%')+'، ولاء الجيش '+N(Math.round(c.loy))+'.'},
 adv:{ppl:'يريدون اسمًا وموعدًا.',spy:'وزيران من وزرائك يقولان للناس إنهما جاهزان.',war:'الجيش سيسير خلف من يدفع للضباط.'},
 o:[['سمِّ خليفة من حزبك','سمّيتَ خليفة لك من حزبك.'],['حدّد موعدًا لمنافسة مفتوحة','حددتَ موعدًا لمنافسة مفتوحة على الخلافة.'],['لا تقل شيئًا بعد','لم تقل شيئًا عن الخلافة.']]};
B.a4_generals={ti:'الجنرالات يسألون مجددًا',
 tx:'{past} عادوا، وهذه المرة يسألون عن نهاية حكومتك لا عن بدايتها.',
 c:function(c){return 'ولاء الجيش '+N(Math.round(c.loy))+' من '+N(100)+'.'+(c.rival?(' جيش '+cn(c.rival.iso)+' نحو '+N(c.ra.toFixed(1))+' ضعف جيشك.'):'')},
 adv:{war:'الجيش سيبقى بعدك. يريد أن يعرف بشروط من.',fin:'مكافأة أخيرة أرخص من انقلاب أخير.',spy:'لا يسألون لأنفسهم. يسألون للرجل التالي.'},
 o:[['ادفع وارقِّ، واطلب كلمتهم','دفعتَ للجنرالات ورقّيتَهم وطلبتَ كلمتهم.'],['ضع الجيش تحت مجلس مدني','وضعتَ الجيش تحت مجلس مدني.'],['أحِل أكبر ثلاثة إلى التقاعد','أحلتَ أكبر ثلاثة جنرالات إلى التقاعد.']]};
B.a4_debt={ti:'تسوية الحساب مع {patron}',
 tx:'{past} أرسلت {patron} وفدًا لتسوية الحسابات، وجدول أعماله ليس المال وحده.',
 c:function(c){return c.patron?(cn(c.patron.iso)+' أقرب شركائك عند علاقات '+N(Math.round(c.rel(c.patron.iso)))+'، والخزينة تغطي '+N(Math.round(c.days))+' يومًا.'):'أقرب شركائك يطلب تسوية.'},
 adv:{fin:'ادفع كاملًا تتحرر. ادفع بالخدمات فلن تتحرر.',for:'هذه آخر مرة يملكون فيها كل هذا النفوذ.',ppl:'لا أحد يحب دَينًا لقوة أجنبية.'},
 o:[['سدّد كاملًا','سددتَ الحساب مع {patron} كاملًا.'],['أعد التفاوض على الشروط','أعدتَ التفاوض على الشروط مع {patron}.'],['بادل قاعدة بالدَّين','أعطيتَ {patron} قاعدة مقابل الدَّين.']]};
B.a4_archive={ti:'المؤرخون يطلبون الملفات',
 tx:'{past} لجنة من المؤرخين تريد فتح الأرشيف، والموعد الذي في أذهانهم قبل رحيلك.',
 c:function(c){return F('audit')?'تدقيقك نفسه في الأرشيف، وهو يسمّي أشخاصًا.':(F('cover_up')?'ملف الوزير الذي حميته في الأرشيف.':'يضم الأرشيف ثماني سنوات من القرارات، وليس عليها عنوان واحد.')},
 adv:{ppl:'ما تخفيه الآن هو ما سيفترضونه.',spy:'بعض الملفات تحمي أناسًا ما زالوا أحياء.',for:'الأرشيفات الأجنبية تحتفظ ببرقياتك أصلًا.'},
 o:[['افتح كل شيء','فتحتَ الأرشيف كله أمام المؤرخين.'],['افتحه بعد حذف الأسماء','فتحتَ الأرشيف بعد حذف الأسماء.'],['أغلقه ثلاثين سنة','أغلقتَ الأرشيف ثلاثين سنة.']]};
B.a4_last={ti:'الأزمة الأخيرة: {crisis}',
 tx:'{crisisline} وقعت في الشهر الوحيد الذي تمنيتَ أن يمر هادئًا، والبلد ينظر إلى من يجلس على الكرسي.',
 c:function(c){return 'الرضا '+N(Math.round(c.appr)+'%')+'، الخزينة '+N(Math.round(c.days))+' يومًا، ولاء الجيش '+N(Math.round(c.loy))+'، المعارضة '+N(Math.round(c.opp)+'%')+'.'},
 adv:{fin:'الأزمة الأخيرة تكلّف ما تكلّف.',war:'النظام أرخص من البديل.',ppl:'هذه تحدد كيف سيتذكرونك.'},
 o:[['تولَّ قيادة الاستجابة بنفسك','توليتَ بنفسك قيادة الاستجابة لـ{crisis}.'],['سلّمها للوزارات والمجلس','سلّمتَ {crisis} للوزارات والمجلس.'],['اطلب العون من {patron} وسمِّه قرضًا','طلبتَ العون من {patron} بسبب {crisis}.']]};
B.a4_final={ti:'ما تتركه',
 tx:'{past} الصفحة الأخيرة لك. وستكون أول سطر يقرؤه أي أحد عن هذه الحكومة.',
 c:function(c){return 'اليوم '+N(c.day)+'. الرضا '+N(Math.round(c.appr)+'%')+'، المعارضة '+N(Math.round(c.opp)+'%')+'، ولاء الجيش '+N(Math.round(c.loy))+'، الخزينة '+N(Math.round(c.days))+' يومًا.'},
 adv:{ppl:'يريدون أن يعرفوا أنه كان لشيء.',fin:'بلد قادر على الوفاء هدية لا تُرد.',war:'الجيش سيحمل كلمتك إلى القبر إن استطاع.'},
 o:[['سلّم السلطة في الموعد المحدد','سلّمتَ السلطة في الموعد الذي حددته.'],['عدّل الدستور ثم تنحَّ','عدّلتَ الدستور ثم تنحيتَ.'],['ابقَ فترة أخرى لتُنهي العمل','بقيتَ فترة أخرى لتُنهي العمل.']]};
B.a4_heir_after={ti:'أول خطوة للحكومة القادمة',
 tx:'{hline} خلال أسبوع من جوابك بدأ المحيطون بالحكومة القادمة يرتّبون أنفسهم.',
 adv:{ppl:'يراقبون أول أسبوع لكل مرشح.',spy:'كل واحد منهم يتصل بالجنرالات.'},
 o:[['ادعم المتقدم علنًا','دعمتَ المتقدم علنًا.'],['ابتعد ودعهم يتنافسون','ابتعدتَ وتركتَهم يتنافسون.']]};
B.a4_final_after={ti:'اليوم التالي',
 tx:'{eline} الصحف الصباحية تحمل اسمك في صفحتها الأولى، والصفحة الأولى لم تعد لك لتكتبها.',
 adv:{ppl:'هذا هو الجزء الذي يُتذكر.',for:'المكاتب الأجنبية تكتب التقييم الأول.'},
 o:[['ألقِ كلمة أخيرة على البلد','ألقيتَ كلمة أخيرة على البلد.'],['ارحل بلا كلمة','رحلتَ بلا كلمة.']]};
const V={
'You wrote that the country held, and people have started to believe it.':'كتبتَ أن البلد صمد، وبدأ الناس يصدّقون ذلك.',
'You wrote that the state needs rebuilding, and the ministries are waiting to see if you meant it.':'كتبتَ أن الدولة تحتاج إلى إعادة بناء، والوزارات تنتظر لترى هل كنتَ تعني ذلك.',
'You wrote nothing at the end of the second act, and the vacuum has been filled by other people\'s plans.':'لم تكتب شيئًا في نهاية الفصل الثاني، وملأت خطط الآخرين هذا الفراغ.',
'It is exactly what your plan promised, so refusing it would be read as the plan failing.':'هو بالضبط ما وعدت به خطتك، فرفضه سيُقرأ على أنه فشل للخطة.',
'It was not in your plan, which is why they came to you directly.':'لم يكن في خطتك، ولهذا جاؤوك مباشرة.',
'You asked for a guarantee last year, and they have noticed you never used it.':'طلبتَ ضمانة العام الماضي، وقد لاحظوا أنك لم تستخدمها قط.',
'Your plan put the army first, so they expect you to be sure of yourself.':'خطتك قدّمت الجيش، فهم يتوقعون منك أن تكون واثقًا من نفسك.',
'They have been watching what you do when no one is pushing.':'كانوا يراقبون ما تفعله حين لا يدفعك أحد.',
'You banned their rally once, so every word you say about fairness is now compared with that.':'منعتَ مظاهرتهم مرة، فكل كلمة تقولها عن النزاهة تُقارن الآن بذلك.',
'The minister you protected is still in the papers.':'الوزير الذي حميتَه ما زال في الصحف.',
'You have not given them a reason to doubt a fair count.':'لم تعطهم سببًا للشك في فرز نزيه.',
'You spared a company in the last investigation, and it is the same company.':'أبقيتَ على شركة في التحقيق السابق، وهي الشركة نفسها.',
'The company you spared in the second act has won a larger contract through a cousin of the finance minister.':'الشركة التي أبقيتَ عليها في الفصل الثاني فازت بعقد أكبر عن طريق ابن عم وزير المالية.',
'A deputy minister sold licences to a friend and kept the margin.':'باع نائب وزير تراخيص لصديق وأبقى لنفسه الفارق.',
'The new plant needs power and the grid is short, so the factory and the households are competing for the same fuel.':'يحتاج المصنع الجديد إلى كهرباء والشبكة تعاني نقصًا، فصار المصنع والبيوت يتنافسون على الوقود نفسه.',
'The army has fuel in its depots and the cities do not, and the whole country can see it.':'في مخازن الجيش وقود وليس في المدن، والبلد كله يرى ذلك.',
'Your treaties promised supplies, and now they are being asked for.':'وعدت معاهداتك بإمدادات، وها هم يطالبون بها.',
'The industry plan has smoke on the horizon and bills on the desk.':'خطة الصناعة فيها دخان على الأفق وفواتير على المكتب.',
'The army plan has a stronger line and a thinner budget.':'خطة الجيش فيها خط أقوى وميزانية أرقّ.',
'The trade plan has more friends and fewer things made at home.':'خطة التجارة فيها أصدقاء أكثر وسلع محلية أقل.',
'The foreign consortium runs it, and the workers have already asked whose rules apply on the floor.':'يديره الائتلاف الأجنبي، وقد سأل العمال بالفعل: قواعد من تسري في الورشة؟',
'It is a state plant, and every delay in it is now your delay.':'هو مصنع للدولة، وكل تأخير فيه صار تأخيرك أنت.',
'The postponement has not calmed anyone. The streets have started to count their own days.':'التأجيل لم يهدّئ أحدًا. والشوارع بدأت تعدّ أيامها هي.',
'The managed campaign delivered a majority and a story about how.':'الحملة الموجّهة أنتجت أغلبية وحكاية عن كيفية ذلك.',
'The observers reported on the day and their report was short and fair.':'قدّم المراقبون تقريرهم في اليوم نفسه، وكان قصيرًا ومنصفًا.',
'You never let the vote decide anything you could not manage, so the ones who counted on that are already organising.':'لم تدع التصويت يحسم شيئًا لا تستطيع التحكم فيه، فبدأ من راهنوا على ذلك يتنظمون.',
'The way you ran the last vote gave the country a habit, and habits are hard to retire.':'الطريقة التي أدرتَ بها التصويت الأخير أعطت البلد عادة، والعادات يصعب إحالتها إلى التقاعد.',
'You purged part of the officer corps in the first year and the others remember it.':'طهّرتَ جزءًا من سلك الضباط في السنة الأولى، والباقون يذكرون ذلك.',
'You paid them when they asked and promoted the young ones, and they have not forgotten that either.':'دفعتَ لهم حين طلبوا ورقّيتَ الشباب، ولم ينسوا ذلك أيضًا.',
'You borrowed from them when you needed it, and the ledger has a column for each time.':'اقترضتَ منهم حين احتجتَ، وفي الدفتر عمود لكل مرة.',
'Their consortium owns the plant, and that gives them a seat at the table.':'ائتلافهم يملك المصنع، وهذا يمنحهم مقعدًا على الطاولة.',
'You never owed them much, which makes them nervous about what you might owe someone else.':'لم تدِن لهم بالكثير، وهذا يقلقهم مما قد تدين به لغيرهم.',
'You wrote down what failed in the third act, so the commission believes you will be straight with them.':'كتبتَ ما فشل في الفصل الثالث، فتصدّق اللجنة أنك ستكون صريحًا معها.',
'You blamed the winter in the third act and they want to check.':'ألقيتَ اللوم على الشتاء في الفصل الثالث وهم يريدون أن يتحققوا.',
'You wrote that the plan worked and they would like to read the evidence.':'كتبتَ أن الخطة نجحت وهم يودّون قراءة الدليل.',
'the barracks standoff':'مواجهة الثكنات',
'A garrison refused an order at dawn and two units have not reported in.':'رفضت حامية أمرًا عند الفجر، ولم تُبلغ وحدتان عن نفسيهما.',
'the payment crisis':'أزمة المدفوعات',
'The treasury cannot meet the month\'s payroll and the banks have stopped answering.':'الخزينة لا تستطيع تغطية رواتب الشهر، والبنوك توقفت عن الرد.',
'the flood':'الفيضان',
'The river broke its banks overnight and three provinces are underwater.':'تجاوز النهر ضفتيه ليلًا وغرقت ثلاث محافظات.',
'You set a date for an open contest, so the country knows when it will choose.':'حددتَ موعدًا لمنافسة مفتوحة، فيعرف البلد متى سيختار.',
'You named your successor, so the country knows who it is being asked to accept.':'سمّيتَ خليفتك، فيعرف البلد من يُطلب منه قبوله.',
'You never answered the question of who comes next, so the last page has to.':'لم تجب قط عن سؤال من يأتي بعدك، فعلى الصفحة الأخيرة أن تجيب.',
'Three candidates declared in the first four days and each of them quoted you.':'أعلن ثلاثة مرشحين في الأيام الأربعة الأولى، وكل منهم اقتبس منك.',
'Your chosen successor has been introduced to every ministry and half of them were already ready.':'قُدِّم خليفتك المختار إلى كل وزارة، ونصفها كان مستعدًّا أصلًا.',
'The silence has been filled by rumours and no rumour is yours.':'ملأت الشائعات الصمت، وليست أي شائعة منها من صنعك.',
'The handover was on time and the hall was full, and the square outside was quiet.':'جرى التسليم في موعده، والقاعة ممتلئة، والميدان في الخارج هادئ.',
'The constitution changed in a week and the argument about it will last a decade.':'تغيّر الدستور في أسبوع، والجدل حوله سيستمر عقدًا.',
'You stayed, and the country will not forget that you chose to.':'بقيتَ، ولن ينسى البلد أنك اخترتَ ذلك.'};
for(const k in V)A.vars[k]=V[k];
if(ST.arInstall)ST.arInstall();
})();
