# COMPETITOR_BENCHMARK.md

**Lane:** Competitive research (permanent, parallel, writes no game code)
**Date:** 2026-12-01 (first issue; refresh at every milestone start and after Ahmed's feedback)
**Method:** Public web sources: store pages, reviews, developer posts, community threads. Every factual claim has a source link or is marked [own knowledge]. No one on the team has played these games; nothing here claims first-hand play. Patterns only: never copy assets, text, names, or layouts pixel for pixel.
**Standing rule:** if Ahmed sends screenshots of other games, analyze those first.

Dimensions per Ahmed's spec: pacing & speed control; event & decision windows; diplomacy messages & dialogue; tooltips & number explanation; onboarding; notifications; progression feedback; difficulty & pressure; visual hierarchy & motion.

---

## Tier 1: direct competitors (mobile nation/president sims)

### MA 3 - President Simulator (Oxiwyle, 2026) - THE REFERENCE
Source: https://play.google.com/store/apps/details?id=com.oxiwyle.modernage3 and https://store.steampowered.com/app/4896760/MA_3_President_Simulator/
1M+ downloads, ~4.2 stars (46-49.8K reviews), free with ads + IAP, offline play, 17 languages incl. Arabic. Steam release Sep 30, 2026.
- **Scope:** real-time nation rule over ~180 nations; economy (ministers, taxes, loans, resources: food/gold/iron/oil/uranium), military (turn-based battles, spies, sabotage, nukes), diplomacy (alliances, embassies, UN votes, sanctions, naval blockades). Three victory types: military (capture all 180), religious, ideological.
- **Pacing:** real-time with speeds; mobile-session friendly; offline play is a selling point.
- **Progression feedback:** world rankings by revenue, army power, population, industry. BUT a 2026 review complaint: stats vs AI countries are buried behind the flag menu - "my favorite part was taking a small country and turning them into a big economy... now I can't really tell where I'm at." Visibility of comparison is the lesson, not the ranking itself.
- **Weaknesses players name:** ads kick you out of the app (top complaint, Feb 2026 review); premium push. AI leaders are thin systems, not characters.
- **What Ahmed takes from it:** it is his reference for feel. We must match its breadth and beat it on: no ads, readable decisions, visible comparisons, character-driven rivals.

### The Mandate: Political Sim (IndieCraft, iOS, Apr 2026) - 2026 MOBILE STATE OF THE ART
Source: https://www.appbrain.com/appstore/the-mandate-political-sim/ios-6761347033
Free opening act, no ads, no subscriptions, no energy timers. 16 MB, text-driven.
- **Structure:** every session is a week in office. Morning brief, advisor consultation, a handful of dilemmas where every option has a cost. Ends the first act with an assessment of your first 100 days.
- **Systems:** 6 stats (Approval, Authority, Economy, Treasury, Stability, Legacy); 5 factions with shifting loyalties, seat counts, vote discipline; legislative whip room with amendments and floor votes you can lose; annual budget across 6 ministries you must defend in a vote.
- **Consequence engine:** "remembers what you did weeks ago and brings it back when you least expect it." Weekly headlines react to choices. Advisors have distinct personalities and hidden agendas. Legacy scoring across 6 dimensions at term end.
- **Pattern:** this is what a 2026 mobile political sim looks like when designed mobile-first: session = one readable week, no ads, no timers, memory of past choices as the core product. Our real-time world is a differentiator, but its decision presentation, consequence memory, and end-of-term scoring are the bar for our items 3, 4 and 6.

### NationCraft (mobile, free, no ads/IAP)
Source: https://nationcraft.gauravgoyal.in/democracy-4-on-mobile/
- **Pattern:** mobile-native macro sim: tax sliders, central bank rate dial, 30 policies, monthly tick; inflation can de-anchor, bond yields rise with credit-rating drops, satisfaction tracked by demographic. Clean dashboards beat node graphs on a phone. Proof that serious economic depth works on mobile when the UI is built one-handed.

### Rebel Inc. (Ndemic, mobile)
Source: https://nationcraft.gauravgoyal.in/democracy-4-on-mobile/
- **Difficulty & pressure pattern:** institutional friction. Fast spending triggers corruption and inflation; buildings take real time; ignored regions compound unrest. Pressure comes from friction and trade-offs, never from hidden rules - exactly Ahmed's item 6 principle.

### Tropico Mobile (Feral) / Tropico 6 (2019)
Source: https://nationcraft.gauravgoyal.in/democracy-4-on-mobile/ and https://pigeong.com/en/political-simulation-games-like-suzerain
- **Pattern:** full premium desktop sim re-engineered for touch; factions (capitalists, communists, environmentalists, religious) judge you constantly; elections you can fight democratically or authoritarianly; ouster = defeat. Premium pricing, no ads: proof the audience pays for quality on mobile.

### Suzerain (Torpor, 2020; mobile port)
Sources: https://www.pocketgamer.com/suzerain/review/, https://www.vice.com/en/article/suzerain-game-review/
- **Event & decision windows:** the genre's gold standard for decision weight. One president, one country in crisis, decisions made by reading; every decision weighs and returns later. Narrative text, not sandbox dials.
- **Pattern:** weight comes from consequences, not from volume. Fewer, better decisions beat many shallow ones. (Frostpunk 2's failure below proves the inverse.)

### Conflict of Nations: WW3 (Bytro/Dorado, browser+mobile)
Source: https://www.pockettactics.com/conflict-of-nations-world-war-3/review
- **Pacing:** real-time over real days/weeks, up to 100 players per map, "chess by post". Single game can last a month. The commitment escalates as opponents are eliminated - some players cannot handle that.
- **Diplomacy:** literally a free-text messaging service between players; praised as open and fun.
- **Warning:** gold currency buys speed-ups and morale - reviewed as pay-to-win. Monetized pressure relief destroys fairness perception. (We sell nothing; that is an advantage.)

### Good President Simulator (Pigeon-G, Nov 2026, PS/Steam/Google Play, 9.99 EUR, no ads)
Source: https://pigeong.com/en/political-simulation-games-like-suzerain
- **Pattern:** you sign or bin laws by drawing your signature by hand; every law pleases some factions and enrages others; tomorrow's paper reports it. 15 factions, 21 endings. Proof that a physical, ceremonial decision gesture works and ships in 2026.

### President Simulator (gosoft/Studio 14b and others)
[own knowledge + store listings] Several low-effort clones exist; they compete on the same keywords with shallow loops. They are why store pages all look alike; our differentiators must be visible in the first 10 minutes.

---

## Tier 2: presentation-standard classics and 2024-2026 AAA strategy

### Democracy 4 (Positech, 2022) - the explainability standard
Source: https://nationcraft.gauravgoyal.in/democracy-4-on-mobile/, https://pigeong.com/en/political-simulation-games-like-suzerain
- **Tooltips & numbers:** the gold standard of causal policy simulation: a visual web of nodes where every policy shows its downstream effects on GDP, health, voter groups. Compounding cause-and-effect IS the game.
- **Mobile lesson:** never ported to phones - the node web does not shrink to 6 inches (unreadable micro-text or nested menus). What mobile players actually want from it: authentic policy trade-offs, compounding consequences, demographic modeling, clean short sessions. We deliver the same cause-effect depth as tappable breakdown sheets, not a node web.

### Victoria 3 (Paradox, 2022) - nested tooltips
Source: https://www.pcgamesn.com/victoria-3/nested-tooltip-system
- **Tooltips & numbers:** nested tooltip system inherited from CK3: hover any highlighted term, get a flyout; terms inside the flyout highlight again; you can dig through the game's entire knowledge base without leaving the screen - "the official wiki next to your cursor." Big concepts (pops, dividends taxes, market price) all explained in place.
- **Onboarding:** explicit dev goal: "allow you to learn even the most advanced concepts as you play," more tutorial focus than ever before (after Victoria 2 needed "an economics degree").
- **Pattern for mobile:** tap-to-expand layered explanations. Tap a number: first layer = one-line plain-English meaning; second layer = breakdown of what drives it; third = the wiki-style concept page. Same idea, touch translation.

### Crusader Kings III (Paradox, 2020) - characters and tutorial UX
Sources: https://www.gamedeveloper.com/design/deep-dive-refreshing-the-crusader-kings-iii-tutorial-mode-through-optimized-ux, https://www.pcgamesn.com/victoria-3/nested-tooltip-system
- **Diplomacy/dialogue:** character-driven: every interaction filtered through a specific person with traits; relationships carry visible reasons; the world seen through a dynastic lens. The source of our "named rival leaders with personalities" pattern.
- **Onboarding:** telemetry showed the tutorial significantly affects retention; 2024 refresh made it quicker and more concise. Key design stance: the game is an open sandbox - guide the player, but respect that anything can happen once time runs (their example: the player character can die of pneumonia mid-tutorial). Don't script a fragile decision tree; teach through resilient hints.
- **Pattern:** personalities drive behavior; tutorials are retention-critical and must survive the simulation's randomness.

### Frostpunk (2018) vs Frostpunk 2 (2024) - the decision-weight lesson
Source: https://www.polygon.com/review/451819/frostpunk-2/
- **FP1 pattern (the one to copy):** small scale, swift tangible consequences. Not enough coal tonight? People die, visibly, one red icon counting sick/critical, and every death moves discontent. Every decision weighs because scale is human and feedback is immediate and attributed.
- **FP2 failure (the one to avoid):** macro scale, weeks-long ticks, rolling popups ("109 people died") with unclear causes - "it's not always clear why these people are dying... it's a thing that's happening, but it's hard to really care." Decisions stopped holding weight. Reviewer's verdict: needed to chill out.
- **Direct lesson for our items 2-3:** weight = visible cause + human scale + one decision at a time. Our "Why now: one line naming the real cause" requirement is exactly what FP2 lacks.
- **Difficulty pattern:** pressure from survival deadlines (the whiteout) and scarcity; every loss has a visible cause. Fair but brutal.

### Civilization VII (Firaxis, 2025) - the UI information lesson
Sources: https://arstechnica.com/gaming/2025/03/civilization-vii-one-month-later-the-community-and-developers-chime-in/, https://www.windowscentral.com/gaming/civilization-vii-steam-rating-mostly-negative
- **Reception:** critics positive, Steam Mostly Negative at launch - the bones praised, the UI was "a bit of a mess": it did not expose the information players expect. A community mod showing gains/losses before replacing a tile improvement was called a "game changer"; Firaxis hired the modder.
- **Patterns:** (a) show the delta before the player commits (gains and losses preview) - non-negotiable in 2026; (b) visual polish alone does not save an information-poor UI; (c) ages/acts structure was welcomed - discrete phases with their own goals work; (d) rapid visible patching rebuilt goodwill.

### Hearts of Iron IV (Paradox, 2016) - the onboarding warning
Source: https://www.reddit.com/r/hoi4/comments/1mqcqhu/ (2025 thread), https://www.polygon.com/2016/7/19/12215976/hearts-of-iron-4-review/
- **Canonical negative:** "the game does incredibly little to teach the player considering how complex it is" - still the top new-player complaint 9 years in. Depth without teaching reads as hostility.
- **Lesson for us:** our step-by-step tutorial (Ahmed's standing request: "مش عايز كل الزراير دي قدامي مرة واحدة") is not polish; it is the difference between our game and the HOI4 first-session experience.

### Reigns (Nerial/Devolver, 2016) - mobile readability king
Sources: https://www.polygon.com/2016/9/15/12927968/reigns-mobile-pc-ios-royalty-tinder/, https://www.gamedeveloper.com/design/game-design-deep-dive-creating-an-adaptive-narrative-in-i-reigns-i-
- **Event & decision windows:** one card, one decision, swipe left/right. 2M+ copies, landed a Game of Thrones license. Adaptive narrative: cards react to past choices.
- **Patterns:** (a) one thing on screen at a time is a feature, not a limitation; (b) decisions are readable in 2 seconds; (c) consequence memory works even at card size. Our decision window is the halfway point between Reigns' card and Suzerain's page.

### Rulers of Nations / Geo-Political Simulator (Eversim, 2010) - the information-overload warning
Source: https://www.gamewatcher.com/rulers-of-nations-geopolitcal-simulator-2/review
- **Canonical negative for diplomacy & advisors:** advisors and cabinet members constantly bombard you with demands; you are "never really informed of how your choices are going to affect things in the long term"; finding the relevant figures in "the sheer mass of menus and convoluted data is almost a game all unto itself." Immense depth, unreadable surface.
- **Also positive:** 170 playable countries, scenario goals with deadlines, popularity-over-50% as a loss condition.
- **Lesson:** advisor volume without consequence preview is noise. This is the failure Ahmed's item 4 (structured message cards showing WANT/OFFER/deadline/consequences) is designed to prevent.

---

## Cross-game patterns (the deliverable)

**P1 - Pacing & speed control.** 2026 standard: speed steps + pause + current date always visible in a persistent time bar; the player controls time; the game never stops time without a visible reason (Paradox top bar, Frostpunk bottom-right controls). One decision at a time, game waits (Reigns, Mandate, Suzerain). Real-time is fine (MA 3) but unreadable interruptions are not. -> Our item 1 (time bar, 3-mode pause) and item 2 (one decision, calm gap) are exactly this standard.

**P2 - Decision windows carry the game.** The decision window is the screen the player reads most. 2026 anatomy: context header, what happened, why now, options with visible costs and deltas, consequences recalled later (Suzerain, The Mandate, Civ VII's delta-preview mod). Exact numbers on options beat vague text. FP2 proves unclear causes kill weight.

**P3 - Explain every number.** Nested/layered tooltips (Vic3/CK3) and causal breakdowns (Democracy 4) are the standard; on mobile: tap a number, get a plain-English breakdown sheet, dig deeper if you want. Civ VII's launch proves players punish information-poor UI even in a polished game.

**P4 - Diplomacy is a conversation, not a form.** Typed message cards (offer/request/warning/ultimatum), per-country threads, visible reason on every relation change (CK3), personality-driven leaders, choices not free text on mobile (CoN's free text works only because it is human-vs-human). Rulers of Nations is the failure to avoid.

**P5 - Onboarding is retention.** Guided first arc ending in an assessment (The Mandate's 100 days, CK3's tutorial refresh driven by retention telemetry), progressive UI reveal (Ahmed's standing request), resilient hints that survive sandbox randomness (CK3). HOI4 is the warning.

**P6 - Notifications are tiered.** Emergencies interrupt; everything else queues in an inbox with badges; headlines reflect what the player did (Mandate weekly headlines). Rolling popups become unread noise (FP2).

**P7 - Progression feedback is a ritual.** Periodic state-of-the-nation summary, world ranking ladder vs AI countries visible in one tap (MA 3's buried comparison is the complaint), deltas after each decision, end-of-term legacy scoring (Mandate).

**P8 - Difficulty from friction, fairness from visibility.** Scarcity, upkeep, deadlines, rivals that exploit weakness (Frostpunk, Rebel Inc). Every loss: warning first, visible cause, recovery path. Never sell pressure relief (CoN gold criticism). Matches Ahmed's item 6 verbatim.

**P9 - Visual hierarchy through subtraction.** One primary element per screen (Reigns); full-screen art and sound only for earned moments (treaty signed, blackout, border incident); motion directs attention. Polish without information fails (Civ VII).

**P10 - Mobile virtues we already own:** no ads, no timers, offline-capable PWA, small download. Reviews show ads-kicking-out and pay-to-win are the top hatred drivers in this genre. Keep these sacred.

---

## What players say they want (demand evidence)
- r/gameideas, "Country leader simulator: how come there isn't a game like this?" (Dec 2024, 28 comments): https://www.reddit.com/r/gameideas/comments/1hl75bk/ - full country customization, ideology design, policy implementation, dynamic simulation with disasters/coups, diplomacy/conflict, ideology-driven replayability, consequence ripples, AI citizens and AI leaders who act on interests. Commenters point to Paradox games (desktop-only) - the mobile-native version of this list is still unclaimed in 2026. Our game is closest to claiming it.
- MA 3 reviews (2026): love the breadth, hate ads, want visible stat comparisons vs AI countries.
- r/Oxiwyle: players discuss scouting, UN votes, rival intelligence - appetite for info-war depth the game only hints at.
