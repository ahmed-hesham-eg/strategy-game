/* p3_83_leaks_test.js (lane 5): #p3t83 checks the Arabic mode for English leaks on the surfaces testers hit:
   the START HERE badge, the war button and its "more" label, the explain button title, the battle forecast line
   under the unit picker (once, in Arabic), the story ticker, the inbox row, the chapter card and its mail,
   after firing in Arabic and after an English->Arabic flip. */
(function(){
const ST=window.P3S;if(!ST)return;
const lat=function(t){return ((t||'').replace(/[\u2066\u2069]/g,'').match(/[A-Za-z]{3,}/g)||[])};
function force(id){const b=ST.byId(id);if(!b)return 'no beat '+id;
 const st=P3.st();st.story=st.story||{};const q=st.story;q.done=q.done||{};q.log=q.log||[];q.held=null;
 let ai=-1;ST.acts.forEach(function(a,i){if((a.chapters||[]).indexOf(id)>=0)ai=i});
 if(ai<0)return 'beat not in an act '+id;
 const a=ST.acts[ai];q.act=a.n;delete q.done[id];
 a.chapters.forEach(function(c){if(c===id)return;if((a.chapters||[]).indexOf(c)<(a.chapters||[]).indexOf(id))q.done[c]=q.done[c]||{day:S.day,c:'none',t:'No answer'}});
 q.nextDay=0;S.scene9=null;S.day=Math.max(S.day,(b.hard||1)+1);
 return null}
if(/^#p3t83/.test(location.hash)){setTimeout(async function(){const out={err:[]};
 const sl=function(ms){return new Promise(function(r){setTimeout(r,ms)})};
 window.addEventListener('error',function(e){out.err.push(String(e.message))});
 try{
  P3.testGame('EGY');P3.st().tut={i:0,done:1};closeModal();S.hoff=1;S.speed=0;S.coins=9e8;
  /* ---- 1..3: static labels ---- */
  PREF22.lang='ar';lang22();await sl(150);
  openSheet('IND',0);await sl(200);
  const tg=document.querySelector('.p3embtag');out.start=tg?tg.textContent:'none';
  if(!tg)out.err.push('no start-here badge');else if(lat(out.start).length)out.err.push('start badge latin: '+out.start);
  const wb=document.querySelector('#p3war .p3wb'),wm=document.querySelector('#p3war .p3wm');
  out.war=wb?wb.innerText.replace(/\n/g,' '):'none';out.more=wm?wm.innerText:'none';
  if(!wb)out.err.push('no war button');else if(lat(out.war).length)out.err.push('war button latin: '+out.war);
  if(!wm)out.err.push('no more label');else if(lat(out.more).length)out.err.push('more label latin: '+out.more);
  closeModal();await sl(150);
  const xb=document.getElementById('p3xbtn');out.xtitle=xb?xb.title:'none';
  if(!xb)out.err.push('no explain button');else if(lat(out.xtitle).length)out.err.push('explain title latin: '+out.xtitle);
  /* ---- 4: the forecast line under the picker, once and in Arabic ---- */
  try{openAttack('ISR')}catch(e){out.err.push('openAttack '+e.message)}
  await sl(500);let od=document.querySelector('.atk .odds');
  if(!od){try{renderAttack('ISR')}catch(e){}await sl(400);od=document.querySelector('.atk .odds')}
  if(!od)out.err.push('no odds block');
  else{const ll=lat(od.innerText);out.odds=od.innerText.replace(/\n+/g,' | ').slice(0,160);
   if(ll.length)out.err.push('odds latin: '+ll.join(','));
   const lines=od.innerText.split('\n').map(function(s){return s.trim()}).filter(Boolean);
   if(lines.length!==1)out.err.push('odds shows '+lines.length+' lines: '+lines.join(' / '))}
  closeModal();await sl(150);
  /* ---- 5..6: a fired chapter, ticker, inbox, card, mail ---- */
  for(const mode of ['ar','en>ar']){
   for(const id of ['a1_oath','a1_books','a1_neighbour']){
    closeModal();S.scene9=null;S.inbox10=[];S.chron=[];
    PREF22.lang=mode==='ar'?'ar':'en';lang22();await sl(120);
    const bad=force(id);if(bad){out.err.push(bad);continue}
    tickDay();await sl(200);
    if(!S.scene9||S.scene9.id!==id){out.err.push('did not fire '+id+' '+mode+' got '+(S.scene9&&S.scene9.id));continue}
    if(mode!=='ar'){PREF22.lang='ar';lang22();await sl(200)}
    const tag=mode+' '+id+': ';
    const toastT=document.getElementById('toast').textContent;
    const nb=(document.querySelector('#newsbar span')||{}).textContent||'';
    const tl=lat(toastT);if(tl.length)out.err.push(tag+'toast latin '+tl.join(',')+' | '+toastT);
    const nl=lat(nb);if(nl.length)out.err.push(tag+'ticker latin '+nl.join(',')+' | '+nb);
    out['ticker '+tag]=nb.slice(0,80);
    const mm=(S.inbox10||[]).find(function(m){return m.story===id||(m.lbk&&m.lbk.id===id)});
    if(!mm)out.err.push(tag+'no inbox mail');
    openMail();await sl(250);
    const md=[].slice.call(document.querySelectorAll('.dlg')).pop();const mt=md?md.innerText:'';
    const ml=lat(mt);if(ml.length)out.err.push(tag+'mail pane latin '+ml.slice(0,6).join(','));
    if(mm){const rl=lat(mm.title);if(rl.length)out.err.push(tag+'inbox row latin '+mm.title);out['row '+tag]=mm.title}
    const rowEl=md?[].slice.call(md.querySelectorAll('*')).filter(function(e){return e.children.length===0&&mm&&(e.textContent||'').indexOf(mm.title.slice(0,12))>=0})[0]:null;
    if(!rowEl)out.err.push(tag+'inbox row not on screen');
    closeModal();await sl(120);
    openScene9();await sl(250);
    const cd=[].slice.call(document.querySelectorAll('.dlg')).pop();const ct=cd?cd.innerText:'';
    const cl=lat(ct);if(cl.length)out.err.push(tag+'card latin '+cl.slice(0,6).join(','));
    out['card '+tag]=ct.replace(/\n+/g,' | ').slice(0,120);
    closeModal();await sl(100);
    pick9(0);await sl(150);
    const nb2=(document.querySelector('#newsbar span')||{}).textContent||'';const n2=lat(nb2);if(n2.length)out.err.push(tag+'ticker after pick latin '+nb2);
    out['ok '+tag]=1}}
 }catch(e){out.err.push('x '+e.message+' '+(e.stack||'').slice(0,180))}
 P3.report('P3T83',out)},4200)}
})();
