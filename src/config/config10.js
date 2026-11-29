/* config/balance.js : every pacing and cost number for the event engine lives here. */
const CFG10={
 eventEveryDays:7,      // the director looks for an event once a week
 expireDays:21,         // an unanswered event lapses after this many days
 minCost:1000,          // smallest money amount used in costs and gains
 lowResFrac:.35,        // a resource counts as short below this share of its peak stock
 repeatGap:21,          // the same event can not fire again within this many days (unless it sets its own cooldown)
 maxInbox:60,
 reportEveryDays:28     // treasurer report into the inbox
};
/* config/economy: Phase 2 numbers */
const CFG11={depositLimit:true, finHistory:12, finEveryDays:30};
const CFG12={capMult:20,capDays:240,warehouse:.25,unempFree:.08,unempMood:25,consLow:.6};
const CFG13={dealDiscount:.1,dealDays:30,dealMax:6,dealMissCancel:3};
const CFG14={xpPerLevel:15,maxLevel:10,fireCost:3,lawSwitchDays:20,loyDrift:.6,plotBelow:25,quitBelow:8,factionLow:25};
const CFG15={upkeep:.0004,readyOil:2000,readyUp:1,readyDown:2,moraleBase:50,exhPerBattle:8,exhDecay:.3,defeatCoinLoss:.04,modMin:.6,modMax:1.15};
const CFG16={askCooldown:15,askEvery:45,askChance:.5,troopBonus:.10,joinBonus:.15,oilGift:1500,moneyMult:2,limited:.5,refuseRel:3,declineRel:6,helpRel:8,enemyAllyShare:.2};
const CFG17={oilShockEvery:240,oilShockDays:40,oilShockMult:1.6,oilShockChance:.35,stockStart:1000,stockVol:.012};
