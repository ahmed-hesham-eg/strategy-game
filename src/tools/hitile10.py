import numpy as np, sys, json
from PIL import Image, ImageFilter, ImageDraw
from ramp import ramp
SRC='/tmp/work/bake/ne2_7200.png'; Y0=-501.94
i=int(sys.argv[1]); j=int(sys.argv[2])
M=192
XB=[0,1800,3600,5400,7200]; YB=[0,1158,2316,3475,4633]
x0=XB[i]; x1=XB[i+1]; y0=YB[j]; y1=YB[j+1]
xm0=max(0,x0-M); xm1=min(7200,x1+M); ym0=max(0,y0-M); ym1=min(4633,y1+M)
src=Image.open(SRC)
G=np.array([0.85,0.72,0.60],np.float32); Wc=np.array([0.299,0.587,0.114],np.float32)
MED=165.667; F0=25.0
H=y1-y0
W=1800
ys=np.arange(ym0,ym1).astype(np.float64)
merc=135.0-(ys+Y0)/20.0
lat=np.degrees(np.arctan(np.sinh(np.radians(merc))))
rows=np.clip((90.0-lat)/180.0*3599,0,3599)
r0=int(np.floor(rows[0])); r1=int(np.ceil(rows[-1]))+1
b=np.asarray(src.crop((xm0,r0,xm1,r1))).astype(np.float32)
f=(rows-r0)[:,None,None]; i0=np.floor(f).astype(int); i1=np.minimum(i0+1,b.shape[0]-1); fr=f-i0
a=b[i0[:,0,0]]*(1-fr)+b[i1[:,0,0]]*fr
del b
r,g,bb=a[:,:,0],a[:,:,1],a[:,:,2]
m=(bb>r+6)&(bb>g+2)
if m.any(): a[m]=np.array([205,175,130],np.float32)
H0=(a*Wc).sum(2).copy()
a=a*G
def bf(X,rad):
    return np.asarray(Image.fromarray(np.clip(X,0,255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(rad))).astype(np.float32)
L=(a*Wc).sum(2,keepdims=True)
import os
R1=float(os.environ.get('R1',12.0)); R2=float(os.environ.get('R2',6.0))
for rad,amt in (((R1,0.50),(R2,0.80)) if os.environ.get('UN','1')=='1' else ()):
    Lb=bf(np.clip(L[:,:,0],0,255),rad)[:,:,None]
    a=a+(L-Lb)*amt
    L=(a*Wc).sum(2,keepdims=True)
def shade(X,rad,st):
    # NW sun: brighten slopes that face north-west (gradient points south-east)
    B0=bf(X,rad)
    gx=(np.roll(B0,-1,1)-np.roll(B0,1,1))*0.5
    gy=(np.roll(B0,-1,0)-np.roll(B0,1,0))*0.5
    return np.clip(1.0-st*(gx*(-0.7071)+gy*(-0.7071)),0.28,1.9)
import os as _os
AZ=float(_os.environ.get('AZ',315.0)); ST=float(_os.environ.get('ST','9.0'))/100.0; RAD=float(_os.environ.get('RAD',16.0))
# sun direction: azimuth clockwise from north, north = -y in image coords.
# the directional term is built from the height field that drives the ramp, not from
# luminance, so lit/shadow follow terrain rather than albedo. Computed below, after lw exists.
_sx,_sy=-np.sin(np.radians(AZ)),-np.cos(np.radians(AZ))
SDIR=None
SDIRG=Image.open('/tmp/work/bake/out/sdir_dn.png').convert('L')
Fm=bf(np.abs(H0-bf(H0,10)),48)
SW=0.62+0.38*np.clip(Fm/F0,0,1)
MODE=os.environ.get('MODE','ship')
S=(1+(shade(H0,2.0,0.130)-1)*SW)*(1+(shade(H0,0.50,0.080)-1)*SW) if os.environ.get('SHD','1')=='1' else np.ones_like(H0)
a=a*S[:,:,None]
L=(a*Wc).sum(2,keepdims=True)
L2=np.clip(L/255.0,1e-3,None)
a=a*(np.clip((L2-0.5)*1.38+0.5,0.15,1.9)/L2)
Lg=(a*Wc).sum(2)/MED
Ls=bf(np.clip(Lg*100,0,255),8)/100.0
LOW=Image.fromarray(np.load('/tmp/work/bake/out/low.npy'),'F')
HSI=Image.fromarray(np.load('/tmp/work/bake/out/dem_hs_low.npy'),'F') if MODE in ('dem','dem2') else None
_lf=np.load('/tmp/work/bake/out/low_full.npy',mmap_mode='r')
lw=Image.fromarray(np.asarray(_lf[y0:y1,x0:x1]).astype(np.float32),'F')
oy=y0-ym0; ox=x0-xm0
Lg=Lg[oy:oy+H,ox:ox+W]; Ls=Ls[oy:oy+H,ox:ox+W]
_base=np.asarray(lw)+(Lg-Ls)*0.12
# directional term read from one global field built off the height mosaic (mk_sdir.py),
# so tiles cannot disagree at their shared edges and there is no per-tile wraparound.
if MODE in ('dem','dem2'):
    _sd=np.load('/tmp/work/bake/out/sdir_flat.npy',mmap_mode='r')
    _P=16; sy0=max(0,y0-_P); sy1=min(4633,y1+_P); sx0=max(0,x0-_P); sx1=min(7200,x1+_P)
    SDIR=1.0+ST*np.asarray(_sd[sy0:sy1,sx0:sx1]).astype(np.float32)
else:
    _dni=np.asarray(SDIRG.crop((x0,y0,x1,y1)).resize((W,H),Image.BILINEAR)).astype(np.float32)
    _dn=_dni/255.0*6.0-3.0
    SDIR=1.0+ST*_dn
_sh=Image.fromarray(np.load('/tmp/work/bake/out/low.npy'),'F')
_lws=np.asarray(_sh.crop((x0//2,y0//2,x1//2,y1//2)).resize((W,H),Image.BILINEAR)).astype(np.float32)
Lr=np.clip(_base,0.4,1.35)

if _os.environ.get('DBG'):
    print("SDIR min %.3f max %.3f mean %.3f std %.3f"%(SDIR.min(),SDIR.max(),SDIR.mean(),SDIR.std()))
if _os.environ.get('DBG2'):
    Image.fromarray(np.clip(SDIR*128,0,255).astype(np.uint8)).save("/tmp/sdir.png")
# contrast curve on the RAMP INPUT: the ramp pins sand flat above Lr 1.18, so putting the
# join there means sand is identity by construction while terrain below it darkens.
T0=float(os.environ.get('T0','1.18')); P=float(os.environ.get('CURVE','1.0'))
if P!=1.0:
    Lr=np.where(Lr>=T0,Lr,T0*np.power(np.clip(Lr,0,T0)/T0,P))
if _os.environ.get('DUMPLR'):
    import numpy as _np
    _np.save('/tmp/lr_tile.npy', Lr)
a=ramp(Lr)
# directional shading applied to the colour, after the ramp, because the ramp is flat
# above Lr 1.2 where desert sand sits (red pinned at 255) and a term applied in Lr space
# there does nothing. flat ground has no slope so its factor is 1 and the sand p50 holds.
SBL=float(os.environ.get('SBL','0'))
if SBL>0:
    from scipy.ndimage import gaussian_filter
    # blur on a padded crop so the tile edge sees real neighbours, then cut back to the
    # tile: blurring the bare tile makes each edge fold inward and puts a step on the seam.
    SDIR=gaussian_filter(SDIR,SBL)
if MODE in ('dem','dem2') and SDIR.shape[0]!=H:
    SDIR=SDIR[y0-sy0:y0-sy0+H, x0-sx0:x0-sx0+W]
# guard: the shading factor is a multiplier on the colour, so anything far from 1 is a bug
# in the field, not a look. this catches a wrong field or a wrong ST scale at the first
# render instead of after a night of measuring pictures.
_fmin, _fmax = float(SDIR.min()), float(SDIR.max())
if not (0.2 <= _fmin and _fmax <= 3.0):
    raise SystemExit('shading factor out of range: field=%s ST=%.3f min %.3f max %.3f'
                     % (MODE, ST, _fmin, _fmax))
a=np.clip(a*SDIR[:,:,None],0,255)
assert a.shape[:2]==(H,W), a.shape
tile=Image.fromarray(np.clip(a,0,255).astype(np.uint8))
rv=json.load(open('/tmp/work/bake/rivers_hi.json'))
lay=Image.new('RGBA',tile.size,(0,0,0,0)); d=ImageDraw.Draw(lay)
for rank,pts in rv:
    q=[(p[0]-x0,p[1]-y0) for p in pts]
    if max(p[0] for p in q)<0 or min(p[0] for p in q)>tile.size[0]: continue
    if max(p[1] for p in q)<0 or min(p[1] for p in q)>tile.size[1]: continue
    w=1.0 if rank<=2 else (0.9 if rank<=4 else 0.7)
    d.line(q,fill=(54,85,108,225),width=int(round(w)),joint='curve')
lay=lay.filter(ImageFilter.GaussianBlur(0.5))
tile=Image.alpha_composite(tile.convert('RGBA'),lay).convert('RGB')
tile.save('/tmp/work/bake/hi/lt_%d_%d.jpg'%(i,j),quality=int(os.environ.get('QT','85')),optimize=True)
print('tile',i,j,'ok',flush=True)
