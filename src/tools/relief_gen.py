import sys, math, os
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
SRC='/downloads/ne/NE1_HR_LC_SR_W_DR.tif'
OUT='/tmp/strategy-game/relief'
Y0=-501.939181; HT=4633.371804; WU=7200.0
_src=None
def src():
    global _src
    if _src is None:
        _src=Image.open(SRC).convert('RGB')
    return _src
def lat_of(Yu):
    yd=135-Yu/20.0
    return math.degrees(2*math.atan(math.exp(math.radians(yd)))-math.pi/2)
def srow(Yu): return (90-lat_of(Yu))*60.0
def grade(im):
    h,s,v=im.convert('HSV').split()
    s=s.point([min(255,int(min(x,150)*0.72)) for x in range(256)])
    v=v.point([int(22+0.76*(255*((x/255.0)**1.08))) for x in range(256)])
    return Image.merge('HSV',(h,s,v)).convert('RGB')
def render(Xu,Yu,wu,hu,pxu,f=1,q=64):
    W=int(round(wu*pxu*f)); H=int(round(hu*pxu*f))
    S=src(); out=Image.new('RGB',(W,H))
    band=24
    mesh=[]
    for ry in range(0,H,band):
        ry2=min(H,ry+band)
        ya=Yu+hu*ry/H; yb=Yu+hu*ry2/H
        sa=srow(ya); sb=srow(yb)
        x0=3*Xu; x1=3*(Xu+wu)
        mesh.append(((0,ry,W,ry2),(x0,sa,x0,sb,x1,sb,x1,sa)))
    out=S.transform((W,H),Image.MESH,mesh,Image.BILINEAR)
    if f>1: out=out.resize((int(round(W/f)),int(round(H/f))),Image.LANCZOS)
    return grade(out)
LEVELS={2:(1800,1545,1.0,2),3:(1200,1158.667,1.5,2),4:(900,900,2.5,1)}
def tile(n,c,r):
    tu,th,p,f=LEVELS[n]
    X=c*tu; Y=Y0+r*th
    wu=min(tu,WU-X); hu=min(th,Y0+HT-Y) if r==int(math.ceil(HT/th))-1 else th
    im=render(X,Y,wu,hu,p,f)
    fn=f'{OUT}/L{n}_{c}_{r}.jpg'
    im.save(fn,quality=66,optimize=True,progressive=True,subsampling=2)
    return fn
if __name__=='__main__':
    a=sys.argv[1]
    if a=='base':
        im=render(0,Y0,WU,HT,0.5,2); im.save('/downloads/pg/relief.jpg',quality=72,optimize=True,progressive=True); print(im.size,os.path.getsize('/downloads/pg/relief.jpg'))
    else:
        n=int(a)
        tu,th,p,f=LEVELS[n]; C=int(round(WU/tu)); R=int(math.ceil(HT/th))
        sel=sys.argv[2:] 
        for r in range(R):
            for c in range(C):
                if sel and f'{c}_{r}' not in sel: continue
                print(tile(n,c,r),flush=True)
