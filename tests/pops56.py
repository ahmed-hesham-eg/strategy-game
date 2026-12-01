import sys,time,json
sys.path.insert(0,'/tmp/strategy-game/tests')
from cdp import B
b=B(1280,720,1); b.go('file:///tmp/strategy-game/index.html?r=9#x',4)
print(b.ev("Object.values(CD).filter(c=>c.pop==300000).map(c=>c.iso).join(' ')+' | total='+Object.keys(CD).length"))
b.close()
