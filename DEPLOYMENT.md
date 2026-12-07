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

- Screenshots come from `tests/cdp.py`, whose Chrome launch passes `--hide-scrollbars`. That flag hides every scrollbar in every render, so a missing scrollbar on a screenshot proves nothing about the page: check the scrollbar in the DOM or re-render with `--hide-scrollbars` removed from that launch line before reporting one missing.
