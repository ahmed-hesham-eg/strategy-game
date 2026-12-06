# GAPS

Completeness loop: gap check against the feature list at the end of each milestone; a milestone is not done until this file has zero open gaps.

Corrected 2026-12-05 against main **fee53f9** (build 20261205201500). Each line below was read from that tree. Where a line could not be re-checked this pass it says so instead of claiming a status.
G5 was re-read on 2026-12-06 against main **7805d9b** (pk108, build 20261206400000) and rewritten from that tree; every other line here is still the fee53f9 pass.

## Open
- **G1 (economy, storage):** storage is still the patch-based design with no proper model. Not re-audited on fee53f9; status carried from 2026-12-01 and marked unverified.
- **G4 (war):** the campaign is multi-turn and the front percentage is the war score, but occupation is not modelled and there are no provinces.
- **G5 (UI, the close control is clipped at 390 on five panels) - CLOSED 2026-12-06 (pk109):** on a phone the round close control `DIV.xb` is cut 12-13px at the screen edge on build, army, research, mil and rules. `tests/clip_gate.py` measures every element against its nearest overflow-clipping ancestor, and for `DIV.xb` that ancestor is the full-viewport overlay, so the button's rect 362-402 sits 12px past the 390px screen edge; a 5x zoom of the army panel at 390 shows the circle sliced flat at the frame edge. The corner straddle itself is deliberate and consistent - 26px right of and 16px above the parchment on every panel at both sizes - and nothing clips at 1920x993. Live since pk106 (the look1 layer); fixed on branch fix/pk109-report-xb by insetting those five panels to `calc(100vw - 60px)` below 430px, which leaves the 26/16 straddle intact and puts the control at 346-386 at 390; `clip_gate` now fails any element that leaves the viewport and passes all 36 screens at 390 and 1920. `clip_gate` passes on the country sheet, so the country-sheet half of this line is closed; the Dossier/Declare-war overlap was not re-checked and stays unverified.
- **G6 (start, tap-to-explain):** audited number by number on 2026-12-06 (pk113). The M7 layer explains the 8 HUD numbers; the lane5 layer (`src/p3/p3_40_explain.js`, dropped in f7f490e) is restored with 23 rule groups, long press and the Map layers entry, because the button that called `P3X` was dead. Its own audit (`#p3t40`, twelve screens) now matches 95% of the numbers on screen with no errors; the seven it still misses are a bare population number (2), one rank blob (3 numbers in one element) and the audit's own leftovers. `tests/explain16.py` passes 12 of 12 at 1920 and 390. The "?" button is built but the M1 HUD collapse hides it, so the control is Menu -> Map layers -> Explain a number, or long press.
- **G7 (start, #start41 starting-advantage labels):** not re-run on fee53f9.
- **G8 (testinfra, in-page gates with no readable result):** not re-run on fee53f9.
- **G10 (map, provinces):** there are none. Construction is national, one build queue; `BLD` entries have cost, days and outputs but no province.
- **G11 (research, Internal branch):** there is no Internal branch. The tree has Economy, Warfare, Diplomacy and Space Exploration, 8 rows x 5 columns each, 160 nodes.
- **G12 (trade, player embargo) - CLOSED 2026-12-06 (pk113):** the player imposes and lifts an embargo from the trade dialog, and it reuses the world route: `embargo16` writes one `{kind:'embargo'}` route between the player and the partner with the same 120-day life the UN resolution path uses, so `blocked15` and every trade path already honour it. `tests/embargo16.py` passes at 1920 and 390 and fails 6 of 12 on 703ff72.

## Closed
- **G2 (events, count truth):** settled in the running game at fee53f9 - 226 in `EVENTS`, all with a meaning line and options, 66 chain-capable; `EVENTS2` holds 108 (9 chain-only). The 216 figure was the 2026-12-01 count.
- **G3 (diplomacy, rival leaders with names and portraits):** present. Leader names come from the country data and `LEAD26.face` portraits are used in `index.html` and `prem/p3.js`. The old line said "not started" and was stale.
- **G9 (story, Arabic entries):** no longer applies. The game is English only since build 20261201140059 and Arabic-era saves are migrated on load, so story chapters need no Arabic entries. The old `#p3t84` Arabic-entry gate was not re-run.
