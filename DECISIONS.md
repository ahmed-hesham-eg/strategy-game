# DECISIONS
- Backups live in /downloads/backups (outside the repo) because GitHub Pages serves everything in the repo.
- Source kept in src/ with config/, data/, systems/, ui/ for new modules; old files stay in src/legacy (not moved, to avoid breaking the build).
- Phase 2: BLD stays in app1.js (20 buildings); moving it to a data file would risk breaking saves. Deferred to Phase 10 cleanup.
