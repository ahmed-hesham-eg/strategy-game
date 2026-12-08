/*bld*/window.__B=(window.__B||[]);window.__B.push('prem_data.js@20261208800000');/*bld*/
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
window.T60=function(s){return s};
window.ar60=function(){return false};
