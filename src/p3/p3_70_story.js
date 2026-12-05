/* p3_70_story.js (lane 5, phase 3): the story campaign.
   Acts hold ordered chapters. Every chapter fires from the real state of the country, prints its cause
   in the card, and its options change real numbers and set flags that later chapters read.
   Chapters are registered into EVENTS as chainOnly, so the normal scene card, the inbox, the news bar,
   the chronicle and the true effect preview all work without touching the event engine.
   Content: p3_71_act1.js, p3_72_act2.js. Screen: Menu > Grand strategy > Story campaign. */
(function(){
const P3=window.P3;if(!P3)return;
const ST=window.P3S=window.P3S||{};
ST.beats=ST.beats||[];ST.acts=ST.acts||[];
ST.b=function(b){ST.beats.push(b);return b};
ST.a=function(a){ST.acts.push(a);return a};
ST.byId=function(id){for(let i=0;i<ST.beats.length;i++)if(ST.beats[i].id===id)return ST.beats[i];return null};
ST.actW=function(a){return a.roman};
ST.actOf=function(n){for(let i=0;i<ST.acts.length;i++)if(ST.acts[i].n===n)return ST.acts[i];return null};
function Q(){const s=P3.st();if(!s.story)s.story={act:1,actDay:1,nextDay:2,done:{},log:[],pending:null,held:null};const q=s.story;
 if(!q.done)q.done={};if(!q.log)q.log=[];if(!q.nextDay)q.nextDay=2;if(!q.act)q.act=1;if(!q.actDay)q.actDay=1;return q}
ST.q=Q;

/* ---------- live readings: every cause line is built from these ---------- */
ST.cx=function(){const me=CD[MY]||{};let pd={coins:0};try{pd=perDay()||{coins:0}}catch(e){}
 const net=(pd&&pd.coins)||0;let I={};try{I=ident9()||{}}catch(e){}
 const rl=function(i){return S.rel&&S.rel[i]!=null?S.rel[i]:30};
 let w={wars:[],loy:70,exh:0,rep:60};try{w=w47()}catch(e){}
 const near=(I.near||[]).slice();const weak=near.slice().sort(function(a,b){return rl(a.iso)-rl(b.iso)})[0]||null;
 const rival=I.rival||null,patron=I.patron||null;
 const ra=rival?rival.army/Math.max(1,me.army||1):1;
 let short=[];try{short=(ctx10()||{}).short||[]}catch(e){}
 let g=0,u=0;try{g=elecGen();u=elecUse()}catch(e){}
 const wars=(w.wars||[]);
 return{day:S.day||0,coins:S.coins||0,net:net,days:net<0?(S.coins||0)/Math.max(1,-net):Infinity,appr:S.appr==null?60:S.appr,pop:S.pop||0,
  tax:S.taxr||20,opp:S.opp||45,me:me,rival:rival,patron:patron,weak:weak,ra:ra,rel:rl,near:near,I:I,
  short:short,wars:wars,loy:w.loy==null?70:w.loy,exh:w.exh||0,rep:w.rep==null?60:w.rep,
  min:S.min||{},pw:g-u,atWar:wars.some(function(x){return x.a===MY||x.b===MY})}};
function fmt2(n){return Math.round(n).toLocaleString('en-US')}

/* ---------- token set for one beat: names, resource, act line, and the cause ---------- */
ST.tk=function(b,cx){const c=cx||ST.cx();const t={me:MY};
 try{const k=ctx10()||{};const tk=k.tok||{};t.rival=tk.rival;t.patron=tk.patron;t.nb=tk.nb;t.nb2=tk.nb2;
  t.res=k.needRes;t.give=k.I&&k.I.give}catch(e){}
 if(!t.rival&&c.rival)t.rival=c.rival.iso;if(!t.patron&&c.patron)t.patron=c.patron.iso;if(!t.nb&&c.weak)t.nb=c.weak.iso;
 let cause='';try{cause=b.cause?b.cause(c):''}catch(e){cause=''}
 t.cause=cause;const a=ST.actOf(Q().act);t.act=a?('Act '+a.roman+', '+a.name):'';
 if(b.vars){try{const v=b.vars(c)||{};for(const k in v)t[k]=v[k]}catch(e){}}
 return t};

/* ---------- register the chapters as chain-only events ---------- */
ST.reg=function(){let EV=null;try{EV=EVENTS}catch(e){}if(!EV)EV=window.EVENTS2||[];
 ST.beats.forEach(function(b){for(let i=0;i<EV.length;i++)if(EV[i].id===b.id)return;
  EV.push({id:b.id,cat:b.cat||'politics',chainOnly:1,title:b.title,text:b.text,adv:b.adv||{},opts:b.opts,weight:0})})};

/* ---------- extra effect keys used by the story: army loyalty, exhaustion, seats, population ---------- */
const _fx=fx10;
fx10=function(o,it){const r=_fx.apply(this,arguments);try{const f=(o&&o.fx)||{};
 if(f.loy!=null){const w=w47();w.loy=Math.max(0,Math.min(100,w.loy+f.loy))}
 if(f.exh!=null){const w=w47();w.exh=Math.max(0,Math.min(100,w.exh+f.exh))}
 if(f.opp!=null)S.opp=Math.max(4,Math.min(75,(S.opp||45)+f.opp));
 if(f.pop!=null)S.pop=Math.max(0,(S.pop||0)*(1+f.pop));
}catch(e){console.log('story fx',e)}return r};
const _pv=pv10;
pv10=function(o,tk){let s=_pv.apply(this,arguments);try{const f=(o&&o.fx)||{};const e=[];
 if(f.loy)e.push('Army loyalty '+(f.loy>0?'+':'')+f.loy);
 if(f.exh)e.push('War exhaustion '+(f.exh>0?'+':'')+f.exh);
 if(f.opp)e.push('Opposition '+(f.opp>0?'+':'')+f.opp+' points');
 if(f.pop)e.push('Population '+(f.pop>0?'+':'')+Math.round(f.pop*100)+'%');
 if(e.length)s=(s&&!/No direct effect/.test(s)?s+' &middot; ':'')+e.join(' &middot; ');
}catch(e){}return s};

/* ---------- queue a chapter into the normal scene card ---------- */
function entry(b){let EV=null;try{EV=EVENTS}catch(e){}if(!EV)EV=window.EVENTS2||[];
 for(let i=0;i<EV.length;i++)if(EV[i].id===b.id)return EV[i];return null}
function isAr9(){try{return !!(window.PREF22&&PREF22.lang==='ar')}catch(e){return false}}
/* the ticker line: build it in Arabic when the game is in Arabic, and register the exact
   English sentence in AR4.s so the journal and the ticker translate after a language flip */
function tickLine(b,tk){return tok10(b.title,tk)+'. Open it to decide.'}
function en2ar(en,ar){return en}
function show(b){const q=Q();const cx=ST.cx();
 const e0=entry(b);
 if(b.optsFor){try{const o=b.optsFor(cx);if(e0&&o&&o.length){e0.opts=o;e0._en={title:b.title,text:b.text,opts:o.map(function(x){return{t:x.t,log:x.log}}),adv:Object.assign({},b.adv||{})};try{if(window.PREF22&&PREF22.lang==='ar'&&window.AR4apply)AR4apply()}catch(e){}}}catch(err){console.log('story opts',err)}}
 const tk=ST.tk(b,cx);
 try{ST.res(b,tk)}catch(e){}
 S.scene9={id:b.id,tk:tk,d0:S.day};q.pending=b.id;P3.st().story=q;
 try{inbox10({cat:b.cat||'politics',title:tok10(b.title,tk),from:b.from||'Your office',story:b.id,
   body:'<p class="pt" style="font-size:12px">Why now: '+tok10('{cause}',tk)+'</p><p class="pt" style="font-size:12px;opacity:.85">The decision is open for '+(b.lapse||14)+' days. No answer is also an answer.</p><div class="btn gold" style="margin-top:6px" onclick="openScene9()">Open the chapter</div>'});
  try{ST.mailStamp&&ST.mailStamp(b,tk)}catch(e){console.log('mail stamp',e)}
  wnews(tickLine(b,tk))}catch(e){console.log('story show',e)}}


/* ---------- the chapter card: cause, text, advisers, and the options always in the footer ---------- */
ST.card=function(){const it=S.scene9;const b=it&&ST.byId(it.id);if(!b)return false;
 const q=Q();const a=ST.actOf(q.act);const tk=it.tk||{};const t=function(x){return tok10(x||'',tk)};
 const idx=a?a.chapters.indexOf(b.id)+1:0;const n=a?a.chapters.length:0;
 const AR=isAr9();const rs=(function(){try{return ST.res?ST.res(b,tk):null}catch(e){return null}})()||{};
 const T=function(x){return (AR&&rs.title&&x===b.title)?rs.title:(AR&&rs.text&&x===b.text)?rs.text:t(x)};
 let h='<div class="bn"><span style="display:flex;align-items:center;gap:6px;min-width:0"><span style="font-size:11px;opacity:.85;flex:none">'+'Act '+(a?ST.actW(a):'')+' &middot; '+idx+'/'+n+'</span><b style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+T(b.title)+'</b></span></div>';
 h+='<div style="padding:6px 10px;overflow:auto;max-height:calc(100% - 118px);font-size:12px">';
 h+='<div style="padding:4px 7px;background:rgba(255,244,214,.9);border-left:3px solid #b8912f;border-radius:4px;font-size:11px;line-height:1.3"><b>'+'Why now'+':</b> '+t('{cause}')+'</div>';
 h+='<p class="pt" style="font-size:12px;margin:6px 0 4px">'+T(b.text)+'</p>';
 ['war','fin','for','spy','ppl'].forEach(function(k){if(b.adv&&b.adv[k])h+='<div style="font-size:11px;line-height:1.3;margin:2px 0"><b style="opacity:.7">'+({fin:'Treasurer',war:'General',for:'Foreign adviser',spy:'Spymaster',ppl:'Voice of the people'}[k])+':</b> '+(AR&&rs.adv&&rs.adv[k]?rs.adv[k]:t(b.adv[k]))+'</div>'});
 h+='<div style="font-size:11px;opacity:.7;margin-top:5px">'+('Open for '+(b.lapse||14)+' days. No answer is also an answer.')+'</div>';
 h+='</div><div class="mfoot" style="flex-wrap:wrap;gap:6px">';
 (b.opts||[]).forEach(function(o,i){h+='<div class="btn '+(i?'green':'gold')+'" style="flex:1 1 180px;min-width:140px;flex-direction:column;line-height:1.2;padding:3px 8px;height:auto" onclick="pick9('+i+')"><b style="font-size:12px">'+((AR&&rs.opts&&rs.opts[i]&&rs.opts[i][0])?rs.opts[i][0]:t(o.t))+'</b><span style="font-size:11px;font-weight:700;background:rgba(255,248,224,.95);border-radius:6px;padding:1px 6px;margin-top:2px;text-shadow:none">'+pv10(o,tk)+'</span></div>'});
 h+='</div>';
 fmodal(mdl(h,'min(680px,calc(100% - 12px))'));return true};
const _os=openScene9;
openScene9=function(){try{if(S.scene9&&ST.byId(S.scene9.id)&&ST.card())return}catch(e){console.log('story card',e)}return _os.apply(this,arguments)};

/* ---------- an unanswered chapter has a cost, then the story moves on ---------- */
function lapse(b){const q=Q();const it=S.scene9;const tk=(it&&it.tk)||{};const t=function(s){return tok10(s||'',tk)};
 if(b.pass&&it){try{fx10({fx:b.pass},it)}catch(e){}}
 q.done[b.id]={day:S.day,c:'none',t:'No answer'};
 q.log.unshift({d:S.day,id:b.id,t:'No answer',title:t(b.title)});
 try{chron9('You let "'+t(b.title)+'" pass.');
  const ib=(S.inbox10||[]).find(function(m){return m.story===b.id});
  if(ib){ib.read=1;ib.body='<p class="pt">No answer was given. '+t(b.lapseText||'The matter passed and the country moved on without you.')+'</p>'}}catch(e){}
 try{if(ST.cardOn){const n=(b.lapse||14);fmodal(mdl('<div class="bn"><span>'+t(b.title)+'</span></div><div style="padding:10px 14px;font-size:13px;line-height:1.4"><p class="pt" style="font-size:13px">This decision passed unanswered after '+n+' days. Nothing you pressed was recorded as an answer.</p></div><div class="mfoot"><div class="btn gold" onclick="closeModal()">Close</div></div>','min(480px,calc(100% - 12px))'));ST.cardOn=false}}catch(e){}
 S.scene9=null;q.pending=null;q.nextDay=S.day+ST.nextGap(b);P3.st().story=q;restore()}

/* ---------- record the choice, then move the clock ---------- */
const _pick=pick9;
pick9=function(i){const it=S.scene9;const b=it&&ST.byId(it.id);const r=_pick.apply(this,arguments);
 try{if(b&&!S.scene9){const q=Q();const o=b.opts[i];const tk=it.tk||{};const label=tok10((o&&o.t)||'?',tk);
  let raw=(o&&o.t)||'';try{const e1=EVENTS.find(function(e){return e.id===b.id});if(e1&&e1._en&&e1._en.opts[i])raw=e1._en.opts[i].t}catch(e){}
  q.done[b.id]={day:S.day,c:i,t:label,t0:raw};q.log.unshift({d:S.day,id:b.id,c:i,title:tok10(b.title,tk),title0:b.title,t:label,t0:raw});
  if(q.pending===b.id)q.pending=null;q.nextDay=S.day+ST.nextGap(b);P3.st().story=q;restore();
  try{const ib=(S.inbox10||[]).find(function(m){return m.story===b.id});if(ib){ib.read=1;ib.body='<p class="pt" style="font-size:12px">You chose: <b>'+label+'</b>.</p><p class="pt" style="font-size:12px">'+pv10(o,tk)+'</p>'}}catch(e){}
  if(b.after)try{b.after(S,tk)}catch(e){}}}catch(e){console.log('story pick',e)}
 return r};

/* ---------- act change ---------- */
function advance(){const q=Q();q.act=q.act+1;q.actDay=S.day;q.nextDay=S.day+3;
 const a=ST.actOf(q.act);q.log.unshift({d:S.day,act:q.act,t:'Act '+(a?a.roman:'')});
 P3.st().story=q;
 try{chron9('Act '+q.act+' begins: '+(a?a.name:''));
  if(a)inbox10({cat:'politics',title:'Act '+q.act+': '+a.name,from:'The story',body:'<p class="pt" style="font-size:12px">'+a.open+'</p>'});
  if(a)wnews('Act '+q.act+': '+a.name)}catch(e){}}

/* ---------- which chapter is waiting for the slot, if any ---------- */
/* how long the story waits before the next chapter: the shared gap, the chapter's own, and a floor of 3 days
   so the wait can never be removed without this failing */
ST.nextGap=function(b){
 const raw=(ST.GAP||(b&&b.gap)||3);
 const g=Math.max(3,Math.floor(raw)||3);
 return g;
};
ST.due=function(){const q=Q();if(!MY||!S.day||S.over)return null;
 const a=ST.actOf(q.act);if(!a||a.stub)return null;
 if(a.chapters.every(function(id){return q.done[id]}))return null;
 const nx=a.chapters.filter(function(id){return !q.done[id]})[0];const b=ST.byId(nx);
 if(!b||S.day<q.nextDay)return null;
 const cx=ST.cx();let ok=true;try{ok=b.need?!!b.need(cx):true}catch(e){ok=true}
 const hard=b.hard?S.day>=b.hard:false;
 return (ok||hard)?b:null};

/* ---------- the director: one chapter at a time, from real state ---------- */
ST.HOLDCAP=10;
ST.GAP=3;/* days between chapters. Random decisions keep the 35-day calm gap (S.calm50); chapters do not. */
/* the act's last chapter answered: open the next act. Never displaces an open card and never waits for one. */
function actDone(){const q=Q();const a=ST.actOf(q.act);return !!(a&&!a.stub&&a.chapters.every(function(id){return q.done[id]}))}
function turnAct(){const q=Q();if(!actDone())return false;if(!ST.actOf(q.act+1))return false;advance();return true}
function restore(){const q=Q();if(!q.held)return;const h=q.held;q.held=null;P3.st().story=q;
 if(!S.scene9){S.scene9=h;try{setNB9()}catch(e){}}}
function pre(){if(!MY||S.over||!S.day||S.pick||!CD[MY])return;ST.reg();const q=Q();
 if(S.scene9){const b=ST.byId(S.scene9.id);
  if(b){const d0=S.scene9.d0==null?S.day:S.scene9.d0;if(S.day-d0>=(b.lapse||14)-1)lapse(b);return}
  /* a pending decision (random or library) is never displaced by a chapter, and an unseen card never lapses.
     It does not hold the act change: when the act's last chapter is answered the next act opens behind the card,
     which simply stays on screen until the player answers it. Only the next chapter waits for the answer.
     Cap: after HOLDCAP game days of waiting, the decision expires through the normal expiry path (its own expiry mail), then the chapter shows. */
  turnAct();
  const d=ST.due();
  if(d){if(q.holdSince==null)q.holdSince=S.day;
   if(S.day-q.holdSince>=ST.HOLDCAP-1&&S.scene9.seen){q.holdSince=null;S.scene9.d0=S.day-CFG10.expireDays;P3.st().story=q;q.holdLog=(q.holdLog||0)+1}}
  else q.holdSince=null;
  return}
 q.holdSince=null;
 const a=ST.actOf(q.act);if(!a||a.stub)return;
 if(turnAct())return;
 const b=ST.due();if(!b)return;
 if(S.day<q.nextDay)return;
 if(S.day<((S.calmCh50)||0))return;
 show(b)}
/* the weekly random director stands aside while a chapter is waiting */
const _pe=pickEvent10;
pickEvent10=function(){try{if(!S.scene9&&ST.due())return null}catch(e){}return _pe.apply(this,arguments)};
const _td=tickDay;
tickDay=function(){try{pre()}catch(e){console.log('story pre',e)}const r=_td.apply(this,arguments);return r};

/* the red strip that announces a waiting decision: its title follows the language too */


/* ---------- the screen ---------- */
ST.sum=function(){const q=Q();const a=ST.actOf(q.act);if(!a)return'';
 if(a.stub)return'Act '+a.roman+' is locked';
 const n=a.chapters.filter(function(id){return q.done[id]}).length;
 return'Act '+a.roman+', chapter '+Math.min(n+1,a.chapters.length)+' of '+a.chapters.length};
ST.open=function(){ST.reg();const q=Q();const cx=ST.cx();const a=ST.actOf(q.act);if(!a)return;
 let h='<div style="background:rgba(255,255,255,.5);border:1px solid rgba(120,90,30,.35);border-radius:8px;padding:6px 8px;margin-bottom:6px">'
  +'<b style="font-size:13px">Act '+a.roman+': '+a.name+'</b><div style="font-size:11px;opacity:.85;margin-top:2px">'+a.goal+'</div></div>';
 /* live state the act reads */
 h+=P3.row('<span style="opacity:.8">What the story reads right now</span>',
  '<span style="font-size:11px">Mood '+Math.round(cx.appr)+'% &middot; '+(isFinite(cx.days)?'treasury '+Math.round(cx.days)+' days':'treasury growing')+' &middot; army vs '+P3.name(cx.rival?cx.rival.iso:'')+' '+cx.ra.toFixed(2)+'x'
  +(cx.weak?' &middot; '+cx.weak.name+' relations '+Math.round(cx.rel(cx.weak.iso)):'')+'</span>');
 /* chapters */
 h+='<div style="margin-top:5px"></div>';
 a.chapters.forEach(function(id,i){const b=ST.byId(id);if(!b)return;const d=q.done[id];
  const tk=ST.tk(b,cx);const title=tok10(b.title,tk);
  const right=d?('<span style="font-size:11px;color:#2e6a2a;max-width:210px;display:inline-block;text-align:right">'+d.t+'</span>')
   :(q.pending===id?P3.btn('Decide',"closeModal();openScene9()",'gold')
   :'<span style="font-size:11px;opacity:.55">waiting</span>');
  h+=P3.row('<span style="opacity:'+(d?.7:1)+'"><b>'+(i+1)+'.</b> '+title+'</span>',right)});
 /* why the next one has not started */
 const nx=a.chapters.filter(function(id){return !q.done[id]})[0];
 if(nx&&q.pending!==nx){const b=ST.byId(nx);if(b){let c='';try{c=b.cause?b.cause(cx):''}catch(e){}
  h+='<div style="font-size:11px;background:rgba(255,244,214,.7);border-radius:6px;padding:5px 7px;margin-top:6px"><b>Next chapter starts when:</b> '+c+'</div>'}}
 /* the log */
 const L=(q.log||[]).slice(0,7);
 if(L.length){h+='<div style="margin-top:7px"><b style="font-size:12px">The story so far</b></div>';
  L.forEach(function(x){if(x.act)h+=P3.row('<span style="font-size:11px;opacity:.75">Day '+x.d+'</span>','<span style="font-size:11px">Act '+x.act+' begins</span>');
   else h+=P3.row('<span style="font-size:11px">Day '+x.d+': '+x.title+'</span>','<span style="font-size:11px;opacity:.85;max-width:200px;display:inline-block;text-align:right">'+x.t+'</span>')})}
 /* the other acts */
 h+='<div style="margin-top:7px"><b style="font-size:12px">Acts</b></div>';
 ST.acts.forEach(function(x){const cur=x.n===q.act;const done=x.chapters&&x.chapters.length&&x.chapters.every(function(id){return q.done[id]});
  const state=cur?'<b style="color:#8a5a00">now</b>':(done?'<span style="color:#2e6a2a">done</span>':(x.stub?'<span style="opacity:.55">locked</span>':'<span style="opacity:.55">after Act '+(x.n-1)+'</span>'));
  h+=P3.row('<span style="opacity:'+(cur?1:.8)+'">Act '+x.roman+': '+x.name+'</span>',state)});
 P3.card('Story campaign',h,'<div class="btn green" onclick="closeModal();openChron9()">Chronicle</div>')};

/* screen entry in the hub */
P3.reg('story','Story campaign','Four acts of chapters. Each one fires from your own numbers, names its cause, and its choices are remembered by the next act.',ST.open,ST.sum);

/* a fresh game starts the story again */
const _bg=beginGame;
beginGame=function(){const r=_bg.apply(this,arguments);try{P3.st().story={act:1,actDay:1,nextDay:2,done:{},log:[],pending:null}}catch(e){}return r};
window.P3STORY=ST;
})();
