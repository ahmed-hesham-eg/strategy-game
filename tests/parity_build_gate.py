#!/usr/bin/env python3
"""parity_build_gate.py - the Construction panel must be MA 3's panel, not our invention.

Four things MA 3's build panel does. If ours cannot do them, ours is not a parity build.
  A. a category rail across the top, each tab switching the grid
  B. a building card opens a Quantity dialog with a quantity field and the cost it will charge
  C. a queued card shows its finish date, in every tab, and the date stays inside its card
  D. the power category header states the electricity surplus or deficit

C is checked per tab at both player viewports, through the real path: press the card, press Build,
read the date off the card that comes back. Before each attempt that building's queue is cleared,
so "it queued" cannot pass on state left by an earlier tab. State prep is limited to what makes a
tab reachable at all: resources and coins are topped up, and research levels are raised, because at
game start every building in the Trade tab is research-gated and its card opens no quantity dialog.
Buildings are still refused by real rules (a missing deposit, for example), so a tab walks up to
four candidates and reports the refusal it saw if none of them queue.

The date is matched as a rendered date (12-19-2025, 12.19.2025, 2025-12-19), not as a day count:
an earlier version of this gate scanned for "25 d." and reported "no finish day" on a card that
was showing one.

The close animation leaves a .ghost60 clone of a dialog in the body; every query here is scoped to
the live container (#f1/#fl for the panel, #f2 for the modal) and drops ghosts, because a ghost
clone intercepts clicks and answers queries with the previous screen.

Usage: python3 tests/parity_build_gate.py [--game /path/to/index.html] [--shots DIR]
Exit 0 = all four hold, 1 = at least one does not (the message names tab and viewport).
"""
import sys, os, re, time, json, functools, http.server, threading, argparse

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from cdp import B

VIS = ("function vis(e){var q=e.getBoundingClientRect();if(q.width<4||q.height<4)return false;"
       "var c=getComputedStyle(e);return c.display!=='none'&&c.visibility!=='hidden'&&+c.opacity>0.02}")

# live containers, ghosts dropped: #f1/#fl hold the panel, #f2 holds a modal
LIVE = ("function panel(){return [].slice.call(document.querySelectorAll('#f1 .dlg:not(.ghost60),#fl .dlg:not(.ghost60)'))"
        ".filter(function(x){return x.getClientRects().length}).pop()||null}"
        "function modal(){return [].slice.call(document.querySelectorAll('#f2 .dlg:not(.ghost60)'))"
        ".filter(function(x){return x.getClientRects().length}).pop()||null}"
        "function deGhost(){[].slice.call(document.querySelectorAll('.ghost60')).forEach(function(e){e.remove()})}")

RAIL = ("(function(){" + VIS + LIVE + "var d=panel();if(!d)return {err:'no panel'};"
        "var t=[].slice.call(d.querySelectorAll('.btab'));"
        "return {n:t.length,clickable:t.filter(function(x){return x.getAttribute('onclick')}).length}})()")

# first card in the current tab: its id, its centre for a real click
CARD = ("(function(){" + VIS + LIVE +
        "var d=panel();if(!d)return {err:'no panel'};"
        "var c=[].slice.call(d.querySelectorAll('.bcard')).filter(vis)[0];"
        "if(!c)return {err:'no building card'};"
        "var m=/openBuildModal\\('(\\w+)'\\)/.exec(c.getAttribute('onclick')||'');"
        "var r=c.getBoundingClientRect();"
        "return {id:m?m[1]:null,x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2),"
        "name:(c.querySelector('.bname')||{}).textContent}})()")

# the quantity dialog for the card that was just pressed
QDLG = ("(function(){" + VIS + LIVE +
        "var d=modal();if(!d)return {err:'no quantity dialog'};"
        "var q=document.getElementById('bmq');"
        "var t=(d.textContent||'').replace(/\\s+/g,' ');"
        "var go=[].slice.call(d.querySelectorAll('.btn')).filter(function(x){return /^Build/i.test((x.textContent||'').trim())})[0];"
        "if(go&&go.scrollIntoView)go.scrollIntoView({block:'center'});"
        "var gr=go?go.getBoundingClientRect():null;"
        "return {hasQ:!!q,hasCost:(/Cost|price/i.test(t)||!!d.querySelector('.crow')),"
        "confirm:gr?{x:Math.round(gr.left+gr.width/2),y:Math.round(gr.top+gr.height/2),"
        "inview:(gr.top>=0&&gr.bottom<=innerHeight),t:(go.textContent||'').replace(/\\s+/g,' ').trim().slice(0,30)}:null,"
        "title:((d.querySelector('.bn')||{}).textContent||'').replace(/\\s+/g,' ').trim().slice(0,40)}})()")

HEAD = ("(function(){" + VIS + LIVE +
        "var d=panel();if(!d)return {err:'no panel'};"
        "return {head:((d.querySelector('.bn')||{}).textContent||'').replace(/\\s+/g,' ').trim()}})()")

TABIDS = ("(function(cat){try{return BLD.filter(function(b){return b.cat===cat}).map(function(b){return b.id})}"
          "catch(e){return null}})")

# clear this building's queue, open its tab, hand back the card to press
PREP = ("(function(cat,id){" + VIS + LIVE +
        "var Q=String.fromCharCode(39);"
        "deGhost();"
        "try{closeModal()}catch(e){}"
        "try{openBuild()}catch(e){return {err:'build panel did not open'}}"
        "try{S.q=(S.q||[]).filter(function(x){return !(x.t==='build'&&x.id===id)});S.bq[id]=0;"
        "var bb=BYID[id];for(var rr in bb.cost){S.res[rr]=Math.max(S.res[rr]||0,1e7)}"
        "S.coins=Math.max(S.coins,1e9);"
        "for(var k in S.rs){S.rs[k]=S.rs[k].map(function(r){return r.map(function(){return 5})})}"
        "}catch(e){return {err:'state prep failed: '+e}}"
        "try{BC=cat;renderBuild()}catch(e){return {err:'tab did not render'}}"
        "var d=panel();if(!d)return {err:'no panel'};"
        "var c=[].slice.call(d.querySelectorAll('.bcard')).filter(function(x){"
        "return (x.getAttribute('onclick')||'').indexOf(Q+id+Q)>=0})[0];"
        "if(!c)return {err:'the card for '+id+' is not in the grid'};"
        "var r=c.getBoundingClientRect();"
        "return {id:id,pre_date:!!c.querySelector('.dt38'),"
        "x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2),"
        "w:Math.round(r.width),h:Math.round(r.height)}})")

# read the finish date on the queued card, against its own card box and against its neighbours
READDATE = r"""(function(cat,id){
 var VIS=%(vis)s;%(live)s
 deGhost();
 var d=panel();if(!d)return {err:'no panel after the build'};
 var cards=[].slice.call(d.querySelectorAll('.bcard'));
 var card=null,idx=-1;
 cards.forEach(function(x,i){if((x.getAttribute('onclick')||'').indexOf(id)>=0){card=x;idx=i}});
 if(!card)return {err:'no card for '+id+' in this tab'};
 var cr=card.getBoundingClientRect();
 var RE=/\d{1,2}[.\/-]\d{1,2}[.\/-]\d{2,4}|\d{4}-\d{1,2}-\d{1,2}/;
 var hit=null;
 [].slice.call(card.querySelectorAll('*')).forEach(function(e){
   if(hit)return;
   if(e.children.length)return;
   var t=(e.textContent||'').trim();
   if(RE.test(t)&&e.getClientRects().length)hit=e;
 });
 if(!hit){
   var any=(card.textContent||'').match(RE);
   if(any)return {name:id,date:any[0],cls:null,boxed:false,on_sibling:[],
                  note:'date in the card text but in no element of its own',
                  text:(card.textContent||'').replace(/\s+/g,' ').slice(0,90)};
   return {err:'no finish date on the queued card',
           text:(card.textContent||'').replace(/\s+/g,' ').slice(0,110)};
 }
 var hr=hit.getBoundingClientRect();
 var sib=[];
 cards.forEach(function(o,i){
   if(o===card)return;
   var orr=o.getBoundingClientRect();
   if(hr.left<orr.right&&hr.right>orr.left&&hr.top<orr.bottom&&hr.bottom>orr.top)
     sib.push({card:i,box:[Math.round(orr.left),Math.round(orr.top),Math.round(orr.right),Math.round(orr.bottom)]});
 });
 var clip=null,el=card;
 while(el&&el!==document.body){
   var cs=getComputedStyle(el);
   if(cs.overflow!=='visible'||cs.overflowX!=='visible'||cs.overflowY!=='visible'){
     var ar=el.getBoundingClientRect();
     if(hr.right>ar.right+1||hr.bottom>ar.bottom+1||hr.left<ar.left-1||hr.top<ar.top-1){
       clip={el:(el.className||el.id),by:[Math.round(hr.right-ar.right),Math.round(hr.bottom-ar.bottom),
             Math.round(ar.left-hr.left),Math.round(ar.top-hr.top)]};
       break;
     }
   }
   el=el.parentElement;
 }
 return {name:id,idx:idx,date:(hit.textContent||'').trim(),cls:hit.className,boxed:true,
   count_text:((card.querySelector('.bcnt')||{}).textContent||'').replace(/\s+/g,' ').trim(),
   card:[Math.round(cr.left),Math.round(cr.top),Math.round(cr.right),Math.round(cr.bottom)],
   date_box:[Math.round(hr.left),Math.round(hr.top),Math.round(hr.right),Math.round(hr.bottom)],
   inside_card:(hr.right<=cr.right+1&&hr.bottom<=cr.bottom+1&&hr.left>=cr.left-1&&hr.top>=cr.top-1),
   overflow_card:[Math.round(hr.right-cr.right),Math.round(hr.bottom-cr.bottom)],
   on_sibling:sib,clipped_by:clip}})"""


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--game', default=os.path.join(os.path.dirname(HERE), 'index.html'))
    ap.add_argument('--shots', default=None)
    a = ap.parse_args()
    root = os.path.dirname(os.path.abspath(a.game))

    class H(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *x): pass
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 8974), functools.partial(H, directory=root))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    os.environ['PORT'] = '9974'
    b = B(390, 844, 1)
    fails = []

    def press(x, y):
        b.cmd('Input.dispatchMouseEvent', type='mousePressed', x=x, y=y, button='left', clickCount=1)
        time.sleep(0.06)
        b.cmd('Input.dispatchMouseEvent', type='mouseReleased', x=x, y=y, button='left', clickCount=1)

    def toast():
        return b.ev("(function(){var t=document.getElementById('toast');return t?(t.textContent||'').replace(/\\s+/g,' ').trim().slice(0,90):''})()")

    try:
        b.go('http://127.0.0.1:8974/index.html', 3.5)
        for _ in range(25):
            if b.ev("!!(navigator.serviceWorker&&navigator.serviceWorker.controller)"): break
            time.sleep(0.4)
        b.ev("P3.testGame('EGY');try{closeModal()}catch(e){};S.hoff=1;S.speed=0;"
             "var s=document.getElementById('start');if(s)s.style.display='none';"
             "document.querySelectorAll('.ghost60').forEach(function(e){e.remove()})")
        time.sleep(0.6)
        b.ev("(function(){" + LIVE + "deGhost();try{openBuild()}catch(e){}})()")
        time.sleep(1.0)

        rail = b.ev(RAIL)
        print('A rail   :', json.dumps(rail))
        if not isinstance(rail, dict) or rail.get('n', 0) < 3 or rail.get('clickable', 0) < 3:
            fails.append('A: no category rail with at least three switchable tabs')

        card = b.ev(CARD)
        if not isinstance(card, dict) or card.get('err'):
            fails.append('B: %s' % (card or {}).get('err', 'no building card'))
        else:
            press(card['x'], card['y'])
            time.sleep(0.8)
            q = b.ev(QDLG)
            print('B qdlg   :', json.dumps(q)[:240])
            if not isinstance(q, dict) or not q.get('hasQ'):
                fails.append('B: a building card did not open a quantity dialog (%s)' % json.dumps(q)[:120])
            elif not q.get('hasCost'):
                fails.append('B: the quantity dialog states no cost')
            elif not q.get('confirm'):
                fails.append('B: the quantity dialog has no Build button')
            b.ev("(function(){" + LIVE + "deGhost();try{closeModal()}catch(e){}})()")
            time.sleep(0.4)

        cats = b.ev("(function(){try{return CATS.map(function(c){return c[0]})}catch(e){return null}})()")
        print('   tabs  :', cats)

        for (vw, vh) in ((390, 844), (844, 477)):
            b.view(vw, vh); time.sleep(0.6)
            for cat in (cats or ['p']):
                ids = b.ev(TABIDS + "('%s')" % cat) or []
                got = None
                refused = []
                for bid in ids[:4]:
                    p = b.ev("(" + PREP + ")('%s','%s')" % (cat, bid))
                    if not isinstance(p, dict) or p.get('err'):
                        refused.append('%s: %s' % (bid, (p or {}).get('err', 'no result')))
                        continue
                    if cat == 'p':
                        head = b.ev(HEAD)
                        if not isinstance(head, dict) or not re.search(r'Electricity (surplus|deficit)', head.get('head') or ''):
                            fails.append('D %dx%d: the power header states no electricity surplus or deficit (%s)'
                                         % (vw, vh, (head or {}).get('head')))
                    press(p['x'], p['y'])
                    time.sleep(0.7)
                    q = b.ev(QDLG)
                    if not isinstance(q, dict) or not q.get('confirm'):
                        refused.append('%s: no quantity dialog with a Build button (%s)' % (bid, json.dumps(q)[:90]))
                        continue
                    press(q['confirm']['x'], q['confirm']['y'])
                    time.sleep(0.6)
                    queued = b.ev("(function(id){return (S.bq&&S.bq[id])||0})('%s')" % bid)
                    if not queued:
                        refused.append('%s: %s' % (bid, toast() or 'the Build press did not queue it'))
                        continue
                    b.ev("(function(){" + LIVE + "deGhost();try{closeModal()}catch(e){};try{openBuild()}catch(e){};"
                         "try{BC='%s';renderBuild()}catch(e){}})()" % cat)
                    time.sleep(0.5)
                    r = b.ev(READDATE % {'vis': VIS, 'live': LIVE} + "('%s','%s')" % (cat, bid))
                    if isinstance(r, dict) and not r.get('err'):
                        got = r
                    else:
                        got = r or {'err': 'no result'}
                    break
                if got is None:
                    fails.append('C %dx%d %s: no building in this tab could be queued (%s)'
                                 % (vw, vh, cat, '; '.join(refused)[:160]))
                    print('C %dx%d %-2s : FAIL nothing queued  [%s]' % (vw, vh, cat, '; '.join(refused)[:120]))
                    continue
                if got.get('err'):
                    fails.append('C %dx%d %s: %s' % (vw, vh, cat, got['err']))
                    print('C %dx%d %-2s : FAIL %s' % (vw, vh, cat, got['err']))
                    if got.get('text'): print('                 card text: %s' % got['text'])
                    continue
                ok = bool(got.get('date')) and got.get('inside_card') is not False \
                     and not got.get('clipped_by') and not got.get('on_sibling')
                print('C %dx%d %-2s : %s %-10s date=%-13s count=%-8s card=%s date_box=%s inside=%s overflow=%s sibling=%s%s'
                      % (vw, vh, cat, 'ok  ' if ok else 'FAIL', got.get('name'), got.get('date'),
                         got.get('count_text'), got.get('card'), got.get('date_box'),
                         got.get('inside_card'), got.get('overflow_card'),
                         json.dumps(got.get('on_sibling')), (' clipped=' + json.dumps(got['clipped_by'])) if got.get('clipped_by') else ''))
                if not got.get('date'):
                    fails.append('C %dx%d %s: no finish date on the queued card' % (vw, vh, cat))
                elif got.get('inside_card') is False:
                    fails.append('C %dx%d %s: the finish date "%s" sits outside its card (overflow %s)'
                                 % (vw, vh, cat, got['date'], got.get('overflow_card')))
                if got.get('on_sibling'):
                    fails.append('C %dx%d %s: the finish date "%s" is drawn over another card (%s)'
                                 % (vw, vh, cat, got['date'], json.dumps(got['on_sibling'])))
                if got.get('clipped_by'):
                    fails.append('C %dx%d %s: the finish date "%s" is clipped by %s (%s)'
                                 % (vw, vh, cat, got['date'], got['clipped_by'].get('el'), got['clipped_by'].get('by')))
            if a.shots:
                os.makedirs(a.shots, exist_ok=True)
                b.ev("(function(){" + LIVE + "deGhost();try{closeModal()}catch(e){};try{openBuild()}catch(e){};"
                     "try{BC='p';renderBuild()}catch(e){}})()")
                time.sleep(0.5)
                b.shot('parity_build_%dx%d' % (vw, vh))
    finally:
        b.close(); srv.shutdown()

    print()
    if fails:
        print('PARITY BUILD GATE FAIL (%d)' % len(fails))
        for f in fails: print(' -', f)
        return 1
    print('PARITY BUILD GATE PASS (rail, quantity dialog with cost, finish date inside its card on every tab at both viewports, electricity header)')
    return 0


if __name__ == '__main__':
    sys.exit(main())
