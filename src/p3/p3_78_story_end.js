/* p3_78_story_end.js (lane 5): the ending. When the last chapter of Act IV is answered, the story closes with
   a summary: which ending was reached, the numbers the country is handed over with, and the choices from
   the earlier acts that the record keeps. Both languages. Opens by itself once, and from the story screen. */
(function(){
const ST=window.P3S;if(!ST)return;
const ar=function(){return !!(window.PREF22&&PREF22.lang==='ar')};
const L=function(en,a){return ar()?a:en};
const N=function(x){return String(x)};
const F=function(n){return !!(S.fl10&&S.fl10[n])};
ST.endKind=function(){return F('end_stay')?'stay':(F('end_reform')?'reform':(F('end_handover')?'handover':null))};
ST.ended=function(){const q=ST.q();return !!(q.done&&q.done.a4_final)};

/* the lines the record keeps, in the order the story told them */
const REC=[
 ['tone_law','Your first speech promised law and unity.'],
 ['tone_bread','Your first speech promised work and bread.'],
 ['tone_iron','Your first speech promised order and strength.'],
 ['audit','You audited the ministries in the first weeks.'],
 ['debt','You borrowed to meet the first payroll.'],
 ['cut_payroll','You cut the public payroll to close the gap.'],
 ['kept_cabinet','You kept the ministers the last government appointed.'],
  ['own_cabinet','You replaced the inherited cabinet with your own people.'],
 ['purge_army','You purged part of the officer corps.'],
 ['young_officers','You promoted the young officers.'],
 ['subsidy_cut','You ended the bread subsidy.'],
  ['wheat_tax','You kept the bread subsidy and taxed imported wheat.'],
  ['subsidy_target','You kept the price of bread and cut the subsidy for the top half.'],
 ['crackdown','You used force on the opposition in the square.'],
 ['ban','You banned the opposition rally.'],
 ['open_press','You answered every question at the press conference.'],
  ['friendly_press','You moved the briefings to a paper that supported you.'],
 ['cover_up','You protected your own people at least once.'],
 ['dirty','You spared a company the courts should have reached.'],
 ['draft','You called up two more classes.'],
  ['professional_army','You paid for a professional army instead of a larger draft.'],
  ['no_draft','You held the draft and funded the universities.'],
 ['path_industry','The five year plan led with industry.'],
 ['path_army','The five year plan led with the army.'],
 ['path_trade','The five year plan led with trade and treaties.'],
 ['tax_broad','You widened the tax base and lowered the rate.'],
  ['tax_cut','You cut the tax rate and borrowed the difference.'],
  ['tax_loophole','You closed the loopholes your own party used.'],
 ['fair_vote','You held the vote on time with observers.'],
 ['postponed','You postponed the vote.'],
 ['managed_vote','You held the vote and managed the campaign.'],
 ['keep_talent','You matched foreign salaries to keep the engineers.'],
  ['graduate_bond','You bonded the graduates to five years of service.'],
 ['heir_open','You set a date for an open succession contest.'],
 ['budget_cut','You balanced the last budget by cutting the ministries.'],
  ['budget_spend','You spent the last budget on wages and services.'],
  ['budget_debt','You put the last budget into the debt.'],
 ['heir_party','You named your own successor.'],
 ['heir_none','You never answered who comes next.'],
 ['party_funded','You funded the party machine to the end.'],
  ['party_open','You opened your party lists to a primary.'],
  ['party_purge','You retired the old guard at the party congress.'],
 ['gen_loyal','You paid the generals and asked for their word.'],
 ['gen_civil','You put the army under a civilian council.'],
 ['base_deal','You gave your patron a base for the debt.'],
 ['archive_open','You opened the archive to the historians.'],
 ['archive_sealed','You sealed the archive for thirty years.']];
const END={
 handover:{t:'The handover',
  x:'You left on the date you set. The hall was full, the square was quiet, and the next government started the same morning with a country that knew when it would be asked again.'},
 reform:{t:'The new constitution',
  x:'You rewrote the rules and then stepped aside. The argument about whether it was a gift or a trick will outlast you, but it will be an argument held under rules everyone can read.'},
 stay:{t:'One more term',
  x:'You stayed to finish the work. Some will say the work needed finishing and some will say that is what every government says. The country will decide which of them was right while you are still in the chair.'}};
ST.endingData=function(){const k=ST.endKind();if(!k)return null;const cx=ST.cx();
 const good=cx.appr>=55&&cx.opp<=50&&cx.loy>=50&&cx.days>=30;const bad=cx.appr<40||cx.loy<35||cx.days<10;
 const tier=good?0:(bad?2:1);
 const T=['A country that holds','A country that waits','A country on edge'][tier];
 const rec=REC.filter(function(r){return F(r[0])}).slice(0,9);
 const done=ST.beats.filter(function(b){return !b.chainOnly&&ST.q().done[b.id]}).length;
 return{kind:k,end:END[k],tier:tier,verdict:T,rec:rec,cx:cx,done:done,total:ST.beats.filter(function(b){return !b.chainOnly}).length,day:cx.day}};
ST.ending=function(){const d=ST.endingData();if(!d)return false;
 const U=function(a){return a};
 const sm='font-size:11px';const cx=d.cx;
 const stat=function(l,v){return '<div style="background:rgba(255,255,255,.55);border:1px solid rgba(120,90,30,.35);border-radius:6px;padding:3px 6px;min-width:0"><div style="'+sm+';opacity:.75;line-height:1.15">'+l+'</div><b style="font-size:13px">'+v+'</b></div>'};
 let h='<div style="background:rgba(255,244,214,.9);border:1px solid rgba(184,145,47,.8);border-radius:8px;padding:7px 9px;margin-bottom:6px"><b style="font-size:14px">'+U(d.end.t)+'</b> <span style="'+sm+';opacity:.8">&middot; '+U(d.verdict)+'</span><p class="pt" style="font-size:12px;margin:5px 0 0">'+U(d.end.x)+'</p></div>';
 h+='<div style="margin:6px 0 3px"><b style="font-size:12px">'+'What it cost'+'</b></div>';
 const cols=(window.innerWidth||900)>=560?5:3;
 h+='<div style="display:grid;grid-template-columns:repeat('+cols+',minmax(0,1fr));gap:5px;margin-bottom:6px">'
  +stat('Day',N(d.day))
  +stat('Mood',N(Math.round(cx.appr)+'%'))
  +stat('Opposition',N(Math.round(cx.opp)+'%'))
  +stat('Army loyalty',N(Math.round(cx.loy)))
  +stat('Treasury',isFinite(cx.days)?N(Math.round(cx.days))+' days':'growing')+'</div>';
 h+='<div style="margin-top:4px"><b style="font-size:12px">'+'What the record keeps'+'</b></div>';
 if(d.rec.length)d.rec.forEach(function(r){h+='<div style="'+sm+';line-height:1.35;padding:3px 0;border-bottom:1px solid rgba(120,90,30,.25)">&bull; '+r[1]+'</div>'});
 else h+='<div style="'+sm+';opacity:.8">'+'You left few marks. The record is short.'+'</div>';
 h+='<div style="'+sm+';opacity:.75;margin-top:6px">'+'You answered '+d.done+' of '+d.total+' chapters.'+'</div>';
 const stackEnd=(window.innerWidth||900)<520;
 const bw=stackEnd?'width:100%':'flex:1 1 0;min-width:0';
 const foot='<div style="display:flex;'+(stackEnd?'flex-direction:column;gap:6px':'gap:8px')+';width:100%">'
  +'<div class="btn green" style="'+bw+'" onclick="closeModal();openChron9()">'+'Chronicle'+'</div>'
  +'<div class="btn gold" style="'+bw+'" onclick="closeModal()">'+'Continue'+'</div>'
  +'<div class="btn green" style="'+bw+'" onclick="closeModal();newGame()">'+'New game'+'</div></div>';
 const dlg='<div class="dlg mdl" style="width:min(600px,calc(100% - 12px));height:calc(100% - 10px)"><div class="bn"><span>'+'The ending'+'</span></div><div style="flex:1;min-height:0;overflow:auto;padding:6px 10px;font-size:12px">'+h+'</div><div class="mfoot" style="flex:none">'+foot+'</div><div class="xb" onclick="closeModal()">'+ic('x',16)+'</div></div>';
 fmodal(dlg);ST.endOpen=true;return true};
const _cm=closeModal;closeModal=function(){ST.endOpen=false;return _cm.apply(this,arguments)};
const _l=window.lang22;window.lang22=function(){const r=_l&&_l.apply(this,arguments);try{if(ST.endOpen)ST.ending()}catch(e){}return r};
/* the story closes on its own, once, a few days after the last answer */
const _td=tickDay;
tickDay=function(){const r=_td.apply(this,arguments);
 try{const q=ST.q();const f=q.done&&q.done.a4_final;
  if(f&&!q.ended&&!S.scene9&&!S.over&&S.day>=f.day+6&&!document.querySelector('.dlg')){q.ended=1;P3.st().story=q;
   try{chron9('The story ends: '+END[ST.endKind()||'handover'].t)}catch(e){}
   ST.ending()}}catch(e){console.log('story end',e)}return r};
})();
