import sys,time,base64
sys.path.insert(0,'/downloads/repo/tests')
from cdp import B
b=B(844,390,1)
def shot(n):
    r=b.cmd('Page.captureScreenshot',format='png');open('/downloads/pg/shots/m1/m5_%s.png'%n,'wb').write(base64.b64decode(r['data']))
try:
    b.go('file:///downloads/repo/index.html',wait=5)
    print(b.ev("[...document.querySelectorAll('#start button,#start .btn,#start [onclick]')].map(x=>x.textContent.trim().slice(0,30)+'|'+(x.getAttribute('onclick')||'')).join(' ;; ')"))
    print(b.ev("(()=>{const x=[...document.querySelectorAll('#start *')].find(e=>/^New Game/.test(e.textContent.trim())&&e.children.length<3);x&&x.click();return !!x})()"));time.sleep(2);shot('pick_a')
    b.ev("(()=>{const i=document.querySelector('#start input');i.value='T';i.dispatchEvent(new Event('input'));const x=[...document.querySelectorAll('#start *')].find(e=>e.textContent.trim()=='Begin'&&e.children.length<2);x.click()})()");time.sleep(2);shot('pick_b')
    print(b.ev("pickCountry.toString().slice(0,300)"))
    b.ev("pickCountry('CAN')");time.sleep(2);shot('pick_c')
finally: b.close()
