import sys,time,re
sys.path.insert(0,'/tmp/strategy-game/tests')
from cdp import B
b=B(1280,720,1); b.go('file:///tmp/strategy-game/index.html?r=9#x',4.5)
def clk(t): b.ev("(()=>{const e=[...document.querySelectorAll('#menu60 *,#intro60 *,#start *')].filter(x=>x.children.length===0||x.tagName==='BUTTON').find(x=>x.textContent.trim().toLowerCase()==='%s');if(e)e.click()})()"%t)
clk('new game'); time.sleep(.8); b.ev("document.querySelector('#nm60').value='T'")
clk('begin'); time.sleep(1.5); clk('skip'); time.sleep(1.5)


import json
L=json.load(open('/tmp/lits.json'));keys=list(L)
b.ev("S.pick&&beginGame('SAU')");time.sleep(2.5);b.ev("closeModal();closeModal();setSpeed(0)")
b.ev("PREF22.lang='ar';lang22()");time.sleep(.8)


scan="""(()=>{const o=new Set();document.querySelectorAll('.mdl *,.dlg *,#f1 *,#f2 *,#fl *,#newsbar *').forEach(e=>{if(e.children.length||e.tagName=='SCRIPT'||e.tagName=='STYLE')return;const t=e.textContent.replace(/[\\u2066\\u2069]/g,'').trim();if(/[A-Za-z]{4,}/.test(t)&&!/^[A-Za-z0-9 .,%+\\/:\\-]*$/.test(t.replace(/[\\u0600-\\u06FF]/g,'')) || /[A-Za-z]{4,} [A-Za-z]{3,}/.test(t))o.add(t.slice(0,110))});return [...o]})()"""
scr={'menu':"openMenu()",'set':"openSet22()",'gov':"openGov()",'res':"openResearch()",'tre':"openTreasury()",'army':"openArmy()",'quests':"openQuests()",'mail':"openMail()",'news':"openNews()",'rocket':"openRocket()",'trade':"openTrade()",'pop':"popRules()",'resrc':"openRes(0)",'country':"onCountry('DEU')",'country2':"openSheet('IRN',0)",'ctry_id':"openCountry34('id')",'build':"openBuild()",'nuc':"typeof openNuc46=='function'&&openNuc46()",'embassy':"openSheet('DEU',0);actClick('embassy')",'rel':"openSheet('DEU',0);actClick('relations')"}
seen={}
for k,v in scr.items():
  try:
    b.ev(v);time.sleep(.9)
    r=b.ev(scan) or []
    seen[k]=r;print('##',k,len(r))
    for x in r[:40]: print('   ',x)
  except Exception as e: print('ERR',k,e)
  b.ev("try{closeModal()}catch(e){}")
json.dump(seen,open('/tmp/crawl.json','w'),ensure_ascii=False)
b.close()
