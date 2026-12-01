# DECISIONS
Decisions made under "do not ask, choose the most reasonable option, record it" (FAST PATH).

1. 2026-12-01 - Armies stay active + reserve (no change). Ahmed said do not ask questions; keeping the current model. Recorded per main 11:12.
2. 2026-12-01 - Somaliland flag: green/white/RED tricolour, white shahada on green, black star on white. Verifier cited en.wikipedia.org/wiki/Flag_of_Somaliland, govsomaliland.online, mfagovsomaliland.org; my earlier green/white/black was wrong.
3. 2026-12-01 - Lane split (max 6 parallel): integrator/QA (me) owns merges + save format + index.html core; verifier runs gates + UI-STABILITY automated screen checks; UI-STABILITY lane (agent-01M8SQFPCXT9WDHSZ6SJVM1YP6) owns new files prem/ui70.css + prem/ui70.js plus marked UI70 anchor regions in index.html and window-chrome/scroll/CSS; batch authors own their feature regions. Further lanes (content/economy) deferred until batch 5 scope is split.
4. 2026-12-01 - Batch 5 scope (5 items): event chains (BUGS #1+#39), Report-a-problem button (FAST PATH first item), crisis-tab charges (#36), reform hit-area (#37), trade-offer mail (#35). #66 inbox-open expiry moved to batch 6. BUGS #40 verified already fixed (prem/early60.js forces lang=en), no code needed.
5. 2026-12-01 - Report-a-problem report is session-scoped (action recorder not persisted in saves); save size computed live from svSnap() JSON length.
6. 2026-12-01 - "Screen" in the report = the window the player reported FROM (captured before the report dialog opens), per UI-STABILITY request to include the screen name.
7. 2026-12-02 - Unseen decisions hold forever, even when a story chapter waits behind them (G9). Matches Ahmed's standing rule that a decision never expires unseen; no 2-week hold-cap override. Per main 01:01. #p3t85 section B stays failing by design (its expiry expectation contradicts the rule).
