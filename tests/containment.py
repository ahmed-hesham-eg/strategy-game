#!/usr/bin/env python3
"""containment.py - does a card's own text stay inside the card's box?

Required field on every bundle that touches a card or a panel: for each card, the four
overflow numbers (left, top, right, bottom) of the card's text against the card's own
border box, read from the merged tree at a stated viewport. Positive = text outside the
box; negative = clearance in px.

Why DOM rects and not pixels: the map behind a card is full of dark ink, so a screenshot
test for "ink outside the parchment" reports thousands of false positives on a card that
is demonstrably clean (measured 2026-12-07: 6,384-9,716 such pixels on a correct card).
Layout containment comes from DOM rects. Paint problems - a fade eating the bottom of a
line - come from an ink-row profile and an A/B with the offending rule killed, because a
pseudo-element overlay moves no layout and would pass this gate while still dimming text.

Usage:
  python3 tests/containment.py [--game PATH] [--w 1280] [--h 576] [--json] [--tolerance 0.5]
Exit 0 = every text node of every listed card inside its border box on all four edges.
"""
import sys, os, time, json, argparse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B

# name, selector, opener (JS), what it is
CASES = [
    ('pop', '.dlg.m3pop', 'window.popRules()', 'population card (ref25)'),
    ('vic', '.dlg.m3vic', 'window.openVictory()', 'space-victory panel (ref13)'),
    ('res', '.dlg.m3res', 'window.openRes()', 'resources card (ref18)'),
]

PROBE = r"""(function(sel){
  var d=document.querySelector(sel); if(!d) return {found:false};
  var cs=getComputedStyle(d), q=d.getBoundingClientRect();
  var bl=parseFloat(cs.borderLeftWidth)||0, br=parseFloat(cs.borderRightWidth)||0,
      bt=parseFloat(cs.borderTopWidth)||0, bb=parseFloat(cs.borderBottomWidth)||0;
  var inner={l:q.left+bl, t:q.top+bt, r:q.right-br, b:q.bottom-bb};
  var tw=document.createTreeWalker(d, NodeFilter.SHOW_TEXT, null);
  var n, bbox=null, worst={left:0,top:0,right:0,bottom:0}, spills=[], nodes=0, clipped=0, clipbox=null;
  while(n=tw.nextNode()){
    if(!n.nodeValue || !n.nodeValue.trim()) continue;
    var rg=document.createRange(); rg.selectNodeContents(n);
    var rs=rg.getClientRects();
    for(var i=0;i<rs.length;i++){
      var r=rs[i]; if(r.width<1||r.height<1) continue;
      nodes++;
      if(!bbox) bbox={l:r.left,t:r.top,r:r.right,b:r.bottom};
      bbox.l=Math.min(bbox.l,r.left); bbox.t=Math.min(bbox.t,r.top);
      bbox.r=Math.max(bbox.r,r.right); bbox.b=Math.max(bbox.b,r.bottom);
      // A text node inside a real scroll container (overflow auto|scroll AND scrollHeight>clientHeight,
      // box inside the card) is clipped by that container, not spilled out of the card. overflow:hidden
      // alone is not a scroll clip - it can be a decorative band - so it does not qualify.
      var clip=null, a=n.parentNode;
      while(a && a!==d){var acs=getComputedStyle(a);
        if(/auto|scroll/.test(acs.overflowY)||/auto|scroll/.test(acs.overflowX)){
          var aq=a.getBoundingClientRect();
          var inside=(aq.left>=inner.l-0.5 && aq.top>=inner.t-0.5 && aq.right<=inner.r+0.5 && aq.bottom<=inner.b+0.5);
          if(inside && (a.scrollHeight>a.clientHeight+1 || a.scrollWidth>a.clientWidth+1)){clip=a;break}}
        a=a.parentNode}
      var cbox=null;
      if(clip){var cq=clip.getBoundingClientRect(); cbox=R({l:cq.left,t:cq.top,r:cq.right,b:cq.bottom});
        if(!clipbox) clipbox=cbox;
        var co=Math.max(0,cq.bottom-inner.b), cu=Math.max(0,inner.t-cq.top), cl=Math.max(0,inner.l-cq.left), cr=Math.max(0,cq.right-inner.r);
        worst.bottom=Math.max(worst.bottom,co); worst.top=Math.max(worst.top,cu);
        worst.left=Math.max(worst.left,cl); worst.right=Math.max(worst.right,cr);
        clipped=(clipped||0)+1;
        if(co>0.5||cu>0.5||cl>0.5||cr>0.5) spills.push({text:n.nodeValue.trim().slice(0,40),via:'clip-container',
          down:+co.toFixed(1),up:+cu.toFixed(1),left:+cl.toFixed(1),right:+cr.toFixed(1),box:cbox});
        continue}
      var ov=Math.max(0,r.bottom-inner.b), ou=Math.max(0,inner.t-r.top),
          ol=Math.max(0,inner.l-r.left), orr=Math.max(0,r.right-inner.r);
      if(ov>0.5||ou>0.5||ol>0.5||orr>0.5) spills.push({text:n.nodeValue.trim().slice(0,48),
        down:+ov.toFixed(1),up:+ou.toFixed(1),left:+ol.toFixed(1),right:+orr.toFixed(1)});
      worst.bottom=Math.max(worst.bottom,ov); worst.top=Math.max(worst.top,ou);
      worst.left=Math.max(worst.left,ol); worst.right=Math.max(worst.right,orr);
    }
  }
  function R(o){return o?[+o.l.toFixed(1),+o.t.toFixed(1),+o.r.toFixed(1),+o.b.toFixed(1)]:null}
  return {found:true, nodes:nodes, clipped_by_inner_scroller:clipped, clip_box:clipbox,
    box:R({l:q.left,t:q.top,r:q.right,b:q.bottom}),
    inner:R(inner), text:R(bbox),
    clearance:{left:+(bbox?bbox.l-inner.l:0).toFixed(1), top:+(bbox?bbox.t-inner.t:0).toFixed(1),
               right:+(inner.r-(bbox?bbox.r:0)).toFixed(1), bottom:+(inner.b-(bbox?bbox.b:0)).toFixed(1)},
    overflow:{left:+worst.left.toFixed(1),top:+worst.top.toFixed(1),
              right:+worst.right.toFixed(1),bottom:+worst.bottom.toFixed(1)},
    spills:spills};
})"""

DISMISS = r"""(function(){
  function hit(r){return r&&r.width>4&&r.height>4}
  var any=document.getElementById('pbCont'); if(any){var q=any.getBoundingClientRect(); if(hit(q)) any.click();}
  document.querySelectorAll('button,div,span').forEach(function(e){
    var t=(e.textContent||'').trim();
    if(t==='Continue'||t==='Never show'){var r=e.getBoundingClientRect(); if(hit(r)) e.click();}
  });
  document.querySelectorAll('.dlg .xb').forEach(function(e){var r=e.getBoundingClientRect(); if(hit(r)) e.click();});
  return 1;
})()"""

ap = argparse.ArgumentParser()
ap.add_argument('--game', default=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'index.html'))
ap.add_argument('--w', type=int, default=1280)
ap.add_argument('--h', type=int, default=576)
ap.add_argument('--tolerance', type=float, default=0.5)
ap.add_argument('--json', action='store_true')
args = ap.parse_args()
BASE_PORT = int(os.environ.get('PORT', '9531'))
url = 'file://' + os.path.abspath(args.game)

out, fails = [], 0
for idx, (name, sel, opener, what) in enumerate(CASES):
    os.environ['PORT'] = str(BASE_PORT + idx)   # one browser per case, one port each
    b = B(args.w, args.h, 1)
    try:
        b.go(url, wait=6)
        b.ev(DISMISS); time.sleep(1.0)
        b.ev(DISMISS); time.sleep(0.6)
        got = b.ev('(function(){try{%s;return 1}catch(e){return "err:"+e.message}})()' % opener)
        time.sleep(1.6)
        res = b.ev(PROBE + '(%s)' % json.dumps(sel)) or {'found': False}
        res['case'] = name; res['what'] = what; res['opener'] = opener
        res['viewport'] = '%dx%d' % (args.w, args.h)
        res['opener_result'] = got
        if not res.get('found'):
            print('%-4s %-28s NO CARD (%s) at %dx%d' % (name, what, opener, args.w, args.h))
            fails += 1
        else:
            o = res['overflow']
            bad = any(v > args.tolerance for v in o.values())
            if bad: fails += 1
            print('%-4s %-28s box %s  text %s  overflow L%s T%s R%s B%s  clearance L%s T%s R%s B%s  %s'
                  % (name, what, res['box'], res['text'], o['left'], o['top'], o['right'], o['bottom'],
                     res['clearance']['left'], res['clearance']['top'], res['clearance']['right'],
                     res['clearance']['bottom'], 'SPILL' if bad else 'contained'))
            if res.get('clipped_by_inner_scroller'):
                print('       %d text node(s) clipped by an inner scroller at %s (inside the card: %s)'
                      % (res['clipped_by_inner_scroller'], res['clip_box'], 'yes' if not bad else 'no'))
            for s in res['spills'][:6]:
                print('       spill: %r down=%s up=%s left=%s right=%s' % (s['text'], s['down'], s['up'], s['left'], s['right']))
        out.append(res)
    finally:
        b.close()

if args.json:
    print(json.dumps(out, indent=2))
print('PASS containment (%d card(s) at %dx%d)' % (len(CASES), args.w, args.h) if fails == 0
      else 'FAIL containment: %d card(s) with text outside the box' % fails)
sys.exit(0 if fails == 0 else 1)
