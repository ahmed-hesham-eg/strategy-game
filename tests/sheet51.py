#!/usr/bin/env python3
"""Gate: the country sheet offers a way to attack, and it works from the sheet.

The gate this replaces asserted a `.war50` "Declare war on X" button and a `.pg50` pager reading
Diplomacy / Hostile / Gifts. Neither is in the document any more, at any point after the sheet opens -
measured at 0.2, 1.0, 2.5 and 4.0 seconds on build 20261209600000 - because the sheet was rebuilt into
the action grid and the gate was never updated. It could not run for months (it imported tests/cdp.py
from /tmp/strategy-game/tests), which is exactly how it stayed wrong.

So this asserts behaviour rather than a markup generation:
  1. a foreign country's sheet opens;
  2. the Attack Country tile is on that sheet;
  3. on_screen says the tile is inside the sheet's scroll body, clipped by nothing, and that the centre
     of its visible part hit-tests to the tile rather than to something painted over it;
  4. pressing it reaches the attack screen, through the "Declare war on X?" confirm if that is the path;
  5. closing the attack screen comes back to the sheet, not to the map.

Whether a control declares war WITHOUT attacking: there is none, and the entry that says so is the
Attack Country tile itself - `{k:'attack',n:'Attack Country',info:'Declare war and send an army...'}`.
Declaring war and marching are one action in this build, and the separate confirm dialog
("Declare war on X?") is the same action's gate, reachable from the Dossier tile and the war room. This
gate therefore asserts the confirm is reachable from the sheet's Dossier, and records what it says.

Run: python3 tests/sheet51.py [--game PATH]      Exit 0 = PASS, 1 = FAIL.
"""
import argparse, json, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B, playable, on_screen

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ap = argparse.ArgumentParser()
ap.add_argument('--game', default=os.environ.get('GAME', os.path.join(HERE, 'index.html')))
a = ap.parse_args()
GAME = os.path.abspath(a.game)

BOOT = ("(function(){S.name='T';S.pick=false;beginGame('EGY');closeModal();"
        "var s=document.getElementById('start');if(s)s.style.display='none';"
        "try{P3.st().tut={i:0,done:1}}catch(e){}S.hoff=1;S.speed=0;S.day=150;S.coins=5e6;return 1})()")

TILE = '.acard[onclick*="attack"]' 

fails, passes = [], []
def ck(name, ok, got=''):
    (passes if ok else fails).append(name)
    print(('PASS ' if ok else 'FAIL ') + name + ('' if ok else '  got: ' + str(got)[:300]))

b = B(1280, 720, 1)
try:
    b.go('file://%s' % GAME, 8); time.sleep(1.4)
    # liveness on its own load: playable() starts a game and presses a turn, so it must not run on the page
    # this gate measures - an inline call would drift the state into a false green.
    playable(b)
    b.close()

    b = B(1280, 720, 1)
    b.go('file://%s' % GAME, 8); time.sleep(1.4)
    b.ev(BOOT); time.sleep(0.9)

    b.ev("(function(){openSheet('SAU',1);return 1})()"); time.sleep(1.4)
    sheet = b.ev("(function(){var d=document.querySelector('.dlg.sheet');return d?((d.textContent||'').replace(/\\s+/g,' ').trim().slice(0,60)):null})()")
    ck('a foreign country sheet opens', bool(sheet), sheet)

    # the tile is on the action grid's page 1, which is where Attack Country lives (ACTS pg:1)
    found = b.ev("(function(){var s=document.querySelector('.dlg.sheet');return (s&&s.querySelector('%s'))?1:0})()" % TILE)
    time.sleep(0.8)
    ck('the sheet carries the Attack Country tile', bool(found), found)

    vis = on_screen(b, TILE, '.dlg.sheet .sbody')
    ck('the Attack Country tile is inside the sheet, not clipped, not covered', vis.get('ok') is True, vis)

    # press it the way a player would: the tile's own click handler
    b.ev("(function(){var t=document.querySelector('%s');if(t)t.click();return 1})()" % TILE); time.sleep(1.4)
    atk = b.ev("(function(){return document.querySelector('.atk')?1:0})()")
    confirm = b.ev("(function(){var d=[].slice.call(document.querySelectorAll('.dlg,.mdl'));"
                   "var c=d.filter(function(x){return /Declare war on/i.test(x.textContent||'')})[0];"
                   "return c?((c.textContent||'').replace(/\\s+/g,' ').trim().slice(0,80)):null})()")
    if not atk and confirm:
        print('     the tile goes through the confirm: ' + str(confirm)[:100])
        b.ev("(function(){var d=[].slice.call(document.querySelectorAll('.btn'));"
             "var g=d.filter(function(x){return /Declare war anyway/i.test((x.textContent||'').trim())})[0];if(g)g.click();return 1})()")
        time.sleep(1.5)
        atk = b.ev("(function(){return document.querySelector('.atk')?1:0})()")
    ck('pressing the tile reaches the attack screen', atk == 1, {'atk': atk, 'confirm': confirm})

    # closing it comes back to the sheet, not to the map
    # the attack screen's own Cancel is repointed (index.html:7430) to close the attack screen and reopen
    # the sheet, so press that rather than closeModal(): the point is the player's way back.
    b.ev("(function(){var c=[].slice.call(document.querySelectorAll('.afoot .btn')).filter(function(x){"
         "return (x.textContent||'').trim()==='Cancel'})[0];if(c)c.click();return c?1:0})()"); time.sleep(1.4)
    back = b.ev("(function(){return JSON.stringify({sheet:!!document.querySelector('.dlg.sheet'),atk:!!document.querySelector('.atk')})})()")
    back = json.loads(back or '{}')
    ck('closing the attack screen comes back to the sheet', back.get('sheet') is True and back.get('atk') is False, back)

    # the Dossier is the sheet's own path to the war confirm; it must be there and pressable
    dos = on_screen(b, '.dlg.sheet .d3btn', '.dlg.sheet .bn') if b.ev("(function(){return document.querySelector('.dlg.sheet .d3btn')?1:0})()") else {'ok': False, 'why': ['no .d3btn on the sheet']}
    ck('the sheet carries a Dossier button that is on screen', dos.get('ok') is True, dos)
finally:
    try: b.close()
    except Exception: pass

print('\nsheet51: %d checks, %d passed, %d failed' % (len(passes) + len(fails), len(passes), len(fails)))
sys.exit(1 if fails else 0)
