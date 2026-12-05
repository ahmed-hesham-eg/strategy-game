/* p3_71_act1.js (lane 5): Act I, The first fifty days. Nine chapters, five follow-ups.
   Each chapter reads the real state in need() and says the same numbers in cause(). */
(function(){
const ST=window.P3S;if(!ST)return;
const F=function(n){return !!(S.fl10&&S.fl10[n])};
const nm=function(c){return c.weak?c.weak.name:'your neighbour'};

ST.a({n:1,roman:'I',name:'The first fifty days',
 open:'You are in office. The books are worse than the campaign said, the neighbours are testing you, and the army is watching what you pay it. Nothing here is a warm-up: every choice sets a flag the second act reads back to you.',
 goal:'Take the chair, meet the first crisis, and decide what kind of government this is.',
 chapters:['a1_oath','a1_books','a1_neighbour','a1_cabinet','a1_generals','a1_street','a1_subsidy','a1_test','a1_review']});

ST.b({id:'a1_oath',cat:'politics',from:'Your office',gap:6,hard:8,lapse:12,
 title:'The oath',
 text:'The hall is full and the square outside is fuller. Three drafts of the first speech are on the desk and the country is listening for one sentence: what this government is for.',
 cause:function(c){return 'Day '+c.day+'. Mood stands at '+Math.round(c.appr)+'% and '+(isFinite(c.days)?'the treasury covers about '+Math.round(c.days)+' days of spending':'the treasury does not run out at today\'s income')+'.'},
 adv:{fin:'Every promise in that speech becomes a line in the budget.',ppl:'People remember the first thing you said.',for:'Foreign desks read the speech as a signal.'},
 opts:[{t:'Speak of law and unity',fx:{appr:+3,min:{for:+1},flag:'tone_law'},log:'You opened with law and unity.'},
       {t:'Promise work and bread',fx:{appr:+2,coins:-0.03,flag:'tone_bread'},log:'You promised work and bread.'},
       {t:'Promise order and strength',fx:{appr:-1,army:+0.02,flag:'tone_iron'},log:'You promised order and strength.'}]});

ST.b({id:'a1_books',cat:'economy',from:'Treasury',gap:6,hard:15,lapse:14,
 title:'The books you inherited',
 text:'The outgoing finance minister left three folders and no explanation. Revenue is short, the payroll is due in eleven days, and two ministries have stopped answering the phone.',
 cause:function(c){return 'The treasury holds '+fmt(c.coins)+(isFinite(c.days)?', about '+Math.round(c.days)+' days of spending at today\'s income':' and the treasury does not run out at today\'s income')+'. The tax rate is '+c.tax+'%.'},
 need:function(c){return c.days<95||c.day>9},
 adv:{fin:'An audit finds money. It also finds enemies.',ppl:'Wages a week late and the mood turns.',for:'{patron} would lend, with conditions.'},
 opts:[{t:'Order a full audit',fx:{coins:+0.05,appr:-2,flag:'audit'},log:'You ordered a full audit of the ministries.'},
       {t:'Borrow from {patron}',fx:{coins:+0.2,rel:{patron:-2},flag:'debt'},next:{id:'a1_books_due',days:35},log:'You borrowed from {patron} to meet the payroll.'},
       {t:'Cut the payroll now',fx:{coins:+0.06,appr:-4,flag:'cut_payroll'},log:'You cut the public payroll to close the gap.'}]});

ST.b({id:'a1_books_due',cat:'economy',chainOnly:1,from:'Foreign ministry',
 title:'The first payment to {patron}',
 text:'{patron} sends a short note: the first instalment of the loan is due. There is no threat in the wording, which is worse.',
 adv:{fin:'Late payment closes the door on the next loan.',for:'They will remember whether you were good for it.'},
 opts:[{t:'Pay it in full',cost:{coins:.08},fx:{rel:{patron:+4},clearflag:'debt'},log:'You paid {patron} the first instalment on time.'},
       {t:'Ask to reschedule',fx:{rel:{patron:-6},flag:'bad_debt'},log:'You asked {patron} to reschedule the loan.'}]});

ST.b({id:'a1_neighbour',cat:'diplomacy',from:'Foreign ministry',gap:6,hard:24,lapse:14,
 title:'The letter from {nb}',
 text:'{nb} sends congratulations and, in the second paragraph, a request about a border market that both countries claim. The file on it is older than your government.',
 cause:function(c){return c.weak?('Relations with '+c.weak.name+' stand at '+Math.round(c.rel(c.weak.iso))+', the lowest of your neighbours.'):'Your neighbours are waiting to see who you answer first.'},
 need:function(c){return !!(c.weak&&c.rel(c.weak.iso)<62)},
 adv:{for:'The market is small. The precedent is not.',war:'Their patrols are already on the road.',ppl:'Families on the border live on both sides of it.'},
 opts:[{t:'Send an envoy with a proposal',cost:{coins:.02},fx:{rel:{nb:+7}},log:'You sent an envoy to {nb} about the border market.'},
       {t:'Reject the claim in public',fx:{rel:{nb:-6},appr:+2},log:'You rejected the border claim of {nb} in public.'},
       {t:'Leave the letter unanswered',fx:{rel:{nb:-2}},log:'You left the letter from {nb} unanswered.'}]});

ST.b({id:'a1_cabinet',cat:'politics',from:'Your office',gap:5,hard:20,lapse:12,
 title:'The cabinet you inherit',
 text:'Six of your ministers were appointed by the government you beat. Two of them have already offered to stay, which is either loyalty or a way of keeping the cars.',
 cause:function(c){return 'Day '+c.day+'. Mood '+Math.round(c.appr)+'% and '+(isFinite(c.days)?'the treasury covers '+Math.round(c.days)+' days':'the treasury does not run out at today\'s income')+'. The opposition holds '+Math.round(c.opp)+'% of the seats.'},
 need:function(c){return c.day>=14},
 adv:{fin:'Every new minister arrives with a team and a budget line.',ppl:'The first appointments are read as the real programme.',spy:'Two of the six still report to the party that appointed them.'},
 opts:[{t:'Keep all six in their chairs',fx:{coins:+0.03,min:{eco:-1},appr:-2,flag:'kept_cabinet'},log:'You kept the inherited ministers in their chairs.'},
       {t:'Replace them with your own people',cost:{coins:.04},fx:{appr:+3,opp:-2,min:{eco:+1},flag:'own_cabinet'},next:{id:'a1_cabinet_due',days:18},log:'You replaced the inherited ministers with your own people.'},
       {t:'Keep the two who offered to stay',fx:{appr:+1,opp:+1,min:{sec:+1},flag:'half_cabinet'},log:'You kept the two ministers who offered to stay and replaced the other four.'}]});

ST.b({id:'a1_cabinet_due',cat:'politics',chainOnly:1,from:'Your office',
 title:'The minister you replaced',
 text:'The minister you removed has not gone quietly. He kept copies of what he signed, and a newspaper has started asking what is in them.',
 adv:{spy:'He has been in the building twice since he left.',ppl:'A sacked minister is a story. A prosecuted one is a week.',fin:'His contracts are still running in three ministries.'},
 opts:[{t:'Buy his silence with a post abroad',cost:{coins:.03},fx:{appr:-1,flag:'bought_minister'},log:'You bought the minister silence with a post abroad.'},
       {t:'Publish his files before the paper does',fx:{appr:+3,opp:-2,min:{sec:+1},flag:'published_minister'},log:'You published his files before the paper could.'},
       {t:'Let the paper run the story',fx:{appr:-3,opp:+2},log:'You let the paper run the story about the minister you sacked.'}]});

ST.b({id:'a1_generals',cat:'military',from:'Defence ministry',gap:7,hard:33,lapse:14,
 title:'The generals ask for a meeting',
 text:'Three corps commanders want to see you together. Officially it is about equipment. In practice it is about whether this government pays on time and who it promotes.',
 cause:function(c){return 'Army loyalty is at '+Math.round(c.loy)+' of 100.'+(c.rival?(' '+c.rival.name+' fields about '+c.ra.toFixed(1)+' times your army.'):'')},
 need:function(c){return c.ra>1.05||c.loy<64},
 adv:{war:'Pay them or promote them. Ignoring both is how governments end.',fin:'The arrears are real money, not a gesture.',spy:'Two of the three have met the opposition.'},
 opts:[{t:'Pay the arrears in full',cost:{coins:.06},fx:{loy:+9,army:+0.02},log:'You paid the army arrears in full.'},
       {t:'Promote the young officers',fx:{loy:-4,army:+0.03,appr:+1,flag:'young_officers'},log:'You promoted young officers over the old guard.'},
       {t:'Retire the three commanders',fx:{loy:-12,appr:-2,flag:'purge_army'},next:{id:'a1_generals_plot',days:25},log:'You retired the three corps commanders.'}]});

ST.b({id:'a1_generals_plot',cat:'military',chainOnly:1,from:'Interior ministry',
 title:'Officers talk in the barracks',
 text:'Retired officers still have friends in uniform. A colonel is said to be collecting signatures. Nobody has proof and everybody has a name.',
 adv:{spy:'Act now and you are decisive. Wait and you are weak.',war:'Half the officer corps is watching what you do to one colonel.'},
 opts:[{t:'Arrest the colonel and his circle',fx:{loy:-10,appr:-4,flag:'arrests'},log:'You arrested the colonel and his circle.'},
       {t:'Buy them back with promotions',cost:{coins:.05},fx:{loy:+7},log:'You bought the plotters back with promotions.'}]});

ST.b({id:'a1_street',cat:'politics',from:'Interior ministry',gap:7,hard:42,lapse:14,
 title:'A list of demands',
 text:'Unions, students and shopkeepers send one page with four demands: wages, the price of {res}, housing, and a date for elections. They are polite. The page has been copied thousands of times.',
 cause:function(c){return 'Mood is at '+Math.round(c.appr)+'% and the opposition holds '+Math.round(c.opp)+'% of the seats.'+(c.short.length?(' Stocks of '+c.short.join(', ')+' are below a third of their peak.'):'')},
 need:function(c){return c.appr<60||c.short.length>0},
 adv:{ppl:'They asked politely. That is the warning.',fin:'Wages cost money today. A general strike costs more.',spy:'Someone printed those pages with money.'},
 opts:[{t:'Meet the wage demand',cost:{coins:.05},fx:{appr:+5,opp:-2},log:'You met the wage demand of the unions.'},
       {t:'Offer a committee and a date',fx:{appr:+1,opp:-1},log:'You offered the unions a committee and a date.'},
       {t:'Refuse and hold the line',fx:{appr:-5,opp:+3},next:{id:'a1_street_anger',days:18},log:'You refused the demands and held the line.'}]});

ST.b({id:'a1_street_anger',cat:'politics',chainOnly:1,from:'Interior ministry',
 title:'The square fills again',
 text:'The committee produced a report. The street produced a crowd. Shops have closed in the centre and the police are standing very still.',
 adv:{ppl:'They are not asking for much. They are asking again.',war:'The army is not eager to clear a square for you.'},
 opts:[{t:'Settle now, at a higher price',cost:{coins:.07},fx:{appr:+4,opp:-2},log:'You settled with the street at a higher price.'},
       {t:'Clear the square',fx:{appr:-6,opp:+4,flag:'crackdown'},log:'You cleared the square.'}]});

ST.b({id:'a1_subsidy',cat:'economy',from:'Treasury',gap:4,hard:44,lapse:12,
 title:'The bread subsidy',
 text:'The subsidy on bread costs more this year than the whole ministry of health. The dealers have already priced in a cut and the queues have not.',
 cause:function(c){return 'The tax rate is '+c.tax+'% and '+(isFinite(c.days)?'the treasury covers '+Math.round(c.days)+' days':'the treasury does not run out at today\'s income')+'. The subsidy is the largest single line in the budget.'},
 need:function(c){return c.day>=36},
 adv:{fin:'Every month we keep it is a month the schools do not get.',ppl:'Bread is the one price everyone can quote from memory.',for:'{nb} sells us the wheat and knows exactly how short we are.'},
 opts:[{t:'End the subsidy this month',fx:{coins:+0.08,appr:-5,opp:+2,flag:'subsidy_cut'},log:'You ended the bread subsidy.'},
       {t:'Keep it and tax imported wheat',fx:{coins:+0.03,appr:-1,rel:{nb:-5},flag:'wheat_tax'},log:'You kept the subsidy and taxed imported wheat.'},
       {t:'Keep the price and cut the top half',cost:{coins:.03},fx:{appr:+2,min:{eco:+1},flag:'subsidy_target'},log:'You kept the bread price and cut the subsidy for the top half.'}]});

ST.b({id:'a1_test',cat:'crisis',from:'Your office',gap:7,hard:50,lapse:12,
 title:'The first crisis: {crisis}',
 text:'It arrived on a Tuesday and it was not the crisis in the plan. {crisisline} The country is watching how fast you answer.',
 cause:function(c){return 'Mood '+Math.round(c.appr)+'%, '+(isFinite(c.days)?'treasury '+Math.round(c.days)+' days':'treasury growing')+', power balance '+(c.pw>=0?'+':'')+Math.round(c.pw)+' units.'},
 vars:function(c){
  if(c.pw<0)return{crisis:'the power grid',crisisline:'Demand passed supply, and the first districts went dark on schedule, hour by hour, all evening.'};
  if(c.short.indexOf('food')>=0)return{crisis:'the bread lines',crisisline:'Flour is short in three cities and the queues now start before dawn.'};
  return{crisis:'the flood season',crisisline:'Two rivers are above the mark and the levees were last repaired under an earlier government.'}},
 adv:{fin:'Emergency money is cheap compared to a week of this.',ppl:'Whoever fixes it owns the next election.',war:'The army has trucks and pumps. Ask for them.'},
 opts:[{t:'Spend what it takes',cost:{coins:.07},fx:{appr:+5},log:'You spent what it took on {crisis}.'},
       {t:'Send the ministers to manage it',fx:{appr:+1,min:{eco:+1}},log:'You sent ministers to manage {crisis}.'},
       {t:'Wait for it to pass',fx:{appr:-4},next:{id:'a1_test_after',days:12},log:'You waited for {crisis} to pass.'}]});

ST.b({id:'a1_test_after',cat:'crisis',chainOnly:1,from:'Your office',
 title:'The second week of {crisis}',
 text:'Waiting made it worse. The papers now lead with the number of days since it started, and the ministers have started avoiding the cameras.',
 adv:{ppl:'The country has stopped asking what happened and started asking who is in charge.'},
 opts:[{t:'Take over the response yourself',cost:{coins:.05},fx:{appr:+3},log:'You took over the response to {crisis} yourself.'},
       {t:'Blame the last government',fx:{appr:-3},log:'You blamed the last government for {crisis}.'}]});

ST.b({id:'a1_review',cat:'politics',from:'Your office',gap:5,hard:64,lapse:14,
 title:'The first review',
 text:'Fifty days in. The offices answer the phone again and the country has formed its first opinion of you. The cabinet wants to know what to tell the press.',
 cause:function(c){return 'Day '+c.day+'. Mood '+Math.round(c.appr)+'%, '+(isFinite(c.days)?'treasury '+Math.round(c.days)+' days':'treasury growing')+', army loyalty '+Math.round(c.loy)+(c.weak?(', '+c.weak.name+' relations '+Math.round(c.rel(c.weak.iso))):'')+'.'},
 need:function(c){return c.day>=46},
 adv:{ppl:'Say what is true and they forgive the rest.',fin:'A reshuffle costs money and buys time.',for:'The second act starts with what you say here.'},
 opts:[{t:'Claim the turnaround',fx:{appr:+2,flag:'boast'},log:'You claimed the turnaround in public.'},
       {t:'Admit what is still broken',fx:{appr:-1,min:{eco:+1,hea:+1},flag:'honest'},log:'You admitted in public what is still broken.'},
       {t:'Reshuffle the cabinet',cost:{coins:.04},fx:{appr:+3,opp:-2,flag:'fresh_team'},log:'You reshuffled the cabinet at the first review.'}]});
})();
