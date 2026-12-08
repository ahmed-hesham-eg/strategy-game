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

## State after the 2026-12-08 evening pass

Base: main `d1d7e30d`, branch `sea-pattern-wip` at `1eb4e228`. The pattern is now in `index.html` rather than
injected: `#seapat` in the map's defs, `#searep` inside `#world` after the flat rect, and the transform rewritten
in `paintMap` right after `#world`'s transform is set. The three sea rasters and their two fade blocks are gone.

**The scale law, settled.** The factor of two is the app's own root scale, not a property of the page. Above
1280px wide `look1.css` scales the root by `innerWidth/1280`, the map's viewBox is then set from the scaled
box, and `getCTM().a` comes back divided by that scale while the real screen scale does not. Measured on this
tree: at 1500x800 `getCTM().a` is 1.297 and the true scale is 1.52 (ratio 1.171875 = 1500/1280); at 2560x1370
`getCTM().a` is 0.76 against the same true 1.52, which is exactly the 2.0 the first pass measured. The true
scale is `V.k`, and `#searep.getScreenCTM().a` returns it. So the law is `a = SEA_PX/(1024*S)` with S read
after the transform, and `SEA_PX` is the tile's drawn size in screen px: 1024 now, the same at every zoom and
every window width. Checked with a 128px checkerboard: under the old `1/ctm.a` law the squares came out 150px
wide at 1500x800 (tile drawn at 1200px), and 128px with the law above.

**The vertical edge, not reproducible in the page.** `#searep` is the rect painting (its box covers the frame
and hiding it takes the pattern away), no ancestor clips (`#world` has no clip-path; `overflow:hidden` is on
the element box only), and the pattern paints to the frame edge at both cameras. The largest column-to-column
step over open water at k 1.52 is the coastline at x 776: 38.7 levels on the baseline frame and 38.9 on the
pattern frame. The left-edge ramp in the doc's profile (39 55 63 68 74 ... 83) is `#map`'s inset shadow
(`box-shadow:inset 0 0 60px 6px`), which is smooth. It was an artifact of the injection, not of the machinery.

**The wide crop was never water.** At k 0.13 a 600x480 crop carries land, coast, borders and labels: the final
frame measures structure 44.7 / fine 33.7 there against 18.1 / 18.0 on the close crop, while the pattern itself
is drawn at the same 1024px at both cameras by construction. Any wide-end check has to be a water-only patch.

**Tone: closer, still out of band.** Close camera, crop (180,150)-(700,600) on a 1500x800 frame:

| pass | med | p95 | structure | fine |
|---|---|---|---|---|
| flat raster (before) | 81.0 | 97.0 | 0.8 | 8.3 |
| first pass, 2x draw | 79.1 | 199.4 | 22.9 | 19.2 |
| this pass, 1024px draw | 76.0 | 152.0 | 18.1 | 18.0 |
| target | 77-82 | 205-218 | 10-15 | 18-24 |

The tile in this branch is re-graded (bulk flattened to 0.15 around the median, crests above p88 restored at
full strength, median forced to 84 and p95 to 250 before the 3x clip pass). p95 cannot be recovered by grading:
Chrome rasterises the pattern at `1024*a` CSS px and the world transform then scales that raster by `k`, so at
k 1.52 the tile is upsampled 1.52x and the bright tail is lost (tile p95 202 measures 152 in the frame).
Drawing bigger keeps the tail but costs structure: the same tile drawn at 1556px measures p95 181.7 and
structure 33.3. Next pass: build the tile at the size it is drawn and cut the mid-frequency contrast, rather
than stretching a 1024 tile and grading around the loss.

## Attempt 4: the tile as luminance only, and the verdict

The grey was the tile's own colour, not a grade. So the tile went over the flat `#356082` base as luminance only:
a grey crest mask (fine band at full strength, 8-20px band at 0.35, thresholded at p60) on black, screen-blended
at full alpha, tile built at the size it is drawn. The blue then survives across the coast and the chop reads as
pale grain. Measured on the same close crop: med 83.3 / p95 140.4 / structure 16.3 / fine 14.9 against
77-82 / 205-218 / 10-15 / 18-24, and on the frame the chop reads as long pale streaks, not the reference's fine
even grain. Soft-light was tried first and is too weak to move a dark blue base at all (p95 88.1, structure 2.1).

Shipped as an improvement with a known difference, not as parity: blue water with pale chop beats the flat raster
it replaces and holds across the coast, and G56 stays open on the streak character (long pale streaks where ref36
has fine even grain), which is the source, not the grade. Every attempt so far has been built from the same 1024 ripple, which is a 1.33x
upscale of a 768px crop of `px/30537410_hi.jpg`; that source is not in the repo, and a texture with the
reference's grain has to start from a source that has it.
