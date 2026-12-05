# GAPS

Completeness loop: gap check against the feature list at the end of each milestone; a milestone is not done until this file has zero open gaps.

Corrected 2026-12-05 against main **fee53f9** (build 20261205201500). Each line below was read from that tree. Where a line could not be re-checked this pass it says so instead of claiming a status.

## Open
- **G1 (economy, storage):** storage is still the patch-based design with no proper model. Not re-audited on fee53f9; status carried from 2026-12-01 and marked unverified.
- **G4 (war):** the campaign is multi-turn and the front percentage is the war score, but occupation is not modelled and there are no provinces.
- **G5 (UI, country sheet and Dossier overlap):** the country sheet no longer clips at 390 (clip_gate passes on it at fee53f9). The Dossier/Declare-war overlap was not re-checked; unverified.
- **G6 (start, tap-to-explain):** the explain mode exists - "Explain a number": tap "?" then any number, or long-press any number - with `tests/explain_gate.py` behind it. Per-number coverage was not audited number by number.
- **G7 (start, #start41 starting-advantage labels):** not re-run on fee53f9.
- **G8 (testinfra, in-page gates with no readable result):** not re-run on fee53f9.
- **G10 (map, provinces):** there are none. Construction is national, one build queue; `BLD` entries have cost, days and outputs but no province.
- **G11 (research, Internal branch):** there is no Internal branch. The tree has Economy, Warfare, Diplomacy and Space Exploration, 8 rows x 5 columns each, 160 nodes.
- **G12 (trade, player embargo):** the player cannot impose an embargo. Embargo exists only as a world state on trade routes.

## Closed
- **G2 (events, count truth):** settled in the running game at fee53f9 - 226 in `EVENTS`, all with a meaning line and options, 66 chain-capable; `EVENTS2` holds 108 (9 chain-only). The 216 figure was the 2026-12-01 count.
- **G3 (diplomacy, rival leaders with names and portraits):** present. Leader names come from the country data and `LEAD26.face` portraits are used in `index.html` and `prem/p3.js`. The old line said "not started" and was stale.
- **G9 (story, Arabic entries):** no longer applies. The game is English only since build 20261201140059 and Arabic-era saves are migrated on load, so story chapters need no Arabic entries. The old `#p3t84` Arabic-entry gate was not re-run.
