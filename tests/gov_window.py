"""Gate: the Government window fits the screen, at every width, with its title and close button on it.

The defect this covers: prem/look1.css scales the root by 100vw/1280 at 1281 and up, so the window's own
100vh cap is measured against an unscaled viewport and never binds. At 1600 the window was 798 CSS px,
drawn 998 device px tall in a 993 px window: the title and the close button sat off the top edge, and the
close could not be pressed.

Every step is a real mouse press on a plain load. No helper is called.

Run: python3 tests/gov_window.py                              (this tree)
     ROOT=/path/to/tree python3 tests/gov_window.py           (another tree, for the before/after check)
"""
import os, sys, json, time, functools, http.server, threading
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B

ROOT = os.environ.get('ROOT') or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = int(os.environ.get('HPORT', '10518'))  # the served port; PORT stays for chrome's debug socket
fails, passes = [], []

BOOT = ("(function(){S.name='T';S.pick=false;beginGame('USA');closeModal();"
        "var s=document.getElementById('start');if(s)s.style.display='none';"
        "var m=document.getElementById('menu60');if(m)m.style.display='none';"
        "P3.st().tut={i:0,done:1};S.hoff=1;S.speed=0;S.day=150;S.coins=500000;return 1})()")

GOV = '[onclick="openGov()"].rb22'
SIZES = [(1600, 993), (1600, 800), (1366, 768), (1920, 993)]


def check(name, ok, extra=None):
    (passes if ok else fails).append(name)
    print(('  ok   ' if ok else '  FAIL ') + name + ('' if ok or extra is None else '  <- ' + str(extra)[:400]))


def main():
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', PORT), h)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    b = B(1600, 993, 1)

    def rect(sel):
        return json.loads(b.ev(
            "(function(){var e=document.querySelector(%s);if(!e)return JSON.stringify({miss:1});"
            "var r=e.getBoundingClientRect();"
            "return JSON.stringify([Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height)])})()"
            % json.dumps(sel)))

    def press(sel, wait=.8):
        r = rect(sel)
        if isinstance(r, dict):
            return r
        x, y = r[0] + r[2] // 2, r[1] + r[3] // 2
        for t in ('mouseMoved', 'mousePressed', 'mouseReleased'):
            b.cmd('Input.dispatchMouseEvent', type=t, x=x, y=y,
                  button='left' if t != 'mouseMoved' else 'none', clickCount=1)
        time.sleep(wait)
        return r

    def maxh():
        return json.loads(b.ev(
            "(function(){var d=document.querySelector('.dlg.govdlg');if(!d)return '0';"
            "return JSON.stringify({mh:parseFloat(getComputedStyle(d).maxHeight),"
            "want:Math.round((innerHeight-66)/Math.max(1,innerWidth/1280)*10)/10})})()"))

    def geom():
        return json.loads(b.ev(
            "(function(){var d=document.querySelector('.dlg.govdlg');if(!d)return JSON.stringify({miss:1});"
            "var r=d.getBoundingClientRect(),t=d.querySelector('.bn'),x=d.querySelector('.xb');"
            "var tr=t?t.getBoundingClientRect():null,xr=x?x.getBoundingClientRect():null;"
            "var top=xr?document.elementFromPoint(Math.round((xr.left+xr.right)/2),Math.round((xr.top+xr.bottom)/2)):null;"
            "return JSON.stringify({dlg:[Math.round(r.top),Math.round(r.bottom)],"
            "titleTop:tr?Math.round(tr.top):null,titleBot:tr?Math.round(tr.bottom):null,"
            "xb:[xr?Math.round(xr.top):null,xr?Math.round(xr.bottom):null],"
            "xbHit:!!(x&&top&&(x===top||x.contains(top))),vh:innerHeight})})()"))

    try:
        b.go('http://127.0.0.1:%d/index.html' % PORT, 7)
        time.sleep(1.5)
        b.ev(BOOT)
        time.sleep(1.3)

        for w, hgt in SIZES:
            b.view(w, hgt, 1)
            time.sleep(1.1)
            tag = '%dx%d' % (w, hgt)
            press(GOV)
            g = geom()
            if g.get('miss'):
                check('%s: the Government window opens' % tag, False, g)
                continue
            check('%s: the Government window opens' % tag, True)
            check('%s: its top edge is on screen' % tag, g['dlg'][0] >= 0, g)
            check('%s: its bottom edge is on screen' % tag, g['dlg'][1] <= g['vh'], g)
            check('%s: the title is fully on screen' % tag, g['titleTop'] >= 0, g)
            check('%s: the close button is fully on screen' % tag,
                  g['xb'][0] >= 0 and g['xb'][1] <= g['vh'], g)
            check('%s: the close button is the topmost thing at its own centre' % tag, g['xbHit'], g)
            m = maxh()
            check('%s: the cap itself is measured in scaled units' % tag,
                  abs(m['mh'] - m['want']) < 2, m)
            press('.dlg.govdlg .xb')
            gone = json.loads(b.ev("JSON.stringify({d:document.querySelectorAll('.dlg.govdlg').length,"
                                   "ov:[].filter.call(document.querySelectorAll('.ov'),function(o){"
                                   "return getComputedStyle(o).display!=='none'}).length})"))
            check('%s: pressing the close button closes it' % tag, gone['d'] == 0, gone)

        bad = [x for x in b.logs if 'Error' in str(x)]
        check('no page exceptions', not bad, bad[:2])
    finally:
        b.close()
        srv.shutdown()
    print('\n%d passed, %d failed' % (len(passes), len(fails)))
    if fails:
        print('FAILED: ' + '; '.join(fails))
        return 1
    print('PASS gov_window')
    return 0


if __name__ == '__main__':
    sys.exit(main())
