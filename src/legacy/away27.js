/* away27.js (2.8): "While you were away" briefing. Shown when a saved game is continued.
   The game clock stops when the app is closed, so the briefing says how long you were gone, what the
   last session earned, and lists 1-3 things that wait for you, each with a button. */
(function(){
function snap27(){try{return{at:Date.now(),day:S.day,coins:S.coins,pop:CD[MY].pop}}catch(e){return null}}
function waits27(){
  const w=[];
  try{
    if(S.scene9){const c=card10(S.scene9);if(c)w.push({t:'Decision waiting: '+c.title,s:Math.max(0,CFG10.expireDays-(S.day-S.scene9.d0))+' days left',go:'openScene9()'})}
    const t=window.TENS27&&TENS27.ten();if(t)w.push({t:'Border crisis: '+CD[t.iso].name,s:t.l+' days left',go:'openLeader26(\''+t.iso+'\')'});
    if(!S.rcur&&!S.rcur2)w.push({t:'Your lab is idle',s:'Start a research',go:'openResearch()'});
    const un=(S.inbox10||[]).filter(m=>!m.read).length;if(un)w.push({t:un+' unread message'+(un>1?'s':''),s:'Open the inbox',go:'openMail()'});
    if(!(S.q||[]).length)w.push({t:'Nothing is being built',s:'Open Build',go:'openBuild()'});
  }catch(e){}
  return w.slice(0,3)}
function arp27(n,a,b,c,d){return n===1?a:n===2?b:(n>=3&&n<=10)?c:d}
function isar27(){try{return window.PREF22&&PREF22.lang==='ar'}catch(e){return false}}
function ago27(ms){const m=Math.round(ms/60000);if(isar27()){if(m<2)return 'لحظة';if(m<60)return arp27(m,'دقيقة','دقيقتان','%d دقائق','%d دقيقة').replace('%d',m);const h=Math.round(m/60);if(h<48)return arp27(h,'ساعة','ساعتان','%d ساعات','%d ساعة').replace('%d',h);const d=Math.round(h/24);return arp27(d,'يوم','يومان','%d أيام','%d يومًا').replace('%d',d)}if(m<2)return 'a moment';if(m<60)return m+' minutes';const h=Math.round(m/60);if(h<48)return h+' hour'+(h>1?'s':'');return Math.round(h/24)+' days'}
function showAway27(){
  try{
    const a=S.away27,now=snap27();if(!a||!now||S.pick||evOpen())return 0;
    const w=waits27();const dd=now.day-(a.d0!=null?a.d0:now.day);
    const dc=Math.round(a.coins-a.c0),dp=Math.round(a.pop-a.p0);if(!w.length&&dd<=0&&!dc&&!dp)return 0;
    let h='<div class="bn"><span>While you were away</span></div><div class="mpad" style="padding:8px 12px"><div class="pt" style="font-size:13px">'+(isar27()?'غبت لمدة <b>'+ago27(now.at-a.at)+'</b>. بلدك كان بانتظارك، في اليوم '+now.day+'.':'You were away for <b>'+ago27(now.at-a.at)+'</b>. Your country waited for you, on day '+now.day+'.')+'</div>';
    if(a.c0!=null&&(dd>0||dc||dp)){const parts=[];if(dc)parts.push('treasury '+(dc>0?'up ':'down ')+fmt(Math.abs(dc))+' '+ic('coin',14));if(dp)parts.push('population '+(dp>0?'up ':'down ')+fmt(Math.abs(dp))+' people');if(isar27()){const pa=[];if(dc)pa.push('الخزينة '+(dc>0?'ارتفعت ':'انخفضت ')+fmt(Math.abs(dc))+' '+ic('coin',14));if(dp)pa.push('عدد السكان '+(dp>0?'ارتفع ':'انخفض ')+fmt(Math.abs(dp))+' نسمة');h+='<div class="pt" style="font-size:12px;margin-top:3px">الجلسة الأخيرة: '+(dd>0?'لُعب '+dd+' '+arp27(dd,'يوم','يومان','أيام','يومًا')+(pa.length?'. ':'.'):'')+pa.join('، ')+(pa.length?'.':'')+'</div>'}else h+='<div class="pt" style="font-size:12px;margin-top:3px">Last session: '+(dd>0?dd+' days played'+(parts.length?'. ':'.'):'')+parts.join(', ')+(parts.length?'.':'')+'</div>'}
    h+='<div style="margin-top:6px;font-size:12px;font-weight:700">'+(w.length?'Waiting for you:':'Nothing urgent. All is calm.')+'</div>';
    w.forEach(function(x){h+='<div class="btn gold aw27" style="margin:4px 0;text-align:left;font-size:12px" onclick="closeModal();'+x.go+'">'+x.t+' <span style="opacity:.8">&middot; '+x.s+'</span></div>'});
    h+='</div><div class="mfoot"><div class="btn green" onclick="closeModal()">Continue</div></div>';
    fmodal(mdl(h,'min(520px,calc(100% - 16px))'));
    S.away27={at:now.at,coins:S.coins,pop:CD[MY].pop,d0:S.day,c0:S.coins,p0:CD[MY].pop,day:S.day};
    return w.length}catch(e){console.log('away27',e);return -1}}
const _sv=svSave;
svSave=async function(f){try{if(S&&!S.pick&&S.name){const a=S.away27||{};const n=snap27();if(n){S.away27={at:n.at,day:n.day,coins:n.coins,pop:n.pop,d0:a.d0!=null?a.d0:n.day,c0:a.c0!=null?a.c0:n.coins,p0:a.p0!=null?a.p0:n.pop}}}}catch(e){}return _sv.apply(this,arguments)};
const _sc=svContinue;
svContinue=function(){const r=_sc.apply(this,arguments);setTimeout(showAway27,900);return r};
window.AWAY27={show:showAway27,waits:waits27};
if(location.hash==='#away27'){setTimeout(function(){
 var out={err:[],none:-9,n:0,rows:0,txt:'',btn:0,saved:0};
 window.addEventListener('error',function(e){out.err.push(String(e.message))});
 try{
  S.name='T';S.pick=false;beginGame('EGY');closeModal();S.hoff=1;S.coins=5e6;
  for(var i=0;i<4;i++)tickDay();
  S.away27={at:Date.now()-3*3600e3,day:S.day,coins:S.coins-1200,pop:CD[MY].pop-9000,d0:S.day-30,c0:S.coins-9000,p0:CD[MY].pop-90000};
  S.q=[];S.rcur=null;S.rcur2=null;S.scene9=null;
  out.none=showAway27();out.n=out.none;closeModal();
  var sc=Object.keys(window.EV10||{})[0];
  out.rows=(waits27()||[]).length;
  S.away27={at:Date.now()-3*3600e3,day:S.day,coins:S.coins,pop:CD[MY].pop,d0:S.day-30,c0:S.coins-9000,p0:CD[MY].pop-90000};
  showAway27();out.btn=document.querySelectorAll('.aw27').length;out.txt=(document.querySelector('.mpad')||{innerText:''}).innerText.slice(0,160);
  closeModal();out.saved=S.away27&&S.away27.at>Date.now()-5000?1:0;
 }catch(e){out.err.push(e.message)}
 console.log('AUDIT '+JSON.stringify(out));console.log('AWAY27 '+JSON.stringify(out));
},1400)}
})();
