# ROADMAP STATUS
Priority order: 1 boss corrections (English only, event count truth, save growth, Escape/back, truth in UI, performance); 2 approved audit fix plan; 3 the 12-phase roadmap.
Statuses: NOT STARTED / IN PROGRESS / DONE-with-proof. Every DONE needs a test in the running game plus a screenshot or log, and an independent verifier re-test (boss rule, 2026-12-01).
Batches are capped at 5 items; a batch must pass the gate before the next batch starts; nothing merges or deploys until the batch is accepted.

| Item | Status | Proof | Blocker |
|---|---|---|---|
| Audit round (read-only) | DONE | /downloads/AUDIT/ folder, BUGS.md ~180 rows | - |
| Corr 1 English only (one central string file, safe old saves) | IN PROGRESS (batch 1) | branch phase1-batch1-saves-language, commit 2b575de; prem/strings_en.js is the central file; prem/mig59.js is the save-migration map | independent verifier re-test |
| Corr 2 Event count truth | DONE (audit side) | AUDIT/EVENT_COUNT_TRUTH.md: 216 = 48+108+20+40 | reconcile always-eligible count (57 vs 104 empty-when) |
| Corr 3 Save growth (compress, cap, cleanup, warning) | IN PROGRESS (batch 1) | gzip compression already in svEnc; cap 8 autosaves + prune + storage-full warning added in batch 1 | browser tests + verifier |
| Corr 4 Escape/back closes top window first | NOT STARTED (batch 2) | Escape fails on dialogs (Japan, Brazil); settings PASS (T4) | batch 1 acceptance |
| Corr 5 Truth in UI (army gift text, relation changes) | NOT STARTED | BUGS.md #2,#3,#29,#32,#38 | batch 1 acceptance |
| Corr 6 Performance on real phone / 4x | PARTIAL | cold load Fast 3G ~15.5s (bandwidth-bound, 2.64MB/50 requests), no-throttle 0.53s; fps 58.8-59.9 headless; settled-map fps @4x unverified | real-phone check; 0.65s target needs ~16KB first paint (inline critical menu + deferred rest + Brotli + cache-first SW) |
| Phase 1 batches 1-5 (saves/language, then per boss order) | IN PROGRESS | batch 1 on branch phase1-batch1-saves-language | batches 2-5 wait for batch 1 acceptance |
| Phases 2-12 (12-phase roadmap) | NOT STARTED | boss order overrides the old roadmap | Phase 1 gate |
| Smoke test that blocks bad merges | NOT STARTED | AUDIT/smoke/smoke.py draft | design pending |
| Merge queue (6 old branches) | ON HOLD | ff6d71c a8e337b 4fe1175 49415a2 a141044 1e60471; Arabic-era branches likely obsolete | boss decision |
