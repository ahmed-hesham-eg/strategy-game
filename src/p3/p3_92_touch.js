/* ---------- batch 2: touch targets of at least 44px, no overlaps, at short screens (740x360, 844x390) ---------- */
(function(){const st=document.createElement('style');st.id='touch92';
const U='width:44px!important;height:44px!important;min-width:44px!important;flex:none!important;box-sizing:border-box';
st.textContent='@media (max-height:420px){'
+'#top{height:46px}#top .cnt{min-height:44px;padding:0 2px;font-size:13px}#topin{gap:6px!important}#xchg{margin-left:2px}#top .sep{height:30px}#xchg{width:44px;height:44px}#armv{top:46px;min-height:44px}'
+'#avatarw,#flagbtn{top:0;width:46px;height:46px}'
+'#hudl,#hudr{top:50px;gap:4px}#hudr{flex-direction:row-reverse;flex-wrap:wrap;width:92px;right:6px;top:52px;align-content:flex-start}'
+'#hudl .fb,#hudr .fb,#hudr>div,#hudl>div,#p3xbtn{'+U+'}'
+'#stat{position:absolute!important;left:58px;top:52px;bottom:auto;flex-direction:column;gap:4px}#stat .sc{min-height:44px;box-sizing:border-box;padding:2px 8px}#dep34{left:154px!important;top:52px!important;display:flex!important;gap:4px;flex-direction:row}#dep34>div{white-space:nowrap}body #hint{left:154px!important;right:106px!important;top:102px!important}'
+'[onclick^="P3TUT"]{min-height:44px;min-width:44px;display:inline-flex;align-items:center;justify-content:center;padding:0 8px;box-sizing:border-box}'
+'#bot{height:60px}#bot #bl .qb,#bot #br .qb{'+U+'}#bot #nav .rb22{'+U+'}#bot #nav{height:auto;bottom:3px!important}.rb22 svg{width:24px!important;height:24px!important}'
+'#bl,#br{gap:2px}#bot #nav{left:284px!important;transform:none!important;gap:2px!important;column-gap:2px!important}'
+'.bplay,.bpause,.bff{width:44px!important;height:44px!important}'
+'.xb{width:44px!important;height:44px!important;right:2px!important;top:2px!important}'
+'#bot #nav .rb22{margin:0 0 12px!important}#bot #br>*:first-child{position:absolute;right:6px;bottom:52px;pointer-events:none;text-shadow:0 1px 2px #000,0 0 3px #000}'
+'#p3coach{top:98px!important;left:auto!important;right:106px!important;transform:none!important;width:330px!important}body:has(#f2 .dlg) #p3coach{display:none!important}#p3coach .btn{height:44px!important}.bonus{height:44px!important;min-height:44px!important;margin-left:6px!important}'
+'#p3coach .btn,#f1 .btn,#fl .btn,#f2 .btn,.dlg .btn{height:auto!important;min-height:44px!important;box-sizing:border-box}#f2 [onclick^="S.mtab11"]{min-height:44px;min-width:44px;display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box}#f2 [onclick^="mailPick11"],#f2 [data-m18]{min-height:44px;box-sizing:border-box}#f1 .btab,#fl .btab,#f2 .btab,.btabs .btab{height:44px!important;min-height:44px!important;width:44px!important;min-width:44px!important}#f1 .ntabs .nt,#fl .ntabs .nt,#f2 .ntabs .nt{min-height:44px!important;height:auto!important}#pkq60{height:44px!important}.sbody .row.clk,#f1 .row.clk,#f2 .row.clk{height:auto!important;min-height:44px!important;box-sizing:border-box}#f2 input[type="range"]{height:44px!important}#dep34>div{min-height:44px;box-sizing:border-box}'
+'}';
document.head.appendChild(st)
/* the small round "i" icons keep their 18px look but answer taps within a 44px circle (cards clip pseudo-elements) */
document.addEventListener('click',function(e){try{if(e.target.closest&&e.target.closest('.tip'))return;const ts=document.querySelectorAll('.tip');
 for(const t of ts){const r=t.getBoundingClientRect();if(!r.width)continue;if(Math.abs(e.clientX-(r.left+r.width/2))<=22&&Math.abs(e.clientY-(r.top+r.height/2))<=22){e.preventDefault();e.stopPropagation();t.click();return}}}catch(x){}},true)})();
