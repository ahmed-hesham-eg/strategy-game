# GAME STATE (update on every merge)
origin/main: d9ce269, build 20261201120201, tag audit-baseline. Live: https://ahmed-hesham-eg.github.io/strategy-game/ (that build).
Work in flight: batch 1 branch phase1-batch1-saves-language, build 20261201185247, commit dac6f90, independent verifier PASS (NOT pushed, NOT live). Batch 2 branch phase1-batch2-decisions-input stacked on it.
Save format: SV.ver 2 (v1 saves get S.free=1 on load); per-country autosave keys ws_save_a_<ISO> + 3 manual slots ws_save_m1..3; gzip via CompressionStream (g1: prefix, r1: raw fallback); SV.max 3000000 chars; autosave cap 8 per pruneAutos50 (batch 1).
Language: English only from build 20261201140059. Saves made by the Arabic build are migrated on load by prem/mig59.js (loaded on demand only when a save contains Arabic). Central English strings: prem/strings_en.js (window.EN, tEN helper); Track B re-keys its screens into it.
Events in EVENTS: 216 (48 base + 108 e2_ + 20 lb_ + 40 story). Random pool about 169; 57 always-eligible, 104 empty-when (see AUDIT/EVENT_COUNT_TRUTH.md).
Perf (headless, build 20261201120201): cold Fast 3G ~15.5s; unthrottled 0.53s; fps 58.8-59.9; heap 7.8MB title screen.
Open gates: audit, war47, flow, menu22, mail59 - all PASS on the batch-1 branch build.
