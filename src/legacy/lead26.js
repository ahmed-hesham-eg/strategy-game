/* lead26.js (2.6): rival leaders. Every AI country gets a FICTIONAL named leader, drawn portrait
   (no real person), a personality, and an attitude that follows the relation score. Rivals send
   short inbox messages and challenges. All made from the country code, so it is stable. */
(function(){
const NAM={
intl:{f:[['Aren','m'],['Belor','m'],['Cadan','m'],['Edric','m'],['Galen','m'],['Ilar','m'],['Joren','m'],['Lucan','m'],['Orin','m'],['Ruvan','m'],['Soren','m'],['Ulric','m'],['Yoran','m'],['Amara','f'],['Britta','f'],['Calla','f'],['Dalia','f'],['Elin','f'],['Greta','f'],['Isra','f'],['Jana','f'],['Kira','f'],['Lena','f'],['Mira','f'],['Nora','f']],l:['Valdis','Marrow','Ostrand','Kessel','Darrow','Halvane','Brecken','Ismar','Tolven','Corvane','Medrin','Sarkov','Lunden','Averin','Pellor','Draven','Quill','Rosmer','Telmar','Wexler']},
arab:{f:[['Ahmed','m'],['Omar','m'],['Khalid','m'],['Tariq','m'],['Samir','m'],['Faisal','m'],['Nasser','m'],['Youssef','m'],['Layla','f'],['Amira','f'],['Nadia','f'],['Fatima','f'],['Rania','f'],['Salma','f']],l:['Al-Rashid','Mansour','Haddad','El-Amin','Khalifa','Barakat','Sayed','Aziz','Hamdan','Saleh']},
ir:{f:[['Reza','m'],['Arash','m'],['Dariush','m'],['Kian','m'],['Farhad','m'],['Behrouz','m'],['Shirin','f'],['Leila','f'],['Nasrin','f'],['Parisa','f'],['Yasamin','f']],l:['Tehrani','Parsa','Karimi','Hosseini','Ahmadi','Shirazi','Rahimi','Naderi']},
tr:{f:[['Mehmet','m'],['Emre','m'],['Kerem','m'],['Deniz','m'],['Selim','m'],['Arda','m'],['Elif','f'],['Zeynep','f'],['Aylin','f'],['Merve','f'],['Selin','f']],l:['Yilmaz','Kaya','Demir','Sahin','Celik','Aydin','Ozturk','Arslan']},
il:{f:[['Yosef','m'],['Daniel','m'],['Eli','m'],['Noam','m'],['Moshe','m'],['Avi','m'],['Miriam','f'],['Talia','f'],['Noa','f'],['Yael','f'],['Shira','f']],l:['Cohen','Levi','Ben-David','Katz','Shapiro','Mizrahi','Peretz','Adler']},
ru:{f:[['Dmitri','m'],['Sergei','m'],['Alexei','m'],['Viktor','m'],['Nikolai','m'],['Igor','m'],['Natasha','f'],['Irina','f'],['Olga','f'],['Svetlana','f'],['Katya','f']],l:['Volkov','Sokolov','Petrov','Ivanov','Morozov','Orlov','Zakharov','Lebedev']},
uk:{f:[['Bohdan','m'],['Taras','m'],['Oleksandr','m'],['Mykola','m'],['Ivan','m'],['Petro','m'],['Oksana','f'],['Kateryna','f'],['Iryna','f'],['Solomiya','f'],['Marta','f']],l:['Shevchenko','Boyko','Kovalenko','Melnyk','Savchenko','Hrytsenko','Lysenko','Bondar']},
cas:{f:[['Timur','m'],['Azamat','m'],['Ruslan','m'],['Daniyar','m'],['Nurlan','m'],['Bekzat','m'],['Aigerim','f'],['Gulnara','f'],['Zarina','f'],['Madina','f'],['Ainur','f']],l:['Sultanov','Bekov','Alimov','Rakhimov','Yusupov','Tursunov','Nurjanov']},
cauc:{f:[['Giorgi','m'],['Levon','m'],['Rashid','m'],['Vahagn','m'],['Tornike','m'],['Nino','f'],['Anahit','f'],['Sevda','f'],['Tamar','f'],['Lusine','f']],l:['Beridze','Kapanadze','Petrosyan','Grigoryan','Mammadov','Huseynov']},
eeu:{f:[['Marek','m'],['Tomasz','m'],['Zoltan','m'],['Stefan','m'],['Dragan','m'],['Jakub','m'],['Katarina','f'],['Milena','f'],['Agnieszka','f'],['Ivana','f'],['Elena','f']],l:['Kowalski','Novak','Horvat','Popescu','Dimitrov','Jankovic','Szabo','Nowak']},
balt:{f:[['Mart','m'],['Juris','m'],['Mindaugas','m'],['Arvydas','m'],['Tarmo','m'],['Liisa','f'],['Inese','f'],['Ruta','f'],['Egle','f'],['Kadri','f']],l:['Tamm','Ozols','Kazlauskas','Petrauskas','Rebane','Kalnins']},
gre:{f:[['Nikos','m'],['Giorgos','m'],['Dimitris','m'],['Kostas','m'],['Andreas','m'],['Eleni','f'],['Sofia','f'],['Katerina','f'],['Despina','f'],['Maria','f']],l:['Papadopoulos','Konstantinou','Georgiou','Nikolaidis','Stavrou','Antoniou']},
zh:{rev:1,f:[['Wei','m'],['Jun','m'],['Hao','m'],['Long','m'],['Feng','m'],['Gang','m'],['Mei','f'],['Lin','f'],['Xiu','f'],['Yan','f'],['Hua','f'],['Ting','f']],l:['Chen','Wang','Li','Zhang','Liu','Huang','Zhao','Wu']},
ja:{rev:1,f:[['Hiroshi','m'],['Kenji','m'],['Takeshi','m'],['Daichi','m'],['Satoshi','m'],['Ryo','m'],['Sakura','f'],['Aiko','f'],['Hana','f'],['Yui','f'],['Emi','f']],l:['Tanaka','Suzuki','Sato','Takahashi','Watanabe','Yamamoto','Nakamura','Kobayashi']},
ko:{rev:1,f:[['Min-jun','m'],['Ji-hoon','m'],['Seok','m'],['Hyun','m'],['Dae','m'],['Jae-sung','m'],['Ji-yeon','f'],['Soo-min','f'],['Hana','f'],['Eun-ji','f'],['Mi-rae','f']],l:['Kim','Park','Lee','Choi','Jung','Kang','Cho','Yoon']},
mn:{f:[['Bat-Erdene','m'],['Temur','m'],['Ganbold','m'],['Ochir','m'],['Enkh','m'],['Sarnai','f'],['Oyun','f'],['Naran','f'],['Khulan','f'],['Altai','f']],l:['Bold','Dorj','Ganbaatar','Tseren','Erdene']},
ind:{f:[['Arjun','m'],['Vikram','m'],['Rohan','m'],['Aditya','m'],['Raj','m'],['Nikhil','m'],['Priya','f'],['Ananya','f'],['Lakshmi','f'],['Deepa','f'],['Kavita','f']],l:['Sharma','Patel','Singh','Mehta','Rao','Gupta','Iyer','Chatterjee']},
lk:{f:[['Nuwan','m'],['Chaminda','m'],['Ruwan','m'],['Sanath','m'],['Nadeesha','f'],['Kumari','f'],['Sanduni','f'],['Hashini','f']],l:['Perera','Fernando','Silva','Jayawardena','Wickramasinghe','Gunaratne']},
pkaf:{f:[['Imran','m'],['Hamza','m'],['Zafar','m'],['Wahid','m'],['Babar','m'],['Ayesha','f'],['Maryam','f'],['Zara','f'],['Farzana','f'],['Gul','f']],l:['Khan','Ahmadzai','Siddiqui','Rauf','Durrani','Baloch','Afridi','Iqbal']},
bd:{f:[['Arif','m'],['Tanvir','m'],['Sabbir','m'],['Mahmud','m'],['Rafiq','m'],['Farhana','f'],['Nusrat','f'],['Sharmin','f'],['Rima','f']],l:['Rahman','Chowdhury','Hossain','Islam','Ahmed','Bhuiyan']},
idn:{f:[['Budi','m'],['Rizal','m'],['Amir','m'],['Hafiz','m'],['Agus','m'],['Dani','m'],['Siti','f'],['Dewi','f'],['Nur','f'],['Aisyah','f'],['Intan','f']],l:['Wijaya','Hidayat','Iskandar','Razak','Prasetyo','Abdullah','Nasution']},
th:{f:[['Somchai','m'],['Anan','m'],['Krit','m'],['Chai','m'],['Nattapong','m'],['Malee','f'],['Siri','f'],['Waranya','f'],['Pim','f']],l:['Chaiyaporn','Wattana','Suwan','Thongchai','Phanich','Rattana']},
vi:{rev:1,f:[['Minh','m'],['Duc','m'],['Hung','m'],['Tuan','m'],['Khoa','m'],['Linh','f'],['Mai','f'],['Hoa','f'],['Thu','f'],['Ngoc','f']],l:['Nguyen','Tran','Le','Pham','Hoang','Vu','Do','Bui']},
ph:{f:[['Jose','m'],['Miguel','m'],['Ramon','m'],['Enrique','m'],['Paolo','m'],['Maria','f'],['Luz','f'],['Corazon','f'],['Angel','f'],['Bea','f']],l:['Santos','Reyes','Cruz','Garcia','Mendoza','Torres','Ramos']},
sea:{f:[['Sokha','m'],['Bounmy','m'],['Aung','m'],['Kyaw','m'],['Rith','m'],['Srey','f'],['Mani','f'],['Thida','f'],['Nanda','f'],['Chantou','f']],l:['Vong','Sisouk','Win','Hlaing','Chan','Keo','Thao']},
en:{f:[['James','m'],['Oliver','m'],['Henry','m'],['Jack','m'],['William','m'],['Liam','m'],['Emma','f'],['Charlotte','f'],['Amelia','f'],['Grace','f'],['Sophie','f']],l:['Whitfield','Harrington','Bennett','Clarke','Sullivan','Morgan','Hayes','Palmer']},
fr:{f:[['Julien','m'],['Antoine','m'],['Hugo','m'],['Louis','m'],['Mathis','m'],['Camille','f'],['Chloe','f'],['Lea','f'],['Manon','f'],['Elise','f']],l:['Dubois','Moreau','Laurent','Fontaine','Roche','Lambert','Girard','Perrin']},
de:{f:[['Lukas','m'],['Jonas','m'],['Felix','m'],['Maximilian','m'],['Niklas','m'],['Lena','f'],['Hannah','f'],['Marie','f'],['Anna','f'],['Johanna','f']],l:['Muller','Schneider','Fischer','Weber','Wagner','Braun','Hoffmann','Richter']},
nl:{f:[['Daan','m'],['Bram','m'],['Lars','m'],['Thijs','m'],['Wout','m'],['Fleur','f'],['Anouk','f'],['Lotte','f'],['Saar','f'],['Emma','f']],l:['de Vries','van den Berg','Jansen','Bakker','Vermeulen','Peeters','Smit']},
sca:{f:[['Erik','m'],['Lars','m'],['Sven','m'],['Mikkel','m'],['Joonas','m'],['Astrid','f'],['Ingrid','f'],['Freja','f'],['Sanna','f'],['Elin','f']],l:['Johansson','Bergstrom','Hansen','Nilsen','Virtanen','Lund','Sorensen','Thorsson']},
it:{f:[['Marco','m'],['Luca','m'],['Alessandro','m'],['Matteo','m'],['Giovanni','m'],['Giulia','f'],['Aurora','f'],['Chiara','f'],['Elena','f'],['Francesca','f']],l:['Rossi','Bianchi','Moretti','Conti','Rizzo','Marino','Gallo','Ferrara']},
es:{f:[['Alejandro','m'],['Diego','m'],['Javier','m'],['Pablo','m'],['Sergio','m'],['Lucia','f'],['Carmen','f'],['Marta','f'],['Alba','f'],['Elena','f']],l:['Garcia','Fernandez','Lopez','Ruiz','Navarro','Ortega','Delgado','Vargas']},
pt:{f:[['Joao','m'],['Tiago','m'],['Rafael','m'],['Diogo','m'],['Andre','m'],['Ines','f'],['Beatriz','f'],['Mariana','f'],['Catarina','f'],['Ana','f']],l:['Silva','Ferreira','Oliveira','Costa','Pereira','Rodrigues','Almeida']},
br:{f:[['Lucas','m'],['Gabriel','m'],['Mateus','m'],['Rafael','m'],['Bruno','m'],['Juliana','f'],['Larissa','f'],['Camila','f'],['Fernanda','f'],['Beatriz','f']],l:['Souza','Ribeiro','Cardoso','Nogueira','Barros','Teixeira','Moraes']},
lat:{f:[['Diego','m'],['Mateo','m'],['Santiago','m'],['Emiliano','m'],['Joaquin','m'],['Valentina','f'],['Isabella','f'],['Ximena','f'],['Renata','f'],['Sofia','f']],l:['Herrera','Morales','Castillo','Vega','Fuentes','Rojas','Medina','Salazar']},
waf:{f:[['Kwame','m'],['Adebayo','m'],['Mamadou','m'],['Kofi','m'],['Chidi','m'],['Ibrahim','m'],['Amina','f'],['Fatou','f'],['Ngozi','f'],['Abena','f'],['Zainab','f']],l:['Okafor','Mensah','Diallo','Traore','Adeyemi','Kamara','Ndiaye','Boateng']},
eth:{f:[['Tesfaye','m'],['Haile','m'],['Dawit','m'],['Samuel','m'],['Yonas','m'],['Selam','f'],['Hiwot','f'],['Meron','f'],['Frehiwot','f'],['Tirhas','f']],l:['Bekele','Tadesse','Gebre','Wolde','Alemu','Kebede','Desta']},
eaf:{f:[['Jomo','m'],['Kiprop','m'],['Emmanuel','m'],['David','m'],['Brian','m'],['Njeri','f'],['Aisha','f'],['Neema','f'],['Zawadi','f'],['Faith','f']],l:['Mwangi','Ochieng','Kiptoo','Njoroge','Waweru','Barasa','Odhiambo']},
caf:{f:[['Patrice','m'],['Junior','m'],['Ghislain','m'],['Armel','m'],['Rodrigue','m'],['Divine','f'],['Nadine','f'],['Prisca','f'],['Laure','f'],['Gracia','f']],l:['Ilunga','Kambale','Mbuyi','Ngalula','Okondjo','Bope','Mabiala']},
saf:{f:[['Thabo','m'],['Sipho','m'],['Kagiso','m'],['Farai','m'],['Tendai','m'],['Thandiwe','f'],['Naledi','f'],['Rudo','f'],['Chipo','f'],['Lerato','f']],l:['Dube','Nkosi','Moyo','Banda','Phiri','Chirwa','Khumalo','Tembo']},
mdg:{f:[['Rado','m'],['Toky','m'],['Hery','m'],['Njaka','m'],['Voahangy','f'],['Miora','f'],['Hasina','f'],['Fanja','f']],l:['Rakotomalala','Razafy','Andriam','Rabe','Randria']},
pac:{f:[['Kele','m'],['Ratu','m'],['Sione','m'],['Alipate','m'],['Manu','m'],['Litia','f'],['Salote','f'],['Ana','f'],['Mere','f'],['Kesa','f']],l:['Vakauta','Tuilagi','Narube','Waqa','Kama','Faletau','Iro']}};
const REG={};[['arab','DZA BHR COM DJI EGY IRQ JOR KWT LBN LBY MRT MAR OMN PSE QAT SAU SOM SDN SYR TUN ARE YEM'],['ir','IRN'],['tr','TUR'],['il','ISR'],['ru','RUS BLR'],['uk','UKR'],['cas','KAZ UZB TKM KGZ TJK'],['cauc','GEO ARM AZE'],['eeu','POL CZE SVK HUN ROU BGR SRB HRV BIH MNE MKD ALB MDA'],['balt','EST LVA LTU'],['gre','GRC CYP'],['zh','CHN TWN HKG MAC SGP'],['ja','JPN'],['ko','KOR PRK'],['mn','MNG'],['ind','IND NPL BTN MDV'],['lk','LKA'],['pkaf','PAK AFG'],['bd','BGD'],['idn','IDN MYS BRN'],['th','THA'],['vi','VNM'],['ph','PHL'],['sea','KHM LAO MMR TLS'],['en','GBR IRL USA CAN AUS NZL JEY GGY IMN'],['fr','FRA MCO'],['de','DEU AUT LIE'],['nl','NLD BEL LUX'],['sca','SWE NOR DNK FIN ISL FRO GRL'],['it','ITA SMR VAT'],['es','ESP AND GIB'],['pt','PRT'],['br','BRA'],['lat','MEX ARG CHL COL PER VEN ECU BOL PRY URY CRI PAN CUB DOM GTM HND SLV NIC HTI GUY SUR BLZ PRI JAM TTO BHS BRB GRD ATG DMA KNA LCA VCT'],['waf','NGA GHA SEN CIV MLI BFA NER TGO BEN GIN SLE LBR GMB CMR TCD GNB CPV STP'],['eth','ETH ERI'],['eaf','KEN TZA UGA RWA BDI SSD'],['caf','COD COG CAF GAB GNQ'],['saf','ZAF ZWE ZMB NAM BWA MOZ AGO MWI LSO SWZ'],['mdg','MDG'],['pac','PNG FJI SLB VUT WSM TON KIR PLW FSM MHL NRU TUV']].forEach(function(x){x[1].split(' ').forEach(function(i){REG[i]=x[0]})});

/* Title follows the government, not the hash. Same maps the tutorial uses (p3_30_tutorial.js ROLE_ISO/ROLE_IDE) so the start card, tutorial and leader card agree. */
const ROLE_ISO26={CAN:'Prime Minister',GBR:'Prime Minister',ESP:'Prime Minister',ITA:'Prime Minister',JPN:'Prime Minister',IND:'Prime Minister',PAK:'Prime Minister',AUS:'Prime Minister',NZL:'Prime Minister',SWE:'Prime Minister',NOR:'Prime Minister',DNK:'Prime Minister',NLD:'Prime Minister',BEL:'Prime Minister',IRL:'Prime Minister',GRC:'Prime Minister',HUN:'Prime Minister',CZE:'Prime Minister',SVK:'Prime Minister',SVN:'Prime Minister',HRV:'Prime Minister',EST:'Prime Minister',LVA:'Prime Minister',MLT:'Prime Minister',ISL:'Prime Minister',LUX:'Prime Minister',PRT:'Prime Minister',ALB:'Prime Minister',MKD:'Prime Minister',MNE:'Prime Minister',ISR:'Prime Minister',BGD:'Prime Minister',NPL:'Prime Minister',THA:'Prime Minister',MYS:'Prime Minister',SGP:'Prime Minister',KHM:'Prime Minister',ETH:'Prime Minister',IRQ:'Prime Minister',LBN:'Prime Minister',JAM:'Prime Minister',TTO:'Prime Minister',BHS:'Prime Minister',BRB:'Prime Minister',BLZ:'Prime Minister',ATG:'Prime Minister',KNA:'Prime Minister',LCA:'Prime Minister',VCT:'Prime Minister',DMA:'Prime Minister',GRD:'Prime Minister',FJI:'Prime Minister',PNG:'Prime Minister',SLB:'Prime Minister',VUT:'Prime Minister',WSM:'Prime Minister',TON:'Prime Minister',MUS:'Prime Minister',BTN:'Prime Minister',TLS:'Prime Minister',BGR:'Prime Minister',DEU:'Chancellor',AUT:'Chancellor',SAU:'King',JOR:'King',MAR:'King',BHR:'King',SWZ:'King',QAT:'Emir',KWT:'Emir',ARE:'Emir',OMN:'Sultan',BRN:'Sultan',IRN:'Supreme Leader',PRK:'Supreme Leader',AFG:'Supreme Leader',VNM:'General Secretary',BLR:'Strongman President',SYR:'Strongman President',MMR:'Strongman President',ERI:'Strongman President',UZB:'Strongman President',TKM:'Strongman President',TJK:'Strongman President',AZE:'Strongman President',GNQ:'Strongman President',TCD:'Strongman President',SDN:'Strongman President',LBY:'Strongman President',RWA:'Strongman President',CMR:'Strongman President',KAZ:'Strongman President',CHN:'President',RUS:'President',CUB:'President',EGY:'President',TUR:'President',USA:'President',FRA:'President',MEX:'President',BRA:'President',ARG:'President',KOR:'President',IDN:'President',NGA:'President',ZAF:'President',POL:'President',UKR:'President',CHE:'President',ROU:'President',FIN:'President'};
const ROLE_IDE26={Monarchy:'President',Theocracy:'President',Communism:'President',Conservatism:'President',Democracy:'President',Socialism:'President',Authoritarian:'President'};
function titleFor(iso){try{return ROLE_ISO26[iso]||ROLE_IDE26[CD[iso].ide]||'Leader'}catch(e){return 'Leader'}}
const PERS=[
 {k:'hawk',n:'Hawk',d:'Respects strength. Tests the weak.',up:'army',ch:'Your army is small. We may test your border.',fr:'A strong neighbour is a fair neighbour. Our armies could train together.'},
 {k:'trader',n:'Trader',d:'Loves deals. Hates embargoes.',up:'trade',ch:'Your tariffs hurt us. Lower them or we look elsewhere.',fr:'Our merchants like your ports. Let us sign a better deal.'},
 {k:'prince',n:'Proud',d:'Cares about honour and gifts.',up:'gift',ch:'You have ignored us for too long. This is an insult.',fr:'Your kindness is remembered in our capital.'},
 {k:'scholar',n:'Scholar',d:'Values research and calm.',up:'research',ch:'We hear you cut research. A poor choice for a great nation.',fr:'Share your research and we will share ours.'},
 {k:'fox',n:'Fox',d:'Plays both sides. Hard to read.',up:'any',ch:'Friends can change. Be careful whom you trust.',fr:'We would like to keep you close. For now.'}];
function H(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}h^=h>>>15;h=Math.imul(h,2246822507);h^=h>>>13;h=Math.imul(h,3266489909);h^=h>>>16;return h>>>0}
function leader(iso){
  const h=H('L26'+iso),p=PERS[h%PERS.length],r=NAM[REG[iso]||'intl'],tt=titleFor(iso),pool=(/^(King|Emir|Sultan|Supreme Leader)$/.test(tt)&&r.f.some(x=>x[1]==='m'))?r.f.filter(x=>x[1]==='m'):r.f,f=pool[(h>>>3)%pool.length],l=r.l[(h>>>7)%r.l.length];
  return {iso:iso,g:f[1],name:r.rev?l+' '+f[0]:f[0]+' '+l,title:tt,p:p,h:h};
}
/* a drawn bust: skin, hair and suit colours come from the hash. No real face. */
function face(L,sz){
  const h=L.h,skin=['#f1c9a5','#e0ac82','#c68a5e','#a56b43','#7d4b2c'][(h>>>2)%5],
   hair=['#2a1d14','#4a3322','#7a5a34','#b9b3a8','#1b1b1b','#8a4a22'][(h>>>5)%6],
   suit=['#2f3f5f','#3d2f4a','#2f4a3c','#4a2f2f','#3a3a3a','#27506a'][(h>>>8)%6],
   tie=['#b02828','#d9b45a','#2f6a9a','#3a8a4a'][(h>>>12)%4],
   fem=L.g==='f',style=(h>>>14)%4,glass=(h>>>16)%3===0,beard=!fem&&(h>>>18)%4===0;
  let s='<svg viewBox="0 0 100 100" style="width:'+sz+'px;height:'+sz+'px;display:block"><rect width="100" height="100" fill="#cfd8e2"/>'
   +'<rect y="62" width="100" height="38" fill="#b7c2cf"/>'
   +'<path d="M10 100c2-22 16-32 40-32s38 10 40 32z" fill="'+suit+'"/>'
   +'<path d="M42 68l8 16 8-16z" fill="#fff"/><path d="M47 72h6l2 22-5 4-5-4z" fill="'+tie+'"/>'
   +(fem?(style%2?'<path d="M28 44c-2-24 8-34 22-34s24 10 22 34c0 14-4 24-8 28H36c-4-4-8-14-8-28z" fill="'+hair+'"/>':'<circle cx="50" cy="12" r="9" fill="'+hair+'"/>'):'')
   +'<rect x="43" y="56" width="14" height="14" rx="4" fill="'+skin+'"/>'
   +'<ellipse cx="50" cy="40" rx="17" ry="21" fill="'+skin+'"/>';
  if(fem){s+='<path d="M32 40c-2-18 8-26 18-26s20 8 18 26c-3-9-8-14-18-14s-15 5-18 14z" fill="'+hair+'"/>'}
  else if(style===0)s+='<path d="M33 36c0-16 10-22 17-22s17 6 17 22c-4-8-10-11-17-11s-13 3-17 11z" fill="'+hair+'"/>';
  else if(style===1)s+='<path d="M32 40c-3-20 8-28 18-28s21 8 18 28c-2-10-6-16-18-16s-16 6-18 16z" fill="'+hair+'"/><path d="M32 40v14M68 40v14" stroke="'+hair+'" stroke-width="4"/>';
  else if(style===2)s+='<path d="M33 30c4-12 30-12 34 0-8-5-26-5-34 0z" fill="'+hair+'"/>';
  else s+='<path d="M32 34c2-14 12-20 18-20s16 6 18 20c-6-4-10-8-18-8s-12 4-18 8z" fill="'+hair+'"/><circle cx="32" cy="42" r="3" fill="'+hair+'"/>';
  s+='<circle cx="43" cy="41" r="2" fill="#222"/><circle cx="57" cy="41" r="2" fill="#222"/>'
   +'<path d="M40 36q3-2 6 0M54 36q3-2 6 0" stroke="'+hair+'" stroke-width="1.6" fill="none"/>'
   +'<path d="M50 42v8" stroke="#00000033" stroke-width="1.5"/>'
   +'<path d="M44 53q6 3 12 0" stroke="#7a3a2a" stroke-width="2" fill="none" stroke-linecap="round"/>';
  if(fem)s+='<path d="M39 39l-3-2M61 39l3-2" stroke="#222" stroke-width="1.4"/><path d="M44.5 53q5.5 4 11 0q-5.5 1.5-11 0z" fill="#b02848"/><circle cx="32.5" cy="52" r="2.2" fill="#d9b45a"/><circle cx="67.5" cy="52" r="2.2" fill="#d9b45a"/>';
  if(beard)s+='<path d="M35 46c2 14 10 16 15 16s13-2 15-16c-3 6-8 8-15 8s-12-2-15-8z" fill="'+hair+'" opacity=".92"/>';
  if(glass)s+='<circle cx="43" cy="41" r="5.4" fill="none" stroke="#222" stroke-width="1.3"/><circle cx="57" cy="41" r="5.4" fill="none" stroke="#222" stroke-width="1.3"/><path d="M48.4 41h3.2" stroke="#222" stroke-width="1.3"/>';
  return s+'</svg>';
}
/* attitude comes from the relation score, so it moves with every action the player takes */
function mood(iso){
  const r=Math.round(S.rel&&S.rel[iso]!=null?S.rel[iso]:40);
  if(S.cap&&S.cap[iso])return {t:'Defeated',r:r,c:'#777'};
  if(r>=75)return {t:'Friendly',r:r,c:'#2f9a46'};
  if(r>=55)return {t:'Warm',r:r,c:'#6aae3a'};
  if(r>=40)return {t:'Neutral',r:r,c:'#c9a22a'};
  if(r>=25)return {t:'Cold',r:r,c:'#e08a2a'};
  return {t:'Hostile',r:r,c:'#c93a2a'};
}
function openLeader26(iso){
  try{
    const L=leader(iso),m=mood(iso),c=CD[iso];
    const likes={army:'Likes a strong army.',trade:'Likes trade and open ports.',gift:'Likes gifts and respect.',research:'Likes research and peace.',any:'Hard to read.'}[L.p.up];
    const fl0=(S.fl&&S.fl[iso])||{},met=Object.keys(fl0).some(k=>fl0[k])||(S.q||[]).some(q=>q&&q.iso===iso)||!!(S.mact&&Object.keys(S.mact).length&&false);const wd=(S._wd&&S._wd[iso]!==undefined)||(window.war47of&&war47of(iso));const msg=wd?'We remember the war. Do not expect warm words from us yet.':!met?(m.r>=55?'We have heard good things about you. Let us get to know each other.':'We have not dealt with you before. Show us what kind of neighbour you will be.'):m.r<40?L.p.ch:(m.r>=55?L.p.fr:'We are watching. Nothing more to say for now.');
    const h='<div class="bn">'+flag(iso,22,15)+'<span>'+L.title+' '+L.name+'</span></div>'
     +'<div class="mbody" style="display:flex;gap:10px;align-items:flex-start;padding:8px">'
     +'<div style="flex:none;width:96px;height:96px;border:2px solid #b8912f;border-radius:6px;overflow:hidden">'+(window.portrait60?'<img src="assets/prem/leader'+portrait60(iso).n+'.webp" alt="" style="width:100%;height:100%;object-fit:cover">':face(L,96))+'</div>'
     +'<div style="flex:1;font-size:12px;line-height:1.35">'
     +'<div><b>'+c.name+'</b> &middot; '+L.p.n+'</div><div>'+L.p.d+'</div><div>'+likes+'</div>'
     +'<div style="margin:5px 0"><b>Attitude:</b> <span style="color:'+m.c+';font-weight:700">'+m.t+' ('+m.r+')</span></div>'
     +'<div style="background:#e8dcb8;border-radius:5px;padding:5px 7px"><i>"'+msg+'"</i></div></div></div>'
     +'<div class="mfoot"><div class="btn green" onclick="closeModal();openSheet(\''+iso+'\',0)">Open country</div></div>';
    fmodal(mdl(h,'min(520px,calc(100% - 16px))'));
  }catch(e){console.log('lead26',e)}
}
window.openLeader26=openLeader26;
/* a small portrait chip on every country sheet */
const _rs=renderSheet;
renderSheet=function(){const r=_rs.apply(this,arguments);
  try{if(SH.iso&&SH.iso!==MY&&CD[SH.iso]){const st=document.querySelector('.stats');
    if(st&&!st.querySelector('.ld26')){const L=leader(SH.iso);
      st.insertAdjacentHTML('afterbegin','<span class="ld26" onclick="openLeader26(\''+SH.iso+'\')" title="'+L.name+'" style="display:inline-flex;align-items:center;gap:4px;cursor:pointer;border:1px solid #b8912f;border-radius:12px;padding:0 6px 0 0;background:#f3e6bf;font:600 11px system-ui,sans-serif;color:#3a2708;margin-right:4px"><span style="width:22px;height:22px;border-radius:50%;overflow:hidden;display:inline-block">'+face(L,22)+'</span>'+L.name+'</span>')}}}catch(e){}
  return r};
/* rivals write to the inbox, calmly: one short message every 14-26 days, never a popup */
const _td=tickDay;
tickDay=function(){const r=_td.apply(this,arguments);
  try{
    if(!MY||S.over||!S.day||S.pick)return r;
    if(!S.l26next)S.l26next=S.day+14+H('l26'+S.day)%12;
    if(S.day<S.l26next)return r;
    S.l26next=S.day+14+H('n26'+S.day)%13;
    const ids=Object.keys(CD).filter(i=>i!==MY&&!(S.cap&&S.cap[i])&&CD[i].army).sort((a,b)=>CD[b].army-CD[a].army).slice(0,12);
    if(!ids.length)return r;
    const iso=ids[H('p26'+S.day)%ids.length],L=leader(iso),m=mood(iso),adj26=((window.ADJ22||{})[MY]||[]).includes(iso),fk26=(S.fl&&S.fl[iso])||{},known26=adj26||Object.keys(fk26).some(k=>fk26[k])||(S._wd&&S._wd[iso]!==undefined),hostile=m.r<35&&known26;
    inbox10({cat:'diplomacy',title:hostile?'Challenge from '+CD[iso].name:'Message from '+CD[iso].name,from:L.title+' '+L.name,
      body:'<p class="pt" style="font-size:12px">'+(hostile?L.p.ch:(m.r<35?'We have not dealt with you before. Let us see what kind of partner you will be.':L.p.fr))+'</p><p class="pt" style="font-size:12px">Attitude: <b>'+m.t+'</b>. Open their country to answer.</p>'});
    S.l26log=(S.l26log||0)+1;
  }catch(e){console.log('l26',e)}
  return r};
window.LEAD26={leader:leader,mood:mood,face:face};

if(location.hash==='#lead26'){setTimeout(function(){
 var out={err:[],n:0,names:0,uniq:0,pers:{},chip:0,modal:0,msgs:0,moodUp:''};
 window.addEventListener('error',function(e){out.err.push(String(e.message))});
 try{
  S.name='T';S.pick=false;beginGame('EGY');closeModal();S.hoff=1;S.coins=5e6;
  var ids=Object.keys(CD).filter(function(i){return i!==MY}),seen={};
  ids.forEach(function(i){var L=leader(i);out.n++;if(L.name)out.names++;seen[L.name]=1;out.pers[L.p.k]=(out.pers[L.p.k]||0)+1;face(L,40)});
  out.uniq=Object.keys(seen).length;
  openSheet('FRA',0);out.chip=document.querySelectorAll('.ld26').length;
  closeModal();openLeader26('FRA');out.modal=document.querySelectorAll('.dlg .mbody svg').length;
  var a=mood('FRA').t;S.rel.FRA=90;var b=mood('FRA').t;S.rel.FRA=10;var c2=mood('FRA').t;out.moodUp=a+'>'+b+'>'+c2;
  closeModal();
  var n0=(S.inbox10||[]).length;for(var d=0;d<120;d++)tickDay();
  out.msgs=(S.l26log||0);
 }catch(e){out.err.push(e.message)}
 console.log('LEAD26 '+JSON.stringify(out));
},1400)}
})();
