#!/usr/bin/env python3
"""Liveness gate: the page plays a turn. Run before any gate whose assertions could be satisfied by a
page whose inline script died partway.

The defect this exists for: alert_pill_gate reported 10 of 10 on a tree where pressing a turn throws
ReferenceError: WIN is not defined, because its deficit case calls a hoisted function directly and every
other assertion is that a widget is ABSENT. Absence passes when the feature never ran. Same shape as the
medallion gate passing on zero buttons.

Asserts, on a fresh load with storage cleared: a game starts and one turn advances S.day. Exits 2 with
"the page is not playable" when it does not. tests/cdp.py holds the assertion (playable) so gates can
call it inline; this file is the same check standing on its own for a build.

Run: python3 tests/liveness_gate.py        ROOT=/path/to/tree SRVPORT=10800 python3 tests/liveness_gate.py
"""
import os, sys, time, functools, http.server, threading
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B, playable

ROOT = os.environ.get('ROOT') or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRV = int(os.environ.get('SRVPORT', '10899'))

h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
srv = http.server.ThreadingHTTPServer(('127.0.0.1', SRV), h)
threading.Thread(target=srv.serve_forever, daemon=True).start()
b = B(1280, 720, 1)
try:
    b.go('http://127.0.0.1:%d/index.html' % SRV, 9); time.sleep(2.0)
    b.ev("(function(){try{localStorage.clear()}catch(e){}return 1})()")
    b.cmd('Page.reload'); time.sleep(3.0)
    r = playable(b)
    print('PASS liveness: a turn advanced S.day %s -> %s, build %s' % (r['d0'], r['d1'], b.ev('String(window.BUILD50)')))
finally:
    b.close()
    srv.shutdown()
