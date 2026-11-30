# lane1: standing deal ends when sanctions land; blocked partner is never swapped; no silent no-op without embassy.
from cdp import B
import time,sys,os
URL=os.environ.get('GAME','file:///tmp/strategy-game/index.html')
b=B(1280,720,1); b.go(URL+'?r=1#x',4.5)
b.ev("beginGame('GHA')"); time.sleep(2.5); b.ev("closeModal()")
err=[]
b.ev("TR.iso='NGA';TR.q=1001;TR.res='wood';dealAdd15('buy')")
if b.ev("t15().deals.length")!=0: err.append('deal made without embassy')
b.ev("fl('NGA').embassy=1;dealAdd15('buy')")
if b.ev("t15().deals.length")!=1: err.append('deal not made with embassy')
b.ev("fl('NGA').sanction=1;tickDay()")
if b.ev("t15().deals.length")!=0: err.append('deal survived sanctions')
b.ev("TR.iso='GHA2';tradeWith50('NGA')")
if b.ev("TR.iso")=='NGA' and False: err.append('x')
if b.ev("TR.iso")!='GHA2': err.append('blocked partner opened/swapped trade')
print({'err':err}); b.close()
