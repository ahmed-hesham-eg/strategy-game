# ROADMAP STATUS
Priority order: 1 boss corrections (English only, event count truth, save growth, Escape/back, truth in UI, performance); 2 approved audit fix plan; 3 the 12-phase roadmap.
Statuses: NOT STARTED / IN PROGRESS / DONE-with-proof. Every DONE needs a test in the running game plus a screenshot or log, and an independent verifier re-test (boss rule, 2026-12-01).
Batches are capped at 5 items; a batch must pass the gate before the next batch starts; nothing merges or deploys until the batch is accepted.

| Item | Status | Proof | Blocker |
|---|---|---|---|
| Audit round (read-only) | DONE | /downloads/AUDIT/ folder, BUGS.md ~180 rows | - |
| Corr 1 English only (one central string file, safe old saves) | DONE-with-proof (batch 1, independent verifier PASS) | branch phase1-batch1-saves-language, build 20261201185247, commit dac6f90; prem/strings_en.js central file; prem/mig59.js migration map; fixtures AUDIT/fixtures | not merged or deployed yet |
| Corr 2 Event count truth | DONE (audit side) | AUDIT/EVENT_COUNT_TRUTH.md: 216 = 48+108+20+40 | reconcile always-eligible count (57 vs 104 empty-when) |
| Corr 3 Save growth (compress, cap, cleanup, warning) | DONE-with-proof (batch 1, verifier PASS) | cap 8 autosaves proven to drop only the oldest, manual slots untouched; storage-full warning; Continue by timestamp | not merged or deployed yet |
| Corr 4 Escape/back closes top window first | FIXED, awaiting verifier (batch 2, build 20261201190826) | Escape fails on dialogs (Japan, Brazil); settings PASS (T4) | batch 1 acceptance |
| Corr 5 Truth in UI (army gift text, relation changes) | NOT STARTED | BUGS.md #2,#3,#29,#32,#38 | batch 1 acceptance |
| Corr 6 Performance on real phone / 4x | PARTIAL | cold load Fast 3G ~15.5s (bandwidth-bound, 2.64MB/50 requests), no-throttle 0.53s; fps 58.8-59.9 headless; settled-map fps @4x unverified | real-phone check; 0.65s target needs ~16KB first paint (inline critical menu + deferred rest + Brotli + cache-first SW) |
| Phase 1 batch 1 (saves and language) | PASSED verifier, awaiting merge decision | phase1-batch1-saves-language dac6f90 | - |
| Phase 1 batch 2 (decisions and input) + storage fix | LIVE | verified | - |
| Phase 1 batch 3 | LIVE | verified | - |
| Phase 1 batch 4 + nits rounds 1-2 | LIVE build 20261201231312, tag stable-20261201231312 | verified | - |
| Phase 1 batch 5 (event chains, Report-a-problem, #36 #37 #35) | IN PROGRESS on phase1-batch5 (2/5 done) | gates chain9 + rep50 green | remaining #36 #37 #35 |
| UI-STABILITY lane (FAST PATH top priority) | STARTED | agent-01M8SQFPCXT9WDHSZ6SJVM1YP6, owns prem/ui70.* + UI70 regions | baseline done by verifier |
| FAST PATH docs (GAME_DESIGN_LOCK, FEEDBACK, DECISIONS, GAPS) | LIVE on main | 6 gaps open | end-of-M1 gap check |
| Phases 2-12 (12-phase roadmap) | NOT STARTED | boss order overrides the old roadmap | Phase 1 gate |
| Smoke test that blocks bad merges | NOT STARTED | AUDIT/smoke/smoke.py draft | design pending |
| Merge queue (6 old branches) | ON HOLD | ff6d71c a8e337b 4fe1175 49415a2 a141044 1e60471; Arabic-era branches likely obsolete | boss decision |
