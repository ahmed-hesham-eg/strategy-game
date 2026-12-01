# FEEDBACK LOG
Triage P0 (crash/save loss/blocker) > P1 (broken feature/UI) > P2 (wrong/weak behavior) > P3 (polish). P0/P1 go to the front of the queue.

| # | Date (EET) | Severity | Area | Feedback | Status | Landed in |
|---|-----------|----------|------|----------|--------|-----------|
| F1 | 2026-12-01 23:18 | P1 | UI | Country sheet (Egypt): scroll badly broken; Dossier button overlaps Declare war; content strip only ~40px tall (screenshots via main) | Assigned: UI-STABILITY lane first item | UI-STABILITY release 1 (build TBD) |
| F2 | 2026-12-02 00:41 | P1 | Pause | S22 (Vietnam, build 233515): Paused chip shown while clock still advanced (31 Dec -> 2 Jan in ~30s); after closing a country panel chip cleared and ~22 days ran in 30s. Explicit Paused overlay held correctly. Root cause: tick leak in build 233515 (pre-fix) | FIXED in player-feel round (tick-leak fix + pf12 gate now asserts zero day drift while chip shown and single-interval resume rate) | build 20261202003800 |
| F3 | 2026-12-02 00:41 | P2 | Deadlines | S22: deadline toast "The oath: 11 days left" never counts down and never clears after the deadline chain passed (still shown 4 Mar) | Open, next batch | - |
| F4 | 2026-12-02 00:41 | P2 | Inbox | S22: duplicate inbox entry "India refused: Embassy" twice, same date, after one attempt (screenshot via main) | Open, next batch | - |
| F5 | 2026-12-02 00:41 | P2 | Army | S22: army number mismatch - 5.5M in chip/advisor vs ~907k summed from Army panel units | Open, next batch | - |
| F6 | 2026-12-02 00:41 | P3 | Guide | S22 (low confidence): guide step 7/10 counts "build an embassy" complete when only started; stays complete after refusal | Open, next batch | - |
