import sys,time
sys.path.insert(0,'/tmp/strategy-game/tests')
from cdp import B
b=B(1280,720,1); b.go('file:///tmp/strategy-game/index.html?r=9#x',4.5)
b.ev("S.name='T';S.pick=false;beginGame('NGA');closeModal();closeModal();setSpeed(0);PREF22.lang='ar';lang22()");time.sleep(1)
print(b.ev("""(()=>{const out=[];const cx=P3S.cx();P3S.beats.forEach(b=>{let tk={};try{tk=P3S.tk(b,cx)}catch(e){}
 let t='',c='',tx='';try{t=tok10(b.title,tk)}catch(e){t=b.title}
 try{c=P3S.cause(b,cx)}catch(e){}
 try{tx=tok10(typeof b.text==='function'?b.text(cx):b.text,tk)}catch(e){tx=''}
 const bad=s=>/[A-Za-z]{4,}/.test(String(s).replace(/<[^>]*>/g,''));
 const r=[b.id];if(bad(t))r.push('T:'+t);if(bad(c))r.push('C:'+c);if(bad(tx))r.push('X:'+String(tx).slice(0,60));if(r.length>1)out.push(r.join(' | '))});return out.length+'\\n'+out.join('\\n')})()"""))
b.close()
