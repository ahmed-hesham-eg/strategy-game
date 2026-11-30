/* Achievements. Add an entry: id, name, text, test(), prestige reward. */
const ACH=[
{id:'a_first_deal',n:'First Deal',t:'Sign a standing trade deal.',f:()=>(S.t15&&S.t15.deals.length>0)||(S.t15&&(S.t15.impV>0||S.t15.expV>0)),p:2},
{id:'a_ally',n:'Allied',t:'Form an alliance.',f:()=>{const n=Object.keys(S.fl).filter(i=>S.fl[i].alliance).length;if(S.a0===undefined)S.a0={};if(S.a0.al===undefined)S.a0.al=n;return n>S.a0.al},p:3},
{id:'a_embassy',n:'Open Doors',t:'Open an embassy.',f:()=>{const n=Object.keys(S.fl).filter(i=>S.fl[i].embassy).length;if(S.a0===undefined)S.a0={};if(S.a0.em===undefined)S.a0.em=n;return n>S.a0.em},p:1},
{id:'a_build10',n:'Builder',t:'Build 10 new buildings.',f:()=>{const t=Object.values(S.bcnt).reduce((a,b)=>a+b,0);if(S.bstart===undefined)S.bstart=t;return t-S.bstart>=10},p:2},
{id:'a_power',n:'Lights On',t:'Keep full electricity for 30 days.',f:()=>powerF()>=1&&S.day>=30,p:2},
{id:'a_conquer',n:'Conqueror',t:'Capture a country.',f:()=>Object.keys(S.cap).length>=1,p:4},
{id:'a_mood',n:'Beloved Leader',t:'Reach 75% public mood.',f:()=>S.appr>=75,p:3},
{id:'a_year',n:'One Year in Office',t:'Reach day 365.',f:()=>S.day>=365,p:3},
{id:'a_lvl5',n:'Experienced',t:'Reach leader level 5.',f:()=>typeof lvl16==='function'&&lvl16()>=5,p:3},
{id:'a_cabinet',n:'Steady Hands',t:'Keep every minister loyal above 60% on day 120.',f:()=>S.day>=120&&typeof g16==='function'&&CABINET.every(p=>{const c=g16().cab[p.k];return !c.vac&&c.loy>60}),p:3},
{id:'a_surplus',n:'In the Black',t:'Hold 1,000,000 coins.',f:()=>S.coins>=1e6,p:2},
{id:'a_war',n:'First Battle',t:'Win a battle.',f:()=>S.war&&S.war.last&&S.war.last.win,p:3}];
