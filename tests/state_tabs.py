"""Gate: every one of the fourteen State affairs tabs is inside the window and swaps the panel to its
own section, at 800x720, 1280x720 and 1500x812.

The failure this exists for (build 20261208020000): the tab strip was a single non-wrapping flex row
(html body .dlg.natdlg .ntabs{flex-wrap:nowrap!important;overflow-x:auto!important} in kit60.css), so
at 800x720 the fourteen tabs laid out 817px wide inside a 498px strip. .dlg{overflow-x:hidden} clipped
them at x653 and Deputy, Cabinet, Laws, Sea, Aid and Book sat at x654-944 with no hit target.

Each tab is pressed with a real mouse press at its centre, not .click(), because a synthetic click
fires the handler whether or not the control can be reached. A press counts only when the panel that
comes back is the section the tab names: S.ntab, the section's own marker line, and the .nt.on
highlight must all agree with the label that was pressed.

Run: python3 tests/state_tabs.py                      (this tree)
     ROOT=/path/to/tree python3 tests/state_tabs.py   (another tree, for the before/after check)
"""
import os, sys, json, time, functools, http.server, threading
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B

ROOT = os.environ.get('ROOT') or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRV = int(os.environ.get('SRVPORT', '10491'))
fails, passes = [], []

BOOT = ("(function(){S.name='T';S.pick=false;beginGame('EGY');closeModal();"
        "var s=document.getElementById('start');if(s)s.style.display='none';"
        "var m=document.getElementById('menu60');if(m)m.style.display='none';"
        "try{P3.st().tut={i:0,done:1}}catch(e){}S.hoff=1;S.speed=0;S.day=150;return 1})()")

# label -> (tab key, a line only that section prints), in the order NTABS builds them:
# extras.js pushes eight, core3.js pushes Deputy, core7.js pushes Cabinet, Laws, Sea, Aid and Book.
TABS = [
    ('Budget',     'bud',  'Tax collected per day'),
    ('Bank',       'bank', 'Price level (trade costs)'),
    ('Election',   'elec', 'Next election in'),
    ('Spies',      'spy',  'Spy network level'),
    ('Refugees',   'ref',  'Refugees in your country'),
    ('UN',         'un',   'Sanctions on you'),
    ('Crises',     'cri',  'Emergency fund relief'),
    ('Underworld', 'bm',   'Black market stock deals'),
    ('Deputy',     'vice', 'Your deputy'),
    ('Cabinet',    'cab',  'Secret reports'),
    ('Laws',       'law',  'Reforms (one at a time, 30 days)'),
    ('Sea',        'mil',  'Sea lanes'),
    ('Aid',        'aid',  'Give help'),
    ('Book',       'hist', 'History book'),
]
SIZES = [(800, 720), (1280, 720), (1500, 812)]


def check(name, ok, detail=''):
    (passes if ok else fails).append(name)
    print(('PASS ' if ok else 'FAIL ') + name + (' :: ' + str(detail) if detail else ''))


def main():
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', SRV), h)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    url = 'http://127.0.0.1:%d/index.html' % SRV
    try:
        for (w, hh) in SIZES:
            tag = '%dx%d' % (w, hh)
            b = B(w, hh, 1)
            try:
                b.go(url, 8)
                time.sleep(1.5)
                b.ev(BOOT)
                time.sleep(1.2)

                def press(x, y):
                    b.cmd('Input.dispatchMouseEvent', type='mouseMoved', x=x, y=y, button='none')
                    b.cmd('Input.dispatchMouseEvent', type='mousePressed', x=x, y=y, button='left', clickCount=1)
                    b.cmd('Input.dispatchMouseEvent', type='mouseReleased', x=x, y=y, button='left', clickCount=1)
                    time.sleep(.55)

                def open_at(key):
                    b.ev("(function(){try{closeModal();closeMain();openNation('%s');return 1}catch(e){return 'ERR '+e}})()" % key)
                    time.sleep(.7)

                # the panel is opened from the bottom-bar star, as a player opens it: press it on the
                # plain game screen, where the main nav (not the panel's own group) is showing
                b.ev("(function(){try{closeModal();closeMain();return 1}catch(e){}})()")
                time.sleep(.5)
                star = json.loads(b.ev(
                    "(function(){var n=[].slice.call(document.querySelectorAll('#nav *[onclick]'))"
                    ".filter(function(e){return /openNation/.test(e.getAttribute('onclick')||'')})[0];"
                    "if(!n)return JSON.stringify({none:1});var r=n.getBoundingClientRect();"
                    "return JSON.stringify({x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2),on:n.getAttribute('onclick')})})()"))
                if not star.get('none'):
                    press(star['x'], star['y'])
                    title = b.ev("(function(){var d=document.querySelector('.dlg');return d?((d.querySelector('.bn span')||{}).textContent||'?'):'none'})()")
                    check('%s the bottom-bar control opens State affairs (%s)' % (tag, star.get('on')), title == 'State affairs', title)
                else:
                    check('%s the bottom-bar control opens State affairs' % tag, False, 'no nav control calls openNation')

                labels = json.loads(b.ev("(function(){return JSON.stringify([].slice.call(document.querySelectorAll('.dlg .ntabs .nt')).map(function(e){return e.textContent.trim()}))})()"))
                check('%s the strip carries fourteen tabs' % tag, labels == [t[0] for t in TABS], labels)

                for (label, key, marker) in TABS:
                    prior = 'bank' if key != 'bank' else 'bud'
                    open_at(prior)
                    probe = json.loads(b.ev(
                        "(function(){var d=document.querySelector('.dlg');var t=[].slice.call(d.querySelectorAll('.ntabs .nt'))"
                        ".filter(function(e){return e.textContent.trim()==='%s'})[0];if(!t)return JSON.stringify({none:1});"
                        "var q=t.getBoundingClientRect(),w=d.getBoundingClientRect();"
                        "var cx=Math.round((q.left+q.right)/2),cy=Math.round((q.top+q.bottom)/2);"
                        "var el=document.elementFromPoint(cx,cy);"
                        "return JSON.stringify({x:cx,y:cy,tab:[q.left,q.top,q.right,q.bottom],win:[w.left,w.top,w.right,w.bottom],"
                        "inside:(q.left>=w.left-.5&&q.right<=w.right+.5&&q.top>=w.top-.5&&q.bottom<=w.bottom+.5),"
                        "hit:!!(el&&(el===t||t.contains(el))),onclick:t.getAttribute('onclick')})})()" % label))
                    if probe.get('none'):
                        check('%s %s: tab is present' % (tag, label), False, 'missing')
                        continue
                    press(probe['x'], probe['y'])
                    got = json.loads(b.ev(
                        "(function(){var d=document.querySelector('.dlg');if(!d)return JSON.stringify({dlg:'none'});"
                        "var body=d.querySelector('.sbody');var on=d.querySelector('.ntabs .nt.on');"
                        "return JSON.stringify({ntab:(typeof S!=='undefined'?S.ntab:null),"
                        "on:on?on.textContent.trim():null,"
                        "marker:!!body&&body.textContent.indexOf('%s')>=0})})()" % marker.replace("'", "\\'")))
                    ok = (probe['inside'] and probe['hit']
                          and got.get('ntab') == key and got.get('on') == label and got.get('marker') is True)
                    check('%s press %s -> section %s' % (tag, label, key), ok,
                          {'inside': probe['inside'], 'hit': probe['hit'], 'fired': probe.get('onclick'),
                           'ntab': got.get('ntab'), 'on': got.get('on'), 'marker': got.get('marker'),
                           'rect': [round(v) for v in probe['tab']], 'win': [round(v) for v in probe['win']]})
            finally:
                b.close()
    finally:
        srv.shutdown()
    print('\n%d passed, %d failed' % (len(passes), len(fails)))
    if fails:
        print('FAILED: ' + '; '.join(fails))
        sys.exit(1)


main()
