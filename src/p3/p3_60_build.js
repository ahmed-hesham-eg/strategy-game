/* p3_60_build: Build dialog shows what is missing and offers a one-tap "Buy missing" at a market price */
(function(){
 const MARKUP=1.25;
 function miss(){const c=bmCost(),m={};let coins=0,n=0,blocked=false;for(const r in c){if(r==='coins'||r==='gems'){if((r==='coins'?S.coins:S.gems)<c[r])blocked=true;continue}const d=Math.ceil(c[r]-(S.res[r]||0));if(d>0){m[r]=d;n++;if(RPRICE[r])coins+=d*RPRICE[r]*MARKUP;else blocked=true}}return {m:m,n:n,coins:Math.ceil(coins),blocked:blocked}}
 function nm(r){return r.charAt(0).toUpperCase()+r.slice(1)}
 const _r=renderBM;
 renderBM=function(){_r();try{
  const x=miss();if(!x.n)return;const col=document.querySelector('.mcol');if(!col)return;
  const old=document.getElementById('p3miss');if(old)old.remove();
  const lines=Object.keys(x.m).map(function(r){return '<b>'+fmt(x.m[r])+'</b> '+nm(r)}).join(', ');
  const can=!x.blocked&&S.coins>=x.coins;
  const d=document.createElement('div');d.id='p3miss';d.className='p3miss';
  d.innerHTML='<div class="p3mt">Needs '+lines+'</div>'+(x.blocked?'':'<div class="btn '+(can?'gold':'')+' p3mb" onclick="P3BUILD.buyMissing()">Buy missing<span class="sub">'+ic('coin',14)+fmt(x.coins)+'</span></div><div class="p3mh">'+(can?'Bought at market price (+25%), arrives now.':'Not enough coins for this.')+'</div>');
  col.appendChild(d)}catch(e){}};
 window.P3BUILD={miss:miss,buyMissing:function(){const x=miss();if(!x.n)return;if(x.blocked||S.coins<x.coins){toast('Not enough coins to buy the missing resources.');return}
  S.coins-=x.coins;for(const r in x.m)S.res[r]=(S.res[r]||0)+x.m[r];toast('Bought '+Object.keys(x.m).map(function(r){return fmt(x.m[r])+' '+nm(r)}).join(', ')+' for '+fmt(x.coins)+' coins');updHUD();renderBM()}};
 const st=document.createElement('style');st.textContent='.p3miss{margin-top:4px;font-size:12px;line-height:1.25;color:#3a2a10}.p3miss .p3mt{color:#7a2a10;font-weight:bold}.p3miss .p3mb{display:inline-flex;gap:6px;align-items:center;padding:4px 10px;min-height:30px;margin-top:3px}.p3miss .p3mh{font-size:10.5px;opacity:.85}';document.head.appendChild(st);
 if(/^#p3t60/.test(location.hash)){setTimeout(function(){const out={err:[]};window.addEventListener('error',function(e){out.err.push(String(e.message))});
  try{S.name='T';S.pick=false;beginGame('EGY');closeModal();S.speed=0;S.res.concrete=100;S.res.iron=50;S.coins=500000;
   openBuildModal('armor');BM.q=3;renderBM();const el=document.getElementById('p3miss');out.shown=el?el.innerText.slice(0,120):'none';if(!el)out.err.push('no shortfall box');
   const c0=S.coins;P3BUILD.buyMissing();const c=bmCost();out.afterOk=canPay(c)?1:0;out.spent=c0-S.coins;if(!canPay(c))out.err.push('still short');if(document.getElementById('p3miss'))out.err.push('box still shown');
   S.coins=10;S.res.concrete=0;renderBM();out.poor=(document.getElementById('p3miss')||{}).innerText;
   S.coins=500000;S.res.concrete=100;S.res.iron=50;renderBM()}catch(e){out.err.push('x '+e.message)}
  P3.report('P3T60',out)},4000)}
})();
