# ROADMAP_PHASES.md

**Lane:** Competitive research - phased order for everything Ahmed adopted (2026-12-01): MA3 features 1-15, IDEAS 1-7 and 12, and the three unmet player wishes (alliance blocs, visible rival development, skirmish-scale conflict).
**Ordering rules (his):** his URGENT PLAYER-FEEL FIX ROUND stays first, in his order (1,2 -> 5 -> 3,4 -> 6). After that: dependency-first (journal, cause-chain, inbox before anything that needs them), fun protection (no phase overloads the player, nothing breaks the pacing rules of items 1-2), and every phase ships through the normal gates with in-game test + screenshot/log + independent re-test + 5-line checklist.
**Dependency map (why the order is what it is):**
- Decision JOURNAL + cause recording in the simulation -> needed by recall events, cause-chain lens, headlines, State of the Nation, report card, rival memory, signing ceremony content.
- Diplomatic INBOX (item 4) -> needed by rival letters, blocs, relation-reason logging.
- PACING GOVERNOR (item 2) -> every later phase's content flows through it; it is the overload fuse.
- ESCALATION LADDER (item 6) -> needed by rivals, skirmishes, nuclear cost.

---

## Phase 0 - His fix round (unchanged, already in flight)
**Ships:** items 1+2 (time bar, 3-mode pause, one-decision-at-a-time governor, reading-time deadlines, inbox-not-popup rule), then 5 (Find supplier, delivery days, route risk), then 3+4 (fixed decision layout, diplomatic inbox with typed cards and personalities), then 6 (difficulty config, escalation ladder, fairness rules).
**Plus two free wins appended to any Phase 0 batch (zero risk):** title-screen virtues line "No ads. No timers. All speeds free." (idea 12 - MA 3's top complaints are exactly these) and the research queue (feature 9 - MA 3 players publicly request it, trivial to build).
**Why first:** his order, and it builds the inbox + governor + decision anatomy everything else plugs into.
**Risk to fun:** the pause-mode default must feel right on day one; the verifier tests Decisions-only mode heavily before it ships.

## Phase 1 - The memory layer (journal + cause chain)
**Ships:** decision journal (every decision: date, cause, option, outcome); the simulation records WHY every number changes; the explain-sheet component (tap any number: one plain line -> drivers breakdown -> concept page = idea 2, the approved cause-chain lens); "Why is this happening?" live on every decision; recall events v1 (2-3 events that cite your past); headline generator v1 reading the journal.
**Why this order:** every approved idea and most feature-beats depend on the journal and recorded causes. Retrofitting cause-recording later costs 10x; building it now is cheap (IDEAS 2 note).
**Risk to fun:** low - mostly invisible infrastructure. The visible part (tap-a-number) adds reading only when the player asks for it. Watch: explain-sheets must load instantly or the feature feels broken.

## Phase 2 - Faces (rivals + ministers + monthly ritual)
**Ships:** living rival letters v1 (idea 1): 3-5 named rival leaders with personalities from his own item-4 list, writing through the diplomatic inbox, remembering promises and betrayals, escalating tension -> warning -> ultimatum in writing; minister personalities light (feature 8 beat: the advisor lines in the decision window become recurring named ministers); State of the Nation v1 (idea 3): monthly newspaper front page about something YOU did + 4-6 stat deltas + one cabinet line.
**Why this order:** journal exists, inbox exists, escalation ladder exists - rivals are the highest emotional payoff per hour of work and give the game its face. Ahmed approved this package first.
**Risk to fun:** rival volume. Rivals write to the inbox; only true crises interrupt, and the governor caps them (1 urgent/month). A rival who talks too much becomes noise - cap letters at what the pacing rules allow.

## Phase 3 - Proof and pride (assessment + ceremony + comparison)
**Ships:** 100-day report card, recurring every in-game year (idea 7): grades per domain, newspaper verdict, one honest cabinet line; sign-it-yourself ceremonies (idea 4): treaties and war declarations signed by finger on a full-screen document, your signature persists all term; one-tap rankings with your country pinned + country-vs-country compare (feature 4 beat, GAP 8); grant independence for annexed states (feature 13).
**Why this order:** assessment and ceremony only mean something once the journal holds months of history and rivals exist to sign treaties with. Rankings are cheap and close MA 3's most-complained burial.
**Risk to fun:** ceremonies must be rare and skippable; a signature screen on every minor document would rot the pacing. Rankings must not shame early players - show progress, not just position.

## Phase 4 - The world reacts (blocs + visible rivals + fog)
**Ships:** named alliance blocs players can found, join, and grow, with summits in the inbox (unmet wish 1 - MA 3 players asked for NATO/BRICS-style blocs 10+ months ago, unanswered); visible rival development (unmet wish 2): rivals grow production and power, surfaced through State of the Nation and country compare; fog of intelligence v1 (idea 5): rival numbers shown as estimate ranges that tighten with embassies and spies, dossiers as documents; international-organization bonus polish with vote previews (feature 6 beat).
**Why this order:** needs rivals (Phase 2), compare screen (Phase 3), and journal-fed summaries. Estimates and blocs are systems content, safe after the presentation layers stabilize.
**Risk to fun:** fog of intelligence can read as a bug if a number looks wrong. Every estimate carries "estimated - last confirmed X months ago" in plain text. Bloc invitations respect the governor.

## Phase 5 - War with weight (battles, skirmishes, peace, nukes)
**Ships:** battle flow polish with per-unit sliders (feature 3); skirmish-scale conflict below full war - border incidents with limited stakes (unmet wish 3); peace terms you can lose (war score, cede/pay outcomes); nuclear program with real diplomatic cost on the escalation ladder (feature 7) - a story, not a $0.99 button.
**Why this order:** needs the escalation ladder (item 6), rivals (Phase 2), and fog (Phase 4, so scouting matters). War is the overload king, so it comes after every pacing protection is proven in live batches.
**Risk to fun:** highest in the roadmap. One front at a time early; all war events through the governor; a lost war must show its warning chain (fairness rules) or we repeat MA 3's "screwed by events" complaint.

## Phase 6 - Scenarios and victories (content depth)
**Ships:** Egypt scenario first (idea 6): Nile water, Suez transit fees, wheat imports, a national goal with a deadline; then the template for 4 more flagship countries; soft-power victory paths (feature 14: religion/ideology spread) presented through inbox and headlines, not progress bars; tutorial arc formalized as the guided first session ending in the 100-day report card (feature 10 beat).
**Why this order:** content, not systems - fastest to write once all systems exist, and it multiplies replay value per engineering hour. Egypt first because it is HIS country.
**Risk to fun:** scenario content volume - reuse the decision-window templates; a scenario is 10-15 tailored events, not a new game.

## Consciously deferred (re-check after Alpha)
- Space colonization (feature 15): their big late-game differentiator, but late-game only; do not spend early hours here.
- IDEAS 8 (crisis phone calls), 9 (newspaper archive), 10 (full advisor table scenes), 11 (full war room): not in this approval round; candidates for the next idea review.
- In-game chat (MA 3 feature): not applicable - the game is for Ahmed alone.

## Standing duty: unmet-wish scanning
This lane keeps scanning similar games for player wishes the developers never answered; each found wish enters IDEAS.md with its source. Weekly competitor watch is already scheduled. Starter list beyond MA 3's three:
- "The game teaches you nothing" (HOI4 players, 2025) -> our guided first arc (Phase 6).
- "Democracy 4 on mobile" demand, unmet for years -> our mobile-native causal explainability (Phase 1).
- Delta-preview before committing (Civ VII community mod called a "game changer") -> already in his item 3 option chips.
- Pay-to-win pressure relief (CoN gold, MA 3 subscriptions) -> virtues line (Phase 0).
- Research queue, stat comparisons, relation-decay reasons (MA 3) -> Phase 0 queue, Phase 3 compare, Phase 2 rival threads.

**One-line summary of the logic:** his round first (foundations), then memory, then faces, then pride, then the reacting world, then war, then content. Every phase makes the next one cheaper, and nothing ships that the pacing governor cannot absorb.
