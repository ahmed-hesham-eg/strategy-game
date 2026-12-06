#!/usr/bin/env python3
"""stock17.py - the stock list has three groups, full figures and the ref26 chrome.

pk117, display only. ref26 (MA 3 stock list): three teal groups Resources, Equipment, Food; full
figures (81,225, not 81k); no title bar and no bottom Close button, the X is the close.

Asserted (game state: beginGame USA, 30 days in, so the figures are real, not testGame):
  A. exactly three .sh headings, in order Resources, Equipment, Food
  B. rows per group: Resources 7 (Wood Concrete Oil Iron Rare Earth Metals Rubber Uranium),
     Equipment 3 (Armor Barrel Engine), Food 3 (Water Salt Food); no row appears twice
  C. every figure is the full number, equal to Math.round(S.res[k]).toLocaleString('en-US'), no k/M suffix
  D. the Food row carries S.res.food unchanged
  E. the badge is on exactly the rows with no producer built (same rule as before)
  F. no title bar (.bn) and no bottom Close button (.mfoot) in the dialog; the X (.xb) is there
  G. the X does not overlap the first heading, and nothing overflows the dialog sideways
  H. the X closes it

Usage: python3 tests/stock17.py [--root DIR] [--w W] [--h H] [--tag T] [--shots]
"""
import sys, os, time, json, functools, http.server, threading, argparse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B
ap = argparse.ArgumentParser()
ap.add_argument('--root', default=os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ap.add_argument('--port', type=int, default=9551)
ap.add_argument('--w', type=int, default=1920)
ap.add_argument('--h', type=int, default=1080)
ap.add_argument('--tag', default='1920')
ap.add_argument('--shots', action='store_true')
a = ap.parse_args()
fails, lines = [], []
def say(ok, msg):
    lines.append(('ok   ' if ok else 'FAIL ') + msg)
    if not ok: fails.append(msg)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *x): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', a.port), functools.partial(H, directory=a.root))
threading.Thread(target=srv.serve_forever, daemon=True).start()
os.environ.setdefault('PORT', '9998')
b = B(a.w, a.h, 1)
BOOT = ("(function(){S.name='T';S.pick=false;beginGame('USA');closeModal();S.hoff=1;S.speed=0;"
        "var s=document.getElementById('start');if(s)s.style.display='none';try{P3TUT.skip()}catch(e){};"
        "for(var i=0;i<30;i++)tickDay();openStock();return 1})()")
READ = r"""(function(){var d=document.querySelector('.dlg.mdl');if(!d)return JSON.stringify({err:'nodlg'});
 var stk=d.querySelector('.stk');var kids=[].slice.call(stk.children);var groups=[],cur=null;
 kids.forEach(function(k){if(k.classList.contains('sh')){cur={h:k.textContent.trim(),rows:[]};groups.push(cur)}else if(k.classList.contains('sr')&&cur){cur.rows.push({n:k.querySelector('span').textContent.trim(),v:k.querySelector('b').textContent.trim(),badge:!!k.querySelector('.nox')})}});
 function prod(k){var b=BLD.find(function(x){return x.out&&x.out[k]});if(!b)return true;return((S.bcnt&&S.bcnt[b.id])||0)>0}
 var all=RES.concat(EQP),byName={};all.forEach(function(r){byName[r[1]]=r[0]});
 var rows=[];groups.forEach(function(g){g.rows.forEach(function(r){var k=byName[r.n];rows.push({g:g.h,n:r.n,v:r.v,want:Math.round(S.res[k]||0).toLocaleString('en-US'),badge:r.badge,wantBadge:!prod(k)})})});
 var x=d.querySelector('.xb'),h0=stk.querySelector('.sh'),xr=x&&x.getBoundingClientRect(),hr=h0&&h0.getBoundingClientRect(),dr=d.getBoundingClientRect();
 var overlap=!!(xr&&hr&&!(xr.bottom<=hr.top||xr.top>=hr.bottom||xr.right<=hr.left||xr.left>=hr.right));
 var over=[].slice.call(stk.querySelectorAll('*')).some(function(e){var r=e.getBoundingClientRect();return r.width>0&&(r.right>dr.right+1||r.left<dr.left-1)});
 return JSON.stringify({heads:groups.map(function(g){return g.h}),counts:groups.map(function(g){return g.rows.length}),names:groups.map(function(g){return g.rows.map(function(r){return r.n})}),rows:rows,bn:!!d.querySelector('.bn'),foot:!!d.querySelector('.mfoot'),x:!!x,overlap:overlap,over:over,food:Math.round(S.res.food)})})()"""
try:
    b.go('http://127.0.0.1:%d/index.html' % a.port, 4.0); time.sleep(1.0)
    b.ev(BOOT); time.sleep(1.0)
    o = json.loads(b.ev(READ))
    if o.get('err'):
        say(False, 'the stock dialog opened (%s)' % o['err'])
    else:
        say(o['heads'] == ['Resources', 'Equipment', 'Food'], 'A. headings %r' % o['heads'])
        say(o['counts'] == [7, 3, 3] and o['names'][0] == ['Wood', 'Concrete', 'Oil', 'Iron', 'Rare Earth Metals', 'Rubber', 'Uranium'] and o['names'][1] == ['Armor', 'Barrel', 'Engine'] and o['names'][2] == ['Water', 'Salt', 'Food'], 'B. rows per group %r %r' % (o['counts'], o['names']))
        badf = [r for r in o['rows'] if r['v'] != r['want']]
        say(not badf, 'C. %d figures are full numbers, wrong: %s' % (len(o['rows']), json.dumps(badf)[:300]))
        fr = [r for r in o['rows'] if r['n'] == 'Food']
        say(len(fr) == 1 and fr[0]['v'] == '{:,}'.format(o['food']), 'D. Food row reads %r, S.res.food = %s' % (fr[0]['v'] if fr else None, o['food']))
        badb = [r['n'] for r in o['rows'] if r['badge'] != r['wantBadge']]
        say(not badb, 'E. badge on the rows with no producer (%s wrong); badges: %s' % (badb, [r['n'] for r in o['rows'] if r['badge']]))
        say(not o['bn'] and not o['foot'] and o['x'], 'F. title bar %s, bottom Close %s, X %s (wanted False, False, True)' % (o['bn'], o['foot'], o['x']))
        say(not o['overlap'] and not o['over'], 'G. X overlaps first heading: %s, sideways overflow: %s' % (o['overlap'], o['over']))
        if a.shots:
            print('shot', b.shot('stock17-top-%s' % a.tag))
            b.ev("var s=document.querySelector('.stk');s.scrollTop=s.scrollHeight;1"); time.sleep(0.4)
            print('shot', b.shot('stock17-food-%s' % a.tag))
        b.ev("document.querySelector('.dlg.mdl .xb').click();1"); time.sleep(0.6)
        say(b.ev("!document.querySelector('.dlg.mdl')") is True, 'H. the X closes the dialog')
finally:
    b.close(); srv.shutdown()
print('\n'.join(lines))
print('RESULT', 'PASS' if not fails else 'FAIL (%d)' % len(fails))
sys.exit(1 if fails else 0)
