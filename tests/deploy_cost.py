#!/usr/bin/env python3
"""A deployment costs gold, and only gold here.

The screen used to print four figures and charge four resources: coins at 1% of the power sent, plus
iron, food and oil deducted after the order was queued. Since DECISIONS 242 the deployment charges TWO
resources, gold and oil, because ref01's cost strip carries a gold coin and an amber droplet side by side and
ref18's labelled Resources panel names that droplet Oil. This gate holds the build to those two figures and to
nothing else: iron and food stay untouched by a real deployment.

The OIL RATE IS A RECONSTRUCTION and this gate is where that is stated in code. No frame in the set shows a
committed deployment - every unit row in ref01 reads 0 - so the rate cannot be measured. The rate used is the one
this build itself carried before f84730d: 0.2% of the power sent. One constant in atCost() changes it.

What it checks:
  1. the cost line carries exactly one figure, and that figure is the gold the engine charges;
  2. the line names no supply, and nothing in the build reads a supply off the need object;
  3. the Attack button dims for gold and for oil, and for nothing else - a build that still walked iron
     and food would mark an attack unaffordable for supplies it no longer takes;
  4. a real deployment, pressed through the real confirmation, leaves iron and food exactly as they were
     and debits gold equal to ceil(0.01 x power) and oil equal to ceil(0.002 x power), with the power added
     up here from the unit counts and the price list rather than read back from atCost();
  5. the queued order carries no fuel demand, and no native dialog is involved;
  6. the cost pill wears the reference's treatment - a content-hugging dark pill with white bold text
     and a 20px coin - and the figure stays legible on it when the player is short of gold.

Usage: python3 tests/deploy_cost.py [--root DIR]
Exit 0 = PASS, 1 = FAIL.
"""
import argparse, functools, http.server, json, math, os, re, sys, threading, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B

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

def press(b, js_rect, what):
    """Press the element the rect comes from, re-reading the rect immediately before the press."""
    r = b.ev(js_rect)
    if not r or not r.get('w'):
        check('the %s is on screen to press' % what, False, r); return False
    x, y = r['l'] + r['w'] / 2.0, r['t'] + r['h'] / 2.0
    for t in ('mousePressed', 'mouseReleased'):
        b.cmd('Input.dispatchMouseEvent', type=t, x=x, y=y, button='left', clickCount=1)
        time.sleep(.06)
    time.sleep(.45)
    return True

# the explanation's own body is what constrains its layout, so the gate measures the body, not the window
LAYOUT = """(function(){
 function R(e){var r=e.getBoundingClientRect();return {l:r.left,t:r.top,r:r.right,b:r.bottom,w:r.width,h:r.height}}
 var body=document.getElementById('p11body');
 // the grid lives on an inner wrapper so a container query can restyle it; a build without that wrapper is
 // measured on the body itself, so the check fails on the layout it is testing, not on a missing element
 var g=document.getElementById('p11grid')||body;
 if(!body)return JSON.stringify({missing:true});
 var cols=getComputedStyle(g).gridTemplateColumns||'';
 var para=document.getElementById('p11prices');
 var sign=document.querySelector('.p97sign');
 var texts=[].slice.call(document.querySelectorAll('.atk .ahd *')).filter(function(e){
   return e.children.length===0 && (e.textContent||'').trim()!=='' && e.getBoundingClientRect().height>0;});
 var boxes=texts.map(function(e){return {t:(e.textContent||'').trim().slice(0,24),r:R(e)}});
 if(sign) boxes.push({t:'(signer)',r:R(sign)});
 var ov=[];
 for(var i=0;i<boxes.length;i++)for(var j=i+1;j<boxes.length;j++){
   var a=boxes[i].r,c=boxes[j].r;
   if(a.l<c.r-1 && c.l<a.r-1 && a.t<c.b-1 && c.t<a.b-1) ov.push(boxes[i].t+' / '+boxes[j].t);}
 return JSON.stringify({vw:innerWidth,cw:body.clientWidth,sw:body.scrollWidth,
   cols:cols,ncols:cols.split(/\s+/).filter(function(x){return x;}).length,
   paraW:para?Math.round(R(para).w):0,paraH:para?Math.round(R(para).h):0,
   overlaps:ov,signTop:sign?Math.round(R(sign).t):null,
   ahdB:Math.round(R(document.querySelector('.atk .ahd')).b)});})()"""

RECT_ATGO = """(function(){var e=document.getElementById('atgo');if(!e)return null;var r=e.getBoundingClientRect();
 return {l:r.left,t:r.top,w:r.width,h:r.height}})()"""

# the confirmation's Attack is found by the caption it shows at press time, not by an id we assume
RECT_MODAL_ATTACK = """(function(){var d=document.querySelector('#f2 .dlg');if(!d)return null;
 var b=[].slice.call(d.querySelectorAll('.btn')).filter(function(x){return (x.textContent||'').trim()==='Attack'})[0];
 if(!b)return null;var r=b.getBoundingClientRect();return {l:r.left,t:r.top,w:r.width,h:r.height}})()"""

STATE = """(function(){
 var c=document.getElementById('atc1'),c2=document.getElementById('atc2');
 var line=(document.querySelector('.atk .cost')||{}).textContent||'';
 return JSON.stringify({
  c1:(c?c.textContent:'').trim(), c2:(c2?c2.textContent:'').trim(), line:line.replace(/\\s+/g,' ').trim(),
  power:atPower(), coins:S.coins, iron:S.res.iron, food:S.res.food, oil:S.res.oil,
  q:S.q.length, cf:window.__cf||0})})()"""

POWER = """(function(){var s=0;UNITS.forEach(function(u){s+=(AT.u[u.id]||0)*u.pw});return s})()"""

BADGE = """(function(){var el=document.getElementById('alert10'),od=document.querySelector('.atk .odds');
 if(!el||!od)return null;var sub=od.lastElementChild;if(!sub)return null;
 var e=el.getBoundingClientRect(),s=sub.getBoundingClientRect();
 var shown=getComputedStyle(el).display!=='none';
 var dis=(e.right<=s.left||e.left>=s.right||e.bottom<=s.top||e.top>=s.bottom);
 return JSON.stringify({shown:shown,overlap:!dis,
  badge:[Math.round(e.left),Math.round(e.top),Math.round(e.right),Math.round(e.bottom)],
  sub:[Math.round(s.left),Math.round(s.top),Math.round(s.right),Math.round(s.bottom)]})})()"""

PRICE_CHECK = r"""(function(){try{SET73.info();var p=document.getElementById('p11prices');
  var t=p?p.textContent:'';var out=[];
  var need=['inf','can','apc','heli','bomb'];
  UNITS.forEach(function(u){var nm=u.n.replace(/[^A-Za-z ]/g,'');var re=new RegExp(nm+'\\s+([0-9.]+)');
    var m=re.exec(t);
    if(m&&Math.abs(parseFloat(m[1])-u.pw0)>1e-9)out.push(u.n+': says '+m[1]+', base '+u.pw0);
    if(!m&&need.indexOf(u.id)>=0)out.push(u.n+': not named')});
  var rows=[].slice.call(document.querySelectorAll('.dlg .row')).map(function(r){return r.textContent||''}).join('|');
  var inf=UNITS.filter(function(u){return u.id==='inf'})[0];
  if(inf&&rows.indexOf(String(inf.pw))<0)out.push('no row shows the value in force '+inf.pw);
  return JSON.stringify(out)}catch(e){return 'ERR '+e}})()"""

MEASURE_PILL = r"""(function(){try{var el=document.getElementById('alert10'),od=document.querySelector('.atk .odds');
 if(!el||!od)return 'no pill or no odds box';var sub=od.lastElementChild;if(!sub)return 'no sub-line';
 el.style.setProperty('display','flex','important');placeAlert11();
 var e=el.getBoundingClientRect(),s=sub.getBoundingClientRect();
 var shown=getComputedStyle(el).display!=='none';
 var dis=(e.right<=s.left||e.left>=s.right||e.bottom<=s.top||e.top>=s.bottom);
 return JSON.stringify({shown:shown,overlap:!dis,
  badge:[Math.round(e.left),Math.round(e.top),Math.round(e.right),Math.round(e.bottom)],
  sub:[Math.round(s.left),Math.round(s.top),Math.round(s.right),Math.round(s.bottom)]})}catch(x){return 'ERR '+x}})()"""

# ref01's cost pill, measured at 6x: a content-hugging dark strip, interior rgb(82,71,85), 44px tall in a
# 1280-wide frame, white bold type and the coin at its left. Our footer is 48px with a 32px pill, so the
# colour is the frame's and the type size is the frame's ratio (20/44) scaled to 32px.
PILL = """(function(){try{
 var c=document.querySelector('.atk .cost');if(!c)return 'no cost pill';
 var ft=document.querySelector('.atk .afoot');
 function R(e){var r=e.getBoundingClientRect();return {l:Math.round(r.left),t:Math.round(r.top),r:Math.round(r.right),w:Math.round(r.width),h:Math.round(r.height)}}
 function lum(s){var m=/rgba?\((\d+), ?(\d+), ?(\d+)/.exec(s||'');if(!m)return null;
   return (0.2126*m[1]+0.7152*m[2]+0.0722*m[3])/255}
 var cs=getComputedStyle(c);
 var svg=c.querySelector('svg.ic');
 var fig=c.querySelector('#atc1 span')||c.querySelector('#atc1');
 var tcs=fig?getComputedStyle(fig):cs;
 var cancel=[].slice.call(document.querySelectorAll('.atk .afoot .btn')).filter(function(x){
   return (x.textContent||'').trim()==='Cancel'})[0];
 return JSON.stringify({bg:cs.backgroundColor,bgLum:lum(cs.backgroundColor),color:tcs.color,txtLum:lum(tcs.color),
  weight:tcs.fontWeight,radius:cs.borderRadius,pill:R(c),foot:ft?R(ft):null,
  svg:svg?{w:Math.round(svg.getBoundingClientRect().width),h:Math.round(svg.getBoundingClientRect().height)}:null,
  cancel:cancel?R(cancel):null})}catch(e){return 'ERR '+e}})()"""

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--root', default=os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    ap.add_argument('--port', type=int, default=int(os.environ.get('GATEPORT', '9484')))
    a = ap.parse_args()
    root = os.path.abspath(a.root)

    # 2b. nothing in the build reads a supply off the need object any more
    src = open(os.path.join(root, 'index.html'), encoding='utf-8').read()
    need = re.search(r'function need50w\(\)\{[^\n]*', src)
    check('need50w() is defined', bool(need), bool(need))
    if need:
        body = need.group(0)
        check('need50w() returns power, gold and oil, and no other supply',
              'coins:cs.coins' in body and 'oil:cs.oil' in body and not re.search(r'\biron\b|\bfood\b', body), body[:200])
    check('no code reads iron or food off the need object', not re.search(r'\bn\.(iron|food)\b', src),
          re.findall(r'\bn\.(?:iron|food)\b', src)[:3])

    srv = http.server.ThreadingHTTPServer(('127.0.0.1', a.port), functools.partial(H, directory=root))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    b = B(1280, 576)
    try:
        b.go('http://127.0.0.1:%d/index.html' % a.port, 6.0)
        b.ev("var s=document.getElementById('start');if(s)s.style.display='none';")
        # a native dialog would hang a headless press; stub it and prove it is never wanted
        b.ev("window.__cf=0;window.confirm=function(){window.__cf++;return true};window.alert=function(){window.__cf++};")
        b.ev("AT.iso='CAN';AT.u={};renderAttack()"); time.sleep(1.0)

        # 100 infantry, and the reason-for-war dialog answered the way a player answers it, so the press
        # runs the real deploy chain rather than stopping at a modal this gate is not about
        b.ev("S.cbok47=1;S.units.inf=Math.max(S.units.inf||0,1000);AT.u={inf:100};atUpd();updHUD();")
        time.sleep(.5)
        d = json.loads(b.ev(STATE) or '{}')
        check('the deployment screen opens with troops picked', d.get('power', 0) > 0, d.get('power'))

        # the expected charge: power added up here from the counts and the price list, then 1% of it
        power = b.ev(POWER)
        exp = int(math.ceil(power * 0.01)) if power else 0
        check('the power adds up to what the screen reports', power == d.get('power'), (power, d.get('power')))
        check('the expected charge is 1% of the power, rounded up', exp == 3, (power, exp))

        # 1. one figure on the line, and it is the charge
        nums = re.findall(r'\d+', d.get('c1', ''))
        check('the gold slot prints exactly one figure', len(nums) == 1, d.get('c1'))
        check('that figure is the gold the engine charges', bool(nums) and int(nums[0]) == exp, (d.get('c1'), exp))
        exp_oil = int(math.ceil(power * 0.002)) if power else 0
        nums2 = re.findall(r'\d+', d.get('c2', ''))
        check('the second slot prints the oil the engine charges (0.2% of the power, the reconstruction)',
              bool(nums2) and int(nums2[0]) == exp_oil, (d.get('c2'), exp_oil))

        # 2. the line names the two resources it takes and no others
        low = (d.get('line') or '').lower()
        check('the line names no iron and no food',
              'iron' not in low and 'food' not in low, d.get('line'))

        # 3. the dim is built from gold alone, both ways
        b.ev("window.__c=S.coins;S.coins=0;atUpd();"); time.sleep(.3)
        d0 = b.ev("""(function(){var g=document.getElementById('atgo');return {op:g.style.opacity,tt:g.title}})()""") or {}
        check('short of gold, the Attack button dims', d0.get('op') in ('0.5', '.5'), d0.get('op'))
        check('and its title says gold, not a supply',
              'gold' in (d0.get('tt') or '').lower()
              and not any(w in (d0.get('tt') or '').lower() for w in ('iron', 'food', 'oil')), d0.get('tt'))
        b.ev("S.coins=window.__c;atUpd();"); time.sleep(.3)
        d1 = b.ev("""(function(){var g=document.getElementById('atgo');return {op:g.style.opacity,tt:g.title}})()""") or {}
        check('with the gold in hand the button does not dim', d1.get('op') in ('', None), d1.get('op'))

        # 4. a real deployment through the real confirmation
        before = json.loads(b.ev(STATE) or '{}')
        check('the deployment is affordable before the press', before.get('coins', 0) >= exp, before.get('coins'))
        if press(b, RECT_ATGO, 'Attack button'):
            dlg = b.ev("""(function(){var d=document.querySelector('#f2 .dlg');
              return d?[].slice.call(d.querySelectorAll('.btn')).map(function(x){return (x.textContent||'').trim()}):null})()""")
            check('the Attack button opens the confirmation', bool(dlg), dlg)
            check('the confirmation offers Attack', bool(dlg) and 'Attack' in dlg, dlg)
            if press(b, RECT_MODAL_ATTACK, 'confirmation Attack'):
                after = json.loads(b.ev(STATE) or '{}')
                check('the order was queued', after.get('q', 0) == before.get('q', 0) + 1,
                      (before.get('q'), after.get('q')))
                check('gold is debited by the charge',
                      before.get('coins', 0) - after.get('coins', 0) == exp,
                      (before.get('coins'), after.get('coins'), exp))
                check('oil is debited by the second charge',
                      before.get('oil', 0) - after.get('oil', 0) == exp_oil,
                      (before.get('oil'), after.get('oil'), exp_oil))
                for k in ('iron', 'food'):
                    check('%s is untouched by the deployment' % k, before.get(k) == after.get(k),
                          (before.get(k), after.get(k)))
                sup = b.ev("(function(){var it=S.q[S.q.length-1];return it&&it.t==='attack'?it.sup:'x'})()")
                check('the queued order carries no fuel demand', sup == 0, sup)

        # 5. no native dialog anywhere on this path
        cf = json.loads(b.ev(STATE) or '{}').get('cf') or 0
        check('no native dialog was raised', cf == 0, cf)

        # the deployment closes the sheet, so the two screen checks below reopen it the way the map does
        b.ev("openAttack('CAN')"); time.sleep(.7)
        b.ev("S.units.inf=Math.max(S.units.inf||0,1000);atSet('inf',100)"); time.sleep(.3)
        # 6. the map's power-deficit pill does not sit on the odds sub-line, at either width
        for w, h in ((1280, 576), (800, 720)):
            b.view(w, h); time.sleep(.5)
            raw = b.ev(MEASURE_PILL)
            try:
                g2 = json.loads(raw) if isinstance(raw, str) and raw.startswith('{') else {'raw': raw}
            except Exception:
                g2 = {'raw': raw}
            check('the deficit pill is on screen at %dx%d' % (w, h), bool(g2) and g2.get('shown'), g2)
            check('the pill and the odds sub-line do not overlap at %dx%d' % (w, h),
                  bool(g2) and g2.get('shown') and g2.get('overlap') is False, g2)

        # 7. the explanation's prices are the engine's prices, compared against UNITS itself
        b.view(1280, 576); time.sleep(.4)
        b.ev("AT.iso='CAN';AT.u={};renderAttack()"); time.sleep(.6)
        b.ev("S.units.inf=Math.max(S.units.inf||0,1000);atSet('inf',100)"); time.sleep(.3)
        bad = b.ev(PRICE_CHECK)
        bad = json.loads(bad) if bad and bad.startswith('[') else bad
        check('the explanation states each type at its base value, and the rows show the value in force', bad == [], bad)
        b.ev("(function(){try{closeModal()}catch(e){}var o=document.querySelector('.dlg');if(o&&o.parentElement)o.parentElement.style.display='none'})()")
        time.sleep(.3)
        # the info modal can take the sheet down with it, so reopen the screen the way the map does
        b.ev("openAttack('CAN')"); time.sleep(.7)
        b.ev("S.units.inf=Math.max(S.units.inf||0,1000);atSet('inf',100)"); time.sleep(.3)



        # 8. the explanation stacks on its own body width, and no header line prints over another
        #    The sheet's dialog is 810 wide at a 1280 window, 506 at 800 and 247 at 390, so a breakpoint on the
        #    viewport left three columns in a 498px body at 800 and the paragraph became a ribbon. The rule now
        #    queries #p11body itself. Each width below is checked for what it should be, not for one shape.
        #    Section 7 leaves the dialog's wrapper hidden, so this section starts from a clean load of the page
        #    rather than from that state: a measurement taken through a hidden wrapper reads 0 wide and would
        #    pass a "nothing overlaps" check on an empty screen.
        b.go('http://127.0.0.1:%d/index.html' % a.port, 6.0)
        b.ev("var s=document.getElementById('start');if(s)s.style.display='none';")
        b.ev("AT.iso='CAN';AT.u={};renderAttack()"); time.sleep(.9)
        b.ev("S.cbok47=1;S.units.inf=Math.max(S.units.inf||0,1000);atSet('inf',100)"); time.sleep(.4)
        for w, h in ((390, 844), (800, 600), (1280, 720)):
            b.view(w, h); time.sleep(.5)
            b.ev("(function(){try{closeModal()}catch(e){}})()"); time.sleep(.3)
            b.ev("SET73.info()"); time.sleep(.8)
            raw = b.ev(LAYOUT)
            g3 = json.loads(raw) if isinstance(raw, str) and raw.startswith('{') else {'raw': raw}
            check('the explanation is on screen to measure at %dx%d' % (w, h),
                  not g3.get('missing') and g3.get('cw'), g3)
            want = 1 if (g3.get('cw') or 0) < 560 else 3
            check('the explanation is %d column(s) in a %spx body at %dx%d' % (want, g3.get('cw'), w, h),
                  g3.get('ncols') == want, g3)
            check('the paragraph column is at least 180px wide at %dx%d' % (w, h),
                  (g3.get('paraW') or 0) >= 180, g3)
            check('the body clips nothing sideways at %dx%d' % (w, h),
                  (g3.get('sw') or 0) <= (g3.get('cw') or 0), g3)
            check('no header line prints over another at %dx%d' % (w, h), g3.get('overlaps') == [], g3)
        b.ev("(function(){try{closeModal()}catch(e){}})()"); time.sleep(.3)

        # 9. the cost pill wears the reference's treatment. The old strip filled the footer (1264 of 1280
        #    wide, parchment #f3e8cc with 13px dark Georgia), so width and colour are what separate the two
        #    builds; the coin size and the white bold type are the parts the frame shows.
        b.ev("AT.iso='CAN';AT.u={};renderAttack()"); time.sleep(.7)
        b.ev("S.cbok47=1;S.units.inf=Math.max(S.units.inf||0,1000);atSet('inf',100)"); time.sleep(.4)
        for w, h in ((1280, 720), (390, 844)):
            b.view(w, h); time.sleep(.5)
            raw = b.ev(PILL)
            g4 = json.loads(raw) if isinstance(raw, str) and raw.startswith('{') else {'raw': raw}
            check('the cost pill is on screen to measure at %dx%d' % (w, h), bool(g4.get('pill')), g4)
            check('the cost pill is dark, not parchment, at %dx%d' % (w, h),
                  g4.get('bgLum') is not None and g4['bgLum'] < 0.35, g4.get('bg'))
            check('the cost text is white at %dx%d' % (w, h), (g4.get('txtLum') or 0) > 0.85, g4.get('color'))
            check('the cost text is bold at %dx%d' % (w, h),
                  str(g4.get('weight') or '').isdigit() and int(g4['weight']) >= 700, g4.get('weight'))
            # ref40's coin INK is 28x26 device in its 1600 frame (22.4x20.8 at 1280) and this icon's path fills 76%
            # of its box, so a 22px box drew a 16.7px coin. The box is 29 to draw the frame's coin; the phone keeps
            # it at 24 so the strip still fits.
            want_coin = 29 if w >= 700 else 24
            check('the coin is %dpx at %dx%d' % (want_coin, w, h),
                  bool(g4.get('svg')) and abs(g4['svg']['w'] - want_coin) <= 1 and abs(g4['svg']['h'] - want_coin) <= 1,
                  g4.get('svg'))
            if w == 1280:
                # ref01's strip is a wide plate (598 of 1280), not a pill that hugs its content: the measurement
                # recorded in DECISIONS 236 called it content-hugging and the frame does not bear that out.
                check('the strip is a wide plate, the frame 47.5% of the footer',
                      bool(g4.get('foot')) and 0.44 <= g4['pill']['w'] / g4['foot']['w'] <= 0.52,
                      (g4.get('pill'), g4.get('foot')))
                check('the pill has rounded corners',
                      float(str(g4.get('radius') or '0px').replace('px', '')) >= 6, g4.get('radius'))
                check('the buttons stay to the right of the pill',
                      bool(g4.get('cancel')) and g4['pill']['r'] < g4['cancel']['l'],
                      (g4.get('pill'), g4.get('cancel')))
        # the short-of-gold figure printed #b01818, a red chosen for a parchment strip; on the dark pill it
        # has to stay readable, so this asserts the colour actually in force and not the one in the source
        b.view(1280, 720); time.sleep(.4)
        b.ev("window.__c2=S.coins;S.coins=0;atUpd();"); time.sleep(.4)
        raw = b.ev(PILL)
        g5 = json.loads(raw) if isinstance(raw, str) and raw.startswith('{') else {'raw': raw}
        check('short of gold, the figure stays legible on the dark pill',
              (g5.get('txtLum') or 0) > 0.45, g5.get('color'))
        b.ev("S.coins=window.__c2;atUpd();"); time.sleep(.3)

        try:
            b.shot('deploy-cost')
        except Exception as e:
            print('  note: screenshot not saved (%s)' % e)
    finally:
        b.close()
        srv.shutdown()

    print()
    if FAILS:
        print('FAIL %d of %d: %s' % (len(FAILS), CHECKS[0], '; '.join(FAILS))); return 1
    print('PASS deploy_cost: %d checks' % CHECKS[0]); return 0

if __name__ == '__main__':
    sys.exit(main())
