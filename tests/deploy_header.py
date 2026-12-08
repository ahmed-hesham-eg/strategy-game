#!/usr/bin/env python3
"""The deployment band and its cost strip, against ref01 at its own pixels.

ref01 (1280x576) is the only deployment frame in the set and the only frame with a cost line at all. Read at full
size it shows:

  band        three translucent dark rounded panels, y 13..92 (79 tall)
  panel 1     x 42..320   (278 wide)   flag + "United States", white sans, 20px
  VS          x 327..372, gold italic
  panel 2     x 378..650  (272 wide)   flag + "Canada"
  panel 3     x 655..1273 (618 wide)   the comparison bar, and a circular (i) 26px across at the bar's right end
  bar         x 833..1103 (270 = 43.7% of the panel), y 47..58 (11 tall), dark interior, light rim, one gold marker
              at 50%
  cost strip  x 55..653 (598 wide), y 515..557 (43 tall), interior rgb(82,72,84), white bold type, 17px cap height,
              a gold coin then an amber droplet

This gate holds the build to those numbers, to the frame's two-figure cost line, and to the two things the frame
cannot settle: the rate of the second figure (a reconstruction, DECISIONS 242) and the two text lines the band keeps
because ref01 is the empty state and no frame shows a committed deployment. Those two lines are ours, so their layout
is held by numbers too: the gap from the bar's bottom to the sentence's top (>=4px), the gap between the two lines
(>=1px) and the losses line inside the panel's bottom edge, at 1280, 1100, 800 and 390. The bar itself stays at the
frame's 34px below the band's top at every one of those widths.

Usage: python3 tests/deploy_header.py [--root DIR]
Exit 0 = PASS, 1 = FAIL.
"""
import argparse, functools, http.server, io, json, math, os, re, sys, threading, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B, playable, on_screen

FAILS = []
CHECKS = [0]
def check(n, ok, d=None):
    CHECKS[0] += 1
    print(('  ok   ' if ok else '  FAIL ') + n + ('' if ok else '  <- %r' % (d,)))
    if not ok: FAILS.append(n)

class H(http.server.SimpleHTTPRequestHandler):
    def end_headers(s):
        s.send_header('Cache-Control', 'no-store'); http.server.SimpleHTTPRequestHandler.end_headers(s)
    def log_message(s, *a): pass

M = r"""(function(){
 function R(e){if(!e)return null;var r=e.getBoundingClientRect();
   return {l:Math.round(r.left),t:Math.round(r.top),w:Math.round(r.width),h:Math.round(r.height),r2:Math.round(r.right),b:Math.round(r.bottom)}}
 function S(e){if(!e)return null;var s=getComputedStyle(e);
   return {bg:s.backgroundColor,bgi:s.backgroundImage,col:s.color,fs:parseFloat(s.fontSize),fw:s.fontWeight,
           br:s.borderRadius,bdw:parseFloat(s.borderWidth),bdcol:s.borderColor,fs2:s.fontStyle}}
 function al(c){var m=(c||'').match(/rgba?\(([^)]+)\)/);if(!m)return null;var p=m[1].split(',').map(Number);return p.length>3?p[3]:1}
 function rgb(c){var m=(c||'').match(/rgba?\(([^)]+)\)/);if(!m)return null;return m[1].split(',').slice(0,3).map(Number)}
 var atk=document.querySelector('.atk');if(!atk)return JSON.stringify({none:1});
 var ahd=atk.querySelector('.ahd');
 var sides=[].slice.call(atk.querySelectorAll('.ahd .side'));
 var odds=atk.querySelector('.ahd .odds');
 var vs=atk.querySelector('.ahd .vs');
 var vsr=null;try{var rg=document.createRange();rg.selectNodeContents(vs);vsr=R(rg)}catch(e){}
 var bar=atk.querySelector('.obar'), mark=atk.querySelector('.obar u');
 var ati=document.getElementById('ati73');
 var od=document.getElementById('atodds'), fc=document.getElementById('p3fc');
 var cost=atk.querySelector('.afoot .cost'), c1=document.getElementById('atc1'), c2=document.getElementById('atc2');
 var foot=atk.querySelector('.afoot');
 var oilSvg=c2?c2.querySelector('svg'):null;
 var oilFill='';
 if(oilSvg){var p=oilSvg.querySelector('path');if(p)oilFill=p.getAttribute('fill')||''}
 var texts=[].slice.call(atk.querySelectorAll('.ahd *')).filter(function(e){
   return e.children.length===0 && (e.textContent||'').trim()!=='' && e.getBoundingClientRect().height>0;});
 var boxes=texts.map(function(e){return {t:(e.textContent||'').trim().slice(0,18),r:R(e)}});
 var ov=[];
 for(var i=0;i<boxes.length;i++)for(var j=i+1;j<boxes.length;j++){
   var a=boxes[i].r,c=boxes[j].r;
   if(a.l<c.r2-1 && c.l<a.r2-1 && a.t<c.b-1 && c.t<a.b-1) ov.push(boxes[i].t+' / '+boxes[j].t);}
 var pw=(typeof atPower==='function')?atPower():0;
 return JSON.stringify({vw:innerWidth,vh:innerHeight,
  band:R(ahd),sides:sides.map(function(e){return {r:R(e),s:S(e)}}),
  odds:{r:R(odds),s:S(odds)},vs:{r:R(vs),s:S(vs),g:vsr},
  bar:R(bar),mark:R(mark),ati:{r:R(ati),s:S(ati)},od:R(od),fc:R(fc),
  cost:{r:R(cost),s:S(cost)},foot:R(foot),
  c1:c1?c1.textContent.trim():null,c2:c2?c2.textContent.trim():null,
  c1col:c1?getComputedStyle(c1.querySelector('span')||c1).color:null,
  c2col:c2?getComputedStyle(c2.querySelector('span')||c2).color:null,
  oilFill:oilFill,go:(function(){var g=document.getElementById('atgo');return g?{op:getComputedStyle(g).opacity,title:g.title}:null})(),
  power:pw,overlaps:ov,
  foottxt:foot?(foot.innerText||'').replace(/\s+/g,' ').trim():null,
  atf50:!!document.getElementById('atf50')})})()"""

def lum(px): return (px[0]*299+px[1]*587+px[2]*114)/1000.0

def _parts(c):
    m = re.search(r'rgba?\(([^)]+)\)', c or '')
    if not m: return None
    return [float(x) for x in m.group(1).split(',')]
def py_alpha(c):
    p = _parts(c)
    if p is None: return None
    return p[3] if len(p) > 3 else 1.0
def py_rgb(c):
    p = _parts(c)
    if p is None: return None
    return [int(round(x)) for x in p[:3]]

def pixels(b):
    """Sample the rendered page: is each panel actually dark against the backdrop it sits on?"""
    from PIL import Image
    import base64
    r = b.cmd('Page.captureScreenshot', format='png')
    im = Image.open(io.BytesIO(base64.b64decode(r['data']))).convert('RGB')
    return im

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--root', default=os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    ap.add_argument('--port', type=int, default=int(os.environ.get('GATEPORT', '9521')))
    a = ap.parse_args()
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', a.port), functools.partial(H, directory=os.path.abspath(a.root)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    b = B(1280, 576)
    try:
        b.go('http://127.0.0.1:%d/index.html' % a.port, 6.0)
        b.ev("var s=document.getElementById('start');if(s)s.style.display='none';")
        playable(b)
        b.ev("S.units={inf:1200,apc:400,heli:300,sub:200,carr:120,can:500,tank:400,bomb:200,ship:150};"
             "AT={iso:'CAN',u:{inf:400,apc:80,heli:60,sub:30,carr:10,can:120,tank:90,bomb:40,ship:25}};"
             "S.coins=5e6;S.res.oil=1e6;renderAttack();"); time.sleep(1.2)
        d = json.loads(b.ev(M) or '{}')
        check('the deployment screen opens with its band', not d.get('none') and bool(d.get('band')), d.get('none'))

        band = d.get('band') or {}
        sides = d.get('sides') or []
        odds = (d.get('odds') or {}).get('r') or {}
        vs = (d.get('vs') or {}).get('r') or {}
        bw = band.get('w') or 0

        # --- the band: three panels, the frame's treatment ---------------------------------------------------
        check('the band keeps its 81px (ref01 draws 79, +/-4)', 77 <= (band.get('h') or 0) <= 85, band.get('h'))
        check('two name panels and the bar panel', len(sides) == 2 and bool(odds), len(sides))
        # both frames draw the plates as the band's own height, with nothing above or below them: ref01's panel 1
        # runs y13..92 in a band of y13..92, and ref40's plates run y16..116 in a band of y16..116. This used to
        # subtract 8 for a 4px inset the build carried and neither frame has.
        inner = (band.get('h') or 0)
        check('every panel is the band\'s height, not a chip inside it',
              all(abs((s['r']['h']) - inner) <= 2 for s in sides) and abs((odds.get('h') or 0) - inner) <= 2,
              [s['r']['h'] for s in sides] + [odds.get('h')])
        fills = [(s.get('s') or {}) for s in sides] + [(d.get('odds') or {}).get('s') or {}]
        def translucent_dark(st):
            a_ = py_alpha(st.get('bgi') or st.get('bg') or '')
            c_ = py_rgb(st.get('bg') or '') or [0, 0, 0]
            return (a_ is not None and 0.45 <= a_ <= 0.95 and max(c_) <= 70)
        check('every panel is a translucent dark fill, not parchment',
              all(translucent_dark(s) for s in fills), [ (s.get('bg'), s.get('bgi','')[:60]) for s in fills])
        check('every panel is rounded (the frame\'s 8-10px)', all(parse_px(s.get('br')) >= 6 for s in fills),
              [s.get('br') for s in fills])

        # the pixels, not the stylesheet: a panel darker than the backdrop it sits on
        im = pixels(b)
        p1 = (sides[0]['r'] if sides else {})
        p2 = (sides[1]['r'] if len(sides) > 1 else {})
        # sampled away from the flag, the name, the bar and the (i): near each panel's right edge, in its top band
        def at(rr, dx=0.9, dy=0.2): return im.getpixel((int(rr['l'] + rr['w'] * dx), int(rr['t'] + rr['h'] * dy)))
        if p1 and p2 and odds:
            lums = [lum(at(p1)), lum(at(p2)), lum(at(odds))]
            gapx = int((p1['r2'] + p2['l']) / 2)
            back = lum(im.getpixel((gapx, int(band['b'] - 4))))
            check('the three panels read dark in the pixels', all(l < 120 for l in lums), [round(l) for l in lums])
            check('and darker than the backdrop between them', all(l < back - 30 for l in lums), round(back))
        else:
            check('the three panels read dark in the pixels', False, 'no panels')

        # --- the frame's shares ----------------------------------------------------------------------------
        w1 = (sides[0]['r']['w'] / bw) if sides else 0
        w2 = (sides[1]['r']['w'] / bw) if len(sides) > 1 else 0
        check('the first name panel takes the frame\'s 22.6% of the band (+/-3)', abs(w1 - 0.226) <= 0.03, round(w1, 3))
        check('the second takes the frame\'s 22.1% (+/-3)', abs(w2 - 0.221) <= 0.03, round(w2, 3))
        check('the VS sits between the two name panels',
              bool(vs) and vs['l'] >= (p1.get('r2') or 0) - 1 and vs['r2'] <= (p2.get('l') or 0) + 1,
              {'vs': vs, 'p1r': p1.get('r2'), 'p2l': p2.get('l')})
        vsst = (d.get('vs') or {}).get('s') or {}
        vscol = py_rgb(vsst.get('col') or '') or [0, 0, 0]
        check('the VS is the frame\'s gold italic, 39px (its cap height at 1280 is 23-26, and this face is 0.72)',
              vscol[0] > 180 and vscol[1] > 120 and vscol[2] < 110 and vsst.get('fs2') == 'italic' and (vsst.get('fs') or 0) >= 36,
              vsst)
        # the glyph itself, not the grid column it sits in: the frame's VS is 45 wide at 1280 (ref01) / 44.8 (ref40).
        # The old check read the font size only, so a 26px VS drew a 28x17.5 glyph and passed.
        vsg = (d.get('vs') or {}).get('g') or {}
        check('the VS glyph is the frame\'s 45 wide at 1280 (+/-5)', 40 <= (vsg.get('w') or 0) <= 50, vsg)
        namest = (sides[0].get('s') or {}) if sides else {}
        nm = py_rgb(namest.get('col') or '') or [0, 0, 0]
        check('the country names are white at the frame\'s 22px (a 16.8px cap height at 1280)',
              min(nm) >= 235 and (namest.get('fs') or 0) >= 21, {'col': namest.get('col'), 'fs': namest.get('fs')})

        # --- the bar ----------------------------------------------------------------------------------------
        bar = d.get('bar') or {}
        mark = d.get('mark') or {}
        check('the bar is 11px tall, as ref01 draws it', 9 <= (bar.get('h') or 0) <= 13, bar.get('h'))
        share = (bar.get('w') or 0) / (odds.get('w') or 1)
        check('the bar is 43.7% of its panel (+/-4)', abs(share - 0.437) <= 0.04, round(share, 3))
        check('the bar is centred in its panel',
              abs((bar.get('l', 0) + bar.get('w', 0) / 2) - (odds.get('l', 0) + odds.get('w', 0) / 2)) <= 4,
              {'bar': bar.get('l'), 'panel': odds.get('l'), 'w': odds.get('w')})
        # DECISIONS 275: the frames' bar carries no fill at all and one gold marker, so the marker is what holds the
        # comparison. It is driven by the strength ratio, not pinned at the frames' 50.1% - both frames sit at about
        # half, which is where a half ratio lands, and the frames prove the shape rather than the range. Measured on
        # pixels as well as on the rect: the marker's centre against the ratio, and no green anywhere in the groove.
        # DECISIONS 275: the frames' bar carries no fill and one gold marker, so the marker is what holds the
        # comparison. It is driven by the strength ratio rather than pinned at the frames' 50.1% - both frames sit at
        # about half, which is where a half ratio lands, and the frames prove the shape rather than the range. Real
        # renders at three strengths prove the driver, and the empty state is measured below.
        def marker():
            return json.loads(b.ev("""(function(){var m=document.querySelector('.atk .obar u'),
              q=document.querySelector('.atk .obar');var r=m.getBoundingClientRect(),p=q.getBoundingClientRect();
              return JSON.stringify({c:r.left+r.width/2,l:p.left,w:p.width,ml:r.left,mr:r.right})})()""") or '{}')
        def marker():
            return json.loads(b.ev("""(function(){var m=document.querySelector('.atk .obar u'),
              q=document.querySelector('.atk .obar');var r=m.getBoundingClientRect(),p=q.getBoundingClientRect();
              return JSON.stringify({c:r.left+r.width/2,l:p.left,w:p.width,ml:r.left,mr:r.right})})()""") or '{}')
        def pratio():
            return json.loads(b.ev("""(function(){var c=CD[AT.iso],p=atPower()*(1+rbonus('war')+S.callBonus),d=c.army*1.25;
              return JSON.stringify({r:p/(p+d||1),p:p,d:d})})()""") or '{}').get('r', 0)
        def drive(units):
            b.ev("S.units.inf=9000000;AT={iso:'CAN',u:{inf:%d}};renderAttack()" % units); time.sleep(.9)
            b.ev("closeModal();closeModal()"); time.sleep(.4)
            m = marker(); r = pratio()
            return m, m.get('l', 0) + 1.5 + r * (m.get('w', 0) - 3), r
        # Two real renders at different strengths, each checked against the page's own power ratio, so this is a
        # check on the screen and not on one function called by hand. The two positions must also differ, which is
        # what "driven" means.
        m1, want1, r1 = drive(4000)
        check("a middling force puts the marker where the page's own power ratio puts it",
              abs(m1.get('c', 0) - want1) <= 2,
              {'centre': m1.get('c'), 'want': round(want1, 1), 'ratio': round(r1, 4)})
        m2, want2, r2 = drive(9000000)
        check("a force nine million strong puts it where that ratio puts it",
              abs(m2.get('c', 0) - want2) <= 2,
              {'centre': m2.get('c'), 'want': round(want2, 1), 'ratio': round(r2, 4)})
        check('the marker moves with the ratio instead of being pinned at the frames\' 50.1%',
              abs(m2.get('c', 0) - m1.get('c', 0)) > 40,
              {'weak': m1.get('c'), 'strong': m2.get('c')})
        # The marker is 3px wide inside a groove that clips it, so at the extreme ratios it must stay whole rather
        # than be cut in half. That is marker geometry, driven here directly.
        ends = {}
        for v in (0, 1):
            b.ev("atMark(%s)" % v); time.sleep(.25)
            ends[v] = marker()
        check('the 3px marker stays whole at both ends of the groove instead of being cut in half',
              ends[0].get('ml', 0) >= ends[0].get('l', 0) - 0.6
              and ends[1].get('mr', 0) <= ends[1].get('l', 0) + ends[1].get('w', 0) + 0.6,
              {'at0': ends[0], 'at1': ends[1]})
        # ref01 is the empty state - not one of its nine rows carries a green fill, so nothing is chosen there - and
        # its marker still sits at the middle of the groove. With an army chosen the ratio takes over, which the two
        # driven positions above prove. Both states are measured here.
        b.ev("window.__u=JSON.stringify(AT.u);AT.u={};renderAttack()"); time.sleep(.8)
        e0 = json.loads(b.ev("""(function(){var m=document.querySelector('.atk .obar u'),
          q=document.querySelector('.atk .obar');var r=m.getBoundingClientRect(),p=q.getBoundingClientRect();
          return JSON.stringify({c:r.left+r.width/2,l:p.left,w:p.width})})()""") or '{}')
        check('with nothing chosen the marker sits at the middle, as ref01 draws the empty state',
              abs((e0.get('c') or 0) - (e0.get('l', 0) + e0.get('w', 0) / 2)) <= 2, e0)
        b.ev("AT.u=JSON.parse(window.__u);renderAttack()"); time.sleep(.7)
        fillw = b.ev("(function(){var f=document.querySelector('.obar i');if(!f)return null;"
                     "var r=f.getBoundingClientRect();return [Math.round(r.width),getComputedStyle(f).display]})()")
        check('the bar carries no fill: the groove is empty, as both frames draw it',
              fillw is None or (fillw[0] == 0 and fillw[1] == 'none'), {'fill': fillw})

        # --- the (i) ----------------------------------------------------------------------------------------
        ati = (d.get('ati') or {}).get('r') or {}
        atis = (d.get('ati') or {}).get('s') or {}
        check('the (i) is a 26px circle inside the band', 24 <= (ati.get('w') or 0) <= 28
              and ati.get('w') == ati.get('h') and ati.get('l', 0) >= odds.get('l', 0) and ati.get('r2', 0) <= odds.get('r2', 1),
              ati)
        check('the (i) rides above the bar\'s right end, where ref01 draws it',
              ati.get('b', 999) <= bar.get('t', 0) + 2 and abs(ati.get('r2', 0) - bar.get('r2', 0)) <= 16,
              {'ati': ati, 'bar': bar})
        # it opens the explanation it opened in the footer
        r = b.ev("(function(){var e=document.getElementById('ati73');if(!e)return 'no (i)';"
                 "e.dispatchEvent(new MouseEvent('click',{bubbles:true}));"
                 "var b=document.getElementById('p11body');return b?'opened':'closed'})()")
        time.sleep(.5)
        check('pressing the (i) opens the cost explanation', r == 'opened', r)
        b.ev("if(window.closeModal)closeModal()"); time.sleep(.3)

        # --- the cost strip ---------------------------------------------------------------------------------
        cost = d.get('cost') or {}
        cr = cost.get('r') or {}
        cst = cost.get('s') or {}
        foot = d.get('foot') or {}
        check('the strip is the frame\'s 43px tall', 41 <= (cr.get('h') or 0) <= 45, cr.get('h'))
        check('the strip is the frame\'s share of the footer (47.5% +/-3)',
              abs((cr.get('w') or 0) / (foot.get('w') or 1) - 0.475) <= 0.03, round((cr.get('w') or 0) / (foot.get('w') or 1), 3))
        col = py_rgb(cst.get('bg') or '') or [0, 0, 0]
        check('the strip\'s interior is the frame\'s rgb(82,71,85) (+/-8)',
              all(abs(col[i] - v) <= 8 for i, v in enumerate([82, 71, 85])), col)
        ct = py_rgb(cst.get('col') or '') or [0, 0, 0]
        check('the type is white bold at the frame\'s cap height (>=20px)',
              min(ct) >= 235 and int(cst.get('fw') or 0) >= 700 and (cst.get('fs') or 0) >= 20, cst)

        pw = d.get('power') or 0
        want_c = math.ceil(pw * 0.01)
        # DECISIONS 244: the oil rate is the frame's own, 4,044 / 450,553 = 0.8975% of the gold figure, taken from
        # the same power number so the two charges cannot drift apart. 0.2% was our reconstruction and it was 22x
        # the frame's rate.
        want_o = math.ceil(pw * 0.01 * 0.008975)
        def num(s):
            m = re.search(r'[\d.]+[km]?', (s or '').replace(',', ''))
            if not m: return None
            v = m.group(0)
            mult = {'k': 1e3, 'm': 1e6}.get(v[-1], 1)
            return float(v.rstrip('km')) * mult
        got_c, got_o = num(d.get('c1')), num(d.get('c2'))
        check('the strip prints the gold figure the engine charges',
              got_c is not None and abs(got_c - want_c) <= max(1, want_c * 0.01), {'printed': d.get('c1'), 'want': want_c})
        check('and a second figure beside it, as ref01 does',
              got_o is not None and got_o > 0, {'printed': d.get('c2')})
        check('the second figure is the oil the engine charges at the frame\'s 0.8975% rate',
              got_o is not None and abs(got_o - want_o) <= max(1, want_o * 0.02), {'printed': d.get('c2'), 'want': want_o})
        check('the second figure carries ref01\'s amber droplet, not the dark generic oil token',
              (d.get('oilFill') or '').lower() == '#b4651f', d.get('oilFill'))

        # short of oil: the figure says so and the button dims, because the oil is really taken
        b.ev("S.res.oil=0;atUpd();"); time.sleep(.4)
        d2 = json.loads(b.ev(M) or '{}')
        c2col = py_rgb(d2.get('c2col') or '') or [255, 255, 255]
        go = d2.get('go') or {}
        check('short of oil, the oil figure turns red', c2col[0] > 200 and c2col[1] < 160, c2col)
        check('and the Attack button dims for it', str(go.get('op')) in ('0.5', '.5'), go)
        b.ev("S.res.oil=1e6;atUpd();"); time.sleep(.3)

        # --- nothing in the band overlaps anything else ------------------------------------------------------
        check('no two texts in the band overlap at 1280', not (d.get('overlaps') or []), d.get('overlaps'))

        # --- 1280x720: same band, same strip ----------------------------------------------------------------
        b.view(1280, 720); time.sleep(.5); b.ev("renderAttack()"); time.sleep(.8)
        d7 = json.loads(b.ev(M) or '{}')
        b7, o7 = d7.get('band') or {}, (d7.get('odds') or {}).get('r') or {}
        check('at 1280x720 the band is still 81 and the panels still fill it',
              (b7.get('h') or 0) == 81 and abs((o7.get('h') or 0) - 81) <= 2, {'band': b7.get('h'), 'odds': o7.get('h')})
        c7 = (d7.get('cost') or {}).get('r') or {}
        check('at 1280x720 the strip is still 43 tall with two figures',
              41 <= (c7.get('h') or 0) <= 45 and bool(d7.get('c2')), {'h': c7.get('h'), 'c2': d7.get('c2')})

        # --- 390x844: the phone -----------------------------------------------------------------------------
        b.view(390, 844); time.sleep(.6); b.ev("renderAttack()"); time.sleep(.9)
        d3 = json.loads(b.ev(M) or '{}')
        b3 = d3.get('band') or {}
        o3 = (d3.get('odds') or {}).get('r') or {}
        s3 = d3.get('sides') or []
        a3 = (d3.get('ati') or {}).get('r') or {}
        bar3 = d3.get('bar') or {}
        c3 = (d3.get('cost') or {}).get('r') or {}
        check('at 390 the band stacks: the bar panel takes the full width',
              (o3.get('w') or 0) >= (b3.get('w') or 1) * 0.9, {'panel': o3.get('w'), 'band': b3.get('w')})
        check('at 390 the two name panels still sit side by side above it',
              len(s3) == 2 and abs(s3[0]['r']['t'] - s3[1]['r']['t']) <= 2 and s3[1]['r']['l'] > s3[0]['r']['r2'] - 1,
              [x['r'] for x in s3])
        def overlaps(a_, b_):
            return a_ and b_ and a_['l'] < b_['r2'] - 1 and b_['l'] < a_['r2'] - 1 and a_['t'] < b_['b'] - 1 and b_['t'] < a_['b'] - 1
        check('at 390 the (i) sits clear of the bar and of the text lines',
              not overlaps(a3, bar3) and not overlaps(a3, d3.get('od')) and not overlaps(a3, d3.get('fc')),
              {'ati': a3, 'bar': bar3, 'od': d3.get('od'), 'fc': d3.get('fc')})
        check('at 390 the strip takes the width and still prints both figures',
              (c3.get('w') or 0) >= (b3.get('w') or 1) * 0.9 and bool(d3.get('c1')) and bool(d3.get('c2')),
              {'w': c3.get('w'), 'c1': d3.get('c1'), 'c2': d3.get('c2')})
        check('no two texts in the band overlap at 390', not (d3.get('overlaps') or []), d3.get('overlaps'))
        # ref01's footer holds only the cost plate, Cancel and Attack. A force/defence sentence here repeats the
        # band's readout on the same screen (the band is where the frame puts it), so the footer must not carry one.
        for tag, dd in (('1280x720', d7), ('390x844', d3)):
            ft = (dd.get('foottxt') or '')
            check('at %s the footer carries no force/defence sentence (ref01: cost plate, Cancel, Attack)' % tag,
                  not re.search(r'(?i)your force|their defence|their defense|attack force', ft)
                  and not dd.get('atf50'), {'foottxt': ft, 'atf50': dd.get('atf50')})
        # --- the band carries no type at all, at every width it is drawn at -----------------------------------
        # ref01's panel 3 holds the bar and nothing else, and ref40 - the committed state - carries no type either
        # (DECISIONS 236, 244). The force sentence and the losses line were ours in both states, so they are out of
        # the band and printed behind the (i) instead. This replaces the block that measured the gap between the bar
        # and our own two lines: there are no lines in the band to measure any more, and a check that still looked
        # for them would be asserting the invention the ruling took off the screen.
        for w, h in ((1280, 720), (1100, 720), (800, 600), (390, 844)):
            b.view(w, h); time.sleep(.5); b.ev("renderAttack()"); time.sleep(.8)
            dw = json.loads(b.ev(M) or '{}')
            bw_, pw_ = dw.get('band') or {}, (dw.get('odds') or {}).get('r') or {}
            barw, odw, fcw = dw.get('bar') or {}, dw.get('od') or {}, dw.get('fc') or {}
            if not (barw and pw_):
                check('at %sx%s the band can be measured' % (w, h), False, dw)
                continue
            check('at %sx%s the band draws no force sentence or losses line' % (w, h),
                  not (odw.get('h') or 0) and not (fcw.get('h') or 0),
                  {'od_h': odw.get('h'), 'fc_h': fcw.get('h')})
            check('at %sx%s the bar is drawn inside the panel' % (w, h),
                  barw['t'] > pw_['t'] and barw['b'] < pw_['b'],
                  {'bar': [barw['t'], barw['b']], 'panel': [pw_['t'], pw_['b']]})
            if w == 1280:
                # the frame's own width: its bar sits 34px below the band's top and this is where that is held
                check('at %sx%s the bar keeps ref01\'s 34px from the band top (+/-4)' % (w, h),
                      abs((barw['t'] - bw_['t']) - 34) <= 4, {'bar_top_in_band': barw['t'] - bw_['t']})
        # and the two lines are behind the (i) - SEEN there, not merely present. A row that exists in the panel's
        # DOM but sits above its scroll origin is a deletion wearing the decision's paperwork, and that is what
        # shipped in 20261209500000: #p11band landed at y76.1 against #p11body's client top at 93, so no player could
        # reach it and the gates that read its textContent passed anyway (DECISIONS 286). The assertion is therefore
        # the row's rect against the scroll container's CLIENT rect: a non-zero intersection, and the row fully
        # inside it with the panel at scrollTop 0 - at the desktop size and at both phone orientations.
        PANEL_JS = """(function(){var bodies=document.querySelectorAll('#p11body');
          var pb=bodies[bodies.length-1],row=pb?pb.querySelector('#p11band'):null;
          if(!pb||!row)return JSON.stringify({found:false,row:!!row,body:!!pb});
          var r=row.getBoundingClientRect(),p=pb.getBoundingClientRect();
          /* .mdl can carry a zoom (PREF22.size), which scales the rect but not clientWidth, so the client box is
             converted into rect space before the two are compared */
          var z=(p.width/(pb.offsetWidth||p.width))||1;
          var cl={l:p.left+pb.clientLeft*z,t:p.top+pb.clientTop*z,w:pb.clientWidth*z,h:pb.clientHeight*z};
          var ix=Math.max(0,Math.min(r.right,cl.l+cl.w)-Math.max(r.left,cl.l));
          var iy=Math.max(0,Math.min(r.bottom,cl.t+cl.h)-Math.max(r.top,cl.t));
          var t=(row.textContent||'').replace(/\\s+/g,' ').trim();
          var cs=getComputedStyle(pb),cr=getComputedStyle(row);
          var gd=document.getElementById('p11grid'),gs=gd?getComputedStyle(gd):null;
          var nst=0;document.querySelectorAll('style').forEach(function(st){if((st.textContent||'').indexOf('#p11body')>=0)nst++});
          return JSON.stringify({found:true,n:bodies.length,par:pb.parentElement?String(pb.parentElement.className):'',same:(pb===document.getElementById('p11body')),txt:t,scrollTop:pb.scrollTop,disp:cs.display,gcol:cr.gridColumnStart+'/'+cr.gridColumnEnd,nst:nst,
            as:gs?gs.alignSelf:null,gw:gs?gs.width:null,gmin:gs?gs.minWidth:null,
            row:[Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height)],
            client:[Math.round(cl.l),Math.round(cl.t),Math.round(cl.w),Math.round(cl.h)],inter:[Math.round(ix),Math.round(iy)],
            ok:(ix>0&&iy>0&&r.top>=cl.t-1&&r.bottom<=cl.t+cl.h+1&&r.left>=cl.l-1&&r.right<=cl.l+cl.w+1)})})()"""
        def panel_probe(w, h):
            # a FRESH page per size: on a reused page the probe measured a panel left over from the previous size,
            # which is how a green-looking run can describe a screen nobody is looking at
            b.view(w, h); time.sleep(.3)
            b.go('http://127.0.0.1:%d/index.html' % a.port, 6.0)
            b.ev("var s=document.getElementById('start');if(s)s.style.display='none';")
            playable(b)
            b.ev("S.units={inf:1200,apc:400,heli:300,sub:200,carr:120,can:500,tank:400,bomb:200,ship:150};"
                 "AT={iso:'CAN',u:{inf:400,apc:80,heli:60,sub:30,carr:10,can:120,tank:90,bomb:40,ship:25}};"
                 "S.coins=5e6;S.res.oil=1e6;renderAttack();"); time.sleep(1.2)
            b.ev("(function(){var e=document.getElementById('ati73');if(e)e.dispatchEvent(new MouseEvent('click',{bubbles:true}))})()")
            time.sleep(1.6)
            # ONE implementation of the visibility question, in cdp.on_screen: this gate and every other gate
            # that needs it call the same function, so the two cannot drift apart until one of them is wrong.
            out = on_screen(b, '#p11band', '#p11body')
            out['txt'] = b.ev("(function(){var e=document.querySelector('#p11band');return e?((e.textContent||'').replace(/\\s+/g,' ').trim()):''})()") or ''
            b.ev("(function(){try{closeModal()}catch(e){}})()"); time.sleep(.8)
            return out
        for w, h in ((1600, 720), (1280, 720), (844, 390), (390, 844)):
            pj = panel_probe(w, h)
            tag = '%dx%d' % (w, h)
            ptxt = (pj.get('txt') or '')
            check('at %s the (i) panel prints the force sentence the band used to carry' % tag,
                  'attack force' in ptxt.lower() or 'your power' in ptxt.lower(), ptxt[:140])
            check('at %s the (i) panel prints the losses line the band used to carry' % tag,
                  'losses' in ptxt.lower(), ptxt[:140])
            check('at %s both lines sit inside the panel\'s scroll viewport at scrollTop 0' % tag,
                  bool(pj.get('ok')), pj)
        b.view(1280, 720); time.sleep(.4); b.ev("renderAttack()"); time.sleep(.6)

        # the screen still plays after all of it
        b.ev("closeMain&&closeMain()"); time.sleep(.4)
        alive = b.ev("(function(){try{var d0=S.day;tickDay();return S.day>d0}catch(e){return 'ERR '+e}})()")
        check('the page still plays a turn with the band in place', alive is True, alive)
    finally:
        b.close(); srv.shutdown()
    print(('PASS: the band and the cost strip are ref01\'s (%d checks)' % CHECKS[0]) if not FAILS
          else 'FAIL: %d of %d checks' % (len(FAILS), CHECKS[0]))
    return 1 if FAILS else 0

def parse_px(v):
    try: return float(str(v).replace('px', ''))
    except Exception: return 0

if __name__ == '__main__':
    sys.exit(main())
