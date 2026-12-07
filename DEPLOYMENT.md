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
- A screenshot or a measurement waits for the page to settle, because two things land late: the sheet's photo map arrives asynchronously, and a modal fades in over 60ms (`.ov.dim.in60`). A frame shot the instant after a tap catches a half-transparent modal - the attack confirmation was read as see-through at 390 until the same shot was retaken a second later - and a count taken then catches placeholder cards. So: wait about a second after the tap, and require every `.th img` (sheet) or `.atk img` (attack screen) to report `naturalWidth>0` before treating a frame as the shippable state. The same holds for a measurement of a handler, not only of a picture: a reading taken before the layer that wraps a function has run reports the wrong function entirely. On 2026-12-07 the attack confirmation called a snapshot of `window.atGo` taken when its script loaded, so a probe that instrumented `window.atGo` read zero calls while the order really queued - the fault was in the instrument, not the game. Instrument the live function, or read the state the action changed (`S.q`, the treasury), never only a counter attached to a name.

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

## The walk from the oath to the front (measured on the served 20261207270000)

Four gates stand between a player and a resolved battle, and each is its own screen. Measured at 1920x993 with a real mouse tap at every step:

1. `openSheet('LBY')` opens the country sheet on the Gifts page. Page hex 1 at (885,940,42,46) turns it to Attack Country.
2. On a neutral state, Attack Country does not open the units dialog. It opens `dlg mdl` "Declare war on Libya?" with Cancel and "Declare war anyway" at (937,563,159,32). Only after that does the units dialog appear.
3. The unit arrows are `atSet(...)` handlers inside `.afoot`. Ten taps on infantry reaches the whole army; the eleventh and later hold instead of resetting (G42).
4. `#atgo` at (1780,945,132,44) opens the second confirmation, `dlg mdl` "Attack Libya? Are you sure you want to attack Libya?" with United Nations at (554,544,394,44) and Attack at (972,544,394,44) and no Cancel. Only that Attack fires the live atGo.

The cost refusal is the likeliest first outcome, and it does not read as a broken button. With the whole army selected and 639 oil in hand, the confirmation's Attack fired the live handler and the toast read "Need oil", the body read "Supply short: needs 202 iron, 404 food and 808 oil for this distance", and `S.q` stayed empty. Nothing queued, nothing wrong.

Time does not advance on its own after the order. Two things pause it and both must be cleared before the march lands: the guided-start card ("Skip guide"), and Act I's "The oath: waits for you" card at (62,80,166,21), which is a decision with three answers (the first, "Speak of law and unity", is Mood +3 and Foreign ministry +1). With the oath answered and #bff pressed, a 7-day march resolved in about ten seconds of fast time.

The resolution screen is `dlg` at (680,194,560,605): "DEFEAT Egypt VS Libya", Ex: 20 - total 20, losses per side, "Front 0% - Occupied 0% - War exhaustion 17%", and four controls: Retreat, Plunder after a defeat, Annex (front 0% of 100%) and "Fight on - the war goes on at front 0%". The inbox line reads "Battle lost at Libya. See the report in your inbox." `S.war.last` carries {win:false, iso:"LBY", lost:{inf:159126}, att:262545, def:461888, mod:86, d:10, dmg:2796}. A walk that wants a victory needs a force larger than the defender's, not a different route.

The save used was `/downloads/pk141_fixture_resourced.json`: the iron-150,000 fixture with oil 639.64 -> 50,000 and food 450,627 -> 500,000 so the strike is affordable. It is a fixture and named as one; its resource figures are not a normal save.
