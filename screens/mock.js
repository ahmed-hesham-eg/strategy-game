/* MOCK DATA for Track B screens. Every value here is a placeholder marked for wiring.
   Wire each field to the game's real country data later (see screens/WIRING.md). */
window.HO_MOCK={
 note:"mock placeholder, not game data",
 countries:[
  {id:"BRA",name:"Brazil",region:"South America",c1:"#2f6b3a",c2:"#10281a",lead:"President",diff:2,diffWhy:"Big farms feed people. Debt is high.",
   stats:[["Population","214 M","Census base, mock"],["Treasury","$38 B","Tax income minus a $2 B yearly deficit"],["Army","360 K","Active troops, mock"],["Food","118%","Farms feed 118% of people, so a surplus"],["Energy","92%","Hydro dams give 92% of demand, so small cuts"],["Mood","61%","Jobs are weak, food is cheap"]],
   good:["Huge farmland","Hydro power","Calm borders"],bad:["High debt","Slow ports","Strikes in cities"],allies:["Argentina","Chile"],rivals:["None strong"],
   brief:"A big farm economy with weak ports and heavy debt. No close enemies. A good first country."},
  {id:"DEU",name:"Germany",region:"Europe",c1:"#6b5a1f",c2:"#241d08",lead:"Chancellor",diff:2,diffWhy:"Rich and stable. Needs imported energy.",
   stats:[["Population","83 M","Census base, mock"],["Treasury","$210 B","Strong tax base, small surplus"],["Army","180 K","Active troops, mock"],["Food","96%","Farms feed 96%, so you import the rest"],["Energy","71%","Imported gas fills the gap, so supply risk"],["Mood","66%","Wages are good, prices are rising"]],
   good:["Strong industry","Rich treasury","Strong allies"],bad:["Needs imported gas","Old army gear","Aging workers"],allies:["France","Poland"],rivals:["Russia (tense)"],
   brief:"A rich factory state that buys most of its energy. Hard to attack, easy to squeeze."},
  {id:"JPN",name:"Japan",region:"Asia",c1:"#7a2330",c2:"#2a0c10",lead:"Prime Minister",diff:3,diffWhy:"Few raw materials. Rivals are near.",
   stats:[["Population","124 M","Census base, mock"],["Treasury","$150 B","Tax income, large public debt"],["Army","247 K","Active troops, mock"],["Food","62%","Little farmland, so food is bought abroad"],["Energy","48%","Few fuel fields, so ships must arrive"],["Mood","58%","Costs are high, trust in the state is steady"]],
   good:["High tech","Strong navy","Skilled workers"],bad:["No oil","Little food","Near rivals"],allies:["USA"],rivals:["China (tense)","North Korea"],
   brief:"A high tech island state. Its sea lanes are its life line."},
  {id:"EGY",name:"Egypt",region:"Africa",c1:"#8a6a2a",c2:"#2c200a",lead:"President",diff:3,diffWhy:"Young and growing. Water and money are short.",
   stats:[["Population","110 M","Census base, mock"],["Treasury","$12 B","Low reserves, wheat subsidies cost $3 B a year"],["Army","440 K","Active troops, mock"],["Food","71%","Wheat is imported, so prices hurt"],["Energy","103%","Gas fields cover demand"],["Mood","49%","Bread prices are the main anger"]],
   good:["Suez Canal fees","Gas fields","Large army"],bad:["Wheat imports","Low reserves","Water dispute"],allies:["Saudi Arabia"],rivals:["Ethiopia (water)"],
   brief:"A crossroads state with canal income and a thin treasury. Bread decides the mood."},
  {id:"CAN",name:"Canada",region:"North America",c1:"#7a2a24",c2:"#2a0f0c",lead:"Prime Minister",diff:1,diffWhy:"Rich land, safe borders, strong allies.",
   stats:[["Population","40 M","Census base, mock"],["Treasury","$95 B","Oil and wood sales give a surplus"],["Army","68 K","Small force, mock"],["Food","188%","Wheat farms feed far more than needed"],["Energy","160%","Oil and hydro, so exports are possible"],["Mood","72%","Jobs are steady"]],
   good:["Oil and wood","Safe borders","Food surplus"],bad:["Small army","Big empty land","Cold winters"],allies:["USA","UK"],rivals:["None"],
   brief:"Safe and rich with a small army. Best for learning the trade."},
  {id:"TUR",name:"Turkey",region:"Asia / Europe",c1:"#8a2a2a",c2:"#2c0e0e",lead:"President",diff:3,diffWhy:"Strong position. Many hot borders.",
   stats:[["Population","85 M","Census base, mock"],["Treasury","$20 B","Weak lira, import bills are high"],["Army","355 K","Active troops, mock"],["Food","104%","Farms cover demand"],["Energy","28%","Most fuel is bought, so the lira matters"],["Mood","47%","Prices are rising fast"]],
   good:["Control of the straits","Large army","Young workers"],bad:["High prices","Hot borders","Imported fuel"],allies:["Azerbaijan"],rivals:["Greece","Armenia"],
   brief:"A gate between two seas. Strong but stretched."},
  {id:"ARG",name:"Argentina",region:"South America",c1:"#2f5f7a",c2:"#0e2230",lead:"President",diff:2,diffWhy:"Good land. Prices and debt are the fight.",
   stats:[["Population","46 M","Census base, mock"],["Treasury","$6 B","Debt payments take $4 B a year"],["Army","73 K","Small force, mock"],["Food","210%","Grain and beef, so strong exports"],["Energy","99%","Gas fields just cover demand"],["Mood","42%","Prices rose again this year"]],
   good:["Grain and beef","Shale gas","Low war risk"],bad:["Inflation","Debt","Small army"],allies:["Brazil"],rivals:["None strong"],
   brief:"Rich land and poor money. Fix prices first."},
  {id:"IND",name:"India",region:"Asia",c1:"#8a5a1f",c2:"#2c1c08",lead:"Prime Minister",diff:3,diffWhy:"Huge and poor. Two hard neighbours.",
   stats:[["Population","1.4 B","Census base, mock"],["Treasury","$90 B","Large tax base, large needs"],["Army","1.4 M","Active troops, mock"],["Food","101%","Farms barely cover demand"],["Energy","64%","Coal and imported oil fill the gap"],["Mood","55%","Jobs lag behind new workers"]],
   good:["Huge market","Large army","Young workers"],bad:["Poor regions","Two hard borders","Coal smog"],allies:["Russia"],rivals:["China","Pakistan"],
   brief:"A giant with many needs. Slow to turn, hard to stop."},
  {id:"NOR",name:"Norway",region:"Europe",c1:"#7a2a3a",c2:"#2a0e14",lead:"Prime Minister",diff:1,diffWhy:"Rich and quiet. Few big choices.",
   stats:[["Population","5.5 M","Census base, mock"],["Treasury","$300 B","Oil fund, interest pays the budget"],["Army","23 K","Small force, mock"],["Food","50%","Cold land, so food is imported"],["Energy","320%","Hydro and oil, so exports earn cash"],["Mood","78%","High wages, strong welfare"]],
   good:["Oil fund","Hydro power","Stable state"],bad:["Tiny army","Small market","Cold land"],allies:["UK","Germany"],rivals:["Russia (far north)"],
   brief:"A small state with a deep fund. Hard to lose, slow to grow."}
 ],
 save:{has:true,label:"Brazil, day 147",why:"Autosave, 12 min ago (mock)"}
};
window.HO_MOCK.byId=function(id){return window.HO_MOCK.countries.find(function(c){return c.id===id})||window.HO_MOCK.countries[0]};
window.HO_MOCK.diffName=["","Easy","Medium","Hard"];
/* shared: Escape or hardware back goes to the given page (close top window only) */
window.HO_BACK=function(fn){document.addEventListener("keydown",function(e){if(e.key==="Escape")fn()})};
window.HO_SEAL=function(c,size){return '<span class="seal" style="--c1:'+c.c1+';--c2:'+c.c2+';width:'+size+'px;height:'+size+'px;font-size:'+Math.round(size*0.36)+'px">'+c.id.slice(0,3)+'</span>'};
