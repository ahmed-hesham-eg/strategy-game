# DECISIONS
Decisions made under "do not ask, choose the most reasonable option, record it" (FAST PATH).

1. 2026-12-01 - Armies stay active + reserve (no change). Ahmed said do not ask questions; keeping the current model. Recorded per main 11:12.
2. 2026-12-01 - Somaliland flag: green/white/RED tricolour, white shahada on green, black star on white. Verifier cited en.wikipedia.org/wiki/Flag_of_Somaliland, govsomaliland.online, mfagovsomaliland.org; my earlier green/white/black was wrong.
3. 2026-12-01 - Lane split (max 6 parallel): integrator/QA (me) owns merges + save format + index.html core; verifier runs gates + UI-STABILITY automated screen checks; UI-STABILITY lane (agent-01M8SQFPCXT9WDHSZ6SJVM1YP6) owns new files prem/ui70.css + prem/ui70.js plus marked UI70 anchor regions in index.html and window-chrome/scroll/CSS; batch authors own their feature regions. Further lanes (content/economy) deferred until batch 5 scope is split.
4. 2026-12-01 - Batch 5 scope (5 items): event chains (BUGS #1+#39), Report-a-problem button (FAST PATH first item), crisis-tab charges (#36), reform hit-area (#37), trade-offer mail (#35). #66 inbox-open expiry moved to batch 6. BUGS #40 verified already fixed (prem/early60.js forces lang=en), no code needed.
5. 2026-12-01 - Report-a-problem report is session-scoped (action recorder not persisted in saves); save size computed live from svSnap() JSON length.
6. 2026-12-01 - "Screen" in the report = the window the player reported FROM (captured before the report dialog opens), per UI-STABILITY request to include the screen name.
7. 2026-12-02 - Unseen decisions hold forever, even when a story chapter waits behind them (G9). Matches Ahmed's standing rule that a decision never expires unseen; no 2-week hold-cap override. Per main 01:01. #p3t85 section B stays failing by design (its expiry expectation contradicts the rule).
8. 2026-12-02 - Guide completion reward cut from 50% of P3.scale()+20k (minimum ~95k, more than a small country's 69k start - S23 tuning flag) to 10% of P3.scale()+5k (minimum ~20k). The guide teaches; its reward should be a modest boost, not replace the starting treasury. 5 prestige unchanged. Implements in the next batch with F3/F4/F7.
9. 2026-12-02 - Trade preselect quantity for a shortage (evGrain) = 30 days of the current per-day deficit, rounded up to 50k, minimum 50k. Sized to the actual deficit per the verifier; the old flat 2M (~1.15M coins) was arbitrary.
10. 2026-12-02 - One army number: army power (armyPower()) is the single player-facing army size - map chip, country card, advisor line, spy report and cross-country comparison already use it; the Army panel now shows the same total at the top with per-unit power under each cost. Headcounts stay per-unit only. Fixes the F5/F7 family (chip 5.5M vs panel 907k heads).
11. 2026-12-02 (main's call, verifier round 2) - A decision the player has OPENED may run its real countdown and lapse: only UNSEEN decisions hold forever (#7). decHold9() is therefore just !seen. Verified armed: story chapters lapse at b.lapse via P3S.pre with an honest no-answer branch (lapse() applies b.pass, records "No answer", rewrites the mail); non-story decisions expire at CFG10.expireDays via the normal expiry mail; a seen decision blocking a due chapter force-expires after the HOLDCAP (10 game days) so the chapter can show - p3t85 section B now tests exactly this (marks the pending decision seen) and PASSES; it is no longer a known-failing gate.

## #12 — Item 4 ships in slices (2026-12-02)
Item 4 (diplomatic inbox) is the largest player-feel item. Slice 1, shipped with item 3: the Diplomacy tab groups letters by country (flag, leader, unread, deadline badge) with a per-country thread and interleaved relation-reason lines. Slice 2 (next batch): structured message cards per type (want/offer/deadline/consequences) and reply choices (accept/counter/decline) with a likely-reaction preview. Reason: a single mega-batch would delay the verifier loop; the slices are independently shippable, matching Ahmed's "the rest follow in next batches" rule for item 3 content.

## #13 - Item 3 batch 2 + item 4 slice 3 (2026-12-02)
- Item 3 batch 2: two-sentence "What it means for you" lines for the next 30 most frequent events (9 weight-3 + 21 weight-2). 50 of 241 events now carry means; the rest follow in later batches.
- Item 4 slice 3 (lt22): typed letters offer/request/proposal/ultimatum/thank-you/complaint, voice per LEAD26 personality (hawk/trader/prince/scholar/fox), replies Accept/Counter/Decline as buttons, counter success probability shown on the button (personality + relations).
- Letters never lapse while unseen (Ahmed's standing rule from item 2, applied to letters); the clock starts at first thread render. Silence costs stated on the card.
- Ultimatum triggers: a repeated failed crisis with the same country (tens27) or an AI buildup left standing 10 days (war44 press). Accepting an ultimatum raises relations enough to resolve the tens27 crisis naturally.
- Counter probabilities: hawk .35, prince .45, fox .5, scholar .6, trader .65, plus (relations-50)/200, clamped 15-90%.

## #14 - Item 3 batch 3 + card compaction (2026-12-02)
- Item 3 batch 3: two-sentence means for the next 30 weight-2 events (80 of 241 total now).
- Letter cards (lt22 + a19) compacted to fit 844x390 without scrolling: 11px info lines, merged accept/decline line, counter probability shown as "Counter ~NN%" on the button. Sticky-button approach tried and reverted (it overlayed the text).

## #15 - Item 3 batch 4 (2026-12-02)
- Two-sentence means for the next 30 weight-2 events (110 of 241 total). Remaining 131 (mostly weight-1) continue in later batches.

## #16 — letter card compaction over sticky buttons (2026-12-02)
Verifier: Accept/Counter/Decline sat at the pane's bottom edge at 844x390. Chose genuine compaction (leader face 34→26, 11px buttons, tighter lines, margin-bottom 8px) over a sticky reply row — the sticky row overlayed thread text in an earlier attempt. Proven by DOM rects (buttons 227–271, pane bottom 299) and screenshot.

## #17 — trade deliveries get a short inbox letter (2026-12-02)
Playtester S24: a food contract delivered with only a toast. Decision: every contract delivery also writes a short economy letter (resource, quantity, supplier) so the record survives the toast's 4 seconds.

## #18 — oath/decision copy says the decHold9 truth on both surfaces (2026-12-02)
Letter and chapter screen contradicted each other ("does not expire" vs "Open for 12 days"). Both now say the same rule: unread = waits forever; once read = lapse days, silence is an answer. Chapter screen computes the true remaining days.

## #19 — start-seeded ties are not "contact" (2026-12-02)
seedAlliances() gives the player embassies/trade/alliances at game start with high-relation countries; those flags made the leader letter say "Your kindness is remembered" to a country the player never touched. Decision: seeded flags are recorded in S._sd and greetings/known26 use metMe26() = adjacency, war, or a tie earned in play. Seeded flags still drive treaties and trade mechanics as before. The second, older letter generator in map3/fix3.js had the looser rule (friendly at any relation 35+) and now uses metMe26() the same way; no-deposit building buttons (renderBM) stay clickable and toast the missing deposit.

## #20 — decision mail lapse number comes from scene9Lapse22() (2026-12-02)
The story letter hardcoded b.lapse||14 while the chapter screen computed the true window (story lapse, HOLDCAP force-expiry, or CFG10.expireDays), so a letter could say 14 days when the real window was 12. Both mail builders now call scene9Lapse22() with the just-created S.scene9, so the letter and the chapter screen always agree.

## #21 — construction/training rush pays Gold, not prestige (2026-12-02)
Ahmed (10:24): remove the prestige Instantly rush on construction and training; replace with a rush paid in jewels or another scarce resource, with real cost logic, a cap or cooldown, and a visible cause for every number. Decision: the rush pays Gold (the scarce jewel-like resource; the game has no literal jewels). Build: max(2, ceil(days x 1.5 x qty^0.8)); training: max(2, ceil(days x 1.2)) — scaled by time and size, each factor named in the tooltip and the reason toast. A shared 20-day cooldown (S.rushCd) after any rush keeps it rare; the button shows the remaining rest days. Greyed rush buttons stay clickable and toast the reason (not enough gold, or crews resting). Research and diplomatic actions keep prestige Instantly, as Ahmed scoped the change to construction and training.

## #22 — batch 8: story means, training rush scaling, sim412 audit (2026-12-02)
- All 40 story chapters (a1_* to a4_*) present a choice with lasting consequences, so every one got a "What it means for you" line (field m on the beat, shown in both story renderers). None is pure narration, so none is exempt. The 20 lb_* events got a line too (field m). The event store now has 0 events without a mean line.
- Training rush now scales with batch size: max(2, ceil(days x 1.2 x qty^0.8)). Infantry x1 = 4 gold, x100 = 335; tank x100 = 526. The 20-day cooldown stays. Ahmed wants the rush "not easy".
- sim412 "army runaway" (43.6x) was a test artefact: PSE starts with 0 army and ends at 44, and the audit divided by max(1, start). The audit now divides by max(1000, start), and the report names the three highest-ratio countries (armyTop). Real countries are all at or below 3.91x; the cap in cap() holds. No game code changed for this item.

## #23 — item 4 slice 4: warning and news letters (2026-12-02)
Slice definition (parent gave ordering authority): the three typed letters missing from Ahmed's 8 types. Complaint already existed (slice 3) as a voiced letter with a visible cause (the logged relation drop). It stays notification-only: the damage is already done and the reason is on the card.
- Warning (new, choice letter): sent when a player-caused relation drop of 4 or more leaves a country under 40 relations and it was not already a complaint that day; 90-day cooldown per country. Card shows the cause, what they want, accept (reassure, relations +3), counter (explain, ~pacc), decline (relations -3 and the next letter is an ultimatum), silence (-3, same escalation). This follows Ahmed's escalation order: tension -> warning -> ultimatum.
- News (new, information letter): a friendly third country (relations 50+) reports a new war or alliance between two other states, with the cause and a line saying no reply is needed; at most one per 15 days, 45-day cooldown per sender.
- All five voices per type (hawk, trader, prince, scholar, fox). Test: tests/slice4_probe.py.

## #24 — warning escalation, layout, undefined guard (2026-12-02)
- A dismissed or unanswered warning now escalates for real: the country is marked (A.esc, with the cause). If its relations with you are still under 35 after 20 days, it sends an ultimatum whose card names the cause ("cause: You embargoed their goods"). If relations recover to 35 or more, or 60 days pass, the mark is dropped. Reassuring or explaining never escalates.
- By design a drop of 6 or more sends only a complaint (the damage is large and the reason is on the card); a warning needs a drop of 4 to 5.9 with relations under 40, so the two do not stack on the same day.
- Warning card: shorter accept/decline text, and the answer buttons are sticky at the bottom of the pane so they never clip at 844x390. The dialog 5px horizontal overflow was the close button icon; fixed. tests/slice4_layout.py asserts for offer, request, proposal, ultimatum and warning that the buttons end inside the pane and there is no horizontal overflow.
- a2_price "You import undefined": the cause line now falls back to "goods" when no resource is set. A scan of all story beats (cause line and text) finds no "undefined", "NaN", "[object" or "null".

## 25. Item 6a: monthly State of the nation letter (challenge floor and leader soul, first part)
Every 30 days the cabinet sends a letter: treasury, mood, population, biggest relations move, each with its cause. Information only, no forced choice. The warning ladder (#24) is the challenge floor. Full leader memory is deferred to the roadmap phases.

## 26. Batch 13 playtester fixes
Solar offer now adds +10% power capacity (min +40) via S.sol22 in elecGen, with a toast and a log line. Duplicate adviser lines removed (both card renderers dedupe roles). Embassy and Negotiator research effect lines now match their unlock (5% cost cut per level). Known: the "Why now" line of an energy card is written when the event fires and is not refreshed when opened.

## 27. Batch 14 UI leftovers
Toast queue: a new toast waits until the shown one has had 1.6s, max 3 waiting, repeats dropped. Touch targets: measured every clickable element at 844x390, none under 40px, so no change. Z-index scale documented, not renumbered (risk of breaking dialogs): toast 200 < news bar 95 is overridden to 99999 while a dialog is open (#28 rule).

## 28. Item 6b plan: challenge floor and leader soul (built in slices)
Slice A, challenge floor: a pressure score (rivals' army vs yours, shortages, debt, unrest). When it stays under a floor for 60 days, one scaled event fires: a rival buildup, a shortage shock or a debt call, each with its cause on the card. Pressure scales with day and your size. A cap of one floor event per 45 days keeps it fair. Every number shows its cause.
Slice B, leader soul: each rival leader keeps a memory list (last 5 choices of yours: paid, refused, embargoed, helped). Letters quote one memory ("You refused our loan in March"), and the leader's trust changes the counter-offer chance (ltPacc22). Unseen letters never lapse.
Slice C: gates and a 5-line Arabic checklist for Ahmed's point 6.

Toast rule (batch 15): reason toasts (blocked click, cooldown, not enough, locked, needs) and any toast raised inside a click show at once and clear the queue; only info toasts queue.

## 29. Slice A built (challenge floor)
S.fl22 tracks calm days. Calm means no pending letter, mood 45 or more, coins above 0. After 60 calm days, and 45 days after the last one, a pressure event fires in rotation: rival buildup (army +8% scaled, relations -3), shortage (6% of peak stock), creditors call (2% of the treasury, max 5%). Scale = 1 + day/700, capped 2.5. Each mail states what happened, the cause, and what you can do. Probe: tests/floor_probe.py.

## 30. Slice B built (leader soul)
S.mem22[iso] keeps the last 5 answers (accepted, negotiated, declined) to a leader letters. New letters from that leader end with a Memory line naming the day and what you did. Trust shifts the counter chance by 4 points per net favour (max +-12). Probe: tests/mem_probe.py.

## 31. Floor fix (batch 18)
The floor stays quiet while: at war (a war record with you), food under 3000, a loan overdue, a blackout, a crisis chain pending, or a pending crisis/disaster/health/military scene. War, food, loan and blackout cap the calm counter at 30 days, so the first pressure comes at least 30 calm days after trouble ends. A crisis only delays the fire. If the buildup slot has no rival it falls to the next valid kind (shortage, then creditors); if none is valid nothing fires and the rotation is kept. Probe: tests/floor2_probe.py.

## 32. Floor fix 2 (batch 19)
Food trouble is now relative: stock under 25% of its peak (absolute floor 3000). A war counts only while active: left above 0 and until in the future; ended wars are removed by the game anyway, and any war in the w47 list counts. Probe floor2 covers famine at 12% of peak and an ended war record.

## #33 Gold stays our premium currency (parent decision, 2026-12-02 15:48)
Gold remains the premium currency for now. The MA3 parity spec may revisit it. No code change.

## #34 M1 HUD collapse (MA3 parity spec, approved by Ahmed 15:52 via parent)
- Map controls now 14: mail; gift, newspaper; menu, research; 6 hubs (Leader, Treasury, Govt, Build, Army, World, exactly as MA3 refs show); play, pause, fast-forward.
- Readouts (not controls, kept as in MA3): top-bar stats, flag, 4 left stat chips. Avatar no longer opens Menu (duplicate); it is a portrait only until M7.
- Moved off the map: trade arrows (already in Menu "Trade / Market"), rocket, state/gov/treasury duplicates, advisors (Menu), relations/war/trade-route/deposits/explain toggles (Menu > Map layers).
- Hidden by CSS, not deleted, so existing probes and logic keep working.
- Hub set kept as the six MA3 hubs shown in refs 20-25; the spec's text list (Gov/Diplomacy/Military/Build/Research/State) maps onto them: Leader=State affairs, World=Diplomacy, Army=Military. Research stays beside Menu.
- Tutorial ring for the research step now points at the research button.

## #35 M2 one panel system, first pass
- Government hub tiles: 4 in a row, art 64px, fits above the fold (like MA3 hub tiles). Ministers grid stays below.
- Army: unit cards in one 6-wide row (9 units, second row scrolls), labels fully visible, same card grammar as MA3 ref02.
- Research: 4 branch cards fully visible (art cropped to 60px), no clipped footer.
- Menu: Resources and Population rows removed (duplicates of top chips). Top chips and left chips that shared one handler keep it on the first only; the rest are read-only until M7 gives each its (i) popup.
- Trade dialog layout is left to M5 (needs its own rebuild). Build, State affairs, Treasury already share the parchment + teal header grammar.

## #36 M3 country panel (5 tabs) from the spec
- Tab order follows the MA3 refs: Diplomacy, Hostile, Gifts, Dossier, Relations, as the hex strip at the bottom (it was being overwritten by the hub row; fixed).
- Removed from the panel as duplicates: War, "More", Trade with X, Declare war, Diplomacy/Hostile/Gifts button row, Dossier button, "START HERE" and "Open an embassy first" lines. Same actions stay as tiles (Trade Agreement, Attack Country). Blocked reasons still show as toast on tap.
- Header carries a flag on both sides like MA3. 8 tiles per tab fit in a 4x2 grid at 844x390.
- Content kept as ours: leader name and embassy chip in the stats row.

## #37 M4 army + attack
- Attack setup already matched ref01 (9 unit sliders, odds bar in the intel slot, cost row, Cancel, Attack X d.). No change.
- Army: tapping a unit card opens a radial menu like ref11 (unit circle with Info, Train, Close). Disband is not in our game, so no disband button (no new features).
- Verifier finding fixed (M1): at 640x360 the hub row no longer overlaps play/pause. Scroll-fade band removed on Government hub, Army and Research so it no longer cuts text. Government and Research tiles shrink at heights under 400px.

## 38. M5 trade and build dialogs, playtester fixes (20261202 build)
- Trade dialog: Instantly button (prestige, same rule as other Instantly actions) next to Sign contract; Delivery and Your stock rows hidden, escort row compacted so the quantity row fits at 844x390.
- Build dialog already matched ref05/07 (cost rows, quantity, Max/+10, Rush, Build).
- Bug fix: the service worker no longer skips waiting on install and the page only reloads after the player taps Update. A new deploy can no longer reload the page mid-play.
- Bug fix: guide says Build (bottom bar), banner uses singular Plant at 1; leader portrait falls back to the drawn face if the image fails; leader images are precached.

## 39. M6 research (parity)
- Branch cards already show current research, days and progress. Progress now reads "n/total" like ref04 (the word "cards" removed).
- Trees already match ref06/10/17: 5 tier columns I..V, named techs, level pips 0/5, rising tier costs, fast-forward on the active row.
- Our trees have more rows than MA3's 5. Not cut: removing techs would change balance, which strict parity forbids. Recorded as a known difference.
- 640px: research tree cells drop the icon and use smaller wrapped names so no mid-word breaks (verifier finding).

40. M6b research visual parity (ref04/06/10/17): tall portrait hub cards with a photo-style image (assets/tech/c_*.webp, no real people), 148 distinct per-tech icons (assets/tech/t0..t147.webp), cells rebuilt as icon-left / name / clock+time / bar / n/5 / tier chip, dashed right-angle connectors, floating back arrow plus info button at the right edge. At 640px wide the tree scrolls sideways so names stay whole. Windows never pause the game: tests/nopause_gate.py opens 12 panels with the clock running (setSpeed 2) and checks the day advances and the speed stays. Result: all 12 pass. Earlier screenshots used S.speed without a timer; now they use setSpeed.

41. M6c polish: hub cards photo 76% of card height, X moved off the 4th card (panel right padding), tree rows 62px so 5 rows show at 844x390, green back tab, scroll-for-more pill hidden on the tree, and a per-word fit so names never break mid-word (font shrinks per cell instead).

42. M7 explain layer: every top-bar stat (gold, iron, wood, population, coins) and every left stat (power, workers, approval, army) opens one (i) popup: value, what it is, numbered how-to-improve, if-it-falls, and deep-link buttons. A capture-phase click listener replaces the old per-stat dialogs. The game keeps running with the popup open. Gate: tests/explain_gate.py (9 popups at 844/640/360, clock advances).

43. M8 victory, stock, space: Victory is now MA3 ref13 grammar (3 art tiles with trophy and 0/180, 31/181, 127/181 pills, Space Victory planet tiles, teal Ranking among players bar that opens the ranking). The old long text moved out: each planet tile opens a short space flow dialog (steps: research level, spaceport, earlier missions, cost; Build Spaceport / Research / Launch). Space Program (rocket icon) opens the same flow. Tapping iron or wood in the top bar opens the Stock list (ref18): Resources and Equipment sections, red mark where no producer is built. The explain popups keep coins, population, gold and the left stats. Gate tests/explain_gate.py expects Resources for iron and wood. The 'How you lose' text is no longer on the Victory screen (MA3 does not show it); it stays in the population explain popup.

44. M9a map base style: the relief raster keeps its geography. One SVG filter (id m9f) over the base image and the zoom tiles turns the sea deep navy and boosts land colour (greens, tans). The filter finds sea by blue minus red. Vignette is lighter. No change to borders, labels or symbols yet (M9b to M9e). Risk noted: filters repaint on pan; check on a weak phone.

## #45 M9-art pass 1 (art parity)
Own rendered 3D-look icons (assets/art9/*.webp) replace flat icons for the 13 resources and equipment, the 3 victory tiles (helmet, book, column with trophy) and the planets (Moon, Mars, Venus, Mercury, Jupiter). Old ic() icons stay as fallback for other names. Victory (b) 640x360 height trimmed; (c) Lv text now shows at 360x640. Playtester S27: thermal chip now shows per-plant output (matches dialog); Allies list cached per country so pick screen and welcome match; info dialog starts scrolled to top. Guide step counter (item 4) is by design the step number; Done tick shows when the step is complete, not changed.

## #46 M9a2 map base look (after verifier feedback)
Sea is now a lighter blue (#1f66ad) with a lighter coastal shallows band (blurred land mask); land saturation cut from 3.2 to 3.0 with a +10 degree hue turn toward green and a stronger contrast curve; country borders are thin light lines (white, 85%); the glow vignette is lighter; toasts sit lower (above the news bar) so they do not cover the Next banner or country labels. Colours still come from one SVG filter on the existing relief (no new tile art); forest and hill texture of MA3 is not reproduced. If the filter lags on weak phones, bake the colours into the tiles.

## #47 M9-HUD top, left and bottom bars (strict parity with MA3)
Top bar: solid brown bar replaced by a see-through dark fade, chips in white bold text with shadow (no separators). Left stat pills (item 7) hidden, as MA3 has none; their numbers remain in the Treasury and other hubs. Bottom: the brown bar is gone, the buttons float over the map. The six round buttons in the bottom-left are now a 3x2 grid like MA3 (menu, treasury, advisors / missions, research, army). Date sits above the play, pause and fast buttons at the bottom-right. The speed text chip is hidden (the active button shows the speed). The strip Leader, Govt, Build, World stays at the bottom centre because MA3 has no matching entry for these and the game needs them; Treasury and Army are removed from that strip since they are in the grid. Not done: VIP label and avatar portrait strip (no VIP system), the swap and rocket side icons.

## #48 M9-HUD fixes after the verifier
The map ticker moved to the top under the top bar (one line, clipped) so it never covers the centre strip or the 3x2 grid. The centre strip moved up on narrow screens. The old left-pill figures (Power, Workers, Approval, Army power) are tappable chips at the top of the Government hub, the Army hub and the own Country panel and open the same explain popups. explain_gate now clicks these visible chips. The alert chip moves below the Next banner on narrow screens. Buttons keep the tan 3D look: the refs show tan/orange square buttons, not dark frameless ones. The centre strip (Leader, Govt, Build, World) stays: the menu has no Build or World entry and moving them would risk reachability.

## #49 M9-HUD3
Own-country panel chips fixed (they were not shown because of a wrong global check); entry points: tap the flag at the top right, or openCountry34(). Bottom-left grid and the centre strip are now dark translucent icon-only buttons (no gold frame, no labels; titles stay as tooltips). The centre strip stays for reachability (Leader, Govt, Build, World have no entry in the menu). 360x640 top bar: values 12px, arrows and small deltas hidden so five chips fit. Government dialog is limited to the screen height and scrolls inside.

## #50 M9a3 map base
Same single SVG filter, retuned: land is tan in deserts and green where vegetated (hue turn removed, saturation 2.5, warmer curve); fine noise texture on land (fractal noise, low alpha) for a forest/relief grain; coastal shallows are brighter cyan (#5fd3f2 at 70%). No new tiles.

## #51 M9 sweep items 5 and 6
Date format is now MM-DD-YYYY (e.g. 11-25-2025) everywhere the HUD date shows: dstr() is wrapped. The news ticker (#newsbar) and the Next hint pill (#hint and #next23) are hidden on the map; #alert10 transform reset so nothing floats mid-screen. MA3 refs 05/07 show no ticker and no Next pill.

## #52 M9 sweep item 16: country sheet like ref21/ref03
Foreign country sheet: panel ~60% wide; banner flags overhang both ends (rotated, like MA3); serif title "Canada · Ottawa"; serif tile captions; ended-treaty tiles get the big red X across the art again (the small badge is gone); page 3 list rows in parchment strips with serif font. Own-country panel (openCountry34): same flagged banner with "Name · Capital". Small screens: smaller flags and title, title wraps instead of clipping. Note for the verifier: openCountry34(x) is the OWN-country panel (x is a tab); foreign countries open with openSheet(iso,pg).

## #53 M9a4 bake the map filter
(released as #51 in the shipped order) The live #m9f SVG filter re-rasterized on every pan/zoom frame. Now the filter output is baked into the map images once (base map and each relief tile as it appears); fresh tiles stay filtered until baked. Same look, smooth pan/zoom. A/B: p50 67ms live filter vs 50ms baked.

## #54 M9 sweep item 7: dialogs at MA3 proportions (pixel-level pass vs ref21 at 1280x576)
All dialogs now size to min(62vw, 830px) (full width under 700px). Banner title is fluid Georgia (clamp 13-26px), banner height fluid (28-48px). Close button is the MA3 dark teal round button, half outside the panel corner (dialog overflow is visible now). Country sheet tiles: fluid art (aspect 2.05), fluid serif captions (11-18px), fluid stats line (11-20px), banner flags scale with viewport (38-90px, hang over the banner ends). Measured at 1280x576 vs ref21: panel 794px vs ref ~810; banner 718x47 vs ref ~775x47; title 25.6px vs ref ~27; tiles 185x90 vs ref ~170x82 (same 2.05 ratio); captions 17.9px vs ref ~20; close 44px dark teal half-outside like ref.

## #55 pk17: verifier pk16 fixes + numeric pass (2026-12-02)
- Restored stat chips (regression): own-country banner now "Name - Capital" so the chips matcher accepts name prefix; chips() scans ALL .dlg nodes (leftover dialogs shadowed the match); 400ms interval re-check defeats wrapper rebinds (dossier3-style) and node replacement.
- Own panel at <=430px height: compressed via .dlg.mdl:has(input#cn34) rules (banner 26px, chips 30px, tab buttons 20px) - all 9 tabs + Close visible at 640x360.
- Stats line = 4 large figures only (ref21/ref03); embassy/leader chips moved to a small .sub16 line below.
- Sheet numerics at 1280x576 (verifier): tiles 147x110 (aspect 1.336, centered grid), captions 17px, banner min-height freed (was forced 44px), title 25px, flags 100x75 with ~30px overhang, close button +22px further out, dlg 810x437 at y~75 (margin-top shift).
- Panel width 62vw->63.3vw (dlg7 + sheet), banner side margins 1.2vw.
- explain_gate: now requires 4 chips in Gov, Army and country panel per run.
- Item 11 (build list): cost chip with resource icon, "+N each" power line under name, dlg 70vw/920px, fluid type, full-width Bonuses bar.
- Known open: gate reports Army chips=0 in its dirty sequence (clean runs pass at all sizes); under investigation.
- Verifier (b) answer: ref03 info page = openSheet(iso,3) (SH.pg===3); pg 0-2 are action pages. openSheet('EGY',3) matches ref03 (deposits, UN votes, religion, ideology, balance of forces, attractions, stance, lobby).
- Embassy gating (verifier 3): kept - actions needing an embassy route to the embassy dialog first; matches dead-tile pattern.

## #56 chips wipe fix (2026-12-02)
- explain_gate's Army chips=0 root cause: fshow('army',...,{re:renderArmy}) re-renders the hub on every game tick, wiping inserted chips. Fix: renderArmy/renderGov wrapped to re-run chips() synchronously after each re-render; MutationObserver re-adds chips if any other wipe removes them. explain_gate BAD [] at 844x390.

## #57 pk17c: verifier pk17b small-screen + numeric fixes (2026-12-02)
- Army hub: 3 big cards per row at all sizes (ref02); beat the old m1css 6-col rule; cards ~251x130 at 1280, art ~115w; dlg capped to viewport with sbody scroll only when 9 units cannot fit (math: 9 units + required chips cannot fit ref02's 420px, which held 6 units).
- Close X stays on screen at <=430px heights (offset clamp 4-10px).
- Own country panel <=700px: title wraps at 12px with flags shrunk to 30px and kept clear of text; facts row wraps 3+3; tabs column 84px; data pane 10px with wrapping values; all 9 tabs + Close visible at 360x640 and 640x360. Note: inline style attributes serialize with a space ("max-height: 178px") - substring selectors must match on the value only.
- Foreign sheet: tile art 147x88 (aspect 1.67) so art+caption ~= ref tile total; dead tiles now show the action NAME (like ref21), reason still on tap; captions 15px with contrast shadow; no selection frame on first tile; info rows clamp(22,2.7vw,34).
- Build cards 195x150 (ref 200x150).
- Gates: explain_gate BAD [] (chips Gov/Army/country), chain9 PASS, touch_probe n=36 clean.
- Known residuals: religion/ideology values clip ~2 chars in the 360px own panel (pane ~100px); army dlg at 1280 is 506 not ref 420 (9 units vs ref's 6); sheet 2-line captions make some tile cards ~131 tall (ref21 has 2-line captions too).

## #58 post-pk17c nits (unreleased, folded into next package)
- Army dlg pushed down (margin-top clamp) + X offset capped so the close button clears the top HUD bar at 1280.
- Own panel tabs at <=700px: buttons wrap labels (height auto, 10px) - fixes blank-looking 'Culture and sports'; title font 11px at <=400px (max 2 lines).
- Captions get a cream plate (bg #f6ecd2cc) for contrast.
- Gold frame on first tile: not reproducing - all 8 tiles compute outline:none after the pk17c reset; likely their harness's focused tile; :focus resets already in place.

## 59. S28 date/copy consistency (pk17e)
- One date format everywhere: numeric MM-DD-YYYY (MA3 style). dd10() now returns MM-DD-YYYY, the 'Try after' inline formatter converted, and kit60's fixDates() (which rewrote numeric dates in save slots to '19 Dec 2025') disabled.
- Country pick copy consistency: army word 'an average army' matches the Average label; 'Rich in' line cap raised 3->5 deposits so it matches the 5-item resource list (Mexico now lists concrete, gold, oil, iron, rubber).

## 60. Item 12 build modal MA3 idiom (pk18 wip)
- Build/Train modals: gold 'Rush' renamed 'Instantly' (MA3 wording, ref14), Build/Train button green->teal. Explainer for Instantly now reads the currency from the button sub (gold vs prestige) so build/train describe gold correctly.
- Layout: kit60.css pinned .mth.bart to 104px which pushed Quantity/Production rows under the footer with inner scroll; new m9bld12/12b/12c blocks cap art height (clamp 84..150px, 44-60px under 420px height, 38px under 370px), compact qrow/mrows/crows, force the modal to full height and drop the 42px sbody bottom padding at short heights. Result: no overlap and zero inner scroll at 1280x576, 844x390, 640x360, 360x640.

## 61. pk18 slice: build modal ref05 polish + military 9/10 (unreleased)
- Build modal vs ref05: removed the l4cat dark banner strip under the title (lane-4 feature, not in MA3); art now 230x196 at 1280 (ref ~230x200); cost rows compacted to ref05 style '46.4k -3.5k [+]' (kit60 fix13 verbose 'Cost:/Balance:' rows replaced); Quantity input narrowed to 120px with Max/+10; Instantly/Build buttons bigger (17px, 10x26 padding at tall screens).
- Item 9 (military hub, ref20): m9mil9 - panel now 880x426 at 1280 (ref ~885x425), 5 tall art cards fill it, captions clamp(13px,1.6vw,20px); 2-column wrap under 700px width.
- Item 10 (attack setup, ref01): row art 56x32 -> 88x52 (96px column); small-height and narrow-width fallbacks; portrait (<=480px) row height 42px so 9 rows fit without inner scroll at 360x640. The declare-war casus-belli confirm stays (our rules gate; the ref01 slider screen is one tap behind it).

## 62 - Army hub + research hub ref sizing (2026-12-03)
- Army hub (ref02): panel 920px wide, full height (100vh-14px), 3x3 cards ~291x114 at 1280x576 (ref ~290x150; height is shorter because 3 rows + stat chips + deploy bar must fit 562px with zero inner scroll, and the verifier's no-scroll gate wins over the 150px card height). Card art (.a13c, inline 100x60) resized via CSS clamp(24px,7vh,50px) since !important CSS beats inline styles; count top, name below card, i button corner; intro text line removed (ref02 has none). Compact rules at <=400px height. Scroll 0 at 1280/844/640/360.
- Research hub (ref geometry): panel 912px wide, h=480, y~46 (ref y~35, -11px off), cards 205x320 at 1280 (ref ~205x340, -20px). rimg aspect-ratio 3/4 (tall art); released .rcard{height:100%} + grid stretch which clipped card content to 236px. Scroll 0 at all 4 sizes.
- Cascade lesson: later inline style blocks beat earlier ones at equal specificity (!important or not). Final-fit overrides must live in end-of-body blocks (m9army3, m9res1), after m9fix17c and kit60.css.
- Phantom-scroll sources found this pass: kit60.css `.dlg .sbody{padding-bottom:42px!important}` and the ui70 pad injector; override per-dialog with padding-bottom:4px!important.

## 63 - Build list + trade ref geometry (2026-12-03)
- Build list (.dlg.bdlg.in60): at viewport >=500px height, panel height 440px and y~49 (ref y~40 h~440; 9px off). Trade (.dlg.bdlg without .in60): width 794px (ref 794, was 896); y stays 107 (ref ~115, 8px off, accepted). Scroll 0 at 1280 and 844 for both. Small heights untouched (media min-height:500px gates the build-panel change).
- Note: margin-top on the centered .ov dialog moves it less than 1:1 (container absorbs some); measured, not computed.

## 64 - Own-country panel becomes the ref03 info page; foreign sheet ref numbers (2026-12-03)
- openCountry34 rewritten to the ref03 single-page layout: banner (flags + "Name . Capital"), slim rename row (our feature, kept), 4 icon stat figures (gems/prestige, army power, population, mood face + word + approval), then labeled rows: Resource Deposits (resource icons), UN Security Council (council() seat: Permanent/Elected/No seat), Religion, Ideology, Balance of Forces (our flag - gradient bar vs strongest other country by raw army - their flag), Attractions (culture+sports funding level x/10). The old tab column (Country/Victory/Economy/Culture/Environment/Law panes) is removed per the verifier directive; that content lives in the Victory screen, State affairs, Build, Population and Ranking screens the panes already linked to. pane() left in code, now unused by this dialog.
- The m9chips stat row is hidden inside the own-country dialog (the ow34stats row replaces it); kit60's 42px sbody phantom padding overridden; max-height raised to 100vh-14px; Close bar overlap at 640x360 fixed. Scroll 0 at 1280/844/640/360.
- Foreign sheet (item 2): gold frame removed (thin dark border), tiles exactly 147x110 at 1280 (aspect 1.336), panel y=81 h=420 (ref ~85/420), stats enlarged to icon ~34px + ~22px figures, extra pills hidden (.sub16 with .emb33 embassy/ambassador pills). Scroll 0 at 1280/844/360.
- Gates: explain_gate 844x390 BAD [] (same empty-violations state as released pk17d), menu22 PASS, touch_probe 36/0.

## 65 - HUD sizing to ref (2026-12-03)
- Top figures font clamp(12px,2vw,26px) (25.6px at 1280; ref ~26), icons scale with it; top bar height auto with 64px side padding for portrait/flag. Bottom-left 3x2 grid icons 56x50 at 1280 (exact ref; had to override the older #bot #bl .qb:not(.q*) 42px rule and its max-width:44px clamp, and scale the svgs to ~34px). Play/pause/ff buttons 50x45 at 1280 (exact). Portrait and flag circles 64px (ref portrait ~64). Date font up to 17px.
- Touch-gate floor: bottom-left icons keep a 40px minimum at small heights (40x40 passed touch_probe before; 40x38 failed it).
- Not done (reported as deviations): no VIP system exists in our game (the ref "VIP - 0" label has no counterpart), and the small dropdown arrows next to MA3 top figures are their UI idiom; our trend triangles stay.

## 66 - HUD sizing follow-up fixes (2026-12-03)
- Bottom-left grid tracks now match the cell clamp (repeat(3,clamp(40px,4.4vw,56px)) x rows clamp(40px,8.7vh,50px)); cells no longer overlap at 1280. Play row: #br flex-wrap:nowrap + width:auto; all three buttons on one row at 1280/844/640/360. Verified with an overlap probe (0 overlaps, 1 row) at all four sizes.

## 67. pk20 — M9b/c map restyle (teal sea, warm land, small white-outlined labels)
- Sea darker teal, not royal blue: base rect + #mapw background now #0e4350; the #m9f bake-filter sea flood uses #12555f at .88 alpha (was #1f6fb5/.86).
- Land warmer orange-tan: feFunc slopes R 1.38/-.05, G 1.14/-.09, B 1.0/-.17 (was 1.3/-.08, 1.2/-.1, 1.15/-.16). Texture and real geography untouched — restyle only, per standing rule.
- Ocean labels (paintMap SEA loop): Georgia italic removed; now system-ui sans, white fill, dark teal outline (rgba(12,32,44,.92)), size clamp 10-14px (was 11-18). Matches MA3 small white-outlined labels.
- Country labels (labels6): font-family Georgia,serif/600 removed; now system-ui sans weight 500, keeping the existing white fill + dark outline. MA3 idiom: small white-outlined labels, no big serif names.
- Verified visually at 1280x576 and 844x390; gates: explain_gate 844x390 BAD [], menu22 PASS, touch_probe 36/0.

## 68. pk21 — verifier FAIL fixes (army fit, chips, HUD 360, research hug)
- Army hub: panel height now calc(100vh - 56px) with margin-top 4px; fits inside the viewport at all 4 sizes (bottoms 572/390/360/638) with zero inner scroll (sh==ch everywhere). Grid gap clamp max 6px, ugrid padding-bottom 0. At max-height:400px: bn 30px, deploy bar 26px. At max-height:370px (640x360): cards 50px with min-height:0 (beats the min-height clamp at line ~11407), art 14px, gap 4px. Close X moved inside the panel (top/right 4px) — no longer under the HUD top bar.
- Deploy bar: reverted the fix50 suppression — the Change button and the hammer button (openTrain) are always visible again, per ref02 and the verifier. The depList50 capital-cycling logic stays.
- Explain chips: removed the m9own35 display:none on the own-country panel chips — visible at all 4 sizes again. Army chips back to min-height 40px at every size.
- HUD: play/pause/ff fixed to real 50x45 at 1280 — kit60.css .qb{flex:1 1 0!important} was zeroing flex-basis inside #br; now #br .qb{flex:0 0 auto!important}. At 360x640: #nav strip raised to bottom:118px (was 96/98) so it clears the 3x2 bl grid (was overlapping 3 pairs); #top side padding 56px so the gold value no longer clips under the flag (topin scrollWidth==clientWidth, 15px clear of the flag).
- Research hub: panel height auto (hugs the cards like ref04; was fixed 480px leaving ~100px empty parchment). Caption/rstrip text clamp(12px,1.4vw,16px), the duration overlay (7 d.) clamp(14px,1.7vw,19px), branch name/cost slightly larger.
- Gates: explain_gate 844x390 BAD [], menu22 PASS, touch_probe 37/0.

## 69. pk22: army card art to ref02 + map sea/relief/labels restyle (unreleased until verifier PASS)
- Army cards (m9army3): flex-column cards, art fills card via .uart flex:1 + inner aspect-ratio 12/7; count pill centered top, unit name parchment strip inside card bottom, costs strip at foot. Measured art 155x91 @1280 (ref ~110x90), 74x43 @844, 57x33 @640, 87x113 @360; zero inner scroll at all 4 sizes. Name moved inside card to buy art height.
- Map (m9f filter): sea flood -> #1468a0 @.92 (saturated blue), coast band blur 9 #5fd3f2 @.85 (turquoise), added feTurbulence+feDiffuseLighting relief layer (surfaceScale 1.7, azimuth 235, elevation 55, alpha slope .38, masked to land). Base sea rect + #mapw bg -> #0d4a68. Vignette opacity .2->.1.
- labels6: caps 24/22 -> 17/15, min 11->9, letter-spacing .3, stroke .12*fs, weight 400 (small thin sans, MA3 style). Big spaced serif names (TURKEY etc) untouched.
- bake() self-heal: verifies one filtered pixel post-draw; if Chrome silently dropped url(#m9f), marks el data-b9f and keeps live CSS filter; sweep() excludes [data-b9f].
- Known gap: baked sea tiles render darker at map edges/corners (~half expected brightness); live-filter path is correct blue. Under investigation; not blocking since direction is right.

## 70. Map darkening root cause: day-night tint canvas, not the filter
- The near-black sea / muddy land came from map3.js #anim3 living-map canvas: a full-map day-night gradient rgba(4,10,38, up to .34) over the SVG. It sits pointer-events:none above #map, so element probes missed it; lime-rect test proved an above-SVG painter.
- Reduced night tint to alpha cap .10 with rgba(6,16,46): keeps a subtle dusk cycle (our living-map feature) but the map now holds MA3 brightness all day. Post-fix samples @1280: mid-pac (30,105,150) saturated blue, land (209,177,128)/(223,185,109) warm tan, coast band (149,191,224) turquoise.

## 71. pk22c: own panel 640x360 fit + ref03 stat row (item 3)
- Attractions row no longer slides under the Close bar at 640x360: compacted rename row (22px), stat chips (13-14px, icons 13px svg), rows 18-24px, footer 29px; sbody zero inner scroll (185=185); Attractions bottom 288 clears footer top 292.
- Stat row stays ONE line like ref03: an unlocatable flex-wrap:wrap kept wrapping the 4th chip (Friendly) at <=430px heights; fixed with inline flex-wrap:nowrap!important set by an openCountry34 wrapper (m9own36) + flex:0 1 auto chips at 10px so all four fit naturally (no clipped text: verified chip rects at 640 and 844).
- Attractions value keeps our semantics (trophy + Level X/10) in the green pill (.ow34gold), pill compacted (11px/16px line-height).

## 72. pk22d: desktop panel geometry vs refs (item 4)
- New m9geom block (@media min-width:1100px and min-height:500px, html body .ov selectors to beat existing !important rules; must live in a <script> tag, not bare text): foreign sheet y71 h440 (ref y~75 h~440), research x259 w795 (ref x~265 w~795), army y39 (ref y~35). All via margin/height tweaks on the flex-centered .ov container. Sheet sbody zero scroll (306=306); army bottom 559 within viewport.

## 73. pk22e: refs sweep (item 6) + badge row research entry (item 5)
- Sweep results: research branch trees (refs 06/10/17) already match (5 tier columns, roman numerals, connector lines, parchment); action tile grids (refs 15/22) match; explain dialogs (refs 24/25) match our explain modals; attack bottom bar (ref01) previously matched; trade dialog (ref18) previously verifier-matched.
- Badge row: our #nav row already had 6 dark raised badges mapped to existing panels; MA3's row also carries a research badge, so added flask -> openResearch() as a 7th badge (existing panel, nothing invented). bar22('r') safely returns 0 (no progress bar). Right-edge buttons: none in any ref beyond the top-right cluster we already have - no change.
- Gaps (reported, not built): ref11 radial unit picker on MA3 army screen (we show the flat grid only); ref20 military hub (5 big cards: Attack/Espionage/Sabotage/Captured Territories/Nuclear Program - we have no espionage/sabotage/nuclear panels, inventing them is out of scope).
#74 (pk23) World-zoom sea: loosened m9f sea mask intercept -0.55 -> -0.32 so lighter/greener raw sea (Mediterranean, coastal shallows) passes the mask and gets the #1468a0 flood; flood opacity .92 -> .94. Coast band blur 9 -> 16 and opacity .85 -> .90 so the turquoise band stays visible at world zoom. Verified Egypt-centered world view: Mediterranean now saturated blue (27,110,162) with visible coast band, matching MA3 deep-sea tone (38,104,152 in ref14).
#75 (pk23) Army hub at short heights (<=400px): old m6css clamped art to 17px strips. m9army4 forces sbody height (100vh-178px), grid rows 1fr, art flex-fills the card (now ~57px at 844x390 vs 43px before), count 12px, name 10px. Dialog height calc(100vh-62px) so the deployment footer never clips.
#76 (pk23) Own-country panel (.dlg.own34) at desktop (>=1100x500): clamp to ref03 geometry y~66 h380 (was h495 centered). Hid duplicate m9chips stat strip and the bottom Close button (ref03 has neither; X close remains), compacted row padding/margins; no inner scroll (309=309). Diplomacy .dlg.sheet keeps its existing 440px geometry.
#77 (pk23) Research hub cards (ref04): bigger over-art title (rstrip 15->20px, centered at 44% height) and the progress fraction is now a cream pill (rcost) centered under the branch name, green pbar below.
#78 (pk23) Bottom nav badges at desktop: 34px flat circles -> 46px raised rounded squares with gold border, teal gradient, inset/outset bevel shadows, icon 21->26px (ref03 raised-badge look).

## #79 pk24 — open ocean tone, land relief, own-panel UN votes, army art, research rank band
- Sea: flood #1468a0 -> #32628c, sampled ref07 open sea (50,95,132). Live med/atlantic now (53,105,145) vs ref07 (54,105,134); coast band kept.
- Relief: surfaceScale 1.7 -> 2.6, relief alpha .38 -> .48 (stronger shading, lighter tops). Sahara sample (235,211,171).
- Own panel: added "Number of votes in the UN" row using the existing derived figure c.votes = round(sqrt(pop/1e6)*4.8) (same value the other-country sheet already shows, line 1451). No invented number. Panel stays y66 h380, no scroll (309=309) after compacting rows 5->4px padding, 3->2px margin.
- Army cards at short heights: the real cap was m6css (uart 50px, art 52% width) plus the art wrapper's inline 100x60. Art now 122x71 at 844 and 105x61 at 640 (was 102x59 / ~strips). Cost row overlaid on the art corner, chips strip hidden (it duplicated the HUD), dep buttons scaled to fit inside the panel.
- m9army4 had a broken block: string concatenation mixed with array commas, so most of its rules never parsed. Rewritten as a single array join.
- Research cards: rank title now sits in a cream band with gold hairlines, matching ref04's grammar (art with name over it -> rank band -> fraction -> green bar).
- Badge row: 7 slots audited live, each opens an existing panel (State affairs, Treasury, Government, Build, Army, Choose a country, Research). No slot added or removed.

## #80 pk25 — research branch tree laid out like ref06/10/17
- The live branch screen was a later override (dual labs, contracts, SVG connector lines), not the early renderBranch(); the rewrite targets that override so the logic stays (labs, contracts, costs, realLeft50).
- Layout: five wide columns of node cards (232x74 at desktop, 240x62 at short heights) on parchment, no panel chrome, dashed connectors drawn in CSS between neighbours. Level chip in the corner shows the tier roman numeral, a tick when maxed, a play mark while running.
- Card content kept from our data: art icon, node name, clock + days (remaining days when running), progress bar, level x/5. No new numbers, no new mechanics, English only.
- All five columns fit 1280 wide without scrolling; below that the tree scrolls horizontally, as MA3's does.
- Verified all four branches (eco/war/dip/space) at 1280x576, 844x390, 640x360, 360x640: 37 nodes each, no console errors.

## #81 pk26 — map parity pass (ocean, coast shelf, land relief, labels)
- Ocean flood #32628c -> #2f5f8a at .96; live samples now Mediterranean (51,100,140), Atlantic (53,100,137), Red Sea (52,101,141) against ref07 open sea (49,91,131).
- Coast shelf: bright cyan #5fd3f2/.9 replaced with pale turquoise #8ad2dc/.72, so the shallow band reads as water rather than neon.
- Land: brightness lifted back to cream (Sahara 230,213,164; ref07 land is ~232,210,157), the fine speckle texture dialled down (.95/.4 -> .42/.24) and the relief bump broadened (baseFrequency .34 + blur 1.6) with a stronger light (surfaceScale 3.4, alpha .42) so terrain reads as folds, not grain.
- Country labels: white at full opacity, heavier dark outline (.16 of font size, .78 opacity), weight 600 - matching MA3's white outlined place names.
- Gates: explain_gate 844x390 / 640x360 / 360x640 all BAD [].

## #82 pk27 — MA3 info dialogs (military might, population rules)
- Both dialogs now use MA3's shape: cream panel 626px wide (48.9% of 1280), no teal title bar, green round X at the top-right corner, Georgia serif body at 15px/1.65.
- Military might (ref24): left image column 37% of the panel at clamp(170px,50vh,300px) tall, text centered in the remaining 63%, footer with a plain text Close on the left and the green Strengthen Troops button on the right, which closes and opens the war room. Tapping the army stat now opens this instead of the advisor card. Art is ours (assets/units/tank.webp), wording is ours in MA3's style, no MA3 copy.
- Population rules (ref25): the three stat cards and the live factor list are gone; the dialog is now a rounded pill with people now + change per day, then prose in MA3's order - Loss, How to increase birth rate (1 low taxes, 2 food surplus, 3 funding for healthcare, law enforcement, environmental safety), Note on annexing. Our real loss numbers are kept inside the Loss paragraph (mood under 10% for 30 days, population falling 90 days while under half the start, population under a tenth ends at once) and one grey "Now: x of 30 / y of 90" line keeps the live counters visible.
- Small screens: at max-height 440px the body drops to 12.5px/1.45, at max-width 440px to 13px/1.5, so the whole text fits with no inner scroll at 844x390, 640x360 and 360x640.
- Gates: explain_gate 844x390 / 640x360 / 360x640 all BAD [], browser_gate menu22 PASS, touch_probe 37 controls, none under 44px.

## #83 pk28 — research tree polish (card scale, muted locks, teal frame, right-edge back)
- Cards 232x74 -> 200x56 at 1280 (ref06 card is ~183x63), so six rows fit on screen instead of four; column gap 18->14, row gap 16->12.
- Icons 46px -> 34px. Names 11px, clamped to two lines, so "Rare Earth Metal Factory" wraps like ref instead of being squashed.
- Locked cards: grey silhouette filter replaced by sepia(.28) saturate(.55) brightness(.97), so locked art keeps its colour and reads as muted rather than dead.
- First-column (tier I) cards that are unlocked and not maxed get a small green ">>" pill at the end of the progress row, like ref06; hidden on locked cards.
- Connectors shortened to the new gaps and darkened to #8a7346 so the dashed lines read clearly.
- Tree frame: .branch2 is transparent with 8px padding, a 12px dark teal border drawn by a ::after overlay, and the parchment lives on the header + scroll area inside it, so the map shows through at the outer edge instead of a full-screen parchment. The tree scroll area needed min-height:0 - without it the flex child grew past the frame and cards drew over the map below it.
- Back control moved from the top-left to the right edge of the header as a teal round button (order:3, margin-left:auto); the branch-bonus text no longer pushes it away.
- Small screens: cards 50px, icons 30px, names 10.5px under max-height 420px.
- Tier layout untouched: five columns, tiers I-V, same mechanics and numbers.
- Gates: explain_gate 844x390 / 640x360 / 360x640 all BAD [], browser_gate menu22 PASS, touch_probe 37 controls none under 44px.
## #84 pk29 — map polish (relief contrast, saturated sea, wave texture, sans caps labels)
- Sea: flood #2f5f8a/.96 -> #245f9f/.97. Live samples now Red Sea (57,115,173) and Atlantic (52,110,163) against the verifier's target band (30-50, 90-110, 150-170); the wave layer lifts the Red Sea sample slightly above it.
- Waves: new elongated fractal turbulence (baseFrequency .006 .035, two octaves) colour-mapped to a pale blue and masked to the sea, so open water is no longer a flat fill.
- Coast band: #8ad2dc/.72 with a 16px blur -> #63d8e6/.82 with a 13px blur, so the turquoise shelf is brighter and hugs the coast instead of spreading into the gulfs (the wide blur was what made the pale cloud-like blobs over the Atlantic and Gulf).
- Relief: bump broadened (baseFrequency .24 -> .11) and blurred more (1.6 -> 2.8), surfaceScale 3.4 -> 7, then a 1.35/-.34 contrast transfer on the lighting before it is composited at .5 alpha over the land. Land colour is unchanged: Sahara (229,214,171) vs ref (232,210,157), Nile valley (248,228,187). Relief luminance spread on land is now in the ref range instead of the old flat ~18.
- Labels: country names upper-cased, stroke opacity .78 -> .85, outline .16 -> .2 of the font size, minimum label size 9px -> 11px so names stay readable at 640 and 360. Font stays sans (system-ui) with the existing 0.3em tracking.
- Tried and rejected: feBlend multiply for the relief. Chrome's premultiplied blend blew land to 255 in the highlights, so the lighting stays additive with a contrast transfer instead.
- Gates: explain_gate 844x390 / 640x360 / 360x640 all BAD [], browser_gate menu22 PASS. touch_probe reports 40 controls with the close button at 30x30 on the narrow screen (that size comes from the global .xb clamp and is not from this package).

## #85 pk30 — info dialog polish (sans body, own soldier cut-out, raised panel, roomier population card)
- Body text in both dialogs is sans now (Roboto / Helvetica Neue / Arial fallback) at 14px, 1.55 line height, instead of Georgia. At max-height 440px it drops to 12.5px and at max-width 440px to 13px so it stays readable at 640x360 and 360x640.
- Military might: the tank photo is replaced by our own soldier cut-out (assets/units/soldier30.webp, cropped from our events/troops_train art, soft oval alpha) at 110x150, absolutely positioned at the panel's left edge so it overhangs it. The panel is raised to top 95px (26px on short screens) instead of vertically centred. Footer: underlined Close text centred next to a big teal Strengthen Troops button (200px, 44px tall) that opens the war room.
- Population: the pill now has a grey circle with the person icon and the population in 22px sans with the daily change in green beside it. Paragraph spacing widened to 14px, inner padding to 22px, and the grey "Now: x of 30 / y of 90" line is gone as asked - the live counters remain in the advisors' population entry and the inbox warnings still fire, so no rule information is lost from the game, only from this card.
- Bottom padding raised to 22px so the last line no longer touches the card edge at 640x360.
- Gates: explain_gate 844x390 / 640x360 / 360x640 all BAD [], browser_gate menu22 PASS.

## #86 pk30 follow-up — sans actually applied, military card narrowed
- The first pk30 build set font-family with double quotes inside a double-quoted style attribute, which broke the attribute and left both cards on Georgia 11-15px. Fixed by dropping the quoted family names (Roboto,Arial,system-ui,sans-serif) and by moving the population paragraphs' font into the .m3p/.m3pc rules. Verified by computed style: both cards now report Roboto 14px at 1280.
- Military card narrowed from 626px to 540px so the short paragraph does not leave a wide empty band on the right; inner padding 96/20.
- explain_gate 844x390 BAD [] after the change.

## pk36 - land/sea rebuild after verifier FAIL on pk35 (2026-12-03)
- Map mask source: land for shading, snow and sea shelf now comes from the vector country paths (MAP), rasterised to /downloads/landmask.png at 1800x1158 with viewBox "0 -501.94 7200 4633.37". Deriving land from relief colours was wrong: bright sea ice read as land, which is what put snow haze and shelf halos in open ocean.
- Snow: inland-eroded mask AND bright neutral relief pixels AND polar rows only. Ice caps and peaks only; never flat desert.
- Shelf: 4-5px band from the mask (opening 3px first so tiny islets get no halo), alpha x0.72, colour (150,205,220).
- Landshade: percentile-normalised luminance ramp (1st/99th over land) instead of a clipped med/hi ramp, gain 0.48, brightness 1.06, tint 1.00/1.05/1.16, grain 2.0. Clipping was what flattened bright sand.
- Land base tan #fbe8bc. Targets: mean near ref07 [212,186,143], local detail (lf) above pk34, std not below pk34.
- Never quantise the shelf PNG: 64-colour quantisation produced blotchy offshore haze.

## pk37 - sea haze root cause, single baked land, perf (2026-12-03)
- The pale "cloud" patches offshore were a Chrome raster artifact of scaling large images inside the transformed SVG group; they only appeared after a zoom step. Fix: `will-change:transform` on `#world` (own compositor layer). Not the shelf, not snow, not any filter.
- Land is now ONE baked image (assets/map/landbake.jpg, 3600x2316) containing base tan, hillshade, coarser crumple and baked ice caps. No mix-blend-mode layers, no per-frame re-filtering. Generated by /tmp/bake.py.
- Shelf is vector coast strokes (7 world units, 30% pale blue); coast casing is 1.1 units at 30% so the white country line leads. shelf.png, landshade.jpg, landsnow.png and fold_mul.jpg are deleted.
- Perf (390x844 dpr2, step-timed): pk37 pan 41ms, zoom in 212ms, zoom out 243ms vs pk36 pan 1333ms / zoom 1000-1150ms. Remaining cost is the 240 vector coast/country stroke paths: hiding casing+shelf drops zoom to 136ms, hiding country paths too drops it to 22ms. pk38 plan: bake the coast casing into landbake and keep only country borders as vectors.

## pk38/pk39 - 404, land tone, ice (2026-12-03)
- pk38 removed the dead `foldpat2` pattern (it still held an image href to a deleted file, which 404'd on every load).
- Bake params that finally matched the references (bake3.py): gamma hillshade amp 1.0 gamma 1.3, broad term 0.28, crumple tile 500px contrast 0.65 blur 0.5, base (255,240,196), warm shadow tint R 0.90 / G 1.04 / B 1.28, shadow floor 0.26, final gain 1.09, unsharp 1.2/55, JPEG q90.
- Result on the Egypt-wide crop: mean [204,185,142], std 27.2, lf 19.7, hf 47.4 vs pk34 [205,181,145]/28.0/12.1/24.9 and ref07 [215,186,143]/22.7/17.5/50.3.
- Snow: no row cutoff (that caused a hard rectangle across Greenland), alpha follows relief brightness 25-80%, blur 2.0.
- Perf held: pan 73ms, zoom in 177ms, zoom out 206ms at 390x844 dpr2.

## pk45 - Prairies patch tone-even (bake post-pass)
The pale block over Canada (bake x 1250-1900, y 1850-2300) is a real low-detail bright region in the source relief, not a seam. Fix: after the bake chain, run a gated tone-even pass in bake space.
- Land mask derived from the bake itself (blue-dominant = sea), never from landmask.png (that mask is in map space and does not line up with the bake, which sits at y -501.94).
- Region gate: a feathered box over the patch, times a paleness term (L minus a 300 px blur, so large flat patches are detected, not just local blips), times land.
- Tone target: the surrounding ring median (150 luma) flowed through a 300 px blur of the patch-inpainted luminance; 60% of the colour is pulled toward the ring's warm tone so the area does not go grey.
- Detail: 1.25x local high-pass inside the mask plus a 0.9-weight grain lifted from the neighbouring terrain, so the patch stops reading softer than its surroundings.
- Sea pixels verified byte-identical; only the gated region changes.

## pk46 - relief background and p3 systems out of index.html
The 2.8 MB index.html blocked the title screen on slow links. Two pieces moved out:
- The base64 relief background became assets/relief_bg.jpg (referenced by CSS, precached in sw.js).
- The inline p3 script block became prem/p3.js (loaded with a plain synchronous script tag, precached in sw.js).
- Start gating: the Start button must not start a game before p3.js has run. The button ships in the HTML already disabled-looking (class "wait", aria-disabled="true", a #start .stgo.wait rule with reduced opacity, grayscale and pointer-events:none) so the state is visible from first paint, before any script parses. The inline script right after the p3.js tag removes the wait state; a 20 s safety timeout removes it as a fallback so a failed load can never wedge the button.
- Result: index.html 2.83 -> 1.70 MB raw (1.25 -> 0.52 MB gzip); title art on a 3G link about 9.3 s -> 6.2 s. Offline play unchanged (both files precached).

## pk50 - warm the desert toward ref07 (pk48 rework)
pk48's global cast failed its goal: the desert got brighter and creamier, not more orange (verifier: Sahara R-G 14.4 luma 216 vs ref07 R-G 22.3 luma ~195). pk50 keeps the luma-gated global cast (Amazon/US plains warming was the intended direction and stays) and adds a desert-only pass:
- Region: North Africa + Arabia, bake box x3260-4800 y2454-2919 (from mproj corners lon -17..60, lat 14..35, bake_y = world_y + 502), feathered sigma 40px.
- Mask: the sand metric (R-B>28, R 150-250, G>B) on the downsampled master, so only true sand moves - sea, Sahel green and dark mountains untouched.
- Delta [-28,-26,-23] on the sand: raises R-G and pulls luma down against the cast's brightening. Measured on the true Egypt start view (centerOn EGY k=.55, the same view the verifier measures): Sahara (216.3,195.1,154.5) R-G 21.2 luma 196.8 (pk49: (220.3,206.1,163.7) R-G 14.3 luma 205.5; ref07 box: (222.7,200.3,159.7) R-G 22.3); Arabia (214.9,190.7,149.9) R-G 24.2 luma 193.3.
- Prairies lift kept and raised to [1.094,1.122,1.164] so the patch lands at plains-south parity in the verifier's space (their pk48 residual gap was (14,9,9) RGB); master-space patch/plains ratio 0.94/0.94/0.92, kept a hair under to avoid a bright halo.
- Dark-terrain protection unchanged (luma gate, shadows untouched). 8-region start-zoom luma vs pk47: EGY +4.0, BRA +4.6, ISL +7.2, USA +6.7, ZAF +7.2, NOR +7.1, GRL +7.6, CAN +7.9; saturation up 0.003-0.015.
- Calibration note: the verifier's start view is centerOn(iso,.55); measuring that view reproduces their box numbers within ~3 RGB.

## pk51 - loading state on the title screen
Playtester: on a cold load the title did nothing for 20-30 s with no indicator. Cause: early60.css hides the legacy Start button (#start .stc) so the pk46/pk49 wait state on it is never visible, and the premium menu (#menu60) is only built by prem60.js at the very end of the body. Fix: a spinner and "Loading..." drawn by #start::before/::after (early60.css, first paint) that disappear as soon as #menu60 exists (:has). No script, no markup change.

## pk52 - coast casing in the land bake (+ pk51 spinner merged)
A thin warm-brown casing on the land side of every coastline, baked into the land image so it costs nothing at runtime. Land mask from the bake itself (blue-dominant = sea). Distance from coast computed at half resolution; band 6 px (7200 space), falloff power 1.5, strength 0.55 toward a dark warm tint (0.62,0.55,0.46 multiplier). Applied to land pixels only; sea pixels re-injected from the source, so sea stays unchanged. Subtle by design: it sharpens the coast edge without darkening inland terrain. Source master = pk50 bake (lbE).

## pk54 - title spinner no longer needs :has
Playtester still saw no loading indicator on pk52. Likely cause: pk51 hid the spinner with #start:not(:has(#menu60)), and browsers without :has support (older Android WebViews, Safari before 15.4) drop the whole rule, so no spinner at all. Now the spinner pseudo-elements use z-index:-1 inside #start's stacking context, so the opaque menu simply paints over them once built. Plain CSS, works everywhere.

## pk53 - crease lines (relief crispness in the bake) + no-:has title spinner
MA3 relief has crisp ridge and crease lines; ours was soft. Bake pass on the pk52 master: difference of Gaussians on luminance (sigma 1.5 minus sigma 5), amplified x1.4, clamped to +-26, added equally to RGB. Gated by luma w=clip((L-70)/70) so dark terrain gets nothing, and by land (sea excluded by blue dominance, so sea pixels are untouched). No colour or mean-tone change by design. Measured start-zoom land luma pk52 -> pk53: +0.7..+1.3 on all 8 regions (never darker); luma std (relief contrast) up 2.5-3.2 on all 8. Tiles 2.07 -> 2.26 MB. Also carries pk54's spinner fix (z-index:-1, no :has).

## pk55 - curved country labels
MA3 country names follow the shape of the country. Ours were always straight. For each country with a full-size label, once and cached (window.LSH): sample an 18x18 grid of inside points (Path2D, even-odd), take the principal axis by PCA (tilt clamped to +-22 deg, skipped when elongation is under 1.5 so round countries stay straight), and fit the spine bend n = a*u^2 by least squares. The label is drawn as a textPath on a quadratic curve through the old baseline point, same font, size, weight, stroke and spacing as before. Collision and bounds use the label box grown by the tilt and bend so curved labels cannot run into neighbours or the HUD; the in-country fit test is unchanged. Vertical labels (narrow tall countries) keep their old rotation. Flags stay where they were. No text changes.

## pk56 - country label type restyle
Item 1 asked for MA3's thin, wide-spaced, cream lettering. Same system font family as before (no new or ripped font): weight 600 -> 400, tracking 0.3 -> 0.42 of font size, fill cream #fdf6e3 (own country #fff0b8), heavy 0.2 em outline replaced by a thin soft dark halo (0.17 em, 66% opacity). Size cap raised 15 -> 18 (own country 17 -> 20) and the size-by-country-width rule widened for the wider tracking, so big countries get bigger names. Fit, collision and curve logic unchanged. Readability kept on light desert by the halo; minimum size still 11.

## pk57 - label fixes after pk56 review
The verifier failed pk56 on three points; all three are fixed here without changing the look direction.
1) Dropped names: the wider tracking made long names (SAUDI ARABIA, NIGERIA, SUDAN) fail the fit check and vanish. The fit now runs in two passes: pass A keeps the new wide tracking (curved, then straight) shrinking from the target size to 11; pass B retries with the exact pk53 tracking and size rule so any name pk53 showed still shows. Headless check at 1280x576, 844x390 and 360x640 over 10 start countries: zero names lost vs pk53 at any size.
2) Readability: weight 400 -> 500, halo restored to pk53 strength (#241708 at .85 opacity, 0.2 em), fill warmed to #fffaf0 (own #fff2c0). Still thin and wide-spaced when it fits.
3) Collisions with flags: a country flag was never in the collision set when its own label was placed, so tilted labels (LIBYA, IRAQ, IRAN) could swing down or arch into the flag. Now every visible country's flag box is precomputed, and a curved candidate is rejected if its true text band (the quadratic spine sampled, plus one font height) touches any flag box; the same-size straight label is used instead. Straight labels keep exact pk53 placement, so nothing the verifier already accepted can move. Transient "Trade: X" news pings already avoid map label boxes every frame (map3.js names3), including the curved ones.

## pk58 - coast shadow + vignette
MA3 land has a soft dark shadow hugging every coastline (the land reads slightly raised) and the map edges sit in a gentle vignette. Bake pass on the pk53 master: coast shadow = darken up to 28% at the waterline, fading over ~12 full-res px (distance transform into land, blurred); vignette = up to 14% at the map corners, smoothstepped from 62% out. Both are multiplied through the luma gate w=clip((L-70)/70) so dark terrain is untouched (measured on the masters: dark land -0.05 mean luma, mid -2.0, bright -4.6, no land pixel brightened). Sea pixels are copied through unchanged before encoding. Tiles re-encoded at the same quality as pk53.

## pk59 - soften crease and highlights at z4
Playtester/verifier saw pale-yellow, crunchy highlights at z4 (hi-res tiles upscaled with sharpened creases). The half-res land bake (same pk58 art, 2x downscale, so softer) is now drawn over the tiles with opacity ramping from 0 at k=2.2 to 0.55 at k>=4. Nothing changes below k=2.2. No new assets, no tone change (same bake, same colours). One extra image layer, drawn only when zoomed past 2.2.

## pk60 - sea depth and shallow band (baked), stronger z-softening
First attempt (4 live stroked shelf sets plus the wave pattern) failed review: 2-3x worse zoom frames on phone, visible concentric rings, wavy lines, open-sea colour shift. Reworked as a raster with zero per-frame cost: assets/map/seaov.png (1800x1158 RGBA, 278 KB) is a light-blue overlay (#b5deec) whose alpha is a smoothstep of distance from land over ~100 map units (max 26%), blurred and dithered so there are no steps; alpha is 0 in open sea (checked: 99.9998% of sea beyond 120 units is exactly 0), so open-sea colour is identical. It sits under the land and over the sea rect, with the original single shelf stroke kept. Wave pattern dropped. Soft-bake layer from z4 fade: ramp now 1.8..3.0 to 75% opacity (was 2.2..4 to 55%, only 0.31 reached in practice since the camera caps at 3.2).

## pk61 - sea band capped in screen px, two label flaws
1) Sea band: the single 100-unit raster made the zoomed sea lift (about +11 luma at Japan z3 vs pk59). Added a narrow second raster (assets/map/seaov2.png, 33 units, same method) and crossfade the two by zoom: wide at k<=1, narrow at k>=3, so the band stays near 100 screen px. Open-sea alpha stays exactly 0. Japan z3 sea luma: pk59 81.0, pk60 92.5, pk61 85.2.
2) Labels, strict pass first (pass A only; the old passes remain as fallback so no name pk53 showed is dropped): a vertical label is rejected if its box touches another country's flag (CHILE reads HILE case), and any label is rejected if it is within 6 px (12 px between neighbours) of an already placed label box (LIBYA/EGYPT spacing). If nothing fits strictly the label falls back to the pk57 rules.

## pk62 cold-load order
Playtester saw flat sea with no relief for 20-45 s on slow cold loads. Map now starts on small low-res rasters (landlow.jpg 83 KB, seaov_lo.webp 116 KB), then swaps to the full ones after load (landbake.jpg, seaov.png). seaov2.png loads only when zoom first needs it. Service worker registers 8 s after page load so its precache no longer competes with the map. Look unchanged once loaded.
pk62b: Start button is now enabled by a script at the very end of the document (after ui70 and prem60), not mid-document, and the 20 s fallback timer is 60 s. Before, on a slow net the button could be live while later HUD patches (date format, icons) had not run yet. At k>=0.9 landlow stays visible until all 16 hi-res tiles have loaded; tiles appear over it as they arrive.

## pk63 forests
Baked into the land master (lbH -> lbI, /tmp/forest.py): soft-edged forest regions (Canada boreal, Alaska, US east and north-west, Europe, Scandinavia, UK, west Russia) get a mild green tint (luma kept) and sparse own-drawn conifers (dark green body, faint light edge). Gated by luma (dark terrain gets no extra darkening) and sea excluded by blue dominance; sea pixels byte-identical. Pure texture: landbake.jpg, lt_*.jpg, landlow.jpg only. No code, labels or numbers changed. No MA3 assets used.

## pk64 forest polish
Forest bake rebuilt (/tmp/forest2.py, from lbH): 16 conifer glyph variants (4 shapes x scale and tilt jitter, light left edge), broadleaf jungle canopy variants with colour jitter in Amazon, Central America, West Africa, Congo, SE Asia, Indonesia, PNG, Madagascar, plus Siberia taiga. Density noise clumps the trees; Czechia/Austria/Bavaria/Alps are thinned to 10% so relief and rivers show. Luma gate keeps dark terrain from darkening, sea byte-identical, own art only. Textures only.

## pk65 forest fix
Thin zone narrowed to Czechia/Austria/Bavaria/Alps (was a wide box that also hit Germany and Poland). Wider pine glyphs and a denser zone over Germany, Poland, Benelux, N France and the Baltics bring mean land luma under labels back to about pk63 (Germany 140 vs 139, Poland 148 vs 150). Amazon canopy: higher floor, tighter spacing, thinned over the Andes shoulder. Textures only.

## pk67 terrain-following snow (replaces the pk66 sprite idea; pk66 was never released)
No sprites, no label thinning (land textures are pk65 + this). Snow and rock come from the existing relief: roughness of the hillshade (relief.jpg) is the height proxy; snow appears only on the roughest ground, broken by 3-scale noise, favouring lit slopes, coloured from the underlying shading so slopes still show through. On rough ground the fine shading is boosted slightly for more rock contrast. Luma-gated, sea untouched, own art only.

## pk68 label-safe snow and thinner whiter borders
Snow and rock are masked out inside a soft ellipse (150x58 map units, feathered) around the label spots of the countries whose label ground had brightened by more than 2.5 luma under the pk67 snow (Kyrgyzstan, Tajikistan, Bhutan, Siachen, Afghanistan, Switzerland, Italy, Liechtenstein, Slovenia, Colombia, Chile). Nothing else changes in the land bake; forest density is pk65. Borders: default stroke 1.0 -> .75 px and opacity .8 -> 1 (whiter, thinner); still drawn above the terrain. Risk was a white line vanishing on snow, so a faint grey gutter (22% darkening, 3 px wide, blurred) is baked under every border, only on bright snowy ground and never on sea.

## pk69 (replaces pk68 snow ellipses; border work from pk68 kept as is)
The 11 big snow-deleting ellipses are gone: the snow bake is pk67 again. The only label fix is a small soft dimming patch (radii 46x9 map units, feathered, 65% pull of the snow brightening back toward the pk65 ground, never below pk65) under the Kyrgyzstan label, the one label whose contrast fell. No other label gets a mask. Borders: 0.75 px, opacity 1, 22% baked grey gutter on bright ground, as in pk68.

## pk70 Kyrgyzstan patch at full power; label shadow tried and dropped
Kyrgyzstan snow-dim patch now pulls 100% of the snow brightening back to the pk65 ground (never below pk65): core about 84x18 map units around the label (label bbox + padding at k=1), feathered out to about 210x46. Everything else as pk69.
Label legibility shadow (stacked faint dark strokes behind label text) was built and measured: at 3 layers it added only 2-8 luma of contrast on weak labels (Turkmenistan 33->37, Pakistan 31->37, USA 35->43 by my ring metric) and already read as a brown smudge/halo on bright desert at 2x. Dropped; label code unchanged. Real contrast on bright ground needs a darker or wider halo, which would be visible.

## pk71 light snow on Rockies, Andes and Scandinavia only
Same terrain-derived snow rule as pk67 (relief roughness, noise-broken, shading kept), but inside three soft-edged lon/lat boxes (Rockies -126..-103 x 35..59, Andes -79..-62 x -46..-8, Scandes 4..21 x 58..71) the roughness threshold is lowered from 0.66 to 0.50-0.52. Outside the boxes the bake is pk70 pixel for pixel (Himalaya/Asia diff max 0). No new art, no sprites. The Kyrgyzstan patch and border gutter are carried over unchanged.

## pk71 Kyrgyzstan patch re-centred and widened
The earlier patches were centred on the country data point, but the label is drawn about 10 map units lower, so part of the label sat on undimmed snow. The patch is now centred on the rendered label (5095.6, 2292.2 map-master px), core = label bbox + 8 px each side at k=1 (121 x 29 units), feathered 20 units outside, snow brightening fully removed (lerp to pk65 ground) and 6 luma below pk65 at most (multiplicative, under the label only). Measured with the verifier-style recipe (p92 of box luma minus median of a 4 px ring): pk65 43.9, pk70 40.2, pk67 28.9, new 45.9 (my recipe reads about 1-3 below the verifier's). Dimming further does not raise this number, because p92 of the box follows the ground inside the box too.

## pk74 story chapters off the calm gap; the act turns over behind an unanswered card
An audit of main found the campaign effectively unseen. The ui50 calm-gap patch sets S.calm50 = day + 35 every time a decision is picked, and prem/p3.js's story director returned null while S.day < S.calm50, so chapters landed on days 3, 39, 75, 111, 147, 183, 219: one chapter every 36 days, act I alone about 250 days, all four acts about 1,400 game days.
- Chapters now come off the calm gap. ST.GAP = 3 days between chapters, with each chapter's live-state need() and its own hard day as the real gate. Random decisions keep the 35-day calm gap unchanged (pickEvent10 still respects S.calm50).
- This supersedes the ui50 "story calm 4a/4b" check, which is updated rather than deleted: it now asserts the split. A chapter must be due inside a calm gap, S.calm50 must not appear in the director's source, and a random decision must still not be offered inside the gap. It fails if chapters ever go back behind the calm gap.
- Measured in a real run after the change: act I chapters land on days 3, 11, 15, 34, 43, 47, 51; act II on 73, 81, 85, 89, 91, 95, 99, 103; act III on 129, 134, 138, 151, 155, 187, 193. That is 24 chapters by day 200, against 6 by day 220 before. The 3-day gap never stacked two chapters on one day (smallest observed gap 4 days); the long waits (19 days to a1_generals, 26 to a3_plan) are those chapters' own hard days, not the gap.
- The act turns over behind an unanswered random decision. An open card keeps its place and an unseen card still never lapses, but it no longer holds the act change (turnAct() runs in the director's card branch); only the next chapter waits for the answer. Nothing here overrides the never-lapse-unseen rule.
- #p3t70 now measures the campaign rather than the pacing: it switches the calm gap off, keeps the gap between chapters, answers random scenes, and adds a section that leaves a random card unanswered on screen and requires the act to turn over behind it. Green on the build, together with #pf12, menu22 and the explain gate.
- src/p3/p3_70_story.js and src/p3/p3_79_story_test.js are kept in sync with the shipped prem/p3.js bundle, which is what index.html loads.

## pk72 (not shipped): ground darkening under weak-contrast labels
Tried 12% and 20% multiplicative darkening (bright ground only, core = label bbox + 8 px, feathered) under TURKMENISTAN, PAKISTAN, USA, ARGENTINA, LIBYA. Contrast by the verifier-style recipe rose (for example Pakistan 19.6 to 23.9 and 33.9) but the patch was visible at 1:1 on smooth sand, at 12% already. Dropped, nothing shipped. Label legibility work is closed: the 85% dark halo is what keeps these readable and the luma metric cannot see it. Fix a specific name only if the player reports one.

## pk73 service worker waits for the menu, revalidates instead of re-downloading
1) index.html registers the service worker only once the Start button is usable (not 'wait') plus 1.5 s, then 2.5 s more (fallback 60 s after load), instead of a fixed 8 s after load. The precache therefore does not compete with the map textures or HUD scripts still loading. 2) sw.js install now adds each file with cache:'no-cache' (revalidate, 304 when the page already holds it) instead of cache:'reload' (forced full re-download of index.html and about 30 files). Cache list, cache-first fetch handler, update prompt and activation are unchanged.

## pk75: named characters (your people)

Six domestic figures sit around the government: chief of the general staff, finance minister, spymaster,
party chairman, foreign minister and opposition leader. Names and portraits come from the existing
rival-leader pools, so nothing new is invented for them.

- Loyalty 0-100 per figure. It moves only on the story's own flags, the choices the player actually took,
  and every move is remembered with its day and its sentence. No numbers are invented: the flags are the
  ones the campaign already sets.
- Each figure drifts toward a target read from state that already exists: army loyalty, treasury days,
  corruption, mood, relations, opposition seats.
- Below 25 a figure turns: the general defects, or backs a coup when the army is already unhappy; the
  spymaster and the opposition leader leak; the others resign. Resignation and defection install a new
  figure with a clean memory.
- A crisis arrives as a normal decision card and an unanswered card settles itself after six days. The
  never-lapse-unseen rule holds: the card stays open and unanswered in the inbox, it just stops waiting
  forever.
- Above 70 a figure pays a small bonus through mechanisms that already exist: battle strength, income,
  mood, opposition seats.
- Screen: Menu > Grand strategy > Your people, listed second in the hub so it is not buried. Gate: #p3t96.
### pk75 addendum: pace, measured

Two scripted 200-day runs, answering every card (cooperative: first option, adversarial: last option):

- Cooperative: 0 crisis cards. Day-200 loyalty general 73, finance 93, spymaster 61, party chairman 38,
  foreign minister 66, opposition leader 61.
- Adversarial: 1 crisis card, the party chairman's resignation on day 190. Day-200 loyalty 51-93.
- No post turned twice in either run.

Cause: a 200-day campaign sets about six story flags in total, so three figures saw no flag at all and only
ride their state target. Tuning that came out of the measurement: memories now set where loyalty settles
(negative memories weighted 1.4x), drift is 3% a day so loyalty tracks the game, the turn line is 35 rather
than 25, and the state bases are lower (general: army loyalty x0.55 + 18, finance: 22 + treasury days/2.6 + 6,
party: approval x0.8 + 2, foreign: 18 + relations x0.8). Before those changes both runs produced no crisis at
all and loyalty ended flat between 48 and 100.

If crises should be more present than roughly one per 200 days, the lever is the campaign's flag count, not
the loyalty arithmetic.

## pk76: the ending lands, and the chapter gap has a floor

The ending screen already existed in p3_78_story_end and already opened by itself six days after the last
chapter; #p3t76 proves that by playing the whole campaign. What it lacked was an action: it offered Chronicle
and Close, so a player who finished act IV had nothing to do with the ending they had just been given.

- The screen now labels the numbers "What it cost" and ends with Chronicle, Continue and New game. Continue
  closes the summary and leaves the campaign running; New game goes through the existing new-game confirmation,
  so nothing is destroyed without a second answer.
- The story's wait between chapters moved into one place, ST.nextGap(), with a floor of three days. Both the
  answered and the unanswered paths call it, so the wait can only be removed by deleting the floor, not by
  patching the constant.
- The ui50 check now asserts the floor: ST.GAP must be at least 3, the scheduler must never return less than 3
  even when asked for a chapter with no gap, and with ST.GAP patched to 0 in the check itself the scheduler must
  still return at least 3. Patching the constant to 0 fails the check instead of quietly removing the wait.
- #p3t76 additionally asserts the cost section and both buttons are on the screen, in English.
Layout of the ending's buttons: at phone width the three end-of-game actions stack one per row at equal
width; from 520px up they sit in one row at equal width. A two-plus-one wrap made the last thing a player
sees look accidental.
The ending's five numbers are an even grid: five in a row from 560px up, three then two below that, always
equal widths. Labels wrap whole rather than ellipsizing.

## pk77: the gate split, and what actually held the world back

The calm gap was one clock: any answer stamped 35 days during which no ordinary decision could open, and
chapters arrive every 3 to 40 days, so the gap never reopened. The gate is now split:

- a chapter answer stamps its own chapter gate at 5 days and stamps nothing else;
- any other answer stamps the ordinary gate at 10 days and stamps nothing else;
- neither blocks the other kind; the urgent-chain rule is untouched (one per 30 days).

The ui50 check proves each half: a chapter stamps 5 and leaves the ordinary gate alone, a chapter is still
offered inside the ordinary gap, an ordinary answer stamps 10 and leaves the chapter gate alone, and no
ordinary decision is offered inside its own gap.

Splitting the gate alone did not move ordinary events (1 to 7 per 240 days). The limiter was the ordinary
decision clock in dec24: 23 to 46 game days between ordinary decisions, with a second copy inline in the
page. Both are now 11 to 16 game days, chosen by the owner.

Measured three times at 11 to 16, 240 days, every card answered as it appears:

- run 1: 36 chapters, 13 ordinary cards, 13 distinct, 12 due slots that found nothing eligible
- run 2: 35 chapters, 7 ordinary cards, 7 distinct, 11 due slots that found nothing eligible
- run 3: 37 chapters, 8 ordinary cards, 8 distinct, 9 due slots that found nothing eligible

No repeats in any run. The spread is the events' own conditions, not the clock: about a third of due slots
find no event whose condition is open. Counting only the world's events (not the characters' own crises),
the runs are 6, 7 and 6. Next step agreed: a fallback tier of always-eligible events drawn only when nothing
conditional is open, consumed so a run does not repeat one.

### next steps agreed with the owner (pk77, in this order)

1. repeated character crisis: same figure fires on consecutive days with a new id each day. resolve() stamps
   f.lastCr on the answer path, so some path clears the card without reaching it. Figures are reachable in a
   probe as P3CH.fig('fin') (P3CH exposes fig/all/fire/apply/resolve, not the raw store).
2. newspaper lead: collapse the picture column for all six kinds, headline spans the column, no beige box;
   six sepia lead pictures go in IDEAS.md.
3. corruption rebuild: breakdown line with label, sign and amount summing to HUD income, scaling on income
   and never on the treasury, a visible cost in approval and scandal risk, the Politics figure reading the
   same number, assertions at 0/15/100, balance logged here.
4. the speech row hit target and the cold-load first click on New Game.
5. fallback tier: a due slot that finds nothing eligible draws from a tier of always-eligible world events,
   consumed so a run does not repeat one, and never outranking a real conditional event. Target: ordinary
   events in double figures in every run, distinct equal to total, no more than a small share of slots empty.
   If a dozen is not enough, report the number rather than widening it quietly.
6. then the gates, crops and the zip.

## #14 - Corruption pays from the tax line, not the treasury (2026-12-05, pk77)
- Corruption income = round(daily tax line x corruption% / 100 x 0.08), where the tax line is S.taxes*(S.taxr||20)/20*(S.appr>70?1.05:1) - the same figure the budget shows as "Tax collected per day". Nothing multiplies the treasury balance: corCoins(50) returns the same number at 1e9 coins and at 1e5 coins (#pol410 asserts it).
- It is a line in State affairs > Budget, labelled "Corruption (N%)", with its own sign and amount, and it is inside perDay().coins, so the budget rows add up to the HUD income: tax + buildings + laws/cabinet/sanctions + corruption - ministries - army upkeep - debt interest = net. #pol410 asserts the rows sum to the net and the net row equals the HUD figure at 0, 15 and 100 corruption.
- The Politics slider text uses the same corCoins() number, so the Politics screen and the budget cannot disagree.
- It still costs something visible: approval -0.003 x corruption% a day, army loyalty +(cor-30)x0.004 a day, and the existing scandal risk above 25% (mood -4, reputation -4).
- Measured on day 40 of an Egypt run (tax line 217 coins a day): 0% pays 0, net +60; 15% pays +3, net +63; 100% pays +17, net +77. 8% of the tax line at the maximum is deliberately small next to the tax line.
- The old term (round(max(3, coins*0.0001) x cor/10), about 1% of the treasury at 100%) is removed.

## #15 - The New Game tap no longer asks for fullscreen (2026-12-05, pk77)
- startGame() now only opens the name step. The fullscreen request and the landscape lock moved into fsAsk(), a one-shot called from the first pointerdown on the map. Reason: main's reading of the intermittent "first tap does nothing" from S32 to S35 - the fullscreen transition was requested on the same gesture that moved the menu to the name step, and a phone can drop that tap while headless Chrome cannot. Fullscreen is never asked for on the same tap as a menu choice.
- The #stbtn wait class and its 60-second re-enable timer are gone, so the button is tappable from load. #stbtn itself stays: it is the live New Game button (svInit inserts Continue before it and renames it "New Game"), not dead markup.

## #16 - Newspaper front page drops the picture column (2026-12-05, pk77)
- paperHtml() asked for six lead pictures (paper_war, paper_un, paper_deals, paper_other, paper_victory, paper_nuclear) that were never drawn; the img onerror left an empty bordered sepia box next to the headline. The picture column is removed for every kind and the headline now spans the full width, so no frame can be empty. Lead pictures for the six kinds are recorded in IDEAS.md instead of being faked.

## #14b - Correction (2026-12-05, pk77, main's call): corruption costs the state money, it does not pay it
- The sign is flipped. Corruption is now a negative line: cost = round(daily tax line x corruption% / 100 x 0.35), still computed from the tax line and never from the treasury. At 100% it takes 35% of the tax line, which on a day-40 Egypt budget turns a +60 net into a deficit; at 15% it takes about 5%.
- Reason: as first built the state was paid for being corrupt, and the only visible costs were mood at 0.003 a point and a scandal risk that lives on another screen. Money arriving with no visible cause is exactly what Ahmed rules out.
- The rest of the tradeoff is unchanged: corruption still buys army quiet (+0.004 loyalty a point above 30), still costs public mood (-0.003 a point a day) and still carries the scandal risk above 25%.
- The Politics slider text and the Budget line carry the same number, now a cost: "At 15%: costs 11 coins a day in the Treasury".
- Measured on day 40 of an Egypt run (tax line 217 a day): 0% costs 0 (net +60), 15% costs -11 (net +49), 100% costs -76 (net -16).

## #17 - Decision density: the target is met, and the card mix is on the record (2026-12-05, pk77)
- Decision density, counted the same way by everyone: 15 to 16 decisions the player answers per 240-day run at the 11-16 day clock - 8 world modal cards, 5 to 6 chain follow-ups queued by earlier answers, and 2 character crises.
- The two earlier figures were two different populations, not a contradiction: the selector count (13, 13, 14) includes the chain follow-ups and excludes character crises; the verifier's modal count (10) is 8 world cards plus the 2 character crises and excludes the follow-ups. Worked example, one run: e2_arms_corruption d26, e2_nurses d38, e2_constitution d63, lb_transit d76, e2_spy_caught d87, e2_veterans d208, e2_outbreak d220, e2_fire d232, plus follow-ups a2_pressure_after d115, a2_favour_due d130, a2_draft_after d143, a3_factory_after d169, a3_border_after d181, a3_vote_after d193.
- Chapters per run: 35. The mix is therefore about 13 ordinary cards to 35 chapters, which is what the player actually sees; the world is not the main source of decisions yet.
- Longest stretch with no card on screen at all: 16, 13 and 14 days across the three runs. The verifier's 70, 58, 46 and 84-day stretches are therefore "no ordinary card", not "no card": the calm window plus the clock, not chapter clustering.
- The fallback tier is not in this build. Its slots were blocked rather than empty, so forcing it in would have been a pacing change made blind. It is recorded in IDEAS.md #14 as a next-milestone design with what the two wiring attempts taught.
- The ordinary clock is deterministic: the due days are a hash of the day, so every run fires on the same days and only the card filling the slot varies.

## #18 - pk77 release line (2026-12-05)
- Released to main: fdddc8c, tags stable-pk77 (fdddc8c) and stable-pre-pk77 (95d37df), live sw.js VERSION 20261205080943 on https://ahmed-hesham-eg.github.io/strategy-game/.
- The verifier's PASS named 6ed5606. fdddc8c is one commit later and differs only in this file - index.html and sw.js are byte-identical to the verified build - so the release hash and the verification hash both stand and both mean the same build.

## #19 - Nav labels are keyed by the action a button carries, not by its position (2026-12-05, pk78)
- Cause: prem/kit60.js fix6b applied short labels by position from L=['Leader','Treasury','Govt','Build','Army','World'], and fix28 painted the coin icon on #nav .rb22 index 1. When the hidden Treasury entry left NAV22 the nav went from seven entries to six, so every label moved one place and the coin landed on the Government button.
- Fix: the label table is now keyed by the onclick each button carries (openQuests() Leader and missions, openNation() Leader and politics, openGov() Government, openBuild() Construction, openArmy() Military, openEmbassy() Diplomacy, openResearch() Research), and the fix28 coin paint is deleted. Nothing else about the nav changed.
- Gate: #nav78 boots the game the way a player does (Start Game, name, Continue), then samples the nav twice, 1.6 s apart, and fails if a button's title does not match the action it carries, two buttons share a title or an icon, any visible button is not the topmost element at its own centre, or the start screen still covers the nav. Index-keyed checks were the reason this regression shipped; this one is keyed by action.
- Negative control: run against the previous prem/kit60.js it fails with exactly the shipped symptom (Government titled Treasury, Construction titled Govt, Military titled Build, Diplomacy titled Army, Research titled World), so the gate can see the bug it is guarding.

## #20 - pk78 release line (2026-12-05)
- The verifier's PASS named a68ca0f (stamp 20261205083400). Released to main at the commit that carries this entry; index.html and sw.js are byte-identical to the verified a68ca0f, so the verification hash and the release hash both stand and both mean the same build.
- Tags: stable-pk78 on the release commit, stable-pre-pk78 on fdddc8c (the pk77 release).

## #21 - The service worker can serve a mixed build; that is the defect to fix next (2026-12-05, pk79, in progress)
- What it does today: sw.js treats the HTML as network-first (r.mode navigate, /index.html, /) and every other file, prem/*.js included, as cache-first with ignoreSearch. So the moment a new index.html is published, a session that reloads gets the new HTML while the old worker still answers every script request from the previous build's cache, until the new worker activates and deletes it. A page can therefore run new HTML against old scripts, which is exactly the shape of a one-session oddity that clears on the next load.
- Chosen fix: make a build atomic. (1) index.html is served from the versioned cache, not the network, so HTML and scripts always come from the same cache. (2) install pre-caches the whole file list and fails the install if any core file (HTML, prem scripts, map, css) fails, so a partial cache can never activate. (3) activate deletes every other ws-* cache and claims clients, and the worker takes over promptly (skipWaiting driven by the page's existing Update/Later prompt, plus clients.claim). (4) sw.js itself stays network-fetched by the browser, so a deploy is still noticed on the next load; the running session is moved by the existing Update/Later prompt, which already sends SKIP_WAITING and reloads on controllerchange.
- Gate to add: fail if the BUILD50 stamp in the served index.html differs from the build any loaded prem script reports, proven by serving a deliberately mixed pair.
- Built in pk79: every script tag and stylesheet link in index.html carries ?v=<BUILD50> (11 scripts, 4 stylesheets), the worker keys its cache on the full URL with ignoreSearch off for those requests, install pre-caches exactly those URLs and fails if a core file fails, and a stamped URL that is missing answers 504 instead of falling back to the network (GitHub Pages ignores query strings, so a network fallback would have quietly served the new file under the old stamp). tests/stamp.py sets BUILD50, sw.js VERSION and every ?v= in one step, so a bump cannot leave a stale stamp behind.
- One deliberate difference from the brief: skipWaiting runs on a first install only. On an update the worker waits for the page's existing Update/Later prompt, because taking over under a running page is exactly what leaves that page on its old scripts while its next request comes from the new cache.
- Gate: tests/sw_gate.py serves the build over http on localhost (a worker needs a real origin), waits until it controls the page, and fails if BUILD50 and sw.js VERSION differ, if any script or stylesheet is not requested with the current stamp, if any of those URLs is not in the current build's cache, or if a URL from another build is answered with anything other than 504.
- Proof it can fail: with an index.html whose script tags say ?v=20260101000000 served against the current sw.js, the gate fails and names all fifteen files, twice over (wrong stamp, then missing from the cache).

## #22 - A click gate that can see a swallowed click (2026-12-05, pk80)
- tests/click_gate.py serves the build over http on localhost, waits for the service worker to control the page, then dispatches real press/release pairs through the browser's input pipeline - not element.click(), which fires a click with no press and release and therefore cannot show this class of bug at all. It fails if one click on New Game at cold load does not open the name step, or if one click on a dialog's Close does not close it.
- It passes on pk79. Its control (--swallow-first, which arms a capture-phase listener that drops the session's first click) fails it with "one click on New Game did not open the name step", so the gate is not blind.
- The swallowed click itself is still unreproduced on my side: cold load, idle, mouse and touch, 390x844 with touch emulation, 300 ms holds across a live repaint, and now a real service worker on http all land on the first click. The one environment difference left is the playtester's device.

## #23 - pk79 release line (2026-12-05)
- The verifier's PASS named 7c33889 (stamp 20261205084500). Released to main at the commit that carries this entry, which adds only tests/click_gate.py and this record: index.html and sw.js are byte-identical to the verified 7c33889, so the verification hash and the release hash both stand.
- The click gate ships with the caching fix so the fix cannot regress: one press and one release must open the name step from New Game at cold load and must close a dialog from its Close button.
- Tags: stable-pk79 on the release commit, stable-pre-pk79 on fac07c7 (the pk78 release).

## #24 - The build is written inside every shipped script, so a stale edge is loud (2026-12-05, pk81)
- The hole: the ?v= stamp makes the worker refuse an off-build URL, but a server or edge that hands back the previous build's bytes under the current stamped URL still passes every check, because the URL is right and the bytes are wrong. That is the half-deployed window right after a deploy, and it produces exactly the mixed-build symptom.
- Fix: tests/stamp.py now writes the build string into each of the eleven shipped scripts as a marker line, window.__B gets one entry per script ('kit60.js@<stamp>'), and the gate compares every entry with BUILD50 and names the script that disagrees. A script the page loads with no entry at all also fails, by name.
- Gate proof, three ways on tests/sw_gate.py: the real tree passes; a tree whose kit60.js carries the previous build's string fails with "kit60.js carries build 20261205084500 in its own text, not 20261205085100"; a tree whose kit60.js has no marker at all fails with "kit60.js is loaded by the page but carries no build string".
- Passing on this tree: sw_gate, click_gate, nav78, pol410, speech77, p3t70, p3t96, p3t75, p3t76, pf12, js_check 48 blocks. Stamp 20261205085100. Not merged: the verifier goes first.

## #25 - pk81 release line (2026-12-05)
- The verifier's PASS named 9565507 (stamp 20261205085100). Released to main at the commit that carries this entry, which differs from the verified tree only by this record: index.html, sw.js and the eleven shipped scripts are byte-identical to 9565507.
- Tags: stable-pk81 on the release commit, stable-pre-pk81 on 262ac0b (the pk79 release).
- Known gap carried forward, from the verifier: prem/mig59.js is pre-cached as a core file but carries no build string and is not loaded by this page, so it is the one precached file the gate never checks. It only runs for a save that contains Arabic. Next build stamps it and widens the gate from every loaded script to every precached script.

## #26 - pk82: mig59 stamped, the gate covers what the worker holds, and the double-tap window closed (2026-12-05)
- prem/mig59.js is now stamped like the other scripts (tests/stamp.py writes the marker into twelve files), and the gate checks every script the worker pre-caches rather than every script this page happens to load: for each precached .js it opens the cached copy and fails if it does not carry "@<BUILD50>". A tree whose mig59.js has no marker fails with "mig59.js carries no build string for 20261205085900".
- touch-action: manipulation on html, body and the controls, so the browser stops holding a tap to see whether it is the first half of a double-tap. This only removes double-tap zoom; pinch-zoom is untouched, and the viewport meta is left exactly as it was - user scaling is an accessibility decision, not ours to change tonight.
- Gate #touch82 asserts it: every visible control it samples reports touch-action manipulation, and at least six controls must be on screen for the check to count.
- Open, reported by the verifier and not fixed in this build: with a panel open a tap on the bottom nav row is delivered twice (scrim gets the press, the nav button underneath gets the click), and several dialogs' close button sits under the top bar. I could not turn either into a trustworthy measurement yet: my probe took document.querySelector('.dlg'), which returns a stale hidden dialog from a previous screen, so the coordinates it reported were not the visible dialog's. Next build starts by selecting the visible dialog only, then fixes and gates both.

## #27 - pk82 release line (2026-12-05)
- The verifier's PASS named d2afff1 (stamp 20261205085900). Released to main at the commit that carries this entry, which differs from the verified tree only by this record.
- Tags: stable-pk82 on the release commit, stable-pre-pk82 on cd23493 (the pk81 release).

## #28 - The panel X is unpressable on four screens, and the gate that proves it (2026-12-05, pk83)
- tests/click_gate.py now opens every panel and, for each, requires the X's centre to be the topmost element at its own point and one press to close the panel. Run against the released pk82 it fails on four, which matches what the verifier measured with real presses: Leader and missions, State affairs and Government report "the X at [1036,16 or 21,44,44] is under DIV#top.", and the Newspaper reports "the X at [1036,140,44,44] is under DIV#.ov dim".
- Two different causes, both measured, neither fixed yet:
  1. The three panels whose X sits at y 16-21 put the middle of a 44x44 X at y ~38-43, inside the top bar's 0-44 strip. document.elementsFromPoint at that point returns #top, #app, #root, body, html - no dialog element at all - so the X is not merely painted under the bar, it is not there to press. .ov overflow was ruled out: forcing overflow visible changed nothing.
  2. The Newspaper's X is under a second, stale scrim: elementsFromPoint returns ".ov dim" (rect 0-576) above the dialog's own ".ov" (rect 44-576), so a dim overlay from another dialog is still on top.
- Not fixed in this build on purpose: the first needs the real clipping ancestor identified, and the second needs the stale scrim traced to whatever fails to remove it. Guessing at either would have shipped an unverified layout change.

## 29. The panel X moved inside the dialog box (pk83)
The X on every panel sat at a negative offset off the dialog's top-right corner (`top:calc(0px - clamp(...))`, `index.html:9073` and `:9220`). That put its centre above the overlay's own box (`.ov` starts at y=44), so the top bar took the press and the corner clipped it. Measured on pk82 at 1280x576: Government X rect [1036,21,44,44] against a dialog at [235,55,...], and `document.elementsFromPoint` at the X centre returned `#top, #app, #root, body, html` with no dialog element at all.
Fix: the X now sits inside the dialog's padding box at 6px/6px, set by a rule at the very end of the page (`<style id="xb83">`) so it wins the cascade over the earlier corner offsets. Dialogs were not nudged down and no player-facing copy changed. The rounded panel is not un-clipped; the X moved inside it, so nothing spills the corners.
Gate: `tests/click_gate.py` now covers every panel opener at 1280x576 and 390x844 - the X's centre must be the topmost element at its own point, one real press/release pair must close the dialog, and no overlay layer may outlive its dialog (the scrim check). Run against the pre-fix tree it failed on exactly the four the verifier found (Leader and missions, State affairs, Government, Newspaper) and passed on Construction, Military, Research, Diplomacy; on the fixed tree it passes all eight plus New Game and the newspaper Close.
Follow-up in the same package, from the verifier's pictures:
- The newspaper kept its X inside the scrolling body of the modal, so the corner offset landed 67px down the frame at 1280 and 38px at phone width, over the dateline. A small wrapper around `fmodal` now lifts the X to be a direct child of the dialog, so it uses the dialog as its containing block and takes the same corner offset as every panel. Measured after: 1280 X[992,121,44,44] against dlg[235,111,810,354]; 390 X[271,132,40,40] against dlg[72,125,247,595].
- At 390 the X is now 40x40 instead of 30x30, and the title bar carries 44px of right padding (padding on the bar, no title shrunk or truncated). Measured gap between the end of the title text and the X's left edge at 390: Government of Egypt 22px, Missions / Experience 0 16px, Newspaper 53px, Army 125px.

## 30. One tap reaches one target while an overlay is open (pk84)
With a panel open, a press on a bar icon outside the dialog was delivered twice. `fix33` in prem/kit60.js was the cause: a capture click listener on the scrim looked up the bar icon under the pointer, closed the panel, and then clicked that icon 30ms later. One finger press closed the open panel and opened another screen.
Fix: `fix33` now closes the panel and stops. The click ends at the scrim, so there is no second click for the bar to receive. Nothing is re-dispatched, no timeout is involved, and no swallowed-click hack.
Tried and dropped: making the bar inert with `pointer-events:none` while an overlay is up. `body:has(.ov)` matched an overlay element that is always in the page, so the nav went dead even with nothing open, and it was not needed once the re-dispatch went away. The verifier's rule holds: the scrim taking the press is the fix, the inert layer was only ever belt and braces.
Gate: `tests/click_gate.py` opens Government, then for every bar button outside the dialog (skipping any the dialog covers) sends one real press and requires that the panel closes and that no click reaches the bar. It also checks that a press inside the dialog does nothing, that Escape closes, and that the bar still works with nothing open, after one close and after two closes in a row, at 1280x576 and 390x844. On the pre-fix tree it failed at both viewports with "delivered twice - the scrim closed the panel and the click also reached the bar" and panels switching to the pressed button's screen; on this tree it passes.

Lesson, recorded after pk84 shipped: fix33 was a deliberate feature, written to make a bar icon switch panels while one was open, and it worked by re-dispatching a click onto the icon under the pointer. That synthetic click was the double delivery. It survived four sessions of hunting because everyone was looking for a listener that drops a click, and the bug was a listener that adds a second one. Before blaming the browser, the event plumbing or the deploy, read the patch layers that synthesise input - `.click()`, `dispatchEvent`, and anything that closes one thing and then clicks another.

## 31. The monthly letters state the treasury the HUD is showing (pk85)
The State of the nation letter opened with "Treasury: +0 this month" beside "net income is +105.71 a day". The cause: the month's change was computed against `S.sn22`, which is only written when a report runs, so the first report compared the treasury with itself. `S.coins0` was read as a fallback but never set anywhere in the code.
Fix: `beginGame` now writes the starting snapshot, the Treasury row states the treasury itself (`58.5k (+12.3k this month)`) instead of a bare delta, and when there is no earlier figure the row states the total and claims no change at all. The Treasurer's letter is now composed after `updHUD()`, so the number in the letter and the number on the HUD are the same figure at the moment the letter is written.
Gate: `tests/report_gate.py` starts a fresh game, steps one day onto each report day, and compares the treasury figure in the letter with the HUD's own coin cell, and rejects a month of "+0" beside a non-zero daily income. On the pre-fix tree it fails with "State of the nation (day 30) states only the month change (+0) and never the treasury the HUD shows (500M)"; on this tree it passes.

## 32. The update bar no longer sits over a dialog footer (pk85)
The playtester's dead first press on a fresh build was the "a new version of the game is ready" bar. At phone width its rect was [88,666,214,116] and the newspaper's Close button sat at [173,675,43,34] underneath it, so the first press went to the bar and the Close looked dead; at 1280x576 the bar sits at y 462-514 and covers nothing. The bar also has z-index 99999, so it wins over any dialog.
Fix: `body.dlgopen28 #updbar{display:none}` (the app already sets that class while a dialog is open, and the bar comes back when the dialog closes), plus the bar itself is click-through with only its own buttons taking a press.
Gate: `tests/click_gate.py` rebuilds the bar with the game's own id and inline styles, opens the newspaper, and requires the bar to be off screen and the Close to be topmost and to close on one press. Pre-fix it fails at 390x844 with "the dialog Close at [173,675,43,34] is under updbar"; on this tree it passes at both viewports.

Note on the trade-dispute card: "Why is this happening?" is a deliberate link, not a dangling heading. It is an underlined span with `onclick="whyChain9()"` (index.html:3275) and `whyChain9` opens `infoModal('Why is this happening?', ...)` with the cause chain (index.html:3287). Left as it is.
Styling only, same words: the "Why is this happening?" link on a card is now gold and bold with a chevron after it instead of a plain underline in body text, so it reads as pressable at a glance rather than as a heading with nothing under it. Both places it appears (index.html:3275 and :3438) carry the same styling. No copy changed.

## 33. The why-chain link is a chip, not dim gold text (pk85)
The gold link measured 1.27:1 against parchment - fainter than the body text at 6.41:1 - so it read as a dimmed heading. It is now a small chip: dark brown ground #5a3f12 with cream text #f6e7c6, no underline, with the chevron kept. Measured contrast 7.97:1 for the text on the chip and 7.34:1 for the chip against the parchment, both above the body text. Same words, styling only, in both places it appears.

## 34. No panel clips its content at 390 (pk85)
Measured at 390x844, the Government panel overflowed its dialog by 28px and the Menu by 65px: the Government card grid ran three columns inside a 247px dialog and the Menu ran two, so the right column was cut mid-word. Fix at phone width only: two columns for the card grid, one column for any inline grid inside a modal, `min-width:0` on the cards and word wrapping inside them. No text was shrunk. Re-measured on all twelve panels the player can open (the eight, plus Menu, Treasury, Advisors, Resources): zero elements past the dialog's right edge on every one.

## 35. A month bent by one big payment says so (pk85)
A month that ends lower than the daily rate looks like the same contradiction as the +0 bug. There is now a ledger of one-off coin payments (`pay()` and the decision-card cost record `{day, amount, label}`), and when the month's change sits more than 25% (or 60 coins) away from what the daily rate would have produced, the Treasury line says so in the same sentence: "One-off payments of 2.7k this month pulled it the other way (largest: A new barracks on day 29)."
Gate: `tests/report_gate.py` now builds exactly that month - a snapshot 30 days back, a 2,700 payment, then the day-30 tick - and fails if the letter does not name the one-off payments and the amount.

Wording rule for the monthly letter, from the verifier's note: the letter must not be optimistic about what it knows. The largest payment is named only when it accounts for at least 60% of the bend and what the ledger could not see is under a quarter of it. Otherwise the letter states the amount the one-off ledger accounted for and says plainly that a further sum came from trade and other outflows it does not itemise; if the ledger saw nothing, it says only that the month came from outflows it does not itemise. Trade is not itemised, and that is a wording rule rather than a new system. `tests/report_gate.py` covers both branches: a 2,700 payment against a much bigger bend must not be called the largest, and a 20,000 payment that dominates the month must be named.

## 36. Broken words, a zero in a sentence, and a thin chip (pk85, verifier round 2)
- The Government top row was still four columns at 390 because that row's rule outranked the first attempt, and `overflow-wrap:anywhere` was splitting words mid-word ("Achie veme nts", "Ency clope dia"). Fixed by scoping the two-column rule to the dialog layers that actually hold it and switching to `overflow-wrap:break-word` with `word-break:normal` and `hyphens:none`. Measured after: both card grids in the Government panel are 105px + 105px, two columns, and no word is broken.
- The one-off sentence printed "a further 0 came from trade and other outflows". The further-clause now only appears when there is something unseen, and when the ledger's own total is the whole story the sentence stops there.
- The why-chain chip was 141x16, too thin for a thumb. It is now 156x34 with the same colours, ground and chevron - a real target at both viewports, measured.
- Trade panel: the Report button sat at x282-372 against a dialog ending at 318. It lives in an inline `display:flex` row that could not wrap; at phone width inline flex rows inside a dialog now wrap and their children may shrink. Re-measured all twelve panels at 390: zero elements past the dialog's right edge, Trade included.

## 37. The dead branch behind "a further 0", and two boxes that clipped themselves (pk86)
- The letter: the chain had two `else if(one>0)` branches, so the second could never run and a month explained by the ledger still printed "a further 0". The further-clause now tests the unseen remainder itself: it appears only when `unexp>=1`, one whole coin, because the remainder is computed in fractions of a coin and 0.6 of a coin is nothing to itemise. Gate `tests/letter_gate.py` drives the real day-30 tick and solves for a bend of exactly -700 with a 700 payment, -8000 with a 700 payment, and -8000 with nothing. On the pre-fix tree it fails with "One-off payments of 700 this month pulled it the other way, and a further 0 came from trade and other outflows this letter does not itemise."; on this tree all three cases read correctly.
- Own-country sheet: `.sbody.ow34` is 239px wide with `overflow:hidden` and the four stat chips need 254px, so "Friendly (62)" sat 24px past the edge and rendered as "Frie"/"(62)" on EGY, LBY, ISR and USA. At phone width the chips are a 2x2 grid now: measured at 86-129 and 197-257, then 86-151 and 197-294, inside a box ending at 314, and `scrollWidth == clientWidth == 239`.
- Politics: `.ibody` is a row and the character art takes 34% of it, which left `.itext` 111px while the "Pay the army (25M coins)" button is 166px wide, so 55px hung past the text column. At phone width the art sits above the text and the text gets the full width: `.itext` measures 88-302 (215px, scrollWidth == clientWidth) and the button 88-254.
- Why the old sweep missed both: `tests/sweep85.py` compared every element with the right edge of the `.dlg`. The own-country `.sbody` sits inside the dialog and `.itext` is a column inside that, so content pushed out of those inner boxes still counted as "inside the dialog" and scored clean. The new `tests/clip_gate.py` compares each element with the nearest ancestor that actually clips it, over 36 screens at 390x844, and a screen that does not open is a failure instead of a skip. On the pre-fix tree it fails on own-EGY (24px) and politics (55px); on this tree all 36 pass. It ignores the deliberate left overhang of the flag in a title bar, and it accepts a sideways pan only where the container really scrolls.
- Chain and branch are not a defect: they open the research tree as `.branch2` with `.bcols` as the scroller, client 314 and scroll 756, `scrollLeft` reaches 442, and after scrolling the last column ends 8px inside the box. The third column that looked cut at 342-482 is reachable by panning.

## 38. Named characters are the six figures grown up, not a seventh cast (pk87)
The audit calls named characters ABSENT. Read literally that would mean a new cast; read against pk75 it means the six people already in the game (`p3_95_chars.js`: general, finance minister, spymaster, party chairman, foreign minister, opposition leader) never had faces, never remembered anything but campaign flags, never asked for anything and never refused. Building a second cast would have given the player twelve names and two screens that disagree about loyalty, so this lane extends the six in place: same figures, same loyalty numbers, same replacement and crisis cards, with the file on each one now fed by the systems the player actually touches.
- Portraits come from `LEAD26.face()` with a per-figure seed, the same drawn busts the rival leaders and advisers already use. No borrowed art, no new asset files.
- Memory is a ledger of 28 act types read out of live state each day (tax rate, debt, media law, subsidy, conscription, army size, loans, wars, pacts, snubs, refusals, sackings), merged with the campaign flags pk75 already watched. A broken campaign promise is a memory too, not a separate system.
- Demands, refusals and the overrule all land in systems that already exist: the demand is a letter in the inbox, the refusal blocks the action the player pressed (attack, loan, law, sending a letter), and the overrule is a button on the same dialog. No new screen was added for any of it.
- The six are also visible where the state is: Government cabinet rows, the monthly letter, the news ticker.
- Everything sits behind `CFG_PEOPLE` and `#p3t97*` gates, so half-built paths stay off for the live player.

Phone layout: the Your people list clipped its sixth row at 390x844 and again at 844x477. Fixed by compacting the row (portrait 26/22, role line dropped at phone and at short heights, bar 3px) rather than by shortening any copy; the explanatory footer is hidden only when the viewport is under 620 tall, and the same words stay in the Talk screen. Measured after: all six rows inside the dialog at both viewports, no mid-word breaks.

## 39. Six people, not one voice with six names (pk87, verifier round 1)
The verifier's objection was prose, and it was right: one template with a name swapped in reads as a form, and a form is what this feature cannot be.
- **A broken promise is said by the person who heard it.** `breakPromises()` used one sentence for everyone. It now has a line per figure and names the act itself, not "the opposite": the party chairman says "On day 6 I asked every district to vote for work and bread. On day 12 you signed the subsidy cut. They will ask me about it at every door and I will not have an answer."; the opposition leader says "You campaigned on work and bread on day 6. On day 12 you signed the subsidy cut. I will not let anyone forget which of those two days came second."; the general, when his own promise is broken, says "My officers do not read manifestos. They read orders, and they read this one."
- **Gender follows the figure.** Nora Averin (party) and Kira Brecken (foreign) are women in an EGY game, so the portrait, every shared label and every sentence follow the person: `sex()`, `G()` and a token substitution (~he~, ~his~, ~him~) at render time. "What he remembers" is "What she remembers" for those two, and so are Overrule, Replace and the monthly letter.
- **The letter frame is not shared.** The general sends an order (FROM THE GENERAL STAFF, "Order to be signed", "The price", "What it buys"); the finance minister sends a memorandum ("Item one", "Against the record", "Cost", "Effect", and "the next memorandum will be shorter than this one"); the spymaster sends a note that "will not be filed"; the party chairman forwards the districts' grievance; the foreign minister sends a briefing ("The ask", "Background", "If granted"); the opposition leader writes something he intends to read out loud.
- **Effects match their sentences.** The party letter now promises mood and doors and does exactly that (public mood +1, opposition seats +2); the foreign letter names the three capitals it will move and moves them (relations +5 each). Refusing any of the six raises corruption by a point, and the letter says so, so no letter promises a change it does not make.
- **The day is said once.** Stored lines are normalised (leading "Day N:" and any "on day N" removed, first letter handled at render), so a row reads "Day 12: the army lost 18,400 men on paper" and never "Day 12: Day 12:". A memory recorded before the first day prints as "the day you took office", never "Day 0".
- **A demand you cannot answer is worse than no demand.** The mail still carries the words and what he remembers, but its action row is now a single "Answer this letter" that opens the letter card, laid out by the same dialog every other screen uses: the prose scrolls, the answer row is pinned at the foot of the card, and it holds at 390x844 and 844x477 (measured, screenshots kept). The Talk screen answers the letter too, so there are two routes and neither needs a scroll hunt. The legacy mail pane's own overflow is a pre-existing defect on every long mail and is left to the integrator rather than patched blind in this lane.
- **Refusals cover four of six, deliberately.** The general, finance minister, party chairman and foreign minister each sign a specific act the player presses (an attack, a loan, a law, a letter), so a refusal can block that act and be felt. The spymaster and the opposition leader sign nothing the player presses; their low-loyalty lever is the pk75 crisis card (a leak, a defection, a platform speech) and the demand letter, and giving them a fake blocker would be a refusal that refuses nothing.

## 40. The wiring, not the words (pk87, verifier round 2)
The gender defect was two handlers, not a sentence. pk75 registered its own openPeople with P3.reg('people', ...) and its own openTalk; the menu and the row's Talk button went to those, so the player saw the old screen while a direct call to the new one looked correct. Fixed by wiring rather than by copy:
- pk75's screens are now openPeople95 and openTalk95, so exactly one openPeople and one openTalk exist in the tree.
- The registered menu entry is repointed at this lane's screen (the P3.sys entry is replaced, not duplicated - one "Your people" button, verified).
- The portrait needed a second fix the same way: the shipped face() has no female variant at all (its beard comes from a hash bit and it never reads a gender field), so a woman rendered as a bearded man. For female figures this lane clears that bit and draws the hair and earrings into the same 100x100 bust, in the game's own palette. Nora Averin and Kira Brecken now read as women in the list and on their own screen; the four men are unchanged.
- Evidence is taken the way a player gets there: gate #p3t97y3 opens the registered screen, presses the row's Talk button, and asserts the pronouns and the title at 390x844 and 844x477. Screenshots kept for both.

## 41. The tokens, the moustache and the thumb (pk87, verifier round 3)
- No raw token can reach a render. The mail body resolved nothing because the letter's closing lines carried the token and only the answer card ran the substitution. The whole letter HTML is now passed through the substitution once, at the point it is built, and the answer card does the same, so a token cannot survive either path. Gate #p3t97y4 fails if the stored mail body contains a tilde.
- The moustache was the mouth. The game's own face() draws the mouth as a dark stroke under the nose, and at 96px with glasses above it, it reads as a moustache. Female portraits now redraw that stroke as a lip colour with a lower lip, on top of the hair and earrings. Judged at the sizes they are drawn: 96px on the letter card and 22-26px in the list.
- The answer has to be under the thumb. In portrait the mail pane does not scroll, so "Answer this letter" sat at y 902 in an 844 viewport. The Talk screen now carries Grant it and Refuse directly, above the ledger, so a player who opens an unhappy minister can settle it there without hunting the mail; the mail keeps the letter and the "read it" link. Gate #p3t97y4 fails if the Talk screen offers no way to answer. The legacy pane itself stays unfixed, noted.
- The answer screen speaks like the letters. It says "on the day you took office" instead of day 0, and the sentence after it starts with a capital.
- The footer stops promising what four of them do. "Below 40 the four who sign can refuse", and the spymaster and opposition leader get a line of their own: they sign nothing you press, they write, brief the press and speak in public. The opposition leader's refusal now raises corruption like the other five.
- Two of six no longer share labels. The answer card carries the same per-figure labels as the letters (The price / What it buys, Cost / Effect, What it will cost / What comes of it, What it takes / What they will do for you again, Cost / If granted, What it would cost you / What it would change).

## 42. A full stop is a full stop (pk87, verifier round 4)
- The Talk screen read "…is in the mail: read it", and the colon plus a lowercase link made it look like an unfinished sentence. It is now two sentences, "…is in the mail. Read it.", with the link carrying its capital. Every other string this lane adds was swept for a lowercase word after a full stop, question mark or exclamation mark: the answer screens already capitalise the sentence after the day ("on the day you took office. Defence spending rises…"), the Talk paragraph starts each sentence with a name or a pronoun, and the memory lines deliberately keep lowercase after a comma, not a full stop. The only lowercase-after-period text left in the file is in code comments.

## 43. Six people, six lines in the list (pk87, verifier round 5)
- The People row now shows the memory that matters most to that figure, not the newest one: the heaviest entry they carry, newest if two weigh the same. It is still one line, the day is printed once, and the weight stays where it was.
- Every figure has its own sentence about the acts the running systems record. The general and the spymaster had no line for a tax change, so their rows fell back to whatever they remembered last, which is how six rows could end up reading the same. Both now speak for a tax rise and a tax cut in their own interest: the general about the barracks budget, the spymaster about money that moves being easier to follow.
- The list needed a shorter sentence than the letter, so the tax acts carry a short form that the row uses and the letter keeps the full one. "The money is welcome. How you took it is not." is the row; the letter still says the merchant line.
- Rows are two lines at phone width and one at desktop, and the list card grows with the viewport in portrait and short landscape so six two-line rows fit without clipping. Gate #p3t97y6 raises the tax on day 2, opens the real People entry and fails unless six distinct day lines render, with no row empty and no doubled day.

## 44. Research: four branches of twenty-five, time only (pk88, lane)
- Shape: each branch is 5 rows of 5 cards, five levels per card, cost in days only, tiers 25/87/174/348/696, starter cards 25 or 44. The four branch names are unchanged. The twelve extra cards per branch came from XRCARDS and are out of the tree: the one line in index.html that pushed them into RTREE is replaced by a comment that records it.
- Four branches research at once, one card per branch. The active card carries ">>", which offers to finish the level for prestige. The lab is still needed to start a card ("Build a Research Lab first") and still shortens the time; it no longer limits how many branches run.
- No coin cost. dur42 is overridden to the card's base days and cost42 to 0. Balance note, flagged rather than hidden: space cards no longer carry the old 365-day floor, so the space program is now about three years of play in the best case instead of longer.
- Migration rule (R25.migrate): levels in the removed extra rows (5..7) are folded into the 25 cards, started cards first, then unlocked cards, never above level 5. What does not fit stays in the extra rows and still counts towards branchLv, so branch bonuses and the space program are unchanged. S.rmap records what moved, S.rv25 marks the migration done, and running it twice changes nothing. A running card on a removed row is re-targeted to a base card with its remaining days; a second running card in the same branch waits in S.rwait.
- Nine unlock gates lived on card names that no longer exist (Desalination Plant, Port Expansion, Rail Network, Trade Hubs, Smart Grid, Satellite Targeting, Veteran Training Camps, Armored Bridge Layers, Drone Reconnaissance). A missing name reads as level 1, so those buildings and units are ungated now; Smart Grid also gated the lab, which was circular. Decision: ungated rather than inventing new gates, listed here so they can be re-gated deliberately.
- Gate #p3t98a covers 25 cards per branch, four parallel starts, no coin cost, one card per branch, tick progress, ">>", the old-save fold with level sums preserved, idempotence, the hub x/25 and exactly one ">>" on the branch screen.

## 45. Trade dialog in the MA 3 shape (pk88, lane)
- The offer is one object (R25.offer): supplier, per-1000 price, delivery days, seller limit, gem cost, quantity, price. The screen, both buttons and doTrade read it, so the number shown and the number charged are the same number.
- Contract price = quantity / 1000 x the supplier's per-1000 price, floored: to the coin at 1,000 and above, to two decimals below. The confirmed pair (Australia 212 per 1,000, quantity 5,847) shows 1,239 and 5847 x 212 / 1000 is 1239.564, so the floor is to the coin at that size; the other filled shot (quantity 1, price 1.93) keeps two decimals. It is one function, so only the rounding changes if Ahmed rules otherwise.
- Delivery days belong to the product and supplier pair, never to the quantity, and come from the offer. Ours are distance x a product weight, capped at 2..30 days. MA 3's rule is unknown and is not imitated.
- The supplier list is a priced list: the header "Price is per 1,000 units of the product.", "All countries" first with its own price and limit, then every state with flag, name, per-1000 price and "Current limit: N", cheapest first. Blocked states stay in the list, dimmed and marked Blocked.
- "All countries" is the world market: one aggregate supplier, price twice the cheapest state's, limit the sum of every tradable state's stock, days from the offer (the slowest state plus 15%). On a contract it is one partner anchored on the state with the most stock, so the route line still draws, and the delivery names it "the world market" (finish swaps the name for that call only). No state is added to CD.
- Quantity opens at the supplier's limit, and the limit caps typed values, +1k and the up arrow. One exception kept on purpose: the food-shortage mail pre-fills thirty days of deficit, which can exceed one state's stock, and that flow is untouched.
- The red ring: a product row the chosen supplier has none of carries the ring, cannot be selected, and a tap says "<supplier> has no <product> for sale.", naming the state or "the world market". It is a seller-stock state and it follows the supplier dropdown. Buy and Instantly are blocked with the same reason when the supplier has none of the selected product.
- Instantly is a flat gem price carried on the offer (per-1000 price / 250, floor 2), the same at one unit and at the whole limit, and it delivers at once. Our proportional price (contract price / 250) is parked behind R25.gemRate, default off, and written up in IDEAS.md. The old trade Instantly charged nothing: doTrade(1) only checked gems. This lane charges the offer's price and delivers through finish, so the delivery is recorded like any other.
- Parked behind R25.tradeExtras, default off, code untouched: the escort convoy toggle (+12% cost), the raid risk line, the Delivery row and the your-stock row. Standing buy, Standing sell and Report stay: they are the only way in to standing deals and the trade report.
- No embassy gate was added to one-off contracts. MA 3 has one and ours does not, but adding it changes the live economy, so it is a decision for Ahmed rather than a parity fix.
- Save gate #p3t99b: a save carrying a prepaid contract (due day from the old formula, coins already spent at signing) is written with svSave, read back with svLoad and svRestore, then ticked past its due day. It keeps its due day and quantity on load, delivers exactly once with its full quantity, is charged nothing more (the delivery tick's coin change matches a normal day's income), leaves the queue, and only contracts signed after the load use the offer's terms. Coins leave at signing and nothing is re-priced at delivery, so a due day cannot move; that is asserted, not assumed.
- Also fixed in passing: trUpd called setSelectionRange on a number input and threw on every keystroke. The quantity field now repaints the price in place instead of rebuilding the dialog, so the price follows the quantity as it is typed and the caret stays.
- Fixed at 390: with the world market selected the quantity is six digits and the field was 58px wide, so it showed only the leading digits. The row now uses 34px step buttons and 6px gaps, the field is sized from the digits it has to show, the spinner space is dropped, and the field is a text field so it carries the thousand separator MA 3 shows (641,703); setQty reads the digits out of it. The whole value is in the field at both 390 and 844. A full-value line under the row remains as a fallback for a value too long for the row; it does not appear at the world market's opening quantity.
- #trd5 asserted the button read "Sign contract"; it now asserts that the contract button exists (doTrade(0)), because the button reads "Buy" in the MA 3 shape. #trd5 produced no audit line at fee53f9 either, so it is stale, noted.
- Not built here, its own package: the trade history screen (the 180-day table with Buy / Sell / Sell Everything, Date, Quantity, Cost, State and an in-flight row with a countdown and a progress bar). Our trade screen has no equivalent.

## 46. The nine unlock gates, re-homed (pk88, verifier round 1)
- Correction to 44: those nine card names really are gone from the tree (the live cards are a different, newer set), so their buildings and units were ungated. Each gate is now on a surviving card in the same branch, at the deepest surviving level unless a clearly named card exists shallower. Gate to card:
  - water plant (was Desalination Plant) -> Hydroelectric Power Plant (Economy, level 5). Same water works, and it shares the card with the hydro plant; two buildings on one card is intended here.
  - port (was Port Expansion) -> Favorable Conditions (Economy, level 5).
  - rail hub (was Rail Network) -> Iron Mine (Economy, level 5), the steel a rail network is built from.
  - bank (was Trade Hubs) -> Tax Tolerance (Economy, level 4). The deepest row has no money card, so the nearest surviving money card.
  - lab (was Smart Grid) -> dropped. Every research card needs the lab, so the gate was circular.
  - airbase (was Satellite Targeting) -> Base Activation in Neutral Zones (Warfare, level 3), the only card about basing.
  - barracks (was Veteran Training Camps) -> Recruitment of High-Level Officers (Warfare, level 5).
  - APC (was Armored Bridge Layers) -> Improved Logistics (Warfare, level 5).
  - helicopter (was Drone Reconnaissance) -> Increase Lifting Weight (Warfare, level 4).
- Checked in the built tree: with no research the APC screen reads "Needs research - This needs the Improved Logistics card in Warfare", and with that card at level 1 the train screen opens normally. The same table drives every gate.
- The embassy gate on one-off trade contracts stays out, on the ruling that our standing buy and sell already require an embassy (visible in the trade dialog) and that MA 3 gating one-off buys has no screen behind it. Nothing changes in the live economy on an unverified claim.

## 47. Build cards copy MA 3's numbers, and rows stop overlapping (pk88, lane/provinces)
- Per-province construction was dropped before any code: MA 3 has one country-wide build list and one national pool. The idea is parked in IDEAS.md.
- Cause of the overlapping rows: a later rule fixed every build card at 120px while the card needs about 160px, so names were cut by the row below at both sizes. Cards now size to their content and the grid scrolls. Alternative: shrink the art further; rejected because it would change the look he likes.
- Every non-Power card now shows its own production per day and its own electricity use under the name (Power cards already showed output). The numbers are the same ones the Build dialog uses (base output times the economy research bonus).
- The finish-date badge is one block under the card, in the same place on every tab (it was absolutely positioned and clipped on Industry).
- Not changed, waiting for the owner's answer: the "No deposit" tag and the Industry header (production sum). Instantly stays priced in gold (earlier decision).
- Gate #p3t98 queues one build per tab, then fails on any overlapping row, any card without its numbers, or any tab without a date under a queued card.
- (pk88 follow-up) The "No deposit" tag is behind window.FLAGS98.depositTag, default off, code intact; the deposit rule and its toast are unchanged. The finish-date badge now sits inside its own card face under the cost chip, wraps to two lines on narrow cards, one badge per card (all orders of that type: "+N" is the total, the date is the soonest). Gate #p3t98 checks the badge is inside its card with no overflow.
- (pk88 follow-up 2, verifier round 6) The finish-date chip is two fixed lines: "+N" on top, the date under it, each line unbroken, so "12-22-2025" never splits at 390. The N is read from the same queued count the card's green number uses, so the chip and the green number always agree. Every card reserves the same 26px chip space (a hidden placeholder where no order is running) and a per-row pass lifts the other faces to the tallest in that row, so a card with an order is never taller than its neighbours. Port is not on the locked list: a fresh EGY game already owns two ports, so the list stays at the 15 main recorded.

## 48. MA 3 parity research: organisations, festivals and the UN cluster (2026-12-05)

Written from main's decisions of 2026-12-05. Evidence: research catalogue rows 60 to 79, briefs sections 6 to 9. Governing rule for all of them: **reproduce every SEEN element exactly, stub or leave inert everything NOT SEEN, invent no mechanic, and mark every placeholder with a PLACEHOLDER comment in code** so it is findable when the real behaviour turns up.

**Organisations (briefs 6.7, section 7)**
- O1 Requirements never gate Apply. Apply is lit at 13 / 0 / 0 in the shot, so it stays lit at any progress and pressing it charges the printed gold. The percentages are informational only. *Why:* gating would contradict SEEN evidence.
- O2 The requirement arrow opens a one-line detail sheet (text plus current progress) and never navigates away. *Why:* nothing in the shot implies a destination.
- O3 The 30-day review is a real timer that blocks the benefit; the gem button skips the timer, not the requirements. INFERRED, logged. *Why:* review time with a clock plus a separate gem price only reads as timer plus skip.
- O4 A state may hold several memberships at once; no leave action, because no leave affordance is on screen.
- O5 Only IMF and WTO get working dialogs. The other six banners are present, pressable, open nothing. *Why:* their benefits, requirements and prices are NOT SEEN.
- O6 No gem formula is encoded. Printed gem prices (IMF 10,015, WTO 4,015) show and work; everything else is inert. *Why:* two data points are a lead, not a rule.

**Festivals (briefs 6.8, section 8)**
- F1, F2 The tiles are inert: grid, names, prices, back arrow, nothing else. No purchase, timer, effect or cooldown invented. *Why:* the screen shows a price and a name and no control at all.
- F3, F4 The ratings link stays a doc note, not a mechanic; hosting versus attending is not wired either way.
- F5 Ship MA 3's names exactly as printed, FIFA World Cup included, revised the same day from an earlier generic-names decision which is withdrawn. *Why:* the build is private and never published, and Ahmed checks our screens side by side against his own, where a renamed tile reads as a mismatch. The eight names live in **one table**, not inlined, so a future public build swaps eight strings in one place. The trademark note in briefs 8.3 is why that table exists.

**United Nations (briefs 6.9, section 9)**
- U1 The four padlocked resolution categories stay locked and non-interactive, exactly as the shot shows. No unlock condition invented.
- U2 FOR/AGAINST is a forecast, not a live tally, and comes from a documented PLACEHOLDER model (allied states for, hostile against, neutral split by tension), replaceable in one place.
- U3 Add introduces the resolution; the player's own vote is implicit and counted in the forecast. No separate vote UI.
- U4 The 339 is days left before the resolution's own expiry date, not the 30-day voting window. *Why:* 339 cannot be a 30-day vote.
- U5 Resolutions are global: every state votes and the player can be targeted. PLACEHOLDER, logged.
- U6 The count in "tension (n)" and "neutrality (n)" is a number of states, not points. Nothing moves it; the list is read-only and the pin jumps to the state on the map. *Why:* what moves tension is NOT SEEN, so nothing moves it.
- U7 The ratings button is present and inert until its cost and effect are seen.
- U8 Relationship Level, Religion and Ideology are present and inert.
- U9 The State/Product list (catalogue row 64) is aid requests, not trade, and belongs to this cluster. No trade lane touches it. INFERRED-SETTLED on three reasons: the per-row verb is Help; All countries is the only row priced in a coin while every state row carries a product; the IMF requirement counts aid sent to other nations.

**Scope:** sections 7, 8 and 9 do not start building on this decision set. Main opens that milestone after the current one closes; the briefs are now build-ready so a lane can start the day it opens with no question coming back.

## 49. Parking lane (lane/parking, base fee53f9): what came off and what stayed
All switches live in `window.CFG_PARK` (index.html, first script); 1 = our addition parked, 0 = restored. Logic is untouched in every case.
- **Step 3, Advisors chat entry: HELD, not shipped.** Reason 1: no reference screenshot settles whether MA 3 has this entry in the same bottom-left cluster. Reason 2: the badges are a fixed 3x2 grid (menu, treasury, advisors / missions, research, army; #47, `#bl` grid rules with `display:flex!important` cells), so hiding one leaves an empty cell, which the no-hole check forbids. Parent decision: leave the entry and the grid exactly as they are; the research lane is settling it from the new shots. The pk87 system is untouched.
- **Step 4, minister popups:** `minister_face` removes the portrait and the person's name from the seven indicator popups (advisor31). Role title bar, one-line meaning, "What affects it" bullets, deep-link button and Close stay. incomeTip22 and econModal never carried a portrait or name, so they are unchanged. The Military might popup was already ref24-shaped.
- **Step 5, missions:** `mission_extras` removes the Priority pill and the photo thumbnail on the active mission (its icon stays, like the Available rows). Drop, Accept, Claim stay.
- **Step 6, inbox:** `inbox_tabs` removes the six-tab strip and forces the one list (all mail). Mail types are still stored and routed. The separate Diplomacy letters screen (opened from diplomacy) keeps its own strip so a player is never stranded there.
- **Steps 7 and 8 (government cards, rankings): deliberately not touched**, per parent instruction (research lane found those screens are a different shape).
- Not in this lane: deposits, build-card pass, trade dialog, research hub.
- **Step 6 follow-up (same switch, `inbox_tabs`):** the Diplomacy letters screen (S.mtab11==='dip', opened by the diplomacy deep links) carried the same six-tab strip and now has none. Because that strip was its only way back to the full list, a capture-phase click on any plain `openMail()` entry (the HUD envelope, the Inbox and Back buttons) resets the tab to All, so the envelope always opens the one list. Checked with a real tap at both viewports.

## 50. Bug package (tester session on pk88)
- **Chief of Staff line:** `chiefLine()` replaces the hard-coded "Egypt, sits at N relations." It names the one real ally (a standing alliance) or real rival (`relTable().rivals`) with the strongest relation (furthest from 50), as "Our closest ally, X, sits at N relations." or "Our main rival, X, sits at N relations."; with neither it says nothing about a state. Checked on LKA (no sentence) and EGY (rival Ethiopia, 16).
- **Story decision burn:** reproduced on LKA. The oath lapses by the clock (12 days) while its card is open: the chapter is recorded as "No answer" and the card stayed on screen showing live-looking options, and a click on one did nothing, with no message. Fixes: (1) a click outside the card no longer closes it (the pk84 scrim handler honours `data-keep`); only the X or an option closes it, and closing with the X says "Not answered yet. It stays open in your Inbox."; (2) if the chapter lapses while the card is open, the card is replaced by a plain notice that it passed unanswered after N days and that nothing pressed was recorded. The clock is not paused (MA 3 behaviour not seen).
- **Root cause of the tester's burn (reproduced on e3b62a0):** the oath lapsed after 12 days with its card still on screen; the next day a different decision fired (e2_hydro_low on LKA); the stale card's option buttons call `pick9(i)`, which answers whatever `S.scene9` is now, so the click answered the other event (coins 56.8k to 54.5k there), left the oath as "No answer" and wrote no "You chose" line. That is also the 1.5k: it was the cost of an option of a different event. A real tap on the live card of the oath records the pick, writes the mail and charges exactly 3% (-1.7k) as stated; a click before the lapse cannot charge without a record.
- **Fix beyond the notice:** every decision card is now bound to the decision it was drawn for (`openScene9` remembers its id, `pick9` refuses and says "That decision has already passed. Nothing was chosen." if the current decision is a different one, and closes the card). Checked by swapping S.scene9 under an open card: coins unchanged, other decision untouched.

## 51. Inbox list at 390x844
Title wrapped mid-word and the unread dot sat on the title. At max-width 420px the row stacks icon over text and the dot goes to the row corner (prem/kit60.css, classes mr11/md11 added in index.html). Pane geometry and copy unchanged. 844x477 unchanged.

## 52. Game pace and distance-based delivery (pk89)
- The length of a game day is one constant in one place: `DAY_SECONDS` in index.html, 8 seconds, with `dayMs()` and `fastMs()` beside it. `setSpeed` and `resume50` both read `n===1?dayMs():fastMs()`, and nothing else in the file carries the old 2600/900 pair. Changing the pace of the whole game is one number. `fastMs()` is `dayMs()/2.9`, the ratio the old clock used. The HUD's fast button is `setSpeed(5)`, so fast is the same faster interval, not a third speed.
- Delivery days come from the distance between the buyer and the seller state in three bands: a neighbour (dist 380 or less) 3-5 days, the same region (1200 or less) 8-12, far 20-30. Inside the band the position is 60% product weight (0.8 for water and food up to 1.35 for engines) and 40% a hash of the two state codes, so heavy goods travel near the top of their band, light goods near the bottom, and the same pair always reads the same number when the dialog is reopened. The band edges are hard limits. Instantly still skips the wait.
- `trDays()` returns the offer's own days, so the Buy label, the contract that `doTrade` queues and the delivery that `finish` records are one number. The trade dialog's `Buy N d.` is that number.
- Construction days follow a size tier from the building's cost: up to 3000 is small, 5-15 days; 3500 and up is large, 30-60 days, scaled inside its band. Applied to the building table, so the build card's finish date, the "Builds in N days" line and the queue all read it. No build-panel layout was touched.
- Long-haul orders tie coins up through the existing prepaid rule: `doTrade` takes the coins at signing and queues `left = trDays()`, so a 30-day order has the money out of the treasury for 30 game days. Nothing new was needed.
- Gates: new #p3t100a covers the constant, the three bands, the same pair twice, the Buy label against the queued days, light against heavy inside the band, and the construction bands. #p3t99a's old assertion that delivery days must differ by product was replaced: days differ by product only inside the band now, and by country always. #pf12 waited 6 seconds at speed 1 expecting 1-4 days, which assumed 3 seconds a day; it now waits `dayMs()*2+200` and expects about two days.
- Measured with real mouse taps on the HUD: play advanced 2 days in 17.0s (8.5 s/day), pause moved 0 days in 10.0s, fast advanced 3 days in 10.0s (fastMs 2759). The tutorial's first step pauses time by design, which is why a tap looks like it did nothing while the tutorial is up.

## 65. Nuclear Program: three cards, and where they open (pk94, lane ma3-spy-nuclear)
Catalogue row 13 is a screen of three cards: Nuclear Program, ICBM with a count and a missile icon, Nuclear War with a launch action. It opens from the military menu's existing Nuclear Program tile (`milGo(4)`), which used to raise an info modal; `nukeModal` is repointed to the new screen so every old caller lands on it too. The cards do what the shot shows and nothing more: card 1 carries the warhead count and the build action (the existing `buildNuke`: 20 uranium, 50 rare earth, 100k coins, 20 days), card 2 shows the warheads loaded as a read-only count with the missile icon, card 3 carries Launch. No cost, timer or unlock is invented for the screen itself; the build cost line on card 1 is ours, because a player has to be told what a warhead costs somewhere and MA 3's shot has no build step at all.

## 66. The ICBM count is the warhead count (no second inventory)
`S.nukes` already exists and is what the existing Nuclear War action checks (`need: S.nukes<1`). The ICBM card reads that same number rather than introducing a missile inventory, so "warheads ready 2" and "ICBM 2" are one fact and the launch cannot disagree with the count. Launch is inert with a reason ("No warhead ready") at zero, and at one or more it opens the country picker and the existing strike action's own confirmation, so the blast, the retaliation and the relations hit are the ones the game already applies.

## 67. Espionage becomes a dialog, and it replaces the old one-tap action
Catalogue rows 15 and 17 show title = country name, a banner that doubles as the error surface, "Gather intelligence about this state's army", an Operation Objective dropdown (Troops / Factories / Resources), a spy count with an up arrow and +10, an inline Hire beside "Spies: n", a Cost line, and Instantly + Hire. That is now what the Espionage action opens, from the military menu and from any other caller (`openActModal` is intercepted when the action is `spy`), instead of firing the old 12,000-coin instant reveal. The objective decides what the report says: Troops names their army power (real `CD[iso].army`), Resources names their treasury (real `CD[iso].coins`), Factories names an arms-factory count estimated from their army size, and every report says it is an estimate because intel in this game already says reports are never exact.

## 68. The numbers are ours, and they are labelled ours
MA 3's shot shows 32 coins and 32 gems for one operation; we do not copy those. Our scale: a spy costs 4,000 coins plus 1,500 per spy-network level, an operation costs 1,500 coins per spy sent, paying in gems to run it now costs `round(cost / 2500)` gems, and a hired operation runs 3 days (the days the old espionage action already took). Exposure stays in the family of the existing rule: 5% per spy sent, reduced 10% per network level, capped at 50%; caught agents cost 8 relations and write a failure letter instead of a report.

## 69. What the banner and the greyed buttons mean
The banner overlay says "Spies - not enough spies" exactly when the spies you have are fewer than the number the operation asks for, which is what the shot shows at 0 spies. Instantly greys when you cannot pay its gems or are short of spies; Hire greys when you cannot pay its coins or are short of spies. Pressing a greyed one anyway gives a toast with the same words, so the state is legible without colour.

## 70. Hire spies: inventory, and what the red delta is
Catalogue row 16 shows a binoculars-and-Spies header, a price chip with a red delta and a + button, Quantity with an up arrow and +10, and Cancel / Hire. Hiring adds spies to a real inventory (`S.spies65.n`) that the espionage dialog spends. The chip prints the total for the quantity, and the red delta is how far the current per-spy price sits above the 4,000 base, which is what moves as your spy network grows; MA 3's own delta rule is NOT SEEN, so this is our reading and it is written here rather than hidden.

### 66 follow-up (verifier round 1): the warhead is spent when the strike is ordered
The first cut only read `S.nukes` on the card, and the strike itself decrements it when the 6-day action finishes, so with one warhead the card still said 1 while the order was in flight and a second launch could be queued on the same warhead; both resolved and the arsenal ended at -1. That is inherited behaviour (the check and the decrement live in the existing `nuke` action), but the new card put it one tap away and my earlier sentence "the card and the launch cannot disagree" was wrong in that state. Now `runAct` takes the warhead at the moment the strike is ordered and a hold counter cancels the completion's own decrement, so the count drops when the order is given, a second launch with an empty rack is refused with a toast, and the arsenal cannot go below zero. Gate `#p3t65c` does exactly the verifier's sequence: one warhead, launch twice, second refused, completion resolved, count never negative.

### 67 follow-up: the Orbital Satellites perk, and 40px targets
The operation price now asks `actCost` for the espionage action first, so the space research perk that promises free espionage still zeroes it; when that price is zero the dialog reads "Cost: Free, satellites" and Instantly carries no gem. The inline Hire and the hire dialog's + are now 44px in both directions, measured by gate `#p3t65c` (hireH 44, plus 44x44), not eyeballed. `prem/nuc65.js` is in `sw.js` CORE, so an installed or offline client gets the module; `tests/sw_gate.py` passes at build 20261206010000.
## 59. United Nations hub (brief 9.1, U8)
Six tiles, three across two rows. Only "United Nations" and "International Organizations" open anything; Relationship Level, Help, Religion and Ideology are drawn and inert (U8). The six tile pictures are not in the screens we hold, so each tile carries a placeholder glyph (`un`, `embassy`, `shake`, `info`, `dome`, `parl`) under its label. PLACEHOLDER: swap the six glyphs when MA 3's art arrives; the names, order and grid do not change.

## 60. International organisations grid (brief 7.1, O5)
Eight hanging banners in MA 3's order, four across two rows: IMF, WTO, Interpol, WHO, WIPO, IMO, IAEA, ILO. Only the IMF and the WTO open a dialog (O5); the other six banners are drawn and inert. Emblems are the three-letter code in the banner's roundel, since MA 3's emblem art is not in the screens we hold.

## 61. Admission dialog (brief 7.2-7.3, O1-O3)
X, emblem, name, the benefit line, "Admission requirements:" with three cream rows (teal arrow, live percentage in brackets), the review line, then the footer: amber `Instantly <gems>` and teal `Apply <gold>`.
- **O1 WITHDRAWN 2026-12-05, it was wrong.** O1 said requirements never gate Apply. Gameplay footage shows MA 3 refusing the application outright: "You must meet all of the organizations requirements before you apply", with a single Close. O1 shipped a real defect - it took 5,000,000 gold from a player who met nothing, which is the worst kind, because it charges for something that can never happen. See DECISIONS 65 for the gate and its exceptions. The arrow still opens a one-line sheet with the requirement and its progress (O2).
- Apply charges the printed gold and starts a 30-day review; a second Apply is refused with "The application is under review for N more days". Instantly needs a review already running ("Apply first"), charges the printed gems and skips the timer only (O3). IMF: 5,000,000 gold / 10,015 gems, tax +5%. WTO: 2,000,000 gold / 4,015 gems, selling +5% / buying -5%.
- The review is a real timer that elapses with the game clock; on admission a newspaper line is written.
- **The benefits, and what actually moves:** the IMF's "Tax revenue: +5%" is wired. `perDay` is wrapped in the same file and adds 5% of the daily tax income (`S.taxes*(S.taxr||20)/20`) while the IMF membership is active; measured on a live game at 390x844, net per day went from 49.36 to 61.21 coins (tax base 237, so +11.85). The review blocks it: nothing is added until the 30 days elapse.
- **The WTO's benefit line is the purchase half only.** The card reads "Purchase price: -5%". It is wired through `trPrice`, the same hook the escrow, sanctions and sea-price systems already wrap (index.html:1965, :2140, :2675), so the dialog's price, the queued contract's `paid` and the coins actually taken are one number: on a live game a 1,000 wood contract from Saudi Arabia read 1,028 and charged 1,028, then read 976.6 and charged 976.6 with the WTO membership active, and the queued item recorded the same 976.6.
- **The selling +5% half is not printed.** It is not that the hook is missing, it is that there is no single sell-price function to wrap: each sell site reads the global RPRICE table directly (index.html:1081; the smuggling sale at :2132, the parking lane's Sell Everything the same way). Wiring it means touching each site or adding one shared sell helper, which is a change outside this module. The line goes back on the card the moment that helper exists. Printing it now would be a promise the build does not keep.
- The six organisations without dialogs print no benefit either, because the brief gives them none: names and emblems only.## 62. Festivals (brief 8, F1-F5)
Eight tiles, four across two rows, in the order and at the prices MA 3 shows: Concert 10,000; Fair 25,000; Film Festival 50,000; Carnival 80,000; Davis Cup 100,000; Rugby World 200,000; Olympic Games 500,000; FIFA World Cup 1,000,000. Each tile is a photo block, a price strip with a coin, and the name. No control of any kind (F1, F2); the back arrow and Close sit in the footer.
- **The whole shop is behind a flag and OFF in this release** (parent decision, 2026-12-05): a shop whose eight tiles carry a glyph where MA 3 shows a photograph reads as unfinished. `window.UN80_FESTIVALS = true` set before the module loads, or `UN80.festivals(true)` at runtime, turns it on: the menu entry appears and `openFest` draws the grid. With the flag off the menu shows only "United Nations" and `openFest()` opens nothing; both states checked with real taps at 390x844.
- The photo block carries a placeholder trophy glyph: MA 3's eight photographs are not in the screens we hold.
- The price strip is 9px with a 9px coin so that `1,000,000` fits a 51px tile at 390 wide. At 12px the leading digits were clipped and unreadable; seen on screen and fixed, both prices and the grid re-checked at 390x844 and 844x477.

## 63. Resolutions (brief 9.2-9.4, U1-U4)
- Five round category tiles; the first (Military Unit Training Embargo) is live and the other four are padlocked and do nothing when tapped (U1).
- Seven timeframes: 1, 2, 6, 9 months and 1, 2, 3 years. The "Voting timeframe: 30 d." bar is a fixed line and does not follow the timeframe menu, because the brief fixes the bar and says nothing about it changing.
- The second control switches with the category: a state picker for the army and weapon categories, a product picker for the production ban. The state picker is the plain alphabetical flag list with no search (row 76).
- "Estimated number of votes:" collapses to the two numbers, FOR green and AGAINST red. PLACEHOLDER model (U2): a state at 65 relations or more votes for, 35 or less against, and in between splits by tension; the vote weight is the state's army. Nothing else in the build moves it.
- Add records the resolution on the panel: the card shows the category icon, "Name (expiry date)", Read More, the days left, and the FOR share as a green bar. Expiry is the chosen timeframe in months times 30 days (U3, U4).

## 64. Diplomacy and ratings (brief 9.5-9.6, U6, U7)
- "▼ State | Diplomacy" header, then one row per state in alphabetical order: flag, name, the class word with the state's own diplomacy value in brackets, and a pin.
- **U6 withdrawn 2026-12-05.** The bracket is NOT a count of states; it is that row's own diplomacy value. Gameplay footage shows the numbers running 48, 49, 50, 49, 49, 48 down one list, and a single state's own country panel prints "neutrality (50)" for itself, which a count cannot do. Each row now prints `Math.round(S.rel[iso])`, the same number the row already carried, in the same "class (value)" shape; the pin, the lock on the first row and the row styling are untouched. Read off the screen at 390x844 and 844x477: Afghanistan neutrality (54), Albania (68), Algeria (36), Armenia tension (15), and every row's bracket equals that state's own relation value.
- The class words and their thresholds - tension at 35 or below, neutrality above it - are ours, not seen.
- **Row layout at 390 (fix, 2026-12-05):** the first row carries one 28px slot instead of two - its pin keeps its own behaviour (tap closes the sheet and recentres the map, camera V.k 0.55 to 1.6) and the lock is a 16px badge drawn inside that slot's corner - the largest that still keeps the row inside the panel body at 390 (badge right edge 299 against a body edge of 314, row right 304), so nothing runs past the edge; the value column is 11px and the row gap 6px so "neutrality (54)" stays on one line and leaves the name room. Measured in the DOM: no row's right edge passes the panel body (304 vs 314 at 390, 675 vs 685 at 844), the first row's name box is 69px against 69px of text so "Afghanistan" sits on one line, and the value reads on one line at both viewports. The brackets are untouched.
- The pin recenters the map on the state; the first row's pin is locked (drawn, disabled).
- The ratings explainer keeps the text and the "Increase the President's Ratings" button inert (U7). It is reached from the diplomacy footer.
## 53. MA 3 screens, lane ma3b: where it lives and how it is built
- One new module, `prem/ma3b.js` (styles injected from it), loaded by one script tag in index.html, listed in sw.js and in tests/stamp.py. State is `S.ma3b`, created on first use, so old saves load untouched. The module wraps `openGov`, `finish`, `trPrice`, `armyPower` and `tickDay`; nothing else in index.html changed.
- Entry points: one strip at the top of the Government panel (Laws, Offices, Rankings, Trade history). The hub strip is the fixed badge grid and stays untouched. PLACEHOLDER: MA 3's own entry (gavel and ministry tabs) is not reproduced.
- Frame: parchment panel, scrollbar right, round back button outside the panel, same at 390x844 and 844x477.

## 54. Laws (brief 1, section 6 L1, L2, L3, L5, L7, L8)
- Twelve laws from a data table (`MA3B.LAWS`), card order and wording as in row 68. Card: art, effect lines only, green or red per line, no title, cost or timer. Dialog: art, name, coin line with an inert + stepper, effect lines in maroon, Cancel, Select with clock and 365 d.
- Select charges the cost, runs 365 days, then drops silently with a toast. Select on an unaffordable cost is refused with "Not enough coins" (PLACEHOLDER, not on a shot). One law per family replaces the old one (L3 working rule).
- Names and costs: Full Mobilization 200,000 and Flourishing Export Trade 300,000 are SEEN. Every other name and cost is ours (PLACEHOLDER). Which card carries those two names is INFERRED (bulldozer, chest).
- Effects wired (gate `tests/ma3b_gate.py`, buy it, read the number before and after): buy and sell price pair (`trPrice`, sell quote), military goods production (`perDay` armor etc), resource and food production, factory/mine/food/weapon construction time (queue items shave days), international relations per day, chance of attack, the pram law, approval and population.
- Numbers that did not exist, re-pointed (ours): "ratings +100%" doubles the approval target, capped at 100. "Chance of attack" makes the ultimatum check see our defence 10% lower. "Birth versus death" means no positive population growth while the law is on. "Relations +0.015 a day" adds that to every state each day. Iron Order's population cut is one-time at purchase. Laws expire after 365 days.
- The grid does not mark active laws (L6 not settled).

## 55. Government offices (brief 2, G1 G3 G5 G7)
- Order, titles, "?" portrait, hammer on Housing and Power Industry, (i) on Housing and the service card, wide service card with "N per day" chip and 20 pips. Banners are drawn here.
- Hire dialog: tiers IV to I, Roman badge, bonus line, cost line, one Hire button, no gem button. IV is locked, no price, "Not available in this build" (G3). Tiers I to III cost 500, 1,000 and 1,500 coins per day (SEEN for the Chief of General Staff; reused for all other offices, PLACEHOLDER, with our own lever wording).
- Hired card (G7): portrait, name, tier and per-day cost on the banner; Dismiss is in the hire dialog. Names for Finance and General Staff come from the named characters (P3CH); the rest from a small own list. A second hire in one office replaces the first, no refund (G2). The first day is paid at hiring, then daily; no coins means the office is left with a toast.
- Pips (G5): a pip is 1/20 of full funding at 70 per pip, tap sets funding. Shown at 10 filled and free until the player first taps a pip, so existing saves do not start paying 700 a day. Funding is off at 0 pips (tap the selected pip again, or Turn off); the first funding asks to confirm the per-day cost. Effect (ours): deaths on a starving day are cut by up to 50% at 20 pips. Pips are 26px at 390.
- Effects wired, tiers I to III at 5%, 10%, 15%, gate-proven per tier: Power = electricity output, Construction = all build speed, Finance = tax income, Commerce = selling price, Central Bank = interest on loans to other states, CGS = whole-army power, Land = land units, Fleet = ships, Space = space research speed, Housing = population growth.
- Re-pointed (ours): Housing has no construction to speed (no housing buildings), so it raises population growth. Commerce, Central Bank and Space levers renamed to what the engine has. Daily salary is charged per hired office.
- Hammer opens the build panel (G1).

## 56. Rankings (brief 3, R1, R2)
- Header "State / Military Power" with fist, alphabetical rows with flag, name, number with separators, one action slot. Number is our `CD[iso].army`, so the figures differ from MA 3's (data, not shape).
- One action slot (R1): on the military tab it opens the army view (attack screen) of that state; disabled on our own row (our own row is bold; R5 open). The "▼" is a marker only (R3). Metrics live in one `METRIC` object (R2).

## 57. Trade history (brief 4, T1 T3)
- Header sentence verbatim, Buy / Sell / Sell Everything, four columns, shield with gem and coin, Bonuses footer (inert). In-flight rows come from the live queue: green Buy, days left with clock, progress bar, play button, quantity with product icon, cost, flag. Finished rows come from a log written when a delivery lands (`finish` wrapper); contracts signed before this build show as in-flight only.
- Buy and Sell filter, tap again to clear (T3). Play expedites for prestige at the trade dialog's own rate (T1), with a confirm. Sell Everything confirms, then sells every resource at the market price (PLACEHOLDER wording and mechanic, T2). Sell rows print red (T4 PLACEHOLDER). Rows older than 180 days are hidden, not deleted (T6).

## 58. Gaps left open in this milestone
Entry from the MA 3 hub tabs, (i) popup copy, Sell wording, Bonuses drawer, Sell Everything wording, expiry behaviour of laws. All carry PLACEHOLDER in `prem/ma3b.js`.

## 59r. Research day ladder: 43 / 86 / 172 / 344 / 688 by column (lane research43)
- Days belong to the COLUMN, not the card: every level-I card 43, II 86, III 172, IV 344, V 688, in all four branches (`RCOST=[43,86,172,344,688]`, `RCOST1` all 43). SEEN: the figure is research duration in days (Iron Mine popup "Research 43 d." with "Instantly (gem 22)", the same 43 at 2/5 and at 4/5 in another recording, 86/172/344/688 on every level II to V card on the industry, military and domestic branches in the Ahmed recording, catalogue rows 109, 112 and the 115 s frame). Replaces our old 25/87/174/348/696 with 25/25/44/44/44 in column I.
- Not seen, so ours: one figure for all five levels of a card (INFERRED, higher cards were only seen at 0/5); the 4th branch (Space) names and days; the research-contract cut (8% per partner, cap 40%) shrinking the printed days.
- A finished 5/5 card prints no day figure, only the bar and 5/5 (SEEN). Remaining days show only on the running item (SEEN: 42 d. against the 43 d. card).
- Instantly price stays ceil(days/2) gems: 22 for a 43-day card (SEEN), so 43, 86, 172 and 344 gems for columns II to V. Values above 22 are not seen.
- Old saves keep their stored left/total on running research; new starts use the new days.
- Follow-up (one number): the card, the dialog line and the Research button all print the same effective days (`effDays`, base ladder minus research-contract cut, divided by lab speed). Lab speed (`rate42`) was a PENALTY: a fresh game with one lab ran at x0.72, so a 43-day card took 60 days and the dialog said "2 months (60 days)". It is now normalised so a fresh game is x1.00 (one lab, scientists and funding at their starting level) and labs, scientists and funding only raise it; a blackout (power short) still halves it and the dialog shows that. The extra +3% per lab that the tick added on top of the shown speed is gone, so the shown number is the one the clock uses. A finished card's dialog says Completed with no Time line.
- Blackout is kept and explained: when power demand exceeds output lab speed halves, every card reads double (86 where 43), the dialog's Speed line is followed by "Power shortage: research runs at half speed until electricity covers demand." and each unfinished card carries a small red bolt next to its days. Ours, not seen.
- Tick drift fixed: lab speed was 0.9999999999999999 on a fresh game (0.7+0.1 is not 0.8 in floating point), so a 43-day card left a 4e-15 remainder and landed on tick 44. `rate42().r` is now rounded to 3 decimals and the card, the dialog, the button and the tick all use it. A bonus that moves the number is named in the Speed line: science focus (domination bonus, +10%) is listed beside labs, scientists, power and funding. The research gate stubs power use and the domination bonus and seeds Math.random, because those change daily on their own and made a long run drift; with them fixed it is deterministic (6 passes in a row).
- Power state is stated once per surface: in the branch header the long line "Labs at half speed: power shortage" shows when there is room, and the compact marker shows only when that line is hidden (390). Never both in one bar. The "Power deficit" pill is the alert.
- Live numbers: while the branch screen is open the cards re-read the rate every 0.7 s and after every day tick (`r43live`), so a card always shows the days at the CURRENT rate: idle cards effective days, the running card days left at the current rate, bolt on unfinished cards in a blackout. The header marker and long line are re-evaluated the same way (`r43hdr`). The dialog's own Time line is a snapshot taken when it opens.
- Live dialog (ours): the open card dialog re-reads Time, Speed, power warning and the button's days on the same 0.7 s re-read and after each tick as the card behind it. Rule: every number that says how long something takes is days at the current rate.
- Running card dialog (ours): Time, button, card and the single 'Researching now: N d left (P%)' line all show days left at the current rate and re-read live. Full duration is dropped.
- Budget sums (ours): the four tax lines use largest-remainder rounding to add to the printed Tax collected per day; Budget tab prints exact whole numbers (6,780 not 6.8k) so printed parts add up; the monthly report rows are whole days x 30 with Other income as the balancing row. Gate: tests/sum13_gate.py.
- Balancing row (ours): one name on both tabs, 'Other items (balancing figure)', coloured by its sign. Borrow and Repay rows show a short figure (54.2M) and a 40px row so nothing clips.

## 65. The organisations set, completed (brief 7, recording 2026-12-05)
- **The gate.** Apply now refuses unless every gating requirement reads 100%, with MA 3's own sentence and a single Close, and it takes no money when it refuses. Checked with real taps: Interpol at 0% showed the sentence with coins unchanged at 1,000,000,000 and no membership; the IMF with its three rows at 100% charged exactly 5,000,000 and started the 30-day review.
- **Eight banners, seven dialogs.** The IMO's detail screen has never been seen, so its shield is drawn and inert; the other seven open the one template. Every bonus line, requirement and price is the recording's: IMF 5,000,000 / 10,015, WTO 2,000,000 / 4,015, Interpol 500,000 / 1,015, WHO 500,000 / 1,015, WIPO 3,000,000 / 10,015, IAEA 1,000,000 / 2,015, ILO 5,000,000 / 10,015.
- **Requirements whose system this build does not have are shown, read 0%, and do not gate.** Three rows: WHO "Build 10 hospitals", IAEA "Build 10 diagnostic centers", ILO "Build 100 apartment buildings". The build panel has no civic-service buildings (hospitals, colleges, academies, apartments), so a row like that could never move, and a row that can never move must not lock a player out of an organisation. The words stay on screen because they are MA 3's; the row is marked as not gating in the code and here.
- **OURS, the mapping.** Where MA 3 counts a thing we track differently: "higher educational institutions" and "colleges" and "research centers" read our labs; "police academies" reads our barracks; "top 50 by security" reads the army world rank; "top 50 by protection of citizens rights", "by healthcare", "by education", "by housing stock quality" and "spotted states" read the prestige rank, except healthcare which reads the economy rank; "top 50 by innovation" reads the economy rank; "research agreement with 30 states" reads the number of states at 65 relations or better; "reduce sea pollution levels to low" reads the clean share of our own power (alternative plus nuclear against all power). A top-50 row is 100% inside the top 50 and climbs toward it from below. None of this is MA 3's formula; it is the nearest number we own, row by row.
- **Bonuses wired: IMF and ILO.** IMF tax +5% (measured 49.36 to 61.21 net per day on a tax base of 237). ILO "+3% to the amount of food and resources produced" scales the per-day production the panel already shows (food 2,408 to 2,480, which is 3%). **Bonuses not wired, and therefore not printed:** WTO's selling +5% (no sell hook, unchanged), Interpol's crime rate, WHO's disease mortality, WIPO's construction time, IAEA's nuclear-plant efficiency. Those four dialogs carry the shield, the name, the three requirements, the review time and the two buttons, and no bonus line - a promise the engine does not keep is worse than a shorter dialog. They come back when the number behind each one exists.

## 66. UN vote weights, one per state (parent decision, 2026-12-05)
- **The recording's votes table is seen data and is pinned exactly:** Afghanistan 8, Albania 4, Algeria 14, Andorra 2, Angola 10, Argentina 36, Armenia 2, China 100, Japan 92, United Kingdom 64, Canada 68, Vatican City 50.
- **Every other state derives its own weight from its own numbers, on the same 1 to 100 band the seen values sit on.** `wt80(iso)` in prem/un80.js: that state's population placed on a log scale between the smallest and largest population in the world (positive populations only: with the zero-pop entries in the list the floor became 1 and Pitcairn, a 50-person territory, read 20 instead of 1), raised to 0.85, scaled by 0.8 plus 0.2 of its army on a log scale, and read out as `1 + 99 x that`. The largest state lands at the top of the band, the smallest at 1: India 99, United States 92, Pakistan 89, Indonesia 90, Brazil 88, Russia 88, Nigeria 87, Egypt 85, Germany 82, Israel 73, Pitcairn 1, 74 distinct weights over 240 states.
- **OURS, and why the mapping was needed.** My first version put the derived weights on a 1 to 70 band with a separate army bonus, which left two scales in one table: a large derived state could outvote the pinned China 100 while the pinned Albania 4 could not outvote anyone. The parent rejected that on 2026-12-05 and the derived rows were mapped onto the pinned rows' own 1 to 100 band. Ties are now possible and are left alone: India 99 sits just under China's pinned 100, and the United States 92 ties Japan's pinned 92.
- **The army scales the population term, it is not added to it, and the reason is the bottom of the table.** Added, a tiny territory with a small garrison climbed to 19-20 while the seen Andorra sits at 2, so the smallest states would have outweighted a pinned small state by an accident of the formula. Multiplied, Pitcairn reads 1 and the bottom of the table stays at the bottom. Do not add the two terms back together.
- **Vatican City's seen 50 has no state to sit on.** Our world has 240 states and none of them is the Vatican (the nearest small entries are Pitcairn 50 people and Niue 1,900). The value stays in the table so it applies the day the state exists, and it changes nothing today.

## 67. The tally: votes are states, weights decide (parent decision, 2026-12-05)
- **The clock number on a resolution card is the count of states voting**, not days left and not a weight total: the parent read MA 3's 193 as the real UN's member count. In our world that number is 240 (239 states plus the player's own, which votes for the draft it introduced). The green bar stays the weight share, so the bar and the number measure different things on purpose: the count says who voted, the bar says who is winning.
- **A state casts one vote carrying its own weight.** 65 relations or better votes for, 35 or less against, and in between votes with the side its tension leans to (this replaces the old split-your-army placeholder, which could not produce a whole vote per state).
- **A resolution passes on a majority of the weights.** OURS: the recording shows the bar and never the rule. The rule is written down here, printed in Read More, and applied when a resolution reaches its expiry: `forN > againstN` passes, otherwise it is rejected.
- **The dialog's "Estimated number of votes" is now the count of states on each side**, which is what the label says, with the weights behind them in Read More ("FOR: 10,027 (219 states)").
- **Resolution History for the year** appears on the panel once a resolution expires: category, expiry date, Passed in green or Rejected in red. Seen on MA 3's second screen as a section title only; the row shape is ours.

## 68. Relationship Level, its own tile and four bands (parent decision, 2026-12-05)
- The hub's third tile ("Relationship Level") now opens the state list. The panel's Diplomacy button opens the same screen, so there is one list, not two. The sheet is titled Relationship Level.
- **Four bands.** Tension at 35 or below and neutrality above it are seen in the recording (Armenia tension (15), Afghanistan neutrality (54)). Friendship 36 to 66 and harmony 80 and up are OURS: the other three bands are evenly spaced above the tension edge, so tension ends at 35, neutrality 36 to 66, friendship 67 to 79, harmony 80 to 100. In the default world that puts 21 states in tension, 202 neutral, 14 friendly and none in harmony.
- **The empty harmony band is the data, not the edge.** Measured on a fresh game at 390x844: 239 foreign states, relations min 15, median 46, 90th percentile 64, maximum 78, 14 at 67 or better, none at 80 or better. The only relation of 100 in a start world is the player's own state, which the list leaves out by design. So no foreign state starts in harmony, and the band fills through play, which is what the thresholds are for: the same table already shows 14 states in friendship before anything is done. Setting the United States to 88 and Germany to 92 moved them to the top of the sorted list, so the band draws when a state reaches it.
- **The header chip sorts**: State (alphabetical) -> Level (high first) -> Level (low first) -> back to State, on the same green header row that used to be a static label. The first row keeps its pin with the lock badge; the badge stays on whatever row is first after a sort.

## 71. The battle result screen (lane ma3-spy-nuclear, base 01d68af, stamp 20261206020000)
An attack now ends on MA 3's result screen instead of the war report the war system used to raise. Shape from watched gameplay (briefs 10.5, evidence log 01, video szae-RwOaH4): VICTORY or DEFEAT in large type with a medal badge over a photo of a tank in a field; a two-sided header with both flags and both names and "Experience: n" with an up arrow; two columns headed "<Country> - Losses", each a two-across grid of unit cards carrying a unit icon, one large number and one red number; three buttons across the bottom, Retreat, Plunder and Annex. The screen is built from the battle the engine actually resolved: `resolveAttack` is wrapped once more, outermost, and after every other wrapper has run it replaces their modal. It does nothing when a test has stubbed `showBattle` out, which is how the thousand-run probability gates stay fast.
The war report it replaces carried the front, the occupation, the exhaustion and a Peace deal button. The first two and the exhaustion survive as one small line under the columns; the peace deal is still reached from the war room and the country sheet, so nothing the player could do before is gone.

## 72. The two numbers on a card, and where the defender's counts come from
- **The reading is SEEN, and it is what we build to:** the large number is what is still standing after the battle and the red number is the loss (the footage's US cards at zero losses keep full counts while every Venezuelan red number equals its count). Red prints with a minus, and a card with no loss prints a plain 0.
- **Our own army:** the column shows the force that fought, not the whole army, because the losses are per deployed unit. Standing is sent minus lost, and the gate proves each card against `S.units` after the battle (the survivors are back in the army) and against the queued `it.u`.
- **Their army is ours, and it is derived, not seen.** The engine keeps a defender as one power number, `CD[iso].army`, with no per-type breakdown, so `defUnits()` splits that power into the nine unit types by a doctrine (infantry .45, cannons .10, APCs .12, tanks .12, helicopters .08, bombers .05, submarines .02, warships .05, carriers .01 as the base share, weighted per state since the follow-up below), remembers the split in `S.du71[iso]` so a state that lost its air force does not get it back next battle, and re-scales it when the AI's army grows or shrinks by more than 5%. Losses are the same ratio the engine actually took off their army, so the cards add back up to `CD[iso].army`: the gate checks the sum is within 3% (it reads 104,952 against 104,800).
- A side with no units in a type shows no card for it, which is why the grid holds as many cards as that side has unit types and not a fixed nine. A side with no army at all prints "No units" rather than an empty column.

## 73. Experience: what a battle awards, and what it buys (ours)
MA 3 prints "Experience: 115" with an up arrow and the footage does not show what buys it, so both halves are ours and they are labelled ours. A win awards `round(60 + 40q)` and a loss `round(20 + 15q)`, where q is how far the attack beat the defence, clamped to 0..1. The number goes into the real `S.xp`, which already drives the player's level (`1 + floor(xp / 15)`, CFG14) and shows in Missions, so the arrow points at a number that is spent. The line prints the award, the arrow, and the total after it, so a player can check it.

## 74. Retreat, Plunder and Annex
The footage shows the three buttons on a victory and says nothing about what they do, so all three are ours and each one moves a real number through a path the engine already had:
- **Retreat** ends the war with nothing changing hands (`end47`), writes the war report and tells the player so. It is live on both outcomes.
- **Plunder** takes 15% of the defender's treasury into yours and ends the war with no land changing hands. The gate and a real mouse tap both read exactly 42,900 on a 286,000 treasury.
- **Annex** reuses the territory path the peace deal already uses (`peace47(iso,'land')`: ends the war, then `capture`, which takes 30% of their people and their treasury). That path is gated on the front reaching 100%, so the button is greyed with the reason and the live front number until their defence collapses, and it is not a button that does nothing. On a real tap at a collapsed front it took Venezuela: population 108.6M to 117.0M, their 243,100 coins into the treasury.
- All three are offered on a defeat as well: the footage only shows a victory, and we do not invent a different set for losing.

## 75. What is ours rather than seen, and the two stylesheet traps
Ours, and named ours: the medal (drawn SVG), the photo (the game's own `assets/war/battle_ground.webp`, already used by the war report), the word DEFEAT, the front/occupation/exhaustion line, the experience formula and what it buys, the 15% plunder, Annex's front-100 gate, the defender's doctrine, and the way the cards are sized. Nothing is copied from MA 3's balance.
Two rules in the shipped stylesheet had to be worked around and are worth knowing:
- `html body .dlg div[style*="display:grid"]{grid-template-columns:1fr!important}` forces any grid inside a dialog to one column, so the two-across card grid is flex with a half-width basis, not grid.
- A stylesheet rule sizes a `.dlg` inside `#f2` to `min(63.3vw,840px)!important`, so the dialog's own width needs `!important` too or it renders 317px wide on a 500px viewport.
Gate `#p3t71a` runs one attack through `atGo()` and checks the title, both flags, the experience number against the `S.xp` delta, every card's two numbers against engine state, the defender's cards against their army, the three labels, the three sizes, and that each button moves a number (Retreat ends the war with nothing moved, Plunder exactly 15%, Annex refused below a collapsed front and taking the country at 100%). Seen failing twice on purpose before it passed: plunder set to 10% gave "Plunder moved 28600 but 15% of their treasury is 42900", and 30px buttons gave twelve size failures across the three sizes.

### 71 follow-up (main's review): one icon per type, and the Annex reason on the button
Two corrections from main after looking at the screen.
- **The cards carried the unit photo art, and nine photographs of military hardware read as the same tank at card size.** The result screen now draws a flat silhouette per unit type instead: soldier with a rifle, cannon with wheels, APC with four wheels and a turret, tank with track notches and a barrel, helicopter with a rotor and tail boom, jet as a delta, submarine with a tower and periscope, warship with a superstructure and mast, carrier with a deck and an island. One shape per type, drawn in the game's ink colours in `prem/res71.js`, nothing borrowed and nothing a placeholder. The gate now fails if any card has no icon or if two different unit types share one drawing (it counts 9 distinct drawings over 15 cards, which is 9 types across two armies).
- **The reason Annex is locked now sits on the button**, not only in the footer line: the label reads "Annex" with "front 41% of 100%" under it, and the button stays inert. The gate checks the reason is printed on the button and carries the live front.

### 71 follow-up 2 (verifier round 2 and main's second review): the five findings
Five corrections on top of `44352fd`, none of them touching the layout or any part of the screen that was already accepted. Build stamp 20261206050000.

**1. The "War declared on X / Tap to continue" splash stacked on the result screen and ate the first tap.** The splash is created inside the battle (the war is declared by the first `resolveAttack` of a war) and it sits at z-index 9000, while the result screen opened underneath it in the same call, so the player's first tap on Retreat or Plunder hit the splash instead. The result screen now waits: `whenClear(fn)` holds `show()` while `#l4mom` exists and releases it when the splash leaves the DOM (a MutationObserver on `body`, plus a 9s fallback in case the node is removed by a path the observer misses). `RES71.flush()` releases it on demand for tests. Proof, with real mouse events rather than `.click()`: on a fresh game the first battle declares the war (`w47().wars` 0 to 1), the splash is up, `#r71` is **not** in the DOM underneath it, and one tap on the splash closes it and the result screen appears; the next tap lands on the button. On the old tree (`44352fd`, a git worktree) the same probe shows the defect: the result screen is open underneath the splash, a real tap at Plunder's own coordinates moves nothing (coins 499,984,031 to 499,984,031) and a second tap is needed to plunder. The gate now records `splash` and `splashCovered` and fails if the result is open underneath the splash or if it fails to open after the splash is dismissed.
The war system's own report (`infoModal('Battle won at '+name, ...)`, index.html:5731) is built by `showBattle` before this screen replaces it, so it sat in `#f2` under the splash and showed through while the splash faded in - a 0.5s opacity transition on a black full-screen card. `build()` now calls `closeModal()` before it defers, so nothing old is on screen at any moment: the splash plays over the map, and the result screen is the only thing that follows it. The gate records `oldCard` (the text of any `.dlg` still in `#f2` at the moment the splash is up) and fails if there is one; it reads empty. On the player path this report is never seen at all now: `showBattle` has one caller (`resolveAttack`, index.html:1264) and this screen replaces its output every time it builds, which is every battle except when a test has stubbed `showBattle` out or `S.pick` is set.

**2. Plunder was live after a DEFEAT.** You do not plunder a treasury you just lost to, so on a defeat Plunder is off (`on=!!R.win`), greyed like Annex, and carries its reason on the button the way Annex does: the label reads "Plunder" with "after a defeat" under it, and the tooltip reads "You lost this battle: there is nothing to carry off." Tapping it does nothing to coins or the war and does not close the screen; it says so in a toast ("You lost this battle. There is nothing to carry off; pull out with Retreat."). Measured on a real tap at a defeat: coins 479,999,992 before and after, their treasury 286,000 before and after, the screen still open. Retreat is live on both outcomes, so a defeat has one way out that changes nothing, which is what a lost battle is worth.

**3. Every first fight printed the same defender counts.** `defUnits` used one global DOCTRINE table, so Venezuela, Brazil and every other state printed the same 23,580 / 456 / 238 on their first battle. The split is still invented (the engine keeps one power number per state, so it has to be), but it is now per state: `mixFor(iso)` hashes the ISO code with FNV-1a, takes three bits per unit type to weight that type between half and one and a half times its base share, and renormalises the nine weights to 1. `mix(iso)` memoises it, so a state prints the same mix every time and two states do not match. The cards still add back to the defender's real army power, because the power is what is split and the same re-scale and loss ratio as before applies. Measured: VEN 33% infantry / 21% tanks / 12% helicopters against BRA 30% / 10% / 13%, and the gate fails if any two states share a mix. §72 above is corrected in place to point here.

**4. The Annex tooltip said the defence had not collapsed while the button was live.** At front 100 the button is live, so the tooltip now switches to what it does: "Take the country: 30% of its people and its treasury join you." Below a collapsed front it keeps the lock text with the live front number. The gate reads the tooltip with the front forced to 100 and fails if it still says the defence has not collapsed; the real-tap Annex at a collapsed front still takes the country (population +8,409,683, their 243,100 coins into the treasury).

**5. Escape dismissed the result screen and left the war running.** On desktop, Escape reached the shipped handler at `index.html:6213` and closed the dialog, which left a war with no result screen and no way back to it. A capture-phase `keydown` listener on `window` (which runs before the `document` one) swallows Escape while a result screen is open and not yet resolved, and `closeModal` is wrapped to do nothing in that state, so the three buttons are the only exits on a desktop too, the same as on touch. The gate checks both: after a synthetic Escape and after calling `closeModal()`, `#r71` is still there. The wrapper stands aside the moment `R.done` is set, so the buttons still close it.
Looking for other exits turned up a third one: a tap on the dark scrim around the dialog. `kit60.js`'s fix33 handler catches any click whose target carries class `ov`, stops it and calls `closeModal()` **and** `closeMain()`, and `closeMain()` empties `#f2` directly, so the `closeModal` wrapper never saw it. The overlay now carries `data-keep="1"`, the flag that handler already honours for the story card, so the scrim swallows the tap and closes nothing, and `closeMain` is wrapped with the same guard as `closeModal` for any other path that reaches it. Measured with real mouse events at 844x477 and 390x844, three taps per size on the scrim (top-left corner, top edge, bottom-right corner): `#r71` stayed in the DOM every time; before the fix the first tap closed it at both sizes.

Gate `#p3t71a` at 390x844 and 844x477, `err: []` at both (`splash` true, `splashCovered` false, `defeat` true, `defeatPlunder` "after a defeat", `mixSame` false, `annexTip` the live text, `escapeKept` / `closeKept` / `scrimKept` / `closeMainKept` all true, `oldCard` empty), plus `tests/sw_gate.py` PASS at build 20261206050000 and `tests/js_check.py` all 49 blocks parse.

### 76. The war splash takes the battlefield, darkened, and stays a splash
Ahmed's review of the battle splash: it was a flat black card with the title typed over it. The splash is built by `moment()` (index.html:7833) around one image, `assets/l4/moment_war.webp` for a war; when that file is missing its `onerror` removes the `<img>` and nothing is left but `background:#000`.
The war splash now paints `assets/war/battle_ground.webp` under a `linear-gradient(rgba(0,0,0,.42), rgba(0,0,0,.8))`, cover, from `prem/res71.js`. Everything that makes it a splash is untouched: the 0.5s fade in (opacity 0.976 measured 1.4s after it opened), the typed title, the line under it, "Tap to continue", the 6.5s auto-close and the tap to skip. It carries no button of any kind (`buttons: 0`), so it cannot become a second result screen.
Scoped by the art the splash itself asked for: a `MutationObserver` on `body` stamps `data-mk="war"` on `#l4mom` when its image src is `moment_war`, and the CSS rule only matches that. The victory, treaty, election and nuclear splashes keep the art they ship with. Measured at 390x844: `data-mk` "war", computed background `linear-gradient(rgba(0, 0, 0, 0.42), rgba(0, 0, 0, 0.8)), url(file:///downloads/sg/assets/war/battle_ground.webp)`, text "War declared on Venezuela / Armies move. / Tap to continue". Shot `r71s_splash_art_390.png`.
**Where the splash sits in the march.** The splash belongs to the war being declared, and `newWar47` runs when the attack is *ordered*, not when it lands, so it plays as the march starts and the 12 days tick behind it. In real play it is gone long before the battle resolves, and the deferral in §71 follow-up 2 only matters when a battle resolves inside those 6.5 seconds, which is exactly what a test that sets `it.left=0` does. So "the splash appears mid-march" is the order's splash, not the arrival's; the result screen still waits for it whenever the two do overlap.

### 77. One result screen in the document, however it is released
Ahmed measured `document.querySelectorAll('#r71')` returning 2 right after the taps and 1 at 3, 6 and 9 seconds, with six buttons in two sets, 109 wide and 113 wide.
I could not reproduce a duplicate on this branch: with a real mouse tap on the splash at 390x844 the count was 1 at 0.1, 0.5, 1, 3, 6 and 9.2 seconds, and it was 1 after `RES71.flush()` followed by the observer release and after the 9s fallback window. The 109 and the 113 are both printed by the gate from **one** screen: `btns` is measured at the live viewport (109x44 at 390x844) and `sizes[].btns` is the same three buttons re-measured with the width forced for the pass (113x44).
Two things were wrong in the code that could produce a second copy, and both are fixed:
- `show()` now removes every `#r71` in the document before it renders, so the document can hold at most one at any moment whatever calls it.
- `flush()` used to call the raw builder while the observer and the 9s fallback went through a guarded `go()`, so a flush followed by an observer release rendered twice. `flush()` now calls that same guarded release, and the fallback timer is cleared by it.
Proof: 1 element at every sample above, at both viewports, with `#p3t71a` `err: []`.
What I cannot account for: where the 2 came from. The live site does not serve `prem/res71.js` at all (`web_fetch` on `https://ahmed-hesham-eg.github.io/strategy-game/prem/res71.js` returns CRAWL_NOT_FOUND), so the page that showed 2 was not this build at that path. I have asked Ahmed which page and URL he measured.

### 78. The attack setup screen, to the recording
Frame a_071 and a_075 of `MA3_AHMED_RECORDING_ATTACK_01` show the screen the player builds an attack on. Seen in the footage and built to it: a two-sided header with both flags and both names and VS between them; a comparison bar with one marker; a row per unit type with a count field and an up-arrow; a green fill on a row that has a value; the cost printed in two currencies at once; the footer line "Troop deployment point: <place>" with a Change button; and a confirmation whose two buttons are United Nations and Attack with no Cancel.
The screen is `prem/setup73.js`, one script tag after `prem/res71.js`, in `sw.js` CORE and in `tests/stamp.py`'s list.
**What the cost is.** One sum: `sum = Σ count(type) × price(type)`, and both currencies come off that one number. The price of a type is its combat value, `UNITS[].pw`, so the sum the player is charged is exactly the power the header already prints. Measured: sum 3,082,900 against the header's own power 3,082,900, coins 30,829 = ceil(sum × 0.01), and the coins the shipped chain actually deducts are 30,829 (`charged`). The oil figure printed next to the coin figure is the one the shipped cost function (`need50w`, index.html:6308) deducts; I did not re-derive it and the gate does not compare it to the sum.
The unit's build price (`UNITS[].coin`) exists and is **not** used: at 40 coins for infantry the two fractions would have to drop to a quarter of their size to keep attacks in range, which is a rebalance wearing a formula's clothes. The per-type price table, the two fractions, the gem rush price, what the deployment point does and the Instantly button's shape are all ours and are named ours here.
**The deployment point.** The footage shows a place and a Change button and does not say what it does. Ours: the army marches from the point you pick, and the arrival time and the rush price are counted from it (`window.atkDays` recomputed from the deployment point, 12 days from Egypt to Venezuela).
**The confirmation.** A real tap on Attack opens it; it carries United Nations and Attack and no Cancel, and the red line about invading without a UN resolution. United Nations opens the UN screen. Attack runs the whole chain that was there before, so every rule it already enforced (a reason for war, aggression, support) still runs after the player says yes. Measured at 390x844: United Nations 89x44, Attack 52x44, one attack queued, 30,829 coins charged; at 844x477 both buttons are 241x44.
**The Attack button, and a regression I introduced and fixed.** The first cut replaced `window.atGo`, so the confirmation opened for anything that called it, and `#p3t71a` (which orders its attack by calling `atGo()`) went red with "no attack queued". The hook now sits on the button's own `onclick`; `atGo()` is untouched, so a gate or a test harness that orders an attack programmatically gets the plain chain, and only a real tap asks first. `#p3t71a` is `err: []` again at both viewports.
**The four figures on the cost line are all really taken.** The line prints coins, iron, food and oil. The footage shows two, so the question was whether the other two are decoration. They are not: ordering an attack deducts all four. Coins `ceil(p x .01)` and oil `ceil(p x .002)` are taken by `pay()` in `atGo`, and iron `ceil(p x .0005 x (1+d/900))`, food `ceil(p x .001 x (1+d/900))` and a second oil `ceil(p x .002 x d/900)` are taken by the supply block in the war47 wrapper (index.html:5719), so the oil on the line is the sum of those two oil charges. Measured at 390x844 and 390x477 on the same order: the line printed 30,829 coins, 4,816 iron, 9,632 food, 19,265 oil, and the treasury moved by exactly 30,829 / 4,816 / 9,632 / 19,265. The gate fails if any of the four differs, so the line cannot drift into printing a cost the engine does not charge. The line is ours (the footage shows two figures); all four stay.
**The row order is the recording's, stacked or side by side.** The shipped sheet builds two columns, `inf apc heli sub carr | can tank bomb ship`, which reads Infantry, Cannons, APC, Tanks, Helicopters, Bombers, Submarines, Warships, Aircraft Carriers only while the columns sit side by side; stacked on a phone it read down the left column first. When the two columns are stacked the rows are re-ordered into one column in the recording's sequence, and when they are side by side they go back to the shipped two. The gate reads the rows off the screen by top-then-left and fails unless the order is `inf,can,apc,tank,heli,bomb,sub,ship,carr`; it reads that at 390x844, 390x477 and 844x477.
**The forecast line fits inside the header box.** The header is a fixed 44px bar and the odds box a fixed 32px, but the odds box holds the bar, the shipped "Your attack force ... victory is certain." line and the forecast line `prem/p3.js` adds under them (`#p3fc`), which together are taller than 32. At 844x477 that third line painted below the header's bottom border and over the top of the first unit row, which reads as the line being drawn twice. Both boxes now take the height their own content needs (`height:auto` with the shipped heights as minimums); nothing is clipped, no copy changed, and at 390x844 nothing moves (header still 104). The gate counts the elements carrying that line and fails unless there is exactly one, and fails if its bottom edge is below the odds box or the header box. Measured: one element at all three viewports, bottom 58 against odds 64 and header 68 at 844x477, and 95 against 100 and 104 at 390.
**Layout.** Nine rows, and the shipped sheet pins an attack row to 42px on a phone while the art inside it is 52 and the up-arrow is 44, so every row overflowed its own box. Rows are now 68px at 390x844 and 50px on a short screen, the art is capped to the row, and nothing spills: measured spill 0 at 390x844, 390x477 and 844x477, with the unit column scroll width 559 / 192 / 298. The deployment strip's three buttons are 66x44, 72x44 and 44x44.
Gate `#p3t73a` at 390x844, 390x477 and 844x477, `err: []` at all three, plus `tests/sw_gate.py` PASS and `tests/js_check.py` all 49 blocks parse.

### 78 follow-up (the verifier's two findings): the chance printed once, and the art inside its row
Two corrections on `a1b59e7`.
- **The odds box said the win chance twice.** The shipped sentence says it ("Win chance: 100%, victory is certain.") and our forecast line under it said it again. Our line now carries only what the shipped sentence does not: "Losses 9% if you win / 0% if you lose - 12 d", still from `P3.forecast`, so it is the same forecast printed once. The shipped sentence is untouched. The gate counts the word "chance" in the odds box and fails unless it appears exactly once; it reads 1 at 390x844, 390x477 and 844x477.
- **The unit art hung 2px below its row at a 50px row.** The art is 88x52 inside a 50px row, and the box, its inner `.a13c` and its svg all painted past the row's bottom edge. At a short screen the art is capped to 46px (the `.a13c` box and its svg, `!important`, width untouched so the svg letterboxes rather than stretches) and the up-arrow is capped to 44. The gate now walks every element inside every row and fails if any of them paints below the row's own bottom edge; it reads empty at all three viewports.

### 79. The battle screen is ours, and it only shows what the result screen holds
The recording shows the attack setup and then the result. Nothing is shown between them, so the 2.5 second battle card (`prem/battle73.js`) is our own, not MA 3's, and is named ours.
- **It holds no number the result screen does not hold.** It reads `S.res71`, the same object the result screen builds from, and prints its exact figures: your force, their defence, and strength lost. It never prints defender per-type counts or unit names. The gate compares each figure with the result screen's own.
- **The bar says what it measures.** Caption: "Strength: yours N% of the two forces", where N is att / (att + def). It is a strength share, not a win chance.
- **2.5 seconds, a tap skips it, reduced motion skips the card** and opens the result directly.
- **While the card is up the paused banner and the bottom HUD are hidden** (`b73dim` on the body) and come back when the result opens.
- **Handover is immune to the slot.** `hold()` captures the result object when the card goes up and fails loudly if it is empty then, because that would mean `build()` never filled it. At the end the captured object, not the global, is what `show` gets, so nothing that empties `S.res71` while the card is up can strand the handover. A battle started with the previous result screen open is the normal case, and the gate runs two untapped battles in a row from an open result screen.
- **Setup residual:** at 844x477 the up arrow on eight rows began 2px above its row. It is capped to 36px at short heights, and the row-spill gate now fails on the top edge too (proved: it fails with the cap removed, `top2`, and passes with it).

## 80. Direction of truth: src/ rebuilds index.html, and the build proves it (2026-12-05)
- **The drift.** src/tools/build.py builds the inline core script of index.html from src/legacy + src/config + src/data + src/ui, but lanes have edited index.html directly for several builds. src/ fell behind: the old balancing-row name still sat in src/ui/fix50.js, src/legacy/core12.js, core22.js and pol410.js, countries.txt was an older country dataset, RELIEF was still injected from relief.jpg though the shipped file carries it empty, and build.py read bare filenames that no longer resolve. A rebuild would have silently reverted shipped fixes, this row's name included.
- **The reconcile.** src/ is now the shipped file, cut back along the historical 82-file build order: every shipped line of the inline core script lives in exactly one source file, verified byte-exact (1,481,285 chars). countries.txt is the dataset the shipped game actually carries (decoded from the shipped CTXT literal). The CTXT comment block moved from app1.js to the end of symart.js so the generated asset line lands where the shipped file has it.
- **The guard.** build.py was rewritten: paths resolve from the script's own location (legacy/config/data/ui), the asset line is injected as shipped (PH empty, RELIEF empty - relief moved to the L4 tiles, MAP verbatim, CTXT as a UTF-8 JSON string), and after writing game.html it compares the rebuilt core script against the shipped index.html's inline core. Any difference prints the first five differing line pairs and exits 1. Proven both ways: a planted one-word revert in pol410.js fails the build (exit 1), the clean tree passes (exit 0). A rebuild can no longer quietly undo a shipped fix; it refuses until the edit is ported into src/.
- Rule going forward: a lane that edits index.html's inline core must land the same edit in src/ in the same package; the guard is the enforcement. prem/ modules are separate files and untouched by this.

## 81. pk105: the worker heals itself, the build refuses a mixed bake, and a merge must prove its tree (2026-12-05)
- **What broke.** pk104 left Ahmed on a dead title screen. Two causes, both ours: my pk103 union merge pasted the prem60 script block twice, so prem60 ran twice and built an inert copy of the title menu on top of the working one - the page rendered and every real tap landed on the copy (synthetic .click() hits the first element, which is why both harnesses passed); and a non-atomic Pages deploy let a 140000 worker precache the 130000 page and 504 every script it asked for.
- **The worker heals itself now.** Install always skipWaiting (a client on a dead page can never send SKIP_WAITING). A versioned-script miss falls back to the network instead of a 504 stub, so version skew is a fetch, not a death. Navigation is network-first with cache:"no-cache" revalidation and the cache only as the offline fallback, so a page can never be more than one online visit stale no matter what the update check does; the first draft went through the HTTP cache and served a stale page, caught by the upgrade proof, fixed by revalidating.
- **The build refuses a mixed bake.** After precaching, the worker reads the cached page back and fails its own install unless the page's BUILD50 equals its VERSION (tests/mixed_build_gate.py proves refusal and fails on the old tree). sw.js's CORE list is generated from the page's tags by tests/stamp.py; a missing referenced file or the same URL tagged twice fails the build and sw_gate.
- **A merge that resolves cleanly can still be wrong.** The pk105 merge auto-resolved tests/research43_gate.py to the older text - textually clean, semantically a reverted gate. Caught only because the merged tree was diffed against the tested tree byte-for-byte. Rule: every merge ends with a tree-identity diff against the tree the gates ran on, and any difference is explained or fixed before tagging.
- **The tap bar.** A build that touches the menu must pass a real Input.dispatchTouchEvent tap at phone metrics: one menu node in the DOM, elementFromPoint on the button, and the name step opening. A harness .click() proves nothing about a tap.

## 82. look1: the MA 3 header rule, the back arrow and the info button (2026-12-06)
- **The header rule.** MA 3 uses a plain dark-grey centred title on parchment where the banner carries no flags (ref05, the build dialog) and a teal ribbon with folded tails and a white bold title where it does (ref07 embassy, ref12 country panel). look1 splits on exactly that: `.dlg:has(.bn .m3fl)>.bn` gets the ribbon, every other dialog gets the plain title. Later stages inherit this rule instead of re-deciding per screen.
- **Back arrow.** MA 3 puts a round teal left-arrow at the panel's top-right (ref16). Ours renders it beside the close button, straddling the frame at the same corner, because MA 3's sits in the map's right rail and our rail is map furniture another lane owns; the arrow itself, its colour and its glyph are MA 3's. It replaces the "Back" text button in the UN80 sheets and keeps the same onclick, so the action is unchanged.
- **Info button.** Round teal with a light "i" (ref16), applied to the existing `.tip` markers. No new markers were added.
- **Known defect, not ours.** At 844x477 the country panel's last row and the Close button overlap. It reproduces on origin/main, so it is panel sizing, not shared chrome; logged for the stage 3 panel-furniture pass rather than widened into this branch.

## 83. look1: ribbon geometry, the flag art, the card labels and one unavailability mark (2026-12-06)
- **The ribbon spans the panel.** The header is `flex:0 0 calc(100% - 12px)` with 6px margins, so it reaches the panel's inner edges and a flag sits on each end (ref21, ref12). The width comes from an inline flex-basis set by an earlier layer, so the sheet is laid out as a plain block column in look1 and the ribbon takes `calc(100% - 12px)`.
- **The flag is cloth on a pole, not a chip.** 34px wide, 40px tall box, 14 degrees outward tilt, with a 2px bronze pole at the inner edge, the flag art from the country badge (the same `flag()` art), a 5 degree cloth skew and a fold-shading gradient. Measured at 390: each flag's bbox is 42.7x47 and straddles its ribbon end by 9.4px on both sides. Do not stretch the flag svg to fill the box; that is what made it read as a rectangle.
- **The close button sits on the panel's corner, above the ribbon line** (`top:-18px; right:-26px`), clear of the flag, as ref21 and ref12 show. The back arrow moves inboard to `right:44px` to keep the pair's spacing.
- **Card labels are plain text on the parchment.** No cream plate, no border: Georgia 400 at 10px, dark brown ink (70,53,27), centred, wrapping to two or three lines inside the card. The plate was ours; ref21 has none, and the plate is what let a long label spill.
- **One unavailability mark.** The padlock was ours and is gone. Unavailable actions get the red X across the card image, inset 3px so it never crosses the gold frame, and flag-blocked cards carry the same mark. Do not reintroduce the circle badge.
- **Parchment** at (206,182,146), the middle of MA 3's sampled range (ref21 206,182,146; ref12 222,200,161; ref03 223,201,164 and 235,214,183). Do not darken it further; the labels were unreadable because of the cream ink, not the parchment.

## 84. look1: the ribbon ends are MA 3's flag-on-a-pole, not a chip on the band (2026-12-06)
- **Construction, from ref21 cropped at 6x.** The band is inset 14px from the panel's edges so the cloth can hang outside the panel; the cloth hangs from a pole planted through the band, the pole leans inward and ends in a visible stake on the parchment below; the band carries a vertical hatch, a thin dark bottom edge and a cream strip above it. The whole flag box is 40x56 at `top:-16px`, cloth 34x24 rotated 13 degrees with a 4 degree skew and a fold-shading overlay, pole 4px wide, 52px tall, tapered to a point, leaning 11 degrees inward.
- **The cloth is 24px against a 30px band, not twice the band.** At 390 the panel is 247px wide and the title needs 147px of it; a cloth twice the band (60px tall, 84px wide at the flag's own 1.4:1) plus its pair leaves the title under 80px. The ratio in ref21 works because its panel is 769px wide on a desktop shot. To reach 2x the band here the band itself has to come down to about 20px; that is a decision for main, not a silent one.
- **Flag art is ours and must read as the country.** SAU was a green field with a white dot and a dash; it is now a green field with a script band and the sword, drawn with the app's own flag DSL in prem/un80.js. Other countries keep their existing DSL art; Canada-style detail would need real per-country artwork, which this stage does not have.

## 85. look1: the ribbon flag's anchors are the panel's width, and our band is deliberately taller than MA 3's (2026-12-06)
- **Measured off ref21 at 1280** (main's numbers): panel 580 wide, band 20 tall, cloth 96x94, pole 144 long from 25px above the band to 100px below it. As fractions of the panel's width: cloth 16.5%, pole 24.8%. Those are the anchors, not the band's height.
- **Implemented as** `--fw:10.4vw` and `--ph:15.6vw` (the panel is 63% of the viewport at both 390 and 844, so vw tracks it), cloth square at `--fw`, pole 4px wide at `--ph`, cloth top 5px above the band, pole top 11px above it, pole planted 8px inside each band end and tapering to a stake on the parchment. Measured at 390: cloth 41x41, pole 61 long, 15px of cloth outside the panel's edge on each side.
- **Deviation that is ours, not MA 3's.** MA 3's 20px band carries 12px text at 1280; scaled to a 390 phone that is an 8.5px band with 5px text, which is unreadable. The band stays at 30px, so the cloth's bottom sits 5px below the band instead of the 26px the pure ratio would give. Main has logged this as a deliberate deviation; do not "fix" it by shrinking the band.

## 86. look1: supersedes 85's fractions - ref21's panel is ~780 wide, not 580 (2026-12-06)
- **85's percentages were measured against a panel width that was wrong.** ref21's panel is about 780 wide at 1280 (743-780 across rows), so its 16.5% cloth figure was inflated. Correct anchors, as fractions of the panel's width: cloth bounding box 14-16%, i.e. an unrotated cloth of about 11.4% once the 13 degree tilt is taken out; pole 18.5% of the panel width, shortened on short viewports so the stake lands on the parchment above the card grid.
- **Implemented as** `--fw:7.2vw` (28px at 390, 61px at 844) with the cloth's top level with the band's top edge, and `--ph:min(15.6vw,10vh)` so the pole shortens at 844x477 instead of crossing the first card row. Measured at 390: cloth 28x28, tilted bbox ~34, pole 61 ending on the parchment above the cards.
- **Close button** sits above the band with its centre just outside the panel's right edge, clear of the cloth and below the HUD. **Close control size, the rule for both dialogs: max(5.8% of the panel's width, 40px).** ref21's X measures 44-46px on a 779-wide panel, which is 5.8%; the same rule gives 46 at 1280, 40 at our 844 (5.8% of 534 is 31) and 40 at our 390 (5.8% of 247 is 14). The 40px floor is ours, not MA 3's: the ref's ratio is a proportion of a desktop panel, not a touch target, and a control below about 40px cannot be hit with a finger, so it does not scale toward the ratio. Same reasoning as the 30px band. Implemented as `width:max(5.8%,40px)` with `aspect-ratio:1/1`, which resolves the percentage against the panel the control sits in. Do not replace it with a fixed size or a pure ratio in a later stage. Placement, one rule for both widths: the X's bottom edge sits on the panel's top edge, so its top is 40px above the panel; the ribbon is inset 6px inside the panel, so the X floats 6px above the band's top edge. **The country panel carries the same control, per ref22** (a dark teal circle with a white X, about 36-40px across at 1280, its bottom edge on the panel's top edge and its centre just outside the panel's right edge), so `.dlg.own34>.xb` is 40px there too, and the ref22 reading is the source rather than consistency with the sheet. At a short viewport (max-height 520) the country panel is anchored to the viewport instead of to its layer (`position:fixed`, top 96px, `max-height:calc(100vh - 100px)`), because the layer's own top offset differs by how the panel is opened and the panel must sit the same distance under the bar either way. Its vertical rhythm tightens in two gated steps, and only at a short viewport: at max-height 520 the row padding goes to 2px, row margins to 0 and the chip, stat and body padding are trimmed; at max-height 400 the row padding goes to 0, the band's top margin to 2px and the footer padding to 4px. Both steps are needed to fit, not chosen for style: the panel's natural height at 844x477 is 463 against 406 of room, and it was already cutting its last row before this fix. At 844x477 all seven rows and the Close button now fit with no scrolling (body 223 of 223, panel 375 tall). At 844x390 they fit too (body 162 of 162, panel 284 tall, 73% of the frame) after the second step, so nothing scrolls and every control is reachable; the band, the stats row, the X and the Close footer stay outside the scroll container in any case. No content was removed. 390x844 (tall) is untouched: MA 3's rhythm, panel 611 tall, no scroll. At a short viewport (max-height 520) the sheet starts at the top of its layer with a 36px top margin, which puts the panel's top at the HUD's bottom + 42 (the X's height + 2), so the X clears the HUD by 2px whatever the HUD measures.

## 87. look1: three of our own blocks leave the country panel, the flags move to the band's ends, and the X must survive a hidden footer (2026-12-06)
- **What came out, and why it is a removal and not a loss.** The four boxed stat chips (Power/Workers/Approval/Army power, `.m9chips`), the rename row (flag + `input#cn34` + Rename button) and the `UN Security Council:` row were all ours, not MA 3's. Across ref01-ref25 there is no boxed stats strip on the own-country panel (ref02 and ref10 show boxes on the military tab only), no rename control and no council row. Provenance in this file: 231 lists the slim rename row as "our feature, kept" and the council row among the labeled rows; 157 records the old left-pill figures moving onto the panel. Git ages: the rename input from 0bf7f76, the boxed chips from 7aab13a, the council row from 18b294f. The plain chip row from ref03 (gem, army power, population, mood) stays where it was; `renameCountry34()` stays defined but has no caller. The 33 `input#cn34` selectors that anchored the panel's styling now hang off `.ow34stats`, so nothing depends on the deleted input.
- **The flags stand at the band's ends straddling the frame, from ref03 and ref12.** The cloth hangs outside the panel's edge over the map, the pole crosses the band and its tip lands beside the first chip; both flags are absolutely positioned at `left/right:calc(-10px - 1.8%)` and the band is `overflow:visible` so the cloth can leave it. They carry `pointer-events:none`: they are decoration, and at 1280x576 the right flag's box overlaps the X's lower left, so without it a tap on that part of the X would land on a cloth.
- **Band height is a width rule, not a fixed number: `max(30px,2.734vw)`.** ref12's band measures 35px at its 1280 frame (fill rows 65-97 plus a 1px border each side), and 2.734vw is 35.0 at 1280. Our frames measure 35 at 1280x576 and 30 at 900x600, 844x477, 844x390 and 390x844. The 30px floor is ours for the same reason as 86's: a band that scales to 23px at 844 carries unreadable text.
- **The close-control rule that a hidden footer makes load-bearing.** Where a frame is short enough that the panel has no footer (1280x576: the footer measures 0x0), the X is the only way out, so it must be fully on screen and hit-test to itself at every height. Measured X rects and hit-tests, 9 points across each box: 1280x576 1021,26 47x47; 900x600 717,76 40x40; 844x477 671,56 40x40; 844x390 671,56 40x40; 390x844 300,152 40x40. All five are inside the viewport, all nine points hit the X at all five, and clicking it closes the panel at all five. Placement is not a slack heuristic: the X's bottom edge is on the panel's top edge (86's rule), which is why it clears the HUD at every height by construction rather than by tuning.
- **The kept chip row against ref03 at 3-4x.** Same four slots in the same order and the same formatting (`1M`, `1.2M`, `100.8M`): gems, army power, population, mood face with the relation word and the number. Two gaps, left open rather than invented: (a) our gems glyph is a gold coin, because `ICONS.gem` is overridden at index.html:3353 for the HUD, while ref03 draws a diamond, and the base diamond art at index.html:736 is red rather than the ref's gold, so matching it means new art and that is main's call under "do not repaint icons"; (b) ref03 colours the relation word and its number (gold at `neutrality (47)`), ours renders them in the panel's text colour, and no ref we hold shows a second band, so the band-to-colour mapping is unverified and not guessed.
