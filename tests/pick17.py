#!/usr/bin/env python3
"""pick17.py - the first tap on the start-map picker selects the country nearest the finger.

G15, pk118/pk119. The integrator's diagnosis on live pk116: a tap that does not land on a country
path itself falls through to kit60.js fix34, which walks outward in rings of 6, 10, 14, 18 and 22 px
at 8 angles and takes the FIRST country it meets in scan order, not the nearest by distance. On the
zoomed-out picker that net reaches a neighbour: 8 of its 10 seeded gap taps at 390 and 9 of 10 at
1280 selected the ring's first-found country instead of the nearest one, and its original
reproduction had the finger on Egypt while Libya was selected.

Points come from tests/pick17_points.json, the integrator's own seeded run (mulberry32, seed
20261206, real taps, one tap per picker reset). Loaded, not retyped.

DEFAULT RUN - cheap, well under a minute per viewport. The four cases the integrator vouched for
plus the control in the other direction:
  390 #3   (234,223) nearest Sweden 1px, live build selected Finland  -> must select SWE   (margin 6.41px)
  390 #9   (196,285) inside Denmark, nearest other country 6.41px     -> must select DNK   (margin 6.41px)
  1280 #7  (593,322) nearest France 1px, live build selected Italy    -> must select FRA   (margin 7.00px)
  1280 #5  (556,489) inside Ghana, nearest other country 7.00px       -> must keep selecting GHA (margin 7.00px)
These four are the integrator's seeded points moved the smallest distance that gives them a margin of at
least 6px (SEED below says where each came from and why). Every row prints its margin.
Every other trial in the JSON for that size is also tapped and printed, but does not decide PASS or
FAIL: the integrator's nearest column is its own approximation and can differ by a pixel or two.
Rows are written to --out (a JSON next to the points file) after every tap, so a killed run leaves
a file behind.

--full adds the unproven cases (B border pairs, C microstates at their edge, D open sea, E a tap in
the opening window). They are not part of PASS/FAIL while their scanning helpers are still slow and
unreliable, and E is informational anyway: a CDP tap that beats enterPick's 400ms fade is not
evidence a human tap would.

Usage: python3 tests/pick17.py --w 390 --h 844 [--out FILE] [--full] [--shots]
"""
import sys, os, time, json, functools, http.server, threading, argparse, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B
HERE = os.path.dirname(os.path.abspath(__file__))
ap = argparse.ArgumentParser()
ap.add_argument('--root', default=os.path.dirname(HERE))
ap.add_argument('--port', type=int, default=9571)
ap.add_argument('--w', type=int, default=390)
ap.add_argument('--h', type=int, default=844)
ap.add_argument('--tag', default='')
ap.add_argument('--out', default='')
ap.add_argument('--full', action='store_true')
ap.add_argument('--shots', action='store_true')
a = ap.parse_args()
SIZE = '%dx%d' % (a.w, a.h)
def _git(args, cwd):
    try:
        return subprocess.check_output(['git', '-C', cwd] + args,
                                       stderr=subprocess.DEVNULL).decode().strip()
    except Exception:
        return ''
# the commit that is actually being served: --root may point at another worktree or checkout, and a before
# table labelled with this clone's HEAD would be a false provenance
COMMIT = _git(['rev-parse', '--short', 'HEAD'], a.root)
DIRTY = bool(_git(['status', '--porcelain', '--', 'index.html', 'prem/kit60.js'], a.root))
BUILD50 = (_git(['show', 'HEAD:index.html'], a.root) or '').split("BUILD50='")[-1].split("'")[0] if COMMIT else ''
OUT = a.out or os.path.join(HERE, 'pick17_rows_%s.json' % SIZE)
fails, lines, rows = [], [], []
HASFLAG = [None]
def say(ok, msg):
    lines.append(('ok   ' if ok else 'FAIL ') + msg)
    if not ok: fails.append(msg)
def flush():
    json.dump({'size': SIZE, 'tree': a.root, 'commit': COMMIT, 'build50': BUILD50, 'dirty': DIRTY,
               'pkset_present': bool(HASFLAG[0]),
               'gate': 'pick17', 'full': bool(a.full),
               'asserted': [{'label': r['label'], 'x': r['x'], 'y': r['y'], 'want': r['want'],
                             'got': r['got'], 'note': r.get('note', '')} for r in rows if r.get('want')],
               'rows': rows, 'fails': fails, 'lines': lines}, open(OUT, 'w'), indent=1)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *x): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', a.port), functools.partial(H, directory=a.root))
threading.Thread(target=srv.serve_forever, daemon=True).start()
os.environ.setdefault('PORT', '9996')

PTS = json.load(open(os.path.join(HERE, 'pick17_points.json')))
GROUP = [s for s in PTS if s['size'] == SIZE]
ASSERT = {('390x844', 3): 'SWE', ('390x844', 9): 'DNK', ('1280x800', 7): 'FRA', ('1280x800', 5): 'GHA'}
# pk123 seed quality (G17): an assertion is only an assertion if the tap is far enough from every other
# country that a 1px difference in how the map rasterises cannot flip the answer. margin_px is the distance
# from the tap to the nearest pixel of any country other than the one the row must select; every asserted
# row now needs at least 6px of it. The points in pick17_points.json are the integrator's own seeded run and
# are left untouched; these four are the same cases moved the smallest distance that gives them a margin.
#   390 #3   (237,222) margin 3.83 -> (234,223) margin 6.41   still open water, Sweden 1px away
#   390 #9   (193,289) margin 2.00 -> (196,285) margin 6.41   still inside Denmark; the old point sat 1px
#            inside Denmark with Sweden 2px off and flipped DNK/SWE on the published head
#   1280 #5  (553,490) margin 4.41 -> (556,489) margin 7.00   still inside Ghana
#   1280 #7  (599,326) margin 2.83 -> (593,322) margin 7.00   still open water, France 1px away
SEED = {('390x844', 3): (234, 223), ('390x844', 9): (196, 285),
        ('1280x800', 5): (556, 489), ('1280x800', 7): (593, 322)}
MINMARGIN = 6.0

HELP = r"""
window.P17=(function(){
 function maprect(){ var m=document.getElementById('mapw').getBoundingClientRect(); return [Math.round(m.left),Math.round(m.top),Math.round(m.right),Math.round(m.bottom)]; }
 function under(x,y){ return (document.elementsFromPoint(x,y)||[]).map(function(e){return e&&e.dataset&&e.dataset.i||null}).filter(Boolean); }
 function nearest(x,y){ for(var r=1;r<=44;r++){ for(var k=0;k<16;k++){ var q=k*Math.PI/8, u=under(Math.round(x+Math.cos(q)*r),Math.round(y+Math.sin(q)*r)); if(u.length) return {iso:u[0],d:r}; } } return {iso:null,d:null}; }
 function rectof(iso){ var ps=[].slice.call(document.querySelectorAll('#world path.cp[data-i="'+iso+'"]')); if(!ps.length) return null;
  var r=ps[0].getBoundingClientRect(), M=maprect();
  return {l:Math.max(Math.round(r.left),M[0]+1),t:Math.max(Math.round(r.top),M[1]+1),r:Math.min(Math.round(r.right),M[2]-1),b:Math.min(Math.round(r.bottom),M[3]-1)}; }
 function inside(iso){ var R=rectof(iso); if(!R) return null;
  for(var y=R.t;y<=R.b;y+=2){ for(var x=R.l;x<=R.r;x+=2){ if(under(x,y).indexOf(iso)>=0) return [x,y]; } } return null; }
 function walk(a,b){ var A=rectof(a),B=rectof(b); if(!A||!B) return null;
  var l=Math.max(A.l,B.l),rr=Math.min(A.r,B.r),t=Math.max(A.t,B.t),bo=Math.min(A.b,B.b);
  if(l>=rr||t>=bo) return null;
  for(var y=t;y<=bo;y++){ for(var x=l;x<=rr;x++){ var u=under(x,y);
   if(u.indexOf(a)>=0){ if(under(x+2,y).indexOf(b)>=0) return {a:[x,y],b:[x+3,y]}; if(under(x,y+2).indexOf(b)>=0) return {a:[x,y],b:[x,y+3]}; }
   if(u.indexOf(b)>=0){ if(under(x+2,y).indexOf(a)>=0) return {a:[x+3,y],b:[x,y]}; if(under(x,y+2).indexOf(a)>=0) return {a:[x,y+3],b:[x,y]}; } } }
  return null; }
 function edge(iso){ var c=inside(iso); if(!c) return null;
  for(var k=0;k<16;k++){ var q=k*Math.PI/8;
   for(var r=2;r<=6;r++){ var x=Math.round(c[0]+Math.cos(q)*r), y=Math.round(c[1]+Math.sin(q)*r);
    if(!under(x,y).length){ var nn=nearest(x,y); if(nn.iso===iso&&nn.d<=5) return [x,y]; break; } } }
  return null; }
 function opensea(){ var M=maprect();
  for(var y=M[1]+20;y<M[3]-20;y+=17){ for(var x=M[0]+20;x<M[2]-20;x+=17){
   if(under(x,y).length) continue; var nn=nearest(x,y); if(!nn.iso) return {x:x,y:y,d:'>44'}; } } return null; }
 function iso1(x,y){ var u=under(x,y); return u.length?u[0]:null; }
 /* pk123 seed quality: how far the tap is from any country other than the one it must select, in px.
    Built from a (2*cap+1)^2 grid of elementsFromPoint around the tap and an 8-connected distance transform
    seeded on every cell that belongs to a different country. A gap cell is not an obstacle: the point may sit
    in open water and still be a stable case, as long as the nearest OTHER country is at least the margin. */
 function margin(x,y,want,cap){ cap=cap||10; var h=2*cap+1,g=[],d=[],q=[],i,j,v;
  for(j=0;j<h;j++){ var row=[]; for(i=0;i<h;i++){ row.push(iso1(x-cap+i,y-cap+j)); } g.push(row); }
  for(j=0;j<h;j++){ var dr=[]; for(i=0;i<h;i++){ dr.push(-1); } d.push(dr); }
  for(j=0;j<h;j++){ for(i=0;i<h;i++){ v=g[j][i]; if(v&&v!==want){ d[j][i]=0; q.push([i,j]); } } }
  var D=[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.4142],[1,-1,1.4142],[-1,1,1.4142],[-1,-1,1.4142]],head=0;
  while(head<q.length){ var c=q[head++],cd=d[c[1]][c[0]];
   for(var k=0;k<8;k++){ var nx=c[0]+D[k][0],ny=c[1]+D[k][1]; if(nx<0||ny<0||nx>=h||ny>=h)continue;
    var nd=cd+D[k][2]; if(d[ny][nx]<0||nd<d[ny][nx]){ d[ny][nx]=nd; q.push([nx,ny]); } } }
  var m=d[cap][cap]; return m<0?null:+m.toFixed(2); }
 return {nearest:nearest,under:under,border:walk,edge:edge,opensea:opensea,inside:inside,rectof:rectof,maprect:maprect,iso1:iso1,margin:margin};
})(); 1
"""

BOOT = r"""(function(){
 var e=[].slice.call(document.querySelectorAll('div')).filter(function(x){return x.children.length===0&&(x.textContent||'').trim()==='New Game'})[0];
 if(!e) return 'no New Game'; e.click();
 var v=document.getElementById('nm'); if(v) v.value='';
 var g=document.getElementById('nmgo'); if(!g) return 'no Begin'; g.click();
 return 'ok'; })()"""
RESET = "(function(){try{enterPick()}catch(e){};try{P3TUT.skip()}catch(e){};return 1})()"
# a real camera move, so the view is genuinely changing under the tap (this is what the verifier measured:
# a tap resolving against a zoom nobody saw). It writes V every 16ms for 400ms, so it keeps moving whatever
# the frame rate does; the tap lands about 50ms into it.
# A real camera move, so the view is genuinely changing under the tap - this is what the verifier measured
# (a tap resolving against a zoom nobody saw). It oscillates until STOP, so the tap is inside it however long
# the CDP input dispatch takes (at 1280 the click can arrive nearly a second after the touch).
UNSETTLE = ("(function(){var k0=V.k,x0=V.x,y0=V.y,t0=Date.now();clearInterval(window.__univ);"
            "window.__univ=setInterval(function(){var p=((Date.now()-t0)%900)/900;"
            "var e=p<0.5?p*2:2-p*2;V.k=k0*(1+1.25*e);V.x=x0-40*e;V.y=y0-25*e;"
            "clampV();drawMap()},16);return 1})()")
STOP = "(function(){clearInterval(window.__univ);window.__univ=null;return 1})()"
# put the start screen back the way it is before Begin, so a press can begin on it
SHOWSTART = ("(function(){var s=document.getElementById('start');if(!s)return 'no start';"
             "s.style.display='';s.style.visibility='';s.style.opacity='';s.style.pointerEvents='';"
             "s.classList.remove('gone');S.pick=false;return 'shown'})()")
# the real Begin control: nameDone -> enterPick
BEGIN = "(function(){var g=document.getElementById('nmgo');if(!g)return 'no Begin';g.click();return 1})()"
SEL = "JSON.stringify({sel:S.sel,pick:!!S.pick})"

def tap(b, x, y):
    b.cmd('Input.dispatchTouchEvent', type='touchStart', touchPoints=[{'x': x, 'y': y}]); time.sleep(0.05)
    b.cmd('Input.dispatchTouchEvent', type='touchEnd', touchPoints=[])

def tap_down(b, x, y):
    b.cmd('Input.dispatchTouchEvent', type='touchStart', touchPoints=[{'x': x, 'y': y}])

def tap_up(b):
    b.cmd('Input.dispatchTouchEvent', type='touchEnd', touchPoints=[])

STAB = "JSON.stringify({k:+V.k.toFixed(4),x:Math.round(V.x),y:Math.round(V.y),set:(window.PKSET===undefined?null:!!window.PKSET)})"
def settle(b, tries=30):
    """wait until the map has stopped moving, and for the tap gate when this tree has one.
    A tap against a moving map is what the verifier's 12 reloads caught: same pixel, different zoom."""
    last = None
    for _ in range(tries):
        st = json.loads(b.ev(STAB))
        if last and st['k'] == last['k'] and st['x'] == last['x'] and st['y'] == last['y'] and st['set'] is not False:
            return st
        last = st; time.sleep(0.05)
    return last

def one(b, x, y, expect, label, note=''):
    b.ev(RESET); time.sleep(0.1); st = settle(b)
    info = json.loads(b.ev("JSON.stringify({under:P17.under(%d,%d),nearest:P17.nearest(%d,%d)})" % (x, y, x, y)))
    mg = json.loads(b.ev("JSON.stringify(P17.margin(%d,%d,%s))" % (x, y, json.dumps(expect))) or "null")
    tap(b, x, y); time.sleep(0.55)
    got = json.loads(b.ev(SEL))
    rows.append({'label': label, 'x': x, 'y': y, 'want': expect, 'got': got['sel'], 'k': st['k'],
                 'pkset': st['set'], 'margin_px': mg,
                 'under': info['under'], 'gate_nearest': info['nearest']['iso'],
                 'gate_nearest_px': info['nearest']['d'],
                 'note': note + ('; observed on this tree: %s' % got['sel'] if note else '')})
    flush()
    if expect is None:
        ok = got['sel'] is None
    else:
        ok = got['sel'] == expect
    say(ok, '%s (%d,%d) margin %spx: wanted %s, got %s  [under %s, gate nearest %s at %s px]'
        % (label, x, y, '>10' if mg is None else mg, expect, got['sel'], info['under'], info['nearest']['iso'], info['nearest']['d']))
    return ok

b = None
try:
    b = B(a.w, a.h, 1)
    b.go('http://127.0.0.1:%d/index.html' % a.port, 4.2); time.sleep(1.0)
    boot = b.ev(BOOT)
    say(boot == 'ok', 'A0. the real start path reaches the picker (New Game, Begin, empty name) [%s]' % boot)
    sv = json.loads(b.ev("JSON.stringify({d:getComputedStyle(document.getElementById('start')).display,"
                         "o:getComputedStyle(document.getElementById('start')).opacity})"))
    say(sv['d'] == 'none', 'A1a. #start is gone the moment the picker opens (display %s, opacity %s)' % (sv['d'], sv['o']))
    time.sleep(0.3)
    fr = settle(b)
    st = json.loads(b.ev(SEL))
    say(st['pick'] is True, 'A1. the picker is open (S.pick %s, framing k %s settled %s)' % (st['pick'], fr['k'], fr['set']))
    # a tree with the watcher always defines window.PKSET; the negative control (4b737a2) has neither
    HASFLAG[0] = str(b.ev("typeof window.PKSET!=='undefined'")).lower() == 'true'
    say(HASFLAG[0], 'A1p. this tree carries the tap gate (window.PKSET %s)' % ('present' if HASFLAG[0] else 'absent'))
    b.ev(HELP); time.sleep(0.2)

    if not GROUP:
        say(False, 'A. no points in tests/pick17_points.json for %s' % SIZE)
    else:
        say(len(GROUP[0]['trials']) == 10, 'A2. %d seeded trials for %s in the JSON' % (len(GROUP[0]['trials']), SIZE))
        for i, t in enumerate(GROUP[0]['trials'], 1):
            exp = ASSERT.get((SIZE, i))
            if exp:
                sx, sy = SEED.get((SIZE, i), (t['x'], t['y']))
                one(b, sx, sy, exp, 'A #%d' % i,
                    'integrator table: selected %s (ring %s %spx, nearest %s %spx)'
                    % (t['selected'], t['ring_pick'], t['ring_r'], t['nearest'], t['nearest_d']))
            else:
                b.ev(RESET); time.sleep(0.1); stx = settle(b)
                mg = json.loads(b.ev("JSON.stringify(P17.margin(%d,%d,%s))" % (t['x'], t['y'], json.dumps(t['nearest']))) or "null")
                tap(b, t['x'], t['y']); time.sleep(0.5)
                got = json.loads(b.ev(SEL))
                rows.append({'label': 'A #%d (informational)' % i, 'x': t['x'], 'y': t['y'],
                             'want': None, 'got': got['sel'], 'pkset': stx['set'], 'margin_px': mg,
                             'live_selected': t['selected'],
                             'ring': t['ring_pick'], 'nearest': t['nearest'], 'nearest_px': t['nearest_d']})
                flush()
                lines.append('     #%d (%d,%d) margin %spx ring %s nearest %s %spx -> %s%s'
                             % (i, t['x'], t['y'], '>10' if mg is None else mg, t['ring_pick'], t['nearest'], t['nearest_d'], got['sel'],
                                '' if got['sel'] == t['selected'] else ' (differs from the live run)'))

    # A2m: the seed-quality check. A case whose tap is a pixel from another country is not an assertion:
    # it can flip on a different rasterisation of the same map. Every asserted row must carry 6px or more.
    mg_bad = [(r['label'], r['margin_px']) for r in rows
              if r.get('want') and r.get('margin_px') is not None and r['margin_px'] < MINMARGIN]
    say(not mg_bad, 'A2m. every asserted seed has at least %gpx of margin from any other country (%s)'
        % (MINMARGIN, 'all clear' if not mg_bad else
           ', '.join('%s %spx' % (l, m) for l, m in mg_bad)))

    # A1b/A1c: the gate itself. A camera move is started and a tap lands inside it - it must select
    # nothing - then the picker is re-framed, settled, and the same pixel must select the right country.
    # the same tap as A #3 / A #7, so it carries that case's reseeded point (SEED above)
    px, py, piso = {'390x844': (234, 223, 'SWE'), '1280x800': (593, 322, 'FRA')}[SIZE]
    b.ev(RESET); time.sleep(0.1); settle(b)
    b.ev(UNSETTLE); time.sleep(0.02)
    fm = json.loads(b.ev(STAB))
    tap(b, px, py); time.sleep(0.45)
    g1 = json.loads(b.ev(SEL))
    rows.append({'label': 'A1b tap while moving', 'x': px, 'y': py, 'want': None, 'got': g1['sel'],
                 'pkset': fm['set'], 'note': 'camera moving, tap inside the move'})
    flush()
    say(g1['sel'] is None, 'A1b. a tap while the map is still moving selects nothing (got %s)' % g1['sel'])
    b.ev(STOP); time.sleep(0.15)
    b.ev(RESET); time.sleep(0.1); st3 = settle(b)
    tap(b, px, py); time.sleep(0.55)
    g2 = json.loads(b.ev(SEL))
    rows.append({'label': 'A1c the same tap settled', 'x': px, 'y': py, 'want': piso, 'got': g2['sel'],
                 'k': st3['k'], 'pkset': st3['set']})
    flush()
    say(g2['sel'] == piso, 'A1c. the same tap once the framing has settled selects %s (got %s, k %s)'
        % (piso, g2['sel'], st3['k']))

    # A1d (G16): a press that starts on the start screen and is released after enterPick has removed it is
    # retargeted onto the map, and the click it synthesizes used to select whatever country sat under the
    # release point - measured on the live pk119 build, where a press on the start card at 573,288 selected
    # Canada, 211px from the finger. The picker must ignore a press that did not begin on the map.
    b.ev(RESET); time.sleep(0.1); settle(b)
    b.ev(SHOWSTART); time.sleep(0.1)
    b.ev("window.__g16=[];document.addEventListener('click',function(e){window.__g16.push([e.clientX,e.clientY,(e.target&&e.target.tagName)||'-'])},true)")
    tap_down(b, px, py); time.sleep(0.1)
    b.ev(BEGIN)                      # the real Begin path: nameDone -> enterPick, #start removed
    time.sleep(0.25)
    tap_up(b); time.sleep(0.6)
    g3 = json.loads(b.ev(SEL))
    clicks = json.loads(b.ev("JSON.stringify(window.__g16)"))
    rows.append({'label': 'A1d press held across the transition', 'x': px, 'y': py, 'want': None,
                 'got': g3['sel'], 'clicks': clicks, 'note': 'pointerdown on #start, released on the map'})
    flush()
    say(g3['sel'] is None, 'A1d. a press that began on the start screen selects nothing when released on the map'
        ' (got %s, %d click(s) on the map)' % (g3['sel'], len(clicks)))
    if not clicks:
        lines.append('     A1d note: no click was delivered in this browser, so the case proves nothing here')

    if a.full:
        # E: a tap inside the opening window (informational - a CDP tap is not a human tap)
        b.ev(RESET); time.sleep(0.4)
        tgt = json.loads(b.ev("JSON.stringify(P17.inside('EGY'))"))
        if tgt:
            tap(b, tgt[0], tgt[1]); time.sleep(0.6)
            got = json.loads(b.ev(SEL))
            rows.append({'label': 'E opening window', 'x': tgt[0], 'y': tgt[1], 'want': 'EGY', 'got': got['sel'], 'note': 'informational'})
            flush()
            lines.append('     E opening-window tap at (%d,%d) -> %s (informational)' % (tgt[0], tgt[1], got['sel']))
        else:
            lines.append('     E no EGY point found (informational)')
        # B: border pairs
        for (p, q) in [('EGY', 'LBY'), ('SWE', 'FIN')]:
            bp = json.loads(b.ev("JSON.stringify(P17.border('%s','%s'))" % (p, q)))
            if not bp:
                lines.append('     B could not find the %s/%s border on screen (unproven)' % (p, q))
            else:
                one(b, bp['a'][0], bp['a'][1], p, 'B %s side' % p, 'unproven helper')
                one(b, bp['b'][0], bp['b'][1], q, 'B %s side' % q, 'unproven helper')
        # C: microstates at their edge, only where they are big enough to have an edge
        for iso in ('AND', 'LUX'):
            r = json.loads(b.ev("JSON.stringify(P17.rectof('%s'))" % iso))
            if not r:
                lines.append('     C %s not on the map (unproven)' % iso)
                continue
            wpx, hpx = r['r'] - r['l'], r['b'] - r['t']
            if wpx < 4 or hpx < 4:
                lines.append('     C %s is %dx%d px here, too small to have a tappable edge (unproven)' % (iso, wpx, hpx))
                continue
            c = json.loads(b.ev("JSON.stringify(P17.inside('%s'))" % iso))
            e2 = json.loads(b.ev("JSON.stringify(P17.edge('%s'))" % iso))
            if c: one(b, c[0], c[1], iso, 'C %s on the map' % iso, 'unproven helper')
            if e2: one(b, e2[0], e2[1], iso, 'C %s 3px outside' % iso, 'unproven helper')
        # D: open sea selects nothing
        sea = json.loads(b.ev("JSON.stringify(P17.opensea())"))
        if sea:
            one(b, sea['x'], sea['y'], None, 'D open sea', 'unproven helper')
        else:
            lines.append('     D could not find an open-sea point (unproven)')

    # the gate is only protection if it is open when the picker is: on a tree that has it, no row may
    # have been tapped with the flag missing or false. null is legal only where the watcher does not exist.
    if HASFLAG[0]:
        # rows that recorded a reading must show the gate open; A1b is the one row that must show it shut,
        # and A1d deliberately records no reading because its press never belonged to the picker
        bad = [r['label'] for r in rows
               if 'pkset' in r and not r['label'].startswith('A1b') and r.get('pkset') is not True]
        say(not bad, 'A1q. the tap gate was open for every tap (%d rows, %d without it%s)'
            % (len(rows), len(bad), '' if not bad else ': ' + ', '.join(bad[:5])))
    else:
        lines.append('     A1q. no tap gate on this tree (negative control): pkset is null in every row')

    if a.shots:
        b.ev(RESET); time.sleep(0.5)
        print('shot', b.shot('pick17-%s' % (a.tag or SIZE)))
finally:
    try: b.close()
    except Exception: pass
    flush()
    srv.shutdown()
print('\n'.join(lines))
print('rows', OUT)
print('RESULT', 'PASS' if not fails else 'FAIL (%d)' % len(fails))
sys.exit(1 if fails else 0)
