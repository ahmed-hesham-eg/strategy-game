/* p3_99_trade25.js (pk88): the trade dialog in the MA 3 shape.
   Product list (categories, your own stock, a red ring on a row the chosen supplier has none of),
   supplier list (price per 1,000 units, current limit, All countries as the world market on top),
   quantity that opens at the supplier's limit and is capped by it, contract price,
   Instantly and Buy with the days the offer carries.
   The offer is one object: supplier, per-1000 price, delivery days, seller limit, gem cost, quantity, price.
   The screen, both buttons and doTrade read it, so the number shown and the number charged are one number.
   Parked behind flags, code untouched:
     window.R25.tradeExtras (default false) - escort convoy toggle (+12% cost), raid risk line,
       the Delivery row and the your-stock row.
     window.R25.gemRate    (default false) - our old Instantly price, contract price / 250, which moves with
       quantity. Off, Instantly costs a flat gem price carried on the offer. See IDEAS.md.
   Standing buy, Standing sell and Report stay: they are the only way in to standing deals and the trade report. */
(function(){
if(typeof renderTrade==='undefined')return;
window.R25=window.R25||{};
if(window.R25.tradeExtras===undefined)window.R25.tradeExtras=false;
if(window.R25.gemRate===undefined)window.R25.gemRate=false;

/* ---------- the offer ---------- */
var RESW={water:.8,food:.8,salt:.85,wood:1,concrete:1.05,oil:1.1,iron:1.1,rubber:1.15,rare:1.2,barrel:1.25,uranium:1.3,armor:1.3,engine:1.35};
var CATS=[['Food',['water','salt','food']],['Resources',['wood','concrete','oil','iron','rare','rubber','uranium']],['Equipment',['armor','barrel','engine']]];
function rel(iso){var r=(S&&S.rel)?S.rel[iso]:50;return typeof r==='number'?r:50}
function pool(){return Object.values(CD).filter(function(c){return c.iso!==MY&&!S.cap[c.iso]&&!(typeof blocked15==='function'&&blocked15(c.iso))})}
/* the world market: every tradable state pooled into one supplier */
function per1000(iso,res,w){
  if(w){var L=pool().map(function(c){return per1000(c.iso,res,false)});
    return L.length?Math.max(1,Math.round(Math.min.apply(null,L)*2)):1}
  var f=(typeof fl==='function'?fl(iso):null)||{};
  var p=(RPRICE[res]||1)*1000;
  if(f.trade)p*=.85;
  p*=1+(50-rel(iso))/500;
  return Math.max(1,Math.round(p));
}
/* Delivery days come from the distance between the buyer and the seller state, in three bands:
   neighbour 3-5, same region 8-12, far 20-30. The number is a hash of the two state codes, so a
   reopened dialog, the Buy button and the contract all carry the same days. Instantly skips it. */
var NEAR_MAX=380,REGION_MAX=1200;
function bandOf(iso){var d=(typeof dist==='function'?dist(iso):0)||0;return d<=NEAR_MAX?0:d<=REGION_MAX?1:2}
function pairSeed(a,b){var s=String(a||'')+'|'+String(b||''),h=2166136261;
  for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}
  return Math.abs(h)}
var W_MIN=.8,W_MAX=1.35;
function offerDays(iso,res,w){
  if(w){var L=pool().map(function(c){return offerDays(c.iso,res,false)});
    return L.length?Math.max.apply(null,L):2}
  var b=bandOf(iso),h=pairSeed(MY||'',iso);
  var lo=b===0?3:b===1?8:20,hi=b===0?5:b===1?12:30;
  /* inside the band a heavy product sits near the top and a light one near the bottom; the hash of the
     pair decides the rest, so the same pair always reads the same days. The band edges are hard limits. */
  var wt=RESW[res]||1;
  var wf=Math.max(0,Math.min(1,(wt-W_MIN)/(W_MAX-W_MIN)));
  var pf=(h%1000)/999;
  var t=.6*wf+.4*pf;
  return Math.max(lo,Math.min(hi,lo+Math.round((hi-lo)*t)));
}
R25.bandOf=bandOf;
function sellerStock(iso,res,w){
  if(w)return pool().reduce(function(s,c){return s+Math.max(0,Math.floor(stock22(c,res)))},0);
  try{return Math.max(0,Math.floor(stock22(CD[iso],res)))}catch(e){return 0}
}
function qty(){return Math.max(1,Math.floor(TR.q||1))}
function quant(n){return n>=1000?Math.floor(n):Math.floor(n*100)/100}
function money(n){return n>=1000?fc(Math.floor(n)):String(Math.floor(n*100)/100)}
function priceOf(iso,res,q,w){var p=q/1000*per1000(iso,res,w);if(TR.esc)p*=1.12;return quant(p)}
/* a flat gem price for the pair, the same at one unit and at the whole limit */
function gemCost(iso,res,w){return Math.max(2,Math.round(per1000(iso,res,w)/250))}
/* the world market is one partner with no single state behind it: the route and the delivery message
   anchor on the state with the most stock, and the text calls it the world market */
function anchor(res){
  var L=pool().slice().sort(function(a,b){return stock22(b,res)-stock22(a,res)});
  return L.length?L[0].iso:(MY||'EGY');
}
function world(){return !!TR.wm}
function offer(){
  var w=world(),iso=w?anchor(TR.res):TR.iso;
  return {world:w,iso:iso,res:TR.res,per1000:per1000(iso,TR.res,w),days:offerDays(iso,TR.res,w),
    limit:sellerStock(iso,TR.res,w),gems:R25.gemRate?Math.max(2,Math.round(priceOf(iso,TR.res,qty(),w)/250)):gemCost(iso,TR.res,w),
    qty:qty(),price:priceOf(iso,TR.res,qty(),w)};
}
R25.anchor=anchor;R25.per1000=per1000;R25.offerDays=offerDays;R25.sellerStock=sellerStock;R25.offer=offer;R25.money=money;R25.gemCost=gemCost;

/* the dialog, both buttons and doTrade read the same offer */
trDays=function(){return offerDays(world()?anchor(TR.res):TR.iso,TR.res,world())};
trPrice=function(){return priceOf(world()?anchor(TR.res):TR.iso,TR.res,qty(),world())};

/* remember what a contract cost and who it is with, so a delivery can never charge for it again */
const _dt=doTrade;
doTrade=function(inst){
  const n0=S.q.length,p=trPrice(),w=world(),a=w?anchor(TR.res):TR.iso;
  const r=_dt.apply(this,arguments);
  try{if(S.q.length>n0){const it=S.q[S.q.length-1];
    if(it&&it.t==='trade'){it.paid=p;it.days=it.left;it.iso=a;if(w)it.wm=1}}}catch(e){}
  return r};
/* a delivery from the world market is named as the world market, on the route it stays one partner */
const _fin=finish;
finish=function(it){
  if(it&&it.t==='trade'&&it.wm&&it.iso&&CD[it.iso]){
    const c=CD[it.iso],nm=c.name;c.name='the world market';
    try{return _fin.apply(this,arguments)}finally{c.name=nm}
  }
  return _fin.apply(this,arguments)};

/* ---------- Instantly: a flat gem price carried on the offer ---------- */
R25.instant=function(){
  const o=offer();
  if(o.limit<1){R25.noSale(o.res);return}
  if(S.gems<o.gems){toast('Not enough prestige: Instantly needs '+o.gems+', you have '+Math.floor(S.gems));return}
  if(S.coins<o.price){toast('Not enough coins');return}
  const n0=S.q.length,c0=S.coins;
  doTrade(0);
  if(S.q.length>n0&&S.coins<c0){const it=S.q.pop();S.gems-=o.gems;finish(it);updHUD();refreshOpen();closeModal()}
};

/* ---------- the red ring: the chosen supplier has none of that product ---------- */
function noBadge(s){return '<svg class="r25no" width="'+(s||15)+'" height="'+(s||15)+'" viewBox="0 0 24 24" style="flex:none;vertical-align:middle"><circle cx="12" cy="12" r="9" fill="none" stroke="#c0392b" stroke-width="2.8"/><line x1="6.2" y1="17.8" x2="17.8" y2="6.2" stroke="#c0392b" stroke-width="2.8"/></svg>'}
function supplierName(){return world()?'the world market':((CD[TR.iso]&&CD[TR.iso].name)||'This state')}
R25.supplierName=supplierName;
R25.noSale=function(res){toast(supplierName()+' has no '+(RNAME[res]||res)+' for sale.');return false};
R25.pickRes=function(res){if(sellerStock(world()?anchor(res):TR.iso,res,world())<1){R25.noSale(res);return}TR.res=res;renderTrade()};
R25.pickCountry=function(iso){TR.iso=iso;TR.wm=false;renderTrade()};
R25.pickWorld=function(){TR.wm=true;renderTrade()};

R25.pickProduct=function(){
  const w=world(),iso=w?anchor(TR.res):TR.iso;
  let h='<div class="bn"><span>Product</span></div><div class="sbody">';
  CATS.forEach(function(cat){
    h+='<div class="row" style="font-weight:700"><span>'+cat[0]+'</span><span></span></div>';
    cat[1].forEach(function(r){
      const none=sellerStock(w?anchor(r):iso,r,w)<1,own=Math.floor(S.res[r]||0);
      h+='<div class="row'+(none?'':' clk')+'" style="height:auto;min-height:40px'+(none?';opacity:.55':'')+'" onclick="'+(none?'R25.noSale(\''+r+'\')':'R25.pickRes(\''+r+'\')')+'">'
       +'<span style="display:flex;align-items:center;gap:8px">'+ic(r,20)+RNAME[r]+'</span>'
       +'<span class="rv" style="display:flex;align-items:center;gap:6px">'+fc(own)+(none?noBadge(15):'')+'</span></div>';
    });
  });
  fmodal(mdl(h+'</div>','min(420px,calc(100% - 16px))'))};

R25.pickState=function(){
  const res=TR.res;
  const list=Object.values(CD).filter(function(c){return c.iso!==MY&&!S.cap[c.iso]}).map(function(c){
    return {c:c,p:per1000(c.iso,res,false),lim:sellerStock(c.iso,res,false),bl:(typeof blocked15==='function'?blocked15(c.iso):false)}})
    .sort(function(a,b){return a.p-b.p||b.lim-a.lim});
  const wp=per1000(anchor(res),res,true),wl=sellerStock(anchor(res),res,true);
  let h='<div class="bn"><span>State</span></div><div style="padding:8px 12px 2px;font-size:12px;font-weight:700">Price is per 1,000 units of the product.</div><div class="sbody">';
  h+='<div class="row clk" style="height:auto;min-height:44px'+(world()?';background:rgba(42,138,138,.18)':'')+'" onclick="closeModal();R25.pickWorld()">'
   +'<span style="display:flex;align-items:center;gap:8px">'+ic('embassy',20)+'</span>'
   +'<span style="flex:1;padding-left:6px;text-align:left">'
   +'<div style="display:flex;align-items:center;gap:5px">All countries'+ic('coin',14)+fc(wp)+'</div>'
   +'<div style="font-size:11px;opacity:.85">Current limit: '+ic('crate',12)+' '+fc(wl)+'</div>'
   +'</span></div>';
  list.forEach(function(x){
    h+='<div class="row'+(x.bl?'':' clk')+'" style="height:auto;min-height:44px'+(x.bl?';opacity:.5':(!world()&&x.c.iso===TR.iso?';background:rgba(42,138,138,.18)':''))+'" onclick="'+(x.bl?'':'closeModal();R25.pickCountry(\''+x.c.iso+'\')')+'">'
     +'<span style="display:flex;align-items:center;gap:8px">'+flag(x.c.iso,24,16)+'</span>'
     +'<span style="flex:1;padding-left:6px;text-align:left">'
     +'<div style="display:flex;align-items:center;gap:5px">'+x.c.name+ic('coin',14)+fc(x.p)+(x.bl?' <span style="color:#a81818">Blocked</span>':'')+'</div>'
     +'<div style="font-size:11px;opacity:.85">Current limit: '+ic('crate',12)+' '+fc(x.lim)+'</div>'
     +'</span></div>';
  });
  fmodal(mdl(h+'</div>','min(440px,calc(100% - 16px))'))};

const _tu=trUpd;
trUpd=function(){try{return _tu.apply(this,arguments)}catch(e){try{const el=document.getElementById('trq');if(el)el.focus()}catch(x){}return}};

/* ---------- quantity: it opens at the supplier's limit and the limit caps the order ---------- */
function limitNow(){return Math.max(1,offer().limit)}
R25.setQty=function(v,blur){
  const digits=String(v==null?'':v).replace(/[^0-9]/g,'');
  const inp=document.querySelector('.mdl:has(.trsel) .qrow .numin');
  if(!digits){if(blur&&inp)inp.value=fc(TR.q);paint();return}
  const l=limitNow(),want=Math.floor(+digits||1),n=Math.max(1,Math.min(l,want));TR.q=n;
  if(inp&&inp.value!==fc(n))inp.value=fc(n);
  paint()};
R25.addQty=function(n){TR.q=Math.max(1,Math.min(limitNow(),Math.floor(TR.q||1)+n));renderTrade()};
R25.maxQty=function(){const l=limitNow(),u=per1000(world()?anchor(TR.res):TR.iso,TR.res,world())/1000;const n=u>0?Math.floor(S.coins/u):l;TR.q=Math.max(1,Math.min(l,n));renderTrade()};

/* repaint the numbers in place, so the price follows the quantity as it is typed */
function paint(){
  try{
    const d=document.querySelector('#f2 .mdl:has(.trsel)')||document.querySelector('.mdl:has(.trsel)');
    if(!d)return;
    const o=offer();
    [].slice.call(d.querySelectorAll('.mrows .row')).forEach(function(row){
      if(/Contract price/.test(row.textContent)){const rv=row.querySelector('.rv');if(rv)rv.innerHTML=money(o.price)+' '+ic('coin',20)}});
    [].slice.call(d.querySelectorAll('.btn.two')).forEach(function(b){
      const oc=b.getAttribute('onclick')||'';
      if(!/^doTrade\(/.test(oc))return;
      if(/^doTrade\(0\)/.test(oc))b.innerHTML='Buy<span class="sub">'+ic('clock',14)+o.days+' d.</span>'});
    if(!window.R25.gemRate){const sb=d.querySelector('.m5i .sub');if(sb)sb.innerHTML=ic('gem',14)+o.gems+' prestige'}
    const inp=d.querySelector('.qrow .numin');
    if(inp){inp.setAttribute('max',String(o.limit));
      const txt=fc(Math.floor(TR.q||1));
      /* on a phone the field carried a 24px side padding and a guessed width, so a six-figure quantity
         showed only its first digits. Size the field from the text it has to show; keep the full value
         under the row only if the row still cannot hold it. */
      let fits=true;
      const row=d.querySelector('.qrow');
      if(window.innerWidth<560){
        /* the row had 42px step buttons and 8px gaps, leaving the field 58px: a six-figure quantity
           showed only its first digits. Tighten the row, then size the field to the digits it shows. */
        if(row){row.style.gap='6px';
          [].slice.call(row.querySelectorAll('.upbtn')).forEach(function(b){b.style.width='34px';b.style.flex='0 0 34px'})}
        inp.style.padding='2px 6px';
        inp.style.webkitAppearance='textfield';
        inp.style.appearance='textfield';
        inp.style.fontSize=txt.length>=8?'11px':txt.length>=7?'12px':'';
        const cs=getComputedStyle(inp);
        const sp=document.createElement('span');
        sp.style.cssText='position:absolute;visibility:hidden;white-space:pre;left:-9999px';
        sp.style.fontWeight=cs.fontWeight;sp.style.fontSize=cs.fontSize;
        sp.style.fontFamily=cs.fontFamily;sp.style.letterSpacing=cs.letterSpacing;
        sp.textContent=txt;document.body.appendChild(sp);
        const tw=sp.getBoundingClientRect().width;sp.remove();
        const need=Math.min(92,Math.ceil(tw*1.8)+8);
        inp.style.flex='0 0 '+need+'px';inp.style.width=need+'px';inp.style.minWidth='0';
        fits=inp.clientWidth>=Math.ceil(tw*1.6);
      }else{
        inp.style.padding='';inp.style.fontSize='';inp.style.flex='';inp.style.width='';
        inp.style.webkitAppearance='';inp.style.appearance='';
        if(row){row.style.gap='';
          [].slice.call(row.querySelectorAll('.upbtn')).forEach(function(b){b.style.width='';b.style.flex=''})}
      }
      let el=d.querySelector('.r25qv');
      if(!fits){
        if(!el){el=document.createElement('div');el.className='r25qv';
          el.style.cssText='font-size:11px;padding:0 12px 4px;text-align:right;opacity:.85;font-weight:700';
          const row=d.querySelector('.qrow');if(row&&row.parentNode)row.parentNode.insertBefore(el,row.nextSibling)}
        el.textContent='Quantity: '+fc(TR.q);
      }else if(el)el.remove()
}
  }catch(e){}
}
R25.paint=paint;

/* the Instantly button is put in by an earlier script, after this one renders: fix its price after the chain */
function fixInstant(){
  try{
    const b=document.querySelector('.mdl:has(.trsel) .m5i');if(!b)return;
    const o=offer(),sub=b.querySelector('.sub');
    if(sub)sub.innerHTML=ic('gem',14)+o.gems+' prestige';
    if(o.limit<1){b.style.filter='grayscale(1)';b.style.opacity='.55';b.setAttribute('aria-disabled','true');b.setAttribute('onclick','R25.noSale(\''+TR.res+'\')')}
  }catch(e){}
}

/* ---------- the dialog ---------- */
const _r=renderTrade;
renderTrade=function(){
  if(!window.R25.tradeExtras&&typeof TR!=='undefined')TR.esc=false;
  try{
    /* the field opens at the supplier's limit, unless the caller brought its own quantity
       (the food-shortage mail pre-fills thirty days of the deficit) */
    const key=TR.iso+'|'+TR.res+'|'+(TR.wm?1:0);
    if(R25.qKey!==key){
      R25.qKey=key;
      const l=sellerStock(world()?anchor(TR.res):TR.iso,TR.res,world());
      const mine=(TR.q===undefined||R25.qDefault===undefined||Math.floor(TR.q)===R25.qDefault);
      if(l>0&&mine)TR.q=Math.max(1,l);
      R25.qDefault=Math.floor(TR.q||1);
    }
  }catch(e){}
  const x=_r.apply(this,arguments);
  try{
    const d=document.querySelector('#f2 .mdl:has(.trsel)')||document.querySelector('.mdl:has(.trsel)');
    if(!d)return x;
    if(!window.R25.tradeExtras){
      [].slice.call(d.querySelectorAll('.row.clk')).forEach(function(e){if(/Escort convoy/.test(e.textContent))e.remove()});
      [].slice.call(d.querySelectorAll('.pwarn')).forEach(function(e){if(/Raid risk/.test(e.textContent))e.remove()});
      [].slice.call(d.querySelectorAll('.row.tr50')).forEach(function(e){e.remove()});
    }
    /* Product and State open our lists */
    const sels=d.querySelectorAll('.trsel .sel');
    if(sels[0])sels[0].setAttribute('onclick','event.stopPropagation();R25.pickProduct()');
    if(sels[1])sels[1].setAttribute('onclick','R25.pickState()');
    if(world()&&sels[1])sels[1].innerHTML=ic('tri',10)+ic('embassy',20)+'All countries';
    /* the contract price: the number alone, as MA 3 shows it */
    const o=offer();
    [].slice.call(d.querySelectorAll('.mrows .row')).forEach(function(row){
      if(/Contract price/.test(row.textContent)){const rv=row.querySelector('.rv');if(rv)rv.innerHTML=money(o.price)+' '+ic('coin',20)}});
    /* the quantity field and its two buttons, capped at the supplier's limit */
    const inp=d.querySelector('.qrow .numin');
    if(inp){
      /* MA 3 shows its quantity with the thousand separator (5,847), so the field is text, not a number
         input, and setQty reads the digits out of it */
      inp.setAttribute('type','text');inp.setAttribute('inputmode','numeric');
      inp.setAttribute('oninput','R25.setQty(this.value)');
      inp.setAttribute('onblur','R25.setQty(this.value,1)');
      inp.removeAttribute('max');
      if(inp.value!==fc(TR.q))inp.value=fc(TR.q);
    }
    const ups=d.querySelectorAll('.qrow .upbtn');
    if(ups[0])ups[0].setAttribute('onclick','R25.maxQty()');
    if(ups[1])ups[1].setAttribute('onclick','R25.addQty(1000)');
    /* Buy carries the offer days; neither button works when the supplier has none of the product */
    [].slice.call(d.querySelectorAll('.btn.two')).forEach(function(b){
      const oc=b.getAttribute('onclick')||'';
      if(!/^doTrade\(/.test(oc))return;
      if(o.limit<1){b.style.filter='grayscale(1)';b.style.opacity='.55';b.setAttribute('aria-disabled','true');b.setAttribute('onclick','R25.noSale(\''+TR.res+'\')')}
      if(/^doTrade\(0\)/.test(oc))b.innerHTML='Buy<span class="sub">'+ic('clock',14)+o.days+' d.</span>';
    });
    paint();
    if(!window.R25.gemRate)setTimeout(fixInstant,0);
  }catch(e){console.log('r25 trade',e)}
  return x};
/* the Instantly handler is installed by a later script, so take it over once the page has loaded */
window.addEventListener('load',function(){
  if(window.R25.gemRate)return;
  window.tradeInstant4=function(){return R25.instant()};
});
})();

/* gate: #p3t99a  trade dialog shape, the offer's days and price, the red ring, the world market */
if(/^#p3t99a$/.test(location.hash)){setTimeout(async function(){
 const out={err:[]};
 const tick=function(ms){return new Promise(function(r){setTimeout(r,ms||40)})};
 try{
  P3.testGame('EGY');closeModal();S.hoff=1;S.speed=0;S.coins=1e9;S.gems=100;
  const iso=Object.values(CD).filter(function(c){return c.iso!==MY&&!S.cap[c.iso]&&!blocked15(c.iso)})
    .sort(function(a,b){return stock22(b,'wood')-stock22(a,'wood')})[0].iso;
  TR.iso=iso;TR.wm=false;TR.res='wood';TR.q=1000;
  openTrade();await tick();
  const d=document.querySelector('.mdl:has(.trsel)'),t=d?d.innerText:'';
  out.text=t.replace(/\n+/g,' / ');
  if(!d)out.err.push('no trade dialog');
  ['Product:','State:','Quantity:','+1k','Contract price:','Instantly'].forEach(function(s){if(t.indexOf(s)<0)out.err.push('missing '+s)});
  ['Escort convoy','Raid risk','Delivery:','Your stock','Sign contract','/ unit','delivery '].forEach(function(s){if(t.indexOf(s)>=0)out.err.push('still on screen: '+s)});
  /* Buy carries the days the offer carries */
  const buy=d.querySelector('.btn.two[onclick^="doTrade(0)"]');out.buy=buy?buy.innerText.replace(/\n/g,' '):null;
  if(!buy||!/^Buy\s+\d+ d\.$/.test(out.buy))out.err.push('Buy button reads '+out.buy);
  else if(+/(\d+) d\./.exec(out.buy)[1]!==R25.offerDays(TR.iso,TR.res,false))out.err.push('days on the button are not the offer days');
  /* the quantity opens at the supplier's limit and the limit caps it */
  out.openQty=TR.q;out.limit=R25.sellerStock(TR.iso,TR.res,false);
  if(TR.q!==out.limit)out.err.push('quantity opened at '+TR.q+' not the limit '+out.limit);
  R25.addQty(1e6);if(TR.q!==out.limit)out.err.push('+1k went past the limit: '+TR.q);
  R25.setQty(out.limit*10);if(TR.q!==out.limit)out.err.push('a typed quantity went past the limit: '+TR.q);
  const qfield=d.querySelector('.qrow .numin');
  out.qfield=qfield?qfield.value:null;
  if(!qfield||+String(qfield.value).replace(/[^0-9]/g,'')!==out.limit)out.err.push('the field shows '+out.qfield+' not the limit '+out.limit);
  /* the arithmetic: quantity / 1000 x the price per 1,000, in one place */
  const qTest=Math.min(5847,out.limit);R25.setQty(qTest);
  const o=R25.offer(),d2=document.querySelector('.mdl:has(.trsel)');
  if(o.qty!==qTest)out.err.push('quantity is '+o.qty+' not '+qTest);
  const rv=(function(){const rs=d2.querySelectorAll('.mrows .row');for(let i=0;i<rs.length;i++)if(/Contract price/.test(rs[i].textContent))return rs[i].querySelector('.rv');return null})();
  out.price=rv?rv.innerText.replace(/\n/g,' '):null;out.want=o.qty/1000*o.per1000;
  if(!rv)out.err.push('no contract price row');
  else if(rv.textContent.replace(/[^0-9.]/g,'')!==R25.money(o.price).replace(/[^0-9.]/g,''))out.err.push('price on screen is '+out.price+' not '+R25.money(o.price));
  const floorWant=out.want>=1000?Math.floor(out.want):Math.floor(out.want*100)/100;
  if(Math.abs(o.price-floorWant)>1e-9)out.err.push('price '+o.price+' is not qty/1000 x '+o.per1000+' = '+out.want+' floored to '+floorWant);
  if(o.price>out.want+1e-9)out.err.push('the price is above qty/1000 x per-1000');
  if(Math.abs(trPrice()-o.price)>1e-9)out.err.push('the price on screen is not the price doTrade charges');
  /* the flat gem price does not move with quantity */
  const g1=R25.offer().gems;R25.setQty(1);const g2=R25.offer().gems;R25.setQty(qTest);
  out.gems=[g1,g2];
  if(g1!==g2)out.err.push('the Instantly price moves with quantity: '+g1+' then '+g2);
  /* Instantly: one flat price from the offer, charged as it says */
  const ins=d.querySelector('.m5i');out.instantLabel=ins?ins.innerText.replace(/\n/g,' '):null;
  if(!ins)out.err.push('no Instantly button');
  else if(out.instantLabel.indexOf(R25.offer().gems+' prestige')<0)out.err.push('Instantly reads '+out.instantLabel+' not the offer price');
  const g0=S.gems,w1=S.res.wood;R25.instant();
  out.instant={gems:g0-S.gems,wood:S.res.wood-w1};
  if(S.gems!==g0-R25.offer().gems)out.err.push('Instantly charged '+(g0-S.gems)+' not '+R25.offer().gems);
  if(!(out.instant.wood>0))out.err.push('Instantly delivered nothing');
  closeModal();TR.iso=iso;TR.wm=false;TR.res='wood';renderTrade();
  /* days follow the distance between the two states: the same for every product, never by quantity */
  const dq1=R25.offerDays(TR.iso,TR.res,false);R25.setQty(1);const dq2=R25.offerDays(TR.iso,TR.res,false);R25.setQty(qTest);
  if(dq1!==dq2)out.err.push('days move with quantity');
  const cds=Object.values(CD).filter(function(c){return c.iso!==MY&&!S.cap[c.iso]});
  const mid=cds.slice().sort(function(a,b){return dist(a.iso)-dist(b.iso)})[Math.floor(cds.length/2)].iso;
  out.daysProd=['water','wood','engine'].map(function(r){return R25.offerDays(mid,r,false)});
  if(new Set(out.daysProd).size<2)out.err.push('days do not vary by product: '+out.daysProd);
  if(out.daysProd[2]-out.daysProd[0]<1)out.err.push('a heavy product does not travel slower than a light one: '+out.daysProd);
  if(Math.max.apply(null,out.daysProd)-Math.min.apply(null,out.daysProd)>10)out.err.push('product weight moved days outside the band: '+out.daysProd);
  const dsC=cds.map(function(c){return R25.offerDays(c.iso,'wood',false)});
  out.daysCountry=[Math.min.apply(null,dsC),Math.max.apply(null,dsC)];
  if(new Set(dsC).size<2)out.err.push('days do not vary by country');
  /* product list: categories, own stock, red ring on a row this supplier has none of */
  closeModal();TR.iso=iso;TR.wm=false;TR.res='wood';renderTrade();R25.pickProduct();await tick();
  const pm=document.querySelector('.mdl'),pt=pm?pm.textContent:'';
  out.prod=pt.replace(/\n+/g,' / ').slice(0,240);
  ['Food','Resources','Equipment','Water','Uranium'].forEach(function(s){if(pt.indexOf(s)<0)out.err.push('product list missing '+s)});
  out.iconN=pm?pm.querySelectorAll('svg,img').length:-1;out.rowN=pm?pm.querySelectorAll('.row').length:-1;
  if(!pm||pm.querySelectorAll('svg,img').length<5)out.err.push('product list has no icons ('+out.iconN+' in '+out.rowN+' rows)');
  const rowOf=function(m,name){return [].slice.call(m.querySelectorAll('.row')).find(function(e){return e.textContent.indexOf(name)>=0})};
  let none=null,noneIso=null,some=null;
  Object.values(CD).filter(function(c){return c.iso!==MY&&!S.cap[c.iso]&&!blocked15(c.iso)}).forEach(function(c){
    if(none)return;
    const has=Object.keys(RPRICE).filter(function(r){return R25.sellerStock(c.iso,r,false)>=1});
    const no=Object.keys(RPRICE).filter(function(r){return R25.sellerStock(c.iso,r,false)<1});
    if(has.length&&no.length){noneIso=c.iso;none=no[0];some=has[0]}});
  out.none=none?none+'@'+noneIso+'/'+some:null;
  if(none){closeModal();TR.iso=noneIso;TR.wm=false;TR.res=some;renderTrade();R25.pickProduct();await tick();}
  if(none){
    const row=rowOf(document.querySelector('.mdl'),RNAME[none]);
    if(!row)out.err.push('no row for '+none);
    else{
      if(!row.querySelector('.r25no'))out.err.push('no red ring on a row the supplier has none of');
      if(/\bclk\b/.test(row.className))out.err.push('a row with no stock is still selectable');
      row.click();
      if(TR.res===none)out.err.push('tapping a row with no stock selected it');
      out.reason=R25.supplierName();
    }
    /* the ring follows the supplier */
    const other=cds.filter(function(c){return R25.sellerStock(c.iso,none,false)>0})[0];
    if(!other)out.err.push('no state has '+none);
    else{
      closeModal();TR.iso=other.iso;TR.wm=false;renderTrade();R25.pickProduct();await tick();
      const pm2=document.querySelector('.mdl'),row2=rowOf(pm2,RNAME[none]);
      out.ringAfterState=!!(row2&&row2.querySelector('.r25no'));
      if(out.ringAfterState)out.err.push('the ring stayed after the supplier changed to one that has it');
      if(row2&&!/\bclk\b/.test(row2.className))out.err.push('the row is still not selectable after the supplier changed');
    }
  }
  /* supplier list: header, flags, per-1000 price, current limit, All countries */
  closeModal();TR.iso=iso;TR.wm=false;TR.res='wood';renderTrade();R25.pickState();await tick();
  const sm=document.querySelector('.mdl'),st=sm?sm.textContent:'';
  out.state=st.replace(/\n+/g,' / ').slice(0,260);
  ['Price is per 1,000 units of the product.','All countries','Current limit:'].forEach(function(s){if(st.indexOf(s)<0)out.err.push('supplier list missing '+s)});
  if(!sm||!sm.querySelector('svg'))out.err.push('supplier list has no flags');
  const allRow=rowOf(sm,'All countries');
  out.allCountries=allRow?allRow.textContent.replace(/\s+/g,' '):null;
  if(!allRow)out.err.push('no All countries row');
  else{
    if(!/\bclk\b/.test(allRow.className))out.err.push('All countries is not selectable');
    if(!/All countries\s*\d/.test(allRow.textContent.replace(/\s+/g,' ')))out.err.push('the All countries row carries no price');
  }
  /* the world market: its own higher price, its own larger limit, its own days */
  const wp=R25.per1000(R25.anchor('wood'),'wood',true),cp=R25.per1000(iso,'wood',false);
  const wl=R25.sellerStock(R25.anchor('wood'),'wood',true),cl=R25.sellerStock(iso,'wood',false);
  out.world={price:wp,country:cp,limit:wl,countryLimit:cl,days:R25.offerDays(iso,'wood',true)};
  if(!(wp>cp))out.err.push('the world market is not dearer than a single state: '+wp+' vs '+cp);
  if(!(wl>cl))out.err.push('the world market limit is not larger: '+wl+' vs '+cl);
  R25.pickWorld();await tick();
  const d3=document.querySelector('.mdl:has(.trsel)'),sel3=d3?d3.querySelectorAll('.trsel .sel')[1]:null;
  out.worldField=sel3?sel3.innerText.replace(/\n/g,' '):null;
  if(!sel3||!/All countries/.test(sel3.innerText))out.err.push('the State field does not read All countries: '+out.worldField);
  if(!R25.offer().world)out.err.push('the world market was not selected');
  /* a world contract is one partner, anchored, marked, and named as the world market on delivery */
  const wd=R25.offer().days,wp2=R25.offer().price,q0=S.q.length,wood0=S.res.wood;
  R25.setQty(Math.min(1000,R25.offer().limit));const pw=R25.offer();
  doTrade(0);
  const itw=S.q[S.q.length-1];
  out.worldIt=itw?{iso:itw.iso,wm:!!itw.wm,left:itw.left,paid:itw.paid}:null;
  if(S.q.length!==q0+1)out.err.push('a world contract did not sign');
  else{
    if(!itw.wm)out.err.push('the world contract is not marked as the world market');
    if(!CD[itw.iso])out.err.push('the world contract has no anchor state for its route');
    if(itw.left!==wd)out.err.push('the world contract days '+itw.left+' are not the offer days '+wd);
  }
  /* the delivery names the world market */
  S.q.pop();const wb=S.res.wood;finish({t:'trade',res:'wood',qty:10,iso:itw.iso,wm:1});
  if(S.res.wood!==wb+10)out.err.push('a world delivery added '+(S.res.wood-wb));
  /* picking a country again clears the world market */
  R25.pickCountry(iso);if(R25.offer().world)out.err.push('picking a country left the world market on');
  /* signing with a country */
  TR.iso=iso;TR.wm=false;TR.res='wood';renderTrade();
  const qSign=Math.min(1000,R25.offer().limit);R25.setQty(qSign);
  const n0=S.q.length,p0=S.coins,pNew=R25.offer().price;doTrade(0);
  out.queued=S.q.length-n0;
  if(S.q.length!==n0+1)out.err.push('Buy did not sign a contract');
  else{
    const it=S.q[S.q.length-1];
    out.it={qty:it.qty,left:it.left,paid:it.paid,days:it.days,wm:!!it.wm};
    if(it.qty!==qSign)out.err.push('the contract is for '+it.qty+' not '+qSign);
    if(it.left!==R25.offerDays(iso,'wood',false))out.err.push('contract days '+it.left+' vs offer '+R25.offerDays(iso,'wood',false));
    if(Math.abs((p0-S.coins)-pNew)>0.011)out.err.push('charged '+(p0-S.coins)+' not '+pNew);
    if(Math.abs((it.paid||0)-pNew)>0.011)out.err.push('the contract did not record what it cost');
    if(it.esc)out.err.push('contract carries an escort');
  }
  /* parked, not deleted */
  R25.tradeExtras=true;closeModal();openTrade();const t2=document.querySelector('.mdl:has(.trsel)').innerText;
  ['Escort convoy','Raid risk'].forEach(function(s){if(t2.indexOf(s)<0)out.err.push('flag on: '+s+' did not come back')});
  R25.tradeExtras=false;
 }catch(e){out.err.push(String(e&&e.stack||e))}
 P3.report('P3T99A',out);
},1700)}

/* gate: #p3t99b  a save written before this build keeps its prepaid contract */
if(/^#p3t99b$/.test(location.hash)){setTimeout(async function(){
 const out={err:[]};
 try{
  P3.testGame('EGY');closeModal();S.hoff=1;S.speed=0;S.coins=1e9;S.gems=100;
  const cds=Object.values(CD).filter(function(c){return c.iso!==MY&&!S.cap[c.iso]&&!blocked15(c.iso)});
  const iso=cds.sort(function(a,b){return dist(a.iso)-dist(b.iso)})[0].iso;
  /* a pk87 save: one prepaid contract, due day from the old formula, coins already spent at signing */
  const oldDays=Math.max(2,Math.min(30,Math.round(dist(iso)/150)));
  const q=2000,paid=Math.floor(q/1000*R25.per1000(iso,'wood',false));
  S.coins-=paid;
  S.q.push({t:'trade',res:'wood',qty:q,left:oldDays,iso:iso});
  const day0=S.day,coins0=S.coins;
  out.old={iso:iso,days:oldDays,paid:paid,day:day0};
  await svSave(true);
  const d=await svLoad();
  if(!d)out.err.push('the save did not write or read back');
  else{
    svRestore(d);
    const it=S.q.find(function(x){return x.t==='trade'&&x.iso===iso});
    out.loaded=it?{left:it.left,qty:it.qty}:null;
    if(!it)out.err.push('the prepaid contract did not survive the load');
    else{
      if(it.left!==oldDays)out.err.push('due day changed on load: '+it.left+' not '+oldDays);
      if(it.qty!==q)out.err.push('quantity changed on load: '+it.qty);
      if(S.day!==day0)out.err.push('day changed on load');
      if(Math.abs(S.coins-coins0)>0.011)out.err.push('coins changed on load by '+(S.coins-coins0));
      let bc=null,charged=0,dcMin=0,finN=0,finQ=0,others=0;
      out.others=0;
      const _f=finish;
      finish=function(x){if(x&&x.t==='trade'&&x.qty===q&&x.iso===iso){finN++;finQ+=x.qty}return _f.apply(this,arguments)};
      try{
        for(let i=0;i<oldDays+4;i++){
          const c1=S.coins;tickDay();
          const dc=S.coins-c1;
          if(dc<dcMin)dcMin=dc;
          if(bc===null)bc=dc;else if(dc<bc-1)charged++;
          if(S.over){out.err.push('the game ended during the fixture');break}
        }
      }finally{finish=_f}
      out.delivered=finN;out.deliveredQty=finQ;out.chargedAgain=charged;out.dcMin=dcMin;
      if(finN!==1)out.err.push('the contract delivered '+finN+' times (other trade items delivered: '+out.others+')');
      if(finQ!==q)out.err.push('the delivery carried '+finQ+' not '+q);
      if(charged>0)out.err.push('the contract was charged again on delivery');
      if(S.q.some(function(x){return x.t==='trade'&&x.iso===iso}))out.err.push('the contract is still in the queue after its day');
    }
  }
  /* a trade started now uses the offer terms */
  S.coins=1e9;TR.iso=iso;TR.wm=false;TR.res='wood';renderTrade();
  R25.setQty(Math.min(1000,R25.offer().limit));
  const pNew=R25.offer().price,n0=S.q.length;
  doTrade(0);
  const it2=S.q[S.q.length-1];
  out.fresh=it2?{left:it2.left,paid:it2.paid,offer:R25.offerDays(iso,'wood',false),price:pNew}:null;
  if(S.q.length!==n0+1)out.err.push('a new contract did not sign after the load');
  else{
    if(it2.left!==R25.offerDays(iso,'wood',false))out.err.push('a new contract uses '+it2.left+' days, the offer says '+R25.offerDays(iso,'wood',false));
    if(Math.abs((it2.paid||0)-pNew)>0.011)out.err.push('a new contract recorded '+(it2.paid||0)+' not '+pNew);
  }
 }catch(e){out.err.push(String(e&&e.stack||e))}
 P3.report('P3T99B',out);
},1700)}
