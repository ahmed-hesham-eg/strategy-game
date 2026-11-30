import sys,time
sys.path.insert(0,'/tmp/strategy-game/tests')
from cdp import B
b=B(390,844,1); b.go('file:///tmp/strategy-game/index.html?r=9#x',4.5)
def clk(t): b.ev("(()=>{const e=[...document.querySelectorAll('#menu60 *,#intro60 *,#start *')].filter(x=>x.children.length===0||x.tagName==='BUTTON').find(x=>x.textContent.trim().toLowerCase()==='%s');if(e)e.click()})()"%t)
clk('new game'); time.sleep(.8); b.ev("document.querySelector('#nm60').value='T'")
clk('begin'); time.sleep(1.5); clk('skip'); time.sleep(1.5)
b.ev("S.pick&&beginGame('CAN')");time.sleep(2.5);b.ev("closeModal();setSpeed(0)");time.sleep(2)

b.view(1280,720);b.ev("PREF22.lang='ar';lang22();S.log=[{d:51,k:'Other',t:'W. Sahara raises defense spending because of tension with India.'},{d:15,k:'Deals',t:'Argentina and Brazil formed a defensive alliance'+(allianceThreat44('ARG','BRA','BRA')?' because of tension with Brazil':'')+'.'},{d:51,k:'War',t:'Ukraine raises defense spending because of tension with India.'}];openPaper4()");time.sleep(1);print('PAPER',b.ev("document.querySelector('#f2').innerText"));print('FILTER',b.ev("[allianceThreat44('ARG','BRA','BRA'),allianceThreat44('ARG','BRA','ARG'),allianceThreat44('ARG','BRA','USA')]"));b.shot('alliance-reason-ar');print('DECIDE',b.ev("(()=>{const keep=[live44,threat44,pers44,tiers44,allies44,has44,relBase,P44,sign44,news44];try{let out=[];live44=()=>['BRA'];threat44=()=>({v:2,from:'BRA'});pers44=()=>({k:0,goal:'Grow the economy',mem:{},log:[]});tiers44=()=>({ARG:'Small state',BRA:'Regional power'});allies44=()=>[];has44=()=>false;relBase=()=>80;P44=c=>c.iso==='BRA'?100:1;sign44=()=>true;news44=t=>out.push(t);decide44('ARG');return out}finally{[live44,threat44,pers44,tiers44,allies44,has44,relBase,P44,sign44,news44]=keep}})()"));b.close()
