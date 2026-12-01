import sys,time
sys.path.insert(0,'/tmp/strategy-game/tests')
from cdp import B
b=B(390,844,2); b.go('file:///tmp/strategy-game/index.html?r=9#x',5)


b.ev("S.pick&&selectStart('BRA')");time.sleep(.5)
b.ev("closeModal&&closeModal();PREF22.lang='ar';lang22()")
b.ev("const d=document.createElement('div');d.id='fl';d.style.cssText='position:fixed;left:20px;top:560px;width:350px;height:100px;overflow:auto;z-index:1';d.innerHTML='<div style=\"height:400px\">x</div>';document.body.appendChild(d)")
time.sleep(1.5)
print(b.ev("[...document.querySelectorAll('.sh50')].map(h=>h.style.opacity).join(',')+' title='+!!document.getElementById('start')"))
b.shot('title390fix');b.close()
