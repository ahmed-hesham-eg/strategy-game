import sys,time
sys.path.insert(0,'/tmp/strategy-game/tests')
from cdp import B
b=B(844,390,2); b.go('file:///tmp/strategy-game/index.html?r=9#x',4.5)
print('fresh',b.ev("String(PREF22.lang)+' '+document.documentElement.lang+' '+localStorage.getItem('ws_pref')"))
b.ev("pref22('lang','ar')");time.sleep(.5)
b.ev("pref22('lang','en')");time.sleep(.5)
print('after en',b.ev("localStorage.getItem('ws_pref')"))
b.go('file:///tmp/strategy-game/index.html?r=10#x',4.5)
print('reload',b.ev("String(PREF22.lang)+' '+document.documentElement.lang+' '+localStorage.getItem('ws_pref')"))
b.close()
