import sys, time, json
sys.path.insert(0,'/downloads/repo/tests')
from cdp import B
b=B(844,390,1)
try:
    b.go('file:///downloads/repo/index.html',wait=6)
    b.ev("(()=>{const st=document.querySelector('#start');if(st){st.classList.add('gone');st.style.display='none'}return 1})()")
    b.ev("(()=>{P3.testGame('EGY');S.speed=0;try{P3TUT.skip()}catch(e){}try{closeModal()}catch(e){}return 1})()")
    time.sleep(2)
    b.ev("(()=>{toast('Msg one');toast('Msg two');toast('Msg two');toast('Msg three');return 1})()")
    seen=[]
    for i in range(14):
        t=b.ev("(()=>{const e=document.getElementById('toast');return e?e.textContent:''})()")
        if not seen or seen[-1]!=t: seen.append(t)
        time.sleep(0.5)
    print(json.dumps(seen))
    ok=seen[:3]==['Msg one','Msg two','Msg three'] or [x for x in seen if x.startswith('Msg')]==['Msg one','Msg two','Msg three']
    print('TOASTQ OK' if ok else 'TOASTQ FAIL')
    code = 0 if ok else 1
finally:
    b.close()
sys.exit(code)
