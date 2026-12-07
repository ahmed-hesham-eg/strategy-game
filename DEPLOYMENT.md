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
