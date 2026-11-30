# Rollback and branch rules (owner rules, all builders)

1. Every developer works on their own branch and never commits directly to main.
2. Merge into main only after the full test checklist passes (flow, audit, t7, svt:EGY, sim412 all err:[]). Merge one branch at a time.
3. After another developer merges, pull main into your branch and re-test before your next merge.
4. Tag a stable version before every merge: `git tag stable-before-<name> origin/main`, and `stable-<name>` after.
5. If a merge breaks the live game, restore the last stable tag: `git checkout main && git reset --hard <last-stable-tag>` is NOT allowed on a shared remote. Instead `git revert -m 1 <merge-commit>` and push, or branch from the tag and merge that as a fix. Never force-push.
6. Phases 2-4 of the roadmap wait until the fix list is DONE with proof in TASKS.md.
7. Save-format changes need a migration, and old saves are tested against each new build.

Owner of this file: the fixer.
