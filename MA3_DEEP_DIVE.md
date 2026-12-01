# MA3_DEEP_DIVE.md

**Lane:** Competitive research. **Focus set by Ahmed (2026-12-01):** MA 3 - President Simulator is the main research target. This file maps every finding to what our game must MATCH (table stakes) or BEAT (differentiator).
**Date:** 2026-12-01. Sources: Google Play, App Store, Steam/SteamDB, AppDashboard, r/Oxiwyle, Steam Community, GameFAQs. Nothing here claims first-hand play.

---

## 1. Identity and business

- **What it is:** Oxiwyle's free real-time nation sim. Android launch Nov 17, 2025; Steam release Oct 1, 2026 (first seen on SteamDB Jun 25, 2026); also iOS and Huawei AppGallery.
- **Scale:** 3.1M+ Google Play downloads (+19% in 90 days to Nov 24, 2026), 4.32 stars from 51K ratings (73% five-star, 10.6% one-star), 1M+ per the Play listing; ranks in top-grossing/top-free strategy charts in India (#65 grossing), Brazil, France, Germany, Japan, UK. Source: https://appdashboard.app/app/com.oxiwyle.modernage3
- **Money:** free with ads and IAP $0.49-$99.99. Observed IAP: Crystal subscription $1.99, Gem Madness $9.99, Easy start $4.99, +500,000 gold $0.99, Invincible Army $9.99 (App Store listing). A paid MA 3 PRO version exists separately.
- **Reach:** 17 languages on mobile incl. Arabic; 36 languages on Steam. Android 7.0+. Offline play is advertised.
- **Updates:** ~every 23 days, 15 releases in a year, latest v1.0.121 (Oct 13, 2026). Release notes are generic ("Fixed bugs; Increased performance"). Steam hub already has a "No updates?" thread (6h old at check) - cadence anxiety is real even at 23 days.

## 2. Systems inventory (grounded in store text, Oxiwyle's own r/Oxiwyle posts, and the 22 Steam achievements)

- **Economy:** ministers and government seats; taxes; loans (achievement at 50M gold borrowed); resources: food, gold, iron, oil, uranium; production buildings: sawmill, concrete plant, oil rig, gold mine, farms, gardens; power plants and alternative energy; sector funding: education, infrastructure, science, culture, sports, housing, justice (achievement for max funding all ministries); trade with other countries "for better prices"; food production vs consumption balance (achievement).
- **Research:** technology tree (achievement for all tech); economic techs improve trade deals. Players are asking for a **research queue** (Steam topic, Nov 18) - it does not have one.
- **Military:** troop training, military facilities, Ministry of Defense, security service, police, National Guard; turn-based battles (achievements at 100 and 500 wins); sabotage; spies; nuclear program (achievement) and nuclear strikes; **pirate camps** as a non-state threat (destroy 50).
- **Espionage:** spies reveal another country's factories, production, and hidden resource reserves; you strengthen security to keep enemy spies out. Oxiwyle markets this hard ("Know your rivals before they know you", Oct 30, 2026).
- **War outcomes:** raid for resources and leave, or full **annexation**; you can later **grant independence** to annexed states (achievement).
- **Diplomacy:** military alliances and pacts, embassies, trade agreements; UN with binding-ish votes: prohibition of wars, arms production bans, weapon sales embargoes, invasion resolutions; support/condemn states; naval blockades; economic sanctions; **UN Security Council permanent membership** (achievement); foreign aid (achievement at 10M gold sent).
- **International organizations:** apply, meet entry requirements, get bonuses (example from Oxiwyle: Interpol reduces crime). Achievement for joining all.
- **Ideology/religion:** spread your faith or ideology worldwide, including into annexed countries - two of the three victory types.
- **Victories:** military (capture all ~180 nations), religious, ideological; plus world rankings by revenue, army power, population, industrial development.
- **Space layer:** colonize all Solar System planets and terraform them (two achievements) - a late-game second map.
- **Tourism:** capture the world's tourist attractions (achievement).
- **Social:** in-game chat with other players (advertised).

## 3. Screens and presentation

Observed from store screenshots only (marked as such): dark map-centric UI, country panels, production/trade lists, rankings reached via the flag menu. Their screenshots sell breadth (many panels), not readability. [No hands-on; do not cite as played.]

## 4. Pacing and time

- Real-time; in-game years pass in a session; offline play supported.
- **2x speed is subscription-gated** - a named complaint: it was free in MA 2 ("2x speed requires a subscription now", App Store review). Time itself is monetized.
- **Random crisis events** can cut all resource production heavily for a full in-game year and **recur about two months later** (jakec9807 review) - read by players as manufactured pressure to pay.

## 5. Diplomacy and events feel

- Diplomacy is systemic (votes, embargoes, blockades) but the other side is a system, not a person: no named rival characters, no persistent conversations, no memory of what you did.
- **Relations deteriorate passively** (Steam topic Oct 24) - decay without visible cause is a live complaint.
- Events fire as popups with big mechanical effects and little explanation (the year-long production crisis above).

## 6. Complaints, ranked by frequency/severity in what we sampled

1. **Ads**: "nearly constant, forced every couple of minutes", ads kick you out of the app; removal is subscription-only, no one-time ad-free purchase (multiple reviews, Feb-Jul 2026).
2. **Pay-to-win pressure**: random repeating crises "all but force you to pay to win" (jakec9807).
3. **Monetized time**: 2x speed behind subscription.
4. **Broken purchase trust**: MA 2 premium upgrades did not transfer to MA 3 / MA 3 PRO (refund thread, Mar 2026).
5. **Hidden comparisons**: stats vs AI countries buried behind the flag menu (Jul 2026) - "I'll stick to the second game".
6. **Silent relation decay** (Steam, Oct 2026).
7. **Missing research queue** (Steam, Nov 2026).
8. **Update cadence anxiety + generic notes** ("No updates?", Steam).
9. **Resolution/display limits** on PC (Steam topic).

Note the shape: nobody complains about the breadth. The hatred is monetization + unfairness + invisible information.

## 7. MATCH - table stakes our game must reach (Ahmed's reference sets the floor)

| MA 3 has | Our status / action |
| --- | --- |
| ~180 real countries on a real geographic map | Have. Protect (his flags/borders love). |
| Real-time world with speed control | Have real-time; speed control exists but 2x must stay FREE (their complaint) - match the expectation, beat the price. |
| Offline play | Have (PWA). |
| Resources + production buildings + shortages | Have core; shortages -> Find supplier flow (his item 5) beats their instant model. |
| Trade with per-country prices | Have; add delivery days and route risk (item 5) - beyond them. |
| Ministries and sector funding | Have government phase; keep funding sliders visible with effects previewed. |
| Research tree | Have (economy/warfare/diplomacy/internal). Add a **research queue** - they lack it, players ask for it. Cheap win. |
| Army, turn-based battles, sabotage, spies, nukes | Have war/allies/intel phases. Match spy intel on rivals; our fog-of-intelligence idea goes further. |
| Alliances, embargoes, blockades, UN votes | Have diplomacy/intel/UN phases. Keep UN votes consequential. |
| Annexation / grant independence | Roadmap war outcomes; "grant independence" is a nice cheap mercy option - note for war batch. |
| World rankings | Have rankings planned; make them ONE TAP from the main screen with your country pinned (their buried-comparison complaint). |
| Arabic localization option | Arabic as option matches his standing language preference. |
| Low device requirements (Android 7+) | PWA on mid-range phones; keep the UI lane's perf work funded. |

## 8. BEAT - where we win, mapped to findings

1. **No ads, no subscriptions, no pay-to-win, no monetized time.** Their #1-3 complaints, all monetization. We sell nothing. State it on the title screen (IDEAS 12).
2. **Fair crises with visible causes.** Their random repeating year-long production crisis is the canonical unfair event. Our item 3 layout ("Why now: the real cause") + cause-chain lens (approved idea 2) + escalation ladder (item 6) is the direct counter.
3. **Named rival leaders who write and remember** (approved idea 1). Their diplomacy is a faceless system; relations decay silently. Ours has characters, threads, and reasons on every change.
4. **Consequence memory.** Their events don't recall history. Our decision journal + recall events + headlines (GAP 7) do.
5. **Comparisons in one tap.** Rankings screen with you pinned and country-vs-country compare (GAP 8); never buried.
6. **Research queue.** They don't have it; players ask. Trivial for us.
7. **Monthly State of the Nation ritual** (approved idea 3). They have no periodic feedback ritual; we make time feel authored.
8. **Per-country texture.** Their 180 nations are mechanically identical; our scenario-per-country plan (Egypt first: Nile, Suez, wheat) makes his country real (IDEAS 6, staged).
9. **Update transparency.** They ship every ~23 days with "fixed bugs" notes. We ship verified batches with what's-new + 5-line test checklists. Already our practice; keep it.
10. **Decision readability.** Their popups are effect-first. Our fixed decision layout (item 3) is the Mandate/Suzerain standard they don't meet.

## 9. Watch list (re-check at each milestone)

- New MA 3 versions (~23-day cadence; next expected early Dec 2026): watch for research queue, relation-reason surfacing, or event-cause text - any of those closes a beat-item above.
- MA 3 PRO pricing/feature drift and any one-time ad-free option.
- The Mandate updates (iOS, last v1.5.1 Oct 4, 2026).
- Oxiwyle's marketing themes on r/Oxiwyle (currently pushing espionage and international organizations - signals where they think depth sells).
