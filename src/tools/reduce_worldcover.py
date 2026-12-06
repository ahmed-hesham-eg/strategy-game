# Stream ESA WorldCover 2021 v200, reduce to one class per map cell, delete each source.
# Map grid: 20 px per degree in x, Web Mercator in y (same grid as hitile10.py, Y0=-501.94).
# The y rows are NOT 20 per degree (Mercator), so source rows are indexed per grid row,
# never strided - that was the bug that put the Mediterranean inside the delta window.
import os, sys, time, subprocess, numpy as np, tifffile
B='/tmp/work/bake'; CACHE=B+'/wc/cache'; os.makedirs(CACHE, exist_ok=True)
W, H, Y0 = 7200, 4633, -501.94
LEVEL = int(os.environ.get('LEVEL', '2'))          # 2 = 9000 px/tile, 6 = 562 px/tile (~5.3 km)
URL='https://esa-worldcover.s3.eu-central-1.amazonaws.com/v200/2021/map/ESA_WorldCover_10m_2021_v200_%s_Map.tif'
OUT=B+'/out/wc_class_%d.npy' % LEVEL
DONE=B+'/out/wc_done_%d.npy' % LEVEL
# render grid: 20 px per degree in x, 20 px per Mercator degree in y (same as hitile10.py)
lon=np.arange(W)/20.0-180.0
lat=np.degrees(np.arctan(np.sinh(np.radians(135.0-(np.arange(H)+Y0)/20.0))))

cls = np.load(OUT) if os.path.exists(OUT) else np.zeros((H, W), np.uint8)
done = np.load(DONE) if os.path.exists(DONE) else np.zeros((H, W), bool)

def tname(lat0, lon0):
    return '%s%02d%s%03d' % ('N' if lat0>=0 else 'S', abs(int(lat0)), 'E' if lon0>=0 else 'W', abs(int(lon0)))

tl=range(int(np.floor(lat.min()/3.0))*3, int(np.ceil(lat.max()/3.0))*3, 3)
nl=range(-180, 180, 3)
todo=[(a,b) for a in tl for b in nl]
only=sys.argv[1:] or None
if only: todo=[t for t in todo if tname(*t) in only]
print('LEVEL %d: %d tiles to consider, %d cells already done' % (LEVEL, len(todo), int(done.sum())), flush=True)

t_all=time.time(); bytes_all=0; ntile=0
for k,(lat0,lon0) in enumerate(todo):
    name=tname(lat0,lon0)
    yy=np.where((lat>=lat0)&(lat<lat0+3))[0]; xx=np.where((lon>=lon0)&(lon<lon0+3))[0]
    if yy.size==0 or xx.size==0: continue
    if done[np.ix_(yy,xx)].all(): continue
    path=CACHE+'/'+name+'.tif'
    if not os.path.exists(path):
        t=time.time()
        r=subprocess.run(['curl','-s','-f','-o',path,URL%name])
        if r.returncode!=0 or not os.path.exists(path) or os.path.getsize(path)<1000:
            print('MISSING',name,flush=True); continue
        bytes_all+=os.path.getsize(path); ntile+=1
    try:
        a=tifffile.TiffFile(path).series[0].levels[LEVEL].asarray()
    except Exception as e:
        print('UNREADABLE',name,e,flush=True); os.remove(path); continue
    S=a.shape[0]; sc=S/3.0
    sr=np.clip(np.round((lat0+3-lat[yy])*sc-0.5).astype(int), 0, S-1)
    sc_=np.clip(np.round((lon[xx]-lon0)*sc-0.5).astype(int), 0, S-1)
    sub=a[np.ix_(sr, sc_)]
    cls[np.ix_(yy,xx)]=sub
    done[np.ix_(yy,xx)]=True
    os.remove(path)
    if k%25==0: print('%d/%d %s %.0fs %.0fMB' % (k,len(todo),name,time.time()-t_all,bytes_all/1048576), flush=True)
    if not only and ntile%20==0:
        np.save(OUT,cls); np.save(DONE,done)
np.save(OUT,cls); np.save(DONE,done)
u,c=np.unique(cls[done],return_counts=True)
print('DONE %.0fs %.0fMB transfer over %d tiles; %d cells' % (time.time()-t_all, bytes_all/1048576, ntile, int(done.sum())))
print({int(k):round(100*float(v)/c.sum(),1) for k,v in zip(u,c)})
