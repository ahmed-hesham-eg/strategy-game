# GAME STATE (update on every merge)

Corrected 2026-12-05 against main at the **pk89** release (build **20261205221500**), which carries the pk88 build-panel package and the pk89 parking package on top of pk87. Live: https://ahmed-hesham-eg.github.io/strategy-game/ was checked cache-busted on that same stamp. Everything below was read from that tree; nothing here is carried from an older note.

## Counted in the running game at the pk89 tree (build 20261205221500)
- **Events:** 226 in `EVENTS`, every one with a meaning line and at least two options, **66 chain-capable** (`chainOnly`). `EVENTS2` holds 108 of them separately (9 chain-only). By category: politics 38, military 34, diplomacy 26, media 22, crisis 21, health 18, energy 17, disaster 16, and the rest spread over economy, trade and the story acts.
- **Research:** 4 branches - Economy, Warfare, Diplomacy, Space Exploration - and the branch counter the game draws on each of them reads 25 nodes, not 37: the Research panel on the served **20261207270000** prints "Economy 0/25", "Warfare 0/25", "Diplomacy 0/25" and Space at the same denominator, which is **100 nodes** in total rather than 148. The earlier figure came from counting rows and multiplying (8 rows, seven of five nodes and one of two); the panel's own denominator is the number a player sees, and it is the one this file now carries. There is no Internal branch. Read again 2026-12-07 (lane 6) against the served build, not re-derived from the row layout.
- **Named characters (pk87):** six figures - general, finance, spymaster, party chairman, foreign minister, opposition leader. Each keeps a ledger of acts with day and weight, speaks in Your people and Talk, and writes answerable letters. Demands can be granted or refused with real effects; below loyalty 40 (`DOUBT=40`) a figure refuses the order and Overrule costs 10 loyalty and 1 approval. Switches `CFG_PEOPLE {demand, refuse, acts}` all default on. The menu's "Your people" entry opens the pk87 screen (`openPeople`), not pk75's `openPeople95`.
- **Victory:** `WIN {mil:180, rel:181, ide:181}` or the Venus goal. **Defeat:** `checkEnd()` ends the game with a revolt when population falls below a tenth of the start.
- **Story:** four acts of chapters behind the Story campaign screen; the Chronicle is the journal.
- **Construction:** `BLD` entries carry resource costs, a `days` build time and outputs, queued with days left and rushable with gold. National: one queue, no provinces.

## Standing
- Save format: `SV.ver 2` (declared 1, set to 2 in the load path); per-country autosave keys `ws_save_a_<ISO>` plus three manual slots; gzip via CompressionStream with a raw fallback.
- Language: English only since build 20261201140059. `prem/strings_en.js` is the central string file; `prem/mig59.js` migrates Arabic-era saves on load.
- Shipped game code is `prem/p3.js`; `src/p3/*.js` are sources and are not in the package zips.

## Gates that must pass before a merge
All green on fee53f9: `tests/js_check.py` (49 blocks), `tests/sw_gate.py`, `tests/clip_gate.py` (36 screens at 390x844), `tests/letter_gate.py` (3 cases), `tests/click_gate.py` (both viewports; `--views 1280` or `--views 390` runs one), `tests/report_gate.py`, `tests/browser_gate.py --hashes touch82 nav78 pol410`.

## Do not quote
The performance figures from the 2026-12-01 build (cold load 15.5s on Fast 3G, fps 58.8-59.9, heap 7.8MB) were not re-measured after that build. Re-measure before citing them.

## pk94 (lane ma3-spy-nuclear, base pk93)
- Nuclear Program is now MA 3's three cards (Nuclear Program / ICBM / Nuclear War) instead of an info modal; it opens from the military menu and reuses `S.nukes`, `buildNuke` and the existing strike action. The ICBM count is the warhead count.
- Espionage is a dialog: objective (Troops / Factories / Resources), spy count with +10, inline Hire, cost, Instantly for gems or Hire for coins over 3 days. It replaces the old one-tap 12k reveal on every entry point.
- Hire spies is its own dialog with a price chip, quantity and +10; spies are a real inventory the operations spend.
- New module `prem/nuc65.js`; index.html gains one script tag. Gates #p3t65a (functions and numbers) and #p3t65b (real clicks through the military menu) pass.
