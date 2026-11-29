# DECISIONS
- Backups live in /downloads/backups (outside the repo) because GitHub Pages serves everything in the repo.
- Source kept in src/ with config/, data/, systems/, ui/ for new modules; old files stay in src/legacy (not moved, to avoid breaking the build).
