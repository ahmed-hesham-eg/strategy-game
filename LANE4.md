# Lane 4: art and sound (branch lane-4-art)

Files: src/lane4/art4.js (all code), src/lane4/inject.py (adds art4.js to index.html as one script; idempotent, rerun after any merge conflict on index.html: take main's index.html, then `python3 src/lane4/inject.py`), src/lane4/convert.py (PNG to webp), assets/l4/* (new), assets/events/* and assets/buildings/* (new files only).
Tests: open index.html#l4t (console prints L4T json, err must be []). Visual pages: #l4v-paper, #l4v-moment, #l4v-adv, #l4v-build, #l4v-set.
No save format change. Preference keys added: PREF22.hap (on/off). Reads PREF22.reduce (Reduced effects, lane 2) to skip animation.

DONE (lane 4):
- Missing building art: premium, fish, salt (new webp + small), spaceport (new).
- Event pictures: 15 themes with 3-6 pictures each, chosen per event and day (evArt13 wrapper). 17 new event pictures.
- Minister portraits: 8 on the advisor popups, plus 5 spare portraits (assets/l4/min_*).
- Building category pictures in the build panel (6 category scenes).
- Big moments (full screen, typewriter title, sound): treaty, war declared, battle won, nuclear strike, election and coup.
- Newspaper front page from real log entries (Menu > Newspaper).
- Sound (synthesized): build, research, treaty, alert, battle, coin, moment effects; calm music with bells; tense layer fades in at war, low mood, power or money crisis. Muted by default, respects volume and switches.
- Haptics switch in Settings (off by default).
BLOCKED: daily image limit (210/day, shared) reached; one event picture (airport_greet) not generated. Resets at local midnight.
