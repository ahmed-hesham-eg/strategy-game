import sys,time
sys.path.insert(0,'/tmp/strategy-game/tests')
from cdp import B
b=B(1280,720,1); b.go('file:///tmp/strategy-game/index.html?r=9#x',4.5)
def clk(t): b.ev("(()=>{const e=[...document.querySelectorAll('#menu60 *,#intro60 *,#start *')].filter(x=>x.children.length===0||x.tagName==='BUTTON').find(x=>x.textContent.trim().toLowerCase()==='%s');if(e)e.click()})()"%t)
clk('new game'); time.sleep(.8); b.ev("document.querySelector('#nm60').value='T'")
clk('begin'); time.sleep(1.5); clk('skip'); time.sleep(1.5)
b.ev("S.pick&&beginGame('UKR')");time.sleep(2.5);b.ev("closeModal();setSpeed(0)");time.sleep(2)
b.ev("PREF22.lang='ar';lang22();S.mtab11='all';inbox10({cat:'diplomacy',tab:'dip',iso:'KAZ',title:'Embassy opened: Kazakhstan',from:'Kazakhstan',body:'<p class=\"pt\" style=\"font-size:12px\">Embassy opened with Kazakhstan.</p><p class=\"pt\" style=\"font-size:12px\">Bonus: Better relations and new options with this country.</p>'});inbox10({cat:'diplomacy',tab:'dip',iso:'KAZ',title:'Trade agreement signed: Kazakhstan',from:'Kazakhstan',body:'<p class=\"pt\" style=\"font-size:12px\">Trade agreement signed with Kazakhstan.</p><p class=\"pt\" style=\"font-size:12px\">Bonus: Buy their goods at a 15% discount.</p>'});inbox10({cat:'politics',tab:'home',title:'Prestige +3',from:'Your office',body:'<p class=\"pt\" style=\"font-size:12px\">Your government earned 3 prestige this month for mood above 60%, power covers demand, a healthy treasury.</p>'});S.mtab11='all';openMail(S.inbox10.findIndex(m=>/Embassy/.test(m.title)))");time.sleep(1.5)
print('M1',b.ev("document.querySelector('#f2').innerText"));b.shot('treaty-mail-ar')
b.ev("closeModal();S.gems=0;note('Achievement: Lights On (+2 Prestige).');toast('No battle with Russia for 10 days. Send troops or offer peace.')");time.sleep(.5)
print('ACH',b.ev("JSON.stringify([...document.querySelectorAll('#toast,#newsbar,#wtick')].map(e=>e.innerText))"));print('T',b.ev("document.querySelector('#toast').innerText"))
b.ev("closeModal();openBuild()");time.sleep(1)
for t in ['p','m','f','w','x']:
  pass
for t in ['p','m','f','w','x']:
  b.ev("BC='%s';renderBuild()"%t);time.sleep(1.2)
  print('B',t,b.ev("[...document.querySelectorAll('.dlg *')].filter(e=>!e.children.length&&/[A-Za-z]{4}/.test(e.textContent)).map(e=>e.textContent).join(' | ').slice(0,500)"))
  if t in 'wx':b.shot('build-'+t+'-ar')
print('TU',b.ev("['Achievement: Lights On (+2 Prestige).','Stock 28.08','Cold (22)','Deposits: ','No deposit','Sign a non-aggression pact first'].map(x=>AR4tu(x))"));b.ev("closeModal();openSheet('KAZ',1);openActModal(ACTS.find(x=>x.k==='pact'),CD.KAZ,0)");time.sleep(1)
print('D',b.ev("document.querySelector('#f2').innerText"));b.shot('pact-ar');b.close()
