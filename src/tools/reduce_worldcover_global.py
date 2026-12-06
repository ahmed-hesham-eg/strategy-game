# Global ESA WorldCover pass at overview level 6 (~5.34 km/px), read by HTTP range so each
# 3-degree tile costs tens of KB instead of tens of MB. Class per map cell, nothing else.
import os, io, time, json, numpy as np, urllib.request, tifffile
from concurrent.futures import ThreadPoolExecutor, as_completed
B='/tmp/work/bake'
W,H,Y0=7200,4633,-501.94
LEVEL=6
URL='https://esa-worldcover.s3.eu-central-1.amazonaws.com/v200/2021/map/ESA_WorldCover_10m_2021_v200_%s_Map.tif'
OUT=B+'/out/wc_class_global.npy'; DONE=B+'/out/wc_done_global.npy'
lon=np.arange(W)/20.0-180.0
lat=np.degrees(np.arctan(np.sinh(np.radians(135.0-(np.arange(H)+Y0)/20.0))))
cls=np.load(OUT) if os.path.exists(OUT) else np.zeros((H,W),np.uint8)
done=np.load(DONE) if os.path.exists(DONE) else np.zeros((H,W),bool)
tiles=[tuple(t) for t in np.load(B+'/out/wc_tiles_land.npy')]

class RangeFile(io.RawIOBase):
    CHUNK=131072
    def __init__(self,url):
        self.url=url; self.pos=0; self.nbytes=0; self.nreq=0
        self.buf=b''; self.buf0=0
        self.size=int(urllib.request.urlopen(urllib.request.Request(url,method='HEAD'),timeout=30).headers['Content-Length'])
    def readable(self): return True
    def seekable(self): return True
    def seek(self,o,w=0):
        self.pos=o if w==0 else (self.pos+o if w==1 else self.size+o); return self.pos
    def tell(self): return self.pos
    def _fetch(self,start,n):
        end=min(start+n,self.size)-1
        d=urllib.request.urlopen(urllib.request.Request(self.url,headers={'Range':'bytes=%d-%d'%(start,end)}),timeout=60).read()
        self.nbytes+=len(d); self.nreq+=1
        return d
    def read(self,n=-1):
        if n is None or n<0: n=self.size-self.pos
        if n<=0: return b''
        if not (self.buf0<=self.pos and self.pos+n<=self.buf0+len(self.buf)):
            self.buf0=self.pos; self.buf=self._fetch(self.pos,max(n,self.CHUNK))
        off=self.pos-self.buf0; d=self.buf[off:off+n]; self.pos+=len(d); return d

def tname(a,b): return '%s%02d%s%03d'%('N' if a>=0 else 'S',abs(int(a)),'E' if b>=0 else 'W',abs(int(b)))

def work(t):
    a,b=t; name=tname(a,b)
    yy=np.where((lat>=a)&(lat<a+3))[0]; xx=np.where((lon>=b)&(lon<b+3))[0]
    if yy.size==0 or xx.size==0: return None
    if done[np.ix_(yy,xx)].all(): return None
    try:
        f=RangeFile(URL%name)
        img=tifffile.TiffFile(f).series[0].levels[LEVEL].asarray()
    except Exception as e:
        return ('ERR',name,str(e)[:80])
    S=img.shape[0]; sc=S/3.0
    sr=np.clip(np.round((a+3-lat[yy])*sc-0.5).astype(int),0,S-1)
    sc_=np.clip(np.round((lon[xx]-b)*sc-0.5).astype(int),0,S-1)
    return ('OK',name,yy,xx,img[np.ix_(sr,sc_)],f.nbytes)

t0=time.time(); nb=0; nok=0; nerr=0; lock=0
with ThreadPoolExecutor(max_workers=16) as ex:
    futs={ex.submit(work,t):t for t in tiles}
    for i,fu in enumerate(as_completed(futs)):
        r=fu.result()
        if r is None: continue
        if r[0]=='ERR':
            nerr+=1; print('ERR',r[1],r[2],flush=True); continue
        _,name,yy,xx,sub,byt=r
        cls[np.ix_(yy,xx)]=sub; done[np.ix_(yy,xx)]=True
        nb+=byt; nok+=1
        if nok%100==0:
            np.save(OUT,cls); np.save(DONE,done)
            print('%d ok, %d err, %.0f MB, %.0fs'%(nok,nerr,nb/1048576,time.time()-t0),flush=True)
np.save(OUT,cls); np.save(DONE,done)
u,c=np.unique(cls[done],return_counts=True)
print('FINAL %d tiles ok, %d err, %.1f MB, %.0fs, %d cells'%(nok,nerr,nb/1048576,time.time()-t0,int(done.sum())))
print({int(k):round(100*float(v)/c.sum(),1) for k,v in zip(u,c)})
