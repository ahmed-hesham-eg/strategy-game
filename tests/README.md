# Test runner
Sources are flat files built into game.html by build.py (in the author's working folder /downloads/pg). Tests run in headless Chrome through CDP:
  cp game.html game_tt.html; timeout 110 python3 tests.py flow audit   (then t7, svt:EGY, sim412; one or two hashes per call)
Each prints AUDIT {...}; pass = "err":[] . Needs google-chrome and python websocket-client. Paths inside the scripts point at /downloads/pg; adjust for your folder.
No credentials are stored here. Push access comes from the vault entry named in the task brief, never from repo files.
