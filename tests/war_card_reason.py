"""Gate: a disabled action card on the country sheet says why it is disabled, and the card stays dead.

The cause was one rule in index.html's m1css block:

    .dlg.sheet .acard>div:not(.th):not(.cap){display:none!important}

It hid every direct div child of an action card except the thumbnail and the caption, so the reason
string the engine renders ("You need a warhead (Military, Nuclear Program)", "Only allies join your
wars") sat in the DOM at a 0x0 rect in two copies, one plain and one class "why". It also swallowed
the in-progress badge (.ip50) and the embassy tag. The fix replaces the blanket with an explicit list
of what is meant to be removed, so an element added to a card later is visible by default.

This gate checks, at 800x720 and 1280x720:
  - a disabled card shows its reason with a non-zero rect, readable text, inside the card;
  - an enabled card shows no reason at all;
  - pressing the disabled card still executes nothing (no queue, no warhead, no action modal) and the
    press reports the reason - the cheap way to make a reason visible would be to make the card live;
  - the in-progress badge is visible on a queued action, inside its card, below the caption, once;
  - the embassy tag and the named removals still behave as they did before the fix;
  - no stray div on any of the five sheet pages (0..4) at either width.

Run: python3 tests/war_card_reason.py
     ROOT=/path/to/tree python3 tests/war_card_reason.py    (another tree, for the red run)
"""
import os, sys, json, time, functools, http.server, threading
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B

ROOT = os.environ.get('ROOT') or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRV = int(os.environ.get('SRVPORT', '10541'))
fails, passes = [], []

BOOT = ("(function(){S.name='T';S.pick=false;beginGame('EGY');closeModal();"
        "var s=document.getElementById('start');if(s)s.style.display='none';"
        "var m=document.getElementById('menu60');if(m)m.style.display='none';"
        "try{P3.st().tut={i:0,done:1}}catch(e){}S.hoff=1;S.speed=0;S.day=150;return 1})()")

TAP = ("(function(){window.__fired=[];"
       "['actClick','toast','openActLocked','openActModal','finish'].forEach(function(k){"
       "if(typeof window[k]!=='function'||window[k].__tap)return;var o=window[k];"
       "var w=function(){try{window.__fired.push(k+'('+[].slice.call(arguments).map(function(x){"
       "return typeof x==='string'?x.slice(0,60):(x&&x.k)||typeof x}).join(',')+')')}catch(e){}"
       "return o.apply(this,arguments)};w.__tap=1;window[k]=w});return 1})()")

OPEN = ("(function(){S.q=%s;openSheet('%s',%d);return 1})()")

STATE = r"""(function(){
  var out={cards:[],named:{},zero:[],stray:[]};
  var d=document.querySelectorAll('.dlg.sheet'); d=d[d.length-1];
  if(!d)return JSON.stringify({err:'no sheet'});
  function vis(e){var cs=getComputedStyle(e);if(cs.display==='none'||cs.visibility==='hidden')return false;
    var r=e.getBoundingClientRect();return r.width>0&&r.height>0}
  [].slice.call(d.querySelectorAll('.acard')).forEach(function(c,i){
    var cr=c.getBoundingClientRect();
    var cap=c.querySelector('.cap'), capr=cap?cap.getBoundingClientRect():{bottom:cr.top};
    var kids=[];
    [].slice.call(c.children).forEach(function(k){
      var r=k.getBoundingClientRect(), cs=getComputedStyle(k);
      var txt=(k.textContent||'').replace(/\s+/g,' ').trim();
      kids.push({cls:String(k.className||''),tag:k.tagName,disp:cs.display,vis:vis(k),fs:parseFloat(cs.fontSize)||0,
                 op:parseFloat(cs.opacity),col:cs.color,w:Math.round(r.width),h:Math.round(r.height),
                 x:Math.round(r.left),y:Math.round(r.top),txt:txt.slice(0,80)});
      /* the reason div the sheet inserts after .cap carries no class - it is the element this gate is
         about. Anything else with a class, or a classless div that is not the reason, is a stray. */
      var known=(k.className===''||k.className==='th'||k.className==='cap'||k.className==='why'||
                 k.className==='p3embtag'||k.className==='p3pendtag'||k.className==='ip50');
      if(k.tagName==='DIV'&&!known&&vis(k)){
        out.stray.push({oc:(c.getAttribute('onclick')||''),cls:String(k.className),txt:txt.slice(0,40)});
      }
    });
    out.cards.push({i:i,oc:(c.getAttribute('onclick')||''),cls:String(c.className),
                    box:[Math.round(cr.left),Math.round(cr.top),Math.round(cr.width),Math.round(cr.height)],
                    capBottom:Math.round(capr.bottom),kids:kids});
  });
  ['p3embtag','p3war','d3btn','pg50','p3pendtag','why'].forEach(function(n){
    var e=d.querySelector('.'+n); out.named[n]=e?getComputedStyle(e).display:'absent'});
  [].slice.call(d.querySelectorAll('*')).forEach(function(e){
    if(e.children.length)return; var t=(e.textContent||'').replace(/\s+/g,' ').trim(); if(t.length<6)return;
    if(getComputedStyle(e).display==='none')return; var r=e.getBoundingClientRect();
    if(r.width===0||r.height===0){var p=e.parentNode;
      if(p&&/p3war/.test(String(p.className||'')))return;
      out.zero.push({cls:String(e.className||''),txt:t.slice(0,40),par:String((p&&p.className)||'').slice(0,30)})}
  });
  return JSON.stringify(out)})()"""

def ok(name, cond, detail=''):
    if cond: passes.append(name); print('PASS %s :: %s' % (name, detail))
    else: fails.append(name); print('FAIL %s :: %s' % (name, detail))

def card_by(st, k):
    for c in st['cards']:
        if k in c['oc']: return c
    return None

def extra(c):
    return [k for k in c['kids'] if k['cls'] not in ('th','cap','why') and k['vis']]

def main():
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', SRV), h)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    for (w, hh) in [(800, 720), (1280, 720)]:
        W = '%dx%d' % (w, hh)
        b = B(w, hh, 1)
        try:
            b.go('http://127.0.0.1:%d/index.html' % SRV, 8); time.sleep(1.2)
            b.ev(BOOT); time.sleep(1.0)
            iso = b.ev("(function(){return Object.keys(CD).filter(function(k){return k!==MY})[0]})()")
            b.ev(TAP)
            # war page with one queued action so the badge is in play
            b.ev(OPEN % ("[{t:'act',k:'spy',iso:'%s',left:3}]" % iso, iso, 1)); time.sleep(0.8)
            st = json.loads(b.ev(STATE))

            nk = card_by(st, "actClick('nuke')")
            r = extra(nk)[0] if nk and extra(nk) else None
            ok('%s Nuclear War shows why it is disabled' % W,
               bool(r) and 'warhead' in r['txt'].lower(),
               'reason=%r vis=%s rect=%dx%d' % (r['txt'][:46], r['vis'], r['w'], r['h']) if r else 'no visible child')
            if r:
                box = nk['box']
                inside = r['x'] >= box[0]-1 and r['x']+r['w'] <= box[0]+box[2]+1 and r['y'] >= box[1]-1
                ok('%s Nuclear War reason is inside the card and readable' % W,
                   inside and r['h'] >= 8 and r['fs'] >= 10 and r['op'] > 0.5,
                   'inside=%s rect=%dx%d @%d,%d font=%s opacity=%s card=%s' % (inside, r['w'], r['h'], r['x'], r['y'], r['fs'], r['op'], box))
            else:
                ok('%s Nuclear War reason is inside the card and readable' % W, False, 'no visible reason')

            ak = card_by(st, "actClick('askatk')")
            r2 = extra(ak)[0] if ak and extra(ak) else None
            ok('%s Ask to Attack a State shows why it is disabled' % W,
               bool(r2) and 'allies' in r2['txt'].lower(),
               'reason=%r rect=%dx%d' % (r2['txt'][:46], r2['w'], r2['h']) if r2 else 'no visible child')

            ins = card_by(st, "actClick('insult')")
            ok('%s an enabled card (Insult) shows no reason' % W,
               ins is not None and len(extra(ins)) == 0,
               'extra visible children=%s' % (json.dumps([k['txt'][:30] for k in extra(ins)]) if ins else 'card missing'))

            # the badge
            badge = [k for k in (card_by(st, "actClick('spy')") or {}).get('kids', []) if k['cls'] == 'ip50']
            ok('%s in-progress badge is visible on a queued action' % W,
               bool(badge) and badge[0]['vis'] and 'progress' in badge[0]['txt'].lower(),
               'badge=%r rect=%dx%d @%d,%d' % (badge[0]['txt'], badge[0]['w'], badge[0]['h'], badge[0]['x'], badge[0]['y']) if badge else 'no .ip50')
            spy = card_by(st, "actClick('spy')")
            if badge and spy:
                bg = badge[0]
                ok('%s in-progress badge sits inside its card below the caption' % W,
                   bg['y'] >= spy['capBottom']-1 and bg['x'] >= spy['box'][0]-1 and bg['x']+bg['w'] <= spy['box'][0]+spy['box'][2]+1,
                   'badge y=%d capBottom=%d card=%s' % (bg['y'], spy['capBottom'], spy['box']))
                ok('%s exactly one in-progress badge per queued card' % W,
                   len([k for k in spy['kids'] if k['cls'] in ('ip50','p3pendtag') and k['vis']]) == 1,
                   'visible badges=%s' % [k['cls'] for k in spy['kids'] if k['cls'] in ('ip50','p3pendtag') and k['vis']])
            else:
                ok('%s in-progress badge sits inside its card below the caption' % W, False, 'no badge or card')
                ok('%s exactly one in-progress badge per queued card' % W, False, 'no badge or card')

            # press the disabled card
            before = b.ev("(function(){return JSON.stringify({q:(S.q||[]).length,nukes:S.nukes|0,day:S.day,modals:document.querySelectorAll('.dlg.mdl').length})})()")
            b.ev("(function(){var e=document.querySelector('.acard[onclick*=\"actClick(\\'nuke\\')\"]');var r=e.getBoundingClientRect();window.__nx=Math.round(r.left+r.width/2);window.__ny=Math.round(r.top+r.height/2);return 1})()")
            nx = b.ev("window.__nx"); ny = b.ev("window.__ny")
            b.cmd('Input.dispatchMouseEvent', type='mouseMoved', x=nx, y=ny, button='none')
            b.cmd('Input.dispatchMouseEvent', type='mousePressed', x=nx, y=ny, button='left', clickCount=1)
            b.cmd('Input.dispatchMouseEvent', type='mouseReleased', x=nx, y=ny, button='left', clickCount=1)
            time.sleep(0.5)
            after = json.loads(b.ev("(function(){return JSON.stringify({q:(S.q||[]).length,nukes:S.nukes|0,day:S.day,modals:document.querySelectorAll('.dlg.mdl').length})})()"))
            fired = b.ev("(function(){return JSON.stringify(window.__fired||[])})()")
            bef = json.loads(before)
            ok('%s pressing the disabled card executes nothing' % W,
               after['q'] == bef['q'] and after['nukes'] == bef['nukes'] and after['day'] == bef['day'],
               'fired=%s  queue %d->%d nukes %d->%d' % (fired, bef['q'], after['q'], bef['nukes'], after['nukes']))
            ok('%s the press reports the reason instead' % W,
               'warhead' in (fired or '').lower() or 'openActLocked' in (fired or ''),
               'fired=%s' % (fired or '')[:150])

            # #p3war was deleted (372191ae): the sheet's page door is the five-pentagon strip, not a
            # leftover row. An absence assertion on its own proves nothing - three gates tonight passed on
            # a page where the feature never ran - so the door is proved by pressing it: SH.pg must move.
            # d3btn stays asserted the other way round: 36f01f1 took it out of the hide list because it is
            # the only entry point to the dossier, and tests/sheet_hidden_reach.py presses it at both widths.
            nm = st['named']
            ok('%s the deleted #p3war row is gone' % W, nm.get('p3war') == 'absent', 'p3war=%s' % nm.get('p3war'))
            ok('%s the dossier button stays visible' % W, nm.get('d3btn') == 'flex', 'd3btn=%s' % nm.get('d3btn'))
            PAGER = ("(function(){var best=null;"
                     "document.querySelectorAll('div').forEach(function(e){"
                     "var ch=[].slice.call(e.children).filter(function(c){var r=c.getBoundingClientRect();"
                     "return r.width>20&&r.height>20});"
                     "if(ch.length!==5)return;var rs=ch.map(function(c){return c.getBoundingClientRect()});"
                     "var yc=rs.map(function(r){return r.top+r.height/2});"
                     "if(Math.max.apply(null,yc)-Math.min.apply(null,yc)>14)return;"
                     "var w=rs.map(function(r){return r.width});"
                     "if(Math.max.apply(null,w)-Math.min.apply(null,w)>Math.max.apply(null,w)*0.35)return;"
                     "best={c:rs.map(function(r){return [Math.round(r.left+r.width/2),Math.round(r.top+r.height/2)]}),n:ch.length};});"
                     "return JSON.stringify(best)})()")
            pen = json.loads(b.ev(PAGER) or 'null')
            pg0 = b.ev("(function(){return typeof SH!=='undefined'?SH.pg:-1})()")
            ok('%s the five-pentagon page door is on screen' % W, bool(pen) and pen.get('n') == 5,
               'pager=%s' % json.dumps(pen))
            if pen:
                idx = 2 if pg0 != 2 else 3
                px, py = pen['c'][idx]
                b.cmd('Input.dispatchMouseEvent', type='mouseMoved', x=px, y=py, button='none')
                b.cmd('Input.dispatchMouseEvent', type='mousePressed', x=px, y=py, button='left', clickCount=1)
                b.cmd('Input.dispatchMouseEvent', type='mouseReleased', x=px, y=py, button='left', clickCount=1)
                time.sleep(0.7)
                pg1 = b.ev("(function(){return SH.pg})()")
                ok('%s pressing the door moves the sheet to the next page' % W, pg1 != pg0,
                   'SH.pg %s -> %s pressing pentagon %d at %s' % (pg0, pg1, idx, pen['c'][idx]))
            else:
                ok('%s pressing the door moves the sheet to the next page' % W, False, 'no pager found')

            ok('%s no stray div among the war page cards' % W, not st['stray'] and not st['zero'],
               'stray=%s zeroRect=%s' % (json.dumps(st['stray'])[:160], json.dumps(st['zero'])[:160]))

            # the other four pages
            for pg in (0, 2, 3, 4):
                b.ev(OPEN % ("[{t:'act',k:'spy',iso:'%s',left:3}]" % iso, iso, pg)); time.sleep(0.7)
                s2 = json.loads(b.ev(STATE))
                ok('%s page %d has no stray card div' % (W, pg), not s2['stray'] and not s2['zero'],
                   'cards=%d stray=%s zeroRect=%s' % (len(s2['cards']), json.dumps(s2['stray'])[:160], json.dumps(s2['zero'])[:160]))
                if pg == 0:
                    n2 = s2['named']
                    # 'absent' is the stronger form of hidden: the embassy tile's START HERE badge is no
                    # longer created at all (ref09 draws that tile plain), so there is nothing to hide.
                    ok('%s embassy tag stays hidden on the embassy card' % W,
                       n2.get('p3embtag') in ('none', 'absent'),
                       'p3embtag=%s' % n2.get('p3embtag'))
        finally:
            b.close()
    srv.shutdown()
    print('\n%d passed, %d failed' % (len(passes), len(fails)))
    if fails:
        print('FAILED:'); [print('  ' + f) for f in fails]
        sys.exit(1)

main()
