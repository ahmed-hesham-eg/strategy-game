import sys, time, json
sys.path.insert(0,'/downloads/repo/tests')
from cdp import B
b=B(844,390,1)
try:
    b.go('file:///downloads/repo/index.html',wait=6)
    b.ev("(()=>{const st=document.querySelector('#start');if(st){st.classList.add('gone');st.style.display='none'}return 1})()")
    b.ev("(()=>{P3.testGame('EGY');S.speed=0;try{P3TUT.skip()}catch(e){}try{closeModal()}catch(e){}return 1})()")
    time.sleep(0.8)
    r=b.ev("""(()=>{const out=[];document.querySelectorAll('[onclick],button,.btn,.fb').forEach(e=>{const r=e.getBoundingClientRect();const cs=getComputedStyle(e);if(r.width<2||r.height<2||cs.visibility==='hidden'||cs.display==='none')return;if(r.right<0||r.left>844||r.bottom<0||r.top>390)return;if(r.width<40||r.height<40)out.push((e.id||e.className||e.tagName)+' '+Math.round(r.width)+'x'+Math.round(r.height))});return {n:document.querySelectorAll("[onclick],button,.btn,.fb").length,small:out.slice(0,60)}})()""")
    print(json.dumps(r))
finally:
    b.close()
