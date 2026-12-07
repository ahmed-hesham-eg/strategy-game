"""Country label gate: two names must not read as one string, and no name may sit on the medallion row.

The player's screenshot showed "NAMIBIABOTSWA". The collision box used to be an estimate of the glyph
run, name.length*(fs*0.66+tracking), so two names could clear the fit test and still print end to end.

The medallion row: labels6 skipped any element whose rect had no area, and the row's host (#med125) and
the bottom strip (#bot) both measure 1500x0 while the four discs sit at y 629-680, so the row was never
an obstacle and SOUTH AFRICA printed through it.

THE ROW HAS TO BE ESTABLISHED BY THE GATE. place() returns early when #nav has no .rb22 tiles, so in a
fresh page there are no discs at all and an overlap check over zero rects passes while proving nothing.
This gate builds the nav (setNav(null)), asks MED125.place() for the discs, and FAILS LOUDLY unless
exactly four exist. A setInterval re-places them every 900ms when the count is not four, so the count is
asserted again immediately before each measurement.

Boxes are measured with getBoundingClientRect, not getBBox: getBBox ignores an element's own transform,
so a vertical country label reads as a wide horizontal run and the check would report a collision that
is not on the screen.

GATE_URL overrides the page under test, so the gate can be run against a clean worktree of a bundle.
"""
import sys, time, json, os
sys.path.insert(0,'/downloads/repo/tests')
from cdp import B
URL=os.environ.get('GATE_URL','file:///downloads/repo/index.html')
K=1.35
# pair, camera, expected names drawn on that camera, the name that used to print through the row
CAM=[('CHAD','NIGER',18.0,15.0,11,'C. AFRICAN REP.'),
     ('NAMIBIA','BOTSWANA',22.0,-22.0,6,'SOUTH AFRICA')]
JS_BOXES=("(()=>{const mr=document.getElementById('map').getBoundingClientRect(),out=[];"
 "document.querySelectorAll('#ov g[data-i] text').forEach(e=>{const q=e.getBoundingClientRect();"
 "out.push({t:e.textContent,id:e.parentNode.getAttribute('data-i'),"
 "x0:q.left-mr.left,x1:q.right-mr.left,y0:q.top-mr.top,y1:q.bottom-mr.top});});"
 "return JSON.stringify(out)})()")
JS_MED=("(()=>{const mr=document.getElementById('map').getBoundingClientRect();"
 "return JSON.stringify([...document.querySelectorAll('#med125 .md125')].map(e=>{const q=e.getBoundingClientRect();"
 "return [q.left-mr.left,q.top-mr.top,q.right-mr.left,q.bottom-mr.top]}))})()")
def discs(b):
    v=b.ev("document.querySelectorAll('#med125 .md125').length")
    return v if isinstance(v,int) else 0
def establish(b):
    b.ev("(()=>{try{setNav(null)}catch(e){};try{window.MED125&&window.MED125.place()}catch(e){};return 1})()")
    for i in range(25):
        n=discs(b)
        if n==4: return n
        time.sleep(0.4)
        b.ev("(()=>{try{window.MED125&&window.MED125.place()}catch(e){};return 1})()")
    return discs(b)
def main():
    b=B(1500,812,1); fails=0; lines=[]
    try:
        b.go(URL,wait=10)
        b.ev("(()=>{const st=document.querySelector('#start');if(st){st.classList.add('gone');st.style.display='none'};return 1})()")
        b.ev("(()=>{P3.testGame('EGY');S.speed=0;try{P3TUT.skip()}catch(e){}try{closeModal()}catch(e){}return 1})()")
        time.sleep(4)
        b.ev("(()=>{try{closeSheet&&closeSheet()}catch(e){};document.querySelectorAll('.modal,.sheet,#sheet').forEach(e=>e.style.display='none');return 1})()")
        time.sleep(3)
        n=establish(b)
        lines.append('  medallion row: %d discs' % n)
        if n!=4:
            lines.append('  FAIL: the row could not be established, %d of 4 discs, so the overlap check would prove nothing'%n)
            print('\n'.join(lines)); print('label_gap: RED (row not established)'); return 1
        for a,c,lon,lat,expect,guard in CAM:
            if discs(b)!=4:
                lines.append('  FAIL: the row went away before the %s/%s measurement'%(a,c)); fails+=1; continue
            b.ev("(()=>{const p=mproj(%s,%s);V.k=%s;V.x=MW/2-p[0]*%s;V.y=MH/2-p[1]*%s;paintMap();return 1})()"%(lon,lat,K,K,K))
            time.sleep(1.0)
            L=json.loads(b.ev(JS_BOXES)); med=json.loads(b.ev(JS_MED))
            idx={e['t']:e for e in L}
            ea,ec=idx.get(a),idx.get(c)
            tag='%s/%s @ %s,%s k %s'%(a,c,lon,lat,K)
            lines.append('  %-32s %d names drawn, %d expected'%(tag,len(L),expect))
            if len(L)!=expect:
                fails+=1; lines.append('      FAIL: names drawn %d, expected %d'%(len(L),expect))
            if not ea or not ec:
                fails+=1; lines.append('      FAIL: %s'%('neither drawn' if not ea and not ec else ('only %s drawn'%(a if ea else c))))
            else:
                gap=max(ea['x0']-ec['x1'],ec['x0']-ea['x1'])
                rows=ea['y0']<ec['y1'] and ea['y1']>ec['y0']
                bad=rows and gap<8
                if bad: fails+=1
                lines.append('      gap %+6.1fpx  rows %s  %s'%(gap,'overlap' if rows else 'separate','FAIL' if bad else 'PASS'))
                for e in (ea,ec):
                    lines.append('        %-16s x %7.1f..%7.1f  y %7.1f..%7.1f'%(e['t'],e['x0'],e['x1'],e['y0'],e['y1']))
            if guard not in idx:
                fails+=1; lines.append('      FAIL: %s is not drawn; it must be lifted clear of the row, not dropped'%guard)
            hits=[(e['t'],q) for e in L for q in med if e['x0']<q[2] and e['x1']>q[0] and e['y0']<q[3] and e['y1']>q[1]]
            if hits: fails+=1
            lines.append('      medallion row: %d discs, %s'%(len(med),'CLEAR' if not hits else 'FAIL '+', '.join('%s over %s'%(t,[round(v) for v in q]) for t,q in hits)))
            lines.append('      on screen: '+', '.join(sorted(e['t'] for e in L)))
    finally:
        b.close()
    print('\n'.join(lines))
    print('label_gap: %s (%d failing check%s)'%('GREEN' if fails==0 else 'RED',fails,'' if fails==1 else 's'))
    return 1 if fails else 0
if __name__=='__main__': sys.exit(main())
