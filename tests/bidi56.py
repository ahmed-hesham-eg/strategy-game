import sys,time
sys.path.insert(0,'/tmp/strategy-game/tests')
from cdp import B
b=B(600,200,1); b.go('file:///tmp/strategy-game/index.html?r=9#x',2)
b.ev("""document.body.innerHTML='';document.body.style.cssText='background:#fff;color:#000;font:28px sans-serif';document.documentElement.dir='rtl';
const v=['\\u2066+1\\u2069','\\u2066\\u200e+1\\u2069','\\u200e+1','+1','\\u2066\\u200e+1\\u200e\\u2069 19 ديسمبر','\\u2066+1\\u2069 19 ديسمبر'];
v.forEach((t,i)=>{const d=document.createElement('div');d.textContent=i+': '+t;document.body.appendChild(d)})""")
time.sleep(.5);b.shot('bidi56');b.close()
