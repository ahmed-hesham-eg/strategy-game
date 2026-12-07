# Storage: what the game actually does (G1 audit, 2026-12-07)

> **Outcome, 2026-12-07.** Ahmed decided there is no ceiling: "1 مفيش سقف", answering the
> question "when a resource reaches the ceiling, what happens - the surplus is lost and
> production continues, production stops until you spend, or there is no ceiling". The model
> described below was removed in this batch. The numbers stay as the record of what the old
> model did, and as the regression check that proves it is gone (`tests/g1_gate.py`).

Measured on `7fece1dd901b4e1ab92f1abc4b9b7ecdf958888a` (pk135, build 20261207663000,
served `index.html` md5 1768431046770e49b0ff08c1f2d07563 - the tree this audit ran on is the
tree that is live). Real game: `beginGame('EGY')` through the real code path, real day ticks
(`tickDay`), no `testGame`. Gate: `tests/g1_gate.py`, 8 of 8 at 1920x1080 and at 390x844.

This file records behaviour, not code structure. Every figure below was read back out of a
running page.

## 1. Where the cap comes from

One function, `cap14(r)`:

    max(100000, real22(MY, r) * 20) * (1 + 0.25 * warehouses)

- `real22(iso, r)` is a fixed per-country table (`STOCK22`) divided by a per-resource constant.
  It never changes during play, so the cap never changes during play.
- The `0.25 * warehouses` term multiplies by a building that does not exist. `BLD` has 35
  buildings and none of them is a warehouse or any other storage building, so `S.bcnt.warehouse`
  is always 0 and the term is always 1. `CFG12.warehouse` (0.25) and `CFG12.capDays` (240) are
  both dead config.
- So in practice the cap is a flat 100,000 for everything except the one resource whose country
  figure is large enough to lift it. For Egypt that is Concrete at 539,960.

## 2. The stock at a fresh Egypt start, with its cap and its daily production

| item | stock day 1 | cap | made / day | capped? |
|---|---|---|---|---|
| Wood | 3,124 | 100,000 | 208 | yes |
| Concrete | 26,998 | 539,960 | 327.6 | yes |
| Oil | 415 | 100,000 | 74.88 | yes |
| Iron | 1,800 | 100,000 | 65.52 | yes |
| Rare Earth Metals | 3 | 100,000 | 0 | yes |
| Rubber | 3 | 100,000 | 6.24 | yes |
| Uranium | 0 | 100,000 | 0 | yes |
| Water | 1,256 | (100,000 shown) | 0 | **no** |
| Salt | 16 | 100,000 | 26 | yes |
| Food | 442,491 | (8,849,820 shown) | 2,712 | **no** |
| Armor | 0 | 100,000 | 6.24 | yes |
| Barrel | 0 | 100,000 | 6.24 | yes |
| Engine | 0 | 100,000 | 2.08 | yes |

Eleven of the thirteen items are capped. Food and Water are exempt from the daily clamp, though
`cap14` still returns a number for them and the Resources dialog prints that number for Water.

## 3. What happens at the cap, and to a surplus

- **At the cap.** Fill Iron to 100,000 and run a day: it is still 100,000. The day's production
  (65.5 Iron for Egypt) is computed, added, and then deleted by the clamp. Delta 0. The same for
  Wood, Concrete and Oil. Production is not paused or reported; it is destroyed.
- **Crossing it.** Set any capped item to cap + 50,000 and run a day: it lands exactly on the cap.
  50,000 units are gone. All eleven capped items behave this way.
- **Food and Water.** Set either to cap + 100,000 and run a day: it stays where it was put. Neither
  is clamped.
- **What the player is told.** One log line, once per item per fill:
  "Engine storage is full (100k). Extra is lost until you spend it." It fires the first day an item
  is over its cap and does not fire again until that item drops below the cap (`S.capNote14`).
  A player who never opens the log never sees it.

## 4. What a trade does at the cap

- **Delivery onto a full store.** Iron at 100,000, a signed contract of 100,000 arriving: after the
  delivery day the store reads 100,000. The whole delivery is destroyed. The coins were already
  spent when the contract was signed, and the toast still says "100,000 Iron arrived".
- **Delivery that crosses the cap.** Wood at 99,000, a contract of 100,000: after the day the store
  reads 100,000. 1,000 of the delivery survived; 99,000 was destroyed.
- **Instantly.** `tradeInstant4` pays prestige and adds the goods at once: the store reads 150,000
  on a 100,000 cap, and the next day tick puts it back to 100,000. The player sees the number drop.
- **Standing buy.** A standing buy of 20,000 onto a full 100,000 store lands at 120,000 (the deal
  tick runs after the clamp) and is cut back to 100,000 on the following day.
- **What the trade dialog says.** Nothing. It shows product, state, quantity, contract price, price
  per unit, delivery days and the Instantly price. No cap, no store figure, no warning that a
  delivery may not fit. A player can pay for 100,000 units and receive none.

## 5. What each panel shows

- **Stock list** (`openStock`, the counters 2 and 3 in the top bar): 13 rows in three groups,
  current figure only. No cap, no max, no storage word anywhere in the dialog.
- **Resources dialog** (`openRes`, counter 1 and the Resources button): each resource row carries
  "of N max"; equipment rows carry none. A "Storage limits" block lists `value / cap`.
  Before this batch that block listed 8 rows (the resources only) and left out Armor, Barrel and
  Engine even though all three are capped and lose stock. It now lists all 11 capped items.
- **Explain.** Long pressing a cap figure opens the Materials explanation, which reads
  "Wood: 100k in store, +208 a day (over its cap: it stops growing at 100k until it drops)".
  Before this batch the same explanation ended "upgrade storage or build a warehouse to raise it",
  and the separate Storage cap rule said "A warehouse or a storage upgrade raises it" - both
  pointing at a building that cannot be built. Both now say the excess is lost and name nothing
  that does not exist.

## 6. What the reference shows

The 25-frame archive (`MA3_refs_original`, sha256 c26decbc...de573, hash verified) and the later
26-39 set (`MA3_refs_39-50`, 1600x720 frames). I read ref18 and ref26 at full size, and ran OCR
over all 39 frames of the later set looking for storage, capacity, cap, max, full, limit, overflow
and warehouse.

- **ref18** (day 1, 11-24-2025): the stock list scrolled to the top - Wood 66,548, Concrete 46,440,
  Oil 11,406, Iron 8,062, Rare Earth Metals 760, Rubber 380, Uranium 15, then Equipment Armor 0,
  Barrel 0, Engine 0. No cap, no max, no limit, no full state on any row.
- **ref26** (11-23-2027, a year in): the same list scrolled to Equipment and Food - Uranium 80,
  Armor 29, Barrel 18, Engine 5, Ship Parts 4, Water 81,225, Salt 1,325, Sugar 0, Bread 7,180.
  No cap, no max, no limit, no full state on any row.
- **The one storage string in either archive** is a banner at the top-centre of the map, grey text
  just under the top bar: "The goods arrived at the warehouse: 20,000". It appears in full in
  **ref29** and **ref30** and half-hidden behind the stock panel in **ref26** (all three are the
  same session: same date 11-23-2027, same top-bar figures). It is a delivery notification, not a
  capacity: 20,000 is what arrived. The same notification area carries "We have successfully signed
  a trade agreement with Iceland" in ref30.
- **What follows.** MA 3 has a warehouse as the place trade goods arrive, and we have no such
  building. That is a parity gap in its own right (proposed as G30 in the batch report). It is not
  a capacity figure, and no frame shows a cap being reached, a full state or a loss.

## 7. What was removed

The ceiling is gone, by Ahmed's decision on 2026-12-07 ("1 مفيش سقف"). Removed:

- `cap14` and the daily clamp that deleted everything above it, and the "storage is full" log line.
- The "of N max" figure on every resource row and the "Storage limits" block in the Resources
  dialog.
- The cap fields in the economy sim report, and `CFG12.capMult`, `CFG12.capDays`,
  `CFG12.warehouse`.
- The Storage cap explain rule, and the cap sentence in the Materials rule.

What a player sees now: a store never fills, nothing is lost to storage, production is never
gated, and equipment (Armor, Barrel, Engine) no longer loses stock it never showed a cap for.
Not changed: prices, recipes, buildings, production rates, or any other balance number.
