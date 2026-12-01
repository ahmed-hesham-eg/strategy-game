# GAME DESIGN LOCK
Source: Ahmed's FAST PATH directive (WhatsApp, 2026-12-01 23:12 EET). No scope changes during a milestone. New ideas go to IDEAS.md, reviewed between milestones.
Standing rules: original assets only; English only; no randomness without a cause; evidence for every DONE; safe git; saves never break; GAME_STATE.md; smoke test; independent verification.

## MILESTONE 1 - PLAYABLE ALPHA (finish Phase 1 first)
- Start: main menu, short intro, country selection with dossier, guided first 30 days, tap-to-explain on every number, reason on every locked button, Next-step bar.
- Economy: start from zero with a starter pack per country; buildings (build time, workers, electricity); resource chains; proper storage design (replace temporary patches); consumer goods; taxes; loans; unemployment; population rules.
- Trade: prices with causes, port or border rule, delivery time, standing deals, embargo, trade report.
- Diplomacy: one documented relations formula with visible reasons, embassy rule, all action cards with acceptance chance and reasons, relations map mode, rival leaders with names and portraits.
- War: reason or penalty, mobilization, supply, unit sliders with prediction matching real result, multi-turn campaign with front lines and provinces, occupation, exhaustion, peace deals, allies who decide and help, AI warns before attacking.
- Research: tree with real unlocks and lab time.
- Events: 60 state-triggered events with consequences and cooldowns, inbox and news, missions from weaknesses.
- Win and loss conditions, save and load.
- Visual: existing premium kit applied consistently; no placeholders, no cut-off text.
Gate: new player plays 2 real hours with no dead end, broken number or lost save; 12-month simulations for 8 countries healthy; two independent reviewers score every area 7+; GAPS.md empty.

## MILESTONE 2 - FULL SYSTEMS BETA
- AI world: monthly decision loops, personalities, memory, power tiers, AI-AI treaties and alliances, arms races, nuclear stages with deterrence, global events, stability rules, provinces and cities, migration, politics (strikes, protests, corruption, coup, spies).
- Characters and story: named characters with memory, campaign chapters, story journal, event library growing to exactly 150.
- Space and other victory types, achievements, history log, scenarios.
Gate: 5-year AI simulation believable with visible reasons; every system connects; reviewers score 8+; GAPS.md empty.

## MILESTONE 3 - PREMIUM POLISH
- Living map (animation, events on map, ships, smoke), cinematic event reveals, full-screen big moments, newspaper, charts and dashboards, layered reactive music and all sound effects, haptics option, final art pass.
Gate: side by side with reference screenshots, two reviewers score visual and polish 8+; 60 FPS with 4x throttling.

## MILESTONE 4 - RELEASE CANDIDATE
- Balance against BALANCE_TARGETS.md through the config file only; PWA install and offline behavior; real-phone performance numbers; title, logo, store-style material; originality check; final full audit with scores.
Gate: all areas 8+, P0 and P1 zero, GAPS.md empty.

## Per-merge gates (automatic): randomness audit, performance (60 FPS at 4x CPU throttle, memory over 30 min), save safety (old saves load), truth in UI, smoke test, GAME_STATE.md updated.
## Releases: every verified batch goes live via in-app Update/Later; What's new note; build number in Settings; tag stable-<build> before publish; revert to last stable on breakage; old-save test every release; half-built features behind flags; batches up to 8 items.
