import sys,time
sys.path.insert(0,'/tmp/strategy-game/tests')
from cdp import B
b=B(1280,720,1); b.go('file:///tmp/strategy-game/index.html?r=9#x',4.5)
def clk(t): b.ev("(()=>{const e=[...document.querySelectorAll('#menu60 *,#intro60 *,#start *')].filter(x=>x.children.length===0||x.tagName==='BUTTON').find(x=>x.textContent.trim().toLowerCase()==='%s');if(e)e.click()})()"%t)
clk('new game'); time.sleep(.8); b.ev("document.querySelector('#nm60').value='T'")
clk('begin'); time.sleep(1.5); clk('skip'); time.sleep(1.5)

b.ev("S.pick&&beginGame('EGY')");time.sleep(2.5);b.ev("closeModal();setSpeed(0)");time.sleep(.5)
b.ev("PREF22.lang='ar';lang22()");time.sleep(.5)
b.ev("inbox10({cat:'military',title:'Battle lost at Mali',from:'General staff',body:'<p>x</p>'});inbox10({cat:'military',tab:'mil',title:'War: X',from:'G',body:'<p>y</p>'});openMail()");time.sleep(1)
js="""(()=>{const tabs=[...document.querySelectorAll('div[onclick*=mtab11]')];return tabs.map(t=>t.textContent.trim()).join(' | ')+' || list='+[...document.querySelectorAll('div[onclick*=mailPick11]')].length})()"""
print(b.ev(js))
for k in ['mil','int','home','all']:
  b.ev("S.mtab11='%s';S.msel11=undefined;openMail()"%k);time.sleep(.5)
  print(k,b.ev(js), b.ev("String(S.inbox10.map(m=>m.tab||m.cat).join(','))")[:120])
b.shot('mil53')
b.close()
