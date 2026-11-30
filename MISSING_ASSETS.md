# MISSING_ASSETS

Truly missing pictures (need image generation, which is not available to the build agent):
- assets/buildings/premium.webp - Premium Products Factory - building - isometric 1:1 - muted warm palette, no text, no logos. The game shows the drawn building instead; nothing breaks.
- assets/buildings/fish.webp - Fishery - building - isometric 1:1 - same style. Drawn building used instead.
- assets/buildings/salt.webp - Salt Mine - building - isometric 1:1 - same style. Drawn building used instead.

Wired this round: assets/ui/victory.webp now shows as the banner on the Victory screen; the current-mission card shows its own picture from assets/missions/*.

Everything else that used to be listed here is either on a screen now or has no screen to sit on:
- missions/*: build_farm, build_sawmill, build_power, raise_funding, change_law, sign_trade, win_battle, collect_resource - used on the current-mission card.
- war/*: battle_naval, battle_air, siege, ceasefire, peace_signing, war_declaration, casualties_report - the war screens use the poster set (attack, espionage, sabotage, captured, nuclear) and these seven have no separate screen yet.
- buildings: bakery, sugar_mill, meat_plant, food_processing, port, rail_hub, refinery, shipyard, airbase, barracks, research_lab, bank, embassy, wind_farm, solar_farm - all now real game buildings with their art wired (item 1.9).
- diplomacy/* (19 pictures) - the action cards still use the drawn action art; these pictures are ready for the diplomacy screens in Stage 3.
- ui/loading - no loading screen in the single-page build.

Missing files never break the game: every image sits inside a box with a drawn fallback.
- buildings/spaceport.webp (nice to have, not blocking): the Spaceport building uses the air base picture until a dedicated one exists.
