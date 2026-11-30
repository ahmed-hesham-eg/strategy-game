#!/usr/bin/env python3
"""Lane 4: turn generated PNGs in /downloads (l4_*.png) into game webp assets. Idempotent."""
import glob,os
from PIL import Image
R=os.path.join(os.path.dirname(__file__),'..','..','assets')
def save(im,p,size,q=80):
    os.makedirs(os.path.dirname(p),exist_ok=True)
    im=im.convert('RGB').resize(size,Image.LANCZOS);im.save(p,'webp',quality=q,method=6)
n=0
for f in sorted(glob.glob('/downloads/l4_*.*')):
    b=os.path.basename(f)[3:].rsplit('.',1)[0]
    if ' ' in b or b.endswith('test'):continue
    k,name=b.split('_',1);im=Image.open(f)
    if k=='b':
        save(im,f'{R}/buildings/{name}.webp',(512,512));save(im,f'{R}/buildings/{name}_s.webp',(160,160),75)
    elif k=='e':save(im,f'{R}/events/{name}.webp',(960,640))
    elif k=='m':save(im,f'{R}/l4/moment_{name}.webp',(1280,720),78)
    elif k=='p':save(im,f'{R}/l4/min_{name}.webp',(384,512),82)
    elif k=='c':save(im,f'{R}/l4/cat_{name}.webp',(960,640))
    else:continue
    n+=1
print('converted',n)
