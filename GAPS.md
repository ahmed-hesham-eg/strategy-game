# GAPS
Completeness loop: gap check against the feature list at the end of each milestone; a milestone is not done until this file has zero open gaps.
Status: initialized 2026-12-01 (during Phase 1, pre-Milestone-1). Full gap check runs at end of Milestone 1.

## Open (known, pre-check)
- G1 (M1, economy): storage design is temporary patches; proper design required (per FAST PATH M1 scope).
- G2 (M1, events): event count vs the 60 state-triggered target not yet verified end-to-end (9 chain follow-ups wired in batch 5; full count audit pending).
- G3 (M1, diplomacy): rival leaders with names and portraits - not started.
- G4 (M1, war): multi-turn campaign with front lines/provinces, occupation, exhaustion - partial; full system pending.
- G5 (M1, UI): country sheet scroll + Dossier/Declare-war overlap (FEEDBACK F1, UI-STABILITY lane).
- G6 (M1, start): guided first 30 days + tap-to-explain on every number - partial (reason chips exist on some numbers).

- G7 (M1, start): #start41 gate fails on starting-advantage labels - "adv lab" reported for EGY/USA/MLT/CHN/ISR/DEU and "power MLT". Reproduces identically on baseline c7ea6d3, so pre-existing (not from the player-feel round). Not blocking the items 1+2 release.
- G8 (M1, testinfra): six in-page gates produce no readable result under tests/browser_gate.py (s6, l4t, acts, bsheet, eco22, icons) and sim412 hangs the renderer outright. All identical on baseline c7ea6d3. Suspect older/unfinished reporting mechanisms; audit whether these gates still run and give them a common AUDIT/pre or console marker.

- G9 (M1, story): #p3t84 fails - every story chapter (a1_* through a4_*) lacks an Arabic entry. #p3t85 section B fails - an unanswered decision never expires for the waiting chapter because the unseen-hold (tickDay wrap, d0++) and the deadline floor both pin it forever; this contradicts the test's expectation but matches Ahmed's "never lapse unseen" rule. DECIDED (DECISIONS.md #7, 2026-12-02): forever-hold stands, no override; the chapter waits behind an unseen decision. p3t85 section B RESOLVED 2026-12-02 (DECISIONS #11): B now marks the pending decision seen (opened) and passes - the seen-expiry path is armed and honest; unseen decisions still hold forever. Remaining work: Arabic entries for story chapters.

## Closed
(none yet)
