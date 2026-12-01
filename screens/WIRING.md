# Track B screens: wiring notes
Isolated static pages in `screens/`. They read no game state, write no save data and call no game system.
Shared files (identical on every Track B branch): `kit.css`, `mock.js`, `tools/snap.py`, `WIRING.md`.
All visible numbers on these pages come from `mock.js` or fixed text and are placeholders. Each mock element has a
`data-mock="wire:<source>"` attribute. Open any page with `?dev=1` to outline them.

| Screen | File | Mock data to wire |
|---|---|---|
| Main menu | menu.html | `wire:save-slot` (Continue label and age), `wire:save-slots` (Load list), `wire:settings-store`, `wire:build-version` |
| Intro | intro.html | none (fixed text). Ends at select.html. `?slide=N` holds one slide for tests |
| Country select | select.html | `wire:country-list`, `wire:country-stats` (six stats, each with a cause line) |
| Country dossier | dossier.html | `wire:country-stats`; Forces upkeep, Ties and Risks lists are mock |
| Newspaper | paper.html | `wire:game-date`, `wire:country-name`, `wire:news-items`, `wire:market-prices`; `?v=deals|war|un|nuclear|victory` picks a story, `?back=` sets Close target |
| Loading | loading.html | progress is a timer. Real hook: `HO_LOADING.set(percent,label)` then `HO_LOADING.done(cb)` |

Navigation between pages is plain links for review. The integrator replaces them with the game's screen router.
Escape closes the top window only, then goes back one page. English only. Touch targets 44px or more.
Art reused from existing game files (`assets/prem`, `assets/ui`, `assets/events`, `assets/l4/paper_nuclear`). No new image files were added.
No faces or crowds: paper variants use ships, an empty hall, a reactor cloud and a city. Intro slide 4 shows one hand placing a flag (no face). Slide 2 is an empty war room.
Check: `python3 screens/tools/snap.py OUTDIR NAME 'page.html?query'` writes 844x390 and 740x360 shots and prints an AUDIT line
(small targets, overlaps, off-screen items, Arabic text, JS errors).

## Name check (web search, 2026-12-01, not a legal clearance)
- "High Office": no game with this exact title found in the first search pages. Not conclusive.
- "The Daily Ledger": COLLISION. An itch.io game uses it (aruche.itch.io/the-daily-ledger). Renamed the paper to "The Meridian Courier". Only a podcast episode title matched in a quick search.
- A proper trademark check is still needed before release.
