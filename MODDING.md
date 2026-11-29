# Adding content (data format)

All content lives in data files. Balance numbers live in `config10.js` (CFG11 to CFG17).

- Event: add an object to `data_events.js` with `id`, `cat`, `art`, `title`, `text`, `adv`, `opts` (each option has `t`, `cost`, `fx`, optional `next`). Add art to `assets/events/<art>.webp`.
- Building: add to `BLD` in `app1.js` (id, name, cost, output, jobs) and art `assets/buildings/<id>.webp` and `<id>_s.webp`.
- Country: add to `countries.txt` data and the map file via `gen_map.py`.
- Law: add an entry to `LAWS` in `data_gov.js` (key, name, level, description, effects).
- Faction or cabinet post: `FACTIONS` and `CABINET` in `data_gov.js`.
- Achievement: `ACH` in `data_ach.js`.
- Help page: `HELP17` in `data_help.js`.
- Research, treaty, mission, religion, ideology: see `ACTS`, `QUESTS`, `CD[iso].rel` and `.ide` in `app1.js`.
Images are webp under 150KB. A missing image never breaks the game: the drawn placeholder stays.
