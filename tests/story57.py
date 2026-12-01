import sys,time
sys.path.insert(0,'/tmp/strategy-game/tests')
from cdp import B
b=B(1280,720,1); b.go('file:///tmp/strategy-game/index.html?r=9#x',4.5)
b.ev("S.name='T';S.pick=false;beginGame('IND');closeModal();closeModal();setSpeed(0);document.querySelectorAll('#menu60,#intro60,#start,.p3card,#p3tut').forEach(e=>e.style.display='none');PREF22.lang='ar';lang22()");time.sleep(1)
b.ev("for(let i=0;i<8;i++){tickDay()}");b.ev("openScene9&&openScene9()");time.sleep(2)
print(b.ev("S.scene9&&S.scene9.id"))
b.ev("document.querySelectorAll('.l4mom').forEach(e=>e.style.display='none')")
print(b.ev("(document.querySelector('.dlg')||{}).innerText"))
b.shot('story57')
b.ev("openInbox&&openInbox()");time.sleep(1)
print(b.ev("[...document.querySelectorAll('.dlg *')].filter(e=>e.children.length==0&&/[A-Za-z]{4,}/.test(e.textContent)).map(e=>e.textContent.trim()).slice(0,12).join(' | ')"))
b.shot('story57b')
b.close()
