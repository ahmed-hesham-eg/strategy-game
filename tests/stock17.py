#!/usr/bin/env python3
"""stock17.py - the stock list has three groups, full figures and the ref26 chrome.

pk117, display only. ref26 (MA 3 stock list): three teal groups Resources, Equipment, Food; full
figures (81,225, not 81k); no title bar and no bottom Close button, the X is the close.

Asserted (game state: beginGame USA, 30 days in, so the figures are real, not testGame):
  A. exactly three .sh headings, in order Resources, Equipment, Food
  B. rows per group: Resources 7 (Wood Concrete Oil Iron Rare Earth Metals Rubber Uranium),
     Equipment 4 (Armor Barrel Engine Ship Parts), Food 5 (Water Salt Sugar Bread Food);
     no row appears twice. G14 added the last row of Equipment and Sugar and Bread in Food,
     in ref26's order: Ship Parts is the last Equipment row, Sugar comes before Bread.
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
 var fd=d.querySelector('.shint'),lastRow=[].slice.call(stk.querySelectorAll('.sr')).pop();
 var st=getComputedStyle(stk),fr=fd&&fd.getBoundingClientRect(),lr=lastRow&&lastRow.getBoundingClientRect(),rr=stk.getBoundingClientRect();
 return JSON.stringify({heads:groups.map(function(g){return g.h}),counts:groups.map(function(g){return g.rows.length}),names:groups.map(function(g){return g.rows.map(function(r){return r.n})}),rows:rows,bn:!!d.querySelector('.bn'),foot:!!d.querySelector('.mfoot'),x:!!x,overlap:overlap,over:over,food:Math.round(S.res.food),
  scroll:{sh:stk.scrollHeight,ch:stk.clientHeight,st:stk.scrollTop,canScroll:stk.scrollHeight>stk.clientHeight+6,gutter:stk.offsetWidth-stk.clientWidth,bar:st.scrollbarWidth,col:st.scrollbarColor},
  fade:fd?{h:Math.round(fr.height),w:Math.round(fr.width),op:getComputedStyle(fd).opacity,off:fd.classList.contains('off'),bottom:Math.round(fr.bottom),listBottom:Math.round(rr.bottom),pe:getComputedStyle(fd).pointerEvents}:null,
  lastRow:lr?{n:lastRow.querySelector('span').textContent.trim(),bottom:Math.round(lr.bottom),dlgBottom:Math.round(dr.bottom),vh:innerHeight}:null,
  width:{stk:Math.round(rr.width),dlg:Math.round(dr.width)}})})()"""
try:
    b.go('http://127.0.0.1:%d/index.html' % a.port, 4.0); time.sleep(1.0)
    b.ev(BOOT); time.sleep(1.0)
    o = json.loads(b.ev(READ))
    if o.get('err'):
        say(False, 'the stock dialog opened (%s)' % o['err'])
    else:
        say(o['heads'] == ['Resources', 'Equipment', 'Food'], 'A. headings %r' % o['heads'])
        say(o['counts'] == [7, 4, 5] and o['names'][0] == ['Wood', 'Concrete', 'Oil', 'Iron', 'Rare Earth Metals', 'Rubber', 'Uranium'] and o['names'][1] == ['Armor', 'Barrel', 'Engine', 'Ship Parts'] and o['names'][2] == ['Water', 'Salt', 'Sugar', 'Bread', 'Food'], 'B. rows per group %r %r' % (o['counts'], o['names']))
        badf = [r for r in o['rows'] if r['v'] != r['want']]
        say(not badf, 'C. %d figures are full numbers, wrong: %s' % (len(o['rows']), json.dumps(badf)[:300]))
        fr = [r for r in o['rows'] if r['n'] == 'Food']
        say(len(fr) == 1 and fr[0]['v'] == '{:,}'.format(o['food']), 'D. Food row reads %r, S.res.food = %s' % (fr[0]['v'] if fr else None, o['food']))
        badb = [r['n'] for r in o['rows'] if r['badge'] != r['wantBadge']]
        say(not badb, 'E. badge on the rows with no producer (%s wrong); badges: %s' % (badb, [r['n'] for r in o['rows'] if r['badge']]))
        say(not o['bn'] and not o['foot'] and o['x'], 'F. title bar %s, bottom Close %s, X %s (wanted False, False, True)' % (o['bn'], o['foot'], o['x']))
        say(not o['overlap'] and not o['over'], 'G. X overlaps first heading: %s, sideways overflow: %s' % (o['overlap'], o['over']))
        wd=o['width']
        say(wd['stk']>=wd['dlg']-14, 'G2. the list spans the dialog, it did not shrink to its content (list %s, dialog %s)' % (wd['stk'], wd['dlg']))
        # pk118: the list says it scrolls, and at 1920 the whole list is on screen without scrolling.
        sc=o['scroll']; fd=o['fade']; lr=o['lastRow']
        say(fd is not None, 'I. the list carries the build panel fade element (.shint)')
        say(sc['bar']=='thin' and sc['col'] not in (None,'auto'), 'I2. the list asks for a thin visible scrollbar (scrollbar-width %r, color %r)' % (sc['bar'],sc['col']))
        wide = a.w>=900
        if wide:
            # G14: 16 rows now. ref26 shows the same list scrolling under its own scrollbar, so the rule
            # at a wide size is: either it fits (last row on screen, fade off) or it scrolls (fade on, and
            # the last row reachable by scrolling). A row clipped with no way to reach it is the failure.
            if sc['canScroll']:
                say(fd and fd['h']>0 and fd['w']>0 and float(fd['op'])>0.5 and not fd['off'], 'K. at %d wide the list scrolls and the fade says so (scrollHeight %d, clientHeight %d, fade opacity %s, off %s)' % (a.w, sc['sh'], sc['ch'], fd and fd['op'], fd and fd['off']))
                b.ev("var s=document.querySelector('.stk');s.scrollTop=s.scrollHeight;1"); time.sleep(0.5)
                o2=json.loads(b.ev(READ)); lr2=o2['lastRow']; fd2=o2['fade']
                say(lr2 and lr2['bottom']<=lr2['dlgBottom']+1 and lr2['bottom']<=lr2['vh'], 'K2. scrolled to the bottom the last row (%s) is inside the dialog (row bottom %s, dialog bottom %s, viewport %s)' % (lr2 and lr2['n'], lr2 and lr2['bottom'], lr2 and lr2['dlgBottom'], lr2 and lr2['vh']))
                say(fd2 and fd2['off'], 'K3. at the bottom the fade goes off (off %s)' % (fd2 and fd2['off']))
                b.ev("var s=document.querySelector('.stk');s.scrollTop=0;1"); time.sleep(0.4)
            else:
                say(lr and lr['bottom']<=lr['dlgBottom']+1 and lr['bottom']<=lr['vh'], 'K. at %d wide the whole list fits: the last row (%s) is on screen and inside the dialog (row bottom %s, dialog bottom %s, viewport %s)' % (a.w, lr and lr['n'], lr and lr['bottom'], lr and lr['dlgBottom'], lr and lr['vh']))
                say(fd and fd['off'], 'K2. with nothing to scroll the fade is off (off %s)' % (fd and fd['off']))
                say(not sc['canScroll'], 'K3. scrollHeight %d <= clientHeight %d, nothing is clipped' % (sc['sh'], sc['ch']))
        else:
            say(sc['canScroll'], 'J. at %d wide the list scrolls (scrollHeight %d, clientHeight %d)' % (a.w, sc['sh'], sc['ch']))
            say(fd and fd['h']>0 and fd['w']>0 and float(fd['op'])>0.5 and not fd['off'], 'J2. the fade is visible while there is more below (h %s, w %s, opacity %s, off %s)' % (fd and fd['h'], fd and fd['w'], fd and fd['op'], fd and fd['off']))
            say(fd and abs(fd['bottom']-fd['listBottom'])<=6 and fd['pe']=='none', 'J3. the fade sits on the list bottom and takes no clicks (fade bottom %s, list bottom %s, pointer-events %s)' % (fd and fd['bottom'], fd and fd['listBottom'], fd and fd['pe']))
            b.ev("var s=document.querySelector('.stk');s.scrollTop=s.scrollHeight;1"); time.sleep(0.5)
            o2=json.loads(b.ev(READ)); fd2=o2['fade']
            say(fd2 and fd2['off'], 'J4. scrolled to the bottom the fade goes off (off %s)' % (fd2 and fd2['off']))
            b.ev("var s=document.querySelector('.stk');s.scrollTop=0;1"); time.sleep(0.4)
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
