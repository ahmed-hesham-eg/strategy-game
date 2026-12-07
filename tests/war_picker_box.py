"""Gate: the pick-a-country box ("Declare war on which country?", "Attack which country?") holds one
position and one height across every filter state, so the chip under the cursor is still the chip the
player aimed at.

Measured on build 20261208020000 at 800x720 before the fix: the dialog's top was y5 with the full list
(60 rows), y182 with Neighbours (7), y74 with Rivals (13) and y236 with Allies (4) - 231px between
states, because the list's own fixed height was being turned into an auto height and the centred box
grew and shrank with the filtered row count.

The picker offers three chips plus the search field, so the states checked are: no filter, Neighbours,
Rivals, Allies, and a typed search. Every state is reached with a real mouse press (or a real typed
key) and the box is read after the list has re-rendered.

Run: python3 tests/war_picker_box.py                      (this tree)
     ROOT=/path/to/tree python3 tests/war_picker_box.py   (another tree, for the before/after check)
"""
import os, sys, json, time, functools, http.server, threading
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B

ROOT = os.environ.get('ROOT') or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRV = int(os.environ.get('SRVPORT', '10493'))
fails, passes = [], []

BOOT = ("(function(){S.name='T';S.pick=false;beginGame('EGY');closeModal();"
        "var s=document.getElementById('start');if(s)s.style.display='none';"
        "var m=document.getElementById('menu60');if(m)m.style.display='none';"
        "try{P3.st().tut={i:0,done:1}}catch(e){}S.hoff=1;S.speed=0;S.day=150;return 1})()")

BOX = ("(function(){var d=document.querySelector('#f2 .dlg');if(!d)return JSON.stringify({none:1});"
       "var q=d.getBoundingClientRect();var lb=document.getElementById('pkl60');"
       "var ch=document.getElementById('pkch60');var chips={};"
       "if(ch)[].slice.call(ch.children).forEach(function(e){var r=e.getBoundingClientRect();"
       "chips[e.textContent.trim()]=[Math.round(r.left),Math.round(r.top)]});"
       "return JSON.stringify({box:[Math.round(q.left),Math.round(q.top),Math.round(q.width),Math.round(q.height)],"
       "rows:(lb?lb.querySelectorAll('.row').length:-1),chips:chips})})()")


def check(name, ok, detail=''):
    (passes if ok else fails).append(name)
    print(('PASS ' if ok else 'FAIL ') + name + (' :: ' + str(detail) if detail else ''))


def main():
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', SRV), h)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    b = B(800, 720, 1)
    try:
        b.go('http://127.0.0.1:%d/index.html' % SRV, 8)
        time.sleep(1.5)
        b.ev(BOOT)
        time.sleep(1.2)

        def press(x, y):
            b.cmd('Input.dispatchMouseEvent', type='mouseMoved', x=x, y=y, button='none')
            b.cmd('Input.dispatchMouseEvent', type='mousePressed', x=x, y=y, button='left', clickCount=1)
            b.cmd('Input.dispatchMouseEvent', type='mouseReleased', x=x, y=y, button='left', clickCount=1)
            time.sleep(.6)

        def centre(sel):
            p = b.ev("(function(){var e=%s;if(!e)return 'none';var r=e.getBoundingClientRect();"
                     "return JSON.stringify([Math.round(r.left+r.width/2),Math.round(r.top+r.height/2)])})()" % sel)
            return None if p == 'none' else json.loads(p)

        # War room -> its own Declare war button -> the state picker
        b.ev("(function(){try{closeModal();closeMain();openWar47();return 1}catch(e){return 'ERR '+e}})()")
        time.sleep(.8)
        c = centre("[].slice.call(document.querySelectorAll('#f2 .btn')).filter(function(x){return /Declare war/.test(x.textContent)})[0]")
        check('the War room offers a Declare war button', c is not None)
        if not c:
            raise SystemExit(1)
        press(c[0], c[1])
        title = b.ev("(function(){var d=document.querySelector('#f2 .dlg');return d?((d.querySelector('.bn')||{}).textContent||'?'):'none'})()")
        check('pressing it opens the state picker', title == 'Declare war on which country?', title)

        states = {}
        first = json.loads(b.ev(BOX))
        states['no filter'] = first
        labels = list(first['chips'].keys())
        check('the picker offers its filter chips', len(labels) == 3, labels)

        for lab in labels:
            xy = centre("[].slice.call(document.getElementById('pkch60').children).filter(function(e){return e.textContent.trim()==='%s'})[0]" % lab)
            press(xy[0], xy[1])
            states[lab] = json.loads(b.ev(BOX))
            # pressing the same chip again clears the filter
            xy = centre("[].slice.call(document.getElementById('pkch60').children).filter(function(e){return e.textContent.trim()==='%s'})[0]" % lab)
            press(xy[0], xy[1])

        # a typed search is the fifth filter state
        q = centre("document.getElementById('pkq60')")
        press(q[0], q[1])
        b.cmd('Input.insertText', text='a')
        time.sleep(.7)
        states['search "a"'] = json.loads(b.ev(BOX))

        names = list(states.keys())
        xs = [states[n]['box'][0] for n in names]
        ys = [states[n]['box'][1] for n in names]
        ws = [states[n]['box'][2] for n in names]
        hs = [states[n]['box'][3] for n in names]
        check('the box keeps one left edge across %d filter states' % len(names), len(set(xs)) == 1, xs)
        check('the box keeps one top edge across %d filter states' % len(names), len(set(ys)) == 1, ys)
        check('the box keeps one width across %d filter states' % len(names), len(set(ws)) == 1, ws)
        check('the box keeps one height across %d filter states' % len(names), len(set(hs)) == 1, hs)
        for lab in labels:
            pos = [states[n]['chips'].get(lab) for n in names]
            check('the %s chip stays under the cursor in every state' % lab, len(set(map(tuple, [p for p in pos if p]))) == 1, pos)

        # the chips must still filter
        rows = {n: states[n]['rows'] for n in names}
        check('the chips still filter the list', len(set(rows.values())) > 1, rows)
        check('the full list is the longest one', rows['no filter'] == max(rows.values()), rows)
    finally:
        b.close()
        srv.shutdown()
    print('\n%d passed, %d failed' % (len(passes), len(fails)))
    if fails:
        print('FAILED: ' + '; '.join(fails))
        sys.exit(1)


main()
