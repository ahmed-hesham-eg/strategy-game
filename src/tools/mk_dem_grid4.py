import numpy as np, math, time
from PIL import Image
from scipy.ndimage import map_coordinates, gaussian_filter
Image.MAX_IMAGE_PIXELS = None
t0 = time.time()

EQ = np.load('/tmp/work/bake/out/dem_eq.npy').astype(np.float32)   # 3 arc-min, 3600x7200
EH, EW = EQ.shape
LOW = np.load('/tmp/work/bake/out/low.npy')
H, W = LOW.shape
Y0 = -501.94

xs = np.arange(W)*2.0 + 1.0
ys = np.arange(H)*2.0 + 1.0
merc = 135.0 - (ys + Y0)/20.0
lat = np.degrees(np.arctan(np.sinh(np.radians(merc))))
lon = xs/20.0 - 180.0

# continuous resample of the elevation: no nearest-neighbour, no 8-bit quantisation.
# the old chain rounded the elevation to a uint8 ramp (about 27 m a step) and blurred the
# staircase, which is what drew contour combing on every gentle slope.
rows = (90.0 - lat)/180.0*EH
cols = (lon + 180.0)/360.0*EW
RR = np.repeat(rows[:, None], W, axis=1)
CC = np.repeat(cols[None, :], H, axis=0)
Zm = map_coordinates(EQ, [RR, CC], order=3, mode='nearest').astype(np.float32)
print('continuous dem', Zm.shape, 'range %.0f %.0f' % (Zm.min(), Zm.max()))

SD = float(__import__('os').environ.get('DSD', '0'))
Zs = gaussian_filter(Zm, SD) if SD > 0 else Zm

gy, gx = np.gradient(Zs)
cosp = np.cos(np.radians(lat))[:, None]
MPP = (math.pi/180.0*6371000.0)/20.0
dzdx = gx/(MPP*cosp); dzdy = gy/(MPP*cosp)
VE = float(__import__('os').environ.get('VE','25'))
slope = np.arctan(VE*np.hypot(dzdx, dzdy))
aspect = np.arctan2(dzdx, -dzdy)
A = math.radians(315.0); Hh = math.radians(45.0)
hs = np.clip(np.sin(Hh)*np.cos(slope) + np.cos(Hh)*np.sin(slope)*np.cos(A-aspect), 0, 1)
print('hillshade raw mean %.3f std %.3f p1 %.3f p99 %.3f' % (hs.mean(), hs.std(), np.percentile(hs, 1), np.percentile(hs, 99)))
np.save('/tmp/work/bake/out/dem_hs_low.npy', hs.astype(np.float32))
np.save('/tmp/work/bake/out/dem_z_low.npy', Zs.astype(np.float32))

# full-res shading deviation, referenced to a FLAT surface at the same sun and azimuth:
# hs_flat = sin(altitude). flat ground therefore gets a factor of exactly 1 at any ST,
# which is what keeps the sand p50 still and stops ST from doing two jobs. range is
# [-1, 0.414] by construction, so the factor stays inside [1-ST, 1+0.414*ST].
del RR, CC, EQ, Zm, gx, gy, dzdx, dzdy, aspect, slope
HSF = float(math.sin(Hh))
dev = ((hs.astype(np.float64) - HSF)/HSF).astype(np.float32)
del hs
dimg = Image.fromarray(dev, 'F')
del dev
d = np.asarray(dimg.resize((7200, 4633), Image.BILINEAR)).astype(np.float32)
del dimg
d = np.clip(d, -1.0, 0.5)
np.save('/tmp/work/bake/out/sdir_flat.npy', d)
print('sdir_flat min %.3f max %.3f mean %.4f (flat ground sits at 0)' % (float(d.min()), float(d.max()), float(d.mean())))
print('done %.1fs' % (time.time()-t0))
