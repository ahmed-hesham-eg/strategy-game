"""Country label gap gate: two names set end to end must not read as one string.

The player's screenshot showed "NAMIBIABOTSWA". The collision box used to be an estimate of the
glyph run, name.length*(fs*0.66+tracking), so two names could clear the fit test and still print
end to end. This gate presses nothing; it reads the rendered boxes of two named pairs on the camera
that shows them.

Boxes are measured with getBoundingClientRect, not getBBox: getBBox ignores an element's own
transform, so a vertical country label reads as a wide horizontal run and the check would report a
collision that is not on the screen.

RED when a pair renders with overlapping rows and a horizontal gap under 8px.
GREEN when each pair is separated by 8px or one of the two is not drawn at that zoom.
"""
import sys, time, json
sys.path.insert(0,'/downloads/repo/tests')
from cdp import B
URL='file:///downloads/repo/index.html'
CAM=[('CHAD','NIGER',18.0,15.0),('NAMIBIA','BOTSWANA',22.0,-22.0)]
K=1.35
JS_BOXES=("(()=>{const mr=document.getElementById('map').getBoundingClientRect(),out=[];"
 "document.querySelectorAll('#ov g[data-i] text').forEach(e=>{const q=e.getBoundingClientRect();"
 "out.push({t:e.textContent,id:e.parentNode.getAttribute('data-i'),"
 "x0:q.left-mr.left,x1:q.right-mr.left,y0:q.top-mr.top,y1:q.bottom-mr.top});});"
 "return JSON.stringify(out)})()")
def read(b,lon,lat):
    b.ev("(()=>{const p=mproj(%s,%s);V.k=%s;V.x=MW/2-p[0]*%s;V.y=MH/2-p[1]*%s;paintMap();return 1})()"%(lon,lat,K,K,K))
    time.sleep(1.0)
    return json.loads(b.ev(JS_BOXES))
def main():
    b=B(1500,812,1); fails=0; lines=[]
    try:
        b.go(URL,wait=10)
        b.ev("(()=>{const st=document.querySelector('#start');if(st){st.classList.add('gone');st.style.display='none'};return 1})()")
        b.ev("(()=>{P3.testGame('EGY');S.speed=0;try{P3TUT.skip()}catch(e){}try{closeModal()}catch(e){}return 1})()")
        time.sleep(4)
        b.ev("(()=>{try{closeSheet&&closeSheet()}catch(e){};document.querySelectorAll('.modal,.sheet,#sheet').forEach(e=>e.style.display='none');return 1})()")
        time.sleep(3)
        for a,c,lon,lat in CAM:
            L=read(b,lon,lat)
            idx={e['t']:e for e in L}
            ea,ec=idx.get(a),idx.get(c)
            tag='%s/%s @ %s,%s k %s'%(a,c,lon,lat,K)
            if not ea and not ec:
                lines.append('  %-32s neither drawn (%d names on screen)  PASS'%(tag,len(L))); continue
            if not ea or not ec:
                lines.append('  %-32s only %s drawn (%d names)  PASS'%(tag,(a if ea else c),len(L))); continue
            gap=max(ea['x0']-ec['x1'],ec['x0']-ea['x1'])
            rows=ea['y0']<ec['y1'] and ea['y1']>ec['y0']
            bad=rows and gap<8
            if bad: fails+=1
            lines.append('  %-32s gap %+6.1fpx  rows %s  (%d names)  %s'%(tag,gap,'overlap' if rows else 'separate',len(L),'FAIL' if bad else 'PASS'))
            for e in (ea,ec):
                lines.append('      %-16s x %7.1f..%7.1f  y %7.1f..%7.1f'%(e['t'],e['x0'],e['x1'],e['y0'],e['y1']))
            lines.append('      on screen: '+', '.join(sorted(e['t'] for e in L)))
    finally:
        b.close()
    print('\n'.join(lines))
    print('label_gap: %s (%d failing pair%s)'%('GREEN' if fails==0 else 'RED',fails,'' if fails==1 else 's'))
    return 1 if fails else 0
if __name__=='__main__': sys.exit(main())
