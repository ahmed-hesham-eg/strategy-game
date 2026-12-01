# UI_RULES (UI-STABILITY lane, v1)
Owner: lane UI70. Files: prem/ui70.css, prem/ui70.js. Checked by the verifier, not the author.
1. One scroll container per window. Header (title, tabs, close) pinned with position:sticky; content scrolls. No nested scrolling unless marked obvious.
2. Every scroller sets overscroll-behavior:contain and touch-action:pan-y so the map behind never moves. No horizontal scroll.
3. Windows never exceed 90% of visible height (dvh). Never reserve space with inline margin or padding hacks.
4. Z-index scale: map 0-9 < HUD 10-29 < panels 30-59 < modals 60-89 < toasts 90+. One modal at a time, one banner at a time, toasts queued.
5. Spacing on an 8px grid. Minimum touch target 44px. Close button always top right, same place, never scrolls away.
6. Long text is truncated with an ellipsis and expands on tap. Numbers formatted the same everywhere.
7. Never rebuild a whole panel per tick: update changed values, keep scroll position, focus and open tab.
8. Budget on 4x CPU throttle: no long task over 50 ms, window opens in under 150 ms, 60 FPS map pan. Honour Reduced effects.
9. Each screen reports its name via UI70.screen() for Report a problem.
Status: rules 1-3, 5 (country sheet), 9 implemented. 4, 6-8 in progress.
