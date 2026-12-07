/* p3_97_people.js (lane 6, pk87): people who remember.
   The six figures from pk75 gain three things they did not have:
   1. a drawn portrait in the game's own style (LEAD26.face, the same busts the rival leaders and
      advisers use - no borrowed art, no photograph, no real person);
   2. a memory of what the player actually did in the running systems, not only of the campaign's own
      flags: a tax rate moved, a loan taken, a war declared, a treaty signed, a subsidy cut, a press
      closed, a ministry re-funded, an envoy left waiting. Each memory is one sentence in that
      figure's own voice, with the day and the number;
   3. a way to act on it: they send a demand you can grant or refuse, and at low loyalty they refuse
      to do their job (the general will not sign an attack, the finance minister will not sign a
      loan, the party will not carry a law, the foreign ministry holds the post), each with the
      memory that caused it, the cost of overruling them, and a way back.
   They also live in the systems that already exist: the Government cabinet rows show these people,
   the monthly State of the nation letter quotes one of them, the war room carries the general's
   signature, and the newspaper records when one of them turns.
   Gate: #p3t97. Switches: window.CFG_PEOPLE (demand, refuse, acts) - all on by default. */
(function(){
const P3=window.P3,CH=window.P3CH;
if(!P3||!CH)return;
const CFG=window.CFG_PEOPLE=Object.assign({demand:1,refuse:1,acts:1},window.CFG_PEOPLE||{});
const TURN=35,WITH=70,STEADY=55,DOUBT=40;
const ROLES={gen:'Chief of the general staff',fin:'Finance minister',spy:'Spymaster',party:'Party chairman',for:'Foreign minister',opp:'Opposition leader'};
const POSTS={def:'gen',fin:'fin',for:'for',int:'spy'};
const KEYS=['gen','fin','spy','party','for','opp'];
const SEX={party:'f',for:'f'};
function sex(k){return SEX[k]||'m'}
function G(k){const s=sex(k)==='f';return {he:s?'she':'he',him:s?'her':'him',his:s?'her':'his',He:s?'She':'He',His:s?'Her':'His',himself:s?'herself':'himself'}}
function V(k,t){const g=G(k);return String(t==null?'':t).replace(/~(he|him|his|He|His|himself)~/g,function(m,x){return g[x]})}
function cap(t){t=String(t||'');return t.charAt(0).toUpperCase()+t.slice(1)}
function low(t){t=String(t||'');return t.charAt(0).toLowerCase()+t.slice(1)}
function tidy(t){return cap(String(t||'').replace(/^Day\s+\d+:\s*/i,'').replace(/^On day\s+\d+,\s*/i,'').replace(/\s+on day\s+\d+/gi,''))}

function fig(k){return CH.fig(k)}
function all(){return KEYS.map(fig)}
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
function money(n){try{return fmt(Math.round(n))}catch(e){return String(Math.round(n))}}
function unit(){try{return UNIT()}catch(e){return 1000}}
function pct(v){return Math.round(v)+'%'}

/* ---------- 1. the portrait ---------- */
function portrait(k,sz,ring){
 const f=fig(k);sz=sz||56;
 let svg='';
 let hh=hash('p97'+k+(f.n||''));
 if(sex(k)==='f')hh=(hh|(1<<18));            /* the shipped face() draws a beard when these bits are 0 */
 try{svg=(window.LEAD26&&LEAD26.face)?LEAD26.face({h:hh,g:sex(k)},sz):''}catch(e){}
 if(svg&&sex(k)==='f'){                       /* the shipped face() has no female variant, so the hair and the earrings are drawn here, in the same 100x100 bust */
  const hair=['#2a1d14','#4a3322','#7a5a34','#b9b3a8','#1b1b1b','#8a4a22'][(hh>>>5)%6];
  svg=String(svg).replace('<path d="M44 53q6 3 12 0" stroke="#7a3a2a" stroke-width="2" fill="none" stroke-linecap="round"/>','<path d="M44 53q6 3 12 0" stroke="#a8433a" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M45.5 55.5q4.5 2 9 0" stroke="#8c3a34" stroke-width="1.5" fill="none" stroke-linecap="round"/>');svg=String(svg).replace('</svg>','<path d="M31 42c-3-24 9-32 19-32s22 8 19 32c1 16-3 25-7 29h-7c4-9 6-18 6-26-3-9-8-13-11-13s-8 4-11 13c0 8 2 17 6 26h-7c-4-4-8-13-7-29z" fill="'+hair+'"/><circle cx="32.5" cy="52" r="2" fill="#d9b45a"/><circle cx="67.5" cy="52" r="2" fill="#d9b45a"/></svg>');
 }
 if(!svg){const ini=String(f.n||'?').split(/\s+/).map(function(w){return w.charAt(0)}).slice(0,2).join('').toUpperCase();
  svg='<svg width="'+sz+'" height="'+sz+'" viewBox="0 0 40 40"><rect width="40" height="40" fill="#d8cbaa"/><text x="20" y="26" text-anchor="middle" font-family="Georgia,serif" font-size="15" fill="#4a3712">'+ini+'</text></svg>'}
 const bd=ring?'3px':'2px';
 return '<div style="flex:none;width:'+sz+'px;height:'+sz+'px;border-radius:6px;overflow:hidden;border:'+bd+' solid '+(ring||'#b8912f')+';background:#cfd8e2;box-shadow:inset 0 0 0 1px rgba(255,255,255,.25)">'+svg+'</div>';
}

/* ---------- 2. where they stand ---------- */
function stance(k){const l=fig(k).loy;return l>=WITH?'with':l>=STEADY?'steady':l>=DOUBT?'doubtful':'against'}
const STANCE={with:'With you',steady:'Steady',doubtful:'Doubtful',against:'Against you'};
const STANCE_COL={with:'#2e6a2a',steady:'#6b5324',doubtful:'#a06a12',against:'#a81818'};
const STANCE_LINE={
 gen:{with:'My officers are yours. Say where and when.',steady:'The army will do its duty. Nothing more than its duty.',doubtful:'I will sign what is lawful. Do not test the rest.',against:'I cannot answer for the officers if this goes on.'},
 fin:{with:'The books are open to you and the numbers are honest.',steady:'I will keep the accounts. I will not defend them.',doubtful:'I am signing things I cannot explain to the auditors.',against:'Find someone else to sign the next loan.'},
 spy:{with:'You will hear everything I hear.',steady:'You will hear what matters.',doubtful:'Some files no longer reach your desk.',against:'I keep my service. You keep your distance.'},
 party:{with:'The districts are with you.',steady:'The party will hold. For now.',doubtful:'The branches are asking questions I cannot answer.',against:'The machine is counting delegates, and not for you.'},
 for:{with:'Our word is good in every capital.',steady:'Envoys still take our calls.',doubtful:'Two capitals have asked who speaks for this government.',against:'I will not carry your name into another foreign ministry.'},
 opp:{with:'You have done what you said. I will say so in public.',steady:'We disagree, but I can work with this.',doubtful:'You are making my case for me.',against:'I am no longer the opposition to you. I am the alternative.'}};
function stanceLine(k){return (STANCE_LINE[k]||{})[stance(k)]||''}

/* ---------- 3. what they remember from the running systems ---------- */
/* Every entry: the weight it puts on loyalty, and one sentence in that figure's voice. c carries the
   numbers the sentence needs: from, to, d (day), amt, name, iso, diff. */
const ACTS={
 tax_up:{who:{
  fin:[7,function(c){return 'Day '+c.d+': you moved the tax rate to '+c.to+'%. The money is welcome. The way you did it tells every merchant what this government is willing to do.'},function(){return 'The money is welcome. How you took it is not.'}],
  opp:[-9,function(c){return 'Day '+c.d+': you put another '+c.diff+' points on the tax rate. The people who pay it are not the people who advised you to.'},function(c){return 'Another '+c.diff+' points, and nobody who pays it was asked.'}],
  party:[-5,function(c){return 'You raised the tax on day '+c.d+' and left the districts to explain it door to door.'},function(){return 'The districts got the bill. I got the phone calls.'}],
  for:[-3,function(c){return 'Day '+c.d+': the tax rate went to '+c.to+'%. Foreign desks read the same newspapers we do.'},function(c){return 'Every desk abroad read the rate at '+c.to+'% before I could cable them.'}],
  gen:[4,function(c){return 'Day '+c.d+': the rate went to '+c.to+'%. My officers pay it too, and by Friday they will ask me why the barracks budget did not move with it.'},function(){return 'My officers pay it too. They will ask about the barracks.'}],
  spy:[2,function(c){return 'Day '+c.d+': the rate went to '+c.to+'%. Money that passes through a tax office is easier to follow than money that never moves, so I am not sorry.'},function(){return 'Money that moves is easier to follow. I am not sorry.'}]}},
 tax_down:{who:{
  fin:[-8,function(c){return 'You cut the rate to '+c.to+'% on day '+c.d+'. I will have to borrow the difference, and you know how I feel about borrowing.'},function(){return 'I will have to borrow the difference, as you know.'}],
  opp:[6,function(c){return 'Day '+c.d+': you cut the tax to '+c.to+'%. I will say so, and I will ask what you cut to pay for it.'},function(){return 'A good week for the payer. Now tell me what you cut.'}],
  party:[6,function(c){return 'The cut on day '+c.d+' bought us a good week in the districts.'},function(){return 'A good week at the doors. It will not last.'}],
  gen:[-4,function(c){return 'Day '+c.d+': you cut the rate to '+c.to+'%. The treasury will come to my budget for the difference, as it always does.'},function(){return 'The treasury will come to my budget for the gap.'}],
  spy:[-3,function(c){return 'Day '+c.d+': you cut the rate to '+c.to+'%. The men who owed the most gained the most, and I have less to watch them with.'},function(){return 'The men who owed most gained most. I have less to watch with.'}]}},
 debt_up:{who:{
  fin:[-9,function(c){return 'Day '+c.d+': the debt rose by '+money(c.diff)+'. Nobody asked me to sign for it.'}],
  opp:[-5,function(c){return 'You borrowed '+money(c.diff)+' more on day '+c.d+'. Your children will be told who did that.'}],
  for:[-4,function(c){return 'Day '+c.d+': a larger debt, and every creditor now knows our calendar better than we do.'}]}},
 debt_down:{who:{
  fin:[8,function(c){return 'Day '+c.d+': the debt fell by '+money(c.diff)+'. I noticed. I notice when it goes the other way too.'}],
  for:[4,function(c){return 'We paid down '+money(c.diff)+' on day '+c.d+'. That is worth more abroad than a speech.'}]}},
 war_declared:{who:{
  gen:[7,function(c){return 'Day '+c.d+': you declared war on '+c.name+'. The staff has its orders. Next time, let the staff write them.'}],
  opp:[-12,function(c){return 'Day '+c.d+': you took this country to war with '+c.name+'. I will not pretend it was unavoidable.'}],
  for:[-8,function(c){return 'Day '+c.d+': war with '+c.name+'. Every envoy I had in that capital is now looking for a new posting.'}],
  fin:[-6,function(c){return 'War on day '+c.d+'. You have just made the budget a guess.'}]}},
 war_won:{who:{
  gen:[12,function(c){return 'We won at '+c.name+' on day '+c.d+'. The officers will remember who gave the order and who paid for the shells.'}],
  party:[6,function(c){return 'The victory at '+c.name+' on day '+c.d+' is the best week this party has had in years.'}],
  opp:[-4,function(c){return 'You won at '+c.name+'. I will not cheer, and I will count what it cost.'}]}},
 war_lost:{who:{
  gen:[-14,function(c){return 'We lost at '+c.name+' on day '+c.d+'. I gave you the numbers before you ordered it. The men who did not come back were mine.'}],
  party:[-6,function(c){return 'The defeat at '+c.name+' on day '+c.d+' will be on every ballot paper at the next election.'}],
  opp:[-6,function(c){return 'You lost men at '+c.name+' on day '+c.d+'. I asked you not to. That is now part of the record.'}]}},
 pact_signed:{who:{
  for:[9,function(c){return 'The pact with '+c.name+' on day '+c.d+'. I will hold you to it, because they will.'}],
  gen:[-3,function(c){return 'A pact with '+c.name+' on day '+c.d+'. It buys quiet, not safety.'}],
  opp:[2,function(c){return 'You signed with '+c.name+' on day '+c.d+'. Paper is cheaper than soldiers. I can live with it.'}]}},
 alliance_signed:{who:{
  for:[10,function(c){return 'The alliance with '+c.name+' on day '+c.d+'. Our word is worth something again.'}],
  gen:[2,function(c){return 'An ally on day '+c.d+'. Useful, if they actually march.'}],
  opp:[-3,function(c){return 'You tied us to '+c.name+' on day '+c.d+'. Their wars are now ours.'}]}},
 trade_signed:{who:{
  for:[7,function(c){return 'The trade agreement with '+c.name+' on day '+c.d+'. Quiet work, and it will outlast most speeches.'}],
  fin:[5,function(c){return 'A new trade line with '+c.name+' on day '+c.d+'. That is revenue I can count.'}],
  party:[2,function(c){return 'The deal with '+c.name+' on day '+c.d+' gives the districts something to talk about.'}]}},
 media_restricted:{who:{
  spy:[8,function(c){return 'You closed the room on day '+c.d+'. My service can work again.'}],
  opp:[-12,function(c){return 'Day '+c.d+': you narrowed the press. You did not narrow what people already know.'}],
  party:[3,function(c){return 'A quieter press on day '+c.d+'. The party will not complain.'}]}},
 media_freed:{who:{
  opp:[9,function(c){return 'You opened the press on day '+c.d+'. I will use it, and I will be fair about the day you did it.'}],
  spy:[-8,function(c){return 'An open press on day '+c.d+'. My officers will spend the year chasing leaks instead of networks.'}],
  party:[-3,function(c){return 'You let them all talk on day '+c.d+'. The districts hear every word.'}]}},
 arrests:{who:{
  spy:[9,function(c){return 'The arrests on day '+c.d+'. The service was not idle that night.'}],
  opp:[-14,function(c){return 'Day '+c.d+': you arrested people who had not been charged. I will be the one who visits them.'}],
  for:[-3,function(c){return 'The arrests on day '+c.d+'. Two embassies asked me about them before lunch.'}]}},
 subsidy_cut:{who:{
  fin:[9,function(c){return 'You ended the subsidy on day '+c.d+'. The books breathe. The kitchen does not.'}],
  opp:[-12,function(c){return 'Day '+c.d+': bread went up so a line in the budget could come down.'}],
  party:[-6,function(c){return 'The subsidy went on day '+c.d+', and the districts took the calls, not the ministry.'}]}},
 subsidy_restored:{who:{
  opp:[8,function(c){return 'You put the subsidy back on day '+c.d+'. I said you would have to.'}],
  fin:[-8,function(c){return 'You restored the subsidy on day '+c.d+'. Somebody has to find that money, and it is me.'}],
  party:[4,function(c){return 'The subsidy is back. The districts will remember which week it came back.'}]}},
 army_cut:{who:{
  gen:[-12,function(c){return 'Day '+c.d+': the army lost '+c.diff+' men on paper. Every officer will hear it from the barracks before they hear it from me.'}],
  fin:[6,function(c){return 'The army shrank on day '+c.d+'. I will not pretend the saving is unwelcome.'}],
  opp:[3,function(c){return 'You cut the army on day '+c.d+'. I would rather pay a teacher than a colonel, so I will defend you on this one.'}]}},
 army_built:{who:{
  gen:[8,function(c){return 'The army grew by '+c.diff+' on day '+c.d+'. The staff noticed before I told them.'}],
  fin:[-6,function(c){return 'You added '+c.diff+' men on day '+c.d+'. That is a bill every month until they retire.'}],
  opp:[-4,function(c){return 'More soldiers on day '+c.d+'. I will ask what the schools did to deserve second place.'}]}},
 loan_taken:{who:{
  fin:[-7,function(c){return 'You took a loan on day '+c.d+' and I read about it in the ledger, not in a briefing.'}],
  opp:[-5,function(c){return 'Day '+c.d+': another loan. You are borrowing against people who cannot vote yet.'}]}},
 conscription_on:{who:{
  gen:[8,function(c){return 'Conscription on day '+c.d+'. The line will be full by winter.'}],
  opp:[-9,function(c){return 'Day '+c.d+': you took the nineteen year olds. Their mothers will remember it longer than you will.'}],
  fin:[3,function(c){return 'Conscription on day '+c.d+'. Cheaper than the professional army you keep talking about.'}]}},
 conscription_off:{who:{
  gen:[-8,function(c){return 'You ended conscription on day '+c.d+'. The line will be short and I will be blamed for it.'}],
  opp:[7,function(c){return 'You let the students stay at their desks on day '+c.d+'. That was right, and I will say so.'}],
  fin:[-3,function(c){return 'No conscription from day '+c.d+'. Now pay for the soldiers you still need.'}]}},
 snub:{who:{
  for:[-11,function(c){return c.name+' wrote to you and never got an answer. I had to explain our silence in their capital.'}],
  party:[-3,function(c){return c.name+' is still waiting for an answer from day '+c.d+'. Their friends in the chamber asked me about it.'}],
  opp:[3,function(c){return 'You left '+c.name+' waiting from day '+c.d+'. Careless, and I will take the seat it costs you.'}]}},
 refused_leader:{who:{
  for:[-7,function(c){return 'You refused '+c.name+' on day '+c.d+'. I will manage it. Do not make it a habit.'}],
  opp:[2,function(c){return 'You told '+c.name+' no on day '+c.d+'. For once, I agree with the instinct.'}]}},
 minister_sacked:{who:{
  party:[-7,function(c){return 'You cleared out a minister on day '+c.d+' and called it reform. The party found out from the news.'}],
  opp:[2,function(c){return 'A minister fell on day '+c.d+'. I will ask who replaces him before I say anything kind.'}]}}};

function memAdd(f,n,c){
 const A=ACTS[n]&&ACTS[n].who[f.k];if(!A)return null;
 const t=tidy(A[1](c||{}));const v=A[0];
 const sh=A[2]?String(typeof A[2]==='function'?A[2](c||{}):A[2]):'';
 f.acts=f.acts||[];
 f.acts.unshift({d:(c&&c.d)||S.day||0,n:n,t:t,s:sh,v:v});
 if(f.acts.length>14)f.acts.pop();
 f.loy=clamp(f.loy+v,0,100);
 return {t:t,v:v};
}
function memAll(f){
 const a=(f.mem||[]).map(function(x){return {d:x.d,t:tidy(x.t),v:x.v,src:'d'}})
  .concat((f.acts||[]).map(function(x){return {d:x.d,t:tidy(x.t),s:x.s||'',v:x.v,src:'a'}}));
 a.sort(function(x,y){return y.d-x.d});
 return a;
}
/* the one line the list shows: the heaviest memory that figure carries, newest if two weigh the same */
function keyMem(f){
 const a=memAll(f);if(!a.length)return null;
 return a.slice().sort(function(x,y){return (Math.abs(y.v)-Math.abs(x.v))||(y.d-x.d)})[0];
}

/* ---------- 4. the daily watch: what actually changed in the systems ---------- */
function ST(){return P3.sub('p97',{v:1,snap:null,pend:null,lastDemand:-999,prom:{}})}
function snap(){
 const o={};
 try{o.taxr=S.taxr||20}catch(e){}
 try{o.debt=Math.round(ex().debt||0)}catch(e){}
 try{o.media=Math.round(g16().media)}catch(e){}
 try{o.subs=!!(g16().laws&&g16().laws.subs)}catch(e){}
 try{o.consc=!!S.conscr}catch(e){}
 try{o.army=Math.round((CD[MY]||{}).army||0)}catch(e){}
 try{o.loans=(S.loans||[]).length}catch(e){}
 try{o.wars=(W().r||[]).filter(function(r){return r.kind==='war'&&(r.a===MY||r.b===MY)}).map(function(r){return r.a===MY?r.b:r.a}).sort().join(',')}catch(e){}
 try{o.pacts=Object.keys(S.fl||{}).filter(function(i){return i!==MY&&S.fl[i].pact}).sort().join(',')}catch(e){}
 try{o.alli=Object.keys(S.fl||{}).filter(function(i){return i!==MY&&S.fl[i].alliance}).sort().join(',')}catch(e){}
 try{o.trade=Object.keys(S.fl||{}).filter(function(i){return i!==MY&&S.fl[i].trade}).sort().join(',')}catch(e){}
 try{o.warlast=(S.war&&S.war.last)?(S.war.last.iso+'@'+(S.war.last.day||0)+'@'+(S.war.last.win?1:0)):''}catch(e){}
 try{o.pend=(function(){const A=lt22();return A&&A.pend?(A.pend.iso+':'+A.pend.type+':'+A.pend.d0):''})()}catch(e){}
 return o;
}
function added(a,b){a=a||'';b=b||'';const A=a?a.split(','):[],B=b?b.split(','):[];return B.filter(function(x){return A.indexOf(x)<0})}
function cname(iso){try{return CD[iso].name}catch(e){return 'that country'}}
function watch(){
 if(!CFG.acts)return;
 const st=ST(),cur=snap(),p=st.snap;
 st.snap=cur;
 st.prom=st.prom||{};
 if(!p)return;
 const d=S.day||0,every=function(n,c){all().forEach(function(f){memAdd(f,n,c)})};
 if(cur.taxr!==p.taxr){const c={d:d,from:p.taxr,to:cur.taxr,diff:cur.taxr-p.taxr};every(cur.taxr>p.taxr?'tax_up':'tax_down',c)}
 if(cur.debt!==undefined&&p.debt!==undefined&&Math.abs(cur.debt-p.debt)>=Math.max(1,unit()*.5)){
  const c={d:d,diff:Math.abs(cur.debt-p.debt)};every(cur.debt>p.debt?'debt_up':'debt_down',c)}
 added(p.wars,cur.wars).forEach(function(iso){every('war_declared',{d:d,name:cname(iso)})});
 if(cur.warlast&&cur.warlast!==p.warlast){const w=(S.war&&S.war.last)||{};every(w.win?'war_won':'war_lost',{d:d,name:cname(w.iso)})}
 added(p.pacts,cur.pacts).forEach(function(iso){every('pact_signed',{d:d,name:cname(iso)})});
 added(p.alli,cur.alli).forEach(function(iso){every('alliance_signed',{d:d,name:cname(iso)})});
 added(p.trade,cur.trade).forEach(function(iso){every('trade_signed',{d:d,name:cname(iso)})});
 if(cur.media!==undefined&&p.media!==undefined&&Math.abs(cur.media-p.media)>=10){
  every(cur.media<p.media?'media_restricted':'media_freed',{d:d,diff:Math.abs(cur.media-p.media)})}
 if(cur.subs!==undefined&&p.subs!==undefined&&cur.subs!==p.subs)every(cur.subs?'subsidy_restored':'subsidy_cut',{d:d});
 if(cur.consc!==undefined&&p.consc!==undefined&&cur.consc!==p.consc)every(cur.consc?'conscription_on':'conscription_off',{d:d});
 if(cur.army&&p.army&&Math.abs(cur.army-p.army)>p.army*.05){
  every(cur.army>p.army?'army_built':'army_cut',{d:d,diff:money(Math.abs(cur.army-p.army))})}
 if(cur.loans>p.loans)every('loan_taken',{d:d});
 if(p.pend&&!cur.pend&&!answeredToday(p.pend))every('snub',{d:d,name:cname(p.pend.split(':')[0])});
 breakPromises();
}
function answeredToday(sig){
 const q=sig.split(':'),iso=q[0],d0=+q[2];
 try{const L=(S.mem22&&S.mem22[iso])||[];return L.some(function(x){return x.d>=d0&&x.d<=S.day})}catch(e){return false}
}
/* a promise the campaign had you make, and an act that broke it */
const PROMISE={tone_bread:{t:'work and bread',break:['subsidy_cut','tax_up'],who:['party','opp']},
 tone_law:{t:'law and unity',break:['arrests','media_restricted'],who:['opp','party']},
 tone_iron:{t:'order above everything',break:['media_freed','subsidy_restored'],who:['gen','party']}};
const ACTWORD={subsidy_cut:'the subsidy cut',tax_up:'the tax rise',arrests:'the arrests',media_restricted:'the press order',media_freed:'the day the press order came off',subsidy_restored:'the subsidy you put back'};
/* each of them says it differently: the party hears it at the doors, the opposition hears it as a
   speech it can quote, the general hears it as an order he had to execute */
const BROKEN={
 party:function(d0,d,aw,t){return 'On day '+d0+' I asked every district to vote for '+t+'. On day '+d+' you signed '+aw+'. They will ask me about it at every door and I will not have an answer.'},
 opp:function(d0,d,aw,t){return 'You campaigned on '+t+' on day '+d0+'. On day '+d+' you signed '+aw+'. I will not let anyone forget which of those two days came second.'},
 gen:function(d0,d,aw,t){return 'You promised '+t+' on day '+d0+'. On day '+d+' you signed '+aw+'. My officers do not read manifestos. They read orders, and they read this one.'}
};
function breakPromises(){
 const st=ST(),fl=S.fl10||{};
 Object.keys(PROMISE).forEach(function(k){
  const d0=fl[k];if(!d0)return;
  const P=PROMISE[k];
  P.break.forEach(function(act){
   const key=k+'>'+act;if(st.prom[key])return;
   const hit=(fig('party').acts||[]).concat(fig('opp').acts||[],fig('gen').acts||[]).some(function(x){return x.n===act&&x.d>=d0});
   if(!hit)return;
   st.prom[key]=S.day;
   P.who.forEach(function(wk){
    const f=fig(wk);if(!f)return;
    const line=(BROKEN[wk]||BROKEN.opp)(d0,S.day,ACTWORD[act]||'the opposite',P.t);
    f.acts=f.acts||[];f.acts.unshift({d:S.day,n:'broken_'+k,t:line,v:-10});if(f.acts.length>14)f.acts.pop();
    f.loy=clamp(f.loy-10,0,100);
    P3.inbox('politics',f.n+': your promise',line,null,ROLES[wk]);
   });
  });
 });
}

/* ---------- 5. the demand: what they want, in their words, with its price ---------- */
function topPartners(n){
 try{const I=ident9()||{};return (I.near||[]).slice(0,n).map(function(x){return x.iso}).filter(function(i){return i&&CD[i]})}catch(e){return []}
}
const DEMAND={
 gen:{cat:'military',ask:'Restore the defence line',
  want:function(){return 'Put the defence ministry back to '+(Math.min(10,((S.min&&S.min.def)||1)+1))+' and pay the officers what the barracks costs.'},
  cost:function(){return {coins:Math.round(unit()*2)}},
  eff:function(){return 'Defence spending rises one level; the army gains strength and the general stays.'},
  grant:function(){S.min.def=Math.min(10,((S.min.def||1)+1));try{w47().loy=Math.min(100,w47().loy+3)}catch(e){}},
  gain:16,lose:14,loseWhat:'the army loses two points of loyalty',
 refuse:function(){try{w47().loy=Math.max(0,w47().loy-2)}catch(e){}try{p410().cor=Math.min(100,p410().cor+1)}catch(e){}},
 voice:function(m){return 'I have signed every order you gave me. Now sign one of mine: '+this.want()}},
 fin:{cat:'economy',ask:'Publish the books',
  want:function(){return 'Publish the full accounts, including the lines you have been keeping out of them.'},
  cost:function(){return {appr:-1}},
  eff:function(){return 'Corruption falls and the treasury becomes explainable; the country reads bad news in one morning.'},
  grant:function(){try{p410().cor=Math.max(0,p410().cor-3)}catch(e){}S.appr=Math.max(0,(S.appr||50)-1)},
  gain:15,lose:12,loseWhat:'the audit stays buried and so does ~his~ signature',
 refuse:function(){try{p410().cor=Math.min(100,p410().cor+1)}catch(e){}},
  voice:function(m){return 'I cannot defend a budget I did not see. Publish it, or find a minister who will sign blind.'}},
 spy:{cat:'politics',ask:'Close the archive',
  want:function(){return 'Seal the archive again and stop the briefings that name my officers.'},
  cost:function(){return {appr:-1}},
  eff:function(){return 'The service goes quiet and the leaks stop; the press loses its best source and says so.'},
  grant:function(){(S.fl10||(S.fl10={})).archive_sealed=S.day;S.appr=Math.max(0,(S.appr||50)-1)},
  gain:15,lose:14,loseWhat:'~his~ officers start talking to people you cannot see',
 refuse:function(){try{p410().cor=Math.min(100,p410().cor+2)}catch(e){}},
  voice:function(m){return 'Two of my officers were named last month. Seal the archive and I will answer your telephone again.'}},
 party:{cat:'politics',ask:'Fund the districts',
  want:function(){return 'Send the districts the money they were promised before the last vote.'},
  cost:function(){return {coins:Math.max(2000,Math.round((S.coins||0)*.03))}},
  eff:function(){return 'Public mood rises one point and the branches are back on the doors; the opposition gains two points and calls it buying the next election.'},
  grant:function(){S.appr=Math.min(100,(S.appr||50)+1);S.opp=Math.min(75,(S.opp||45)+2)},
  gain:16,lose:15,loseWhat:'the branches stop answering the ministry',
 refuse:function(){try{p410().cor=Math.min(100,p410().cor+1)}catch(e){}},
  voice:function(m){return 'You asked the districts for votes and they gave them. They are asking for the money now, and I am asking you.'}},
 for:{cat:'diplomacy',ask:'Restore the aid line',
  want:function(){return 'Put the aid line back and let me keep the promises I made in '+topPartners(3).map(cname).join(', ')+'.'},
  cost:function(){return {coins:Math.max(2000,Math.round((S.coins||0)*.02))}},
  eff:function(){return 'Relations with '+topPartners(3).map(cname).join(', ')+' rise five points each and your word holds.'},
  grant:function(){topPartners(3).forEach(function(iso){try{relEv22(iso,5)}catch(e){}})},
  gain:14,lose:12,loseWhat:'two capitals stop taking ~his~ calls',
 refuse:function(){try{p410().cor=Math.min(100,p410().cor+1)}catch(e){}},
  voice:function(m){return 'I have three capitals asking whether this government still keeps its word. I would like to answer them.'}},
 opp:{cat:'politics',ask:'Release the detainees',
  want:function(){return 'Release the people held without charge and let the courts do their work.'},
  cost:function(){return {appr:-1}},
  eff:function(){return 'The street calms and the opposition works with you; the party and the army both dislike it.'},
  grant:function(){S.appr=Math.min(100,(S.appr||50)+2);try{w47().loy=Math.max(0,w47().loy-2)}catch(e){};const p=fig('party');p.loy=clamp(p.loy-8,0,100)},
  gain:18,lose:16,loseWhat:'~he~ takes the case to the street and the seats follow',
 refuse:function(){S.opp=Math.min(75,(S.opp||45)+2);try{p410().cor=Math.min(100,p410().cor+1)}catch(e){}},
  voice:function(m){return 'There are people in your prisons who have not been charged. I am asking you, before I start naming them from a platform.'}}};

function grievance(f){
 const a=(f.acts||[]).filter(function(x){return x.v<0&&S.day-x.d<=90});
 const m=(f.mem||[]).filter(function(x){return x.v<0&&S.day-x.d<=90});
 const all_=a.concat(m).sort(function(x,y){return y.d-x.d});
 return all_[0]||null;
}
function demandOpen(){return KEYS.map(fig).filter(function(f){return f.dem&&f.dem.open})[0]||null}
/* the letter is not one form with six names on it: the general sends an order, the finance minister
   sends a memorandum, the spymaster sends a note, the party chairman forwards a grievance, the foreign
   minister sends a briefing and the opposition leader writes something he intends to read out loud. */
const FRAME={
 gen:{memLab:'The staff file says',body:function(f,D,mem,cost){
  return '<p class="pt" style="font-size:10.5px;letter-spacing:.08em;opacity:.7">FROM THE GENERAL STAFF &middot; TO THE PRESIDENT</p>'
   +'<p class="pt" style="font-size:12px">'+D.voice()+'</p>'
   +'<p class="pt" style="font-size:12px"><b>Order to be signed:</b> '+D.want()+'</p>'
   +mem
   +'<p class="pt" style="font-size:12px"><b>The price:</b> '+cost+'. <b>What it buys:</b> '+D.eff()+'</p>'
   +'<p class="pt" style="font-size:12px">Sign it and the line holds. Refuse and '+D.loseWhat+'.</p>'}},
 fin:{memLab:'Against the record',body:function(f,D,mem,cost){
  return '<p class="pt" style="font-size:10.5px;letter-spacing:.08em;opacity:.7">MEMORANDUM &middot; MINISTRY OF FINANCE</p>'
   +'<p class="pt" style="font-size:12px"><b>Item one.</b> '+D.want()+'</p>'
   +'<p class="pt" style="font-size:12px">'+D.voice()+'</p>'
   +mem
   +'<p class="pt" style="font-size:12px"><b>Cost:</b> '+cost+'. <b>Effect:</b> '+D.eff()+'</p>'
   +'<p class="pt" style="font-size:12px">I will have it done before the week is out. If you refuse, '+D.loseWhat+', and the next memorandum will be shorter than this one.</p>'}},
 spy:{memLab:'You will remember',body:function(f,D,mem,cost){
  return '<p class="pt" style="font-size:12px">A note, not a letter. It will not be filed.</p>'
   +'<p class="pt" style="font-size:12px">'+D.want()+'</p>'
   +mem
   +'<p class="pt" style="font-size:12px"><b>What it will cost:</b> '+cost+'. <b>What comes of it:</b> '+D.eff()+'</p>'
   +'<p class="pt" style="font-size:12px">Nothing else is written down. Refuse and '+D.loseWhat+'.</p>'}},
 party:{memLab:'The districts have not forgotten',body:function(f,D,mem,cost){
  return '<p class="pt" style="font-size:12px">The branches have written to me twice this month. I am forwarding what they are asking for instead of answering it myself.</p>'
   +'<p class="pt" style="font-size:12px"><b>What they are asking for:</b> '+D.want()+'</p>'
   +mem
   +'<p class="pt" style="font-size:12px"><b>What it takes:</b> '+cost+'. <b>What they will do for you again:</b> '+D.eff()+'</p>'
   +'<p class="pt" style="font-size:12px">Grant it and the doors open on Monday. Refuse and '+D.loseWhat+'.</p>'}},
 for:{memLab:'Background',body:function(f,D,mem,cost){
  return '<p class="pt" style="font-size:10.5px;letter-spacing:.08em;opacity:.7">BRIEFING &middot; FOREIGN MINISTRY</p>'
   +'<p class="pt" style="font-size:12px"><b>The ask:</b> '+D.want()+'</p>'
   +mem
   +'<p class="pt" style="font-size:12px">'+D.voice()+'</p>'
   +'<p class="pt" style="font-size:12px"><b>Cost:</b> '+cost+'. <b>If granted:</b> '+D.eff()+'</p>'
   +'<p class="pt" style="font-size:12px">The capitals are waiting for an answer. I would rather send them this one than a denial. Refuse and '+D.loseWhat+'.</p>'}},
 opp:{memLab:'You will remember',body:function(f,D,mem,cost){
  return '<p class="pt" style="font-size:12px">I am putting this in writing because I intend to say it out loud.</p>'
   +'<p class="pt" style="font-size:12px"><b>What I am asking for:</b> '+D.want()+'</p>'
   +mem
   +'<p class="pt" style="font-size:12px"><b>What it would cost you:</b> '+cost+'. <b>What it would change:</b> '+D.eff()+'</p>'
   +'<p class="pt" style="font-size:12px">Grant it and I will say in public that you listened. Refuse and '+D.loseWhat+'.</p>'}}};
function letterBody(f,D,g){
 const k=f.k,st=stance(k),cost=D.cost();
 const costTxt=cost.coins?money(cost.coins)+' coins':'one point of public mood';
 const mem=g?'<p class="pt" style="font-size:12px"><b>'+(FRAME[k]?FRAME[k].memLab:'What ~he~ remembers')+':</b> '+(g.d>0?'day '+g.d+', '+low(tidy(g.t)):'the day you took office, '+low(tidy(g.t)))+'</p>':'';
 const head='<div style="display:flex;gap:8px;align-items:flex-start">'+portrait(k,54)
  +'<div style="min-width:0"><div style="font-size:13px;font-weight:700">'+f.n+'</div>'
  +'<div style="font-size:11px;opacity:.85">'+ROLES[k]+' &middot; <b style="color:'+STANCE_COL[st]+'">'+STANCE[st]+'</b></div></div></div>';
 const body=(FRAME[k]||FRAME.opp).body(f,D,V(k,mem),costTxt);
 const vh=window.innerHeight||700, mh=Math.round(vh*(vh<620?.36:.5));
 const pane='<div class="p97let" style="max-height:'+mh+'px;overflow-y:auto;-webkit-overflow-scrolling:touch;box-shadow:inset 0 -16px 12px -14px rgba(60,40,10,.65);padding-right:2px">'+body+'</div>';
 const pin='<div class="p97pin"><div class="btn gold" style="font-size:12px;min-height:38px;display:flex;align-items:center;justify-content:center" onclick="P3CH2.letter(\''+k+'\')">Answer this letter</div></div>';
 return V(k,head+pane+pin);
}
function fireDemand(f){
 const D=DEMAND[f.k];if(!D)return false;
 const g=grievance(f);if(!g)return false;
 const st=ST();st.lastDemand=S.day||0;
 const id='p97d'+f.k+'_'+(S.day||0);
 f.dem={id:id,day:S.day||0,open:1,mem:g.t};
 const before=STANCE[stance(f.k)];
 const cost=D.cost(),costTxt=cost.coins?money(cost.coins)+' coins':'one point of public mood';
 const body=letterBody(f,D,g);
 try{inbox10({cat:D.cat,title:f.n+' asks: '+D.ask,from:ROLES[f.k],chd:id,chk:f.k,body:body})}catch(e){}
 try{wnews(f.n+' has asked the president for '+D.ask.toLowerCase()+'.')}catch(e){}
 return true;
}

/* the letter card: the mail carries the words, this carries the decision, and it is laid out by the
   same dialog every other screen uses, so the answer is on screen at 390 and at 844 without scrolling */
function openLetter(k){
 const f=fig(k),D=DEMAND[k];if(!f||!D)return;
 if(!f.dem||!f.dem.open){try{toast('That letter has been answered')}catch(e){}return}
 const g=grievance(f),cost=D.cost();
 const costTxt=cost.coins?money(cost.coins)+' coins':'one point of public mood';
 const mem=g?'<p class="pt" style="font-size:12px"><b>'+(FRAME[k]?FRAME[k].memLab:'What ~he~ remembers')+':</b> '+(g.d>0?'day '+g.d+', '+low(tidy(g.t)):'the day you took office, '+low(tidy(g.t)))+'</p>':'';
 let h='<div style="display:flex;gap:9px;align-items:flex-start">'+portrait(k,56)
  +'<div style="min-width:0"><div style="font-size:13px;font-weight:700">'+f.n+'</div>'
  +'<div style="font-size:11px;opacity:.85">'+ROLES[k]+' &middot; <b style="color:'+STANCE_COL[stance(k)]+'">'+STANCE[stance(k)]+'</b></div></div></div>';
 h+='<p class="pt" style="font-size:12px;margin-top:4px"><i>'+D.voice()+'</i></p>';
 h+='<p class="pt" style="font-size:12px"><b>What '+V(k,'~he~')+' is asking for:</b> '+D.want()+'</p>';
 h+=V(k,mem);
 const LB=({gen:{c:'The price',e:'What it buys'},fin:{c:'Cost',e:'Effect'},spy:{c:'What it will cost',e:'What comes of it'},party:{c:'What it takes',e:'What they will do for you again'},for:{c:'Cost',e:'If granted'},opp:{c:'What it would cost you',e:'What it would change'}})[k]||{c:'What it costs you',e:'What it changes'};
 h+='<p class="pt" style="font-size:12px"><b>'+LB.c+':</b> '+costTxt+'. <b>'+LB.e+':</b> '+D.eff()+'</p>';
 h+='<p class="pt" style="font-size:12px">Grant it and '+V(k,'~he~')+' stays at your side. Refuse and '+V(k,D.loseWhat)+', and corruption rises a point.</p>';
 const foot='<div class="mfoot" style="flex-wrap:nowrap;gap:8px">'
  +'<div class="btn green" style="flex:1;font-size:12px;min-height:38px;display:flex;align-items:center;justify-content:center" onclick="P3CH2.answer(\''+k+'\',1)">Grant it</div>'
  +'<div class="btn red" style="flex:1;font-size:12px;min-height:38px;display:flex;align-items:center;justify-content:center" onclick="P3CH2.answer(\''+k+'\',0)">Refuse</div>'
  +'<div class="btn" style="flex:0 0 auto;font-size:12px;min-height:38px;display:flex;align-items:center;justify-content:center" onclick="closeModal()">Later</div></div>';
 const wrap='<div class="bn"><span>'+f.n+' asks: '+D.ask+'</span></div>'
  +'<div class="ibody" style="flex-direction:column;overflow:auto;max-height:calc(100% - 96px)"><div class="itext" style="max-height:none;overflow:visible">'+V(k,h)+'</div></div>'+foot;
 try{fmodal(mdl(wrap,'min(560px,calc(100% - 16px))'))}catch(e){}
}
function answer(k,grant){
 const f=fig(k),D=DEMAND[k];if(!f||!D||!f.dem||!f.dem.open)return;
 const cost=D.cost();
 if(grant&&cost.coins&&(S.coins||0)<cost.coins){try{toast('Not enough coins ('+money(cost.coins)+' needed)')}catch(e){}return}
 if(grant&&cost.coins)S.coins-=cost.coins;
 const before=STANCE[stance(k)];
 if(grant){try{D.grant()}catch(e){}f.loy=clamp(f.loy+D.gain,0,100)}
 else{try{D.refuse()}catch(e){}f.loy=clamp(f.loy-D.lose,0,100)}
 const after=STANCE[stance(k)];
 const out=grant
  ?'<p class="pt" style="font-size:12px"><b>You granted it '+((S.day||0)>0?'on day '+S.day:'on the day you took office')+'.</b> '+D.eff()+' '+V(k,'~He~')+' is <b>'+after+'</b> now, and '+V(k,'~he~')+' knows who paid.</p><p class="pt" style="font-size:12px"><i>'+grantLine(k)+'</i></p>'
  :'<p class="pt" style="font-size:12px"><b>You refused '+((S.day||0)>0?'on day '+S.day:'on the day you took office')+'.</b> '+cap(V(k,D.loseWhat))+', and corruption rises a point. '+V(k,'~He~')+' is <b>'+after+'</b> now.</p><p class="pt" style="font-size:12px"><i>'+refuseLine(k)+'</i></p>';
 f.dem.open=0;f.dem.answer=grant?'granted':'refused';f.dem.ad=S.day||0;
 try{wnews(f.n+(grant?' got what '+V(k,'~he~')+' asked for.':' was refused.'))}catch(e){}
 const m=(S.inbox10||[]).find(function(x){return x.chd===f.dem.id});
 if(m){m.body='<div style="display:flex;gap:8px;align-items:flex-start">'+portrait(k,54)+'<div><div style="font-size:13px;font-weight:700">'+f.n+'</div><div style="font-size:11px;opacity:.85">'+ROLES[k]+' &middot; <b style="color:'+STANCE_COL[after]+'">'+after+'</b></div></div></div>'+out;m.read=1}
 updHUD();
 try{if(m)mailOpen10((S.inbox10||[]).indexOf(m));else closeModal()}catch(e){}
}
const GRANT_LINE={gen:'Then the line holds, and so do I.',fin:'The books will be open before the week is out.',spy:'You will not hear from my officers again unless it matters.',party:'The districts will be knocking on doors by Monday.',for:'I will cable the three capitals tonight.',opp:'I will say in public that you listened. I mean it.'};
const REFUSE_LINE={gen:'Then the barracks will hear it before I do.',fin:'I will sign it. I will not defend it.',spy:'As you wish. Some files will be slower now.',party:'The branches will remember this longer than you will.',for:'I will tell them something. It will not be the truth.',opp:'Then I will see you on the platform.'};
function grantLine(k){return GRANT_LINE[k]||''}
function refuseLine(k){return REFUSE_LINE[k]||''}

/* ---------- 6. they refuse to do their job ---------- */
function overToday(f){return f.over===S.day}
function allow(k,what,next){
 if(!CFG.refuse){next();return true}
 const f=fig(k);
 if(f.loy>=DOUBT||overToday(f)){next();return true}
 f.refN=(f.refN||0)+1;f.refD=S.day||0;
 showRefuse(f,what,next);
 return false;
}
function showRefuse(f,what,next){
 const g=grievance(f),st=stance(f.k);
 let h='<div class="bn"><span>'+ROLES[f.k]+' will not do it</span></div><div style="padding:8px 10px;max-height:calc(100% - 96px);overflow:auto">';
 h+='<div style="display:flex;gap:9px;align-items:flex-start">'+portrait(f.k,64)
  +'<div style="min-width:0"><div style="font-size:13px;font-weight:700">'+f.n+'</div>'
  +'<div style="font-size:11px;opacity:.85">'+ROLES[f.k]+' &middot; <b style="color:'+STANCE_COL[st]+'">'+STANCE[st]+'</b> &middot; loyalty '+Math.round(f.loy)+'</div>'
  +'<div style="font-size:12px;margin-top:3px"><i>'+stanceLine(f.k)+'</i></div></div></div>';
 h+='<p class="pt" style="font-size:12px;margin-top:6px"><b>What you asked:</b> '+what+'. <b>What '+V(f.k,'~he~')+' says:</b> not while things stand as they do.</p>';
 if(g)h+='<p class="pt" style="font-size:12px"><b>What '+V(f.k,'~he~')+' remembers:</b> day '+g.d+', '+tidy(g.t)+'</p>';
 h+='<p class="pt" style="font-size:12px"><b>Your choices:</b> overrule '+V(f.k,'~him~')+' and '+V(f.k,'~he~')+' signs, at a cost of 10 loyalty and 1 point of public mood; or leave it and nothing happens. Granting '+V(f.k,'~his~')+' letter, or replacing '+V(f.k,'~him~')+', is the way back.</p>';
 h+='<div style="display:flex;gap:6px;margin-top:6px"><div class="btn gold" style="flex:1;font-size:12px;min-height:36px" onclick="P3CH2.overrule(\''+f.k+'\')">Overrule '+V(f.k,'~him~')+'</div><div class="btn green" style="flex:1;font-size:12px" onclick="closeModal()">Leave it</div></div></div>';
 f.pendingNext=next;
 try{fmodal(mdl(h,'min(520px,calc(100% - 16px))'))}catch(e){}
}
function overrule(k){
 const f=fig(k),next=f.pendingNext;f.pendingNext=null;
 f.loy=clamp(f.loy-10,0,100);f.over=S.day||0;
 S.appr=Math.max(0,(S.appr||50)-1);
 try{wnews('The president overruled the '+ROLES[k].toLowerCase()+'.')}catch(e){}
 try{closeModal()}catch(e){}
 if(k==='for')try{releaseHeld()}catch(e){}
 if(typeof next==='function')try{next()}catch(e){window.__p97err=(window.__p97err||[]).concat(String(e&&e.message||e))}
 updHUD();
}

/* ---------- 7. hooks into the systems that already exist ---------- */
function wrap1(name,fn){
 const o=window[name];if(typeof o!=='function')return false;
 window[name]=function(){return fn.call(this,o,arguments)};
 return true;
}
wrap1('openAttack',function(o,a){
 allow('gen','sign the order to attack '+cname(a[0]),function(){o.apply(null,a);signAttack()});
});
function signAttack(){
 try{const box=document.querySelector('.atk');if(!box)return;
  const f=fig('gen'),st=stance('gen');
  /* REPLACE, not guard. This function is called from the screen's own render now as well as from the moment an
     order is signed, so more than one call can land on one screen; a guard that returned early when a line
     already existed would also be wrong for a different reason - the signer changes when a general is refused,
     replaced or reshuffled, and a guard would leave the old name on screen next to a new signer. Every call
     removes what is there and draws the line for whoever signs now. */
  [].slice.call(box.querySelectorAll('.p97sign')).forEach(function(x){if(x.parentNode)x.parentNode.removeChild(x)});
  const d=document.createElement('div');d.className='p97sign';
  /* One line, 20px, not two 69px chips: ref01 has no signed line at all, but this one is not decoration. allow()
     below refuses an order from a general whose loyalty is under DOUBT, and the only way out is an overrule that
     costs 10 loyalty and 1 public mood. The line keeps the signer and the stance on screen - that is the whole of
     what the player needs to see the refusal coming - and the loyalty figure, the threshold and the cost of an
     overrule are in the tooltip rather than on the screen. */
  d.style.cssText='display:flex;gap:6px;align-items:center;padding:2px 8px;margin:0;height:20px;box-sizing:border-box;border-bottom:1px solid rgba(120,90,30,.3)';
  d.title='Loyalty '+Math.round(f.loy)+'. A signer below the confidence threshold refuses the order; overruling costs 10 loyalty and 1 public mood.';
  d.innerHTML=portrait('gen',16)+'<div style="min-width:0;font-size:11px;line-height:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis"><b>Signed: '+f.n+'</b> &middot; <span style="color:'+STANCE_COL[st]+';font-weight:700">'+STANCE[st]+'</span></div>';
  const hd=box.querySelector('.ahd');
  if(hd&&hd.parentNode)hd.parentNode.insertBefore(d,hd.nextSibling);else box.insertBefore(d,box.firstChild);
 }catch(e){}
}
wrap1('borrow',function(o,a){allow('fin','sign a loan of '+money(a[0])+' coins',function(){o.apply(null,a)})});
wrap1('law16',function(o,a){const L=(window.LAWS||[]).find(function(x){return x.k===a[0]});
 allow('party','carry '+(L?L.n:'this law')+' through the chamber',function(){o.apply(null,a)})});

/* the foreign ministry holds the post while it is angry: nothing is lost, everything is late */
const CHOICE={offer:1,request:1,proposal:1,ultimatum:1,warning:1};
let ORIG_LS=null;
wrap1('ltSend22',function(o,a){
 ORIG_LS=o;
 const iso=a[0],type=a[1],d=a[2],f=fig('for');
 if(CFG.refuse&&CHOICE[type]&&f.loy<DOUBT&&!overToday(f)){
  f.hold=f.hold||[];
  f.hold.push({iso:iso,type:type,d:d?JSON.parse(JSON.stringify(d)):null,day:S.day||0});
  if(f.hold.length===1||(S.day||0)-(f.holdNote||-99)>=10){
   f.holdNote=S.day||0;
   P3.inbox('diplomacy','The foreign ministry is holding letters',
    'A letter from '+cname(iso)+' arrived and '+f.n+' has not passed it on. He will not carry your name abroad while things stand as they do. Nothing is lost: everything he holds comes back the day you settle with him, or the day you overrule him.',
    iso,'Foreign ministry');
  }
  return;
 }
 return o.apply(null,a);
});
function releaseHeld(){
 const f=fig('for');if(!f.hold||!f.hold.length||!ORIG_LS)return 0;
 const n=f.hold.length;
 f.hold.forEach(function(h){try{ORIG_LS(h.iso,h.type,h.d)}catch(e){}});
 f.hold=[];
 try{wnews('The foreign ministry released '+n+' held letters.')}catch(e){}
 return n;
}

/* the cabinet rows in Government are these same people */
function syncCab(){
 try{const g=g16();Object.keys(POSTS).forEach(function(post){
  const k=POSTS[post],f=fig(k);if(!g.cab[post])return;
  g.cab[post].loy=Math.round(f.loy);
 })}catch(e){}
}
function cabNames(){
 try{
  const map={Defence:'gen',Finance:'fin','Foreign Affairs':'for',Interior:'spy'};
  document.querySelectorAll('#f2 .rfl').forEach(function(row){
   const b=row.querySelector('b');if(!b||row.querySelector('.p97cab'))return;
   const k=map[b.textContent.trim()];if(!k)return;
   const f=fig(k),st=stance(k);
   const box=document.createElement('div');box.className='p97cab';
   box.style.cssText='display:flex;gap:6px;align-items:center;margin:2px 0';
   box.innerHTML=portrait(k,26)+'<div style="min-width:0;font-size:11px;line-height:1.2"><b>'+f.n+'</b><br><span style="color:'+STANCE_COL[st]+';font-weight:700">'+STANCE[st]+'</span></div>';
   b.parentNode.insertBefore(box,b.parentNode.firstChild);
  });
 }catch(e){}
}
wrap1('openCabinet16',function(o,a){const r=o.apply(null,a);cabNames();return r});

/* the monthly State of the nation letter ends with one of them speaking */
wrap1('inbox10',function(o,a){
 const m=a[0],r=o.apply(null,a);
 try{
  if(m&&/^State of the nation/.test(String(m.title||''))&&m.body&&!m.p97){m.p97=1;m.body+=peopleLine()}
 }catch(e){}
 return r;
});
function peopleLine(){
 const list=all().slice().sort(function(x,y){return (y.loy||0)-(x.loy||0)});
 const worst=list[0],best=list[list.length-1],g=grievance(worst);
 let h='<p class="pt" style="font-size:12px;margin-top:6px;border-top:1px solid rgba(120,90,30,.3);padding-top:5px"><b>Your people.</b> '+worst.n+', '+ROLES[worst.k].toLowerCase()+', is at '+Math.round(worst.loy)+' ('+STANCE[stance(worst.k)].toLowerCase()+').';
 if(g)h+=' '+V(worst.k,'~He~')+' is still carrying '+(g.d>0?'day '+g.d+': ':'the day you took office: ')+tidy(g.t)+'.';
 h+=' '+best.n+', '+ROLES[best.k].toLowerCase()+', is at '+Math.round(best.loy)+' and is '+STANCE[stance(best.k)].toLowerCase()+'.';
 const held=(fig('for').hold||[]).length;
 if(held)h+=' The foreign ministry is holding '+held+' letter'+(held>1?'s':'')+'.';
 return h+'</p>';
}

/* ---------- 8. the screen ---------- */
function chip(k){
 const st=stance(k);
 return '<span style="font-size:10px;font-weight:700;color:'+STANCE_COL[st]+';border:1px solid '+STANCE_COL[st]+';border-radius:4px;padding:0 4px;white-space:nowrap">'+STANCE[st]+'</span>';
}
function openPeople(){
 const nar=(window.innerWidth||900)<520,short=(window.innerHeight||700)<620;
 let h=(nar||short)?'':'<div style="font-size:10.5px;opacity:.85;margin-bottom:4px">Six people run what you decide. Each one keeps a file on your choices, says what they want, and can stop working for you.</div>';
 all().forEach(function(f){
  const last=keyMem(f);
  h+='<div style="display:flex;gap:7px;align-items:center;padding:2px 0;border-bottom:1px solid rgba(120,90,30,.22)">'
   +portrait(f.k,short?22:nar?26:32)
   +'<div style="flex:1;min-width:0">'
   +'<div style="display:flex;gap:5px;align-items:center;min-width:0"><b style="font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+f.n+'</b>'+chip(f.k)+'</div>'
      +((nar||short)?'':'<div style="font-size:10px;color:#5a4a28;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:12px">'+ROLES[f.k]+'</div>')+(last?'<div style="font-size:9.5px;opacity:.8;line-height:11px;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;word-break:normal;overflow-wrap:normal">Day '+last.d+': '+(last.s||last.t)+'</div>':'<div style="font-size:9.5px;opacity:.7;line-height:11px">Nothing on file yet.</div>')
   +'<div style="display:flex;align-items:center;gap:6px;margin-top:1px"><div style="flex:1;min-width:0">'+P3.bar(f.loy/100,f.loy<TURN?'#b3261e':f.loy>=WITH?'#2a8a3a':'#b8912f',3)+'</div><div style="flex:none;font-size:10px;font-weight:700">'+Math.round(f.loy)+'</div></div>'
   +'</div>'
   +'<div style="flex:none;cursor:pointer;font-size:10px;font-weight:700;color:#3a2a10;padding:4px 9px;min-height:34px;min-width:52px;display:inline-flex;align-items:center;justify-content:center;border-radius:5px;border:1px solid #8a6b22;background:linear-gradient(#f6e4ac,#cfa74f 55%,#a5822f)" onclick="closeModal();P3CH2.talk(\''+f.k+'\')">Talk</div>'
   +'</div>';
 });
 if(!short)h+='<div style="font-size:10px;line-height:12px;opacity:.78;margin-top:3px">Above 70 they earn their bonus. Below 40 the four who sign can refuse. Below 35 they turn: a resignation, a leak, a defection, or worse if it is the general.</div>';
 P3.card('Your people',h);
 if(nar||short){try{const b=document.querySelector('#f2 .dlg div[style*="max-height:290px"]');
  if(b)b.style.maxHeight=(nar?'calc(100vh - 200px)':'calc(100vh - 130px)')}catch(e){}}
}

function openTalk(k){
 const f=fig(k),r=ROLES[k],st=stance(k),m=memAll(f);
 let h='<div style="display:flex;gap:9px;align-items:flex-start">'+portrait(k,66)
  +'<div style="min-width:0"><div style="font-size:13px;font-weight:700">'+f.n+'</div>'
  +'<div style="font-size:11px;opacity:.85">'+r+'</div>'
  +'<div style="font-size:11px;margin-top:2px">'+chip(k)+' <span style="opacity:.8">loyalty '+Math.round(f.loy)+'/100</span></div></div></div>';
 h+='<p class="pt" style="font-size:12px;margin:5px 0 2px"><i>'+stanceLine(k)+'</i></p>';
 h+=P3.bar(f.loy/100,f.loy<TURN?'#b3261e':f.loy>=WITH?'#2a8a3a':'#b8912f');
 if(k==='spy'||k==='opp')h+='<div style="font-size:10.5px;opacity:.82;margin:2px 0 4px">'+V(k,'~He~')+' signs nothing you press: no order, no loan, no law. What '+V(k,'~he~')+' does is write, brief the press, and speak in public.</div>';
 h+='<div style="font-size:11px;margin:2px 0 4px">'+(f.loy>=WITH?'With you: '+(f.k==='gen'?'+2% battle strength':f.k==='fin'?'+2% income':f.k==='party'?'+0.02 mood a day':f.k==='opp'?'opposition seats fall slowly':'a quiet ministry'):f.loy<TURN?'About to turn.':'Steady. No bonus until loyalty passes 70.')+'</div>';
 if(f.dem&&f.dem.open){h+='<div style="font-size:11px;padding:4px 6px;border:1px solid #b8912f;border-radius:5px;margin-bottom:4px"><b>'+V(k,'~His~')+' letter is open:</b> '+(DEMAND[k]?DEMAND[k].ask:'')+'.</div>';
 h+='<div style="display:flex;gap:8px;margin:2px 0 5px"><div class="btn green" style="flex:1;font-size:12px;min-height:38px;display:flex;align-items:center;justify-content:center" onclick="P3CH2.answer(\''+k+'\',1)">Grant it</div><div class="btn red" style="flex:1;font-size:12px;min-height:38px;display:flex;align-items:center;justify-content:center" onclick="P3CH2.answer(\''+k+'\',0)">Refuse</div></div>';
 h+='<div style="font-size:10.5px;opacity:.8;margin-bottom:4px">The whole letter, with what '+V(k,'~he~')+' remembers and what it costs, is in the mail. <span style="text-decoration:underline;cursor:pointer;font-weight:700" onclick="P3CH2.letter(\''+k+'\')">Read it</span>.</div>';}
 if(f.hold&&f.hold.length)h+='<div style="font-size:11px;margin-bottom:4px"><b>Holding:</b> '+f.hold.length+' letter'+(f.hold.length>1?'s':'')+' from other capitals.</div>';
 h+='<div style="font-size:12px;font-weight:700;margin-top:4px">What '+V(k,'~he~')+' remembers</div>';
 if(!m.length)h+='<div style="font-size:11px;opacity:.8">Nothing yet. They are still deciding what kind of government this is.</div>';
 m.slice(0,8).forEach(function(x){h+=P3.row('<span style="font-size:11px">Day '+x.d+': '+x.t+'</span>','<span style="font-size:11px;color:'+(x.v>0?'#2e6a2a':'#a81818')+'">'+(x.v>0?'+':'')+x.v+'</span>')});
 h+='<div style="display:flex;gap:6px;margin-top:7px"><div class="btn gold" style="flex:1;font-size:12px;min-height:36px" onclick="closeModal();P3CH2.ask(\''+k+'\')">Ask what '+V(k,'~he~')+' needs</div><div class="btn red" style="flex:1;font-size:12px;min-height:36px" onclick="P3CH2.replace(\''+k+'\')">Replace '+V(k,'~him~')+'</div></div>';
 P3.card(f.n+' - '+r,h);
}
function ask(k){
 const f=fig(k),D=DEMAND[k];if(!D)return;
 if(f.dem&&f.dem.open){try{toast(V(k,'~His~')+' letter is already in your mail')}catch(e){}return}
 if(!grievance(f)){try{toast('He has nothing against you on file')}catch(e){}return}
 const st=ST();st.lastDemand=S.day||0;fireDemand(f);
 try{closeModal();openMail()}catch(e){}
}
function replace(k){
 const f=fig(k);const cost=Math.round(unit()*CFG14fire());
 if((S.coins||0)<cost){try{toast('Needs '+money(cost)+' coins')}catch(e){}return}
 S.coins-=cost;
 CH.replace(f);
 syncCab();
 try{wnews('A new '+ROLES[k].toLowerCase()+' takes office.')}catch(e){}
 try{closeModal();openPeople()}catch(e){}
 updHUD();
}
function CFG14fire(){try{return CFG14.fireCost||1}catch(e){return 1}}

/* ---------- 9. the day ---------- */
function tick(){
 if(!MY||S.over||!S.day)return;
 try{lateWrap()}catch(e){}
 try{injectCSS()}catch(e){}
 try{watch()}catch(e){console.log('p97 watch',e)}
 try{syncCab()}catch(e){}
 try{
  if(CFG.demand&&!demandOpen()&&!(S.scene9&&S.scene9.id)&&(S.day-ST().lastDemand)>=40){
   const c=all().filter(function(f){return f.loy<62&&grievance(f)&&!overToday(f)}).sort(function(a,b){return a.loy-b.loy})[0];
   if(c)fireDemand(c);
  }
 }catch(e){console.log('p97 demand',e)}
}
P3.onDay(tick);
/* a letter you cannot answer is worse than no letter: the pane scrolls, the answer stays pinned,
   and the shadow at the foot of the pane says there is more above the buttons */
function injectCSS(){
 if(document.getElementById('p97css'))return;
 const s=document.createElement('style');s.id='p97css';
 s.textContent='#f2 .dlg.mdl{overflow-y:auto!important;max-height:calc(100dvh - 10px)!important}'
  +'#f2 .ibody{min-height:0!important;overflow-y:auto!important;-webkit-overflow-scrolling:touch;box-shadow:inset 0 -18px 14px -16px rgba(60,40,10,.6)}'
  +'#f2 .mfoot{flex:none}'
  +'.p97pin{position:sticky;bottom:0;margin-top:6px;padding:6px 0 2px;background:linear-gradient(rgba(246,231,198,0),#f6e7c6 45%)}'
  +'#f2 .p97pin .btn{min-height:36px;display:flex;align-items:center;justify-content:center}';
 (document.head||document.documentElement).appendChild(s);
}
try{injectCSS()}catch(e){}

/* a replacement takes the file with him, and the letters he was sitting on come back */
const _rep=CH.replace;
CH.replace=function(f){
 const wasFor=f&&f.k==='for';
 const r=_rep.apply(this,arguments);
 try{if(wasFor)releaseHeld()}catch(e){}
 try{syncCab()}catch(e){}
 return r;
};
CH.open=openPeople;CH.talk=openTalk;
/* the menu entry was registered by pk75 against its own screen; point it at this one so the
   player's route and the function are the same route */
try{const e=(P3.sys||[]).filter(function(x){return x.id==='people'})[0];if(e){e.fn=openPeople;e.desc='Six named figures who remember what you did: the general, the finance minister, the spymaster, the party chairman, the foreign minister and the opposition leader. Each keeps a file on your choices, sends a demand, and can refuse or turn.'}}catch(e){}
window.P3CH2={open:openPeople,talk:openTalk,letter:openLetter,answer:answer,overrule:overrule,ask:ask,replace:replace,
 portrait:portrait,stance:stance,stanceLine:stanceLine,mem:memAll,acts:memAdd,watch:watch,
 fire:fireDemand,demandOpen:demandOpen,release:releaseHeld,peopleLine:peopleLine,ACTS:ACTS,DEMAND:DEMAND,
 grief:grievance,cabNames:cabNames};





if(/^#p3t97x$/.test(location.hash)){setTimeout(function(){
 try{
  P3.testGame('EGY');P3.st().tut={i:0,done:1};closeModal();S.hoff=1;S.speed=0;
  S.p3.story.nextDay=99999;S.d24next=99999;S.calm50=0;S.scene9=null;
  all().forEach(function(f){f.dem=null});ST().lastDemand=-999;fig('gen').loy=44;fig('gen').over=-1;
  P3CH2.acts(fig('gen'),'army_cut',{d:12,diff:'4000'});all().forEach(function(x){if(x.k!=='gen')x.loy=80});S.day=13;tick();
  P3CH2.letter('gen');
 }catch(e){console.log('p3t97x',e)}
},1600)}


if(/^#p3t97y$/.test(location.hash)){setTimeout(function(){
 try{P3.testGame('EGY');P3.st().tut={i:0,done:1};closeModal();S.hoff=1;S.speed=0;
  S.p3.story.nextDay=99999;S.d24next=99999;S.calm50=0;S.scene9=null;
  fig('party').loy=52;P3CH2.talk('party')}catch(e){console.log('p3t97y',e)}
},1600)}




if(/^#p3t97y3$/.test(location.hash)){setTimeout(function(){
 const out={err:[]};
 try{
  P3.testGame('EGY');P3.st().tut={i:0,done:1};closeModal();S.hoff=1;S.speed=0;
  S.p3.story.nextDay=99999;S.d24next=99999;S.calm50=0;S.scene9=null;
  fig('party').loy=52;
  const ent=(P3.sys||[]).filter(function(x){return x.id==='people'})[0];out.nsys=(P3.sys||[]).filter(function(x){return x.id==='people'}).length;if(ent)ent.fn();
  const d0=document.querySelector('#f2 .dlg');out.list=!!d0&&/Your people/.test(d0.innerText);
  const b=[].slice.call(document.querySelectorAll('#f2 .dlg div')).filter(function(e){return e.textContent==='Talk'&&/party/.test(e.getAttribute('onclick')||'')})[0];
  out.btn=!!b;if(b)b.click();
  const d=document.querySelector('#f2 .dlg'),t=d?d.innerText:'';
  out.title=(t.split('\n')[0]||'').slice(0,40);
  out.ask=(t.match(/Ask what [a-z]+ needs/)||['none'])[0];
  out.mem=(t.match(/What [a-z]+ remembers/)||['none'])[0];
  out.rep=(t.match(/Replace [a-z]+/)||['none'])[0];
  const hh=hash('p97party'+(fig('party').n||''));
  const sf=String(LEAD26.face({h:hh,g:'f'},40)),sm=String(LEAD26.face({h:hh,g:'m'},40));
  out.fem_diff=sf!==sm;out.p=String(portrait('party',40));out.hasFemMark=out.p.indexOf('#b02848')>=0;
 }catch(e){out.err.push(String(e&&e.message||e))}
 P3.report('P3T97Y3',out);
},1700)}


if(/^#p3t97y4$/.test(location.hash)){setTimeout(function(){
 const out={err:[]};
 try{
  P3.testGame('EGY');P3.st().tut={i:0,done:1};closeModal();S.hoff=1;S.speed=0;
  S.p3.story.nextDay=99999;S.d24next=99999;S.calm50=0;S.scene9=null;
  const f=fig('party');f.loy=40;f.acts=[{d:9,n:'subsidy_cut',t:'Day 9: you signed the subsidy cut and the districts paid for it.',v:-10}];
  all().forEach(function(x){if(x.k!=='party')x.loy=80});S.day=20;ST().lastDemand=-999;
  P3CH2.fire(f);
  const m=(S.inbox10||[]).find(function(x){return x.chd&&x.chk==='party'});
  out.mail=!!m;out.tilde=m?String(m.body).indexOf('~'):-1;
  if(m&&out.tilde>=0)out.err.push('a raw token reaches the mail body');
  const ent=(P3.sys||[]).filter(function(x){return x.id==='people'})[0];if(ent)ent.fn();
  const b=[].slice.call(document.querySelectorAll('#f2 .dlg div')).filter(function(e){return e.textContent==='Talk'&&/party/.test(e.getAttribute('onclick')||'')})[0];
  if(b)b.click();
  const d=document.querySelector('#f2 .dlg'),t=d?d.innerText:'';
  out.hasGrant=/Grant it/.test(t);out.hasRefuse=/Refuse/.test(t);
  if(!out.hasGrant)out.err.push('the talk screen offers no way to answer');
 }catch(e){out.err.push(String(e&&e.message||e))}
 P3.report('P3T97Y4',out);
},1700)}


if(/^#p3t97y5$/.test(location.hash)){setTimeout(function(){
 try{
  P3.testGame('EGY');P3.st().tut={i:0,done:1};closeModal();S.hoff=1;S.speed=0;
  S.p3.story.nextDay=99999;S.d24next=99999;S.calm50=0;S.scene9=null;
  const f=fig('for');f.loy=40;f.acts=[{d:9,n:'snub',t:'Day 9: a letter from Paris went unanswered on your desk for three weeks.',v:-9}];
  all().forEach(function(x){if(x.k!=='for')x.loy=80});S.day=20;ST().lastDemand=-999;
  P3CH2.fire(f);P3CH2.letter('for');
 }catch(e){console.log('y5',e)}
},1700)}

/* ---------- 10. the gate ---------- */
if(/^#p3t97$/.test(location.hash)){setTimeout(function(){
 const out={err:[]};
 window.addEventListener('error',function(e){out.err.push(String(e.message))});
 try{
  P3.testGame('EGY');P3.st().tut={i:0,done:1};closeModal();S.hoff=1;S.speed=0;
  S.p3.story.nextDay=99999;S.d24next=99999;S.calm50=0;S.scene9=null;
  const P=KEYS.map(function(k){return P3CH2.portrait(k,40)});
  out.faces=P.filter(function(x){return /<svg/.test(x)}).length;
  if(out.faces!==6)out.err.push('a figure has no portrait ('+out.faces+'/6)');
  if(new Set(P).size<5)out.err.push('portraits are not distinct');
  P3CH2.watch();
  const t0=S.taxr||20;S.taxr=t0+6;P3CH2.watch();
  const ta=(fig('opp').acts||[]).filter(function(x){return x.n==='tax_up'})[0];
  out.tax=ta?String(ta.t).slice(0,44):'none';
  if(!ta)out.err.push('a tax rise wrote no memory');
  else if(String(ta.t).indexOf('6 points')<0)out.err.push('the tax memory does not name the change');
  S.loans=(S.loans||[]).concat([{iso:'FRA',amt:1,due:9e9}]);P3CH2.watch();
  if(!(fig('fin').acts||[]).some(function(x){return x.n==='loan_taken'}))out.err.push('a loan wrote no memory');
  const G=g16();G.laws.subs=1;P3CH2.watch();G.laws.subs=0;P3CH2.watch();
  if(!(fig('opp').acts||[]).some(function(x){return x.n==='subsidy_cut'}))out.err.push('a subsidy cut wrote no memory');
  S.mem22={};lt22().pend={iso:'FRA',type:'request',d0:S.day,lapse:25,seen:S.day,data:{amount:10}};P3CH2.watch();
  lt22().pend=null;P3CH2.watch();
  out.snub=(fig('for').acts||[]).filter(function(x){return x.n==='snub'}).length;
  if(!out.snub)out.err.push('an unanswered letter wrote no memory');
  P3.report('P3T97A',out);
 }catch(e){out.err.push('a '+e.message+' @'+(e.stack||'').split('\n')[1]);P3.report('P3T97A',out)}
},1500)}

if(/^#p3t97b/.test(location.hash)){setTimeout(function(){
 const out={err:[]};
 window.addEventListener('error',function(e){out.err.push(String(e.message))});
 try{
  P3.testGame('EGY');P3.st().tut={i:0,done:1};closeModal();S.hoff=1;S.speed=0;
  S.p3.story.nextDay=99999;S.d24next=99999;S.calm50=0;S.scene9=null;
  /* a promise, then an act that breaks it */
  (S.fl10||(S.fl10={})).tone_bread=S.day-5;
  P3CH2.watch();P3CH2.acts(fig('party'),'subsidy_cut',{d:S.day});
  P3CH2.watch();
  out.broke=(fig('party').acts||[]).filter(function(x){return x.n==='broken_tone_bread'}).length;
  if(!out.broke)out.err.push('a broken promise wrote no memory');
  /* the demand: it fires, it costs, it changes the state */
  all().forEach(function(f){f.dem=null});
  ST().lastDemand=-999;fig('gen').loy=44;fig('gen').over=-1;
  P3CH2.acts(fig('gen'),'army_cut',{d:S.day,diff:'4000'});
  const def0=S.min.def||1;S.day+=1;tick();
  const m=(S.inbox10||[]).find(function(x){return x.chd&&x.chk==='gen'});
  out.demand=!!m;if(!m)out.err.push('no demand letter at loyalty 44');
  
  if(m&&String(m.body).indexOf(fig('gen').n)<0)out.err.push('the demand does not carry his name');
  if(m&&String(m.body).indexOf('army lost 4000 men')<0)out.err.push('the demand does not quote what he remembers');
  if(m&&/day 0\b/i.test(String(m.body)))out.err.push('a letter quotes day 0');
  const l0=fig('gen').loy;P3CH2.answer('gen',1);
  out.grant={def0:def0,def1:S.min.def,loy:Math.round(fig('gen').loy),open:!!(fig('gen').dem&&fig('gen').dem.open)};
  if(!(S.min.def>def0))out.err.push('granting the general did not raise defence spending');
  if(!(fig('gen').loy>l0))out.err.push('granting the general did not raise his loyalty');
  if(fig('gen').dem&&fig('gen').dem.open)out.err.push('the demand stayed open after the answer');
  P3.report('P3T97B',out);
 }catch(e){out.err.push('b '+e.message+' @'+(e.stack||'').split('\n')[1]);P3.report('P3T97B',out)}
},1500)}

if(/^#p3t97c/.test(location.hash)){setTimeout(function(){
 lateWrap();
 const out={err:[]};
 window.addEventListener('error',function(e){out.err.push(String(e.message))});
 try{
  P3.testGame('EGY');P3.st().tut={i:0,done:1};closeModal();S.hoff=1;S.speed=0;
  S.p3.story.nextDay=99999;S.d24next=99999;S.calm50=0;S.scene9=null;
  fig('gen').loy=20;fig('gen').over=-1;closeModal();
  try{AT=null}catch(e){}
  openAttack('LBY');
  out.blocked=!(typeof AT!=='undefined'&&AT&&AT.iso==='LBY');
  if(!out.blocked)out.err.push('the general signed at loyalty 20');
  const dlg=document.querySelector('#f2 .dlg');
  if(!dlg||String(dlg.innerText).indexOf('will not do it')<0)out.err.push('no refusal screen');
  const bl=fig('gen').loy;P3CH2.overrule('gen');
  out.over=(fig('gen').over===S.day);out.loss=Math.round(bl-fig('gen').loy);
  if(!out.over)out.err.push('overruling him left no record for the day');
  if(!(out.loss>=9&&out.loss<=11))out.err.push('overruling him did not cost 10 loyalty ('+out.loss+')');
  closeModal();
  out.perr=window.__p97err||[];P3.report('P3T97C1',out);
 }catch(e){out.err.push('c '+e.message);P3.report('P3T97C1',out)}
},1500)}

if(/^#p3t97d/.test(location.hash)){setTimeout(function(){
 const out={err:[]};
 window.addEventListener('error',function(e){out.err.push(String(e.message))});
 try{
  P3.testGame('EGY');P3.st().tut={i:0,done:1};closeModal();S.hoff=1;S.speed=0;
  S.p3.story.nextDay=99999;S.d24next=99999;S.calm50=0;S.scene9=null;
  fig('fin').loy=20;fig('fin').over=-1;const d0=Math.round(ex().debt||0);
  borrow(1000);
  out.loanBlocked=Math.round(ex().debt||0)===d0;
  if(!out.loanBlocked)out.err.push('the finance minister signed at loyalty 20');
  P3CH2.overrule('fin');
  if(!(Math.round(ex().debt||0)>d0))out.err.push('overruling him did not borrow');
  closeModal();
  P3.report('P3T97D1',out);
 }catch(e){out.err.push('d '+e.message);P3.report('P3T97D1',out)}
},1500)}

if(/^#p3t97e/.test(location.hash)){setTimeout(function(){
 lateWrap();
 const out={err:[]};
 window.addEventListener('error',function(e){out.err.push(String(e.message))});
 try{
  P3.testGame('EGY');P3.st().tut={i:0,done:1};closeModal();S.hoff=1;S.speed=0;
  S.p3.story.nextDay=99999;S.d24next=99999;S.calm50=0;S.scene9=null;
  fig('party').loy=20;fig('party').over=-1;g16().lastLaw=-99;
  const s0=!!g16().laws.consc;law16('consc');
  if(!!g16().laws.consc!==s0)out.err.push('the party carried the law at loyalty 20');
  P3CH2.overrule('party');
  if(!!g16().laws.consc===s0)out.err.push('overruling him did not pass the law');
  closeModal();
  fig('for').loy=20;fig('for').over=-1;lt22().pend=null;fig('for').hold=[];
  ltSend22('FRA','offer',{line:'held'});
  out.held=(fig('for').hold||[]).length;
  if(!out.held)out.err.push('the ministry passed a letter it should have held');
  if(lt22().pend)out.err.push('a held letter still reached the desk');
  P3CH2.overrule('for');
  out.released=!!lt22().pend;
  if(!out.released)out.err.push('overruling him did not release the letter');
  closeModal();
  P3.report('P3T97E',out);
 }catch(e){out.err.push('e '+e.message);P3.report('P3T97E',out)}
},1500)}

if(/^#p3t97f/.test(location.hash)){setTimeout(function(){
 const out={err:[]};
 window.addEventListener('error',function(e){out.err.push(String(e.message))});
 try{
  P3.testGame('EGY');P3.st().tut={i:0,done:1};closeModal();S.hoff=1;S.speed=0;
  S.p3.story.nextDay=99999;S.d24next=99999;S.calm50=0;S.scene9=null;
  fig('gen').loy=61;syncCab();
  out.cab=Math.round(g16().cab.def.loy);
  if(out.cab!==61)out.err.push('the cabinet loyalty is not the figure loyalty');
  openCabinet16();
  out.cabName=String((document.querySelector('#f2 .p97cab')||{}).innerText||'').replace(/\s+/g,' ').slice(0,24);
  if(!out.cabName)out.err.push('the cabinet row does not name the figure');
  closeModal();
  inbox10({cat:'politics',title:'State of the nation: test',from:'Cabinet',body:'<p class="pt">x</p>'});
  const m=(S.inbox10||[])[0];
  out.month=/Your people\./.test(String(m&&m.body));
  if(!out.month)out.err.push('the monthly letter does not carry a line from them');
  openPeople();
  const d=document.querySelector('#f2 .dlg');
  out.screen=!!d&&KEYS.every(function(k){return String(d.innerText).indexOf(fig(k).n)>=0});
  if(!out.screen)out.err.push('the screen is missing a figure');
  if(d&&d.scrollWidth>d.clientWidth+1)out.err.push('the screen overflows at '+window.innerWidth+'px ('+d.scrollWidth+'>'+d.clientWidth+')');
  out.arabic=/[\u0600-\u06FF]/.test(String(d&&d.innerText));
  if(out.arabic)out.err.push('Arabic in the people screen');
  closeModal();
  for(let i=0;i<60;i++){S.day++;tick()}
  if(all().some(function(f){return !isFinite(f.loy)}))out.err.push('loyalty went NaN');
  out.loy=all().map(function(f){return Math.round(f.loy)}).join('/');
  P3.report('P3T97F',out);
 }catch(e){out.err.push('f '+e.message);P3.report('P3T97F',out)}
},1500)}

/* late install: a few inline scripts that run after this file replace ltSend22 and openAttack,
   so the two hooks that matter are installed again once the page has finished loading */
function lateWrap(){
 try{
  const oa=window.openAttack;
  if(typeof oa==='function'&&!oa.__p97){const w=function(){const a=arguments;
   allow('gen','sign the order to attack '+cname(a[0]),function(){oa.apply(null,a);signAttack()})};w.__p97=1;window.openAttack=w}
 }catch(e){}
 try{
  const ol=window.ltSend22;if(typeof ol!=='function'||ol.__p97)return;ORIG_LS=ol;
  const w=function(iso,type,d){
   const f=fig('for');
   if(CFG.refuse&&CHOICE[type]&&f.loy<DOUBT&&!overToday(f)){
    f.hold=f.hold||[];
    f.hold.push({iso:iso,type:type,d:d?JSON.parse(JSON.stringify(d)):null,day:S.day||0});
    if(f.hold.length===1||(S.day||0)-(f.holdNote||-99)>=10){
     f.holdNote=S.day||0;
     P3.inbox('diplomacy','The foreign ministry is holding letters',
      'A letter from '+cname(iso)+' arrived and '+f.n+' has not passed it on. Nothing is lost: everything he holds comes back the day you settle with him, or the day you overrule him.',
      iso,'Foreign ministry');
    }
    return;
   }
   return ol.apply(null,arguments);
  };
  w.__p97=1;window.ltSend22=w;
 }catch(e){}
}
try{window.addEventListener('load',function(){try{lateWrap()}catch(e){}})}catch(e){}
setTimeout(function(){try{lateWrap()}catch(e){}},0);


if(/^#p3t97g/.test(location.hash)){setTimeout(function(){
 const o={};try{
  P3.testGame('EGY');P3.st().tut={i:0,done:1};closeModal();S.hoff=1;S.speed=0;
  S.p3.story.nextDay=99999;S.d24next=99999;S.calm50=0;S.scene9=null;
  o.oa=typeof window.openAttack;o.loy=Math.round(fig('gen').loy);
  fig('gen').loy=61;fig('gen').over=-1;
  try{openAttack('LBY')}catch(e){o.e1=String(e&&e.message||e)}
  o.atk=!!document.querySelector('.atk');o.f2n=document.getElementById('f2').children.length;o.txt=String(document.body.innerText||'').replace(/\s+/g,' ').slice(0,150);
  closeModal();
  fig('gen').loy=20;fig('gen').over=-1;openAttack('LBY');
  o.blocked=!document.querySelector('.atk');o.pending=typeof fig('gen').pendingNext;
  P3CH2.overrule('gen');o.after=!!document.querySelector('.atk');o.perr=window.__p97err||[];
 }catch(e){o.err=String(e&&e.message||e)}
 P3.report('P3T97G',{err:o.err?[o.err]:[],d:o});
},1500)}


if(/^#p3t97v/.test(location.hash)){setTimeout(function(){
 P3.testGame('EGY');P3.st().tut={i:0,done:1};closeModal();S.hoff=1;S.speed=0;
 S.p3.story.nextDay=99999;S.d24next=99999;S.calm50=0;S.scene9=null;
 lateWrap();
 P3CH2.acts(fig('gen'),'army_cut',{d:12,diff:'18,400'});
 P3CH2.acts(fig('opp'),'subsidy_cut',{d:19});
 P3CH2.acts(fig('fin'),'loan_taken',{d:26});
 fig('gen').loy=44;fig('opp').loy=31;fig('for').loy=52;
 S.day=40;P3CH2.open();
},1200)}
if(/^#p3t97w/.test(location.hash)){setTimeout(function(){
 P3.testGame('EGY');P3.st().tut={i:0,done:1};closeModal();S.hoff=1;S.speed=0;
 S.p3.story.nextDay=99999;S.d24next=99999;S.calm50=0;S.scene9=null;
 lateWrap();
 P3CH2.acts(fig('gen'),'army_cut',{d:12,diff:'18,400'});
 fig('gen').loy=44;S.day=40;
 P3CH2.fire(fig('gen'));
 const m=(S.inbox10||[])[0];
 if(m)mailOpen10(0);
},1200)}


if(/^#p3dbg/.test(location.hash)){setTimeout(function(){
 const o={};try{
  P3.testGame('EGY');P3.st().tut={i:0,done:1};closeModal();S.hoff=1;S.speed=0;
  S.p3.story.nextDay=99999;S.d24next=99999;S.calm50=0;S.scene9=null;
  o.oa=typeof window.openAttack;o.loy=Math.round(fig('gen').loy);
  fig('gen').loy=61;fig('gen').over=-1;
  openAttack('LBY');o.atk=!!document.querySelector('.atk');
  closeModal();
  fig('gen').loy=20;fig('gen').over=-1;openAttack('LBY');
  o.blocked=!document.querySelector('.atk');o.pending=typeof fig('gen').pendingNext;
  P3CH2.overrule('gen');o.after=!!document.querySelector('.atk');o.perr=window.__p97err||[];
 }catch(e){o.err=String(e&&e.message||e)}
 const p=document.createElement('pre');p.textContent='DBG '+JSON.stringify(o);document.body.appendChild(p);
},1500)}

})();

if(/^#p3t97y6$/.test(location.hash)){setTimeout(function(){
 const out={err:[]};
 try{
  P3.testGame('EGY');P3.st().tut={i:0,done:1};closeModal();S.hoff=1;S.speed=0;
  S.p3.story.nextDay=99999;S.d24next=99999;S.calm50=0;S.scene9=null;
  P3CH2.watch();
  const t0=S.taxr||20;S.taxr=t0+6;S.day=2;P3CH2.watch();
  out.rows={};out.days={};
  all().forEach(function(f){const l=keyMem(f);out.rows[f.k]=l?String(l.s||l.t):'none';out.days[f.k]=l?l.d:null});
  const t=Object.keys(out.rows).map(function(k){return out.rows[k]});
  out.distinct=new Set(t).size;
  if(out.distinct<6)out.err.push('only '+out.distinct+' of 6 rows say something different');
  t.forEach(function(x){if(x==='none')out.err.push('a row has no memory to show')});
  const ent=(P3.sys||[]).filter(function(x){return x.id==='people'})[0];if(ent)ent.fn();
  const d=document.querySelector('#f2 .dlg'),txt=d?d.innerText:'';
  out.dom=[].slice.call(d?d.querySelectorAll('div'):[]).map(function(e){return e.textContent})
    .filter(function(x){return /^Day \d+: /.test(x)}).length;
  if(out.dom!==6)out.err.push('the list renders '+out.dom+' day lines, not 6');
  if(/Day \d+: Day \d+/.test(txt))out.err.push('the day is printed twice on a row');
 }catch(e){out.err.push(String(e&&e.message||e))}
 P3.report('P3T97Y6',out);
},1700)}
