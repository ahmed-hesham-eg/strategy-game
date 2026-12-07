"""Gate: every control on the served build opens what its own label says.

Four controls, each proved by a real mouse press rather than a synthetic .click():

  1. the leader portrait (top left) - opens the Menu, and never a country sheet;
  2. the Iron counter - the Resources list, scrolled to and marking Iron;
  3. the Wood counter - the Resources list, marking Wood (it used to open "Money per day");
  4. the coins counter - still "Money per day", which is where that tooltip belongs;
  5. the explain "?" in the right column - inside the window and pressable at every size tested.

Run: python3 tests/control_wiring.py            (this tree)
     ROOT=/path/to/tree python3 tests/control_wiring.py   (another tree, for the before/after check)
"""
import os, sys, json, time, functools, http.server, threading
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B

ROOT = os.environ.get('ROOT') or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = int(os.environ.get('PORT', '10481'))
fails, passes = [], []

BOOT = ("(function(){S.name='T';S.pick=false;beginGame('USA');closeModal();"
        "var s=document.getElementById('start');if(s)s.style.display='none';"
        "var m=document.getElementById('menu60');if(m)m.style.display='none';"
        "P3.st().tut={i:0,done:1};S.hoff=1;S.speed=0;S.day=150;return 1})()")


def check(name, ok, detail=''):
    (passes if ok else fails).append(name)
    print(('PASS ' if ok else 'FAIL ') + name + (' :: ' + str(detail) if detail else ''))


def main():
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', PORT), h)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    b = B(1600, 993, 1)

    def press(el_js):
        pos = b.ev("(function(){var e=%s;if(!e)return 'noel';var r=e.getBoundingClientRect();"
                   "return JSON.stringify([Math.round((r.left+r.right)/2),Math.round((r.top+r.bottom)/2)])})()" % el_js)
        if pos == 'noel':
            return 'noel'
        x, y = json.loads(pos)
        b.cmd('Input.dispatchMouseEvent', type='mouseMoved', x=x, y=y, button='none')
        b.cmd('Input.dispatchMouseEvent', type='mousePressed', x=x, y=y, button='left', clickCount=1)
        b.cmd('Input.dispatchMouseEvent', type='mouseReleased', x=x, y=y, button='left', clickCount=1)
        time.sleep(.75)
        return 'pressed'

    def title():
        return b.ev("(function(){var m=document.querySelector('.mdl,.dlg');if(!m)return 'none';"
                    "var t=m.querySelector('.bn');return (t?t.textContent.trim():'?').slice(0,60)})()")

    def clear():
        b.ev("(function(){try{closeModal()}catch(e){};"
             "document.querySelectorAll('.ov,.mdl,.dlg').forEach(function(e){e.style.display='none'});"
             "document.body.classList.remove('p3xon');return 1})()")
        time.sleep(.3)

    try:
        b.go('http://127.0.0.1:%d/index.html' % PORT, 7)
        time.sleep(1.5)
        b.ev(BOOT)
        time.sleep(1.4)

        # 1 - the leader portrait
        st = json.loads(b.ev("(function(){var a=document.getElementById('avatarw');if(!a)return JSON.stringify({none:1});"
                             "var r=a.getBoundingClientRect();var el=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);"
                             "return JSON.stringify({pe:getComputedStyle(a).pointerEvents,onclick:a.getAttribute('onclick'),"
                             "hitSelf:!!(el&&(el===a||a.contains(el)))})})()"))
        check('portrait takes its own click (not click-through to the map)', st.get('pe') != 'none' and st.get('hitSelf') is True, st)
        b.ev("(function(){window.__mapHit=0;var m=document.getElementById('map');"
             "if(m&&!m.__probe){m.__probe=1;m.addEventListener('click',function(){window.__mapHit++},true)}return 1})()")
        press("document.getElementById('avatarw')")
        t = title()
        check('portrait opens the Menu', t == 'Menu', t)
        mh = b.ev("window.__mapHit")
        check('the press never reaches the map underneath', mh == 0, mh)
        check('portrait does not open a country sheet', '·' not in str(t), t)
        body = b.ev("(function(){var m=document.querySelector('.mdl,.dlg');return m?m.textContent.indexOf('Report a problem')>=0:false})()")
        check('the Menu it opens is the real menu', body is True, body)
        clear()

        # 2 - the Iron counter
        press("document.querySelectorAll('#topin .tbl .cnt')[1]")
        t = title()
        f = b.ev("(function(){var r=document.querySelector('.rfocus');if(!r)return 'none';"
                 "var s=r.closest('.sbody');var rr=r.getBoundingClientRect(),sr=s?s.getBoundingClientRect():rr;"
                 "var lab=r.querySelector('.rll')||r.querySelector('.rl i');"
                 "return JSON.stringify({label:lab?lab.textContent.trim():null,"
                 "inView:rr.top>=sr.top-1&&rr.bottom<=sr.bottom+1})})()")
        check('Iron counter opens the Resources list', t == 'Resources', t)
        fl = json.loads(f) if f != 'none' else {'label': None, 'inView': False}
        check('Iron counter marks Iron in that list', fl.get('label') == 'Iron', fl)
        check('the marked Iron row is inside the visible list', fl.get('inView') is True, fl)
        clear()

        # 3 - the Wood counter
        press("document.querySelectorAll('#topin .tbl .cnt')[2]")
        t = title()
        f = json.loads(b.ev("(function(){var r=document.querySelector('.rfocus');if(!r)return '{\"label\":null}';"
                            "var lab=r.querySelector('.rll')||r.querySelector('.rl i');"
                            "return JSON.stringify({label:lab?lab.textContent.trim():null})})()"))
        check('Wood counter opens the Resources list, not a money tooltip', t == 'Resources', t)
        pop = b.ev("(function(){var p=document.getElementById('inc50');return p?String(p.textContent).slice(0,30):'none'})()")
        check('Wood counter opens no money popover', pop == 'none', pop)
        check('Wood counter marks Wood in that list', f.get('label') == 'Wood', f)
        clear()

        # 4 - the coins counter keeps the money popover
        press("document.querySelector('#topin .tbc .cnt')")
        pop = b.ev("(function(){var p=document.getElementById('inc50');return p?String(p.textContent).replace(/\\s+/g,' ').trim().slice(0,40):'none'})()")
        check('coins counter still opens "Money per day"', str(pop).startswith('Money per day'), pop)
        clear()

        # 5 - the explain "?" in a plain session: the page is loaded at each size and the button is pressed.
        # Nothing here calls the fit helper: a session that only works when the helper is called by hand is
        # exactly the failure this check exists to catch.
        url = 'http://127.0.0.1:%d/index.html' % PORT
        for w, hh in [(1920, 1080), (1920, 993), (1600, 993), (1280, 720)]:
            b.view(w, hh, 1)
            b.go(url, 7)
            time.sleep(1.8)
            b.ev(BOOT)
            time.sleep(1.8)
            g = json.loads(b.ev("(function(){var v=document.getElementById('p3xbtn');if(!v)return JSON.stringify({none:1});"
                                "var r=v.getBoundingClientRect();var el=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);"
                                "return JSON.stringify({top:Math.round(r.top),bottom:Math.round(r.bottom),vh:innerHeight,"
                                "inFold:r.top>=0&&r.bottom<=innerHeight,hitSelf:!!(el&&(el===v||v.contains(el)))})})()"))
            check('in a plain session at %dx%d the ? is in the fold and pressable' % (w, hh),
                  g.get('inFold') is True and g.get('hitSelf') is True, g)
            if (w, hh) == (1920, 1080):
                press("document.getElementById('p3xbtn')")
                on = b.ev("document.body.classList.contains('p3xon')")
                check('and pressing it at 1920x1080 turns explain mode on', on is True, on)
                clear()

        # 6 - and after a save is loaded through Continue, which rebuilds the column's content
        b.view(1920, 1080, 1)
        b.go(url, 7)
        time.sleep(1.8)
        b.ev(BOOT)
        time.sleep(1.6)
        b.ev("(function(){try{saveNow22()}catch(e){return 'ERR '+e.message};return 1})()")
        time.sleep(.8)
        b.go(url, 7)
        time.sleep(2.4)
        cont = b.ev("(function(){var n=document.getElementById('nm');if(n)n.value='T';"
                    "var g=document.getElementById('nmgo');if(!g)return 'no button';"
                    "var lab=(g.textContent||'').trim();g.click();return lab})()")
        time.sleep(2.2)
        # a loaded save comes back in the pick step with the HUD hidden, and the load toast says "press play":
        # leave that step the way the player does, then look at the column
        b.ev("(function(){var app=document.getElementById('app');if(app&&app.classList.contains('picking')){"
             "var c=[].slice.call(document.querySelectorAll('#bot [onclick]')).filter(function(e){"
             "return /setSpeed/.test(e.getAttribute('onclick')||'')})[0];if(c)c.click()}return 1})()")
        time.sleep(.9)
        g = json.loads(b.ev("(function(){var v=document.getElementById('p3xbtn');if(!v)return JSON.stringify({none:1});"
                            "var r=v.getBoundingClientRect();var el=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);"
                            "return JSON.stringify({top:Math.round(r.top),bottom:Math.round(r.bottom),vh:innerHeight,"
                            "inFold:r.top>=0&&r.bottom<=innerHeight,hitSelf:!!(el&&(el===v||v.contains(el))),"
                            "day:(window.S&&S.day)||null})})()"))
        check('after Continue the ? is still in the fold and pressable',
              g.get('inFold') is True and g.get('hitSelf') is True, [cont, g])

        # 7 - the fit does nothing where the column already fits, and gives way where it does not
        b.view(1600, 993, 1)
        b.go(url, 7)
        time.sleep(1.8)
        b.ev(BOOT)
        time.sleep(1.6)

        def col():
            return json.loads(b.ev("(function(){var hr=document.getElementById('hudr');"
                                   "var news=hr.querySelector('[onclick=\"openNews()\"]');"
                                   "return JSON.stringify({top:hr.style.top,gap:news?news.style.marginTop:null})})()"))
        check('the column fit helper is in the build', b.ev("typeof window.fitCol137") == 'function', b.ev("typeof window.fitCol137"))
        before = col()
        b.ev("window.fitCol137()")
        time.sleep(.2)
        after = col()
        check('where the column already fits, the fit changes nothing', before == after, [before, after])
        b.view(1920, 1080, 1)
        time.sleep(1.2)
        b.ev("(function(){if(window.place125)window.place125();var hr=document.getElementById('hudr');"
             "var news=hr.querySelector('[onclick=\"openNews()\"]');"
             "window.__gap0=parseFloat(news.style.marginTop||0)||0;return 1})()")
        b.ev("window.fitCol137()")
        time.sleep(.2)
        fit6 = json.loads(b.ev("(function(){var hr=document.getElementById('hudr');var news=hr.querySelector('[onclick=\"openNews()\"]');"
                               "var last=hr.lastElementChild.getBoundingClientRect();"
                               "return JSON.stringify({gap0:window.__gap0,gap:parseFloat(news.style.marginTop||0)||0,"
                               "lastBottom:Math.round(last.bottom),vh:innerHeight})})()"))
        check('where the column does not fit, the filler gap gives way', fit6['gap'] < fit6['gap0'], fit6)
        pl = json.loads(b.ev("(function(){var d=document.getElementById('date');var hr=document.getElementById('hudr');"
                             "var news=hr.querySelector('[onclick=\"openNews()\"]').getBoundingClientRect();"
                             "var dr=d?d.getBoundingClientRect():null;"
                             "return JSON.stringify({newsBottom:Math.round(news.bottom),plateTop:dr?Math.round(dr.top):null})})()"))
        check('the newspaper clears the date plate instead of hiding behind it',
              pl['plateTop'] is None or pl['newsBottom'] <= pl['plateTop'], pl)

        bad = [x for x in b.logs if 'Error' in str(x)]
        check('no page exceptions', not bad, bad[:2])
    finally:
        b.close()
        srv.shutdown()
    print('\n%d passed, %d failed' % (len(passes), len(fails)))
    if fails:
        print('FAILED: ' + '; '.join(fails))
        return 1
    print('PASS control_wiring')
    return 0


if __name__ == '__main__':
    sys.exit(main())
