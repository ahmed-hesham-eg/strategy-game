# How the game goes online (plain language)

- The game is hosted on GitHub Pages: https://ahmed-hesham-eg.github.io/strategy-game/
- Live branch: `main`, folder `/` (GitHub setting "Deploy from a branch"). Whatever is on `main` is the live game, usually within a minute.
- The game itself is one file, `index.html`, plus `sw.js` (offline cache and the Update/Later prompt), `manifest.webmanifest`, two icons and the `assets/` folder (images by id: `assets/<folder>/<id>.webp`).
- Every live update must bump `VERSION` inside `sw.js`. Phones then show the "Update / Later" bar.
- Work happens on branch `autonomous-build`. A phase is merged into `main` only after the tests in STATUS.md pass. Before each merge a tag `stable-before-phaseN` is placed on `main`; after it `stable-phaseN`.
- `src/` holds the readable source (config/, data/, systems/, ui/, legacy/). `src/tools/build.py` builds the single file. The deployment setup itself was not changed.
- Zip backups are kept outside the repo (a public repo would serve them).
- A batch that removes on-screen numbers runs `tests/explain16.py` before it is called done: the audit counts figures on twenty real screens, and a batch can move that count without touching the layer it measures (pk138 did, 302 -> 286-296).
- A lane's build stamp is correct on its own branch and wrong the moment it lands behind another batch. When a batch lands whose `?v=` number would collide with what is already on `main`, re-run `tests/stamp.py` with a fresh number on the merged tree and verify it the way a release is verified: an old build in a profile, swap the tree, confirm the new script actually executes. Never hand-edit `sw.js` or the `?v=` tags to reconcile two numbers.
- After every conflict resolution, grep the served output for one string the merged side adds, before committing. A whole-file `--ours` resolution drops the other side's added lines silently: on the war merge it removed the new `occ74` script tag and the annex string from `index.html`, and only a grep for `occ74` caught it.

- `tests/stamp.py` takes its build id from the first argument and validates nothing, so `stamp.py --help` stamps the literal string `--help` into the page and the worker, and because its own patterns look for digits, a second run with the right id cannot repair it. The repair is to restore `index.html` and `sw.js` and stamp again with the id. Pass the id explicitly and read the counts back: 24 `?v=` tokens, CORE 29, 19 script tags and 5 stylesheet links stamped, 20 scripts carrying the build string.
- The page defines some functions more than once and the last definition wins. `openResearch` is defined at index.html:1620 and again at 5432 (as of 20261207300000) and only the second runs, so an edit to the first looks right and does nothing. Before changing a function, grep for its name and find which definition is live; where the two disagree the difference tells you which one runs, and here it is the one calling `realDays50` rather than `rcost`.
- Screenshots come from `tests/cdp.py`, whose Chrome launch passes `--hide-scrollbars`. That flag hides every scrollbar in every render, so a missing scrollbar on a screenshot proves nothing about the page: check the scrollbar in the DOM or re-render with `--hide-scrollbars` removed from that launch line before reporting one missing.
- A screenshot or a measurement waits for the page to settle, because two things land late: the sheet's photo map arrives asynchronously, and a modal fades in over 60ms (`.ov.dim.in60`). A frame shot the instant after a tap catches a half-transparent modal - the attack confirmation was read as see-through at 390 until the same shot was retaken a second later - and a count taken then catches placeholder cards. So: wait about a second after the tap, and require every `.th img` (sheet) or `.atk img` (attack screen) to report `naturalWidth>0` before treating a frame as the shippable state. The same holds for a measurement of a handler, not only of a picture: a reading taken before the layer that wraps a function has run reports the wrong function entirely. On 2026-12-07 the attack confirmation called a snapshot of `window.atGo` taken when its script loaded, so a probe that instrumented `window.atGo` read zero calls while the order really queued - the fault was in the instrument, not the game. Instrument the live function, or read the state the action changed (`S.q`, the treasury), never only a counter attached to a name.

## The verdict on a screen is a pixel diff, and two rules keep it honest (Ahmed, 2026-12-07 16:08)

A screen's parity verdict is a pixel diff against the reference: the differing pixel count, the share of the compared area that differs, and a heatmap. A written triage is no longer a verdict, and a bundle whose proof is three screenshots and a paragraph no longer clears a parity claim. A screen is done when the count is zero on the regions the game state cannot touch.

- **Compare the panel, not the whole frame.** The map, the top bar and the save state differ by design, so a whole-frame diff measures the state rather than the screen.
- **Where game state touches a figure, pin it or exclude it.** Either reproduce the reference's visible values with a fixture, or exclude that region from the comparison and say which region and why, in the same breath as the number.

**The ruler is part of the number (main, 2026-12-07, settling lane 6 against the parity lane).** DOM measurement is the instrument for spill, overflow, scroll height and hit targets. Ink for anything compared to the reference is read off a screenshot at the same viewport, because the verdict itself is a pixel diff and a label's number has to come from the same place as the verdict. A Range over a text node returns the line box, which runs tall by the font's ascent and descent - it is a fine instrument for layout and the wrong one for parity. Two people measuring the same label with two rulers got 114 and 115, and the argument was about the ruler. So from here no parity figure leaves the project without its rect, its viewport, its threshold and the ruler named.

**The definition of a differing pixel (main, 2026-12-07, so the definition lives in the repo and not in two message histories).** A differing pixel is counted one way and no other: the maximum over R, G and B of the absolute difference, counted when it exceeds the threshold, no scaling and no shift, both images at native size. The threshold is printed with every figure, because it decides what "differing" means: at 0 only an exact match counts, and a number taken at 16 is not comparable with one taken at 0.

**A parity figure is void without its rect, its viewport, its threshold and the image pair it was taken on.** The rect is written x,y,w,h here. The parity lane's own files quote a rectangle as two corners (x1,y1,x2,y2), so a rect that arrives from a lane is converted before it is used, and the converted rect is the one stated with the number. The image pair matters as much as the three numbers: a figure re-measured on a different capture is a different figure, not a reproduction.

**diff.py's calibration, measured rather than described (lane 6, 2026-12-07).** The instrument proves itself on a known perturbation, not on its own docstring. On a 1280x576 capture, at the panel rect 271,107,780,371 with the eight photograph rects excluded and threshold 16: a self-compare reads 0 differing of 209,292 compared px; a 200x20 band inside the compared area brightened 12 per channel reads 0 differing, because 12 is at or below the threshold; the same band at 17 reads 4,000 differing, exactly the band, and exits 1; a 1px horizontal shift of the whole capture reads 11,712. The recipe needs no stored fixture, only the rect and the four numbers, so anyone can re-run it on any capture and get the same four answers.

**What a gate may do with a parity figure (main, 2026-12-07, on lane 6's recommendation).** A parity gate may fail on a regression against the previous build's figure for the same rect, and may not fail on an absolute threshold until a screen is at or near zero. An absolute number taken from the first build that happens to be measured would keep the gate red for months, and a gate that is always red is a gate nobody reads. Three conditions keep the regression gate honest:

- The baseline is stored with its rect, its viewport, its threshold and its reference image, and the gate compares like with like only. A change to any of the four re-baselines explicitly, with the reason recorded, and never counts as a regression.
- The gate fails on an increase larger than a tolerance stated in the gate itself, and its failure text carries the count, the rect and the threshold, so a red can be acted on without re-running anything.
- The baseline is trusted only after a same-build, same-state double capture reads the same count. That repeatability is now measured on the panel: three captures of one build and state at 1280x576, one pair from a single page load four seconds apart and two pairs across fresh loads, read 0 differing at threshold 16 on the panel rect, the largest sub-threshold delta being 5. The whole frame does not repeat: 977 of 737,280 differ across fresh loads (0.1325%, max delta 140), so a frame-level baseline has to carry that floor and the panel stays the stable comparison. Measured on a local build, not the served one.

When a screen's figure reaches zero, or a small number that is understood, that screen's own figure becomes an absolute threshold for that screen, and only for that screen.

**The panel is the comparison; the frame is context.** The frame repeats to 977 pixels of noise across two fresh loads of the same build, so a frame-level baseline would carry that floor and every regression argument built on it would be ambiguous. The panel repeats to zero. A whole-frame figure can be quoted as context and cannot be the number a gate acts on.

**The first parity figure this project reproduced (lane 6, 2026-12-07: ref15.jpg against the 20261207290000 capture of the war page, both 1280x576, threshold 16).** Five rows of the parity lane's table were re-run on `tests/diff.py` and landed on the lane's own counts to the pixel:

| row | rect x,y,w,h | count | share |
|---|---|---|---|
| whole frame (context only: repeats to 977 px across fresh loads) | 0,0,1280,576 | 570,596 of 737,280 | 77.3920% |
| sheet panel, photographs included | 271,107,780,371 | 176,769 of 289,380 | 61.0854% |
| sheet panel minus the eight photographs | 271,107,780,371 | 98,975 of 208,164 | 47.5466% |
| tiles grid minus the eight photographs | 294,166,733,202 | 47,141 of 66,850 | 70.5176% |
| the eight photographs alone | 8 rects of 141x72 | 77,794 of 81,216 | 95.7865% |

The panel figure, 176,769 of 289,380 = 61.0854%, is the number to quote: it includes the photographs and does not move with the rect sets. The three excluded rows are on the photograph rects aligned to the reference's cards, 141x72. The lane first computed them on the pre-gap-fix rects, 141x71, which read 100,512 of 209,292, 48,678 of 67,978 and 76,257 of 80,088; it restated them on the aligned set and landed on the figures above to the pixel, and the 1,537 differing pixels the restatement moves are entirely inside the grid. The cause was a rect set computed with the 270000 DOM fit and never restated after the row-gap fix.

**Two traps the reproduction exposed, both found by re-running the numbers rather than by reading them.**

- **An excluded row must name the rect set it was computed on.** The same panel rect gives 176,769 with no exclusion, 100,512 with the pre-gap-fix photograph rects and 98,975 with the rects aligned to the reference's cards. Three different numbers for one region, and only the rect set says which is which. The pre-gap-fix rects leave the foot of every row-2 photograph inside the compared area, which is why they read higher.
- **A rects file that holds two rectangles for the same region must say which row used which.** The tiles grid appears as 294,166,733,202 (historical) and 294,166,733,216 (corrected). The 70.5176 row is the historical one. The corrected rect reads 51,738 of 77,112 = 67.0946 against the aligned photographs, and 53,275 of 78,240 = 68.0918 against the pre-gap-fix ones, which is a mixed pairing that belongs to neither set and is recorded here only so it is not mistaken for a corrected-grid figure. A later reader who picks the other rect, or pairs it with the other photograph set, gets a different number and no warning.

**The seven-screen band baseline (parity lane, 2026-12-07, threshold 16, band x200-1080 y60-540, the identity of each pair checked before measuring).** War page 69.12, population 80.89, four-branch picker 91.74, resources 98.07, victory 95.32, permanent relations changes 72.07, trade dialog 82.85. These are build-over-build tracking numbers and not quality scores: the band is fixed, so on a screen whose panel is smaller than the band it holds map as well as panel, and the map moves with the save. **They must not be wired to a gate.** They are the only figures on hand that could feed the regression rule above, and they are not good enough for it for exactly that reason, so they stay context until per-screen panel rects replace them. Nobody should build a red light on these in a fortnight.

The one figure on this page that is a quality statement is the war page's panel, and it is quoted with its own rect because the rect moved. On build 20261207290000 the panel rect was 271,107,780,371 and read 176,769 of 289,380 = 61.0854%. On 20261207300000 the panel is the reference's own box, 271,58,779,427, and reads 199,041 of 332,633 = 59.8380% on lane 6's capture (the parity lane's own capture of its unmerged tree read 60.90%; the two differ because the merged tree carries the row-gap and label fixes and because the chips row is game state). On the region both builds cover, 271,110,779,370, the same capture went 176,059 (61.0828%) before to 169,845 (58.9269%) after: the drop is the parchment replacing the flat fill.

Behaviour gates are not retro-fitted to this: the two war gates and the missions chevron gate test what a control does, not what it looks like, and they stay as they are.

## The sheet's skin is prem/look1.css, and it wins with :not(#z)

The country sheet is not skinned by the rules in index.html. `prem/look1.css` skins `.dlg` with selectors like
`html body .dlg.sheet .agrid.agrid:not(#z){gap:4px 2px!important}` and
`html body #top, ..., html body .dlg *{font-family:var(--l1f)!important}`, i.e. one class plus a `:not(#z)` id
in every selector, with `!important`. A later block that only says `html body .dlg.sheet .agrid` loses to it
whatever its position in the document, because the id beats it on specificity. Two consequences, both measured
on 2026-12-07 while building the panel geometry:

- Any geometry override for the sheet needs the same `:not(#z)` shape (`.dlg.sheet:not(#z)`, `.agrid.agrid:not(#z)`,
  `.acard .cap:not(#z)`) and has to be appended after look1.css. The `geo148` block at the end of index.html does
  both; without the `:not(#z)` its gap, caption font and panel height were all silently ignored.
- The teal title plaque is `html body .dlg:has(.bn .m3fl)>.bn`. Move the flag spans out of `.bn` (which geo148 does,
  to anchor them to the panel) and that selector stops matching, so the plaque loses its background and the title
  goes dark-on-map. The background has to be restated on `.bn` itself in the same block.

## DECISIONS entries go in through tests/dec.py, not a substring guard

A guard of the form `if '147.' not in text` skips the write whenever that string appears anywhere in
DECISIONS.md - inside a measurement, a date, another entry's prose - and the caller then reports success. It
dropped two real entries on 2026-12-07 and told the agent they were written. `tests/dec.py FILE N "text"` is
the replacement: it treats an entry as a line that STARTS with `N.` (or `## N.`), exits 3 and prints the
existing heading when the number is taken, and after writing reads the file back and exits 4 unless the new
heading is actually there. It never returns 0 without the heading in the file. Same rule for any report:
when a guard says it wrote something, read it back and show the heading.

## A war gate asserts outcomes and ranges, never casualties

Measured on 2026-12-07 (lane 6, four replays of one fixture with the same ten taps): Ex sat at 20 every time while Egypt's losses swung 8,375 / 17,063 / 19,140 / 10,341, and the attack strength itself came out 262.5k / 320.6k / 290.3k. The variance is not a roll in the resolution - it is the army available at the instant of ordering, which depends on how many ticks landed between the taps while the defender grew with the days. A gate that taps an arrow and reads the casualty figure is therefore measuring its own timing, not the game.

So: pin the units sent rather than tapping the arrow and hoping the tick lands the same way, and assert outcomes and ranges - win or lose, the front percentage, the control states - never exact casualties and never exact attack strength. Ex does not track casualties at all, so it is not a proxy for them either.

## The walk from the oath to the front (measured on the served 20261207270000)

Four gates stand between a player and a resolved battle, and each is its own screen. Measured at 1920x993 with a real mouse tap at every step:

1. `openSheet('LBY')` opens the country sheet on the Gifts page. Page hex 1 at (885,940,42,46) turns it to Attack Country.
2. On a neutral state, Attack Country does not open the units dialog. It opens `dlg mdl` "Declare war on Libya?" with Cancel and "Declare war anyway" at (937,563,159,32). Only after that does the units dialog appear.
3. The unit arrows are `atSet(...)` handlers inside `.afoot`. Ten taps on infantry reaches the whole army; the eleventh and later hold instead of resetting (G42).
4. `#atgo` at (1780,945,132,44) opens the second confirmation, `dlg mdl` "Attack Libya? Are you sure you want to attack Libya?" with United Nations at (554,544,394,44) and Attack at (972,544,394,44) and no Cancel. Only that Attack fires the live atGo.

The cost refusal is the likeliest first outcome, and it does not read as a broken button. With the whole army selected and 639 oil in hand, the confirmation's Attack fired the live handler and the toast read "Need oil", the body read "Supply short: needs 202 iron, 404 food and 808 oil for this distance", and `S.q` stayed empty. Nothing queued, nothing wrong.

**Time does not advance after the order, and the guide cards are not what stops it.** Dismissing "Skip guide" changed nothing: the clock sat at day 6 through forty seconds of polling, and a script that stops there will conclude the game is frozen. The pause is Act I's "The oath: waits for you" card at (62,80,166,21), a decision with three answers (the first, "Speak of law and unity", is Mood +3 and Foreign ministry +1). Answer the oath, press #bff, and a 7-day march resolves in about ten seconds of fast time. Any walk script must answer the oath before it measures anything about a battle.

**Between the order and the resolution the screen shows nothing.** Sampled once a second from day 6 to day 10 on both runs: no march marker, no countdown, no unit line, no map indicator - the only thing that moved was the clock, and the only text that appeared was the "Autosaved, day 10" toast. `S.q` no longer carries the queued entry's `left` once the march is under way, so even the queue does not expose the days remaining. A player who has just ordered an attack gets no feedback that it is coming; that is the same class as a control that looks dead.

Both outcomes were walked, with a fixture each. The resolution screen is `dlg` at (680,194,560,605) for a defeat and (680,185,560,623) for a victory, and the four controls behave like this, measured by computed style and by a real tap rather than by the label:

| control | defeat (front 0%) | victory (front 25%) |
|---|---|---|
| Retreat | live: opacity 1, cursor pointer | live |
| Plunder | greyed: opacity 0.5, cursor default, tap does nothing (coins moved only by the day tick). Its label carries the condition: "Plunder after a defeat" | live: opacity 1, green; the tap paid +11,835 coins and closed the screen |
| Annex | greyed: opacity 0.5, cursor default, tap does nothing; label "Annex front 0% of 100%" | greyed at the same 0.5 with "Annex front 25% of 100%" - the rule is the front percentage, not the outcome |
| Fight on | live: closes the result and keeps the war at front 0% | live |

So there is no rules fault here: Plunder and Annex are greyed with their condition in the label, and a tap on either does nothing. A defeat reads "DEFEAT Egypt VS Libya, Ex: 20 - total 20, losses per side, Front 0% - Occupied 0% - War exhaustion 17%", the inbox line is "Battle lost at Libya. See the report in your inbox.", and `S.war.last` holds {win:false, iso:"LBY", lost:{inf:159126}, att:262545, def:461888, mod:86, d:10, dmg:2796}. The victory reads "VICTORY Egypt VS Libya, Ex: 74 - total 74", Egypt losses 269,452 against Libya's 25,392.

Two fixtures, both named as fixtures and neither a playthrough: `/downloads/pk141_fixture_resourced.json` (the iron-150,000 save with oil 639.64 -> 50,000 and food 450,627 -> 500,000, which loses) and `/downloads/pk141_fixture_victory.json` (the same save with infantry 167,501 -> 400,000, oil 50,000 -> 500,000, food 500,000 -> 1,000,000, iron 150,000 -> 500,000, which wins). Their army and resource figures are not a normal save.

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
