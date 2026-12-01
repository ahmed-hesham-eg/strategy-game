# GAP_VS_2026.md

**Lane:** Competitive research - where our game is behind the 2026 standard, ranked by player impact, with a concrete proposal per gap.
**Date:** 2026-12-01 (first issue; refresh at every milestone start and after Ahmed's feedback). Per Ahmed (2026-12-01), MA 3 is the primary benchmark; MATCH/BEAT mapping lives in MA3_DEEP_DIVE.md.
**Method:** each gap cites the benchmark evidence (see COMPETITOR_BENCHMARK.md). "Where we stand" reflects the current build as known to this lane; items 1-6 come from Ahmed's own URGENT PLAYER-FEEL FIX ROUND (2026-12-01 23:40), which already passed his live testing - those are confirmed player-felt gaps, not guesses.

Legend: [HIS n] = Ahmed's fix-round item n. [NEW] = surfaced by this research lane.

---

## 1. Decision presentation and pacing [HIS 2, 3] - impact: highest
- **2026 standard:** one decision at a time, readable in one sitting, options show exact costs and deltas, consequences return later (Suzerain, The Mandate, Civ VII's "game changer" delta-preview mod). FP2 shows that unclear causes make players stop caring.
- **Where we stand:** decisions can pile up, expire unseen, and interrupt faster than they can be read; the window does not show cause, deltas, or probabilities.
- **Proposal:** implement his fixed layout (header / what happened in 2 sentences / why now with the real cause / what it means / 3 advisor one-liners / 2-3 option buttons with cost, effect chips, probabilities, unlocks) + queue rules (one at a time, never expires unseen or open, 90s minimum gap at normal speed, 1 decision per game week, crises max 1/month) + reading-time deadline (30s + 1s per 4 words, starts on open). Rewrite the 20 most frequent events first.
- **Feeds batch:** items 2 and 3 of the current round.

## 2. Time control clarity [HIS 1] - impact: highest
- **2026 standard:** persistent time bar: speed, pause state, date, always visible; time never freezes without a visible reason (Paradox, Frostpunk).
- **Where we stand:** opening any window stops the game; the player cannot tell auto-pause from a freeze. (Root-cause answer - auto-pause feature or real freeze - is owed to Ahmed by the code lane; this lane notes the player-feel effect either way: invisible time stops read as broken.)
- **Proposal:** persistent time bar (speed icon, paused state with reason, date) + setting "Pause when a window is open": Decisions only (default) / Never / Always.
- **Feeds batch:** item 1 of the current round.

## 3. Every number explainable on tap [HIS 3g + standing premium goal] - impact: very high
- **2026 standard:** layered explanations (Vic3/CK3 nested tooltips), causal breakdowns (Democracy 4), delta preview before committing (Civ VII lesson).
- **Where we stand:** numbers appear without breakdowns; the todo's "every number explainable on tap" is not yet built.
- **Proposal:** tap any number anywhere: layer 1 = one plain-English line; layer 2 = breakdown of drivers with values; layer 3 = concept page. Plus the "Why is this happening?" cause-chain link on every decision. Build it as one reusable component (explain-sheet) applied screen by screen.

## 4. Diplomatic dialogue and country-to-country messaging [HIS 4] - impact: very high
- **2026 standard:** typed message cards, per-country threads, visible reason on every relation change (CK3), personality-driven leaders, choices not free text. Rulers of Nations is the failure mode (advisor bombardment, no consequence preview).
- **Where we stand:** a flat message list; relation changes happen silently.
- **Proposal:** diplomatic inbox: conversation list grouped by country (flag, leader, last message, unread dot, deadline badge) + thread view; 8 typed templates (offer, request, warning, ultimatum, thank-you, complaint, proposal, news) in per-personality voices; every relation change logged with its reason in the thread; replies as accept/counter/decline/ignore with predicted reaction; per-country history of promises and betrayals.
- **Feeds batch:** items 3+4 together, per his order.

## 5. Trade logistics and shortage flow [HIS 5] - impact: high
- **2026 standard:** deliveries take time and routes carry risk (CoN's real-time logistics, Rebel Inc's build-time friction). Instant-buy buttons erase the economy's texture.
- **Where we stand:** instant buy exists for short resources.
- **Proposal:** "Find supplier" flow: trade screen filtered to the resource, sellers ranked treaty > embassy > others (greyed with reason: no embassy / no route / embargo / war), rows show price, quantity, delivery days, route risk, relations; pending builds show "Waiting for 3,000 wood (arrives in 12 days)"; no supplier = explain why + suggest next step.
- **Feeds batch:** item 5, third in his order.

## 6. Difficulty, fairness, and soul [HIS 6] - impact: high
- **2026 standard:** pressure from scarcity, upkeep, deadlines, exploiting rivals (Frostpunk, Rebel Inc); fairness = warning before loss, visible cause, recovery path; characters and rituals supply soul (CK3, Mandate's advisors and headlines).
- **Where we stand:** generous growth, instant fixes, thin recurring characters. [own knowledge of current tuning; code lane to confirm exact config values]
- **MA 3 evidence for this gap:** MA 3's random year-long production crises recur ~2 months apart with no cause shown, and players read them as pay-to-win pressure (App Store review, Jul 2026). Its relations also decay passively with no reason shown (Steam, Oct 2026). Both are the exact unfairness his fairness rules forbid.
- **Proposal:** config-driven hardening (slower starting growth, real upkeep, tighter budgets, scarcer resources, testing neighbors, escalation ladder tension->warning->ultimatum->action) + role and stakes from day 1 (named leader, arguing cabinet, writing rival, national goal with deadline) + monthly state-of-the-nation summary + full-screen art/sound moments for pride and loss events. Code lane reports which config parameters make it harder and how to change them (his explicit request).

## 7. Consequence memory [NEW, part of soul] - impact: high
- **2026 standard:** The Mandate's consequence engine "remembers what you did weeks ago and brings it back"; weekly headlines react. This is the single most praised mechanic in 2026 mobile political sims.
- **Where we stand:** events fire; past decisions do not return. (40-60 chained events with stated causes are planned in the roadmap - the recall mechanism is the missing half.)
- **Proposal:** decision journal (every decision, date, option chosen, stated cause) + recall events that cite it ("Three weeks ago you refused their grain. Today their troops are on the border.") + headline generator reading the journal. Cheap to build on the event system once items 2-3 land.

## 8. Visible world comparison [NEW] - impact: medium-high
- **2026 standard:** ranking ladder vs AI countries visible in one tap; MA 3 has rankings but buried them - the exact player complaint of 2026.
- **Where we stand:** no country-vs-country comparison screen. [to verify with code lane]
- **Proposal:** rankings screen (revenue, army, population, industry) with your country pinned and rivals highlighted; tap any row for a side-by-side compare. Do not repeat MA 3's mistake of hiding it behind a flag menu.

## 8b. Research queue [NEW from MA 3 deep dive] - impact: low-medium
- **2026 standard:** players explicitly ask MA 3 for a research queue (Steam, Nov 2026); it has none.
- **Proposal:** queue 2-3 researches; trivial cost, closes a known competitor request before they ship it.

## 9. Onboarding arc [standing request, NEW framing] - impact: medium-high
- **2026 standard:** guided first arc ending in an assessment (Mandate's first 100 days), progressive reveal, resilient hints (CK3). HOI4 is the warning; CK3's telemetry ties tutorials to retention.
- **Where we stand:** tutorial is a standing Ahmed request, not yet built; roadmap has it for the Alpha milestone.
- **Proposal:** first-session arc: greet as Mr. President, one guided crisis, one guided build, one guided trade, then a "first 100 days" assessment screen. Hints attach to game state, not to a fragile script (CK3 lesson: the simulation can kill your tutorial assumptions).

## 10. Notification tiering [HIS 2d] - impact: medium
- **2026 standard:** emergencies interrupt; everything else queues with badges (Mandate headlines, inbox patterns); rolling popups become noise (FP2).
- **Where we stand:** popups for non-urgent items.
- **Proposal:** inbox-with-badges for messages/offers/news; popups only for real emergencies. Ships with item 2.

## 11. Periodic state-of-the-nation ritual [NEW] - impact: medium
- **2026 standard:** weekly/monthly ritual feedback (Mandate weekly headlines; Civ ages as phase punctuation).
- **Where we stand:** no periodic summary.
- **Proposal:** monthly state-of-the-nation: one newspaper front page + 4-6 stat deltas + one cabinet line, generated from the journal. Doubles as the "moments of pride and loss" carrier from item 6.

## 12. Performance under load [from UI lane, player-felt] - impact: medium
- **2026 standard:** mid-range phone smoothness is table stakes (MA 3 runs on low-end devices; Ahmed's own device is mid-range).
- **Where we stand:** UI-STABILITY lane measured slow window opens (mail ~1157ms) and is fixing scroll/layout; virtualization and per-tick rebuild fixes are open.
- **Proposal:** continue the UI lane's list: render visible rows only, virtualization, per-tick rebuild scoping. Player-feel P1 because stutter reads as cheap.

---

## Not gaps - advantages to protect
- No ads, no timers, no IAP, offline PWA, tiny install. Reviews show these are the top hatred drivers for every competitor (MA 3 ads, CoN gold). Never trade them away.
- Real geographic world map with correct flags and borders (Ahmed's confirmed loves: intro, generated images, flags - do not touch).
- Simple-English writing standard (WRITING_STYLE.md) - most competitors write poorly or drown in jargon.
