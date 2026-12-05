#!/usr/bin/env python3
"""Build game.html from src/ and verify it against the shipped index.html.

DIRECTION OF TRUTH (DECISIONS 80): src/ is the source for the inline core script;
index.html is the shipped artifact. Lanes have edited index.html directly for a long
time, and src/ drifted behind it, so a rebuild used to revert shipped fixes silently.
src/ is now reconciled to the shipped file, and the GUARD below makes any new
divergence fail the build loudly instead of shipping a revert.

Order of operations:
  1. concatenate the core JS from src/legacy + src/config + src/data + src/ui
     in the fixed order below (the historical build order);
  2. inject the generated asset line (PH, RELIEF, MAP, CTXT) between symart.js
     and app1.js, exactly as the shipped file carries it: PH is empty, RELIEF is
     empty (relief moved to the L4 tiles; relief.jpg is kept but not injected),
     MAP is map.json verbatim, CTXT is countries.txt as a UTF-8 JSON string;
  3. write game.html at the repo root;
  4. GUARD: the inline core script of the shipped index.html must equal what we
     just built. Any difference prints the first differing lines and exits 1.
     Never ship a build that fails this guard: either the lane edit was not
     back-ported into src/ (fix src/), or index.html was edited without src/
     (port the edit into src/ first).

Run from anywhere: paths resolve from this script's location.
"""
import json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = os.path.join(ROOT, 'src')

ORDER = ('art.js symart.js app1.js rel.js app2.js app3.js view.js game2.js core2.js extras.js icons2.js '
 'buildings2.js core3.js core4.js core5.js core6.js core7.js core8.js config10.js data_events.js '
 'data_events2.js data_econ.js core9.js core10.js core11.js core12.js core13.js ui_images.js core14.js '
 'core15.js data_gov.js core16.js data_help.js core17.js core18.js core19.js data_ach.js core20.js '
 'core21.js core22.js ico22.js wire22.js ribbon22.js next23.js dec24.js grow25.js lead26.js tens27.js '
 'away27.js rank29.js snd30.js adv31.js pop32.js emb33.js st34.js vic35.js ar22.js data_research.js '
 'research22.js unl22.js res36.js rel37.js bc38.js data_adj.js data_stock.js build22.js start41.js '
 'dev42.js char43.js ai44.js war47.js nuc46.js stab49.js pol410.js reg411.js sim412.js play412.js '
 'fix50.js flow.js icsheet.js actsheet.js audit.js').split()

DIRS = ('legacy', 'config', 'data', 'ui')

def srcpath(f):
    for d in DIRS:
        p = os.path.join(SRC, d, f)
        if os.path.exists(p):
            return p
    raise SystemExit('build: %s not found in %s' % (f, DIRS))

def read(p):
    return open(p, encoding='utf-8').read()

parts = [read(srcpath(f)) for f in ORDER]
i_app1 = ORDER.index('app1.js')
asset = ("window.PH={};window.RELIEF='';window.MAP=%s;window.CTXT=%s;\n"
         % (read(os.path.join(SRC, 'legacy', 'map.json')),
            json.dumps(read(os.path.join(SRC, 'legacy', 'countries.txt')), ensure_ascii=False)))
js = ''.join(parts[:i_app1]) + asset + ''.join(parts[i_app1:])

css = read(os.path.join(SRC, 'legacy', 'style.css')) + "\ninput{user-select:text;-webkit-user-select:text}\n.layer{display:none}.layer.full{z-index:70}#top,.sq,.gbtn,#nav,#date,#hud{}#l1{z-index:50}#l2{z-index:80}\n"

html = '''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover"><title>World Strategy</title><style>%s</style></head><body><div id="root"><div id="app">
<div id="top"><div id="topin"></div><div id="xchg" onclick="openTrade()" title="Trade" aria-label="Trade">%s</div></div>
<div id="mapw"><svg id="map" viewBox="0 0 844 316" preserveAspectRatio="none"></svg><div id="hudl"></div><div id="hudr"></div><div id="f1" class="flr"></div><div id="wtick"><span></span></div></div>
<div id="bot"><div id="bl"></div><div id="nav"></div><div id="br"></div></div>
<div id="avatarw" onclick="openMenu()"></div><div id="flagbtn" onclick="popRules()"><div id="flagw" style="width:100%%;height:100%%"></div></div>
<div id="fl" class="flr full"></div><div id="f2" class="flr"></div>
<div id="toast"></div>
<div id="start"><div class="stc"><div class="stban"><div class="sttl">World Strategy</div></div><div class="stsub">Trade, research, build an army and take the world.</div><div class="btn gold stgo" id="stbtn">Start Game</div><div class="stn"><div class="stsub">Your name</div><input id="nm" maxlength="20" placeholder="Commander" autocomplete="off"><div class="btn gold stgo" id="nmgo">Continue</div></div></div></div>
<div id="pickbar"></div><div id="stat"></div><div id="rlegend"><i style="background:#0b6e27"></i>75+<i style="background:#3fae45"></i>60<i style="background:#d9d36a"></i>42<i style="background:#f09a3a"></i>25<i style="background:#d03626"></i>hostile</div>
<script>%s</script></body></html>'''
html = html % (css, '<svg class="ic" viewBox="0 0 32 32" style="font-size:26px"><path d="M4 11h20l-5-5M28 21H8l5 5" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>', js)
open(os.path.join(ROOT, 'game.html'), 'w', encoding='utf-8').write(html)
print('game.html written', len(html))

# ---------------- GUARD: the build must match the shipped index.html ----------------
ship_path = os.path.join(ROOT, 'index.html')
ship = read(ship_path)
blocks = re.findall(r'<script>(.*?)</script>', ship, re.S)
if not blocks:
    print('GUARD FAIL: no inline <script> found in index.html')
    sys.exit(1)
core = max(blocks, key=len)
if core == js:
    print('GUARD PASS: src/ rebuilds the shipped core script exactly (%d chars)' % len(js))
else:
    a, b = js.split('\n'), core.split('\n')
    print('GUARD FAIL: src/ and index.html have drifted (%d vs %d lines)' % (len(a), len(b)))
    shown = 0
    for i in range(max(len(a), len(b))):
        x = a[i] if i < len(a) else '<missing>'
        y = b[i] if i < len(b) else '<missing>'
        if x != y:
            print('line %d:\n  src:  %s\n  ship: %s' % (i + 1, x[:160], y[:160]))
            shown += 1
            if shown >= 5:
                break
    print('Port the shipped edit into src/ (or revert index.html to the build) before building again.')
    sys.exit(1)
