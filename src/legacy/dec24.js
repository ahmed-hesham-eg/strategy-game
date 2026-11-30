/* dec24.js (2.4): decision rhythm - one decision (event, offer or ally request) about every
   1 to 2 real minutes at normal speed (23 to 46 game days), never two at once, always state-triggered. */
(function(){
/* --- the clock lives on the save: S.d24next is the first day a new decision may open --- */
function d24gap(){try{return 23+(hash('d24'+(S.day||0))%24)}catch(e){return 30}}
function d24init(){try{if(!S||S.day==null)return;if(!S.d24next)S.d24next=Math.max(7,(S.day||0)+d24gap())}catch(e){}}
const _td24=tickDay;
tickDay=function(){d24init();return _td24.apply(this,arguments)};
/* a decision is open if a scene card is waiting or a modal layer is up */
function d24open(){try{return !!(S&&S.scene9)||evOpen()}catch(e){return false}}
window.DEC24={gap:d24gap,open:d24open,init:d24init,
  next:function(){return S&&S.d24next?S.d24next:0},
  arm:function(){try{S.d24next=(S.day||0)+d24gap()}catch(e){}},
  skip:function(n){try{S.d24next=(S.day||0)+(n||5)}catch(e){}}};

if(location.hash==='#dec24'){setTimeout(function(){
 var out={err:[],opens:0,gaps:[],min:999,max:0,stack:0,empty:0,days:0,due:0,nulls:0};
 window.addEventListener('error',function(e){out.err.push(String(e.message))});
 try{
  S.name='T';S.pick=false;beginGame('EGY');closeModal();S.hoff=1;S.coins=5e6;
  var lastOpen=-1,openToday=0;
  for(var i=0;i<400;i++){
    var before=!!S.scene9;if(S.d24next&&S.day>=S.d24next)out.due++;if(evOpen())out.modals=(out.modals||0)+1;
    tickDay();out.days++;
    var now=!!S.scene9;
    if(!now&&S.d24next&&S.day>S.d24next&&S.day-S.d24next>=1&&S.day-S.d24next<=1)out.nulls++;
    if(now&&!before){
      out.opens++;
      var c=null;try{c=card10(S.scene9)}catch(e){}
      if(!c){out.empty++;S.scene9=null}
      else{
        if(lastOpen>=0)out.gaps.push(S.day-lastOpen);
        lastOpen=S.day;
        try{pick9(0)}catch(e){out.err.push('opt '+e)}
        if(S.scene9)S.scene9=null;try{closeModal()}catch(e){}
      }
    }
    if(now&&before)out.stack++;
    if(d24open()&&now)openToday++;
  }
  out.gaps.forEach(function(g){if(g<out.min)out.min=g;if(g>out.max)out.max=g});
  if(!out.gaps.length){out.min=0;out.max=0}
 }catch(e){out.err.push(e.message)}
 console.log('DEC24 '+JSON.stringify(out));
},1200)}
})();
