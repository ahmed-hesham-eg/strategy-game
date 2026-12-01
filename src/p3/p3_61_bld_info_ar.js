/* p3_61: building info popup (the "i" card) reads Arabic in the middle lines too: electricity, build days, power facts, deposit note */
(function(){
 const isAr=function(){try{return PREF22&&PREF22.lang==='ar'}catch(e){return false}};
 const I=function(v){return '<span dir="ltr" style="unicode-bidi:isolate">'+v+'</span>'};
 const days=function(n){n=+n;return n===1?'يوم':n===2?'يومان':(n>=3&&n<=10)?I(n)+' أيام':I(n)+' يومًا'};
 const F={'Oil and coal':'النفط والفحم','None (river water)':'لا شيء (مياه النهر)','Uranium':'اليورانيوم','None (sun and wind)':'لا شيء (الشمس والرياح)',
  'High':'مرتفع','Very low':'منخفض جدًا','Low air, hazardous waste':'هواء نظيف نسبيًا ونفايات خطرة','None':'لا يوجد',
  'Medium: breakdowns and fires':'متوسط: أعطال وحرائق','Low: dams are costly to repair':'منخفض: إصلاح السدود مكلف','Low chance, severe if it happens':'احتماله ضعيف، وشديد إن وقع','Very low; output is steady but small per unit':'منخفض جدًا؛ الإنتاج ثابت لكنه صغير لكل وحدة'};
 const RW={wood:'الخشب',iron:'الحديد',oil:'النفط',gold:'الذهب',rubber:'المطاط',concrete:'الخرسانة',rare:'العناصر النادرة','rare earths':'العناصر النادرة',uranium:'اليورانيوم',coins:'العملات',steel:'الفولاذ',coal:'الفحم',food:'الغذاء',water:'الماء',gems:'الجواهر',armor:'الدروع',fuel:'الوقود'};
 const res=function(w){const k=String(w).toLowerCase();if(RW[k])return RW[k];try{const r=ST.RAr(String(w).toLowerCase());return r&&!/[A-Za-z]{3,}/.test(r)?r:w}catch(e){return w}};
 function tr(h){
  h=h.replace(/Gives ([\d.]+) electricity each\./g,function(m,n){return 'ينتج '+I(n)+' كهرباء لكل مبنى.'})
   .replace(/Uses ([\d.]+) electricity each\./g,function(m,n){return 'يستهلك '+I(n)+' كهرباء لكل مبنى.'})
   .replace(/Builds in (\d+) days\./g,function(m,n){return 'يُبنى خلال '+days(n)+'.'})
   .replace(/<b>Facts<\/b>/,'<b>حقائق</b>')
   .replace(/Output: ([\d.]+) electricity each/,function(m,n){return 'الإنتاج: '+I(n)+' كهرباء لكل مبنى'})
   .replace(/Cost: ([^<]*)/,function(m,c){return 'التكلفة: '+c.split(', ').map(function(x){const q=/^([\d.,kKM]+) (.+)$/.exec(x);return q?I(q[1])+' '+res(q[2]):x}).join('، ')})
   .replace(/Fuel: ([^<]*)/,function(m,v){return 'الوقود: '+(F[v]||v)})
   .replace(/Pollution: ([^<]*)/,function(m,v){return 'التلوث: '+(F[v]||v)})
   .replace(/Risk: ([^<]*)/,function(m,v){return 'المخاطر: '+(F[v]||v)})
   .replace(/<b>Needs a ([^<]*?) deposit\.<\/b>/,function(m,r){return '<b>يحتاج إلى مكمن '+res(r)+'.</b>'})
   .replace('Your country has one.','بلدك فيه مكمن.')
   .replace('Your country has none, so you cannot build this. Buy the product from other countries.','ليس في بلدك مكمن، فلا يمكنك بناؤه. اشترِ المنتج من دول أخرى.');
  return h}
 const _i=infoBld;infoBld=function(id){const r=_i.apply(this,arguments);try{if(isAr()){const t=document.querySelector('.mbody .pt');if(t)t.innerHTML=tr(t.innerHTML)}}catch(e){console.log('bld info ar',e)}return r};
 window.infoBld=infoBld;
})();
