/* ---------- batch 2: a decision never resolves unseen ----------
   "Seen" means its option buttons were drawn on screen (card or mail pane). While unseen, the expiry clock waits
   (d0 moves with the day) and the story hold cap waits. The game pauses once when a new decision arrives unseen. */
(function(){
 const _fm=fmodal;
 fmodal=function(){const r=_fm.apply(this,arguments);
  try{const it=S.scene9;if(it&&!it.seen&&F2&&F2.style.display!=='none'&&/onclick="(pick9|pickMail11)\(/.test(F2.innerHTML)){it.seen=S.day;try{setNB9()}catch(e){}}}catch(e){}
  return r};
 const _td=tickDay;
 tickDay=function(){
  let held=null;
  try{const it=S.scene9;if(it&&!it.seen&&!S.over&&MY){held=it;if(it.d0==null)it.d0=S.day;it.d0++;
   try{const q=Q();if(q&&q.holdSince!=null)q.holdSince=S.day+1}catch(e){}}}catch(e){console.log('unseen hold',e)}
  const r=_td.apply(this,arguments);
  try{const it=S.scene9;if(it&&!it.seen&&!it.pz90){it.pz90=1;if(S.speed){setSpeed(0);try{toast('A decision is waiting. Open it to read it.')}catch(e){}}}}catch(e){}
  return r};
})();
