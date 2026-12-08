# The teal back control on the map chrome.
#
# ref02 and ref11 both show it, in the same place and at the same size: a 58 x 66 dark plate at design
# 1094,139 carrying a 50 circle with a pale left arrow, face #3B8278 with a highlight, arrow #CFEEE9, plate
# #372833 with a lighter rim. It sits on the chrome and floats above the open panel's cream right border, and
# it is there only while a panel is open. Pressing it takes the same path as the dialog's own X, so there is
# one back behaviour and not two. Below 700 design px the frames show nothing and the old chrome is untouched.
# Run: python3 tests/back_chip.py [--game PATH] [--base PATH]
import sys, os, time, json, argparse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ap = argparse.ArgumentParser()
ap.add_argument('--game', default=os.environ.get('GAME', os.path.join(HERE, 'index.html')))
ap.add_argument('--base', default=os.environ.get('BASE', '/tmp/base0'))
ap.add_argument('--shots', default='')
ap.add_argument('--screens', action='store_true', help='run only the six screen cases')
a = ap.parse_args()
GAME, BASE = os.path.abspath(a.game), os.path.abspath(a.base)
BOOT = ("(function(){S.name='T';S.pick=false;beginGame('EGY');closeModal();var s=document.getElementById('start');if(s)s.style.display='none';"
        "try{P3.st().tut={i:0,done:1}}catch(e){}S.hoff=1;S.speed=0;S.day=150;document.body.classList.remove('mopen');return 1})()")
GEO = r"""
(function(){function R(e){if(!e)return null;var r=e.getBoundingClientRect();return [Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height)]}
/* the screen's own dialog, whatever its class: the Army screen is .dlg.armydlg, the cabinet .dlg.mdl.cabdlg */
var c=document.getElementById('bkchip'),f=c?c.querySelector('.bkface'):null;var dl=[].slice.call(document.querySelectorAll('.dlg')).filter(function(e){var r=e.getBoundingClientRect();return r.width>0&&r.height>0})[0]||null;
return JSON.stringify({chip:R(c),face:R(f),on:c?c.classList.contains('on'):null,panel:R(dl),
 chrome:[R(document.querySelector('#bl')),R(document.querySelector('#nav')),R(document.querySelector('#br')),R(document.querySelector('#hudl')),R(document.querySelector('#hudr')),R(document.querySelector('#top'))]})})()
"""
fails = []
def ck(name, ok, got=''):
    print(('PASS ' if ok else 'FAIL ') + name + ('' if ok else '  got: ' + str(got)))
    if not ok: fails.append(name)
total = 0
for (W, H) in ([] if a.screens else [(1280, 720), (1600, 720)]):
    k = W / 1280.0
    b = B(W, H, 1)
    try:
        b.go('file://%s' % GAME, 8); time.sleep(1.4)
        b.ev(BOOT); time.sleep(0.8)
        tag = '%dx%d' % (W, H)
        c = json.loads(b.ev(GEO) or '{}')
        ck(tag + ': no chip while no panel is open', c.get('on') is False and c.get('chip') == [0, 0, 0, 0], [c.get('on'), c.get('chip')])
        b.ev("(function(){openCabinet16();return 1})()"); time.sleep(0.9)
        d = json.loads(b.ev(GEO) or '{}')
        ch = [v / k for v in d['chip']]; fa = [v / k for v in d['face']]
        ck(tag + ': the plate is 58 x 66 at design 1094,139',
           abs(ch[0] - 1094) <= 1 and abs(ch[1] - 139) <= 1 and abs(ch[2] - 58) <= 1 and abs(ch[3] - 66) <= 1, [round(v, 1) for v in ch])
        ck(tag + ': the circle is 50 across, inset 4 and 8 in the plate',
           abs(fa[0] - 1098) <= 1 and abs(fa[1] - 147) <= 1 and abs(fa[2] - 50) <= 1 and abs(fa[3] - 50) <= 1, [round(v, 1) for v in fa])
        ck(tag + ': it straddles the panel edge the way the frame does', ch[0] <= 1097 <= ch[0] + ch[2], [ch[0], ch[0] + ch[2]])
        ck(tag + ': the chip is drawn above the panel', int(b.ev("(function(){var c=document.getElementById('bkchip'),d=document.querySelector('.dlg.mdl');if(!c||!d)return -1;var z=parseInt(getComputedStyle(c).zIndex)||0,zd=parseInt(getComputedStyle(d).zIndex)||0;return z-zd})()")) > 0, 'z delta')
        if a.shots: b.shot('back_chip_%dx%d' % (W, H))
        b.ev("(function(){backOne();return 1})()"); time.sleep(0.7)
        e = json.loads(b.ev(GEO) or '{}')
        ck(tag + ': the same back path the X uses closes the panel and the chip', e.get('panel') is None and e.get('on') is False, [e.get('panel'), e.get('on')])
        # the case the integrator's harnesses disagreed on: a screen closed by taking its dialog node away
        # leaves the layer that held it full of the screen that is no longer there. The chip follows what the
        # player can see, so it goes off with the dialog, not with the container's leftover markup.
        b.ev("(function(){openCabinet16();return 1})()"); time.sleep(0.8)
        cut = b.ev('(function(){var ds=[].slice.call(document.querySelectorAll(".dlg.mdl")).filter(function(e){return e.getBoundingClientRect().width>0});'
                   'var d=ds[0];if(!d||!d.parentNode)return "nodlg";var p=d.parentNode;p.removeChild(d);'
                   'var x=document.createElement("div");x.className="panel";x.style.cssText="width:120px;height:120px";p.appendChild(x);'
                   'return "cut "+(document.getElementById("f1").innerHTML.length+document.getElementById("f2").innerHTML.length)})()')
        time.sleep(0.7)
        f = json.loads(b.ev(GEO) or '{}')
        ck(tag + ': a dialog taken away leaves no chip, whatever the layer still holds', f.get('on') is False and f.get('panel') is None,
           [f.get('on'), f.get('panel'), cut])
        b.ev("(function(){openCabinet16();return 1})()"); time.sleep(0.8)
        g = json.loads(b.ev(GEO) or '{}')
        ck(tag + ': and the chip comes back for the next screen that opens', g.get('on') is True and g.get('panel') is not None,
           [g.get('on'), g.get('panel')])
        b.ev("(function(){backOne();return 1})()"); time.sleep(0.6)
        total += 7
    finally:
        b.close()

if not a.screens:
  pass
# the chrome as it is at 390x844 on the shipped base 04abc9d6, recorded so the gate runs anywhere
BASE_CHROME = [[6, 733, 130, 105], [43, 674, 305, 52], [276, 779, 103, 59], [6, 86, 34, 34], [350, 232, 34, 393], [0, 0, 390, 60]]
BASE_PANEL = [72, 30, 247, 640]

def chrome(root):
    b = B(390, 844, 1)
    try:
        b.go('file://%s' % (os.path.join(root, 'index.html') if os.path.isdir(root) else root), 8); time.sleep(1.4)
        b.ev(BOOT); time.sleep(0.8)
        r = json.loads(b.ev(GEO) or '{}')
        b.ev("(function(){openCabinet16();return 1})()"); time.sleep(0.8)
        r2 = json.loads(b.ev(GEO) or '{}')
        return r, r2
    finally:
        b.close()

nb, no = chrome(GAME)
ck('390x844: the chip is not drawn', nb.get('on') is False and nb.get('chip') == [0, 0, 0, 0], [nb.get('on'), nb.get('chip')])
ck('390x844: the chrome is the shipped chrome, panel closed', nb.get('chrome') == BASE_CHROME, [nb.get('chrome'), BASE_CHROME])
ck('390x844: the chrome is the shipped chrome, panel open', no.get('chrome') == BASE_CHROME, [no.get('chrome'), BASE_CHROME])
ck('390x844: the panel is the shipped box', no.get('panel') == BASE_PANEL, [no.get('panel'), BASE_PANEL])
if os.path.isdir(BASE):
    bb, bo = chrome(BASE)
    ck('390x844: and the shipped build measures those same numbers', bb.get('chrome') == BASE_CHROME and bo.get('panel') == BASE_PANEL, [bb.get('chrome'), bo.get('panel')])
    total += 1
else:
    print('SKIP 390x844: no base tree at %s, using the recorded chrome' % BASE)
total += 4
# The chip belongs to the panels that declare the marker. Each screen gets its own page load, and before the
# chip is read the gate asserts that the screen's own dialog is actually there and visible: a "chip off" that
# means "the screen never opened" is a false green, and it is how two harnesses measured the same four screens
# and got opposite answers. Frames: ref02 and ref11 the Army screen with the chip, ref27 the cabinet with it,
# ref29 the laws tab with it; ref03 the country sheet without, ref14 the trade dialog, ref18 the resources panel.
def screen_state(js):
    b = B(1280, 720, 1)
    try:
        b.go('file://%s' % GAME, 8); time.sleep(1.4)
        b.ev(BOOT); time.sleep(0.8)
        b.ev("(function(){try{%s}catch(e){return 'ERR '+e}return 1})()" % js); time.sleep(0.9)
        return json.loads(b.ev(GEO) or '{}')
    finally:
        b.close()

for name, js, want in [('the Army screen (ref02, ref11)', "openArmy()", True),
                       ('the cabinet (ref27)', "openCabinet16()", True),
                       ('the country sheet (ref03)', "SH.iso='CAN';openCountry34(0)", False),
                       ('the trade dialog (ref14)', "openTrade()", False),
                       ('the resources panel (ref18)', "openRes(1)", False),
                       ('a modal prompt', "openMail()", False)]:
    d = screen_state(js)
    pre = d.get('panel') is not None
    ck(name + ': its dialog is open before the chip is read', pre, d.get('panel'))
    ck(name + ': the chip is ' + ('on' if want else 'off'), pre and d.get('on') is want, [d.get('on'), d.get('panel')])
    total += 2
print('\nback_chip: %d checks, %d passed, %d failed' % (total, total - len(fails), len(fails)))
sys.exit(1 if fails else 0)
