# MA3 reference frames - index

**A number means nothing without its frame, rect, threshold and viewport attached. A frame's own dimensions are part of the measurement, so read them off the file before you use them.**

Ahmed's reference screenshots of MA President Simulator 3, one file per frame. ref01-ref25 measure 1280x576; ref26-ref39 measure 1600x720. Those are the files' own dimensions, verified on every file by five independent checks - `file(1)`, the JPEG start-of-frame marker, PIL's decode, ImageMagick's identify and ffprobe - with no outliers across the 39.

One trap, because it cost a correction tonight: the renderer used to open these frames for reading prints `1598x719` for a 1600x720 file. That is a rendering report, not the file. Nobody should capture at 1598 to match it; the reference width is 1600 and a capture at 1598 is two pixels off at every column.

They are his own files, sent by him on WhatsApp: the 25 in the message of Dec 1 at 12:20 ("I attach screenshots of a reference game (MA 3 - President Simulator) and earlier reference screens"), the 14 on Dec 6.

The confidence column is the important one. **read** means the frame was opened at full size and its content read off the pixels, so the screen name can be trusted and a lane can measure against it. **thumb** means the frame was identified from a contact sheet at reduced scale, so the screen name is likely but not verified - a lane that needs that frame must open it before measuring anything.

| frame | viewport | screen | confidence |
|---|---|---|---|
| ref01 | 1280x576 | unit deployment / recruit panel, United States to Denmark selectors, Deploy button | thumb |
| ref02 | 1280x576 | Army screen: six unit cards with counts, troop deployment point Washington | read |
| ref03 | 1280x576 | country sheet Egypt - Cairo, gold top-bar variant | read |
| ref04 | 1280x576 | four-branch research picker: Economy, Warfare, Diplomacy, Space Exploration; three cards carry 25 d. and 1/25, the locked Space card carries no figure and no bar | read |
| ref05 | 1280x576 | build dialog: Mineral Water Factory, two-figure cost (stock and change) | thumb |
| ref06 | 1280x576 | research tree: five tiers I-V, one node per research, node costs - tier I varies per node (25 / 44 / 44 / 44), tiers II-V flat 87 / 174 / 348 / 696 | read |
| ref07 | 1280x576 | Embassy build screen, 25k | thumb |
| ref08 | 1280x576 | power plant list with costs | thumb |
| ref09 | 1280x576 | country dialog Egypt - Cairo with the action list | thumb |
| ref10 | 1280x576 | cabinet / offices grid | thumb |
| ref11 | 1280x576 | Army screen with the radial menu open on the Infantry card | read |
| ref12 | 1280x576 | country dialog with a hover tooltip on relations | thumb |
| ref13 | 1280x576 | victory conditions dialog: three victory cards plus the space victory row | read |
| ref14 | 1280x576 | trade dialog: Product Wood, State Panama, contract price 1.08, Buy 22d | thumb |
| ref15 | 1280x576 | country sheet Egypt - Cairo with tile photographs - our parity reference | read |
| ref16 | 1280x576 | production buildings panel: eight building chips, each carrying that building's resource stock | read |
| ref17 | 1280x576 | cabinet / offices grid | thumb |
| ref18 | 1280x576 | Resources panel with the Equipment section | read |
| ref19 | 1280x576 | missions / amount of experience, three rows | read |
| ref20 | 1280x576 | war action cards: Attack Country, Espionage, Sabotage, Captured Territories, Nuclear Program | read |
| ref21 | 1280x576 | country dialog Canada - Ottawa, resource top-bar variant, friendship chip | thumb |
| ref22 | 1280x576 | country dialog Egypt - Cairo, gold top-bar variant | thumb |
| ref23 | 1280x576 | power plant cards with output values | thumb |
| ref24 | 1280x576 | military might info card with Strengthen Troops | read |
| ref25 | 1280x576 | population / birth-rate help card | read |
| ref26 | 1600x720 | stock list: Equipment (Armor 29, Barrel 18, Engine 5, Ship Parts 4) and Food (Water 81,225, Salt 1,325, Sugar 0, Bread 7,180), Uranium 80 above them | read |
| ref27 | 1600x720 | cabinet / offices grid | thumb |
| ref28 | 1600x720 | inbox: terrorist attack, Send Aid | thumb |
| ref29 | 1600x720 | laws: six law cards in two columns, each with its effects in green and red | read |
| ref30 | 1600x720 | inbox: trade agreement | read |
| ref31 | 1600x720 | espionage dialog, Albania: Troops, Factories, Resources | read |
| ref32 | 1600x720 | hire spies dialog | thumb |
| ref33 | 1600x720 | ranking table: State against Military Power, one row per country with a flag, a figure and a button | read |
| ref34 | 1600x720 | trade history: "products used in the past 180 days", Buy / Sell / Sell Everything, columns Date, Quantity, Cost, State | read |
| ref35 | 1600x720 | missions / amount of experience - the same screen as ref19 at 1600 | read |
| ref36 | 1600x720 | map with the full bottom action bar | thumb |
| ref37 | 1600x720 | inbox: epidemic | read |
| ref38 | 1600x720 | tax screen, four sliders | thumb |
| ref39 | 1600x720 | spy dialog, objective collapsed | read |

## Check the hash, not the size

A dimensions check cannot catch a swapped or truncated frame. A file that decodes to 1600x720 can still be a different picture, a re-encode, or a frame with its last scan lines missing, and every one of those passes a size test. The checksum is the only check that says the file is the file.

So before measuring anything against a frame: `sha256sum -c SHA256SUMS.txt` in the MA3_refs directory, and expect 39 OK. A mismatch is not a slightly wrong frame, it is a different frame, and nothing measured against it counts.

The dimensions line above was established five ways - `file(1)`, the JPEG start-of-frame marker, PIL, ImageMagick, ffprobe - and every one of those agrees on 1600x720. None of them would have noticed a frame swapped for another of the same size, which is why the checksum is the check that gets quoted and the five-way agreement is only the answer to "what size is it".

## Where the full set lives, and how not to lose a frame again

The complete set is 39 files in one directory with a manifest and checksums: `MANIFEST.txt` names each frame's origin and screen, `SHA256SUMS.txt` carries a hash for every file. Verified 39 of 39 against their hashes. The directory is `MA3_refs`, and it exists in more than one place - `/tmp/refs/MA3_refs` on the integrator's side, `/downloads/refs/MA3_refs` in the sheets lane. Both hold the same 39 files.

`/downloads` on its own is a working copy, not the set: it holds only the frames that have been attached to a message, which is a different and smaller list every hour. **Never report a frame as missing on the strength of one directory.** Check the `MA3_refs` directory and its checksums first; if a frame is genuinely absent there, say which directory you searched and what its `SHA256SUMS.txt` said.

Frames that have been passed around and are not in the working copy at the time of writing: ref01, ref05, ref07, ref08, ref09, ref10, ref11, ref12, ref14, ref20, ref21, ref22, ref23, ref24, ref27, ref28, ref30, ref31, ref32, ref36, ref37, ref38, ref39. All 23 are present and checksum-clean in the `MA3_refs` directory; they are simply not attached to anything yet.

## The frames that carry the lists

If the complaint is about lists, these are the frames: ref19 and ref35 (missions), ref26 (stock), ref29 (laws), ref33 (ranking), ref34 (trade history), ref06 (research tree), ref16 (production buildings), ref31 (espionage). Every one of those is read at full size, so a lane can measure against any of them without opening it first.

## Pairs worth knowing

ref19 (1280) and ref35 (1600) are the same missions screen at two viewports and the set's only clean same-screen pair. Measured against each other, panel width, row pitch and type height all scale by exactly 1.25, so the reference at 1600 is the 1280 layout rendered larger, not a different layout.

ref15 and ref22 are the same country sheet with two different top-bar variants. ref21 and ref22 are the same country dialog with the two variants on the same in-game date.

## Two corrections to earlier notes

ref06 is the research tree, not a cabinet/offices grid.
ref04's second branch is Warfare, not Welfare.

## How to read the reference numbers

The reference frames are the spec. A parity number is only meaningful when it names the frame it was measured against, the rect, the threshold and the viewport. The house threshold is 16 per channel; a share does not convert between thresholds, and a band share is not comparable with a panel share.
