#!/usr/bin/env python3
"""The deployment screen against ref01: nine rows at the frame's pitch, the signer line kept, the
inventions out.

ref01 (1280x576) draws a 75px unit card with a 5px gap, so nine rows sit in the roster and Aircraft
Carriers is fully visible. Ours was a 68 card plus a 23 gap, and the gap was a per-row "Limit: N"
caption the frame does not have. This gate measures the cards, the pitch, the roster's overflow, the
slider track, the signer line and the three elements that came off the screen, and it turns the
readiness line's flag on and off to prove the line is behind a flag rather than deleted.

Usage: python3 tests/deploy73_frame.py [--root DIR]
Exit 0 = PASS, 1 = FAIL.
"""
import argparse, functools, http.server, json, os, sys, threading, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B

FAILS = []
def check(n, ok, d=None):
    print(('  ok   ' if ok else '  FAIL ') + n + ('' if ok else '  <- %r' % (d,)))
    if not ok: FAILS.append(n)

class H(http.server.SimpleHTTPRequestHandler):
    def end_headers(s):
        s.send_header('Cache-Control', 'no-store'); http.server.SimpleHTTPRequestHandler.end_headers(s)
    def log_message(s, *a): pass

J = """(function(){
 var atk=document.querySelector('.atk'); if(!atk) return JSON.stringify({none:1});
 var R=function(e){var r=e.getBoundingClientRect();return {l:Math.round(r.left),t:Math.round(r.top),w:Math.round(r.width),h:Math.round(r.height),b:Math.round(r.bottom)}};
 var rows=[].slice.call(document.querySelectorAll('.atk .urow'));
 var sg=document.querySelector('.atk .p97sign');
 var uc=document.querySelector('.atk .ucols');
 var tr=document.querySelector('.atk .urow input[type=range]');
 var carr=rows.filter(function(r){return /an_carr/.test((r.querySelector('.numin')||{}).id||'')})[0];
 var foot=document.querySelector('.atk .afoot');
 return JSON.stringify({
  rows:rows.length,
  rowIds:rows.map(function(r){return (r.querySelector('.numin')||{}).id}),
  h:rows.map(function(r){return Math.round(r.getBoundingClientRect().height)}),
  tops:rows.map(function(r){return Math.round(r.getBoundingClientRect().top)}),
  lim:document.querySelectorAll('.atlim73').length,
  strip:!!document.getElementById('atdep73strip'),
  depTxt:/Troop deployment point/.test(atk.innerText),
  sign:sg?{h:Math.round(sg.getBoundingClientRect().height),txt:sg.innerText.replace(/\\s+/g,' ').trim(),title:sg.getAttribute('title')||''}:null,
  slider:tr?{h:Math.round(tr.getBoundingClientRect().height),w:Math.round(tr.getBoundingClientRect().width)}:null,
  carrBottom:carr?Math.round(carr.getBoundingClientRect().bottom):null,
  footTop:foot?Math.round(foot.getBoundingClientRect().top):null,
  scroll:uc?{sh:uc.scrollHeight,ch:uc.clientHeight}:null,
  mil:!!document.querySelector('.atk .cost div'),
  rush:!!document.getElementById('atrush73'),
  go:!!document.getElementById('atgo')})})()"""

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--root', default=os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    ap.add_argument('--port', type=int, default=int(os.environ.get('GATEPORT', '9483')))
    a = ap.parse_args()
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', a.port), functools.partial(H, directory=os.path.abspath(a.root)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    b = B(1280, 576)
    try:
        b.go('http://127.0.0.1:%d/index.html' % a.port, 6.0)
        b.ev("var s=document.getElementById('start');if(s)s.style.display='none';")
        b.ev("AT.iso='CAN';AT.u={};renderAttack()"); time.sleep(.9)
        d = json.loads(b.ev(J) or '{}')
        check('the deployment screen opens', d.get('rows') == 9, d.get('rows'))
        check('nine rows, the frame\'s order', d.get('rowIds') == ['an_inf','an_apc','an_heli','an_sub','an_carr','an_can','an_tank','an_bomb','an_ship'], d.get('rowIds'))
        check('every card is 75 tall, as ref01 measures it', set(d.get('h') or []) == {75}, d.get('h'))
        tops = d.get('tops') or []
        left = tops[:5]
        check('row pitch is 80: 75 card, 5 gap',
              len(left) == 5 and all(left[i+1]-left[i] == 80 for i in range(4)), left)
        check('the per-row Limit caption is gone', d.get('lim') == 0, d.get('lim'))
        check('the deployment point line is gone from this screen',
              d.get('strip') is False and d.get('depTxt') is False, {'strip': d.get('strip'), 'text': d.get('depTxt')})
        sg = d.get('sign') or {}
        check('the signer line is present', bool(sg), sg)
        def sign_count():
            return b.ev("document.querySelectorAll('.atk .p97sign').length")
        check('exactly one signer line is drawn, not one per render path', sign_count() == 1, sign_count())
        # re-render twice: a per-render append would leave three here, which is how this shipped once
        b.ev("renderAttack()"); time.sleep(.4)
        b.ev("renderAttack()"); time.sleep(.4)
        check('two more renders still leave exactly one signer line', sign_count() == 1, sign_count())
        # REPLACE, not guard. The signer's name lives inside prem/p3.js's closure (fig is not reachable from
        # here), so the gate proves the property that separates the two implementations instead of the name:
        # a guard leaves the same node in place, a replace puts a new one there. Same count either way, so
        # counting alone cannot tell them apart - node identity can.
        b.ev("window.__signNode1=document.querySelector('.atk .p97sign')")
        b.ev("P3CH2.sign()"); time.sleep(.3)
        same = b.ev("(function(){var n=document.querySelector('.atk .p97sign');return !!n&&n===window.__signNode1})()")
        check('signing again replaces the line instead of returning early on the old one', same is False, same)
        check('and still leaves exactly one line', sign_count() == 1, sign_count())
        # DECISIONS 244: the line is off this screen - neither frame has one - so what is left to prove is that it
        # is hidden rather than deleted, because the refusal path it carries still runs
        check('the signer line is off the screen, as neither frame has one', (sg.get('h') or 0) == 0
              and 'Signed:' in (sg.get('txt') or ''), {'h': sg.get('h'), 'txt': (sg.get('txt') or '')[:40]})
        check('it names the signer and the stance', 'Signed:' in (sg.get('txt') or '') and len((sg.get('txt') or '').split()) >= 3, sg.get('txt'))
        check('the cost of an overrule is in its tooltip', 'overruling' in (sg.get('title') or '').lower(), sg.get('title'))
        sl = d.get('slider') or {}
        check('the slider draws a 16px bar', sl.get('h') == 16, sl)
        # DECISIONS 244: the green is in the groove now, and the fill's right edge and the knob read the same
        # ratio. Proved on pixels rather than on a style string, because the old green passed a style check while
        # sitting on the number box: a row is set to 40% of what is held, the groove's own line is scanned for its
        # last green pixel, and that is compared with where the knob has to be - the groove's left edge, half a
        # knob, then 40% of the knob's travel. The number box is scanned too: it must carry no green at all.
        b.ev("S.units.sub=Math.max(S.units.sub||0,1000);renderAttack()"); time.sleep(.8)
        b.ev("atSet('sub',400)"); time.sleep(.6)
        g4 = json.loads(b.ev("""(function(){var s=document.getElementById('as_sub'),r=s.getBoundingClientRect(),
          row=s.closest('.urow'),nb=row?row.querySelector('.numin'):null,nr=nb?nb.getBoundingClientRect():null;
          return JSON.stringify({x:r.left,y:r.top,w:r.width,h:r.height,v:+s.value,max:+s.max,
            tw:parseFloat(getComputedStyle(s).getPropertyValue('--tw'))||24,
            bx:nr?nr.left:0,by:nr?nr.top:0,bw:nr?nr.width:0,bh:nr?nr.height:0})})()""") or '{}')
        import base64 as _b64, io as _io
        from PIL import Image as _Img
        shot = _Img.open(_io.BytesIO(_b64.b64decode(b.cmd('Page.captureScreenshot', format='png')['data']))).convert('RGB')
        dpr = shot.width / float(b.ev('innerWidth') or 1)
        def greenish(p):
            return p[1] > 150 and p[1] - p[0] > 60 and p[1] - p[2] > 60
        gy = int((g4['y'] + g4['h'] / 2) * dpr)
        xs = [x for x in range(int(g4['x'] * dpr), int((g4['x'] + g4['w']) * dpr))
              if greenish(shot.getpixel((x, gy)))]
        ratio = (g4['v'] / g4['max']) if g4['max'] else 0
        # the knob is opaque and 24 wide, so the last green pixel is the knob's LEFT edge: the groove's left
        # edge plus the knob's travel, which is the same number ref40 draws (fill to 761, knob 763..792)
        want_edge = (g4['x'] + ratio * (g4['w'] - g4['tw'])) * dpr
        got_edge = max(xs) if xs else None
        check('the green fill is drawn inside the groove, up to the knob',
              got_edge is not None and abs(got_edge - want_edge) <= 3 * dpr,
              {'fill_right': got_edge, 'knob_centre': round(want_edge, 1), 'ratio': round(ratio, 3), 'dpr': dpr})
        box_green = [(x, y) for x in range(int(g4['bx'] * dpr), int((g4['bx'] + g4['bw']) * dpr), 2)
                     for y in range(int(g4['by'] * dpr), int((g4['by'] + g4['bh']) * dpr), 2)
                     if greenish(shot.getpixel((x, y)))]
        check('the number box carries no green: the fill is in the groove, not on the box',
              not box_green, {'green_pixels_on_box': len(box_green)})
        # ref01's own fifth card is clipped by its footer plate, so a fully visible row is now the WRONG answer:
        # the frame's card tops are 101/181/261/341/421 and its plate starts at 490, so the fifth card is cut by
        # about 6px. This check fails both ways - over-clipped and not clipped at all, which would mean a band.
        first = (d.get('tops') or [None])[0]
        check('the roster starts where the frame\'s does, first card top at 101 (+/-2)',
              first is not None and abs(first - 101) <= 2, first)
        clip = None
        if d.get('carrBottom') is not None and d.get('footTop') is not None:
            clip = d['carrBottom'] - d['footTop']
        check('Aircraft Carriers is clipped by 3 to 8px, as the frame clips its own fifth card',
              clip is not None and 3 <= clip <= 8, {'carrBottom': d.get('carrBottom'), 'footTop': d.get('footTop'), 'clip': clip})
        sc = d.get('scroll') or {}
        # The roster is allowed to overflow by the same 3-8px the footer clips, because the frame clips its own
        # fifth card. A tighter check would fail the frame; a looser one would pass a screen with a scrollbar.
        over = (sc.get('sh') or 0) - (sc.get('ch') or 0)
        check('the roster overflows by 3 to 8px, the frame\'s own clip, not a scrollbar', 3 <= over <= 8, sc)
        check('the readiness/upkeep line is off by default', d.get('mil') is False, d.get('mil'))
        # the gem rush is ours and it came off with the signer line; the (i) is the frame's and stayed
        check('the gem rush is off the screen and the cost explanation stayed',
              d.get('rush') is False and d.get('go') is True, {'rush': d.get('rush'), 'go': d.get('go')})
        # the flag: on, the line returns; off, it goes again
        b.ev("CFG18.milStat=true;renderAttack()"); time.sleep(.7)
        on = json.loads(b.ev(J) or '{}')
        check('with CFG18.milStat on, the readiness line comes back', on.get('mil') is True, on.get('mil'))
        b.ev("CFG18.milStat=false;renderAttack()"); time.sleep(.7)
        off = json.loads(b.ev(J) or '{}')
        check('and off again, it is gone', off.get('mil') is False, off.get('mil'))
        # 800: no frame exists, but the screen must not clip its last row
        b.view(800, 720); time.sleep(.6)
        b.ev("renderAttack()"); time.sleep(.7)
        d8 = json.loads(b.ev(J) or '{}')
        check('at 800x720 all nine rows are still drawn', d8.get('rows') == 9, d8.get('rows'))
        sc8 = d8.get('scroll') or {}
        check('at 800x720 the last row is reachable, not clipped', (sc8.get('sh') or 0) <= (sc8.get('ch') or 0) or d8.get('carrBottom', 0) <= d8.get('footTop', 0) + (sc8.get('sh', 0) - sc8.get('ch', 0)), {'scroll': sc8, 'carrBottom': d8.get('carrBottom'), 'footTop': d8.get('footTop')})
    finally:
        b.close(); srv.shutdown()
    print('PASS: the deployment screen is the frame\'s pitch with the signer kept' if not FAILS else 'FAIL: %d check(s)' % len(FAILS))
    return 1 if FAILS else 0

if __name__ == '__main__':
    sys.exit(main())
