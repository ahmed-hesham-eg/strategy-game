#!/usr/bin/env python3
"""Click gate: one press and one release must land, on New Game, on a dialog's Close, and on the X of
every panel the player can open.

Real input events are dispatched through the browser's input pipeline, not element.click(), because
element.click() fires a click with no press/release pair and cannot show this class of bug at all.

Usage: python3 tests/click_gate.py [--root DIR] [--port N] [--swallow-first]
  --swallow-first  arm a listener that drops the first click, to prove the New Game check can fail.
Exit 0 = PASS, 1 = FAIL naming the screen and what was in the way.
"""
import argparse, functools, http.server, os, sys, threading, time, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B

SWALLOW = ("(function(){var armed=true;document.addEventListener('click',function(e){"
           "if(!armed)return;armed=false;e.stopPropagation();e.preventDefault()},true)})()")

PANELS = [('Leader and missions', 'openQuests()'), ('State affairs', 'openNation()'),
          ('Government', 'openGov()'), ('Construction', 'openBuild()'),
          ('Military', 'openArmy()'), ('Diplomacy', 'openEmbassy()'),
          ('Research', 'openResearch()'), ('Newspaper', 'openPaper4()')]

# the visible dialog's own X: where it is, and what is on top of its centre
XB = r"""
(function(){
 function vis(e){var q=e.getBoundingClientRect();if(q.width<4||q.height<4)return false;var c=getComputedStyle(e);
  return c.display!=='none'&&c.visibility!=='hidden'&&+c.opacity>0.02}
 var d=[].slice.call(document.querySelectorAll('.dlg')).filter(vis).pop();
 if(!d)return {err:'no visible dialog'};
 var xb=d.querySelector('.xb'); if(!xb)return {err:'the dialog has no X'};
 var q=xb.getBoundingClientRect(); var cx=q.left+q.width/2, cy=q.top+q.height/2;
 if(cx<0||cy<0||cx>innerWidth||cy>innerHeight)return {err:'the X is off screen'};
 var t=document.elementFromPoint(cx,cy);
 var title=String(((d.querySelector('.bn')||{}).textContent)||'').replace(/\s+/g,' ').trim().slice(0,28);
 return {screen:title, x:Math.round(cx), y:Math.round(cy),
         rect:[Math.round(q.left),Math.round(q.top),Math.round(q.width),Math.round(q.height)],
         top:t?t.tagName+'#'+(t.id||'')+'.'+String(t.className||'').slice(0,20):'nothing',
         ok:!!(t&&(t===xb||xb.contains(t)))};
})()
"""

# visible overlay layers still on the page: a scrim that outlives its dialog
OV = r"""
(function(){
 function vis(e){var q=e.getBoundingClientRect();if(q.width<4||q.height<4)return false;var c=getComputedStyle(e);
  return c.display!=='none'&&c.visibility!=='hidden'&&+c.opacity>0.02}
 var o=[].slice.call(document.querySelectorAll('.ov')).filter(vis);
 return o.length?o.length+' overlay layer(s) '+JSON.stringify(o.map(function(e){var q=e.getBoundingClientRect();
  return [String(e.className),Math.round(q.left),Math.round(q.top),Math.round(q.width),Math.round(q.height)]})):'';
})()
"""


# the visible dialog's title, so a panel switch is visible as a changed title
TITLE = r"""
(function(){function vis(e){var q=e.getBoundingClientRect();if(q.width<4||q.height<4)return false;var c=getComputedStyle(e);
 return c.display!=='none'&&c.visibility!=='hidden'&&+c.opacity>0.02}
 var d=[].slice.call(document.querySelectorAll('.dlg')).filter(vis).pop();
 if(!d)return 'none'; var sp=d.querySelector('.bn span')||d.querySelector('.bn');
 return String(sp?sp.textContent:'').replace(/\s+/g,' ').trim().slice(0,40)})()
"""

# a bottom nav button, and a counter on every panel opener, so a tap that switches screens is countable
NAV = r"""
(function(){window.__op83=0;
 ['openQuests','openNation','openGov','openBuild','openArmy','openEmbassy','openResearch','openPaper4','openMenu','openTrade','openTreasury','openChat'].forEach(function(n){
   var f=window[n]; if(typeof f!=='function'||f.__c83)return;
   var w=function(){window.__op83++;return f.apply(this,arguments)}; w.__c83=1; window[n]=w; if(window.G&&G[n]===f)G[n]=w});
 var row=document.getElementById('bl'); if(!row)return {err:'no bottom nav row'};
 var b=[].slice.call(row.querySelectorAll('[onclick]')).filter(function(e){var q=e.getBoundingClientRect();return q.width>10&&q.height>10})[1];
 if(!b)return {err:'no nav button'}; var q=b.getBoundingClientRect();
 return {x:Math.round(q.left+q.width/2),y:Math.round(q.top+q.height/2),label:String(b.getAttribute('onclick')).slice(0,24)}})()
"""


# every bottom-nav button, so the scrim check runs on each of them
NAVS = r"""
(function(){var row=document.getElementById('nav')||document.getElementById('bot');
 if(!row)return {err:'no nav row'};
 var bs=[].slice.call(row.querySelectorAll('[onclick]')).filter(function(e){var q=e.getBoundingClientRect();return q.width>10&&q.height>10});
 return bs.map(function(b){var q=b.getBoundingClientRect();
  return {x:Math.round(q.left+q.width/2),y:Math.round(q.top+q.height/2),label:String(b.getAttribute('onclick')).slice(0,26)}})})()
"""

# a point inside the visible dialog, away from its buttons
INSIDE = r"""
(function(){function vis(e){var q=e.getBoundingClientRect();if(q.width<4||q.height<4)return false;var c=getComputedStyle(e);
 return c.display!=='none'&&c.visibility!=='hidden'&&+c.opacity>0.02}
 var d=[].slice.call(document.querySelectorAll('.dlg')).filter(vis).pop(); if(!d)return {err:'no visible dialog'};
 var q=d.getBoundingClientRect(); var x=Math.round(q.left+q.width/2), y=Math.round(q.top+Math.min(60,q.height/3));
 var t=document.elementFromPoint(x,y); if(!t)return {err:'nothing inside the dialog'};
 return {x:x,y:y,on:!!(t===d||d.contains(t))}})()
"""


# the visible dialog's own X, as a press point
XBPT = r"""
(function(){function vis(e){var q=e.getBoundingClientRect();if(q.width<4||q.height<4)return false;var c=getComputedStyle(e);
 return c.display!=='none'&&c.visibility!=='hidden'&&+c.opacity>0.02}
 var d=[].slice.call(document.querySelectorAll('.dlg')).filter(vis).pop(); if(!d)return null;
 var b=d.querySelector('.xb'); if(!b)return null; var q=b.getBoundingClientRect();
 return {x:Math.round(q.left+q.width/2),y:Math.round(q.top+q.height/2)}})()
"""


# the bar buttons that sit outside the dialog, so a press on one lands on the scrim
BAR = r"""
(function(){var out=[];
 ['bl','br'].forEach(function(id){var row=document.getElementById(id);if(!row)return;
  [].slice.call(row.querySelectorAll('[onclick]')).forEach(function(b){var q=b.getBoundingClientRect();
   if(q.width>10&&q.height>10)out.push({x:Math.round(q.left+q.width/2),y:Math.round(q.top+q.height/2),label:String(b.getAttribute('onclick')).slice(0,26),where:id})})});
 return out})()
"""

# where a click actually landed, so a re-dispatched click is visible
CLICKS = r"""
(function(){return (window.__clk84||[]).join(' | ')})()
"""


# is a point over the scrim (the press will land on the overlay, not the dialog)?
OVERSCRIM = """
(function(x,y){var t=document.elementFromPoint(x,y);
 return !!(t&&t.classList&&t.classList.contains('ov'))})"""


# the real update bar, rebuilt with the same id and inline styles, so its geometry is the one the game uses
UPDBAR = r"""
(function(){var o=document.getElementById('updbar');if(o)o.remove();
 var d=document.createElement('div');d.id='updbar';
 d.style.cssText='position:fixed;left:50%;bottom:62px;transform:translateX(-50%);z-index:99999;background:#1f4f5c;color:#fff;border:2px solid #d8b24a;border-radius:10px;padding:8px 12px;font:13px Georgia,serif;display:flex;gap:8px;align-items:center';
 d.innerHTML='<span>A new version of the game is ready.</span>';
 ['Update','Later'].forEach(function(t){var x=document.createElement('button');x.textContent=t;x.style.cssText='font:bold 13px Georgia,serif;padding:6px 14px;border-radius:7px;border:1px solid #6a4a10;min-height:32px';d.appendChild(x)});
 document.body.appendChild(d);
 var q=d.getBoundingClientRect();return {shown:getComputedStyle(d).display!=='none',rect:[Math.round(q.left),Math.round(q.top),Math.round(q.width),Math.round(q.height)]}})()
"""


# the visible dialog's Close button, and whether it is the topmost element at its own centre
CLOSEPT = r"""
(function(){function vis(e){var q=e.getBoundingClientRect();if(q.width<4||q.height<4)return false;var c=getComputedStyle(e);
 return c.display!=='none'&&c.visibility!=='hidden'&&+c.opacity>0.02}
 var d=[].slice.call(document.querySelectorAll('.dlg')).filter(vis).pop(); if(!d)return {err:'no visible dialog'};
 var c=[].slice.call(d.querySelectorAll('.btn')).filter(function(x){return /Close/i.test(x.textContent)})[0];
 if(!c)return {err:'no Close button'};
 var q=c.getBoundingClientRect(), x=Math.round(q.left+q.width/2), y=Math.round(q.top+q.height/2);
 var t=document.elementFromPoint(x,y);
 return {x:x,y:y,close:[Math.round(q.left),Math.round(q.top),Math.round(q.width),Math.round(q.height)],
  top:t?(t.id||t.tagName+'.'+String(t.className||'').slice(0,18)):'none', ok:!!(t&&(t===c||c.contains(t)))}})()
"""

def serve(root, port):
    class H(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    class Q(http.server.ThreadingHTTPServer):
        allow_reuse_address = True
        def handle_error(self, *a): pass
    httpd = Q(("127.0.0.1", port), functools.partial(H, directory=root))
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd

def press(b, x, y, hold=0.08):
    b.cmd('Input.dispatchMouseEvent', type='mousePressed', x=x, y=y, button='left', clickCount=1)
    time.sleep(hold)
    b.cmd('Input.dispatchMouseEvent', type='mouseReleased', x=x, y=y, button='left', clickCount=1)

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--root', default=os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    ap.add_argument('--port', type=int, default=8796)
    ap.add_argument('--swallow-first', action='store_true')
    ap.add_argument('--views', default='both', choices=['both', '1280', '390'])
    a = ap.parse_args()
    root = os.path.abspath(a.root)
    httpd = serve(root, a.port)
    url = 'http://127.0.0.1:%d/index.html' % a.port
    os.environ['PORT'] = str(a.port + 1000)
    errs = []
    b = B(1280, 576, 1)
    try:
        b.go(url, 3.5)
        for _ in range(20):
            if b.ev("!!(navigator.serviceWorker&&navigator.serviceWorker.controller)"): break
            time.sleep(0.4)
        if a.swallow_first:
            b.ev(SWALLOW)
        st = b.ev("(function(){var e=document.getElementById('pbNew');if(!e)return null;var q=e.getBoundingClientRect();"
                  "return {x:Math.round(q.left+q.width/2),y:Math.round(q.top+q.height/2)}})()")
        if not st:
            errs.append('New Game button not found on a cold load')
        else:
            press(b, st['x'], st['y'])
            time.sleep(0.6)
            menu = b.ev("(function(){var m=document.getElementById('menu60');return m?m.className:'nom'})()")
            if 'nm' not in (menu or ''):
                errs.append('one click on New Game did not open the name step (menu class "%s")' % menu)

        b.ev("P3.testGame('EGY');try{closeModal()}catch(e){};S.hoff=1;S.speed=0;try{P3TUT.never()}catch(e){};"
             "try{closeModal()}catch(e){};var s=document.getElementById('start');if(s)s.style.display='none';")
        time.sleep(0.6)

        # the newspaper's Close button, one press
        st = b.ev("(function(){try{openPaper4();var d=[].slice.call(document.querySelectorAll('.dlg')).filter(function(x){return x.getClientRects().length}).pop();"
                  "var c=[].slice.call(d.querySelectorAll('.btn')).filter(function(x){return /Close/i.test(x.textContent)})[0];"
                  "var q=c.getBoundingClientRect();return {x:Math.round(q.left+q.width/2),y:Math.round(q.top+q.height/2)}}catch(e){return null}})()")
        if st:
            press(b, st['x'], st['y'])
            time.sleep(0.6)
            if b.ev("!!document.querySelector('.dlg')"):
                errs.append('one click on the newspaper Close did not close it')
            left = b.ev(OV)
            if left:
                errs.append('the newspaper closed but left %s behind, a scrim outliving its dialog' % left)
        b.ev("try{closeModal()}catch(e){}")

        # every panel's X, at both viewports: topmost at its own centre, and one press closes the panel
        VIEWS = {'both': [(1280, 576), (390, 844)], '1280': [(1280, 576)], '390': [(390, 844)]}[a.views]
        for (vw, vh) in VIEWS:
         b.view(vw, vh); time.sleep(0.5)
         for label, opener in PANELS:
            b.ev("try{closeModal()}catch(e){}"); time.sleep(0.35)
            b.ev("try{%s}catch(e){}" % opener); time.sleep(1.1)
            r = b.ev(XB)
            if not isinstance(r, dict) or r.get('err'):
                errs.append('%dx%d %s: %s' % (vw, vh, label, (r or {}).get('err', 'could not read the dialog')))
                continue
            if not r.get('ok'):
                errs.append('%dx%d %s: the X at %s is under %s, so pressing it presses that instead' % (vw, vh, label, r['rect'], r['top']))
                continue
            press(b, r['x'], r['y'])
            time.sleep(0.6)
            if b.ev("!!document.querySelector('.dlg')"):
                errs.append('%dx%d %s: one press on the X did not close the panel' % (vw, vh, label))
            left = b.ev(OV)
            if left:
                errs.append('%dx%d %s: the panel closed but left %s behind, a scrim outliving its dialog' % (vw, vh, label, left))
        # a tap while an overlay is open: one target, one outcome
        for (vw, vh) in VIEWS:
            b.view(vw, vh); time.sleep(0.5)
            bars = b.ev(BAR)
            if not isinstance(bars, list) or not bars:
                errs.append('%dx%d: no bar buttons found outside the dialog' % (vw, vh)); continue
            for i, nb in enumerate(bars):
                b.ev("try{closeModal()}catch(e){};try{closeMain()}catch(e){}"); time.sleep(0.35)
                b.ev("try{openGov()}catch(e){}"); time.sleep(0.9)
                if b.ev(TITLE) == 'none':
                    errs.append('%dx%d: could not open a panel to test the scrim' % (vw, vh)); break
                if not b.ev("(function(x,y){var t=document.elementFromPoint(x,y);return !!(t&&t.classList&&t.classList.contains('ov'))})(%d,%d)" % (nb['x'], nb['y'])):
                    # the open dialog covers this button, so a press there is not a scrim press
                    continue
                b.ev("window.__clk84=[];document.addEventListener('click',function(e){window.__clk84.push((e.target.closest&&e.target.closest('#bl,#br')?'BAR':'other')+'@'+Math.round(e.clientX)+','+Math.round(e.clientY))},true);1")
                press(b, nb['x'], nb['y'])
                time.sleep(0.8)
                after = b.ev(TITLE); clicks = b.ev(CLICKS)
                if after != 'none':
                    errs.append('%dx%d: one press on the %s button %d (%s) left %r open instead of closing the panel' % (vw, vh, nb['where'], i, nb['label'], after))
                if 'BAR' in clicks:
                    errs.append('%dx%d: one press on the %s button %d (%s) was delivered twice - the scrim closed the panel and the click also reached the bar' % (vw, vh, nb['where'], i, nb['label']))

            # the update bar must not sit over a dialog's footer
            b.ev("try{closeModal()}catch(e){};try{closeMain()}catch(e){}"); time.sleep(0.35)
            b.ev("try{openPaper4()}catch(e){}"); time.sleep(1.0)
            bar = b.ev(UPDBAR)
            time.sleep(0.45)
            still = b.ev("(function(){var d=document.getElementById('updbar');return d?getComputedStyle(d).display!=='none':false})()")
            if still:
                errs.append('%dx%d: the update bar stays on screen over an open dialog (rect %s)' % (vw, vh, bar.get('rect') if isinstance(bar, dict) else '?'))
            st2 = b.ev(CLOSEPT)
            if isinstance(st2, dict) and not st2.get('err'):
                if not st2.get('ok'):
                    errs.append('%dx%d: with the update bar on the page, the dialog Close at %s is under %s' % (vw, vh, st2.get('close'), st2.get('top')))
                else:
                    press(b, st2['x'], st2['y'])
                    time.sleep(0.6)
                    if b.ev(TITLE) != 'none':
                        errs.append('%dx%d: one press on the dialog Close did not close it while the update bar was on the page' % (vw, vh))
            b.ev("var u=document.getElementById('updbar');if(u)u.remove();1")

            # pressing inside the dialog must do nothing
            b.ev("try{closeModal()}catch(e){};try{closeMain()}catch(e){}"); time.sleep(0.35)
            b.ev("try{openGov()}catch(e){}"); time.sleep(0.9)
            ins = b.ev(INSIDE)
            if isinstance(ins, dict) and not ins.get('err'):
                press(b, ins['x'], ins['y'])
                time.sleep(0.7)
                if b.ev(TITLE) == 'none':
                    errs.append('%dx%d: a press inside the dialog closed it' % (vw, vh))

            # Escape closes
            b.ev("try{closeModal()}catch(e){};try{closeMain()}catch(e){}"); time.sleep(0.35)
            b.ev("try{openGov()}catch(e){}"); time.sleep(0.9)
            b.cmd('Input.dispatchKeyEvent', type='keyDown', key='Escape', code='Escape', windowsVirtualKeyCode=27)
            b.cmd('Input.dispatchKeyEvent', type='keyUp', key='Escape', code='Escape', windowsVirtualKeyCode=27)
            time.sleep(0.6)
            if b.ev(TITLE) != 'none':
                errs.append('%dx%d: Escape did not close the panel' % (vw, vh))

            # the bar works with nothing open, after one close, and after two closes in a row
            for round_ in range(3):
                for _ in range(round_):
                    b.ev("try{openGov()}catch(e){}"); time.sleep(0.8)
                    xbx = b.ev(XBPT)
                    if not xbx:
                        errs.append('%dx%d: no X to close the panel before the bar check' % (vw, vh)); break
                    press(b, xbx['x'], xbx['y']); time.sleep(0.6)
                b.ev("try{closeModal()}catch(e){};try{closeMain()}catch(e){}"); time.sleep(0.3)
                press(b, bars[0]['x'], bars[0]['y'])
                time.sleep(0.9)
                if b.ev(TITLE) == 'none':
                    errs.append('%dx%d: with nothing open (after %d close(s)) the %s button did nothing' % (vw, vh, round_, bars[0]['where']))
                b.ev("try{closeModal()}catch(e){};try{closeMain()}catch(e){}"); time.sleep(0.3)

    finally:
        try: b.close()
        except Exception: pass
        httpd.shutdown()
    if errs:
        print('click_gate: FAIL ' + json.dumps(errs))
        return 1
    print('click_gate: PASS one press lands on New Game, on a dialog Close, and on the X of all %d panels (views: %s)' % (len(PANELS), a.views))
    return 0

if __name__ == '__main__':
    sys.exit(main())
