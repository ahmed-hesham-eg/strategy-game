# Phase 3 plan (ideas 21-32), builder 2. Branch p3-war. NOT merged: owner paused merges until the fix list is done.
Method: new files src/p3/p3_NN_*.js, injected into index.html by `python3 src/p3/inject.py` (run after the normal build; idempotent). State in S.p3. Tests: `src/p3/run.sh p3tNN`, screenshots `src/p3/shot.py`.
Done on branch (unmerged): core + hub (Menu > Grand strategy), 21 war forecast / doctrine / tier ladder / war reports (test p3t21 err:[]).
Next, in order, each with test hash and screenshot: 22 campaign (objectives, supply line, reserves, occupation resistance), 23 convoy raids, 24 cold war tools, 25 research queue and compare, 26 world markets, 27 succession, 28 diplomacy that changes the world, 29 negotiation with counteroffers, 30 focus tree, 31 five-year plan, 32 mid-term goals and endings.

## Lane 5 status (branch lane-5-gameplay, unmerged)
Done on branch: 21 forecast/doctrine/tier/reports (p3t21), guided tutorial (p3t30), explain-every-number (p3t40: "?" button + long press, 20 rule groups, matcher covers 99% of numbers on 12 screens; the explanation quality depends on the rule, not every number has its own formula).
Merge steps for the integrator: build as usual, then `python3 src/p3/inject.py index.html`, then `F=index.html src/p3/regress.sh` and p3t21, p3t30, p3t40 via `src/p3/run.sh`.
Planned, not built (owner approval needed): Declare War / escalation ladder and de-escalation on hostile country panel, varied tension messages, ideas 22-32, scenarios, mission chain, convoy raids.
