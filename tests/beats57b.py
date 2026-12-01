import sys,time
sys.path.insert(0,'/tmp/strategy-game/tests')
from cdp import B
b=B(1280,720,1); b.go('file:///tmp/strategy-game/index.html?r=9#x',4.5)
b.ev("S.name='T';S.pick=false;beginGame('NGA');closeModal();closeModal();setSpeed(0);document.querySelectorAll('#menu60,#intro60,#start,.p3card,#p3tut,.l4mom').forEach(e=>e.style.display='none');PREF22.lang='ar';lang22()");time.sleep(1)
ids=['a1_neighbour','a1_street','a1_generals','a1_books_due']
for i in ids:
    b.ev("try{const bb=P3S.byId('%s');const tk=P3S.tk(bb,P3S.cx());inbox10({cat:'politics',title:tok10(bb.title,tk),from:'Your office',story:bb.id,body:'<p class=\"pt\">Why now: '+tok10('{cause}',tk)+'</p>'})}catch(e){window.__e=String(e)}"%i);time.sleep(.3)
print(b.ev("window.__e||''"))
print(b.ev("(S.inbox10||[]).slice(0,4).map(m=>m.title+' || '+String(m.body).replace(/<[^>]*>/g,'').slice(0,80)).join('\\n')"))
b.ev("document.querySelectorAll('.p3card,#p3tut').forEach(e=>e.remove());closeModal();(document.querySelector('[onclick*=\"nbox\"]')||document.querySelector('[onclick*=\"ail\"]')).click()");time.sleep(1.2)
b.shot('inb57')
print(b.ev("[...document.querySelectorAll('.dlg *')].filter(e=>e.children.length==0&&/[A-Za-z]{4,}/.test(e.textContent)).map(e=>e.textContent.trim()).slice(0,12).join(' | ')"))
b.close()
