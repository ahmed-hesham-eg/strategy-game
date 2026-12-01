/* p3_78_story_end.js (lane 5): the ending. When the last chapter of Act IV is answered, the story closes with
   a summary: which ending was reached, the numbers the country is handed over with, and the choices from
   the earlier acts that the record keeps. Both languages. Opens by itself once, and from the story screen. */
(function(){
const ST=window.P3S;if(!ST)return;
const ar=function(){return !!(window.PREF22&&PREF22.lang==='ar')};
const L=function(en,a){return ar()?a:en};
const N=function(x){return ar()?ST.NAr(x):String(x)};
const F=function(n){return !!(S.fl10&&S.fl10[n])};
ST.endKind=function(){return F('end_stay')?'stay':(F('end_reform')?'reform':(F('end_handover')?'handover':null))};
ST.ended=function(){const q=ST.q();return !!(q.done&&q.done.a4_final)};

/* the lines the record keeps, in the order the story told them */
const REC=[
 ['tone_law','Your first speech promised law and unity.','وعد خطابك الأول بالقانون والوحدة.'],
 ['tone_bread','Your first speech promised work and bread.','وعد خطابك الأول بالعمل والخبز.'],
 ['tone_iron','Your first speech promised order and strength.','وعد خطابك الأول بالنظام والقوة.'],
 ['audit','You audited the ministries in the first weeks.','دقّقتَ حسابات الوزارات في الأسابيع الأولى.'],
 ['debt','You borrowed to meet the first payroll.','اقترضتَ لتغطية أول رواتب.'],
 ['cut_payroll','You cut the public payroll to close the gap.','خفضتَ رواتب الدولة لسدّ العجز.'],
 ['purge_army','You purged part of the officer corps.','طهّرتَ جزءًا من سلك الضباط.'],
 ['young_officers','You promoted the young officers.','رقّيتَ الضباط الشباب.'],
 ['crackdown','You used force on the opposition in the square.','استخدمتَ القوة ضد المعارضة في الميدان.'],
 ['ban','You banned the opposition rally.','منعتَ مظاهرة المعارضة.'],
 ['cover_up','You protected your own people at least once.','حميتَ رجالك مرة واحدة على الأقل.'],
 ['dirty','You spared a company the courts should have reached.','أبقيتَ على شركة كان على القضاء أن يصل إليها.'],
 ['path_industry','The five year plan led with industry.','تصدّرت الصناعة خطتك الخمسية.'],
 ['path_army','The five year plan led with the army.','تصدّر الجيش خطتك الخمسية.'],
 ['path_trade','The five year plan led with trade and treaties.','تصدّرت التجارة والمعاهدات خطتك الخمسية.'],
 ['fair_vote','You held the vote on time with observers.','أجريتَ التصويت في موعده بحضور مراقبين.'],
 ['postponed','You postponed the vote.','أجّلتَ التصويت.'],
 ['managed_vote','You held the vote and managed the campaign.','أجريتَ التصويت ووجّهتَ الحملة.'],
 ['heir_open','You set a date for an open succession contest.','حددتَ موعدًا لمنافسة مفتوحة على الخلافة.'],
 ['heir_party','You named your own successor.','سمّيتَ خليفتك بنفسك.'],
 ['heir_none','You never answered who comes next.','لم تجب عن سؤال من يأتي بعدك.'],
 ['gen_loyal','You paid the generals and asked for their word.','دفعتَ للجنرالات وطلبتَ كلمتهم.'],
 ['gen_civil','You put the army under a civilian council.','وضعتَ الجيش تحت مجلس مدني.'],
 ['base_deal','You gave your patron a base for the debt.','أعطيتَ حاميك قاعدة مقابل الدَّين.'],
 ['archive_open','You opened the archive to the historians.','فتحتَ الأرشيف أمام المؤرخين.'],
 ['archive_sealed','You sealed the archive for thirty years.','أغلقتَ الأرشيف ثلاثين سنة.']];
const END={
 handover:{t:['The handover','تسليم السلطة'],
  x:['You left on the date you set. The hall was full, the square was quiet, and the next government started the same morning with a country that knew when it would be asked again.','غادرتَ في الموعد الذي حددتَه. كانت القاعة ممتلئة والميدان هادئًا، وبدأت الحكومة التالية صباح اليوم نفسه ببلد يعرف متى سيُسأل مرة أخرى.']},
 reform:{t:['The new constitution','الدستور الجديد'],
  x:['You rewrote the rules and then stepped aside. The argument about whether it was a gift or a trick will outlast you, but it will be an argument held under rules everyone can read.','أعدتَ كتابة القواعد ثم تنحّيتَ. الجدل حول كونها هدية أم حيلة سيعيش بعدك، لكنه سيدور تحت قواعد يستطيع الجميع قراءتها.']},
 stay:{t:['One more term','فترة أخرى'],
  x:['You stayed to finish the work. Some will say the work needed finishing and some will say that is what every government says. The country will decide which of them was right while you are still in the chair.','بقيتَ لتُنهي العمل. سيقول بعضهم إن العمل يحتاج إلى إنهاء، ويقول آخرون إن هذا ما تقوله كل حكومة. وسيقرر البلد أيهما كان على حق وأنت ما زلتَ في الكرسي.']}};
ST.endingData=function(){const k=ST.endKind();if(!k)return null;const cx=ST.cx();
 const good=cx.appr>=55&&cx.opp<=50&&cx.loy>=50&&cx.days>=30;const bad=cx.appr<40||cx.loy<35||cx.days<10;
 const tier=good?0:(bad?2:1);
 const T=[['A country that holds','بلد متماسك'],['A country that waits','بلد ينتظر'],['A country on edge','بلد على حافة']][tier];
 const rec=REC.filter(function(r){return F(r[0])}).slice(0,9);
 const done=ST.beats.filter(function(b){return !b.chainOnly&&ST.q().done[b.id]}).length;
 return{kind:k,end:END[k],tier:tier,verdict:T,rec:rec,cx:cx,done:done,total:ST.beats.filter(function(b){return !b.chainOnly}).length,day:cx.day}};
ST.ending=function(){const d=ST.endingData();if(!d)return false;
 const U=function(a){return L(a[0],a[1])};
 const sm='font-size:11px';const cx=d.cx;
 const stat=function(l,v){return '<div style="flex:1 1 120px;min-width:100px;background:rgba(255,255,255,.55);border:1px solid rgba(120,90,30,.35);border-radius:6px;padding:3px 6px"><div style="'+sm+';opacity:.75">'+l+'</div><b style="font-size:13px">'+v+'</b></div>'};
 let h='<div style="background:rgba(255,244,214,.9);border:1px solid rgba(184,145,47,.8);border-radius:8px;padding:7px 9px;margin-bottom:6px"><b style="font-size:14px">'+U(d.end.t)+'</b> <span style="'+sm+';opacity:.8">&middot; '+U(d.verdict)+'</span><p class="pt" style="font-size:12px;margin:5px 0 0">'+U(d.end.x)+'</p></div>';
 h+='<div style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:6px">'
  +stat(L('Day','اليوم'),N(d.day))
  +stat(L('Mood','الرضا'),N(Math.round(cx.appr)+'%'))
  +stat(L('Opposition','المعارضة'),N(Math.round(cx.opp)+'%'))
  +stat(L('Army loyalty','ولاء الجيش'),N(Math.round(cx.loy)))
  +stat(L('Treasury','الخزينة'),N(Math.round(cx.days))+L(' days',' يومًا'))+'</div>';
 h+='<div style="margin-top:4px"><b style="font-size:12px">'+L('What the record keeps','ما يحتفظ به السجل')+'</b></div>';
 if(d.rec.length)d.rec.forEach(function(r){h+='<div style="'+sm+';line-height:1.35;padding:3px 0;border-bottom:1px solid rgba(120,90,30,.25)">&bull; '+(ar()?r[2]:r[1])+'</div>'});
 else h+='<div style="'+sm+';opacity:.8">'+L('You left few marks. The record is short.','تركتَ آثارًا قليلة. السجل قصير.')+'</div>';
 h+='<div style="'+sm+';opacity:.75;margin-top:6px">'+L('You answered '+d.done+' of '+d.total+' chapters.','أجبتَ عن '+N(d.done)+' من '+N(d.total)+' حلقة.')+'</div>';
 const dlg='<div class="dlg mdl" style="width:min(600px,calc(100% - 12px));height:calc(100% - 10px)"><div class="bn"><span>'+L('The ending','النهاية')+'</span></div><div style="flex:1;min-height:0;overflow:auto;padding:6px 10px;font-size:12px">'+h+'</div><div class="mfoot" style="flex:none"><div class="btn green" onclick="closeModal();openChron9()">'+L('Chronicle','السجل')+'</div><div class="btn green" onclick="closeModal()">'+L('Close','إغلاق')+'</div></div><div class="xb" onclick="closeModal()">'+ic('x',16)+'</div></div>';
 fmodal(dlg);ST.endOpen=true;return true};
const _cm=closeModal;closeModal=function(){ST.endOpen=false;return _cm.apply(this,arguments)};
const _l=window.lang22;window.lang22=function(){const r=_l&&_l.apply(this,arguments);try{if(ST.endOpen)ST.ending()}catch(e){}return r};
/* the story closes on its own, once, a few days after the last answer */
const _td=tickDay;
tickDay=function(){const r=_td.apply(this,arguments);
 try{const q=ST.q();const f=q.done&&q.done.a4_final;
  if(f&&!q.ended&&!S.scene9&&!S.over&&S.day>=f.day+6&&!document.querySelector('.dlg')){q.ended=1;P3.st().story=q;
   try{chron9(L('The story ends: ','انتهت القصة: ')+L(END[ST.endKind()||'handover'].t[0],END[ST.endKind()||'handover'].t[1]))}catch(e){}
   ST.ending()}}catch(e){console.log('story end',e)}return r};
})();
