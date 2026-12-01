/* p3_72_act2.js (lane 5): Act II, The test. Seven chapters, four follow-ups.
   This act reads back what act I set: the tone of the first speech, the loan, the audit, the purge,
   the crackdown. Options themselves change with those flags (optsFor), so the same chapter is not
   the same chapter twice. */
(function(){
const ST=window.P3S;if(!ST)return;
const F=function(n){return !!(S.fl10&&S.fl10[n])};

ST.a({n:2,roman:'II',name:'The test',
 open:'The first fifty days are over. Now the world pushes back: a neighbour tests the border, the price of what you import moves, and the people who kept quiet in the spring have organised. Act I decisions are named back to you here.',
 goal:'Hold the country together while the pressure lands, and keep the army, the street and your friends abroad on the same side.',
 chapters:['a2_pressure','a2_price','a2_square','a2_favour','a2_scandal','a2_storm','a2_verdict']});

ST.b({id:'a2_pressure',cat:'military',from:'Defence ministry',gap:7,hard:72,lapse:12,
 title:'{rival} moves on the border',
 text:'{rival} has moved two brigades closer to the line and calls it an exercise. Your own commanders ask for orders before the weekend.',
 cause:function(c){return c.rival?(c.rival.name+' fields about '+c.ra.toFixed(1)+' times your army. Relations stand at '+Math.round(c.rel(c.rival.iso))+'.'):'A larger neighbour is moving units near your border.'},
 need:function(c){return !!(c.rival&&(c.ra>1||c.rel(c.rival.iso)<50))},
 adv:{war:'Reinforce the line or they will read silence as permission.',for:'A phone call costs nothing and buys a week.',fin:'Every brigade on the border is money not spent on the payroll.'},
 opts:[{t:'Reinforce the border',cost:{coins:.05},fx:{army:+0.03,rel:{rival:-5},loy:+3},log:'You reinforced the border against {rival}.'},
       {t:'Call their chief of staff',fx:{rel:{rival:+7},appr:-2},log:'You phoned the chief of staff of {rival}.'},
       {t:'Ask {patron} for a guarantee',cost:{coins:.02},fx:{rel:{patron:+5,rival:-3},flag:'guarantee'},log:'You asked {patron} for a security guarantee.'}]});

ST.b({id:'a2_price',cat:'economy',from:'Treasury',gap:7,hard:80,lapse:12,
 title:'The price of {res}',
 text:'The world price of {res} moved against you this month. Your factories buy it, your households feel it, and the dealers know exactly how many days of stock you hold.',
 cause:function(c){return 'You import '+c.res+'. Stocks are '+(c.short.indexOf('food')>=0?'under a third of their peak':'thin')+', and the treasury covers '+Math.round(c.days)+' days.'},
 need:function(c){return c.short.length>0||!!c.res},
 adv:{fin:'Buy the dip or pay the peak. Waiting is a decision too.',ppl:'Bread and fuel are the two prices people can quote from memory.',for:'{nb} has stock and needs friends.'},
 opts:[{t:'Buy a stockpile now',cost:{coins:.07},fx:{res:{oil:+0.2,food:+0.2}},log:'You bought a stockpile of {res} while the price was low.'},
       {t:'Ration it and hold the price',fx:{appr:-4,opp:+2},log:'You rationed {res} and held the retail price.'},
       {t:'Sign a supply deal with {nb}',cost:{coins:.03},fx:{rel:{nb:+6},res:{oil:+0.12,food:+0.12}},log:'You signed a supply deal for {res} with {nb}.'}]});

ST.b({id:'a2_square',cat:'politics',from:'Interior ministry',gap:7,hard:88,lapse:12,
 title:'The opposition fills the square',
 text:'{past} The opposition has called a rally and it is larger than the one in the spring. Their speakers now use your own first speech against you.',
 cause:function(c){return 'Mood '+Math.round(c.appr)+'% and the opposition holds '+Math.round(c.opp)+'% of the seats. Their last rally filled the square.'},
 need:function(c){return c.opp>44||c.appr<52},
 vars:function(c){return{past:F('crackdown')?'The square you cleared in the spring is full again, and this time the cameras are there first.':(F('tone_law')?'You promised them law and unity in your first speech. They have brought both, in writing.':'The crowd is younger than the one in the spring and better organised.')}},
 adv:{ppl:'A rally answered badly becomes a movement.',spy:'Their money comes from three families you know.',for:'Foreign desks are counting the crowd.'},
 optsFor:function(c){const base=[
   {t:'Invite their leaders into the government',cost:{coins:.04},fx:{opp:-4,appr:+2},log:'You invited the opposition leaders into the government.'},
   {t:'Debate them on television',fx:{appr:+3,opp:-2},log:'You debated the opposition on television.'},
   {t:'Ban the rally',fx:{appr:-5,opp:+5,flag:'ban'},log:'You banned the opposition rally.'}];
  if(F('crackdown'))base[1]={t:'Lift the ban and talk',fx:{appr:+4,opp:-3,clearflag:'crackdown'},log:'You lifted the ban from the spring and opened talks.'};
  return base},
 opts:[{t:'Invite their leaders into the government',cost:{coins:.04},fx:{opp:-4,appr:+2},log:'You invited the opposition leaders into the government.'},
       {t:'Debate them on television',fx:{appr:+3,opp:-2},log:'You debated the opposition on television.'},
       {t:'Ban the rally',fx:{appr:-5,opp:+5,flag:'ban'},log:'You banned the opposition rally.'}]});

ST.b({id:'a2_favour',cat:'diplomacy',from:'Foreign ministry',gap:7,hard:96,lapse:12,
 title:'{patron} asks for a favour',
 text:'{patron} wants your vote at the next council session, and wants it quietly. They remind you, in a friendly way, of everything they have done for you.',
 cause:function(c){return c.patron?(c.patron.name+' is your closest partner at '+Math.round(c.rel(c.patron.iso))+' relations.'+(F('debt')||F('bad_debt')?' You still owe them money.':'')):'Your closest partner is asking for something.'},
 need:function(c){return !!(c.patron&&c.rel(c.patron.iso)>44)},
 adv:{for:'A favour today is a claim on you tomorrow.',fin:'Their contracts are worth more than the vote.',ppl:'Nobody votes on this and everybody reads about it.'},
 opts:[{t:'Vote with {patron}',fx:{rel:{patron:+8},appr:-2},log:'You voted with {patron} at the council.'},
       {t:'Stay neutral and say so',fx:{rel:{patron:-5},appr:+1},log:'You stayed neutral at the council and said so.'},
       {t:'Trade the vote for a contract',cost:{coins:.02},fx:{coins:+0.08,rel:{patron:-2}},log:'You traded your vote to {patron} for a contract.'}]});

ST.b({id:'a2_scandal',cat:'media',from:'Your office',gap:7,hard:104,lapse:12,
 title:'A minister\'s files reach the press',
 text:'{scandal} The papers have the documents and the minister has an explanation that does not survive one question.',
 cause:function(c){return F('audit')?'Your own audit from the first weeks produced the paper trail the press is now reading.':'Nobody knows who leaked the files, only that they are real.'},
 need:function(c){return true},
 vars:function(c){return{scandal:F('cut_payroll')?'The minister cut the payroll in your name and kept the difference in a second account.':'The minister signed contracts with a company owned by his brother in law.'}},
 adv:{spy:'The leak came from inside the building.',ppl:'They expect one of two things: a resignation or a cover up.',fin:'The contracts will be renegotiated either way.'},
 opts:[{t:'Sack the minister on the same day',fx:{appr:+4,opp:-2,min:{eco:+1}},log:'You sacked the minister the day the files appeared.'},
       {t:'Stand by him and investigate slowly',fx:{appr:-4,opp:+3,flag:'cover_up'},log:'You stood by the minister and opened a slow investigation.'},
       {t:'Publish everything and prosecute',cost:{coins:.03},fx:{appr:+2,min:{sec:+1}},log:'You published the files and sent the case to court.'}]});

ST.b({id:'a2_storm',cat:'crisis',from:'Your office',gap:8,hard:112,lapse:12,
 title:'The second crisis: {crisis}',
 text:'{crisisline} This time nobody can say it was inherited, because it happened on your watch and the country knows the difference.',
 cause:function(c){return 'Mood '+Math.round(c.appr)+'%, treasury '+Math.round(c.days)+' days, army loyalty '+Math.round(c.loy)+', power balance '+(c.pw>=0?'+':'')+Math.round(c.pw)+'.'},
 need:function(c){return true},
 vars:function(c){
  if(c.appr<45)return{crisis:'the general strike',crisisline:'Three unions walked out together and the ports stopped loading this morning.'};
  if(c.pw<0)return{crisis:'the grid failure',crisisline:'A transformer failed in the heat and two provinces went dark within the hour.'};
  return{crisis:'the currency slide',crisisline:'The currency lost a tenth of its value in a week and the central bank is buying its own money.'}},
 adv:{fin:'This one is expensive and it is not optional.',ppl:'They will remember whether you were visible.',war:'The army can move water and fuel. Use it.'},
 opts:[{t:'Put the state in charge of the response',cost:{coins:.08},fx:{appr:+5,opp:-3},log:'You put the state in charge of the response to {crisis}.'},
       {t:'Let the market and the ministers handle it',fx:{appr:-2,coins:+0.04},log:'You left {crisis} to the market and the ministers.'},
       {t:'Ask {patron} for emergency help',fx:{coins:+0.15,rel:{patron:-4},flag:'second_bailout'},log:'You asked {patron} for emergency help with {crisis}.'}]});

ST.b({id:'a2_verdict',cat:'politics',from:'Your office',gap:5,hard:126,lapse:14,
 title:'The verdict of the second act',
 text:'{past} The pressure has not broken the government and it has not passed either. Your office prepares one page for the record, and the next act will be written from it.',
 cause:function(c){return 'Day '+c.day+'. Mood '+Math.round(c.appr)+'%, opposition '+Math.round(c.opp)+'%, army loyalty '+Math.round(c.loy)+(c.rival?(', '+c.rival.name+' relations '+Math.round(c.rel(c.rival.iso))):'')+'.'},
 need:function(c){return c.day>=100},
 vars:function(c){return{past:F('ban')||F('crackdown')?'You have used the police more than once this year and the record shows it.':(F('honest')?'You told the country the truth at the first review, and it bought you room now.':'You have governed by reaction since the spring, and the file says so.')}},
 adv:{ppl:'Write it honestly. The next act will quote it.',fin:'A stable year is worth more than a good month.',for:'Your partners want to know if you survive.'},
 optsFor:function(c){const base=[
   {t:'Write that the country held',fx:{appr:+2,flag:'held'},log:'You wrote that the country held through the pressure.'},
   {t:'Write that the state needs rebuilding',fx:{min:{eco:+1,sec:+1},appr:-1,flag:'rebuild'},log:'You wrote that the state itself needs rebuilding.'},
   {t:'Write nothing and move on',fx:{appr:-2,flag:'silent'},log:'You wrote nothing and moved on.'}];
  if(F('boast'))base[0]={t:'Write that the country held',fx:{appr:+1,opp:+2,flag:'held'},log:'You wrote that the country held. The opposition wrote a reply.'};
  return base},
 opts:[{t:'Write that the country held',fx:{appr:+2,flag:'held'},log:'You wrote that the country held through the pressure.'},
       {t:'Write that the state needs rebuilding',fx:{min:{eco:+1,sec:+1},appr:-1,flag:'rebuild'},log:'You wrote that the state itself needs rebuilding.'},
       {t:'Write nothing and move on',fx:{appr:-2,flag:'silent'},log:'You wrote nothing and moved on.'}]});

/* follow-ups */
ST.b({id:'a2_pressure_after',cat:'military',chainOnly:1,from:'Defence ministry',
 title:'{rival} tests the line again',
 text:'A patrol crossed the disputed ground at night, stayed twenty minutes, and left. {rival} says it was a navigation error. Your commanders say it was a message.',
 adv:{war:'Answer once, clearly, and it stops. Answer twice and it becomes a war.',for:'A joint patrol is the cheapest way out.'},
 opts:[{t:'Agree a joint patrol',cost:{coins:.02},fx:{rel:{rival:+6}},log:'You agreed a joint patrol with {rival} on the disputed ground.'},
       {t:'Fire a warning and publish it',fx:{rel:{rival:-6},appr:+3,loy:+2},log:'You fired a warning at the {rival} patrol and published the footage.'}]});

ST.b({id:'a2_square_after',cat:'politics',chainOnly:1,from:'Interior ministry',
 title:'After the ban',
 text:'The rally is banned and the organisers have moved to a smaller square, then to a football stadium, then online. Each move is reported as a victory for them.',
 adv:{ppl:'A ban does not empty a square. It moves it.',spy:'Their new money is coming from abroad.'},
 opts:[{t:'Lift the ban and open talks',fx:{appr:+4,opp:-3,clearflag:'ban'},log:'You lifted the ban on the opposition rally and opened talks.'},
       {t:'Extend the ban to the stadium',fx:{appr:-5,opp:+4,flag:'crackdown'},log:'You extended the ban to the stadium and the online broadcasts.'}]});

ST.b({id:'a2_favour_due',cat:'diplomacy',chainOnly:1,from:'Foreign ministry',
 title:'{patron} calls in the favour',
 text:'{patron} has a second request, larger than the first, and mentions the word friendship twice in one paragraph.',
 adv:{for:'This is how a partner becomes a landlord.'},
 opts:[{t:'Comply again',fx:{rel:{patron:+7},appr:-3},log:'You complied with the second request from {patron}.'},
       {t:'Refuse and take the hit',fx:{rel:{patron:-8},appr:+2},log:'You refused the second request from {patron}.'}]});

ST.b({id:'a2_scandal_after',cat:'media',chainOnly:1,from:'Your office',
 title:'The investigation reports',
 text:'The commission finished faster than anyone expected. It names the minister, two officials and a company that has donated to every party in the country.',
 adv:{ppl:'They want a name and a sentence.',fin:'The company has contracts in three ministries.'},
 opts:[{t:'Prosecute everyone named',fx:{appr:+3,opp:-2,min:{sec:+1}},log:'You prosecuted everyone the commission named.'},
       {t:'Prosecute the officials and spare the company',fx:{coins:+0.05,appr:-3,flag:'dirty'},log:'You prosecuted the officials and spared the company.'}]});

/* act III and IV exist as structure only: the next unit writes their chapters */
ST.a({n:3,roman:'III',name:'The long game',stub:1,
 open:'The pressure of the second act is behind you. What you built in two years either compounds or rots.',
 goal:'Turn survival into a plan: the economy, the region and the succession.',
 chapters:[]});
ST.a({n:4,roman:'IV',name:'What you leave',stub:1,
 open:'The last act is the country after you, and the file the historians will read.',
 goal:'Settle the country and decide what outlasts this government.',
 chapters:[]});
})();
