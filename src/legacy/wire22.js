/* wire22.js (1.8): put the generated art that already exists on the screens that still show flat drawings. */
(function(){
function im(f,h){return '<img src="assets/'+f+'" alt="" decoding="async" style="width:100%;height:'+(h||'100%')+';object-fit:cover;display:block;border-radius:5px">'}
/* victory screen: a real picture instead of three flat icons */
const _ov=openVictory;
openVictory=function(){const r=_ov.apply(this,arguments);try{
  const b=document.querySelector('.vdlg .sbody')||document.querySelector('#f1 .sbody');
  if(b&&!b.querySelector('.vban22')){
    b.insertAdjacentHTML('afterbegin','<div class="vban22" style="margin:4px 8px 6px;height:62px;overflow:hidden;border:1px solid #b8912f66;border-radius:6px">'+im('ui/victory.webp','62px')+'</div>');
  }
}catch(e){}return r};
/* missions: the mission you are on shows its own picture */
const MK=[['farm','missions/build_farm.webp'],['sawmill','missions/build_sawmill.webp'],['power','missions/build_power.webp'],['build','missions/build_power.webp'],
 ['tax','missions/raise_funding.webp'],['money','missions/raise_funding.webp'],['fund','missions/raise_funding.webp'],
 ['law','missions/change_law.webp'],['reform','missions/change_law.webp'],
 ['trade','missions/sign_trade.webp'],['deal','missions/sign_trade.webp'],['relation','missions/sign_trade.webp'],
 ['battle','missions/win_battle.webp'],['capture','missions/win_battle.webp'],['army','missions/win_battle.webp'],
 ['collect','missions/collect_resource.webp'],['resource','missions/collect_resource.webp']];
function missionImg(t){const s=String(t||'').toLowerCase();for(const k of MK)if(s.indexOf(k[0])>=0)return k[1];return 'missions/collect_resource.webp'}
const _oq=openQuests;
openQuests=function(){const r=_oq.apply(this,arguments);try{
  const q=document.querySelector('.qcard.cur .qic');
  if(q&&!q.querySelector('img')){const t=(document.querySelector('.qcard.cur .qt')||{}).textContent||'';q.innerHTML=im(missionImg(t),'46px')}
}catch(e){}return r};
})();
