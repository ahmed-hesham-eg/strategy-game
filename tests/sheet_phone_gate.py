"""Gate: the country sheet at phone width - two columns, readable captions, chips under them, nothing outside.

Measured on f88614a7 (base of lane/sheet-phone) at 390x844, Saudi Arabia page 0:
  - the grid was still four columns of 82.5px, so "Non-Aggression Pact" took three lines, and the reason chip under
    it broke to two lines with the chevron alone on the second: the stray glyph in the phone screenshot;
  - the banner's title (145px, centred) sat under the Dossier button, which is absolute at the banner's right:52 and
    61 wide, so the name read "Saudi A[n]adh";
  - padding-top was 0 for this band, so the stats strip began at the panel's top edge while the plaque ran to 118:
    the friendship figure was behind it.

What this gate holds at 390x844, 800x720, 1280x720 and 1920x993:
  - the panel is inside the window and clear of the page strip;
  - the title and the Dossier button do not overlap;
  - the stats strip starts at or below the banner's bottom edge;
  - every caption fits its tile in at most two lines;
  - every reason chip sits below its own caption, inside its card;
  - at 390x844 the grid is two columns and every chip is one line (no orphaned chevron);
  - with the body scrolled to the end, the last tile and its chip are inside the panel.
playable() runs first on every page: a gate that passes on a page whose script died proves nothing.

Run:  python3 tests/sheet_phone_gate.py
      ROOT=/path/to/tree python3 tests/sheet_phone_gate.py     (another tree, for the red run)
"""
import os, sys, json, time, functools, http.server, threading
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B, playable

ROOT = os.environ.get('ROOT') or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRV = int(os.environ.get('SRVPORT', '10691'))

BOOT = ("(function(){S.name='T';S.pick=false;beginGame('EGY');closeModal();"
        "var s=document.getElementById('start');if(s)s.style.display='none';"
        "var m=document.getElementById('menu60');if(m)m.style.display='none';"
        "try{P3.st().tut={i:0,done:1}}catch(e){}S.hoff=1;S.speed=0;S.day=150;return 1})()")

MEASURE = r"""
(function(){try{
 var dl=document.querySelectorAll('.dlg.sheet'),d=dl[dl.length-1];if(!d)return JSON.stringify({err:'no sheet'});
 var R=function(e){return e?e.getBoundingClientRect():null};
 var pr=R(d),bn=d.querySelector('.bn'),ti=bn&&bn.querySelector('span'),db=d.querySelector('.d3btn'),st=d.querySelector('.stats');
 var nav=document.getElementById('nav');
 function ov(a,b){return !!(a&&b&&a.left<b.right-0.5&&a.right>b.left+0.5&&a.top<b.bottom-0.5&&a.bottom>b.top+0.5)}
 var ag=d.querySelector('.agrid'),cols=ag?getComputedStyle(ag).gridTemplateColumns.split(' ').length:0;
 var cards=[].slice.call(d.querySelectorAll('.acard'));
 var one=1e9;cards.forEach(function(c){var q=c.querySelector('.cap');if(q){var h=q.getBoundingClientRect().height;if(h>4&&h<one)one=h}});
 var out={oneLine:Math.round(one),panel:[Math.round(pr.left),Math.round(pr.top),Math.round(pr.width),Math.round(pr.height)],
   bottom:Math.round(pr.bottom),navTop:nav?Math.round(R(nav).top):null,
   titleOver:ov(R(ti),R(db)),
   statsTop:st?Math.round(R(st).top):null,bannerBottom:bn?Math.round(R(bn).bottom):null,
   cols:cols,tiles:cards.length,cards:[]};
 cards.forEach(function(c,i){
   var cap=c.querySelector('.cap'),ch=c.querySelector('.cap+div'),cr=R(c),pr2=R(cap),chr=R(ch);
   out.cards.push({i:i,
     capH:pr2?Math.round(pr2.height):null,
     capInCard:!!(pr2&&cr&&pr2.left>=cr.left-0.5&&pr2.right<=cr.right+0.5&&pr2.bottom<=cr.bottom+1),
     chip:chr&&chr.height>1?[Math.round(chr.top),Math.round(chr.height)]:null,
     chipUnder:!chr||chr.height<=1||!!(pr2&&chr.top>=pr2.bottom-0.5),
     chipInCard:!chr||chr.height<=1||!!(cr&&chr.left>=cr.left-0.5&&chr.right<=cr.right+0.5&&chr.bottom<=cr.bottom+1),
     chipTxt:ch?(ch.textContent||'').trim().slice(0,40):''});
 });
 var xb=d.querySelector('.xb');
 function hit(e){if(!e)return false;var q=e.getBoundingClientRect();
   var t=document.elementFromPoint(Math.round(q.left+q.width/2),Math.round(q.top+q.height/2));return !!(t&&(t===e||e.contains(t)))}
 out.xb=xb?[Math.round(R(xb).left),Math.round(R(xb).top),Math.round(R(xb).width),Math.round(R(xb).height)]:null;
 out.xbHit=hit(xb);
 var sb=d.querySelector('.sbody');
 if(sb){sb.scrollTop=sb.scrollHeight;}
 var last=cards[cards.length-1],lr=R(last),lch=last?R(last.querySelector('.cap+div')):null;
 out.afterScroll={xbHit:hit(xb),xb:xb?[Math.round(R(xb).left),Math.round(R(xb).top)]:null,lastTop:lr?Math.round(lr.top):null,lastBottom:lr?Math.round(lr.bottom):null,
   chipBottom:lch&&lch.height>1?Math.round(lch.bottom):null,bodyScroll:sb?[sb.clientHeight,sb.scrollHeight]:null};
 return JSON.stringify(out)}catch(e){return JSON.stringify({err:String(e)})}})()
"""

fails, passes = [], []

def ck(name, ok, detail=''):
    print(('PASS ' if ok else 'FAIL ') + name + ('' if ok else '   <- ' + str(detail)))
    (passes if ok else fails).append(name)

def run(W, H, iso, tag):
    b = B(W, H, 1)
    try:
        b.go('http://127.0.0.1:%d/index.html' % SRV, 8); time.sleep(1.2)
        live = playable(b)
        print('   %s: playable, S.day %s -> %s' % (tag, live.get('d0'), live.get('d1')))
        b.ev(BOOT); time.sleep(0.9)
        b.ev("(function(){openSheet('%s',0);return 1})()" % iso); time.sleep(1.2)
        d = json.loads(b.ev(MEASURE) or '{}')
        if d.get('err'):
            ck('%s: the country sheet opens' % tag, False, d['err']); return None
        print('   %s: panel %s bottom %s navTop %s cols %d tiles %d statsTop %s bannerBottom %s'
              % (tag, d['panel'], d['bottom'], d['navTop'], d['cols'], d['tiles'], d['statsTop'], d['bannerBottom']))
        ck('%s: the panel is inside the window' % tag,
           d['panel'][1] >= 0 and d['bottom'] <= H and d['panel'][0] >= 0 and d['panel'][0] + d['panel'][2] <= W,
           d['panel'])
        ck('%s: the panel clears the page strip' % tag,
           d['navTop'] is None or d['bottom'] <= d['navTop'] + 1, [d['bottom'], d['navTop']])
        ck('%s: the title is not under the Dossier button' % tag, not d['titleOver'], d['titleOver'])
        ck('%s: the stats strip is clear of the banner' % tag,
           d['statsTop'] is not None and d['statsTop'] >= d['bannerBottom'], [d['statsTop'], d['bannerBottom']])
        lines = lambda c: round(c['capH'] / d['oneLine'], 1)
        lim = 1.15 if (W, H) == (390, 844) else 3.2
        bad = [c['i'] for c in d['cards'] if not (c['capInCard'] and lines(c) <= lim)]
        ck('%s: every caption fits its tile (%.1f lines max here)' % (tag, lim), not bad,
           [(c['i'], lines(c)) for c in d['cards'] if c['i'] in bad])
        bad = [c['i'] for c in d['cards'] if not (c['chipUnder'] and c['chipInCard'])]
        ck('%s: every reason chip sits under its caption inside its card' % tag, not bad,
           [(c['i'], c['chip'], c['chipTxt']) for c in d['cards'] if c['i'] in bad])
        ck('%s: the close disc is on screen and pressable' % tag,
           bool(d['xb']) and d['xb'][0] >= 0 and d['xb'][0] + d['xb'][2] <= W and d['xb'][1] >= 0 and d['xbHit'],
           [d['xb'], d['xbHit']])
        a = d['afterScroll']
        ck('%s: the close disc stays put and pressable while the body scrolls' % tag, a.get('xbHit') is True, a)
        ck('%s: with the body scrolled to the end the last tile is inside the panel' % tag,
           a['lastBottom'] is not None and a['lastBottom'] <= d['bottom'] + 1 and (a['chipBottom'] is None or a['chipBottom'] <= d['bottom'] + 1),
           [a, d['bottom']])
        if (W, H) == (390, 844):
            ck('%s: the grid is two columns' % tag, d['cols'] == 2, d['cols'])
            tall = [(c['i'], c['chip']) for c in d['cards'] if c['chip'] and c['chip'][1] > 24]
            ck('%s: every reason chip is one line (no orphaned chevron)' % tag, not tall, tall)
        return d
    finally:
        b.close()

def main():
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', SRV), functools.partial(Q, directory=ROOT))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    try:
        for (W, H) in [(390, 844), (800, 720), (1280, 720), (1920, 993)]:
            run(W, H, 'SAU', 'SAU %dx%d' % (W, H))
    finally:
        srv.shutdown()
    print('\nsheet_phone_gate: %d checks, %d passed, %d failed' % (len(passes) + len(fails), len(passes), len(fails)))
    sys.exit(1 if fails else 0)

main()
