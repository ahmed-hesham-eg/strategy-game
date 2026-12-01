import sys
sys.path.insert(0,'/tmp/strategy-game/tests')
from cdp import B
b=B(1280,720,1); b.go('file:///tmp/strategy-game/index.html?r=9#x',4)
print(b.ev("Object.values(CD).filter(c=>c.minor).filter(c=>c.pop%1e5==0&&c.pop>=3e5&&c.pop<=3e6).sort((a,b)=>a.iso<b.iso?-1:1).map(c=>c.iso+'='+c.name+' '+(c.pop/1e6).toFixed(2)).join('; ')"))
print(b.ev("Object.values(CD).filter(c=>!c.minor).filter(c=>c.pop%1e5==0&&c.pop>=3e5&&c.pop<=3e6).sort((a,b)=>a.pop-b.pop).slice(0,30).map(c=>c.iso+' '+c.name+' '+(c.pop/1e6).toFixed(2)+'/'+(c.army/1e3|0)+'k').join('; ')"))
b.close()
