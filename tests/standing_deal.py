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
# one-off Buy must not award First Deal, even after delivery ticks
b2=b.ev("S.ach=S.ach||{};1")
b.ev("t15().deals.length=0;S.t15.impV=0;S.t15.expV=0;delete S.h20.ach.a_first_deal;S.q=S.q.filter(x=>x.t!=='tr')")
b.ev("TR.iso='NGA';TR.res='wood';TR.q=1;try{doTrade('buy')}catch(e){}")
b.ev("S.t15.impV=5;S.t15.expV=5")
for i in range(12): b.ev("tickDay()")
print('impV',b.ev("S.t15.impV"),'ach',b.ev("Object.keys((S.h20&&S.h20.ach)||{})"))
if b.ev("!!(S.h20&&S.h20.ach&&S.h20.ach.a_first_deal)"): err.append('First Deal awarded for a one-off buy')
print({'err':err}); b.close()
