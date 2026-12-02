import sys,time,base64
sys.path.insert(0,'/downloads/repo/tests')
from cdp import B
W=int(sys.argv[1]) if len(sys.argv)>1 else 844;H=int(sys.argv[2]) if len(sys.argv)>2 else 390
b=B(W,H,1);bad=[]
try:
    b.go('file:///downloads/repo/index.html',wait=6)
    b.ev("(()=>{const st=document.querySelector('#start');if(st){st.classList.add('gone');st.style.display='none'}P3.testGame('EGY');try{P3TUT.skip()}catch(e){}closeModal();setSpeed(2);return 1})()")
    time.sleep(1)
    d0=b.ev("S.day")
    for sel,i in [('#topin .cnt',k) for k in range(5)]+[('#stat .sc',k) for k in range(4)]:
        r=b.ev("(()=>{const c=document.querySelectorAll('%s')[%d];if(!c)return 'none';c.click();const d=document.querySelector('.dlg.mdl');const t=d?d.innerText:'';const g=[...document.querySelectorAll('.xgo .btn')].length;const q=d?d.getBoundingClientRect():null;const fit=q&&q.bottom<=innerHeight&&q.right<=innerWidth;if(sel_shot)0;return (/HOW TO IMPROVE/i.test(t)?'ok':'NO')+'|btns'+g+'|fit'+fit})()"%(sel,i)).replace('sel_shot','0') if False else b.ev("(()=>{const c=document.querySelectorAll('%s')[%d];if(!c)return 'none';c.click();const d=document.querySelector('.dlg.mdl');const t=d?d.innerText:'';const g=document.querySelectorAll('.xgo .btn').length;const q=d?d.getBoundingClientRect():null;const fit=!!q&&q.bottom<=innerHeight+1&&q.top>=-1;return (/how to improve/i.test(t)?'ok':'NO')+'|btns'+g+'|fit'+fit})()"%(sel,i))
        print(sel,i,r)
        if not r.startswith('ok') or 'fitFalse' in r.replace('fittrue','')and 'false' in r.lower():bad.append((sel,i,r))
        b.ev("closeModal()")
    time.sleep(3)
    d1=b.ev("S.day");print('day',d0,'->',d1)
    if d1==d0:bad.append('paused')
    b.ev("document.querySelectorAll('#topin .cnt')[3].click()");time.sleep(.5)
    open('/downloads/pg/shots/m1/m7_pop_%d.png'%W,'wb').write(base64.b64decode(b.cmd('Page.captureScreenshot',format='png')['data']))
    print('BAD',bad)
finally:b.close()
