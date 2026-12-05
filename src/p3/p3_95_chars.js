/* p3_95_chars.js (lane 5, pk75): your people.
   Six named figures around the government. Each one watches the decisions you actually took (the story's
   flags), remembers them by name and day, drifts toward a loyalty the state earns, gives one small real
   bonus while it is high, and turns when it falls: resign, leak, defect, or back a coup.
   Screen: Menu > Grand strategy > Your people. Crises arrive as normal decision cards. */
(function(){
const P3=window.P3;if(!P3)return;
const ST=window.P3S||{};
const CH=P3.sub('ch',{v:1,fig:{}});
if(!CH.fig)CH.fig={};
const F=function(n){return !!(S.fl10&&S.fl10[n])};

/* ---------- the six ---------- */
const ROLES=[
 {k:'gen',t:'Chief of the general staff',cat:'military',voice:'General staff',
  wants:'the army paid, honoured and not used as a police force',
  bonus:'+2% battle strength',miss:'Officers talk about who really commands.'},
 {k:'fin',t:'Finance minister',cat:'economy',voice:'Treasury',
  wants:'the books balanced and the treasury never surprised',
  bonus:'+2% income',miss:'The books are late and nobody signs for them.'},
 {k:'spy',t:'Spymaster',cat:'politics',voice:'State security',
  wants:'a clean service and no scandals on your desk',
  bonus:'quiet: no leaks while loyal',miss:'Reports arrive late and thin.'},
 {k:'party',t:'Party chairman',cat:'politics',voice:'Party headquarters',
  wants:'the party kept in power and rewarded',
  bonus:'+0.02 mood a day',miss:'The party machine works for itself.'},
 {k:'for',t:'Foreign minister',cat:'diplomacy',voice:'Foreign ministry',
  wants:'treaties kept and your word good abroad',
  bonus:'quiet: no resignations while loyal',miss:'Foreign desks ask who speaks for you.'},
 {k:'opp',t:'Opposition leader',cat:'politics',voice:'The opposition',
  wants:'to be heard, and to be able to say yes',
  bonus:'opposition seats fall slowly',miss:'The opposition organises in the street.'}];
const ROLE={};ROLES.forEach(function(r){ROLE[r.k]=r});
const TURN=35; /* below this they are ready to turn: resign, leak, defect or worse */

/* what each one remembers, and what it costs them */
const CARES={
 gen:{purge_army:[-26,'You purged the officer corps and did not tell me first.'],gen_loyal:[+18,'You backed the officers who stood by you.'],gen_civil:[-12,'You used the army for police work.'],cut_payroll:[-8,'You cut pay while the army held the border.'],young_officers:[+8,'You promoted the young officers.'],path_army:[+12,'You made the army the lead of the plan.'],crackdown:[+5,'You let the army restore order when asked.'],war_lost:[-14,'You spent the army and lost.'],draft:[+10,'You found the men the army asked for.'],professional_army:[+14,'You paid for soldiers instead of borrowing our sons.'],no_draft:[-12,'You left the line short to fund a university.'],draft_paid:[+6,'You fixed the shortfall without a scandal.'],budget_cut:[-8,'You cut the army to balance a page.'],budget_spend:[+4,'You spent the last budget on the country, not the barracks.']},
 fin:{audit:[+15,'You ordered the audit I asked for.'],debt:[-14,'You borrowed without a repayment plan.'],bad_debt:[-12,'You rescheduled a loan and left me to explain it.'],second_bailout:[-10,'A second bailout, and again nobody asked me.'],last_bailout:[-8,'The last bailout came from my own budget.'],cut_payroll:[+7,'You cut the payroll when the gap opened.'],path_industry:[+10,'You put industry at the front of the plan.'],foreign_plant:[-6,'You gave the plant away without a tax line.'],rebuild:[+6,'You funded the rebuild properly.'],kept_cabinet:[+7,'You kept the ministers who knew where the money was.'],own_cabinet:[-5,'Your new ministers are learning the budget from scratch.'],published_minister:[-6,'You published the contracts before I saw them.'],subsidy_cut:[+12,'You ended the subsidy I could not defend.'],subsidy_target:[+6,'You targeted the subsidy instead of ending it.'],wheat_tax:[-5,'You taxed the wheat and left me the bill.'],professional_army:[-6,'You bought a professional army and sent me the bill.'],tax_broad:[+12,'You widened the base instead of inventing a rate.'],tax_cut:[-10,'You cut the rate and left me to borrow the difference.'],tax_loophole:[+10,'You closed the loopholes I have been writing about for years.'],keep_talent:[-6,'You matched foreign salaries out of my budget.'],talent_tax:[+8,'You found revenue in the recruiters.'],budget_cut:[+14,'You balanced the last budget.'],budget_spend:[-12,'You spent the last reserve on wages.'],budget_debt:[+10,'You paid the debt before the party asked.']},
 spy:{crackdown:[+12,'You let the service do its work.'],arrests:[+10,'You backed the arrests.'],purge_army:[-8,'The purge cost me two of my best officers.'],archive_sealed:[+8,'You kept the archive closed.'],archive_open:[-10,'You opened the archive to everyone.'],dirty:[-15,'Your people were dirty and I found out with the press.'],cover_up:[+10,'You covered it, and I did it.'],silent:[-6,'You said nothing when they named my service.'],half_cabinet:[+5,'You kept the two ministers who talked to us.'],friendly_press:[+8,'You stopped briefing the ones who leak.'],open_press:[-6,'You opened the room to the people who print our secrets.'],party_purge:[+6,'You cleared the people who were counting delegates.']},
 party:{tone_bread:[+6,'You promised work and bread.'],tone_law:[+6,'You promised law and unity.'],tone_iron:[-4,'You promised order, not the party.'],managed_vote:[+12,'You let the machine deliver the vote.'],fair_vote:[-10,'You let a fair vote decide and we nearly lost.'],heir_party:[+15,'You named a successor from the party.'],heir_open:[-12,'You opened the succession to anyone.'],heir_none:[-8,'You left the succession to chance.'],postponed:[-6,'You postponed the vote we had prepared.'],boast:[-8,'You took the credit the party earned.'],own_cabinet:[+10,'You gave the ministries to our own people.'],kept_cabinet:[-8,'You kept the men the last government left behind.'],bought_minister:[+6,'You looked after a man who served the state.'],tight_press:[+6,'You kept the message short and the party in line.'],tax_loophole:[-14,'You closed the loopholes our own people live on.'],party_funded:[+14,'You funded the districts that count the votes.'],party_open:[-12,'You opened the lists to anyone with a following.'],party_purge:[-16,'You retired the people who built this party.']},
 for:{treaty:[+12,'You kept the treaty.'],guarantee:[+8,'You took the guarantee and did not squander it.'],path_trade:[+10,'You made trade and treaties the lead.'],foreign_plant:[+4,'The plant brought the consortium closer.'],base_deal:[+6,'You signed the base deal I negotiated.'],tone_iron:[-8,'You spoke of strength and my envoys paid for it.'],bad_debt:[-8,'A rescheduled loan is a promise broken abroad.'],debt:[-4,'The borrowing is known in every capital.'],wheat_tax:[-8,'You put a tariff on a neighbour who sells us wheat.'],keep_talent:[+6,'You kept the people your plan needs.'],budget_debt:[+8,'You paid your debts before you left.']},
 opp:{crackdown:[-22,'You sent police to a square that was not yet violent.'],arrests:[-15,'You arrested people who had not been charged.'],ban:[-16,'You banned us and called it order.'],fair_vote:[+12,'You accepted a result you could have contested.'],honest:[+8,'You told the country the truth about the books.'],cover_up:[-12,'You covered it up and blamed the press.'],dirty:[-8,'Your people were dirty and you knew.'],managed_vote:[-15,'You managed the vote and called it a victory.'],archive_open:[+8,'You opened the archive.'],archive_sealed:[-8,'You sealed the archive.'],rebuild:[+6,'You rebuilt what the flood took.'],own_cabinet:[-4,'You cleared out a government and called it reform.'],subsidy_cut:[-14,'You took the bread out of the poorest kitchen in the country.'],subsidy_target:[+4,'You kept the price of bread.'],friendly_press:[-10,'You chose your press and called it a briefing.'],open_press:[+8,'You answered everything, including the file.'],draft:[-12,'You put nineteen year olds on the border to save a budget line.'],professional_army:[+6,'You paid for the army instead of conscripting our children.'],no_draft:[+10,'You let the students stay at their desks.'],tax_cut:[+6,'You cut the tax and borrowed from our children.'],tax_broad:[-6,'You widened the base to pay for your plan.'],graduate_bond:[-12,'You chained the graduates to the state.'],keep_talent:[+8,'You paid the engineers to stay.'],talent_tax:[+4,'You taxed the people who hire our graduates.'],budget_cut:[-10,'You closed the clinics to balance a page.'],budget_spend:[+8,'You spent it on the people who needed it.'],party_open:[+8,'You opened your own lists before anyone asked.']}};

/* what keeps loyalty up, read from the live state */
function target(k){
 const w=(function(){try{return w47()}catch(e){return{loy:60,exh:0}}})();
 const I=(function(){try{return ident9()||{}}catch(e){return{}}})();
 switch(k){
  case 'gen':return Math.max(0,Math.min(100,(w.loy==null?60:w.loy)*0.55+18-Math.min(30,(w.exh||0)*0.6)));
  case 'fin':{let d=999;try{d=(ctx10()||{}).coinsDays||999}catch(e){}return Math.max(0,Math.min(100,22+Math.min(40,d/2.6)+((S.coins||0)>0?6:0)));}
  case 'spy':{let c=15;try{c=(p410()||{}).cor||15}catch(e){}return Math.max(0,Math.min(100,85-c*1.6));}
  case 'party':return Math.max(0,Math.min(100,(S.appr==null?60:S.appr)*0.8+2));
  case 'for':{let s=0,n=0;try{(I.near||[]).slice(0,5).forEach(function(x){s+=(S.rel&&S.rel[x.iso]!=null?S.rel[x.iso]:30);n++})}catch(e){}return Math.max(0,Math.min(100,n?18+(s/n)*0.8:50));}
  case 'opp':return Math.max(0,Math.min(100,(S.appr==null?60:S.appr)*0.75+18-((S.opp||45)*0.5)));}
 return 55;
}

/* ---------- one figure ---------- */
function mkFig(k,salt){
 const r=ROLE[k];
 const part=function(n){const w=String(n||'').split(/\s+/);return {f:(w[0]||'').toLowerCase(),s:(w[w.length-1]||'').toLowerCase()}};
 const prev=CH.fig[k]&&CH.fig[k].n;
 const clash=function(name){
  if(!name)return false;
  const p=part(name);
  if(prev){const q=part(prev);if(p.f===q.f||p.s===q.s)return true}
  return ROLES.some(function(x){
   if(x.k===k||!CH.fig[x.k]||!CH.fig[x.k].n)return false;
   const q=part(CH.fig[x.k].n);
   return p.f===q.f||p.s===q.s});
 };
 let L=null,t=0;
 while(t<60){
  L=(window.LEAD26&&LEAD26.leader)?LEAD26.leader('M'+k+(salt||'')+(t?'u'+t:'')+(MY||'')):null;
  if(!clash(L?String(L.name):''))break;
  t++;
 }
 const name=L?L.name:'The '+r.t.toLowerCase();
 let hs=0;for(let i=0;i<name.length;i++)hs=(hs*31+name.charCodeAt(i))%9973;
 return {k:k,n:name,g:L?L.g:'m',h:L?L.h:7,loy:52+(hs%13),mem:[],seen:{},cr:null,lastCr:-999,born:S.day||0};
}
function fig(k){if(!CH.fig[k]||!CH.fig[k].n){CH.fig[k]=mkFig(k,CH.fig[k]&&CH.fig[k].rep||0)}return CH.fig[k]}
/* an engraved medallion in the game's own gold-and-parchment language: two initials, hatched parchment, a beaded ring */
function crest(f,sz){
 const s=sz||28;
 const ini=String(f.n||'?').split(/\s+/).filter(Boolean).map(function(w){return w.charAt(0)}).slice(0,2).join('').toUpperCase()||'?';
 const g='cg'+f.k+(f.rep||0);
 return '<svg width="'+s+'" height="'+s+'" viewBox="0 0 40 40" style="display:block" aria-hidden="true">'
  +'<defs>'
  +'<linearGradient id="'+g+'r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7e6b4"/><stop offset=".5" stop-color="#c9a24a"/><stop offset="1" stop-color="#7d5f1c"/></linearGradient>'
  +'<radialGradient id="'+g+'p" cx="36%" cy="28%" r="82%"><stop offset="0" stop-color="#f6ebcd"/><stop offset=".62" stop-color="#e3d1a3"/><stop offset="1" stop-color="#c3a86c"/></radialGradient>'
  +'<pattern id="'+g+'h" width="2.6" height="2.6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="2.6" stroke="#6b5324" stroke-width=".6" opacity=".24"/></pattern>'
  +'</defs>'
  +'<circle cx="20" cy="20" r="19.2" fill="url(#'+g+'r)"/>'
  +'<circle cx="20" cy="20" r="16.8" fill="url(#'+g+'p)"/>'
  +'<circle cx="20" cy="20" r="16.8" fill="url(#'+g+'h)"/>'
  +'<circle cx="20" cy="20" r="14.6" fill="none" stroke="#7d5f1c" stroke-width=".7" opacity=".45"/>'
  +'<circle cx="20" cy="20" r="17.9" fill="none" stroke="#6b5324" stroke-width=".5" opacity=".3" stroke-dasharray="1 2.4"/>'
  +'<text x="20" y="24.9" text-anchor="middle" font-family="Georgia,serif" font-size="12.5" font-weight="700" fill="#f9eed6" opacity=".5">'+ini+'</text>'
  +'<text x="20" y="23.9" text-anchor="middle" font-family="Georgia,serif" font-size="12.5" font-weight="700" fill="#4a3712">'+ini+'</text>'
  +'<path d="M14.5 27.4h11" stroke="#7d5f1c" stroke-width=".7" opacity=".4"/>'
  +'</svg>';
}
function all(){ROLES.forEach(function(r){fig(r.k)});return ROLES.map(function(r){return fig(r.k)})}
function on(k){return fig(k).loy>=70}
function low(k){return fig(k).loy<TURN}

/* ---------- memory: a flag the story set becomes a line they keep ---------- */
function remember(f){
 const C=CARES[f.k]||{};
 Object.keys(C).forEach(function(n){
  if(f.seen[n])return;
  if(!F(n))return;
  f.seen[n]=1;
  const d=C[n];f.loy=Math.max(0,Math.min(100,f.loy+d[0]));
  f.mem.unshift({d:S.day,n:n,t:d[1],v:d[0]});
  if(f.mem.length>12)f.mem.pop();
  if(d[0]<=-14)inbox10({cat:ROLE[f.k].cat,title:f.n+': "'+d[1]+'"',from:ROLE[f.k].voice,body:'<p class="pt" style="font-size:12px">'+d[1]+' They will remember it, and it shows in how they work for you now.</p><div class="btn gold" onclick="closeModal();P3CH.open()">Your people</div>'});
 });
}

/* ---------- the crisis card ---------- */
function crisisKind(k){
 if(k==='gen')return (function(){try{return w47().loy<40}catch(e){return false}})()?'coup':'defect';
 if(k==='spy'||k==='opp')return 'leak';
 return 'resign';
}
const CR={
 defect:{title:'{n} is talking to the other side',cat:'military',
  text:'{n} has not resigned. He has done something worse: officers say he has been asking what a rival capital would pay for a man who knows your order of battle.',
  adv:{war:'If he crosses, two corps go with him.',spy:'He has been careful. That is what worries me.',ppl:'Nobody in the street knows his name yet.'},
  opts:[{t:'Buy him back: pay the officers',cost:{coins:.03},fx:{army:+0.02},log:'You paid the officers and {n} stayed.'},
        {t:'Retire him with honours',fx:{loy:-4},log:'You retired {n} with honours before he could cross.'},
        {t:'Do nothing and watch him',fx:{},log:'You let {n} go on talking.'}]},
 coup:{title:'{n} asks the officers who they answer to',cat:'military',
  text:'{n} has called the corps commanders to a meeting you were not invited to. The agenda is not written down. Army loyalty is low enough that the question is real.',
  adv:{war:'The officers will follow whoever pays and wins.',spy:'Two of the three corps commanders are with him.',ppl:'A coup would be quick and nobody would march for you.'},
  opts:[{t:'Replace him tonight',cost:{coins:.02},fx:{loy:-6},log:'You replaced {n} before the meeting.'},
        {t:'Meet the officers yourself',fx:{appr:-2,army:+0.02},log:'You met the corps commanders and kept {n} in place.'},
        {t:'Let the meeting happen',fx:{},log:'You let {n} hold his meeting.'}]},
 resign:{title:'{n} offers his resignation',cat:'politics',
  text:'{n} puts a single sheet of paper on the desk. It is not a protest. It is the resignation letter he has been carrying for a month.',
  adv:{fin:'The ministry stops working the day he walks.',for:'Every counterparty will ask who replaces him.',ppl:'Nobody resigns over nothing, they will say.'},
  opts:[{t:'Refuse it and give him what he asked for',cost:{coins:.02},fx:{appr:-1},log:'You refused {n}\'s resignation and met his terms.'},
        {t:'Accept it and appoint a deputy',fx:{},log:'You accepted {n}\'s resignation.'},
        {t:'Accept it and blame him publicly',fx:{appr:+1},log:'You accepted {n}\'s resignation and blamed him in public.'}]},
 leak:{title:'{n} is talking to a journalist',cat:'politics',
  text:'A reporter has a document only {n} could have given her. It is not fatal, yet. It is the kind of thing that becomes fatal on the day it is printed in full.',
  adv:{spy:'It came from his office, not mine.',ppl:'People believe documents more than speeches.',for:'Foreign desks are already asking.'},
  opts:[{t:'Fix the substance he is angry about',cost:{coins:.02},fx:{appr:+1},log:'You fixed what {n} was angry about and the story died.'},
        {t:'Threaten him with the law',fx:{appr:-2},log:'You threatened {n} with the law.'},
        {t:'Let him publish',fx:{},log:'You let {n} publish.'}]}};

function mkCrisis(f,kind,day){
 const id='ch_'+f.k+'_'+kind+'_'+day;
 for(let i=0;i<EVENTS.length;i++)if(EVENTS[i].id===id)return id;
 const src=CR[kind]||CR.resign;
 const ev={id:id,cat:src.cat,chainOnly:1,title:src.title,text:src.text,adv:src.adv,
  opts:src.opts.map(function(o){return{t:o.t,cost:o.cost,fx:o.fx,log:o.log}}),weight:0,ch:{k:f.k,kind:kind,day:day}};
 EVENTS.push(ev);
 return id;
}
function fire(f){
 /* one open crisis per figure, and never twice inside five days, whatever path resolved the last one:
    a minister who resigns twice reads worse than a quiet world */
 if(f.cr)return;if(S.day-(f.lastCr||-999)<5)return;
 const kind=crisisKind(f.k),day=S.day||0,id=mkCrisis(f,kind,day);
 f.cr={id:id,kind:kind,day:day};
 S.scene9={id:id,tk:{n:f.n},d0:S.day,seen:0};
 try{inbox10({cat:ROLE[f.k].cat,title:f.n+' - '+CR[kind].title.replace('{n}',f.n).toLowerCase(),from:ROLE[f.k].voice,ev:id,body:'<p class="pt" style="font-size:12px">'+CR[kind].text.replace('{n}',f.n)+'</p><div class="btn gold" style="margin-top:6px" onclick="closeModal();openScene9()">Open it</div>'})}catch(e){}
 try{wnews(f.n+' - '+CR[kind].title.replace('{n}',f.n)+'.')}catch(e){}
}

/* outcome of an answer (i = chosen option) and of silence */
function apply(f,kind,i){
 const k=f.k;
 if(kind==='defect'){
  if(i===0){f.loy=Math.min(100,f.loy+26);f.mem.unshift({d:S.day,n:'paid',t:'You paid the officers and he stayed.',v:+26})}
  else if(i===1){replace(f);try{w47().loy=Math.max(0,w47().loy-4)}catch(e){}}
  else{f.loy=8;try{w47().loy=Math.max(0,w47().loy-12)}catch(e){}
   try{const r=(ident9()||{}).rival;if(r&&S.rel)S.rel[r.iso]=Math.min(100,(S.rel[r.iso]||0)+6)}catch(e){}
   S.gems=Math.max(0,(S.gems||0)-5);
   f.mem.unshift({d:S.day,n:'crossed',t:'He crossed to a rival capital and took what he knew.',v:-20})}
 }
 else if(kind==='coup'){
  if(i===0){replace(f);try{w47().loy=Math.max(0,w47().loy-6)}catch(e){}}
  else if(i===1){f.loy=Math.min(100,f.loy+22);f.mem.unshift({d:S.day,n:'met',t:'You met the corps commanders yourself.',v:+22})}
  else{f.loy=5;try{w47().loy=Math.max(0,w47().loy-10)}catch(e){}
   const P=(function(){try{return p410()}catch(e){return null}})();if(P)P.low=Math.max(P.low||0,12);
   f.mem.unshift({d:S.day,n:'plotted',t:'He held his meeting and the officers are counting.',v:-22})}
 }
 else if(kind==='resign'){
  if(i===0){f.loy=Math.min(100,f.loy+24);f.mem.unshift({d:S.day,n:'stayed',t:'You refused the resignation and met his terms.',v:+24})}
  else if(i===1){replace(f)}
  else{replace(f);S.appr=Math.max(0,(S.appr||50)-2);
   f.mem.unshift({d:S.day,n:'blamed',t:'He left and you blamed him in public.',v:-10})}
 }
 else{ /* leak */
  if(i===0){f.loy=Math.min(100,f.loy+22);f.mem.unshift({d:S.day,n:'fixed',t:'You fixed what he was angry about.',v:+22})}
  else if(i===1){f.loy=Math.max(0,f.loy-10);S.opp=Math.min(75,(S.opp||45)+3)}
  else{f.loy=Math.max(0,f.loy-16);S.appr=Math.max(0,(S.appr||50)-4);S.opp=Math.min(75,(S.opp||45)+4);
   f.mem.unshift({d:S.day,n:'printed',t:'The story was printed in full.',v:-16})}
 }
}
function replace(f){
 const salt=(f.rep||0)+1;const old=f.n;const nf=mkFig(f.k,salt);nf.rep=salt;nf.loy=46;CH.fig[f.k]=nf;
 inbox10({cat:ROLE[f.k].cat,title:'A new '+ROLE[f.k].t.toLowerCase()+': '+nf.n,from:'Your office',body:'<p class="pt" style="font-size:12px">'+old+' is gone. '+nf.n+' takes the post with a clean file and no memory of what you did before, which is both an opportunity and a warning.</p>'});
 wnews('A new '+ROLE[f.k].t.toLowerCase()+' takes office: '+nf.n+'.');
}
function resolve(id,i){
 const ev=EVENTS.find(function(e){return e.id===id});if(!ev||!ev.ch)return;
 const f=CH.fig[ev.ch.k];if(!f)return;
 apply(f,ev.ch.kind,i);f.cr=null;f.lastCr=S.day;
 const ix=EVENTS.indexOf(ev);if(ix>=0)EVENTS.splice(ix,1);
}
/* our own deadline: silence is an answer and it costs */
function expire(f){
 const myId=f.cr.id;const kind=f.cr.kind;apply(f,kind,-1);f.cr=null;f.lastCr=S.day;
 if(S.scene9&&S.scene9.id===myId){try{closeModal()}catch(e){}S.scene9=null}
 const ev=EVENTS.find(function(e){return e.id&&/^ch_/.test(e.id)&&e.ch&&e.ch.k===f.k});if(ev){const ix=EVENTS.indexOf(ev);if(ix>=0)EVENTS.splice(ix,1)}
 try{inbox10({cat:ROLE[f.k].cat,title:'You left it unanswered: '+f.n,from:ROLE[f.k].voice,body:'<p class="pt" style="font-size:12px">You did not answer, so it was settled without you.</p>'})}catch(e){}
}

/* what their memories do to where loyalty settles */
function memSum(f){let s=0;f.mem.forEach(function(m){s+=m.v>0?m.v:m.v*1.4});return s}

/* ---------- the day ---------- */
function tick(){
 if(!MY||S.over||!S.day)return;
 const list=all();
 list.forEach(function(f){
  remember(f);
  const t=Math.max(0,Math.min(100,target(f.k)+memSum(f)));
  f.loy=Math.max(0,Math.min(100,f.loy+(t-f.loy)*0.03));
  if(!isFinite(f.loy))f.loy=55;
  if(f.cr){
   if(S.scene9&&S.scene9.id===f.cr.id){if(S.day-f.cr.day>=6)expire(f);return}
   /* the card was answered by pick9 (our wrapper resolves it) or dropped by a reload: rebuild or settle */
   const ev=EVENTS.find(function(e){return e.id===f.cr.id});
   if(!ev){mkCrisis(f,f.cr.kind,f.cr.day);if(!S.scene9){S.scene9={id:f.cr.id,tk:{n:f.n},d0:S.day,seen:0}}return}
   if(!S.scene9){S.scene9={id:f.cr.id,tk:{n:f.n},d0:f.cr.day,seen:1}}
   if(S.day-f.cr.day>=6)expire(f);
   return;
  }
  if(f.loy<TURN&&!S.scene9&&S.day-(f.lastCr||-999)>60)fire(f);
 });
 /* loyalty that pays */
 if(on('opp')&&(S.opp||0)>20)S.opp=Math.max(0,(S.opp||0)-0.05);
 if(on('party'))S.appr=Math.max(0,Math.min(100,(S.appr||50)+0.02));
}
P3.onDay(tick);

/* ---------- answer hook ---------- */
const _p9=pick9;
pick9=function(i){const it=S.scene9;const id=it&&it.id&&/^ch_/.test(it.id)?it.id:null;const r=_p9.apply(this,arguments);
 try{if(id&&!S.scene9)resolve(id,i)}catch(e){console.log('ch resolve',e)}return r};

/* ---------- the bonuses ---------- */
const _rb=rbonus;
rbonus=function(k){let v=_rb.apply(this,arguments);try{if(k==='war'&&MY&&on('gen'))v+=0.02}catch(e){}return v};
const _pd=perDay;
perDay=function(){const o=_pd.apply(this,arguments);try{if(MY&&o&&on('fin')&&isFinite(o.coins)){const c=Object.assign({},o);c.coins=o.coins*1.02;return c}}catch(e){}return o};

/* ---------- screen ---------- */
function openTalk95(k){
 const f=fig(k),r=ROLE[k];
 let h='<div style="display:flex;gap:9px;align-items:center;margin-bottom:6px"><div style="flex:none">'+crest(f,50)+'</div>'
  +'<div><b style="font-size:13px">'+f.n+'</b><div style="font-size:11px;opacity:.85">'+r.t+'</div><div style="font-size:11px">Loyalty <b>'+Math.round(f.loy)+'</b>/100</div></div></div>';
 h+='<div style="font-size:11px;opacity:.85;margin-bottom:4px">Wants '+r.wants+'.</div>';
 h+=P3.bar(f.loy/100,f.loy<TURN?'#b3261e':f.loy>=70?'#2a8a3a':'#b8912f');
 h+='<div style="font-size:11px;margin:4px 0 2px">'+(f.loy>=70?'<b style="color:#2e6a2a">With you: '+r.bonus+'</b>':f.loy<TURN?'<b style="color:#a81818">About to turn. '+r.miss+'</b>':'<span style="opacity:.85">Steady. No bonus until loyalty passes 70.</span>')+'</div>';
 h+='<div style="font-size:12px;margin-top:6px"><b>What they remember</b></div>';
 if(!f.mem.length)h+='<div style="font-size:11px;opacity:.8">Nothing yet. They are still deciding what kind of government this is.</div>';
 f.mem.slice(0,8).forEach(function(m){h+=P3.row('<span style="font-size:11px">Day '+m.d+': '+m.t+'</span>','<span style="font-size:11px;color:'+(m.v>0?'#2e6a2a':'#a81818')+'">'+(m.v>0?'+':'')+m.v+'</span>')});
 P3.card(f.n+' - '+r.t,h);
}
function openPeople95(){
 const nar=(window.innerWidth||900)<520;
 const list=all();
 let h=nar?'':'<div style="font-size:10.5px;opacity:.85;margin-bottom:4px">Six people run what you decide. Each one remembers your choices by name, and each one can stop working for you.</div>';
 list.forEach(function(f){
  const r=ROLE[f.k],last=f.mem[0];
  const col=f.loy<TURN?'#b3261e':f.loy>=70?'#2a8a3a':'#b8912f';
  const nm='<b style="font-size:11.5px">'+f.n+'</b>';
  const rl='<span style="font-size:10px;color:#5a4a28">'+r.t+'</span>';
  h+='<div style="display:flex;gap:7px;align-items:center;padding:1px 0;border-bottom:1px solid rgba(120,90,30,.22)">'
   +'<div style="flex:none">'+crest(f,nar?22:24)+'</div>'
   +'<div style="flex:1;min-width:0">'
   +(nar?('<div style="line-height:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+nm+'</div>'
        +'<div style="display:flex;align-items:center;gap:5px;line-height:11px;margin-top:1px">'
        +'<div style="flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+rl+'</div>'
        +'<div style="flex:none;font-size:11px;font-weight:700;color:#3a2a10">'+Math.round(f.loy)+'</div></div>'
        +'<div style="margin-top:2px">'+P3.bar(f.loy/100,col,4)+'</div>')
      :('<div style="line-height:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+nm+' '+rl+'</div>'
        +'<div style="display:flex;align-items:center;gap:6px;margin-top:2px">'
        +'<div style="flex:0 1 300px;min-width:48px">'+P3.bar(f.loy/100,col,4)+'</div>'
        +'<div style="flex:none;font-size:11px;font-weight:700;line-height:11px;color:#3a2a10">'+Math.round(f.loy)+'</div></div>'))
   +'</div>'
   +'<div style="flex:none;cursor:pointer;font-size:10px;font-weight:700;color:#3a2a10;padding:3px 9px;border-radius:5px;border:1px solid #8a6b22;background:linear-gradient(#f6e4ac,#cfa74f 55%,#a5822f);box-shadow:inset 0 1px 0 rgba(255,255,255,.55),0 1px 1px rgba(0,0,0,.22);text-shadow:0 1px 0 rgba(255,255,255,.3)" onclick="closeModal();P3CH.talk(\''+f.k+'\')">Talk</div>'
   +'</div>';
 });
 h+='<div style="font-size:10px;line-height:12px;opacity:.78;margin-top:3px">Above 70 they earn the bonus. Below 35 they turn: a resignation, a leak, a defection, or worse if it is the general.</div>';
 P3.card('Your people',h);
}
window.P3CH={open:openPeople95,talk:openTalk95,all:all,fig:fig,resolve:resolve,fire:fire,apply:apply,tick:tick,target:target,replace:replace};
P3.reg('people','Your people','Six named figures: the general, the finance minister, the spymaster, the party chairman, the foreign minister and the opposition leader. They remember your decisions and they can turn.',openPeople95,
 function(){const l=all();const bad=l.filter(function(f){return f.loy<TURN}).length;
  const min=Math.round(Math.min.apply(null,l.map(function(f){return f.loy})));
  return bad?(bad+' of six unhappy, lowest '+min):('all six steady, lowest '+min);});
/* keep the row high in the hub so it is seen without scrolling */
try{const sx=P3.sys;const ix=sx.findIndex(function(s){return s.id==='people'});if(ix>1){const s=sx.splice(ix,1)[0];sx.splice(1,0,s)}}catch(e){}

/* ---------- test: #p3t96 ---------- */
if(/^#p3t96/.test(location.hash)){setTimeout(function(){const out={err:[]};
 window.addEventListener('error',function(e){out.err.push(String(e.message))});
 try{
  P3.testGame('EGY');P3.st().tut={i:0,done:1};closeModal();S.hoff=1;S.speed=0;
  /* hold the story and the random director back so the gate measures this module, not them */
  S.p3.story.nextDay=99999;S.d24next=99999;S.calm50=0;S.scene9=null;
  const L=all();out.n=L.length;out.names=L.map(function(f){return f.n}).join('|');
  if(L.length!==6)out.err.push('not six figures');
  L.forEach(function(f){if(!f.n||!isFinite(f.loy))out.err.push('bad figure '+f.k)});
  const sur=L.map(function(f){return f.n.split(/\s+/).pop().toLowerCase()});
  if(new Set(sur).size!==L.length)out.err.push('two figures share a surname');
  const fst=L.map(function(f){return f.n.split(/\s+/)[0].toLowerCase()});
  if(new Set(fst).size!==L.length)out.err.push('two figures share a first name');
  if(new Set(L.map(function(f){return Math.round(f.loy)})).size<4)out.err.push('starting loyalty looks cloned');
  /* memory: a story flag moves the right person */
  const g0=fig('gen').loy;S.fl10=S.fl10||{};S.fl10.purge_army=1;S.day=Math.max(S.day||0,2);tick();
  out.genDrop=Math.round(g0-fig('gen').loy);out.mem=fig('gen').mem.length;
  if(!(fig('gen').loy<g0))out.err.push('purge did not cost the general');
  if(!fig('gen').mem.length)out.err.push('no memory recorded');
  const o0=fig('opp').loy;S.fl10.crackdown=1;tick();out.oppDrop=Math.round(o0-fig('opp').loy);
  if(!(fig('opp').loy<o0))out.err.push('crackdown did not cost the opposition leader');
  /* a crisis fires, shows a real card, and an answer lands */
  S.scene9=null;fig('gen').loy=10;fig('gen').lastCr=-999;tick();
  const me=S.scene9?EVENTS.find(function(e){return e.id===S.scene9.id}):null;
  out.fired=!!(S.scene9&&/^ch_/.test(S.scene9.id));out.kind=me&&me.ch&&me.ch.kind;
  if(!out.fired)out.err.push('no crisis card at loyalty 10');
  if(S.scene9){openScene9();const d=document.querySelector('.dlg');out.card=!!d&&/officers|resignation|journalist/i.test(d.innerText);if(!out.card)out.err.push('crisis card did not render');
   const before=fig('gen').loy;pick9(0);out.afterPick=!!S.scene9?'open':'closed';
   if(S.scene9)out.err.push('card not closed by pick9');
   if(!(fig('gen').loy>before))out.err.push('answer did not change loyalty ('+Math.round(before)+' -> '+Math.round(fig('gen').loy)+')');
   if(fig('gen').cr)out.err.push('crisis not cleared after the answer');
  }
  /* silence is an answer */
  all().forEach(function(f){if(f.k!=='spy')f.loy=80});S.scene9=null;fig('spy').loy=8;fig('spy').lastCr=-999;tick();
  out.spyFired=!!(S.scene9&&/^ch_/.test(S.scene9.id));if(!out.spyFired)out.err.push('no spy crisis');
  if(out.spyFired){for(let i=0;i<8;i++){S.day++;tick()}out.spyCr=!!fig('spy').cr;out.spyCard=!!S.scene9;
   if(fig('spy').cr)out.err.push('silence never settled');
   if(S.scene9)out.err.push('card still open after the deadline');}
  /* the same figure cannot fire twice inside five days, and never two crises at once */
  {S.scene9=null;const f2=fig('party');f2.cr=null;
   f2.lastCr=S.day-1;fire(f2);
   if(S.scene9)out.err.push('double-fire: a crisis fired one day after the last one');
   S.scene9=null;f2.cr={id:'held',kind:'resign',day:S.day};fire(f2);
   if(S.scene9)out.err.push('double-fire: a second crisis opened while one was still open');
   f2.cr=null;f2.lastCr=S.day-30;fire(f2);
   out.reFires=!!S.scene9;
   if(!S.scene9)out.err.push('double-fire: a legitimate crisis was blocked by the guard');
   S.scene9=null;f2.cr=null}
  /* the screen lists six */
  closeModal();P3CH.open();const t=document.body.innerText;
  out.screen=/Your people/.test(t)&&L.every(function(f){return t.indexOf(f.n)>=0});
  if(!out.screen)out.err.push('screen missing a figure');closeModal();
  /* stability */
  for(let i=0;i<60;i++){S.day++;tick()}
  if(all().some(function(f){return !isFinite(f.loy)}))out.err.push('nan loyalty');
 }catch(e){out.err.push('x '+e.message+' @'+(e.stack||'').split('\n')[1])}
 P3.report('P3T96',out)},1500)}
})();
