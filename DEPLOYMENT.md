# How the game goes online (plain language)

- The game is hosted on GitHub Pages: https://ahmed-hesham-eg.github.io/strategy-game/
- Live branch: `main`, folder `/` (GitHub setting "Deploy from a branch"). Whatever is on `main` is the live game, usually within a minute.
- The game itself is one file, `index.html`, plus `sw.js` (offline cache and the Update/Later prompt), `manifest.webmanifest`, two icons and the `assets/` folder (images by id: `assets/<folder>/<id>.webp`).
- Every live update must bump `VERSION` inside `sw.js`. Phones then show the "Update / Later" bar.
- Work happens on branch `autonomous-build`. A phase is merged into `main` only after the tests in STATUS.md pass. Before each merge a tag `stable-before-phaseN` is placed on `main`; after it `stable-phaseN`.
- `src/` holds the readable source (config/, data/, systems/, ui/, legacy/). `src/tools/build.py` builds the single file. The deployment setup itself was not changed.
- Zip backups are kept outside the repo (a public repo would serve them).
- Screenshots come from `tests/cdp.py`, whose Chrome launch passes `--hide-scrollbars`. That flag hides every scrollbar in every render, so a missing scrollbar on a screenshot proves nothing about the page: check the scrollbar in the DOM or re-render with `--hide-scrollbars` removed from that launch line before reporting one missing.
