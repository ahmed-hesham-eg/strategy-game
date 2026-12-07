"""Gate: the country sheet's box stays in the window and its content stays in the box, at every viewport.

What was wrong on d1aeb7bc (served build 20261208130000): the sheet's box was a fixed 427 design px with
margin-top -85.9px, so above 1281 - where the app draws a 1280 canvas scaled by innerWidth/1280 - the panel was
lifted above the top of the window and its own content ran out of the bottom of the box: the second tile row's
captions and the rows under them were drawn outside the parchment, over the map.

What this gate holds, at 1280x720, 1920x993, 800x720 and 390x844:
  - the panel's rect is fully inside the viewport;
  - every tile caption that renders is inside the container that shows it: the panel's rect when the body does
    not scroll, the body's scroll content when it does;
  - every reason label that renders is inside that same container (a height check alone passes on content
    drawn over the map, this one does not).

The two content checks used to compare every caption and label against the panel's rect at all four widths.
That was the right property while the body could not scroll, and it stopped being the property when the phone
width gave the body its own scroll container (the sheet-phone change: at 390 the panel is 581 tall and the
body's content 631, so the last row of tiles is below the fold by design). Measured against the panel, those
two checks were red at 390 on every tree and stayed red, which teaches a reader to ignore them - a red check
that is always red is worse than no check. So the container is chosen by the body: when scrollHeight exceeds
clientHeight the content is measured against the body's scroll area (horizontally inside the body's box,
vertically inside 0..scrollHeight of its content, which is what 'the player can reach it' means), and when it
does not scroll the measurement is the panel's rect, exactly as before. At 1280, 800 and 1920 nothing changed.
and at 1280x720, the reference's own numbers (ref21): panel 443 +/-3, body 348 +/-4, no scroll, eight tiles.
At 1280x720 on a foreign country, the .sub16 status row renders no box at all: it is not in MA 3.

playable() runs first on every page: a gate that passes on a page whose script died proves nothing.

Run:  python3 tests/sheet_box_gate.py
      ROOT=/path/to/tree python3 tests/sheet_box_gate.py    (another tree, for the red run)
"""
import os, sys, json, time, functools, http.server, threading, argparse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B, playable

ROOT = os.environ.get('ROOT') or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRV = int(os.environ.get('SRVPORT', '10621'))

BOOT = ("(function(){S.name='T';S.pick=false;beginGame('EGY');closeModal();"
        "var s=document.getElementById('start');if(s)s.style.display='none';"
        "var m=document.getElementById('menu60');if(m)m.style.display='none';"
        "try{P3.st().tut={i:0,done:1}}catch(e){}S.hoff=1;S.speed=0;S.day=150;return 1})()")

MEASURE = r"""
(function(){
 var dl=document.querySelectorAll('.dlg.sheet');var d=dl[dl.length-1];
 if(!d)return JSON.stringify({err:'no sheet'});
 var r=d.getBoundingClientRect(),cs=getComputedStyle(d),sc=Math.max(1,innerWidth/1280);
 function shown(e){if(!e)return false;var c=getComputedStyle(e);if(c.display==='none'||c.visibility==='hidden')return false;
   var q=e.getBoundingClientRect();return q.width>0&&q.height>0}
 var sb=d.querySelector('.sbody');
 var scrolls=!!(sb&&sb.scrollHeight>sb.clientHeight+1);
 /* the container that actually shows the content: the body's scroll area when the body scrolls (390), the panel
    otherwise. See the header: comparing a below-the-fold caption to the panel is not the property at phone width. */
 function outside(e){var q=e.getBoundingClientRect();
   if(scrolls){var b=sb.getBoundingClientRect();
     var topInContent=(q.top-b.top)+sb.scrollTop,botInContent=(q.bottom-b.top)+sb.scrollTop;
     return !(q.left>=b.left-0.5&&q.right<=b.right+0.5&&topInContent>=-0.5&&botInContent<=sb.scrollHeight+0.5)}
   return !(q.left>=r.left-0.5&&q.right<=r.right+0.5&&q.top>=r.top-0.5&&q.bottom<=r.bottom+0.5)}
 var caps=[].slice.call(d.querySelectorAll('.cap')).filter(shown);
 /* the reason label under a caption is the div the renderer puts directly after it (.why is hidden on this sheet by
    the m1css block; the visible one is the unclassed sibling m1css gives a 2px/5px margin). Both are measured, so
    the check keeps working whichever one is drawn. */
 var whys=[].slice.call(d.querySelectorAll('.acard>.cap+div,.why')).filter(shown);
 var capBad=caps.filter(outside).map(function(e){var q=e.getBoundingClientRect();return [Math.round(q.left),Math.round(q.top),Math.round(q.width),Math.round(q.height)]});
 var whyBad=whys.filter(outside).map(function(e){var q=e.getBoundingClientRect();return [Math.round(q.left),Math.round(q.top),Math.round(q.width),Math.round(q.height)]});
 var sub=d.querySelector('.sub16');
 var subBox=null;if(sub&&shown(sub)){var sq=sub.getBoundingClientRect();subBox=[Math.round(sq.width),Math.round(sq.height)]}
 return JSON.stringify({w:innerWidth,h:innerHeight,sc:sc,
  rect:[Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height)],bottom:Math.round(r.bottom),
  height:Math.round(r.height/sc),mt:cs.marginTop,maxH:cs.maxHeight,
  tiles:d.querySelectorAll('.acard').length,
  caps:caps.length,capBad:capBad,whys:whys.length,whyBad:whyBad,
  body:sb?[sb.clientHeight,sb.scrollHeight]:null,scrolls:scrolls,
  sub:sub?{present:true,box:subBox}:{present:false,box:null}})})()
"""

fails, passes = [], []

def ck(name, ok, detail=''):
    print(('PASS ' if ok else 'FAIL ') + name + ('' if ok else '   <- ' + str(detail)))
    (passes if ok else fails).append(name)

def open_sheet(b, iso):
    b.ev("(function(){openSheet('%s',0);return 1})()" % iso)
    time.sleep(1.0)

def run(W, H, iso, tag):
    b = B(W, H, 1)
    try:
        b.go('http://127.0.0.1:%d/index.html' % SRV, 8); time.sleep(1.2)
        live = playable(b)                       # a dead page fails here, before any assertion of ours
        print('   %s: playable, S.day %s -> %s' % (tag, live.get('d0'), live.get('d1')))
        b.ev(BOOT); time.sleep(0.9)
        open_sheet(b, iso)
        d = json.loads(b.ev(MEASURE) or '{}')
        if d.get('err'):
            ck('%s: the country sheet opens' % tag, False, d['err']); return None
        L, T, Wd, Ht = d['rect']
        print('   %s: panel %s  height %s  margin-top %s  max-height %s  body %s  caps %d  whys %d  tiles %d'
              % (tag, d['rect'], d['height'], d['mt'], d['maxH'], d['body'], d['caps'], d['whys'], d['tiles']))
        ck('%s: the panel is inside the window' % tag,
           T >= 0 and d['bottom'] <= H and L >= 0 and L + Wd <= W,
           'panel %s bottom %s viewport %dx%d' % (d['rect'], d['bottom'], W, H))
        where = "the body's scroll content" if d.get('scrolls') else "the panel"
        ck('%s: every tile caption is inside %s' % (tag, where), not d['capBad'],
           '%d of %d outside: %s' % (len(d['capBad']), d['caps'], d['capBad'][:4]))
        ck('%s: every reason label is inside %s' % (tag, where), not d['whyBad'],
           '%d of %d outside: %s' % (len(d['whyBad']), d['whys'], d['whyBad'][:4]))
        return d
    finally:
        b.close()

def main():
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', SRV), functools.partial(Q, directory=ROOT))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    try:
        for (W, H) in [(1280, 720), (1920, 993), (800, 720), (390, 844)]:
            tag = 'EGY %dx%d' % (W, H)
            d = run(W, H, 'EGY', tag)
            if not d: continue
            if (W, H) == (1280, 720):
                ck('%s: the panel is the reference height (443 +/-3)' % tag, abs(d['height'] - 443) <= 3, d['height'])
                ck('%s: the body is 348 (+/-4)' % tag, d['body'] and abs(d['body'][0] - 348) <= 4, d['body'])
                ck('%s: the body does not scroll' % tag, d['body'] and d['body'][0] == d['body'][1], d['body'])
                ck('%s: eight tiles' % tag, d['tiles'] == 8, d['tiles'])
        # a foreign country carries the .sub16 status row, which MA 3 does not draw on this sheet (ref21: banner,
        # stats row, eight tiles). It must render no box at all, or the body loses its space again.
        d = run(1280, 720, 'FRA', 'FRA 1280x720')
        if d:
            ck('FRA 1280x720: .sub16 renders no box on the sheet', d['sub']['box'] is None, d['sub'])
    finally:
        srv.shutdown()
    print('\nsheet_box_gate: %d checks, %d passed, %d failed' % (len(passes) + len(fails), len(passes), len(fails)))
    sys.exit(1 if fails else 0)

main()
