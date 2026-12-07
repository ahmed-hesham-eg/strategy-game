## Map tiles: redundant request lifecycles removed (perf lane, 2026-12-07)

`drawMap` used to build sixteen `Image()` preloads for the map tiles and then let the SVG `<image>` elements fetch the same sixteen hrefs a second time, on every map draw. The patch creates the sixteen `<image>` elements once, counts their own `onload`/`onerror` to keep the `__lt` gate, and reveals them at `V.k>=0.5` as before.

Measured on a local mirror of `c81a0aa` (build 20261207870000), 1920x1080 and 390x844 dsf3 at 4x CPU throttle:

- Tile requests per draw: **32 -> 16**. Before, sixteen fetched 3,776,661 bytes and sixteen more came back from the HTTP cache at 0 bytes; after, sixteen fetch the same 3,776,661 bytes.
- Frame during a zoom-in gesture: before avg 29.4ms, p95 134ms, worst 250ms; after avg 28.7ms, p95 134ms, worst 216ms.

This is a request-lifecycle change, not a byte saving: the extra sixteen requests were cache hits, so the payload is the same before and after. It is not 3.78MB saved.

Frame check: the sixteen tile `<image>` elements carry the same hrefs, the same rounded rects and the same computed visibility as the pre-patch build at k=0.85 and k=0.222 in the same zoom cycle (signature `9c2f0544` and `97f48720` on both builds). Screenshot pairs at 1920x1080 and 390x844 show the same land, sea and tiles. Per-pixel diffs between the two builds are the size of the diffs between two runs of the unmodified build, because the trade-route callouts are drawn at random each session and the sea and fog layers animate.

## Containment is a required field on any bundle that touches a card or a panel (integrator, 2026-12-07 17:07)

Every bundle that touches a card or a panel now reports four numbers per box, measured on the merged tree by the integrator and not taken from the lane's message: the text's overflow on the left, top, right and bottom edges of the card's own border box. Positive is text outside the box; negative is clearance in px. `python3 tests/containment.py --game index.html` prints them for the population card and the victory panel at 1280x576 and exits non-zero if any edge spills. Add a case to CASES for a new card; the opener is the page's own function, so the gate measures the card a player actually gets.

Two of this afternoon's failures would have been caught by that one call, and neither was: the population card drew its last line outside the bottom border after a scroll container was deleted, and before that a 16px parchment fade dimmed the last line while every layout number said the text fitted.

The instrument split matters as much as the gate:

- **Layout containment comes from DOM rects.** A screenshot test - look for dark ink in a strip just outside the parchment - is unusable and is not to be used: the map behind a card is dark ink everywhere, and on a card that is demonstrably clean it reported 6,384 px above, 9,716 px below, 3,103 px left and 4,480 px right.
- **Paint problems come from an ink-row profile plus an A/B with the offending rule killed.** A pseudo-element overlay moves no layout, so it passes containment while still dimming text. The fade was proved by capturing the card twice, once as shipped and once with the rule killed, then diffing the card's bottom band: 336 px differed at threshold 2 and 236 at threshold 16, and the dark-ink-per-row profile showed rows 471-475 carrying ink only with the fade off.
- **A computed style can report a pseudo-element that no stylesheet in the tree declares.** The pop dialog's `.dlg::after` computed `content:''`, `display:block`, `height:12.19px` and a black gradient while no rule in the tree declared it and the lane's own diff added no pseudo-element. Check the stylesheets before deleting a rule a computed style shows you.

## The population card's parity figure of record for build 20261207490000 (integrator, 2026-12-07 17:06)

On the reference's own rect 311,91,699x390, at threshold 16, ref25 against a capture of the merged tree: **101,819 of 272,610 = 37.3497%**. That is the figure of record, because it is measured on the merged tree from the integrator's own capture. The lane's figure on the same rect is 37.3970%, measured on its branch capture; the two differ by 133 px, and the difference is capture state, not layout - on the previous pair the two captures of the same tree differed by about 1,500 px at threshold 0 while the parchment box and the dark-ink row profile matched row for row. Both figures are recorded here once and are not to be reconciled point by point.

Victory, rect 604,69,676x507 at threshold 16: 65,145 of 342,732 = 19.0076% on the integrator's capture against the lane's 19.0073%.

The card's true box is 706x437 (DOM 308,89 to 1014,526) against the reference's 699x390: 45px taller, because our loss sentence states two conditions the build actually runs (`S.un32>=30` days under 10% approval and `S.dc32>=90` days of decline while under half the starting population, both ending the game, with inbox warnings at 45 and 75 days) where the reference's states one. Content-height is the accepted difference, tied to that systems difference; the card is never cropped back to 390 and the parity rect is never enlarged to the card's own box. Containment on all four edges is the check that this difference stays legitimate.
## Evidence rule for colour, tone and pixel claims

A sample is only evidence if both sides are proven to be the same element. A single point, a rect taken from a previous report, or a mean over a region that was not verified to contain the same feature in both frames - none of those are evidence, however many decimal places they carry.

Two failures this cost us on 2026-12-07: a "5-7 unit" face-tone difference that a block-matched detector then measured as 0.0 (1,204 common parchment blocks, median 0.0, mean -0.2, 85.3% within 8 units, mean colour 234,212,175 against 233,212,176), and wood and concrete icon crops that a re-check "confirmed" because it compared against the same wrong rect. When a re-check reproduces an earlier result exactly, that is a reason to doubt the rect, not to believe the result.

Corollary, for measurements of browser behaviour: a rule that produces exactly zero change is not evidence that the rule is wrong, and not evidence that it is right. Check the numbers that would have moved - clientWidth against offsetWidth showed overlay scrollbars, which is why every ::-webkit-scrollbar rule in the resources pass was silently ignored.

A comparison rect must be the frame's own border box, not its interior and not a tone match. On ref04 the picker's frame is 301,88,720x404 - left border column 301, right 1020, top row 88, bottom edge rows 487..491 - while the rect in use was 303,90,716x378. Every figure measured on that rect is void: the 378 numbers are void because the rect stopped 22 rows above where the frame ends, and the 716x401 that replaced it is the interior inset by a pixel, so it is void for the same reason. Derive the rect from the border's darkest column and row; a parchment-tone match stops where the parchment darkens under the frame's own gradient, which is how the short rect was produced. The picker's frame carries a vertical parchment gradient (#e6d0ab at the top to #cdb996 at the bottom, about 25 luminance units) and a 5px bottom edge, both measured, both now drawn.

A quantity stepper may only be silent about one kind of limit: the player's own purse. Where the ceiling is affordability, let the number go past it and name the shortfall under the buttons - gate50's red line, the greyed action - which is what Build and Train do, and that is correct. Where the ceiling is anything else - a supplier's stock, the units you own, a third party's capacity - the control has to say so itself: the ceiling printed on the row with whose it is ("Limit: 5 Wood (all Israel has)", "Limit: 167,501 Infantry (all you have)"), the step arrow dimmed at it, and a press at it answered with the reason instead of a field that quietly refuses to move. A bar that means a share of what you hold (the attack row's green fill) is not the ceiling signal and must not be repurposed as one. Learned on 2026-12-07: the trade dialog's stepper was clamped at Israel's 5 wood and said nothing for a whole release, and the audit read it as a dead control; the same clamp sat in the attack screen's per-unit rows. The clamp itself is not the bug - the silence is.

## The explain "?" button is narrow-screen-only on purpose (2026-12-07, pkl138)

`#p3xbtn` is created by `P3X.ensureBtn()` into `#hudr` and the m1css rule hides it at every width. pk134 added a media rule that shows it at 900px and wider; below 900px it stays hidden on purpose, because the right HUD column has no room for another 34px control at that width and the same mode is reachable by long press and by Menu > Map layers > Explain a number. Measured on 80bfb15: `display=none` at 800x720, `display=flex` at 1280x576. A report that the button is missing below 900px is not a defect, and the fix is not to unhide it there.

**The map mode and the sheet's Relations page are different surfaces.** With Relations colours on, tapping a country opens the relation why-card, not the country sheet. That is the mode doing its job, and it is not a defect against the sheet's Relations tab: the map mode paints fills and explains a country on tap, the sheet page is the sheet. Read this before filing the two against each other. (Recorded with the Map layers lane, pkl138, 2026-12-07.)

## Taking a bundle that a lane stamped itself

A lane that runs `bump.sh` in its own worktree ships fourteen-digit build numbers in every
`/*bld*/` marker it touched. Those numbers are not content: they collide with main's stamps and
produce conflicts that have nothing to do with the change. This is the standing procedure for
taking such a bundle. It is the method used for qty-feedback on 890000 and for the sheet chain on
940000.

1. Fetch the bundle into a ref and do not check it out:
   `git fetch /downloads/<bundle>.bundle 'refs/heads/*:refs/remotes/m2/<bundle>/*'`
2. Find its base and measure it against main: `git merge-base <head> HEAD`, then
   `git rev-list --count <base>..HEAD`. If the base is more than one served build behind main,
   stop: send the bundle back to its lane for a rebase on the current head and say so. Do not
   resolve a conflict the lane did not cause.
3. Produce the patch from the base to the head, not from main to the head:
   `git diff <base> <head> > /tmp/fx_full.patch`
4. Split it into hunks. For every hunk, normalise each `+` and `-` line by replacing every
   fourteen-digit number with a single token, then compare the normalised removed set with the
   normalised added set. If they are equal the hunk is stamp-only: drop it. Keep everything else.
5. Apply what is left with three-way merge: `git apply -3 /tmp/fx.patch`. If it conflicts, stop
   and report which file and which hunk. Do not hand-merge index.html, prem/*.js, src/* or any
   test; a conflict in an append-only record (DECISIONS.md, GAPS.md, a changelog) resolves in
   place, keeping both sides in full, ours first.
6. After the apply, grep the whole tree for conflict markers and refuse to commit if any are
   found. `bump.sh` does this itself, so a stray marker cannot reach a build, but check before
   staging regardless: `git add -A` after a conflicted apply is how a marker once reached a build.
7. Run `tests/bump.sh <next-stamp>`. It rewrites every `/*bld*/` marker in every shipped script
   (not just index.html and sw.js), is idempotent, and refuses to finish over conflict markers.
8. Run `tests/sw_gate.py --root . --port <port>`. It must pass before the commit leaves the
   machine.
9. Commit naming the lane head and the fact that only content was taken, e.g.
   `qty-feedback: the Trade quantity field names its ceiling (lane b1313ee, content only, stamps
   re-run)`.
10. Push, then verify the served `index.html` and `sw.js` md5s together, polling about twelve
    seconds apart. Pages deploys are not atomic and the CDN serves `max-age=600`.

Worked example, qty-feedback on 890000: base 80bfb15, head b1313ee, one content hunk in
index.html and a set of marker-only edits across the shipped scripts. The normalise-and-drop step
removed every stamp-only hunk; `git apply -3` then applied the content hunk cleanly; `bump.sh`
restamped the tree to 20261207890000 and sw_gate passed.

## A state built before its inputs are complete

`S=newState()` runs at the top of the inline block, and two IIFEs much later in the same file push
fourteen more buildings into `BLD` (the space programme's spaceport, and the build22 list: bakery,
foodproc, meat, sugar, refinery, bank, port, shipyard, railhub, lab, barracks, airbase, embassy). The
boot state was therefore built against a 20-entry `BLD`, held a count for 20 of the 34 buildings, and
`elecUse()` summed `undefined*use` into NaN: a first load read Power "9316/NaN" and Workers "NaN%".
Nothing re-seeded. It survived five days because every test and every audit starts by loading a save
or pressing New Game, and both of those call `newState()` again - after the pushes - so the only
broken path was the one nobody started from.

A state constructor that reads a list at call time is only as complete as the list is at that moment.
Either build the state after the last thing that extends the list, or seed what it missed once the
list is complete; do not rely on the readers to be defensive. A `||0` in a readout is a guard, not a
fix: with the guard alone and no seeding the same tile reads 9316/9297, a plausible number that hides
fourteen buildings' worth of consumption, and Workers stays NaN%. `tests/boot_state.py` exists for
this class and asserts on a genuinely fresh boot - count against `BLD.length`, no missing id, finite
generation and use, no NaN on the Government sheet, the guard still standing with two counts deleted,
and New Game unaffected.
