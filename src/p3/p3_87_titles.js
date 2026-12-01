/* p3_87_titles (lane 5): a decision's mail rows, expired mail, outcome mail and chronicle lines follow the UI language.
   The core stores the title and the body as text once, in the language of that moment. Here each mail and chronicle line is tagged with
   its decision id (and the option picked); on every inbox / chronicle open the text is rebuilt in the current language from the decision's
   authored English / Arabic text. Test #p3t87 walks every decision in EVENTS through arrival, expiry and answer, in both languages. */
(function(){
const ar=function(){try{return PREF22&&PREF22.lang==='ar'}catch(e){return false}};
const evOf=function(id){return (typeof EVENTS!=='undefined'?EVENTS:[]).find(function(e){return e.id===id})};
const A={exp:'\u0627\u0646\u062a\u0647\u062a \u0645\u0647\u0644\u0629 \u0627\u0644\u0642\u0631\u0627\u0631: ',
 expBody:'<p class="pt" style="font-size:12px">\u0644\u0645 \u062a\u062c\u0628 \u0641\u064a \u0627\u0644\u0648\u0642\u062a \u0627\u0644\u0645\u0646\u0627\u0633\u0628\u060c \u0641\u0627\u0646\u0642\u0636\u0649 \u0627\u0644\u0623\u0645\u0631. \u0644\u0645 \u064a\u064f\u0637\u0628\u0651\u0642 \u0623\u064a \u062e\u064a\u0627\u0631 \u0648\u0644\u0645 \u064a\u062a\u063a\u064a\u0651\u0631 \u0634\u064a\u0621.</p>',
 expBody1:'<p class="pt">\u0644\u0645 \u064a\u064f\u0642\u062f\u0651\u0645 \u062c\u0648\u0627\u0628. \u0627\u0646\u0642\u0636\u0649 \u0627\u0644\u0623\u0645\u0631.</p>',
 chose:'\u0627\u062e\u062a\u0631\u062a: ',
 pass:function(t){return '\u062a\u0631\u0643\u062a \u0623\u0645\u0631 \u00ab'+t+'\u00bb \u064a\u0645\u0636\u064a.'}};
const E={exp:'Decision expired: ',expBody:'<p class="pt" style="font-size:12px">You did not answer in time, so the matter passed. No option was applied and nothing changed.</p>',
 expBody1:'<p class="pt">No answer was given. The matter passed.</p>',chose:'You chose: ',pass:function(t){return 'You let the matter of "'+t+'" pass.'}};
function T(){return ar()?A:E}
const story=function(id){try{return !!(window.P3S&&P3S.byId&&P3S.byId(id))}catch(e){return false}};
function loc(m){try{if(!m||!m.eid||story(m.eid))return;const ev=evOf(m.eid);if(!ev)return;const t=tok10(ev.title,m.tk||{}),L=T();
 if(m.kind==='in')m.title=t;
 else if(m.kind==='exp'){m.title=L.exp+t;m.body=L.expBody}
 else if(m.kind==='exp1'){m.title=t;m.body=L.expBody1}
 else if(m.kind==='out'){m.title=t;const o=ev.opts&&ev.opts[m.oi];if(o)m.body='<p class="pt">'+L.chose+'<b>'+tok10(o.t,m.tk||{})+'</b>.</p><p class="pt" style="font-size:12px">'+((window.P3LB&&P3LB.withSnap&&typeof m.c0==="number")?P3LB.withSnap(m.c0,function(){return pv10(o,m.tk||{})}):pv10(o,m.tk||{}))+'</p>'}
 }catch(e){}}
function locChron(c){try{if(!c||!c.eid||story(c.eid))return;const ev=evOf(c.eid);if(!ev)return;
 if(c.kind==='exp')c.t=T().pass(tok10(ev.title,c.tk||{}));
 else if(c.kind==='out'){const o=ev.opts&&ev.opts[c.oi];if(o&&o.log)c.t=tok10(o.log,c.tk||{})}}catch(e){}}
P3.locMail=loc;
const _i=inbox10;inbox10=function(m){
 try{if(m&&m.ev&&S.scene9&&S.scene9.id===m.ev&&!story(m.ev)){m.eid=m.ev;m.kind='in';m.tk=Object.assign({},S.scene9.tk||{})}
 else if(m&&/^Decision expired: /.test(m.title||'')&&S.scene9&&!story(S.scene9.id)){m.eid=S.scene9.id;m.kind='exp';m.tk=Object.assign({},S.scene9.tk||{});
  (S.inbox10||[]).forEach(function(x){if(x.eid===m.eid&&x.kind==='in'&&!x.ev)x.kind='exp1'})}}catch(e){}
 return _i.apply(this,arguments)};
const _c=chron9;chron9=function(t){const r=_c.apply(this,arguments);try{const c=S.chron&&S.chron[0];if(c&&c.t===t&&S.scene9&&!story(S.scene9.id)&&/^You let the matter of "/.test(t)){c.eid=S.scene9.id;c.kind='exp';c.tk=Object.assign({},S.scene9.tk||{})}}catch(e){}return r};
const _p=pick9;pick9=function(i){const it=S.scene9;const ib=it&&(S.inbox10||[]).find(function(m){return m.ev===it.id});const c0=S.chron&&S.chron[0];const cc0=S.coins;const r=_p.apply(this,arguments);
 try{if(it&&ib&&ib.ev===null&&!story(it.id)){ib.eid=it.id;ib.kind='out';ib.oi=i;ib.c0=cc0;ib.tk=Object.assign({},it.tk||{})}
  const c=S.chron&&S.chron[0];if(it&&!story(it.id)&&c&&c!==c0){c.eid=it.id;c.kind='out';c.oi=i;c.tk=Object.assign({},it.tk||{})}}catch(e){}return r};
const _om=openMail;openMail=function(){(S.inbox10||[]).forEach(loc);return _om.apply(this,arguments)};

/* chronicle: agenda and briefing sentences are built from names; give them authored Arabic forms */
const cn=function(iso){try{return tok10('{c}',{c:iso})}catch(e){return iso}};
const rn=function(r){try{return tok10('{res}',{res:r})}catch(e){return r}};
const _id=ident9;ident9=function(){const r=_id.apply(this,arguments);
 try{if(r&&ar()&&r.agenda){if(/^Deter /.test(r.agenda)&&r.rival)r.agenda='\u0631\u062f\u0639 '+cn(r.rival.iso);else if(/^Secure /.test(r.agenda)&&r.need)r.agenda='\u062a\u0623\u0645\u064a\u0646 '+rn(r.need);else if(r.agenda==='Grow the economy')r.agenda='\u062a\u0646\u0645\u064a\u0629 \u0627\u0644\u0627\u0642\u062a\u0635\u0627\u062f'}}catch(e){}return r};
const _b9=brief9;brief9=function(){if(!ar())return _b9.apply(this,arguments);
 try{const I=ident9();if(!I)return[];const me=CD[MY];
  const sz=me.pop>1e8?'\u0642\u0648\u0629 \u0639\u0638\u0645\u0649':me.pop>3e7?'\u0642\u0648\u0629 \u0625\u0642\u0644\u064a\u0645\u064a\u0629':me.pop>5e6?'\u062f\u0648\u0644\u0629 \u0645\u062a\u0648\u0633\u0637\u0629':'\u062f\u0648\u0644\u0629 \u0635\u063a\u064a\u0631\u0629';
  const o=['\u0623\u0646\u062a \u062a\u0642\u0648\u062f '+cn(MY)+'\u060c '+sz+' \u064a\u0628\u0644\u063a \u0639\u062f\u062f \u0633\u0643\u0627\u0646\u0647\u0627 '+fmt(me.pop)+' \u0646\u0633\u0645\u0629.'];
  if(I.rival)o.push('\u0623\u0643\u0628\u0631 \u0645\u0627 \u064a\u0642\u0644\u0642\u0643 \u0647\u0648 '+cn(I.rival.iso)+(I.rival.army>me.army?'\u060c \u0648\u062c\u064a\u0634\u0647\u0627 \u0623\u0643\u0628\u0631 \u0645\u0646 \u062c\u064a\u0634\u0643.':'\u060c \u062f\u0648\u0644\u0629 \u0645\u062c\u0627\u0648\u0631\u0629 \u0639\u0644\u064a\u0643 \u0623\u0646 \u062a\u0631\u0627\u0642\u0628\u0647\u0627.'));
  if(I.patron)o.push('\u0623\u0642\u0631\u0628 \u0623\u0635\u062f\u0642\u0627\u0626\u0643 \u0647\u0648 '+cn(I.patron.iso)+' (\u0627\u0644\u0639\u0644\u0627\u0642\u0627\u062a '+Math.round(I.rel(I.patron.iso))+').');
  o.push(I.need?'\u064a\u0646\u0642\u0635\u0643 '+rn(I.need)+'.':'\u0644\u062f\u064a\u0643 \u0627\u0644\u0645\u0648\u0627\u0631\u062f \u0627\u0644\u0623\u0633\u0627\u0633\u064a\u0629.');
  if(I.give)o.push('\u064a\u0645\u0643\u0646\u0643 \u0628\u064a\u0639 '+rn(I.give)+'.');
  return o}catch(e){return _b9.apply(this,arguments)}};
/* the chronicle agenda line is stored text: rebuild it when the language changed since it was stored */
const _ag=agenda9;agenda9=function(){const L=ar()?'ar':'en';if(S.agenda9&&(S.agLang||'en')!==L)S.agenda9=null;const r=_ag.apply(this,arguments);S.agLang=L;return r};
const _oc=openChron9;openChron9=function(){try{agenda9()}catch(e){}(S.chron||[]).forEach(locChron);return _oc.apply(this,arguments)};

if(/^#p3t87/.test(location.hash)){setTimeout(async function(){const out={err:[]};
 const sl=function(ms){return new Promise(function(r){setTimeout(r,ms)})};
 window.addEventListener('error',function(e){out.err.push(String(e.message))});
 try{
  P3.testGame('EGY');closeModal();S.hoff=1;S.speed=0;S.coins=1e12;S.d24next=1e12;try{P3.st().story.nextDay=1e9}catch(e){}
  const setL=function(l){PREF22.lang=l;try{lang22()}catch(e){};try{AR4apply()}catch(e){}};
  const lat=function(s){return (s.replace(/<[^>]*>/g,' ').replace(/\b[A-Z][A-Z0-9]{1,}\b/g,'').replace(/\b\d[\w.,%]*\b/g,'').replace(/\b[a-z]\b/g,'').match(/[A-Za-z]{3,}/g)||[])};
  const AR=/[\u0600-\u06FF]/;
  const ids=EVENTS.map(function(e){return e.id}).filter(function(id){return !(window.P3S&&P3S.byId&&P3S.byId(id))});out.storySkipped=EVENTS.length-ids.length;
  const tx=function(d){if(!d)return '';const w=document.createTreeWalker(d,NodeFilter.SHOW_TEXT);const a=[];let n;while(n=w.nextNode()){let t=n.nodeValue;if(PREF22.lang==='ar'&&window.AR4tu){const r=(t.trim()&&AR4tu(t.trim()))||(window.P3&&P3.arUiFix&&P3.arUiFix(t));if(r)t=r}a.push(t)}return a.join(' ')};const store={en:{},ar:{}};
  for(const L of ['en','ar']){setL(L);
   for(const id of ids){const ev=evOf(id);if(!ev)continue;
    const tk0=(function(){const o={};JSON.stringify([ev.title,ev.text,ev.opts,ev.adv]).replace(/\{(\w+)\}/g,function(m,k){o[k]=(k==='res'||k==='give')?'wood':'FRA'});return o})();
    const mk=function(){S.inbox10=[];S.chron=[];S.scene9={id:id,d0:S.day,tk:Object.assign({},tk0)};const c=card10(S.scene9);inbox10({cat:c.cat,title:c.title,from:'x',ev:id})};
    mk();S.scene9.d0=S.day-40;S.d24next=1e12;try{tickDay()}catch(e){out.err.push('tick '+id+' '+e.message)}
    const exp=JSON.parse(JSON.stringify({m:S.inbox10,c:S.chron||[]}));
    const outs=[];const n=(ev.opts||[]).length;[0,n-1].filter(function(v,i,a){return v>=0&&a.indexOf(v)===i}).forEach(function(oi){mk();S.coins=1e12;try{pick9(oi)}catch(e){out.err.push('pick '+id+' '+e.message)}outs.push(JSON.parse(JSON.stringify({m:S.inbox10,c:S.chron||[]})))});
    store[L][id]={exp:exp,outs:outs}}}
  let n=0,bad=[],mails=0,seenExp=0;
  for(const B of ['en','ar']){setL(B);
   for(const A of ['en','ar']){for(const id of ids){const s=store[A][id];if(!s)continue;n++;
    for(const set of [s.exp].concat(s.outs)){S.inbox10=JSON.parse(JSON.stringify(set.m));S.chron=JSON.parse(JSON.stringify(set.c));
     if(set===s.exp)seenExp+=S.inbox10.some(function(m){return m.kind==='exp'})?1:0;
     const txt=[];
     for(let i=0;i<S.inbox10.length;i++){mails++;S.msel11=i;openMail(i);const d=[].slice.call(document.querySelectorAll('.dlg')).pop();try{AR4apply()}catch(e){};txt.push(tx(d));closeModal()}
     openChron9();const d=[].slice.call(document.querySelectorAll('.dlg')).pop();try{AR4apply()}catch(e){};txt.push(tx(d));closeModal();
     const all=txt.join('\n');
     if(B==='en'&&AR.test(all))bad.push('A'+A+'>en '+id+': arabic '+(all.match(/.{0,20}[\u0600-\u06FF]+.{0,12}/)||[''])[0]);
     if(B==='ar'){const w=lat(all.replace(/[\u0600-\u06FF]+/g,' ').replace(/\b(Inbox|All|Diplomacy|Military|Research|Home|Intel|Close|Delete|messages|Select|message)\b/g,''));if(w.length)bad.push('A'+A+'>ar '+id+': '+w.slice(0,4).join(',')+' @ '+all.replace(/\s+/g,' ').split(w[0])[0].slice(-25)+'['+w[0]+']'+(all.split(w[0])[1]||'').slice(0,25))}}}}}
  /* the Treasurer monthly report (a stored English body, not a decision) with the short-power and short-of lines, which only appear in some games */
  setL('ar');S.inbox10=[];S.chron=[];inbox10({cat:'economy',title:'Treasurer: monthly report',from:'Treasurer',body:'<p class="pt" style="font-size:12px">Treasury: <b>5.0k</b>. Income per day: <b>120</b>.</p><p class="pt" style="font-size:12px">Power: 90 made, 95 used (<b style="color:#b02020">short</b>). Mood: 55%. Tax rate: 20.</p><p class="pt" style="font-size:12px;color:#b02020">Short of: iron, wood.</p>'});
  S.msel11=0;openMail(0);{const d=[].slice.call(document.querySelectorAll('.dlg')).pop();const w=lat(tx(d).replace(/[\u0600-\u06FF]+/g,' ').replace(/\b(Inbox|All|Diplomacy|Military|Research|Home|Intel|Close|Delete|messages|Select|message)\b/g,''));out.treasurer=w.join(',');if(w.length)bad.push('treasurer mail: '+w.slice(0,5).join(','))}closeModal();
  out.decisions=ids.length;out.walks=n;out.mails=mails;out.expiredMails=seenExp;out.leaks=bad.length;const cat={};bad.forEach(function(b){const k=b.replace(/^A\w+>(en|ar) [^:]+: /,'').slice(0,100);cat[k]=(cat[k]||0)+1});out.cats=Object.keys(cat).sort(function(a,b){return cat[b]-cat[a]}).slice(0,14).map(function(k){return cat[k]+'x '+k});out.sample=bad.slice(0,3);
  if(bad.length)out.err.push(bad.length+' leaks, first: '+bad[0]);
  if(seenExp<ids.length*2*0.9)out.err.push('expiry mails missing: '+seenExp);
 }catch(e){out.err.push('x '+e.message)}
 P3.report('P3T87',out)},3000)}
})();
