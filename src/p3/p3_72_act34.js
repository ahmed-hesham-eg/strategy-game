/* p3_72_act34.js (lane 5): Act III, The long game, and Act IV, What you leave.
   Act III turns survival into a plan and reads Act II's verdict back. Act IV is the reckoning:
   it quotes the debts, the purge, the ban, the audit and the verdict, and ends on the country you hand over.
   Arabic is authored in p3_74_ar_act34.js. */
(function(){
const ST=window.P3S;if(!ST)return;
const F=function(n){return !!(S.fl10&&S.fl10[n])};

ST.a({n:3,roman:'III',name:'The long game',
 open:'The pressure of the second act is behind you. What you built in two years either compounds or rots, and the country has started to ask what the plan is.',
 goal:'Turn survival into a plan: the economy, the region and the vote.',
 chapters:['a3_plan','a3_factory','a3_border','a3_tax','a3_vote','a3_graft','a3_emigration','a3_winter','a3_verdict']});

ST.b({id:'a3_plan',cat:'politics',from:'Your office',gap:7,hard:134,lapse:14,
 title:'The plan',
 text:'{past} Your office has drawn up a five year plan and it fits on one page, which is the problem: it can only lead with one thing.',
 cause:function(c){return 'Day '+c.day+'. Mood '+Math.round(c.appr)+'%, '+(isFinite(c.days)?'treasury '+Math.round(c.days)+' days':'treasury growing')+', army loyalty '+Math.round(c.loy)+'.'},
 need:function(c){return c.day>=128},
 vars:function(c){return{past:F('held')?'You wrote that the country held, and people have started to believe it.':(F('rebuild')?'You wrote that the state needs rebuilding, and the ministries are waiting to see if you meant it.':'You wrote nothing at the end of the second act, and the vacuum has been filled by other people\'s plans.')}},
 adv:{fin:'Whatever leads gets the budget. Whatever follows gets the leftovers.',war:'A plan with no army behind it is a leaflet.',ppl:'They want to see the first result in a year, not in five.'},
 opts:[{t:'Lead with industry',cost:{coins:.06},fx:{appr:+2,min:{eco:+1},flag:'path_industry'},log:'You made industry the lead of the five year plan.'},
       {t:'Lead with the army and the border',cost:{coins:.05},fx:{army:+0.03,loy:+3,appr:-1,flag:'path_army'},log:'You made the army and the border the lead of the plan.'},
       {t:'Lead with trade and treaties',fx:{rel:{patron:+4,nb:+4},min:{for:+1},flag:'path_trade'},log:'You made trade and treaties the lead of the plan.'}]});

ST.b({id:'a3_factory',cat:'economy',from:'Treasury',gap:7,hard:146,lapse:14,
 title:'The factory question',
 text:'A consortium offers to build a large plant outside the capital. It needs land, a tax holiday and a decision on who owns it. {path}',
 cause:function(c){return 'The treasury holds '+fmt(c.coins)+(isFinite(c.days)?', about '+Math.round(c.days)+' days of spending':' and the treasury does not run out at today\'s income')+'. Tax is '+c.tax+'%.'+(F('debt')||F('bad_debt')?' The loan is still on the books.':'')},
 need:function(c){return c.days>25},
 vars:function(c){return{path:F('path_industry')?'It is exactly what your plan promised, so refusing it would be read as the plan failing.':'It was not in your plan, which is why they came to you directly.'}},
 adv:{fin:'A tax holiday is revenue you give up now for revenue you may never see.',ppl:'Jobs are the only word they listen for.',for:'The consortium is from {patron}.'},
 opts:[{t:'Build it as a state company',cost:{coins:.08},next:{id:'a3_factory_after',days:20},fx:{appr:+3,min:{eco:+1},res:{oil:+0.1}},log:'You built the plant as a state company.'},
       {t:'Let the consortium own it',next:{id:'a3_factory_after',days:20},fx:{coins:+0.05,appr:+1,rel:{patron:+5},flag:'foreign_plant'},log:'You let the foreign consortium own the plant.'},
       {t:'Decline and keep the land',fx:{appr:-2,coins:+0.02},log:'You declined the plant and kept the land.'}]});

ST.b({id:'a3_border',cat:'military',from:'Defence ministry',gap:7,hard:158,lapse:14,
 title:'The line, again',
 text:'{rival} is no longer testing the border. It is asking what you want. {past}',
 cause:function(c){return c.rival?(c.rival.name+' fields about '+c.ra.toFixed(1)+' times your army. Relations stand at '+Math.round(c.rel(c.rival.iso))+', and your army loyalty is '+Math.round(c.loy)+'.'):'Your largest neighbour is waiting for a position.'},
 need:function(c){return !!c.rival},
 vars:function(c){return{past:F('guarantee')?'You asked for a guarantee last year, and they have noticed you never used it.':(F('path_army')?'Your plan put the army first, so they expect you to be sure of yourself.':'They have been watching what you do when no one is pushing.')}},
 adv:{war:'Strength you can show is strength you do not have to use.',for:'A treaty is cheaper than a garrison.',spy:'Their general staff is divided on this.'},
 opts:[{t:'Build up on the border',cost:{coins:.06},next:{id:'a3_border_after',days:18},fx:{army:+0.04,loy:+2,rel:{rival:-5}},log:'You built up the border forces against {rival}.'},
       {t:'Offer a non aggression treaty',next:{id:'a3_border_after',days:24},fx:{rel:{rival:+9},appr:+1,flag:'treaty'},log:'You offered {rival} a non aggression treaty.'},
       {t:'Bring {patron} into the talks',fx:{rel:{patron:+4,rival:+3}},log:'You brought {patron} into the border talks.'}]});

ST.b({id:'a3_tax',cat:'economy',from:'Treasury',gap:5,hard:143,lapse:14,
 title:'The tax you promised to change',
 text:'The plan is paid for out of revenue nobody has voted for yet. Three drafts are on the desk: a wider base, a lower rate, and the loopholes that have not been touched since the last government.',
 cause:function(c){return 'Tax stands at '+c.tax+'% and '+(isFinite(c.days)?'the treasury covers '+Math.round(c.days)+' days':'the treasury does not run out at today\'s income')+'. The plan needs next year revenue to arrive on time.'},
 need:function(c){return c.day>=140},
 adv:{fin:'A lower rate collected properly beats a high rate collected badly.',ppl:'They forgive a tax they can understand.',party:'Three of those loopholes belong to people who sit in your cabinet.'},
 opts:[{t:'Widen the base and lower the rate',fx:{coins:+0.06,appr:+2,opp:+2,min:{eco:+1},flag:'tax_broad'},log:'You widened the tax base and lowered the rate.'},
       {t:'Cut the rate now and borrow the difference',fx:{appr:+4,coins:-0.05,flag:'tax_cut'},log:'You cut the tax rate and borrowed the difference.'},
       {t:'Close the loopholes the party uses',fx:{coins:+0.08,appr:+1,opp:-2,flag:'tax_loophole'},log:'You closed the loopholes the party had been using.'}]});

ST.b({id:'a3_vote',cat:'politics',from:'Interior ministry',gap:7,hard:172,lapse:14,
 title:'The election date',
 text:'{past} The constitution says the vote is due this year and the opposition has begun to say the date out loud.',
 cause:function(c){return 'Mood '+Math.round(c.appr)+'% and the opposition holds '+Math.round(c.opp)+'% of the seats.'},
 need:function(c){return c.day>=150},
 vars:function(c){return{past:F('ban')||F('crackdown')?'You banned their rally once, so every word you say about fairness is now compared with that.':(F('cover_up')?'The minister you protected is still in the papers.':'You have not given them a reason to doubt a fair count.')}},
 adv:{ppl:'A fair count you lose is better than a count nobody believes.',spy:'Their organisation is thin outside the cities.',fin:'A campaign costs money from both sides.'},
 opts:[{t:'Hold it on time and let observers in',cost:{coins:.03},next:{id:'a3_vote_after',days:12},fx:{appr:+3,opp:+3,rel:{patron:+3},flag:'fair_vote'},log:'You held the election on time with observers.'},
       {t:'Postpone it for a year',next:{id:'a3_vote_after',days:12},fx:{appr:-5,opp:+5,flag:'postponed'},log:'You postponed the election by a year.'},
       {t:'Hold it and manage the campaign',cost:{coins:.04},next:{id:'a3_vote_after',days:12},fx:{appr:-1,opp:-4,flag:'managed_vote'},log:'You held the election and managed the campaign.'}]});

ST.b({id:'a3_graft',cat:'media',from:'Your office',gap:7,hard:186,lapse:14,
 title:'Your own people',
 text:'{scandal} It is not the opposition this time. The file came from your own party and it names someone who has stood beside you since the oath.',
 cause:function(c){return F('dirty')?'You spared a company in the last investigation, and it is the same company.':(F('cover_up')?'You stood by one minister before, and the party remembers the precedent.':'The party has never had to choose between loyalty and the law before.')},
 need:function(c){return true},
 vars:function(c){return{scandal:F('dirty')?'The company you spared in the second act has won a larger contract through a cousin of the finance minister.':'A deputy minister sold licences to a friend and kept the margin.'}},
 adv:{spy:'They are testing whether you protect your own.',ppl:'Nobody votes for a clean government. They punish a dirty one.',fin:'The licences are worth less than the damage.'},
 opts:[{t:'Remove him and publish the file',fx:{appr:+4,opp:-2,min:{sec:+1},clearflag:'dirty'},log:'You removed your own ally and published the file.'},
       {t:'Move him quietly to another post',fx:{appr:-3,opp:+3,flag:'cover_up'},log:'You moved him quietly to another post.'},
       {t:'Let the courts decide',fx:{appr:+1,min:{sec:+1}},log:'You left the matter to the courts.'}]});

ST.b({id:'a3_emigration',cat:'politics',from:'Your office',gap:6,hard:168,lapse:14,
 title:'The ones who leave',
 text:'Three foreign companies and a hospital in the Gulf are recruiting the engineers your plan is built on. The passport office has a queue and the universities have started counting who did not come back.',
 cause:function(c){return 'Mood '+Math.round(c.appr)+'%, opposition '+Math.round(c.opp)+'% of the seats, '+(isFinite(c.days)?'treasury '+Math.round(c.days)+' days':'treasury growing')+'. The plan needs the engineers the country is exporting.'},
 need:function(c){return c.day>=160},
 adv:{ppl:'They are not leaving because they are poor. They are leaving because nothing here is finished.',fin:'A graduate who leaves takes the cost of his education with him.',for:'Every one of them is a reference for somebody else country.'},
 opts:[{t:'Match what they are offered abroad',cost:{coins:.06},fx:{appr:+3,min:{eco:+1},flag:'keep_talent'},log:'You matched the foreign offers and kept the engineers.'},
       {t:'Let them go and tax the recruiters',fx:{coins:+0.05,appr:-2,min:{eco:-1},flag:'talent_tax'},log:'You let the engineers go and taxed the recruiters.'},
       {t:'Bond the graduates to five years here',fx:{appr:-4,min:{eco:+1},flag:'graduate_bond'},log:'You bonded the graduates to five years of service.'}]});

ST.b({id:'a3_winter',cat:'crisis',from:'Your office',gap:7,hard:200,lapse:14,
 title:'The hard winter',
 text:'The cold came three weeks early. {winterline} It is the kind of crisis that checks whether the plan was real.',
 cause:function(c){return (isFinite(c.days)?'Treasury '+Math.round(c.days)+' days':'Treasury growing')+', mood '+Math.round(c.appr)+'%, power balance '+(c.pw>=0?'+':'')+Math.round(c.pw)+(c.short.length?', and '+c.short.join(' and ')+' stocks are low.':'.')},
 need:function(c){return c.day>=186},
 vars:function(c){return{winterline:F('path_industry')?'The new plant needs power and the grid is short, so the factory and the households are competing for the same fuel.':(F('path_army')?'The army has fuel in its depots and the cities do not, and the whole country can see it.':'Your treaties promised supplies, and now they are being asked for.')}},
 adv:{fin:'Cheap now, impossible in January.',ppl:'They will remember who was cold.',war:'The depots can be opened for a week and refilled.'},
 opts:[{t:'Ration power and protect homes',fx:{appr:+3,res:{oil:-0.1},min:{eco:-1}},log:'You rationed industrial power to protect homes.'},
       {t:'Import fuel at any price',cost:{coins:.09},fx:{appr:+2,res:{oil:+0.15}},log:'You imported fuel at any price.'},
       {t:'Open the army depots',fx:{appr:+4,loy:-4,res:{oil:+0.1}},log:'You opened the army depots to the cities.'}]});

ST.b({id:'a3_verdict',cat:'politics',from:'Your office',gap:5,hard:226,lapse:14,
 title:'The verdict of the third act',
 text:'{past} The plan has had its year. Your office prepares one page for the record, and the final act will be written from it.',
 cause:function(c){return 'Day '+c.day+'. Mood '+Math.round(c.appr)+'%, opposition '+Math.round(c.opp)+'%, army loyalty '+Math.round(c.loy)+', '+(isFinite(c.days)?'treasury '+Math.round(c.days)+' days':'treasury growing')+'.'},
 need:function(c){return c.day>=210},
 vars:function(c){return{past:F('path_industry')?'The industry plan has smoke on the horizon and bills on the desk.':(F('path_army')?'The army plan has a stronger line and a thinner budget.':'The trade plan has more friends and fewer things made at home.')}},
 adv:{ppl:'Write what happened, not what you promised.',fin:'The last act inherits whatever this page admits.',for:'Partners read this to decide whether to wait you out.'},
 opts:[{t:'Write that the plan worked',fx:{appr:+2,flag:'plan_ok'},log:'You wrote that the plan worked.'},
       {t:'Write what failed and what you will change',fx:{appr:+1,min:{eco:+1},flag:'plan_honest'},log:'You wrote down what failed and what you will change.'},
       {t:'Blame the winter and move on',fx:{appr:-2,opp:+2,flag:'plan_blame'},log:'You blamed the winter and moved on.'}]});

/* act III follow-ups */
ST.b({id:'a3_factory_after',cat:'economy',chainOnly:1,from:'Treasury',
 title:'The plant opens',
 text:'{fline} The first shift started at six and the cameras were there at five.',
 vars:function(c){return{fline:F('foreign_plant')?'The foreign consortium runs it, and the workers have already asked whose rules apply on the floor.':'It is a state plant, and every delay in it is now your delay.'}},
 adv:{ppl:'A factory is a promise they can see from the road.',fin:'The first year decides whether it pays.'},
 opts:[{t:'Raise wages and keep the shifts full',cost:{coins:.03},fx:{appr:+3,min:{eco:+1}},log:'You raised wages at the plant.'},
       {t:'Hold wages and bank the profit',fx:{coins:+0.07,appr:-3},log:'You held wages at the plant and banked the profit.'}]});

ST.b({id:'a3_border_after',cat:'military',chainOnly:1,from:'Defence ministry',
 title:'{rival} answers',
 text:'The answer came through the ambassador and was one paragraph long. {rival} has read your move and is choosing its own.',
 adv:{war:'A neighbour that answers is a neighbour that listens.',for:'Take the first concession in writing.'},
 opts:[{t:'Meet them halfway',fx:{rel:{rival:+7},appr:+1},log:'You met {rival} halfway on the border.'},
       {t:'Hold your position',fx:{rel:{rival:-3},loy:+3,appr:+1},log:'You held your position with {rival}.'}]});

ST.b({id:'a3_vote_after',cat:'politics',chainOnly:1,from:'Interior ministry',
 title:'The count',
 text:'{vline} The ballots are in boxes and the boxes are in a hall with too many cameras.',
 vars:function(c){return{vline:F('postponed')?'The postponement has not calmed anyone. The streets have started to count their own days.':(F('managed_vote')?'The managed campaign delivered a majority and a story about how.':'The observers reported on the day and their report was short and fair.')}},
 adv:{ppl:'They will accept a loss they trust.',spy:'Both camps are preparing claims of fraud.'},
 opts:[{t:'Accept the result in public',fx:{appr:+3,opp:+2},log:'You accepted the result in public.'},
       {t:'Contest the numbers',fx:{appr:-4,opp:+3},log:'You contested the numbers in public.'}]});

/* ---------------- Act IV ---------------- */
ST.a({n:4,roman:'IV',name:'What you leave',
 open:'The last act is the country after you, and the file the historians will read.',
 goal:'Settle the country and decide what outlasts this government.',
 chapters:['a4_budget','a4_heir','a4_generals','a4_debt','a4_archive','a4_congress','a4_last','a4_final']});

ST.b({id:'a4_budget',cat:'economy',from:'Treasury',gap:7,hard:218,lapse:14,
 title:'The last budget',
 text:'The last budget of this government is being drafted in a room with too many people in it. Every ministry has a queue and a case, and the number at the bottom of the page is the only one that matters.',
 cause:function(c){return (isFinite(c.days)?'The treasury covers '+Math.round(c.days)+' days of spending':'The treasury does not run out at today\'s income')+', mood is '+Math.round(c.appr)+'%, and army loyalty is '+Math.round(c.loy)+' of 100.'},
 need:function(c){return c.day>=214},
 adv:{fin:'A solvent country is the only gift that is never returned.',ppl:'They will remember what you protected in the last year.',war:'The army reads the last budget as a promise about the next government.'},
 opts:[{t:'Balance the books and cut the ministries',fx:{coins:+0.09,appr:-4,min:{eco:-1},loy:-2,flag:'budget_cut'},log:'You balanced the last budget and cut the ministries.'},
       {t:'Spend it on wages and services',cost:{coins:.09},fx:{appr:+4,min:{hea:+1},flag:'budget_spend'},log:'You spent the last budget on wages and services.'},
       {t:'Pay down the debt first',cost:{coins:.06},fx:{appr:-1,rel:{patron:+4},min:{for:+1},flag:'budget_debt'},log:'You put the last budget into the debt.'}]});

ST.b({id:'a4_heir',cat:'politics',from:'Your office',gap:7,hard:244,lapse:14,
 title:'The question of who comes next',
 text:'{past} For the first time someone has said the word succession in a room you were not in.',
 cause:function(c){return 'Day '+c.day+'. Mood '+Math.round(c.appr)+'%, opposition '+Math.round(c.opp)+'%, army loyalty '+Math.round(c.loy)+'.'},
 need:function(c){return c.day>=236},
 vars:function(c){return{past:F('postponed')||F('managed_vote')?'You never let the vote decide anything you could not manage, so the ones who counted on that are already organising.':'The way you ran the last vote gave the country a habit, and habits are hard to retire.'}},
 adv:{ppl:'They want a name and a date.',spy:'Two of your ministers are telling people they are ready.',war:'The army will back whoever pays the officers.'},
 opts:[{t:'Name a successor from your own party',fx:{loy:+3,opp:+3,appr:-1,flag:'heir_party'},next:{id:'a4_heir_after',days:14},log:'You named a successor from your own party.'},
       {t:'Set a date for an open contest',fx:{appr:+3,opp:-2,flag:'heir_open'},next:{id:'a4_heir_after',days:14},log:'You set a date for an open succession contest.'},
       {t:'Say nothing yet',fx:{appr:-2,loy:-3,flag:'heir_none'},next:{id:'a4_heir_after',days:14},log:'You said nothing about the succession.'}]});

ST.b({id:'a4_generals',cat:'military',from:'Defence ministry',gap:7,hard:258,lapse:14,
 title:'The generals ask again',
 text:'{past} They have come back, and this time they ask about the end of your government rather than the start.',
 cause:function(c){return 'Army loyalty '+Math.round(c.loy)+' of 100.'+(c.rival?' '+c.rival.name+' fields about '+c.ra.toFixed(1)+' times your army.':'')},
 need:function(c){return true},
 vars:function(c){return{past:F('purge_army')?'You purged part of the officer corps in the first year and the others remember it.':'You paid them when they asked and promoted the young ones, and they have not forgotten that either.'}},
 adv:{war:'The army will outlast you. It wants to know on whose terms.',fin:'A last bonus costs less than a last coup.',spy:'They are not asking for themselves. They are asking for the next man.'},
 opts:[{t:'Pay and promote, and ask for their word',cost:{coins:.06},fx:{loy:+6,appr:-1,flag:'gen_loyal'},log:'You paid and promoted the generals and asked for their word.'},
       {t:'Put the army under a civilian council',fx:{loy:-5,appr:+3,min:{sec:+1},flag:'gen_civil'},log:'You put the army under a civilian council.'},
       {t:'Retire the oldest three',fx:{loy:-2,army:-0.01,appr:+1},log:'You retired the three oldest generals.'}]});

ST.b({id:'a4_debt',cat:'diplomacy',from:'Foreign ministry',gap:7,hard:272,lapse:14,
 title:'The reckoning with {patron}',
 text:'{past} {patron} has sent a delegation to settle accounts, and the agenda is not only money.',
 cause:function(c){return c.patron?(c.patron.name+' is your closest partner at '+Math.round(c.rel(c.patron.iso))+' relations, and '+(isFinite(c.days)?'the treasury covers '+Math.round(c.days)+' days':'the treasury does not run out at today\'s income')+'.'):'Your closest partner is asking for a settlement.'},
 need:function(c){return !!c.patron},
 vars:function(c){return{past:(F('debt')||F('second_bailout')||F('bad_debt'))?'You borrowed from them when you needed it, and the ledger has a column for each time.':(F('foreign_plant')?'Their consortium owns the plant, and that gives them a seat at the table.':'You never owed them much, which makes them nervous about what you might owe someone else.')}},
 adv:{fin:'Pay in full and you are free. Pay in favours and you are not.',for:'This is the last time they will have so much leverage.',ppl:'Nobody likes a debt to a foreign power.'},
 opts:[{t:'Settle in full',cost:{coins:.1},fx:{rel:{patron:+6},appr:+3,clearflag:'debt'},log:'You settled the account with {patron} in full.'},
       {t:'Renegotiate the terms',fx:{rel:{patron:-3},coins:+0.04,appr:+1},log:'You renegotiated the terms with {patron}.'},
       {t:'Trade a base for the debt',fx:{rel:{patron:+8},appr:-4,coins:+0.08,flag:'base_deal'},log:'You gave {patron} a base in exchange for the debt.'}]});

ST.b({id:'a4_archive',cat:'media',from:'Your office',gap:7,hard:286,lapse:14,
 title:'The historians ask for the files',
 text:'{past} A commission of historians wants the archive opened, and the date they have in mind is before you leave.',
 cause:function(c){return F('audit')?'Your own audit is in the archive and it names people.':(F('cover_up')?'The file on the protected minister is in the archive.':'The archive holds eight years of decisions, none of them labelled.')},
 need:function(c){return true},
 vars:function(c){return{past:F('plan_honest')?'You wrote down what failed in the third act, so the commission believes you will be straight with them.':(F('plan_blame')?'You blamed the winter in the third act and they want to check.':'You wrote that the plan worked and they would like to read the evidence.')}},
 adv:{ppl:'What you hide now is what they will assume.',spy:'Some files protect people who are still alive.',for:'Foreign archives already hold your cables.'},
 opts:[{t:'Open everything',fx:{appr:+4,opp:-2,flag:'archive_open'},log:'You opened the whole archive to the historians.'},
       {t:'Open it with names removed',fx:{appr:+1},log:'You opened the archive with names removed.'},
       {t:'Seal it for thirty years',fx:{appr:-4,opp:+3,flag:'archive_sealed'},log:'You sealed the archive for thirty years.'}]});

ST.b({id:'a4_congress',cat:'politics',from:'Party headquarters',gap:6,hard:258,lapse:14,
 title:'The party congress',
 text:'The party meets next month and the machine has three requests: money for the district offices, the candidate lists left alone, and a promise that the next government remembers who built this one.',
 cause:function(c){return 'Mood '+Math.round(c.appr)+'%, opposition '+Math.round(c.opp)+'% of the seats, '+(isFinite(c.days)?'treasury '+Math.round(c.days)+' days':'treasury growing')+'. The party holds the offices that count the votes.'},
 need:function(c){return c.day>=254},
 adv:{fin:'The districts cost more every year and deliver less every year.',spy:'Two district chairs are counting delegates for a candidate you have not met.',ppl:'Nobody outside this building can name the people asking.'},
 opts:[{t:'Fund the machine and leave the lists alone',cost:{coins:.05},fx:{appr:+2,opp:+2,flag:'party_funded'},log:'You funded the party machine and left the lists alone.'},
       {t:'Open the lists to a primary',fx:{appr:+3,opp:-3,flag:'party_open'},log:'You opened the party lists to a primary.'},
       {t:'Retire the old guard at the congress',fx:{appr:-2,loy:-2,min:{sec:+1},flag:'party_purge'},log:'You retired the old guard at the party congress.'}]});

ST.b({id:'a4_last',cat:'crisis',from:'Your office',gap:7,hard:300,lapse:14,
 title:'The last crisis: {crisis}',
 text:'{crisisline} It lands in the one month you hoped would be quiet, and the country is looking at who is in the chair.',
 cause:function(c){return 'Mood '+Math.round(c.appr)+'%, '+(isFinite(c.days)?'treasury '+Math.round(c.days)+' days':'treasury growing')+', army loyalty '+Math.round(c.loy)+', opposition '+Math.round(c.opp)+'%.'},
 need:function(c){return c.day>=290},
 vars:function(c){
  if(c.loy<45)return{crisis:'the barracks standoff',crisisline:'A garrison refused an order at dawn and two units have not reported in.'};
  if(c.days<30)return{crisis:'the payment crisis',crisisline:'The treasury cannot meet the month\'s payroll and the banks have stopped answering.'};
  return{crisis:'the flood',crisisline:'The river broke its banks overnight and three provinces are underwater.'}},
 adv:{fin:'The last crisis costs what it costs.',war:'Order is cheaper than the alternative.',ppl:'This one decides how they remember you.'},
 opts:[{t:'Take personal command of the response',cost:{coins:.07},fx:{appr:+5,opp:-2},log:'You took personal command of the response to {crisis}.'},
       {t:'Hand it to the ministries and the council',fx:{appr:+1,loy:+2},log:'You handed {crisis} to the ministries and the council.'},
       {t:'Ask {patron} for help and call it a loan',fx:{coins:+0.14,rel:{patron:-3},appr:-1,flag:'last_bailout'},log:'You asked {patron} for help with {crisis}.'}]});

ST.b({id:'a4_final',cat:'politics',from:'Your office',gap:5,hard:330,lapse:20,
 title:'What you leave',
 text:'{past} The last page is yours. It will be the first line anyone reads about this government.',
 cause:function(c){return 'Day '+c.day+'. Mood '+Math.round(c.appr)+'%, opposition '+Math.round(c.opp)+'%, army loyalty '+Math.round(c.loy)+', '+(isFinite(c.days)?'treasury '+Math.round(c.days)+' days':'treasury growing')+'.'},
 need:function(c){return c.day>=318},
 vars:function(c){return{past:F('heir_open')?'You set a date for an open contest, so the country knows when it will choose.':(F('heir_party')?'You named your successor, so the country knows who it is being asked to accept.':'You never answered the question of who comes next, so the last page has to.')}},
 adv:{ppl:'They want to know it was for something.',fin:'A solvent country is the only gift that is never returned.',war:'The army will take your word to the grave if it can.'},
 opts:[{t:'Hand over power on the date set',next:{id:'a4_final_after',days:4},fx:{appr:+5,opp:-3,flag:'end_handover'},log:'You handed over power on the date you set.'},
       {t:'Reform the constitution, then step aside',next:{id:'a4_final_after',days:4},fx:{appr:+2,min:{sec:+1,eco:+1},flag:'end_reform'},log:'You reformed the constitution and then stepped aside.'},
       {t:'Stay one more term to finish the work',next:{id:'a4_final_after',days:4},fx:{appr:-4,opp:+5,loy:+3,flag:'end_stay'},log:'You stayed one more term to finish the work.'}]});

/* act IV follow-ups */
ST.b({id:'a4_heir_after',cat:'politics',chainOnly:1,from:'Your office',
 title:'The first move of the next government',
 text:'{hline} Within a week of your answer, the people around the next government have started to arrange themselves.',
 vars:function(c){return{hline:F('heir_open')?'Three candidates declared in the first four days and each of them quoted you.':(F('heir_party')?'Your chosen successor has been introduced to every ministry and half of them were already ready.':'The silence has been filled by rumours and no rumour is yours.')}},
 adv:{ppl:'They are watching the first week of every candidate.',spy:'Each of them is calling the generals.'},
 opts:[{t:'Back the front runner in public',fx:{loy:+2,opp:+2,appr:+1},log:'You backed the front runner in public.'},
       {t:'Stay out and let them compete',fx:{appr:+2,opp:-1},log:'You stayed out and let them compete.'}]});

ST.b({id:'a4_final_after',cat:'politics',chainOnly:1,from:'Your office',
 title:'The day after',
 text:'{eline} The morning papers have your name on the front page and the front page is not yours to write.',
 vars:function(c){return{eline:F('end_handover')?'The handover was on time and the hall was full, and the square outside was quiet.':(F('end_reform')?'The constitution changed in a week and the argument about it will last a decade.':'You stayed, and the country will not forget that you chose to.')}},
 adv:{ppl:'This is the part that gets remembered.',for:'Foreign desks are already writing the first assessment.'},
 opts:[{t:'Give one last address to the country',fx:{appr:+3},log:'You gave one last address to the country.'},
       {t:'Leave without speaking',fx:{appr:+1},log:'You left without a word.'}]});
})();
