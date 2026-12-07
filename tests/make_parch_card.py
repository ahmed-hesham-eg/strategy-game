# Regenerates assets/panel/parch_card.png, the War room card's parchment.
# Source: assets/panel/parch15.png (the shared panel swatch, 240x80). Two things are done to it, both measured:
#   1. it is mirror-tiled to 189x156, the ref02 card's own size, so the card has no visible seam where the tile ends;
#   2. its tone is lifted to the reference card's and its variation scaled, per channel:
#        out = (245,225,188) + (in - (206.4,184.7,147.8)) * 0.85
#      parch15 measures (206.4,184.7,147.8) with std 4.3/4.5/4.7; the reference's card, over an empty patch at
#      (250,150)-(292,205) of ref02, measures (244.6,224.8,187.7) with std 2.0/1.9/2.2. Tiling parch15 unchanged
#      would put the card 38 levels darker than ref02's.
# Run: python3 tests/make_parch_card.py
from PIL import Image
import statistics
SRC = 'assets/panel/parch15.png'
OUT = 'assets/panel/parch_card.png'
W, H = 189, 156
TARGET = (245.0, 225.0, 188.0)
K = 0.85

src = Image.open(SRC).convert('RGB')
sw, sh = src.size
mean = [sum(p[i] for p in src.getdata()) / (sw * sh) for i in range(3)]

def px(x, y):
    # mirror-tile: reflect the source in both axes so edges meet themselves
    xx = x % (2 * sw); yy = y % (2 * sh)
    sx = xx if xx < sw else 2 * sw - 1 - xx
    sy = yy if yy < sh else 2 * sh - 1 - yy
    return src.getpixel((sx, sy))

out = Image.new('RGB', (W, H))
out.putdata([tuple(max(0, min(255, int(round(TARGET[i] + (px(x, y)[i] - mean[i]) * K)))) for i in range(3))
             for y in range(H) for x in range(W)])
out.save(OUT, optimize=True)
q = list(out.getdata())
print('mean', [round(sum(p[i] for p in q) / len(q), 1) for i in range(3)],
      'std', [round(statistics.pstdev([p[i] for p in q]), 2) for i in range(3)])
