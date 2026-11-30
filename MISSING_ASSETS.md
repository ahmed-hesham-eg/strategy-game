# MISSING_ASSETS
Assets generated but not wired to a screen (no matching screen or game object yet):
- missions/*: build_farm, build_sawmill, build_power, raise_funding, change_law, sign_trade, win_battle, collect_resource (no mission card screen shows images).
- war/*: battle_ground (battle report win), casualties_report (loss), war_declaration and ceasefire (war room) are wired. Unwired: battle_naval, battle_air, siege, peace_signing, occupation, missile_launch, convoy_raid (no matching screens yet).
- buildings with no game building yet: bakery, sugar_mill, meat_plant, food_processing, port, rail_hub, refinery, shipyard, airbase, barracks, research_lab, bank, embassy, wind_farm (Phase 2 data-driven BLD).
- ui/loading, non-event inbox mail images.
- No art exists for: premium, fish, salt buildings.
Missing files never break the game (SVG placeholder stays).
- nuke card uses war/missile_launch, capt uses war/occupation (no dedicated nuclear/captured art)
- Government cards: no dedicated illustrations exist, cards use icon art on a teal panel

## Exact ids to generate (Ahmed, Nov 30). Put each as assets/<folder>/<id>.webp, under 150KB. The game picks them up with no code change.
- war/captured_territories
- war/nuclear_program
- ui/gov_achievements
- ui/gov_war_room
- ui/gov_encyclopedia
- ui/gov_cabinet
