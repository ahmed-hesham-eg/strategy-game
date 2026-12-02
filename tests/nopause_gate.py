import sys,time
sys.path.insert(0,'/downloads/repo/tests')
from cdp import B
b=B(844,390,1)
bad=[]
try:
    b.go('file:///downloads/repo/index.html',wait=6)
    b.ev("(()=>{const st=document.querySelector('#start');if(st){st.classList.add('gone');st.style.display='none'}P3.testGame('EGY');try{P3TUT.skip()}catch(e){}closeModal();setSpeed(2);return 1})()")
    time.sleep(1)
    for f in ['openResearch()',"openBranch('war')",'openGov()','openArmy()','openBuild()','openTrade()',"openCountry34('SAU')",'openMenu()','openMail()','openTreasury()','openMil()','openRank29()']:
        r=b.ev("(()=>{try{%s}catch(e){return 'ERR '+e}return 'ok'})()"%f)
        d0=b.ev("S.day+'|'+S.day");sp0=b.ev("S.speed")
        time.sleep(3)
        d1=b.ev("S.day+'|'+S.day");sp1=b.ev("S.speed")
        mod=b.ev("F2.style.display")
        print(f,r,d0,'->',d1,'speed',sp0,sp1,'modal',mod)
        if d0==d1 or sp1!=sp0:bad.append(f)
        b.ev("closeModal()")
    print('BAD',bad)
finally:b.close()
