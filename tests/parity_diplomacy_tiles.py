#!/usr/bin/env python3
"""parity_diplomacy_tiles.py - the reference offers every diplomacy action; we must too.

PARITY CLAIM, and this is the whole of it: on a country's diplomacy page, in a state where nothing is signed,
the reference carries no unavailable marker on any of its eight tiles and every one of them opens its dialog.

The frame: ref09 (MA3 refs 39-50), Egypt at "neutrality (47)", nothing signed (all eight captions are the sign
verbs), and all eight tiles are plain - no red X, no lock, no dimming. ref15 (military page, Egypt, 47) and ref22
(social page, Egypt, 47) are the same: eight plain tiles each. Across every action grid in the set, three tiles
carry a red X and all three are undo captions for a treaty that is held (ref21); no frame carries a marker on a
sign action.

Measured on our tree at a295430, 1280x800, Saudi Arabia, player Egypt, nothing signed, relation 47 and again 60
(the same five both times, counted by cropping each tile and counting strong-red pixels; this test does not set the
relation at all, it reads whatever a fresh game gives):
  marked 5 of 8 - Non-Aggression Pact, Defensive Alliance, Trade Agreement, Research Contract, Call to Arms
  plain  3 of 8 - Embassy, Send Troops, Impose Sanctions
Four of the five are "Open an embassy first" (emb33.js:6 puts an embassy in front of pact, alliance, trade and
research) and one is "Only allies answer the call" (app1.js:88). No relation gate is involved.

WHAT THE MARKER IS, in the DOM, each of the three present on exactly those five tiles and on no plain one:
  1. an inline style with opacity 0.72 on the .acard (the dimming);
  2. a third child div beside .th and .cap, carrying no class (the overlay element);
  3. an <svg> lock glyph inside .cap.
and for the four embassy-blocked tiles a fourth: the card's onclick is rewired from actClick('<its own action>')
to actClick('embassy'), so the tile opens the prerequisite instead of the action it names.

THIS TEST ASSERTS THE PARITY CLAIM, NOT OUR CURRENT BEHAVIOUR. It fails on the tree it was written on, by design,
and it should pass only if the diplomacy gates come off by Ahmed's decision. Do not relax it to make it green and
do not encode "five enabled, three disabled" anywhere: the count is the thing the fix would delete. What it checks
is the absence of a marker on all eight tiles, that each tile is still wired to the action it names, and that
tapping each one opens a dialog rather than doing nothing.

THE SECOND CLAIM, D4, and it is a separate assertion: the mark belongs on the reverse actions - Destroy Embassy,
Break Non-Aggression Pact, Terminate Trade Agreement, the three that cancel something already held - and on nothing
else. The claim comes from two frames read together, and they are what the fix will be written against:
  ref09, Egypt, Cairo, nothing signed - eight tiles plain: full colour, captions only, no mark, no reason line.
  ref21, Canada, Ottawa, friendship (73), those three held - a red X over the artwork of exactly those three tiles,
  their captions flipped to the inverse names, the other five plain, Defensive Alliance among them in its positive
  form.
So the mark means "pressing this reverses a held treaty", not "this is blocked": the reference puts nothing on a
tile the player cannot use, and puts the X on the tiles that undo something. Our build has it backwards in both
directions - it marks the five unavailable tiles and misses the three that would reverse a held one. Measured on our
tree with the same three held, the marked set is the exact inverse: the three break actions are plain and Call to
Arms is marked.
Nothing here settles a fourth, "Leave Alliance" tile: no frame in the set shows an alliance held, so this asserts the
three it can cite and says nothing about that one.

D3, REWRITTEN 2026-12-08 on Main's ruling. It used to demand that all eight tiles open a usable dialog, which
made five gated tiles a permanent red. That measured our app against a rule the reference does not have. The gate
is the reference's own: ref07, the Embassy dialog, says "Once construction is complete, it will open up the
possibility of concluding contracts with this state", so pact, alliance, trade and research need an embassy first;
Call to Arms needs an ally (ref21 shows Canada at friendship 73 with it plain, refused by its own need). ref09 shows
the same gated state with all eight tiles plain, so the gate is explained in a dialog and never drawn on the tile.
D3 now asserts: Embassy, Send Troops and Impose Sanctions open their own usable dialog; each of the five gated tiles
opens a dialog whose text names its requirement (an embassy; an ally), concludes nothing, and leaves the country's
treaty state unchanged; no tile redirects, only toasts, or does nothing. It goes red the day a treaty is wired to a
tile with no embassy, or a gated tile stops explaining itself. The marker read (D1, D4) also looks for the
.xmk element, where the X is actually drawn; D4's negative control is a tree with that element not drawn.
D3 reads the rendered "Not available yet:" line itself (innerText, visible, after the label), never the whole
dialog, so a requirement word in the description or in a hidden node does not count. The page gives that line no
class of its own; the label is the anchor. Rewording that label moves this check (D3 goes red until the
anchor here is updated), by design.

Usage: python3 tests/parity_diplomacy_tiles.py [--root DIR] [--w 1280] [--h 800] [--iso SAU]
"""
import argparse, json, os, re, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B

HERE = os.path.dirname(os.path.abspath(__file__))
ap = argparse.ArgumentParser()
ap.add_argument('--root', default=os.path.dirname(HERE))
ap.add_argument('--port', type=int, default=9581)
ap.add_argument('--w', type=int, default=1280)
ap.add_argument('--h', type=int, default=800)
ap.add_argument('--iso', default='SAU')
a = ap.parse_args()
os.environ['PORT'] = str(a.port)

fails = []
def say(ok, msg):
    print(('ok   ' if ok else 'FAIL ') + msg)
    if not ok: fails.append(msg)

def clk(b, label):
    return b.ev("(()=>{const e=[...document.querySelectorAll('#menu60 *,#intro60 *,#start *')]"
                ".filter(x=>x.children.length===0||x.tagName==='BUTTON')"
                ".find(x=>x.textContent.trim().toLowerCase()==='%s');if(!e)return 0;e.click();return 1})()" % label)

# what the sheet looks like, tile by tile, and which ACTS entry each tile stands for
READ = r"""(function(){
 var A=ACTS.filter(function(x){return x.pg===0});
 var tiles=[...document.querySelectorAll('.acard')];
 return JSON.stringify(tiles.map(function(e,i){
  var cap=e.querySelector('.cap'),st=e.getAttribute('style')||'';
  var op=(/opacity:\s*([0-9.]+)/.exec(st)||[])[1];
  return {i:i, acts:A[i]?A[i].k:null, actsName:A[i]?A[i].n:null,
          cap:cap?cap.textContent.trim():'', onclick:e.getAttribute('onclick')||'',
          dim: op!==undefined && parseFloat(op)<1,
          /* the overlay element is a child div with no class; the Embassy tile's third child is .p3embtag, its
             own tag, and must not be read as a marker */
          overlay: [...e.children].slice(2).some(function(c){return c.tagName==='DIV'&&!c.className}),
          lock: !!(cap&&cap.querySelector('svg')) || !!e.querySelector('.xmk')}}))})()"""

b = B(a.w, a.h, 1)
try:
    b.go('file://%s/index.html?r=9#x' % a.root, 5)
    clk(b, 'new game'); time.sleep(.8)
    b.ev("document.querySelector('#nm60').value='T'")
    clk(b, 'begin'); time.sleep(1.5); clk(b, 'skip'); time.sleep(1.5)
    b.ev("S.pick&&beginGame('EGY')"); time.sleep(2.5)
    b.ev("closeModal();setSpeed(0)"); time.sleep(1)
    # nothing signed: the state the claim is about. The relation is whatever a fresh game gives.
    b.ev("S.fl['%s']={}" % a.iso)
    rel = b.ev("S.rel['%s']" % a.iso)
    b.ev("openSheet('%s',0)" % a.iso); time.sleep(1)
    tiles = json.loads(b.ev(READ))

    say(len(tiles) == 8, 'D0. the diplomacy page has eight tiles (found %d), the same eight the reference shows'
        % len(tiles))
    if len(tiles) != 8:
        raise SystemExit(1)

    marked = [t['cap'] for t in tiles if t['dim'] or t['overlay'] or t['lock']]
    # ref09 is the frame for this one: Egypt, Cairo, nothing signed, eight tiles plain - full colour, captions only,
    # no dimming, no lock, no reason line. The reference marks nothing here, so our marks are the divergence.
    # The pass condition is unchanged.
    say(not marked, 'D1. no diplomacy tile carries an unavailable marker with nothing signed, as ref09 shows '
        '(relation %s): dim, overlay or lock on %s' % (rel, ', '.join(marked) if marked else 'none'))

    rewired = ['%s->%s' % (t['cap'], t['onclick']) for t in tiles
               if t['acts'] and t['onclick'] != "actClick('%s')" % t['acts']]
    say(not rewired, 'D2. every tile is wired to the action it names, not to a prerequisite (%s)'
        % (', '.join(rewired) if rewired else 'all eight point at their own action'))

    # Tapping each one must open a dialog, and which dialog is printed, not asserted: with the gates off it should
    # be the tile's own action, and today four of them open the Embassy prerequisite instead. Both toast and
    # openActModal are recorded, because a refusal is not the same defect as a tap that does nothing: a refusal is
    # answered with a message (Call to Arms), a redirect opens the prerequisite's dialog (the four embassy tiles),
    # and only a tap that produces neither is silent. Printing the three states apart keeps the failure line from
    # naming the wrong cause; the pass condition is unchanged - every tile must open a dialog.
    # openActLocked is the third way a tap can be answered: since the country-sheet lane removed the tile-level
    # rewrite, a locked tile opens its own dialog - the action's name, art and cost, the reason, and a Close with no
    # Start - instead of running the embassy flow. It is a dialog, so it is recorded separately rather than being
    # mistaken for a tap that did nothing.
    b.ev("(function(){window.__opened=[];window.__toasts=[];window.__locked=[];"
         "if(window.openActLocked){var _l=window.openActLocked;window.openActLocked=function(a,c,e){"
         "window.__locked.push((a&&a.k)+': '+e);return _l.apply(this,arguments)}};"
         "var _o=window.openActModal;window.openActModal=function(x){window.__opened.push(x&&x.k);"
         "return _o.apply(this,arguments)};"
         "if(!window.__toastHooked){window.__toastHooked=1;var _t=window.toast;window.toast=function(m){"
         "window.__toasts.push(String(m));return _t.apply(this,arguments)}};return 1})()")
    GATE = {'pact': 'embassy', 'alliance': 'embassy', 'trade': 'embassy', 'research': 'embassy',
            'call': r'all(y|ies)'}   # the requirement each gated tile's dialog must name
    own, redirected, refused, lockedl, nothing = [], [], [], [], []
    gated_ok, gated_bad = [], []
    for t in tiles:
        b.ev("closeModal();S.fl['%s']={};openSheet('%s',0)" % (a.iso, a.iso)); time.sleep(.5)
        b.ev("window.__opened=[];window.__toasts=[];window.__locked=[]")
        b.ev("(function(){var e=[...document.querySelectorAll('.acard')][%d];if(e)e.click();return 1})()" % t['i'])
        time.sleep(.6)
        # the requirement line, as the player sees it: the leaf element of the topmost dialog whose rendered text
        # starts "Not available yet:" (openActLocked gives that line no class, so the fixed label is the anchor).
        # innerText leaves out display:none nodes, the element must have a box, and only the text after the label is
        # read, so a requirement word in the description, the title or a hidden node cannot satisfy the check.
        dtext = (b.ev("(function(){var d=[...document.querySelectorAll('.dlg')].pop();if(!d)return '';"
                      "var L=[...d.querySelectorAll('div,p,span')].filter(function(e){"
                      "var r=e.getBoundingClientRect();return r.width>0&&r.height>0&&!e.children.length"
                      "&&/^\\s*Not available yet:/i.test(e.innerText)});"
                      "return L.length?L[0].innerText.replace(/^\\s*Not available yet:/i,''):''})()") or '')
        fl_after = b.ev("JSON.stringify(S.fl['%s']||{})" % a.iso)
        got = json.loads(b.ev("JSON.stringify(window.__opened)") or '[]')
        said = json.loads(b.ev("JSON.stringify(window.__toasts)") or '[]')
        locked = json.loads(b.ev("JSON.stringify(window.__locked||[])") or '[]')
        if got and got[0] == t['acts']:
            own.append(t['cap'])
        elif got:
            redirected.append('%s -> %s' % (t['cap'], ','.join(got)))
        elif said:
            refused.append('%s (no dialog, refusal: %s)' % (t['cap'], ' / '.join(said)))
        elif locked:
            need = GATE.get(t['acts'])
            named = bool(need and re.search(need, dtext, re.I))
            same = fl_after == '{}'
            lockedl.append('%s (%s)' % (t['cap'], ' / '.join(locked)))
            if named and same:
                gated_ok.append(t['acts'])
            else:
                gated_bad.append('%s (dialog names requirement: %s, treaty state unchanged: %s)'
                                 % (t['cap'], named, same))
        else:
            nothing.append(t['cap'])
    # D3, as rewritten on Main's ruling of 2026-12-08 (see the docstring): every tile either opens its own usable
    # dialog, or - for the five the reference gates - opens a dialog that names the requirement, concludes nothing
    # and leaves the country's treaty state as it was. Exactly Embassy, Send Troops and Impose Sanctions act.
    ACT = ('embassy', 'troops', 'sanction')
    own_keys = [t['acts'] for t in tiles if t['cap'] in own]
    d3_ok = (sorted(own_keys) == sorted(ACT) and sorted(gated_ok) == sorted(GATE)
             and not gated_bad and not redirected and not refused and not nothing)
    say(d3_ok,
        'D3. the three open tiles act; each gated tile opens a dialog that names its requirement and signs nothing '
        '(acts: %s | gated and correct: %s | gated and wrong: %s | redirected: %s | refusal only: %s | nothing: %s)'
        % (', '.join(own) or 'none', ', '.join(gated_ok) or 'none', '; '.join(gated_bad) or 'none',
           ', '.join(redirected) or 'none', ', '.join(refused) or 'none', ', '.join(nothing) or 'none'))
    print('     opened its own dialog      : %s' % (', '.join(own) if own else 'none'))
    print('     opened a prerequisite dialog: %s' % (', '.join(redirected) if redirected else 'none'))
    print('     no dialog, refusal message : %s' % (', '.join(refused) if refused else 'none'))
    print('     locked dialog, no action   : %s' % (', '.join(lockedl) if lockedl else 'none'))
    print('     nothing at all             : %s' % (', '.join(nothing) if nothing else 'none'))
    print('     exceptions: %s' % (b.logs[:3] if b.logs else 'none'))

    # D4. The mark that does exist belongs on the reverse actions and nowhere else. ref21 shows the three that
    # cancel something held - Destroy Embassy, Break Non-Aggression Pact, Terminate Trade Agreement - carrying it,
    # and the other five plain. So the state for this check is those three held and nothing else held, which is the
    # frame's state; the expected marked set is then exactly those three tiles, by action key rather than by caption,
    # so it holds whether or not the build has learned to render the inverse names yet.
    b.ev("closeModal();S.fl['%s']={embassy:1,pact:1,trade:1};openSheet('%s',0)" % (a.iso, a.iso)); time.sleep(.8)
    held = json.loads(b.ev(READ))
    REVERSE = ('embassy', 'pact', 'trade')   # Destroy Embassy, Break Non-Aggression Pact, Terminate Trade Agreement
    carries = [t for t in held if t['dim'] or t['overlay'] or t['lock']]
    should = [t for t in held if t['acts'] in REVERSE]
    def nm(t):
        return '%s (%s)' % (t['cap'], t['acts'])
    say(sorted(t['acts'] for t in carries) == sorted(t['acts'] for t in should),
        'D4. with an embassy, a pact and a trade agreement held, the mark sits on the three reverse actions and on '
        'nothing else, as ref21 shows (carries it: %s | the frame says should: %s)'
        % (', '.join(nm(t) for t in carries) or 'nothing', ', '.join(nm(t) for t in should)))
    print('     carries the mark     : %s' % (', '.join(nm(t) for t in carries) or 'nothing'))
    print('     frame says should    : %s' % (', '.join(nm(t) for t in should) or 'nothing'))
    print('     plain                : %s' % ', '.join(nm(t) for t in held if t not in carries))
finally:
    b.close()

print('\nPARITY CLAIM: %s' % ('PASS - the diplomacy page offers all eight actions, as the reference does'
                              if not fails else 'FAIL (%d of 4 assertions) - the diplomacy page does not offer '
                              'what the reference offers; this is the gap the claim names' % len(fails)))
sys.exit(0 if not fails else 1)
