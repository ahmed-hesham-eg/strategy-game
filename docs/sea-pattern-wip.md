# G56 sea as a screen-scale pattern: work in progress

Status: not shipped, nothing merged. This is the brief for whoever finishes it. Read the two
open items at the bottom first; the second one is not a mystery, it is an unfinished check.

## What this is

The sea today is one stretched raster (`seatx.jpg`, `seaov_lo.webp`, `seaov.png`, `seaov2.png`,
659,053 bytes on the wire) plus a flat `#356082` rect. Stretched rasters cannot hold chop at
both the wide and the close camera: at 2400px across 7200 world units the source is drawn at
4.6x at k 1.52, and the two grades tried in the previous pass either read as fog or as heavy
streaks. See DECISIONS 289 and the G56 addendum in GAPS.md.

This pass replaces the stretched raster with a **pattern fill at a fixed screen scale**: one
seamless 1024 tile, repeated, with `patternTransform` recomputed on every paint so the tile
always renders at the same number of screen pixels. The grain then keeps its apparent size
across the zoom range instead of stretching with the map. That matches the reference: ref22
(wide) and ref36 (close) both show chop at roughly 7 to 15 screen px at very different zooms.

## The asset

`assets/sea/seatile.webp`, 186,752 bytes, 1024x1024.

Built from `px/30537410_hi.jpg` (Pexels grey ripple, no attribution required), crop
(1200,1900)-(1968,2668) resized to 1024. Made seamless by offset-and-blend: `Q = roll(P, 512,
512)`, `T = Q*W + P*(1-W)` with `W = 1 - outer(by, bx)` and `bx, by = 0.5 - 0.5*cos(2*pi*x/N)`,
so `W` is 1 on all four edges and 0 at the centre and the edges are continuous across the wrap.
The patch is high-passed at sigma 150 first, and the tile's DC step across x is removed by
subtracting a linear ramp of the left/right third mean difference. Final tone: median 80,
p95 202, std 37, first/last column means 98.6 and 100.3.

## The injection

Done against the served page (https://ahmed-hesham-eg.github.io/strategy-game/, build
20261210000000) with the tile as a data URI in `execute-js`, because there is no way to serve a
branch build to the cloud browser.

1. Append to the page SVG's `<defs>`:

```
<pattern id="seapat" width="1024" height="1024" patternUnits="userSpaceOnUse">
  <image width="1024" height="1024" preserveAspectRatio="none" href="data:image/webp;base64,..."/>
</pattern>
```

2. Insert into `#world`, immediately after its first `<rect>` (the flat `#356082` sea rect):

```
<rect id="searep" x="-40000" y="-40000" width="88000" height="84000" fill="url(#seapat)"
      style="pointer-events:none"/>
```

3. Wrap `paintMap`. Keep the original and call it first; then on every call:

```
const ctm = document.getElementById('world').getCTM();
seapat.setAttribute('patternTransform', 'scale(' + (1/ctm.a).toFixed(4) + ')');
['seaov','seaov2','seatx'].forEach(id => { const e = document.getElementById(id); if (e) e.setAttribute('opacity','0'); });
```

The data URI is about 250 KB of base64, so send it in four chunks: three scripts that do
`window.__sp = (window.__sp||'') + "<chunk>"`, then the setup script that uses
`'data:image/webp;base64,' + window.__sp`. One `execute-js` call per chunk.

## The scale law, and the factor of two

The pattern's user space is `#world`'s user space, i.e. world units. A tile of 1024 user units
scaled by `a` covers `1024*a` world units and `1024*a*ctm.a` screen px, where `ctm.a` is
`#world.getCTM().a` (screen px per world unit, roughly 2*V.k). So `a = 1/ctm.a` should render
the tile at 1024 px.

It renders at 2040 px. Measured with a 1024 checkerboard of 128px squares: the squares came out
at about 255 px on a 1500x800 screenshot. So the correct law is `a = 0.5/ctm.a`. Until that is
applied the tile is being shown at 2x its native size, which means its 8px features are landing
at about 16px - inside the reference band, which is why the frames look right. Fix the factor
and the tile needs to be built at 16px features, not 8.

## The measurement harness

- Pinch with synthetic pointer events on `#map`: two `pointerdown`s at `cx±200`, one
  `pointermove` each to `cx±d/2` with `d = max(6, 400*TARGET/V.k)`, then two `pointerup`s.
  Cameras are exactly k 0.13, 0.875 and 1.52. Sleep 4s after each pinch before the screenshot.
- Screenshot is 1500x800. Crops used:
  - close k 1.52: (180,150)-(700,600), 520x450, open Pacific west of South America
  - wide k 0.13: (450,120)-(1050,600), 600x480
  - the older pass also used (500,260,720,640), (140,200,900,760) and (80,560,520,860); the
    last two run past the bottom of an 800px screenshot and are silently clipped, so they are
    not comparable with anything measured on a taller frame.
- Metrics, all on luminance `0.2126 R + 0.7152 G + 0.0722 B`:
  - `med` and `p95` of the crop
  - `structure`: median standard deviation over 24x24 windows
  - `fine`: standard deviation of the crop after subtracting a 3px gaussian (fine detail)
- Decode-check any injected image before measuring: `new Image(); im.src = uri; await im.decode()`
  and read `naturalWidth`. A missing `data:` prefix once made a whole pass measure the flat base.
- Reference frames and their measures: `/downloads/ref22-cd63918d.jpg` (wide, water crop
  (1060,300)-(1260,500): fine 20.9), `/downloads/ref36-28e1f256.jpg` (close, South America fills
  a 1600x720 frame).

## Final numbers from this pass

Targets, on both cameras: structure 10 to 15, fine detail 18 to 24, med 77 to 82, p95 205 to 218.

| camera | med | p95 | structure | fine detail |
|---|---|---|---|---|
| close k 1.52 | 79.1 | 199.4 | 22.9 | 19.2 |
| wide k 0.13 | 82.8 | 230.4 | 39.5 | 29.6 |
| ref22 water | 77 | 217 | 11.5 | 20.9 |

How the tone got there: grade the tile to median 80 / p95 212 first, then flatten the bulk to
about a third of its contrast around the median and keep only the crests at full strength
(`crest = clip((l - p88)/(p99.5 - p88), 0, 1)**0.7`, `final = flat + (l - flat)*crest`). The
first attempt at full contrast measured structure 39.5 and 47.2 and read as storm crests; this
reads as fine low ripple.

## Open items, in order

1. **The vertical edge.** A hard tonal step across the water, at about x 85 in the close frame
   and about x 985 in the wide one. What has been ruled out:
   - Not the tile's tone: after the DC fix the tile's first and last column means are 98.6 and
     100.3, under two levels, and the edge did not move.
   - Not the pattern machinery: swapping the tile for a 1024 checkerboard of the same size gave
     a clean frame at both cameras, no edge.
   - Not the pattern tile boundary: the boundaries were computed in the page (603 at k 1.52;
     328 and 1352 at k 0.13) and neither matches.
   - Not the rect's own edge, as far as extending it goes: widening the pattern rect from
     13200x12000 to 88000x84000 moved nothing.
   The column profile across open water in the close frame reads 41 52 59 65 72 then 127 at
   x 85 - a 55-level jump on top of a vignette, which is not a seam. That looks like the left
   edge of the map content itself: dark app background up to x 85, map from 85. So check first
   whether `#searep` is actually the rect being painted, and whether `#world` or an ancestor
   clips. That is a two-minute check in the page, not a build.
2. **The wide crop did not move.** k 0.13 still measures 39.5 structure and 29.6 fine detail,
   identical to the previous full-contrast pass, while the close crop moved from 39.5 to 22.9.
   The wide crop includes the map edge and land, which inflates both, but identical-to-the-digit
   is suspicious. Re-measure the wide camera on open water only, away from the map edge and the
   labels, before drawing any conclusion about the wide end.

Nothing else is outstanding. The tile is the only asset; there is no index.html change in this
branch on purpose.
