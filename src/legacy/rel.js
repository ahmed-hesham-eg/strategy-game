/* ================= REALISTIC RELATIONS (world as of 2025) ================= */
const BLOC={
 NATO:'USA CAN GBR FRA DEU ITA ESP POL TUR NLD BEL NOR DNK PRT GRC CZE HUN ROU BGR HRV SVK SVN LTU LVA EST ALB ISL LUX FIN SWE MNE MKD'.split(' '),
 EU:'AUT IRL CYP MLT FRA DEU ITA ESP POL NLD BEL DNK PRT GRC CZE HUN ROU BGR HRV SVK SVN LTU LVA EST FIN SWE LUX'.split(' '),
 USALLY:'JPN KOR AUS NZL ISR PHL THA TWN SAU EGY JOR ARE'.split(' '),
 RUSSIA:'RUS BLR ARM KAZ KGZ TJK SYR PRK IRN CUB VEN NIC'.split(' '),
 CHINA:'CHN PRK PAK KHM LAO MMR'.split(' '),
 ARAB:'EGY SAU ARE QAT KWT BHR OMN JOR IRQ SYR LBN YEM LBY TUN DZA MAR SDN MRT SOM DJI'.split(' '),
 GULF:'SAU ARE QAT KWT BHR OMN'.split(' '),
 AXIS:'IRN IRQ SYR LBN YEM'.split(' '),
 AFR:'DZA AGO BEN BWA BFA BDI CMR CAF TCD COD COG CIV DJI EGY GNQ ERI ETH GAB GMB GHA GIN GNB KEN LSO LBR LBY MDG MWI MLI MRT MAR MOZ NAM NER NGA RWA SEN SLE SOM ZAF SDN TZA TGO TUN UGA ZMB ZWE'.split(' '),
 LATAM:'ARG BOL BRA CHL COL CRI CUB DOM ECU SLV GTM HND MEX NIC PAN PRY PER URY VEN'.split(' '),
 ASEAN:'IDN MYS PHL SGP THA VNM BRN KHM LAO MMR'.split(' '),
 SCO:'CHN RUS IND PAK KAZ KGZ TJK UZB IRN BLR'.split(' ')
};
const PAIRS={
 'USA-GBR':92,'USA-CAN':92,'USA-JPN':86,'USA-KOR':86,'USA-AUS':90,'USA-ISR':84,'USA-DEU':80,'USA-FRA':78,'USA-POL':82,'USA-TUR':50,'USA-SAU':62,'USA-EGY':64,'USA-ARE':68,'USA-QAT':66,'USA-IND':64,'USA-BRA':58,'USA-MEX':60,'USA-TWN':80,'USA-PHL':78,'USA-UKR':85,
 'USA-RUS':12,'USA-CHN':26,'USA-IRN':4,'USA-PRK':2,'USA-CUB':12,'USA-VEN':14,'USA-SYR':10,'USA-NIC':16,'USA-BLR':10,'USA-AFG':15,'USA-MMR':25,'USA-ERI':25,
 'RUS-UKR':2,'RUS-POL':12,'RUS-GBR':8,'RUS-DEU':14,'RUS-FRA':16,'RUS-FIN':14,'RUS-EST':8,'RUS-LVA':8,'RUS-LTU':8,'RUS-ROU':18,'RUS-MDA':18,'RUS-GEO':18,'RUS-JPN':22,'RUS-CHN':80,'RUS-IND':72,'RUS-IRN':70,'RUS-BLR':92,'RUS-PRK':76,'RUS-SYR':60,'RUS-EGY':58,'RUS-TUR':45,'RUS-SAU':55,'RUS-ARE':60,'RUS-BRA':62,'RUS-KAZ':68,'RUS-ARM':50,'RUS-AZE':36,
 'CHN-TWN':6,'CHN-IND':24,'CHN-JPN':26,'CHN-PHL':24,'CHN-VNM':38,'CHN-KOR':44,'CHN-PRK':72,'CHN-PAK':92,'CHN-AUS':32,'CHN-EGY':64,'CHN-SAU':62,'CHN-IRN':66,'CHN-BRA':60,'CHN-ETH':60,'CHN-ARE':62,'CHN-KHM':82,'CHN-LAO':80,
 'IND-PAK':6,'IND-BGD':52,'IND-NPL':52,'IND-LKA':56,'IND-ISR':70,'IND-ARE':76,'IND-SAU':66,'IND-IRN':52,'IND-RUS':72,'IND-JPN':72,'IND-AUS':70,'PAK-AFG':22,'PAK-SAU':70,'PAK-TUR':72,'PAK-IRN':40,'PAK-ARE':65,
 'ISR-IRN':1,'ISR-SYR':4,'ISR-LBN':5,'ISR-IRQ':8,'ISR-YEM':3,'ISR-EGY':50,'ISR-JOR':48,'ISR-ARE':62,'ISR-MAR':58,'ISR-BHR':58,'ISR-SAU':34,'ISR-TUR':26,'ISR-QAT':28,'ISR-DZA':8,'ISR-LBY':8,'ISR-SDN':30,'ISR-GRC':72,'ISR-CYP':68,'ISR-IND':70,'ISR-DEU':70,
 'SAU-IRN':30,'SAU-YEM':25,'SAU-QAT':62,'SAU-ARE':78,'SAU-EGY':74,'SAU-TUR':52,'SAU-SYR':35,'SAU-IRQ':48,'SAU-JOR':72,'SAU-BHR':88,'SAU-KWT':84,'SAU-OMN':70,
 'EGY-ETH':16,'EGY-SDN':46,'EGY-LBY':52,'EGY-DZA':36,'EGY-TUR':38,'EGY-QAT':52,'EGY-ARE':78,'EGY-SAU':74,'EGY-JOR':70,'EGY-GRC':74,'EGY-CYP':72,'EGY-ISR':50,'EGY-IRN':34,'EGY-ERI':58,'EGY-SSD':54,'EGY-SOM':55,'EGY-FRA':66,'EGY-ITA':62,'EGY-DEU':60,'EGY-GBR':58,'EGY-RUS':58,'EGY-CHN':64,'EGY-IND':62,'EGY-SYR':38,'EGY-LBN':55,'EGY-IRQ':56,'EGY-KWT':68,'EGY-PSE':60,'EGY-TUN':60,'EGY-MAR':64,'EGY-UKR':52,'EGY-BRA':54,
 'DZA-MAR':6,'DZA-FRA':34,'DZA-ESP':36,'DZA-RUS':72,'DZA-TUN':62,'DZA-LBY':50,'DZA-MLI':28,'DZA-NER':50,'DZA-ISR':8,'DZA-CHN':62,'DZA-TUR':55,'MAR-ESP':52,'MAR-FRA':62,'MAR-USA':74,'MAR-ISR':58,'MAR-MRT':50,'MAR-SAU':72,
 'ETH-ERI':40,'ETH-SOM':32,'ETH-SDN':38,'ETH-KEN':62,'ETH-TUR':58,'ETH-ARE':66,'SDN-SSD':38,'SDN-TCD':44,'LBY-TUR':64,'LBY-EGY':52,'LBY-ITA':50,'LBY-RUS':48,
 'TUR-GRC':26,'TUR-CYP':8,'TUR-ARM':14,'TUR-AZE':92,'TUR-SYR':14,'TUR-IRQ':36,'TUR-QAT':84,'TUR-DEU':56,'TUR-FRA':38,'TUR-UKR':68,'TUR-RUS':45,'TUR-IRN':42,'TUR-ISR':26,'TUR-SAU':52,
 'ARM-AZE':8,'GEO-RUS':14,'IRN-AZE':36,'IRN-IRQ':58,'IRN-SYR':74,'IRN-YEM':68,'IRN-ARE':34,'IRN-QAT':52,'IRN-KWT':32,'IRN-BHR':14,'IRN-AFG':34,
 'KOR-PRK':6,'JPN-KOR':54,'JPN-PRK':4,'JPN-RUS':22,'JPN-CHN':26,'JPN-AUS':82,'JPN-PHL':74,'JPN-VNM':68,'KOR-JPN':54,'KOR-CHN':44,
 'GRC-ALB':40,'SRB-ALB':14,'HRV-SRB':38,'BIH-SRB':32,'UKR-POL':80,'UKR-DEU':72,'UKR-GBR':84,'UKR-FRA':74,'UKR-HUN':32,'UKR-BLR':8,'UKR-MDA':66,
 'VEN-GUY':14,'VEN-COL':36,'COL-NIC':30,'ARG-GBR':28,'ARG-CHL':60,'BOL-CHL':32,'PER-CHL':50,'ECU-PER':50,'BRA-ARG':60,'MEX-USA':60,'COL-USA':72,'CUB-VEN':84,'CUB-RUS':72,'CUB-CHN':64,
 'NGA-USA':58,'ZAF-USA':44,'ZAF-RUS':58,'ZAF-CHN':62,'RWA-COD':8,'UGA-COD':45,'KEN-SOM':36,'ERI-DJI':30,'MLI-FRA':12,'BFA-FRA':14,'NER-FRA':16,'MLI-RUS':66,'BFA-RUS':62,'NER-RUS':58,
 'THA-KHM':36,'THA-MMR':36,'VNM-KHM':58,'VNM-USA':60,'IDN-AUS':58,'PHL-CHN':24,'MYS-CHN':54,'SGP-USA':68,'MMR-CHN':62,'BGD-MMR':28,'AFG-TJK':35,'KAZ-CHN':66,'UZB-RUS':58,'KGZ-TJK':32
};
function pairKey(a,b){return a<b?a+'-'+b:b+'-'+a}
const PAIRIDX={};Object.keys(PAIRS).forEach(k=>{const [a,b]=k.split('-');PAIRIDX[pairKey(a,b)]=PAIRS[k]});
const BLOCSET={};Object.keys(BLOC).forEach(k=>{BLOCSET[k]=new Set(BLOC[k])});
function inBloc(k,i){return BLOCSET[k].has(i)}
function relBase(a,b){if(a===b)return 100;const key=pairKey(a,b);if(PAIRIDX[key]!==undefined)return PAIRIDX[key];
  const A=CD[a],B=CD[b];if(!A||!B)return 40;let s=44;
  if(inBloc('NATO',a)&&inBloc('NATO',b))s=76;else if(inBloc('EU',a)&&inBloc('EU',b))s=72;
  else if((inBloc('NATO',a)||inBloc('USALLY',a))&&(inBloc('NATO',b)||inBloc('USALLY',b)))s=66;
  else if(inBloc('RUSSIA',a)&&inBloc('RUSSIA',b))s=66;else if(inBloc('CHINA',a)&&inBloc('CHINA',b))s=62;
  else if(inBloc('GULF',a)&&inBloc('GULF',b))s=78;else if(inBloc('AXIS',a)&&inBloc('AXIS',b))s=64;
  else if(inBloc('ARAB',a)&&inBloc('ARAB',b))s=54;else if(inBloc('AFR',a)&&inBloc('AFR',b))s=52;
  else if(inBloc('LATAM',a)&&inBloc('LATAM',b))s=54;else if(inBloc('ASEAN',a)&&inBloc('ASEAN',b))s=58;
  else if(inBloc('SCO',a)&&inBloc('SCO',b))s=58;
  else if(((inBloc('NATO',a)||inBloc('USALLY',a))&&(inBloc('RUSSIA',b)||inBloc('CHINA',b)))||((inBloc('NATO',b)||inBloc('USALLY',b))&&(inBloc('RUSSIA',a)||inBloc('CHINA',a))))s=24;
  else if((inBloc('NATO',a)&&inBloc('AXIS',b))||(inBloc('NATO',b)&&inBloc('AXIS',a)))s=26;
  if(A.rel===B.rel)s+=4;else s-=3;if(A.ide===B.ide)s+=3;
  const d=Math.hypot(A.m.cx-B.m.cx,A.m.cy-B.m.cy);if(d<260&&s<70)s-=7;else if(d>2600)s+=0;
  const h=(hash(a+b)%13)-6;return Math.max(3,Math.min(96,Math.round(s+h)))}
function relBand(v){return v>=75?['ally','Allied']:v>=60?['friend','Friendly']:v>=42?['neutral','Neutral']:v>=25?['tense','Tense']:['hostile','Hostile']}
/* start-of-game realism: who are the allies, rivals, tensions of a country */
function relTable(iso){const L=Object.values(CD).filter(c=>c.iso!==iso).map(c=>({iso:c.iso,name:c.name,v:relBase(iso,c.iso),d:Math.hypot(c.m.cx-CD[iso].m.cx,c.m.cy-CD[iso].m.cy),pop:c.pop}));
  const big=L.filter(x=>x.pop>8e6||x.d<900);const ex=x=>PAIRIDX[pairKey(iso,x.iso)]!==undefined||x.d<900;
  return{allies:big.filter(x=>x.v>=72).sort((a,b)=>b.v-a.v).slice(0,5),rivals:big.filter(x=>x.v<=24&&PAIRIDX[pairKey(iso,x.iso)]!==undefined).sort((a,b)=>a.v-b.v).slice(0,5),tense:big.filter(x=>x.v>24&&x.v<42&&ex(x)).sort((a,b)=>a.v-b.v).slice(0,5),near:L.filter(x=>x.d<900).sort((a,b)=>a.d-b.d).slice(0,6)}}
