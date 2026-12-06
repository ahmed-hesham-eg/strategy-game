#!/usr/bin/env python3
"""clip_gate.py - no dialog or overlay may hide content past the edge of the box that holds it.

Why this gate exists: sweep85 measured every element against the right edge of the .dlg.
That misses the case where the box that actually clips is an inner container (the own-country
.sbody is overflow:hidden and sits 4px inside the dialog, and .itext is a narrow column next to
the character art).  This gate measures each element against the nearest ancestor that clips it,
so an element pushed out of .sbody/.itext is caught even when it is still inside the dialog.

Screens that cannot open fail the gate instead of being skipped.

Usage:  python3 tests/clip_gate.py [--game /path/to/index.html]
Exit 0 = clean, 1 = clipping found or a screen did not open.
"""
import sys, os, time, json, functools, http.server, threading, argparse

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from cdp import B

VIEW_W, VIEW_H = 390, 844

SCREENS = [
    # the twelve main panels
    ('quests', 'openQuests()'),
    ('nation', 'openNation()'),
    ('gov', 'openGov()'),
    ('build', 'openBuild()'),
    ('army', 'openArmy()'),
    ('embassy', 'openEmbassy()'),
    ('research', 'openResearch()'),
    ('paper', 'openPaper4()'),
    ('menu', 'openMenu()'),
    ('treasury', 'openTreasury()'),
    ('chat', 'openChat()'),
    ('res', 'openRes(0)'),
    # country sheet: the own-country panel clips inside .sbody.ow34
    ('own-EGY', "openCountry34('id')"),
    ('own-LBY', "(function(){var m=S.mm10;S.mm10='rel';try{_oc11('LBY')}catch(e){};S.mm10=m})()"),
    ('own-ISR', "(function(){var m=S.mm10;S.mm10='rel';try{_oc11('ISR')}catch(e){};S.mm10=m})()"),
    ('own-USA', "(function(){var m=S.mm10;S.mm10='rel';try{_oc11('USA')}catch(e){};S.mm10=m})()"),
    # politics panel: the pay-the-army button is wider than the .itext column
    ('politics', 'openPol410()'),
    # the twenty extra screens from sweep85, chain and branch included
    ('sheet0', "openSheet('FRA',0)"),
    ('sheet2', "openSheet('FRA',2)"),
    ('war18', 'openWar18()'),
    ('buildmodal', "openBuildModal('bakery')"),
    ('settings', 'openSet22()'),
    ('mail', 'openMail()'),
    ('chron', 'openChron9()'),
    ('victory', 'openVictory()'),
    ('arsenal', 'openArsenal()'),
    ('mil', 'openMil()'),
    ('rules', 'popRules()'),
    ('rocket', 'openRocket()'),
    ('news', 'openNews()'),
    ('econ', 'econModal()'),
    ('train', "openArmy();openTrain('tank')"),
    ('chain', 'openChain()'),
    ('branch', "openBranch('eco')"),
    ('attack', "openAttack('IND')"),
    ('trade', 'openTrade()'),
]

# containers that are meant to be panned sideways: content past their right edge is fine, but only
# while the container really scrolls. A pan allowlist on a box that cannot scroll is a defect.
PAN = ['.branch2 .bcols']

JS_MEASURE = r"""(function(){
 function vis(e){var q=e.getBoundingClientRect();if(q.width<4||q.height<4)return false;var c=getComputedStyle(e);
  return c.display!=='none'&&c.visibility!=='hidden'&&+c.opacity>0.02}
 var panSels=%s;
 function inPan(e){for(var i=0;i<panSels.length;i++){var n=e.closest(panSels[i]);
   if(n&&n.scrollWidth>n.clientWidth+1)return panSels[i]}return null}
 function clipper(e){var p=e.parentElement;while(p&&p!==document.documentElement){var c=getComputedStyle(p);
  if(c.overflowX!=='visible')return p;p=p.parentElement}return null}
 var ov=null,kind='';
 var br=document.querySelector('.branch2');
 if(br&&vis(br)){ov=br;kind='branch2'}
 else{var ds=[].slice.call(document.querySelectorAll('.dlg')).filter(vis);if(ds.length){ov=ds[ds.length-1];kind='dlg'}}
 if(!ov)return {opened:false};
 var or_=ov.getBoundingClientRect();
 var bad=[],pan=[];
 var els=[].slice.call(ov.querySelectorAll('*'));
 els.forEach(function(e){
   if(e.namespaceURI==='http://www.w3.org/2000/svg')return;
   if(!vis(e))return;
   var c=getComputedStyle(e); if(c.position==='fixed')return;
   var r=e.getBoundingClientRect(); if(r.width<4)return;
   var p=clipper(e); if(!p)return;
   if(p.namespaceURI==='http://www.w3.org/2000/svg')return;
   var pr=p.getBoundingClientRect();
   var over=Math.round(r.right-pr.right), left=Math.round(pr.left-r.left);
   var panSel=inPan(e);
   if(panSel){ if(over>1&&pan.length<3)pan.push({pan:panSel,over:over,txt:(e.textContent||'').replace(/\s+/g,' ').trim().slice(0,20)}); return }
   var vw=window.innerWidth, edge=Math.round(r.right-vw), edgeL=Math.round(-r.left);
   if((edge>1||edgeL>1)&&!inPan(e)){
     bad.push({el:e.tagName+'.'+String(e.className||'').slice(0,20),over:Math.max(edge,edgeL),left:left,
       edge:'viewport',box:[0,vw],rect:[Math.round(r.left),Math.round(r.right)],
       in:'viewport',ofx:'-',txt:(e.textContent||'').replace(/\s+/g,' ').trim().slice(0,28)});
     return;
   }
   if(over>1){
     bad.push({el:e.tagName+'.'+String(e.className||'').slice(0,20),over:over,left:left,
       box:[Math.round(pr.left),Math.round(pr.right)],rect:[Math.round(r.left),Math.round(r.right)],
       in:(p.tagName+'.'+String(p.className||'').slice(0,20)).trim(),
       ofx:getComputedStyle(p).overflowX,
       txt:(e.textContent||'').replace(/\s+/g,' ').trim().slice(0,28)});
   }
 });
 bad.sort(function(a,b){return b.over-a.over});
 // how far the panning containers can actually travel
 var pans=[];
 panSels.forEach(function(s){
   [].slice.call(document.querySelectorAll(s)).filter(function(t){return ov.contains(t)}).forEach(function(t){
     var was=t.scrollLeft;t.scrollLeft=1e6;var got=t.scrollLeft;
     var tr=t.getBoundingClientRect(), last=t.lastElementChild, lr=last?last.getBoundingClientRect():null;
     var lastIn=lr?Math.round(tr.right-lr.right):null;
     t.scrollLeft=was;
     pans.push({sel:s,client:Math.round(t.clientWidth),scroll:Math.round(t.scrollWidth),
       reachable:Math.round(got),ofx:getComputedStyle(t).overflowX,lastRightGap:lastIn});
   });
 });
 return {opened:true,kind:kind,ov:[Math.round(or_.left),Math.round(or_.right),Math.round(or_.width)],
   docScroll:[document.documentElement.scrollWidth,document.documentElement.clientWidth],
   n:bad.length,bad:bad.slice(0,6),panCount:pan.length,pan:pan,pans:pans}})()""" % json.dumps(PAN)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--game', default=os.path.join(os.path.dirname(HERE), 'index.html'))
    ap.add_argument('--width', type=int, default=VIEW_W)
    ap.add_argument('--height', type=int, default=VIEW_H)
    ap.add_argument('--verbose', action='store_true')
    a = ap.parse_args()
    root = os.path.dirname(os.path.abspath(a.game))

    class H(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *x): pass
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 8971), functools.partial(H, directory=root))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    os.environ['PORT'] = '9971'
    b = B(a.width, a.height, 1)
    fails = []
    try:
        b.go('http://127.0.0.1:8971/index.html', 3.5)
        for _ in range(25):
            if b.ev("!!(navigator.serviceWorker&&navigator.serviceWorker.controller)"): break
            time.sleep(0.4)
        b.ev("P3.testGame('EGY');try{closeModal()}catch(e){};S.hoff=1;S.speed=0;"
             "var s=document.getElementById('start');if(s)s.style.display='none';")
        time.sleep(0.6)
        for lab, op in SCREENS:
            b.ev("try{closeModal()}catch(e){};try{closeMain()}catch(e){};"
                 "try{document.querySelectorAll('.branch2').forEach(function(n){n.remove()})}catch(e){}")
            time.sleep(0.3)
            r0 = b.ev("(function(){try{%s}catch(e){return 'ERR '+e.message}return 'ok'})()" % op)
            time.sleep(0.95)
            m = b.ev(JS_MEASURE)
            if not isinstance(m, dict) or not m.get('opened'):
                fails.append('%s: did not open (%s)' % (lab, r0))
                print('%-11s FAIL did not open (%s)' % (lab, r0))
                continue
            doc = m.get('docScroll') or [0, 0]
            pagenote = ''
            if doc[0] > doc[1] + 1:
                pagenote = ' PAGE-SCROLLS-X %s' % doc
                fails.append('%s: the page scrolls sideways %s' % (lab, doc))
            if m['n']:
                fails.append('%s: %d element(s) past the edge of the box that clips them: %s'
                             % (lab, m['n'], json.dumps(m['bad'][:3])))
                print('%-11s FAIL %d clipped: %s%s' % (lab, m['n'], json.dumps(m['bad'][:3]), pagenote))
            else:
                print('%-11s ok   ov=%s%s' % (lab, m['ov'], pagenote))
            if m.get('panCount'):
                print('            pan  %s' % json.dumps(m['pan'][:2]))
            for p in m.get('pans') or []:
                if p['scroll'] > p['client']:
                    print('            pan container %s client=%d scroll=%d scrolled-to=%d ofx=%s '
                          'last-child-right-gap-after-scroll=%s'
                          % (p['sel'], p['client'], p['scroll'], p['reachable'], p['ofx'],
                             p['lastRightGap']))
                    if p['reachable'] < p['scroll'] - p['client'] - 1:
                        fails.append('%s: %s cannot be scrolled to its end (%d of %d)'
                                     % (lab, p['sel'], p['reachable'], p['scroll'] - p['client']))
                    if p['lastRightGap'] is not None and p['lastRightGap'] < -1:
                        fails.append('%s: %s still hides its last item by %dpx after scrolling to the end'
                                     % (lab, p['sel'], -p['lastRightGap']))
    finally:
        b.close(); srv.shutdown()

    print()
    if fails:
        print('CLIP GATE FAIL (%d)' % len(fails))
        for f in fails: print(' -', f)
        return 1
    print('CLIP GATE PASS (%d screens, %dx%d)' % (len(SCREENS), a.width, a.height))
    return 0


if __name__ == '__main__':
    sys.exit(main())
