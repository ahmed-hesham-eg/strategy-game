import sys,time,base64
sys.path.insert(0,'/downloads/repo/tests')
from cdp import B
W=int(sys.argv[1]) if len(sys.argv)>1 else 844;H=int(sys.argv[2]) if len(sys.argv)>2 else 390
b=B(W,H,1);bad=[]
JS="""(()=>{const c=document.querySelectorAll('SEL')[IDX];if(!c)return 'none';if(c.offsetParent===null||c.getBoundingClientRect().width<8)return 'HIDDEN';c.click();const d=document.querySelector('.dlg.mdl');const t=d?d.innerText:'';const q=d?d.getBoundingClientRect():null;const fit=!!q&&q.bottom<=innerHeight+1&&q.top>=-1;const want=SEL2&&(IDX==1||IDX==2)?/Resources/.test(t):/how to improve/i.test(t);return (want?'ok':'NO')+'|fit'+fit})()"""
try:
    b.go('file:///downloads/repo/index.html',wait=6)
    b.ev("(()=>{const st=document.querySelector('#start');if(st){st.classList.add('gone');st.style.display='none'}P3.testGame('EGY');try{P3TUT.skip()}catch(e){}closeModal();setSpeed(2);return 1})()")
    time.sleep(1)
    d0=b.ev("S.day")
    for sel,i in [('#topin .cnt',k) for k in range(5)]+[('.m9chips .m9c',k) for k in range(4)]:
        if sel.startswith('.m9'):b.ev('closeModal();openGov()');time.sleep(.6)
        r=b.ev(JS.replace('SEL2','true' if sel.startswith('#topin') else 'false').replace('SEL',sel).replace('IDX',str(i)))
        print(sel,i,r)
        if not r.startswith('ok') or 'fitfalse' in r:bad.append((sel,i,r))
        b.ev("closeModal()")
    for fn in ['openGov','openArmy','openCountry34']:
        b.ev('closeModal();'+fn+'()');time.sleep(1.3)
        n=b.ev("document.querySelectorAll('.dlg .m9chips .m9c').length")
        print(fn,'chips',n)
        if (n or 0)<4:bad.append((fn,'chips',n))
        b.ev('closeModal()')
    time.sleep(3)
    d1=b.ev("S.day");print('day',d0,'->',d1)
    if d1==d0:bad.append('paused')
    b.ev("document.querySelectorAll('#topin .cnt')[3].click()");time.sleep(.5)
    open('/downloads/pg/shots/m1/m7_pop_%d.png'%W,'wb').write(base64.b64decode(b.cmd('Page.captureScreenshot',format='png')['data']))
    print('BAD',bad)
finally:b.close()
