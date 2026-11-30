# TASKS (source of truth, from Ahmed FINAL MASTER ROUND, Nov 30 08:12)

Status values: TODO / DONE. DONE needs: implemented + tested in running game + one line of proof.


## STAGE 1 - FIX AND CLEAN
- [x] 1.1 Map zoom quality: the terrain is blurry when zoomed in. Use multi-resolution terrain tiles or a higher-resolution public-domain relief source (Natural Earth or similar) and load finer detail as zoom increases.
  - proof: DONE, new relief detail tiles: 4x3 tiles at 7200px and 6x4 tiles at 10800px (relief/L2_*, relief/L3_*), made from the Natural Earth 50m source with its fine detail added to the graded map; they load only for the visible area as you zoom (test #tiles22: tiles created and loaded; shots z4.png vs older z1.png). Source limit: Natural Earth 50m is 10800px wide, so past about 1.5 px per map unit it is upscaled.
- [x] 1.2 Dry regions (Egypt, Libya, Arabia, Sahara) look washed out. Give them the same richness as Europe: sand and ochre variation, rocky mountain shading, dune texture, dark wadis, a strong green Nile valley. Match contrast and saturation across all regions. Use real biome colors from the terrain data (desert, green land, mountains, snow, deep sea).
  - proof: DONE, relief regraded (grade.py): dry land saturation and local contrast up, ochre and rust variation, dune texture, rocky shading, pale patches turned sand, strong green Nile valley and delta plus Euphrates, Tigris, Niger, Indus (shots z3.png, z4.png, compared with Europe in z5.png). Some pale grey-blue patches remain in west Libya from the source data.
- [x] 1.3 Relations map mode: make the tint more transparent so hillshade, rivers and mountains stay visible. Lines only for allies (thin green) and enemies at war with me (thin red dashed), maximum about 8; tapping a country shows only its own links.
  - proof: DONE, relations tint opacity .42 to .2 so hillshade, rivers and mountains show (shot rel3.png); lines were already: thin green solid for allies, thin red dashed for enemies, max 4+4=8, tapping a country (S.hl22) shows only its own links (earlier release fix-b shots). 
- [x] 1.4 Flag pins: every flag must sit on its own country (a Russia-like flag appears in central Europe). Check every country, list mismatches, fix all.
  - proof: DONE, test hash #pins22 checks all 240 map countries: pin inside own shape (3 tiny islands MAF, BLM, MAC were outside, fixed), flag exists for all, lookalike flags SVK, SVN, MDA, TCD, HRV, PRY, ECU, MLI, JOR, PSE, NIC, SLV now distinct; result bad=[] nof=[]; only true twins remain (FRA/GUF, MCO/ALD, CS-KM/HMD). 
- [x] 1.5 Start economy: income is negative (about -650 to -750 per day) and happiness slowly drops with no player action. Fix the starting balance so a new player can survive and grow, and add a tooltip showing where money comes from and goes.
  - proof: DONE, test #eco22 over 5 countries x 60 days: before EGY -774/day, USA -2286, DEU -539, BRA -69; after EGY +182, USA -69, DEU +245, BRA +684, KEN +268; happiness rises 62 to 66-72. Cause was army upkeep above tax. Tap the coin chip to see income and costs (shot tip.png). 
- [x] 1.6 Settings: the dialog must scroll (the color-blind option is cut off); remove or fill the empty shield panel; sound volume slider plus separate effects and music switches; sounds must not stack into noise; music loops smoothly; the color-blind mode must change the map and UI colors for real (patterns or icons per relation level).
  - proof: DONE, shots set.png and set2.png (scrolling Settings, no shield panel, color-blind option visible), cb.png (relations map with a distinct pattern and safe palette per level); effects and music switches, volume slider, sound throttle (80ms gap, max 3 at once), music noise loop tapered at its seam. Sound itself cannot be heard in the headless test. 
- [x] 1.7 English default and Arabic optional (see language rule). Arabic needs RTL, a good font (Amiri or Noto Naskh), no clipped labels near screen edges, and an option for Arabic-Indic digits.
  - proof: DONE under Ahmed's 08:46 change (Arabic is only an option): English is the default; Arabic is optional from Settings with RTL, a Naskh font stack, an Arabic-Indic digits option, numbers and dates kept left-to-right (shots ar1.png, ar2.png). Arabic covers the menus, settings, government, countries and sea names, main screens and many labels; it does NOT cover every event, building, unit, research or news text, and those stay in English by design.
- [~] 1.8 Generate and connect these 6 images: war/captured_territories, war/nuclear_program, ui/gov_achievements, ui/gov_war_room, ui/gov_encyclopedia, ui/gov_cabinet. Then check every screen for leftover placeholders or old flat drawings and replace them with generated art (events, diplomacy, war, units, inbox, missions, portraits, UI). MISSING_ASSETS.md must be empty.
  - proof: PARTIAL, 6 requested images generated and shown in Attack/Captured/Nuclear cards and Government cards (screenshots a_mil, a_gov). Still to do: leftover-placeholder audit of other screens. 
- [x] 1.9 Add the Port, Bakery and Bank buildings (use the existing art) and any other building that has art but is missing. Enforce "trade needs a port or a land border".
  - proof: DONE, 13 new buildings with their art (Bakery, Food Processing, Meat Plant, Sugar Mill, Refinery, Bank, Port, Shipyard, Rail Hub, Research Lab, Barracks, Air Base, Embassy Quarter) in a new Services tab (shot b1.png); effects: food, coins, research 3% faster per lab, 25 soldiers a day per barracks, helicopter per air base, relations per embassy. Trade rule: needs a port or a land border (land borders computed from the map shapes, data_adj.js); landlocked countries cannot build ports. Test #bld22: no NaN, old counts safe, rule messages correct.
- [x] 1.10 Country stock figures must come from each country's real production and consumption, never estimates.
  - proof: DONE, new data_stock.js (215 countries) built by mkstock.py from real sources: Our World in Data (oil production and consumption, fresh water), FAOSTAT 2023 (roundwood, food crops, meat, milk, natural rubber), USGS Mineral Commodity Summaries 2025 (cement, salt, rare earth), USGS lists via Wikipedia (iron ore, gold, uranium), worldsteel and OICA via Wikipedia (steel, vehicles). Trade partner stock and the player start stock now use real figures converted with one fixed scale per resource (shot st1.png: oil ranking US, China, Saudi Arabia, Russia, Canada, Iran). Honest limits: tiny territories have no data, and a country with no recorded production of something gets a small starter stock (a game floor, not a statistic). The game unit scale per resource is set so the US matches its old start value.
- [x] 1.11 Icon audit on every screen: no generic or wrong icons (for example the beaker on the Treasury, generic icons on the trade report and war screen).
  - proof: DONE, every dialog now shows its own picture instead of the old generic flask or shield: Treasury a coin, Trade report a cargo ship, Population two people, Nuclear Program an atom, Captured Territories a skull, Advisors a handshake, Bonuses a star, Space Program a rocket, Arsenal a tank, Menu the state seal, a country dialog that country's flag and a unit dialog that unit's own art (shot ico_a.png). New file ico22.js holds one title-to-icon table for the whole game. Test #ico22 opens 21 screens and reports generic=[] with 112 icons and none empty (all icons draw, shot k_icons.png).
- [x] 1.12 Research unlocks: every research node must really unlock its building, unit, action, resource or bonus. Do it safely: add a save-version number and a migration so OLD saves keep everything unlocked while new games use the locks. Test loading an old save after the change. Also check the lab rule: "Lab 2 opens after 8 researches" is open with only 5 cards done; find out whether you count levels or cards and make the rule match the text. Keep the 12 extra card names you invented in each branch and put them in the data file.
  - proof: DONE, new file unl22.js. Research now really opens things: 16 buildings (Gold Mine, Rare Earth Factory, Uranium Mine, Nuclear Plant, Hydroelectric, Added Value, Desalination, Port, Rail Hub, Refinery, Bank, Research Lab, Shipyard, Air Base, Barracks, Embassy Quarter), 8 units (cannons, APC, tanks, helicopters, bombers, submarines, warships, carriers) and 3 actions (spy, sabotage, nuclear warhead). A locked building or unit is greyed with a lock badge and its dialog says which card opens it, with a button to that branch (shots unl_a.png, unl_b.png). Save version is now 2 with a migration: a version 1 save loads as version 2 with every lock open (free=1) so nothing a player had is taken away, and a newer unknown version is still refused. Lab 2 now counts 8 DIFFERENT cards, not levels: a game with 5 cards at level 2 (10 levels) still reads 5/8 and stays closed, the 8th card opens it. The 12 extra card names per branch live in the new data file data_research.js: 37 cards per branch over 8 rows. Test #unl22: err=[], badGates=[], dead=[] (all 148 cards have a real effect), old save loaded v=2 free=true, new game free=false with 15 buildings 7 units 3 actions locked, each one opened by its own card.
- [x] 1.13 Events: at least 150 distinct events, triggered by the real game state with cooldowns and chains, written in plain English (and Arabic). Count them and report the real number.
  - proof: DONE, 156 distinct events (was 48). New file data_events2.js adds 108 events across the 9 categories (economy, energy, military, diplomacy, politics, disaster, health, media, crisis). Every event is triggered by real state: approval, treasury, treasury as days of income, tax rate, day, a resource shortage, the power grid being tight or short, or a war being near. Every event has a cooldown so it does not repeat, and 9 of them start a follow-up chain after a set number of days (port crowding to dockers strike, wage demand to factories stop, grid tight to blackout, opposition to no-confidence vote, flood to the rebuild, debt due to missed payment, generals to coup rumour, outbreak to exhausted hospitals, embassy attack to the embassy closing). Text is short plain English. Arabic: event text stays English by design under Ahmed's 08:46 rule. Real count from the running game: EVENTS.length=156, all ids unique. 500 days of played game: 71 events fired, 47 different ones, 60 chronicle lines, no errors (test #sc9:EGY:500:auto).
- [x] 1.14 Menu: Save, Load, Settings, Quests, Population rules, Resources, New Game must all work. Autosave on a timer.
  - proof: DONE, test #menu22 opens all 8 menu entries and each one shows its screen: Menu, Settings, Quests (Missions), Population rules, Resources, Save, Load, New Game. Save writes a real save (5.3 KB) and Load brings the same game back with its day number (day 42 restored). New Game asks before it wipes the save. Autosave runs on a 15 second timer and also saves when the app is hidden or closed; the test fired the hide event and the save was written again. No errors in the test.
## STAGE 2 - LOOK AND ENGAGEMENT
- [ ] 2.1 Map look: soft hillshade terrain, natural biome colors, thin white borders, big letter-spaced country names that follow the country shape, small flag pins with soft shadows, deep blue sea with vignette, a brass outline around my country, an icon-only map mode switcher (Political, Relations, Economy, Resources, War, Blocs) that does not cover the map, a clear legend. Original rendering. Smooth pan and zoom on a mid-range phone.
  - proof: 
- [ ] 2.2 Bottom ribbon with 6 round embossed brass buttons: medal with laurel (leader and missions), rising chart over a coin stack (economy), parliament dome with flag (government), tower crane with hard hat (construction), shield with tank (military), globe with olive branch (diplomacy). Small progress bar under a button when work is running. Generate them as one consistent set.
  - proof: 
- [ ] 2.3 "Next step" bar: a small always-visible strip with the most useful current goal, generated from my current weaknesses.
  - proof: 
- [ ] 2.4 Decision rhythm: an event, offer or ally request about every 1-2 real minutes at normal speed, never two at once, always state-triggered.
  - proof: 
- [ ] 2.5 Visible growth: my buildings shown as small icons on my country with light smoke and pulse; ships moving along active trade routes; gently waving flags.
  - proof: 
- [ ] 2.6 Rival leaders: each major AI country has a named leader with a generated portrait, personality and attitude that changes with my actions; they send messages and challenges.
  - proof: 
- [ ] 2.7 Crisis tension: deadline countdowns on urgent decisions and clear warnings before attacks.
  - proof: 
- [ ] 2.8 "While you were away" briefing when I reopen the game, with 1-3 waiting decisions.
  - proof: 
- [ ] 2.9 World ranking: my rank in economy, army and prestige, plus long-term goals.
  - proof: 
- [ ] 2.10 Sound: stamp sound on treaties and gold buttons, paper sound on window open, click sound, soft ambient loop. All muted by default, all working.
  - proof: 

## STAGE 3 - REFERENCE FEATURES
- [ ] 3.1 Advisor tooltips: tapping any HUD indicator (population, army, treasury, happiness, electricity, resources) opens a popup with a generated fictional advisor portrait, a short plain explanation, what affects it, and a button that opens the right screen.
  - proof: 
- [ ] 3.2 Population screen: exact population, daily growth, and the LOSS CONDITION (severe sustained decline or extreme unrest causes a revolt and the game ends). Show how to raise birth rate (low taxes, food surplus, funding for health, law enforcement and environment). Wire it to the real systems.
  - proof: 
- [ ] 3.3 Embassy rule: any treaty or contract (trade deal, research contract, alliance) needs an embassy in that country. Embassy dialog with a wide picture, costs with "+" to buy missing amounts, build time by distance, and "Destroy embassy". Show embassy status on the country card.
  - proof: 
- [ ] 3.4 Country identity and stats: top bar with population, army, area, religion, ideology, capital and country name (editable). Side tabs: victory, economy, culture and sports, environment, law and crime, each with real indicators that affect the game (environment affects health and birth rate, crime affects stability). A toggle box on the map showing my deposits.
  - proof: 
- [ ] 3.5 Victory types: Military (captured countries X of total), Religious (countries sharing my religion X of total), Ideological (countries sharing my ideology X of total), Space (research the Space branch, build a spaceport, reach Moon, Mars, Venus). Show progress, exact win conditions, and visible loss conditions.
  - proof: 
- [ ] 3.6 Research screen: four illustrated branch cards (Economy, Warfare, Diplomacy, Space) with current research, days left, progress and parallel slot dots. Tapping a card opens its grid. Diplomacy branch (embassy benefits, negotiator, international relations, cultural influence, trust-based relations, rule of law) and Space branch (rocket fuel, satellites, orbital launch, moon base, Mars mission) must unlock real things.
  - proof: 
- [ ] 3.7 Relations screen: tabs "Why", "Past actions" and "Permanent changes in relations" (with daily values).
  - proof: 
- [ ] 3.8 Building cards: owned count, buildings under construction (+N), a completion date badge, and the current stock of the product.
  - proof: 

## STAGE 4 - WORLD SYSTEM
- [ ] 4.1 Start from zero: every country starts with a starter pack scaled to its size and profile (coins, food, water, wood, a few key resources for the first months), minimal base infrastructure so people do not starve, and ZERO research, ZERO advanced buildings, labs at level 0. Real differences stay: bigger or richer countries get more. Nobody starts with nuclear weapons except real nuclear states with a small arsenal. Add a "first 30 days" mission chain for new players.
  - proof: 
- [ ] 4.2 Real development time: labs must be built and upgraded. Research speed depends on lab level, scientists (education), electricity and funding. Small things take days, mid-level weeks, advanced months, strategic things (nuclear, space, advanced weapons) a year or more of game time. Show time and cost before confirming.
  - proof: 
- [ ] 4.3 National character: my choices slowly shape my identity (industrial, military, trade, scientific, agrarian, diplomatic) with bonuses and costs, and bars to see and change direction. AI countries have one too.
  - proof: 
- [ ] 4.4 Smart AI: each country runs a monthly decision loop (staggered for speed). It scores options by need: shortages lead to trade or investment, threats lead to arming or alliances, surplus leads to growth, personality leads to pressure or expansion. Each AI has a personality (cautious, opportunist, aggressive, trader, isolationist), goals, memory (who helped or betrayed it), a threat view, and a budget it cannot exceed. AI arms itself by budget, threats and tech, and reacts to my buildup. Explain AI decisions in the country card and news ("Turkey raises defense spending because of tension with neighbors"). Intelligence about others can be incomplete or wrong.
  - proof: 
- [ ] 4.5 Power structure: tiers (superpowers, regional powers, middle powers, small states) computed from economy, army, tech, nuclear status and influence, changing over time. AI countries sign and cancel treaties with me and with each other (trade, non-aggression, defensive alliance, research contracts, military aid). Blocs form and dissolve around big powers. Superpowers protect partners and react to threats near their interests; small states look for protection. Broken treaties cost trust and reputation. Show blocs in Blocs mode and in the news.
  - proof: 
- [ ] 4.6 Nuclear program: stages (research, uranium supply, enrichment, reactor, weapon design, test, arsenal), each takes real time and needs electricity, materials, funding and tech. Other countries can detect it and react with warnings, sanctions, sabotage or strikes; the UN reacts. Deterrence: nuclear states are rarely attacked; use has severe global consequences with an escalation ladder, never instant doom. AI countries may pursue it too. Show nuclear status on every country card.
  - proof: 
- [ ] 4.7 War is not easy: declaring war needs a reason (casus belli) or brings heavy penalties (aggressor reputation, relations drop with everyone, sanctions, coalition against me, UN condemnation). Mobilization takes days; supply needs fuel, steel and food and distance matters; readiness and morale count. The target's allies and guarantors can step in; superpowers react; nuclear states are practically off limits. War costs economy, unrest, war exhaustion and army loyalty (coup risk). No annexation in one battle: build front lines, provinces, occupation effects and peace deals (ceasefire, tribute, territory, reparations), multi-turn wars. Allies fight as separate armies on the map; the enemy bloc is shown with flags, not a text list.
  - proof: 
- [ ] 4.8 AI aggression: AI attacks me only when strength, supply, allies and reputation make it worthwhile, with warnings first (buildup event, ultimatum), then invasion. AI also fights other AI.
  - proof: 
- [ ] 4.9 World stability: no AI may conquer the world; weak countries are protected by guarantees and coalitions; the strongest faces more rivals. Global events (pandemic, oil shock, famine) also hit AI countries and change their behavior.
  - proof: 
- [ ] 4.10 Politics: strikes and protests as real events with choices; a corruption slider with trade-offs; a coup that can really end my rule; a spy exposure system with fallout; an international organization duties screen; AI agendas (not just descriptions).
  - proof: 
- [ ] 4.11 Depth items, one by one: provinces and cities (own population, production, happiness, regional unrest), migration and refugees, unreliable intelligence reports, scenarios (custom start, random world), a short tutorial through the first missions.
  - proof: 
- [ ] 4.12 AI-only simulation: run 5 simulated years with no player input. Report alliances formed and broken, arms levels over time, wars and why, collapsed countries, nuclear programs, and any NaN or negative or stuck values. Fix problems until the world looks believable (some tension, a few small conflicts, blocs, no total domination). Then run a normal playthrough with typical player actions and fix what you find.
  - proof: 

## FINAL ACCEPTANCE AUDIT (do this before saying you are finished)
- [ ] A. Go through TASKS.md: every item must be DONE with proof. Open BLOCKERS.md and MISSING_ASSETS.md: both must be empty.
  - proof: 
- [ ] B. Compare the game against my original specifications line by line (phases for buildings, electricity, resources, economy, trade, government, diplomacy, war, allies, research, missions, win and loss, save and load, and the reference screens: build dialog, buildings catalog, resources panel, diplomacy card, war screen with unit sliders and the predicted-outcome bar, research grid, inbox, missions, shortage banner, map modes). For each, say complete or not complete and fix anything not complete.
  - proof: 
- [ ] C. Play-test: run the game at fast speed for 1 simulated year as a typical player (build, trade, make treaties, fight one war, research, save and load) and fix every error, NaN, stuck value or dead end.
  - proof: 
- [ ] D. Test on a small landscape phone, a large phone and desktop. Check performance on the map.
  - proof: 
- [ ] E. Update REPORT.md in simple Egyptian Arabic: what was built, how each stage was tested, the restore points (stable- tags) with exact steps to go back, how to add events, buildings, countries, techs, treaties, missions, religions and ideologies, and the top 10 things I should check first.
  - proof: 
- [ ] F. Send me a short final summary in chat with screenshots of: the map (zoomed out and in), the HUD and ribbon, research, diplomacy card, war screen, the government screen, and the settings screen.
  - proof: 
