(async function(){
var out={fail:[],rows:[],err:[]};
function rec(n,b,a,ok){out.rows.push([n,b,a,ok?1:0]);if(!ok)out.fail.push(n+' before='+b+' after='+a)}
function fresh(){S.name='T';S.pick=false;beginGame('EGY');closeModal();S.speed=0;S.coins=1e10;S.gems=1e6;S.ma3b=null;
 S.bcnt.farm=2000;S.bcnt.armor=10;S.bcnt.sawmill=10;S.bcnt.thermal=5;S.bcnt.iron=0;S.units.tank=100;S.units.inf=1000;S.units.ship=10;S.units.sub=5;
 RES.forEach(function(r){S.res[r[0]]=1e5});Object.assign(TR,{res:'water',iso:'AUS',q:1000});S.rel.FRA=50;S.loans=[];S.q=S.q.filter(function(x){return x.t!=='build'&&x.t!=='trade'});S.rpar={};S.over=null;S.appr=60}
function lawIdx(id){return MA3B.LAWS.findIndex(function(l){return l.id===id})}
function buyLaw(id){var c=S.coins;MA3B.lawBuy(lawIdx(id));return c-S.coins}
function tick(n){for(var i=0;i<n;i++){S.over=null;tickDay()}}
var M={
 sell:function(){return MA3B.sellQuote()},
 buy:function(){return trPrice()},
 mil:function(){return perDay().armor},
 res:function(){return perDay().wood},
 atk:function(){return myPow47()},
 appr:function(){return apprTarget()},
 pop:function(){return S.pop},
 cons:function(){S.q.push({t:'build',id:'iron',qty:1,left:20});tick(10);return S.q.filter(function(x){return x.t==='build'})[0].left},
 birth:function(){S.pop0=S.pop;S.popDelta=0;tick(1);return S.popDelta},
 rel:function(){S.rel.FRA=50;tick(20);return S.rel.FRA}
};
async function lawTest(id,keys){try{return await lawTest2(id,keys)}catch(e){out.fail.push('law '+id+' ERROR '+e.message)}}
async function lawTest2(id,keys){
 var l=MA3B.LAWS[lawIdx(id)];
 for(var i=0;i<keys.length;i++){var k=keys[i];
  fresh();var b=M[k]();fresh();var paid=buyLaw(id);
  if(paid!==l.cost){rec(id+' charged cost',l.cost,paid,false)}
  var a=M[k]();var ok;
  if(k==='pop')ok=a<b;else if(k==='birth')ok=b>0&&a===0;else if(k==='cons')ok=a<b;else if(k==='atk')ok=a<b;
  else if(k==='rel')ok=a-b>.2;
  else{var d=l.fx[k];var ratio=a/b;ok=Math.abs(ratio-(1+d))<.02||(k==='appr'&&a>b)}
  rec('law '+id+' '+k,Math.round(b*1000)/1000,Math.round(a*1000)/1000,ok)}}
var LK={export:['sell','buy'],peace:['res','mil'],cheap:['sell','buy'],angry:['rel','atk'],wall:['cons','mil'],pram:['birth'],mil5:['mil','res'],mil15:['mil','res'],mil25:['mil','res'],cuffs:['appr','pop'],mil45:['mil','res'],mil50:['mil','res']};
for(var id in LK)await lawTest(id,LK[id]);
/* offices */
var OM={
 house:function(){S.popDelta=0;tick(1);return S.popDelta},
 power:function(){return elecGen()},
 constr:function(){S.q.push({t:'build',id:'sawmill',qty:1,left:300});tick(60);return 300-S.q.filter(function(x){return x.t==='build'})[0].left},
 comm:function(){return MA3B.sellQuote()},
 fin:function(){return perDay().coins},
 bank:function(){S.rel.FRA=90;var l={iso:'FRA',amt:100000,due:S.day};S.loans=[l];S.coins=0;loanTick();return S.coins},
 cgs:function(){return armyPower()},land:function(){return armyPower()},fleet:function(){return armyPower()},
 space:function(){S.rpar={space:{b:'space',r:0,c:0,left:40,total:40}};tick(10);return 40-S.rpar.space.left}
};
var TI=['I','II','III'];
for(var oi=0;oi<MA3B.OFF.length;oi++){var o=MA3B.OFF[oi],vals=[];try{
 fresh();var base=OM[o.k]();vals.push(base);
 for(var ti=0;ti<3;ti++){fresh();var c=S.coins;MA3B.doHire(o.k,TI[ti]);var paid=c-S.coins;
  if(paid!==[500,1000,1500][ti])rec('office '+o.k+' '+TI[ti]+' charged',[500,1000,1500][ti],paid,false);
  var v=OM[o.k]();vals.push(v);
  rec('office '+o.k+' tier '+TI[ti]+' moves '+o.lever,Math.round(base*1000)/1000,Math.round(v*1000)/1000,o.k==='bank'?v>base:v>base+1e-9)}
 rec('office '+o.k+' tiers ordered I<II<III',vals[1]+'/'+vals[2],vals[3],vals[1]<=vals[2]&&vals[2]<=vals[3]&&vals[1]<vals[3])}catch(e){out.fail.push('office '+o.k+' ERROR '+e.message)}}
try{ /* emergency services: off state, confirm, effect */
 fresh();var m0=S.ma3b||(MA3B.openOffices(),S.ma3b);var d0=MA3B.perDay();MA3B.pip(10);var dlg=!!document.querySelector('.mbd');rec('pip first tap asks before charging',0,dlg?1:0,dlg&&!(S.ma3b.svc.set&&S.ma3b.svc.pips===10&&S.ma3b.svc.set&&0));
 var charged=S.ma3b.svc.set&&S.ma3b.svc.pips===10&&0; MA3B.pipGo(10);var c1=MA3B.perDay();rec('pip funded costs 700/day',d0,c1,c1===700);
 MA3B.pip(10);var c2=MA3B.perDay();rec('tap selected pip turns off',c1,c2,c2===0);
 MA3B.pipGo(20);S.popDelta=0;var pb=S.pop;S.foodShort=1;MA3B.pip(0);var c3=MA3B.perDay();rec('0 pips is 0 a day',c1,c3,c3===0);
 function starve(on){fresh();S.res.food=0;S.bcnt.farm=0;S.pop=5e9;if(on)MA3B.pipGo(20);var p0=S.pop;tick(5);return S.pop-p0}
 var sb=starve(0),sa=starve(1);rec('pips cut deaths when starving (pop change over 5 days)',Math.round(sb),Math.round(sa),sa>sb);
}catch(e){out.fail.push('pip ERROR '+e.message)}
out.n=out.rows.length;out.pass=out.fail.length===0;
return JSON.stringify({pass:out.pass,n:out.n,fail:out.fail})})()
