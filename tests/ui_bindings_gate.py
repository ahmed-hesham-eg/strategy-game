#!/usr/bin/env python3
"""ui_bindings_gate.py - three bindings and a sentence (G75, G76, G77).

G75  the army counter's hint says "Tap to open the army"; the tap must open the Army screen, not re-show
     the hint.
G76  the population loss rule must be readable in words that match the engine: checkEnd() ends the game when
     pop < pop0/10, and the tick ends it after 90 consecutive declining days under half the start. The
     explain card for population must say that, not "declines by more than ten times".
G77  the build note is only recorded as seen when it is actually shown. Opening a new build with a game
     already running must not spend the marker.

Usage: python3 tests/ui_bindings_gate.py [--root DIR] [--w 1280 --h 720] [--out FILE]
"""
import sys, os, time, json, functools, http.server, threading, argparse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B
HERE = os.path.dirname(os.path.abspath(__file__))
ap = argparse.ArgumentParser()
ap.add_argument('--root', default=os.path.dirname(HERE))
ap.add_argument('--port', type=int, default=9699)
ap.add_argument('--w', type=int, default=1280)
ap.add_argument('--h', type=int, default=720)
ap.add_argument('--out', default='')
a = ap.parse_args()

BOOT = r"""(function(){var e=[].slice.call(document.querySelectorAll('div')).filter(function(x){return x.children.length===0&&(x.textContent||'').trim()==='New Game'})[0];
if(!e)return 'no';e.click();var v=document.getElementById('nm');if(v)v.value='';var g=document.getElementById('nmgo');if(!g)return 'no2';g.click();return 'ok'})()"""
PLAY = r"""(function(iso){try{enterPick();selectStart(iso);var b=document.querySelector('.pkgo');if(!b)return 'noPlay';b.click();return 'ok'}catch(e){return ''+e}})('EGY')"""

ARMY = r"""JSON.stringify((function(){var out={};
try{closeModal()}catch(e){}
var pill=document.querySelector('.army31');
if(!pill)return {err:'no army pill'};
out.hint=(pill.getAttribute('onclick')||'')+'|'+(pill.getAttribute('title')||'');
var us=function(){var u=document.querySelector('.ugrid');if(!u)return 'none';var cs=getComputedStyle(u);var vis=(u.offsetParent!==null)||cs.position==='fixed';return 'vis='+vis+' disp='+cs.display+' len='+((u.textContent||'').replace(/\s+/g,' ').length)};
out.before=us();
out.pill=pill.className+'|onclick='+(pill.getAttribute('onclick')||'none')+'|title='+(pill.getAttribute('title')||'none');
pill.click();out.after=us();
out.tap1=document.body.innerText.replace(/\s+/g,' ');
out.dlgText=(function(){var d=document.querySelector('.dlg');return d?(''+(d.textContent||'').replace(/\s+/g,' ').slice(0,140)):'nodlg'})();
out.direct=(function(){try{openArmy();var d=document.querySelector('.dlg');return 'ok dlg='+(d?(''+(d.textContent||'').replace(/\s+/g,' ').slice(0,90)):'none')}catch(e){return 'THROW '+e.message}})();
out.opened=/vis=true .*len=([2-9][0-9]|[0-9]{3,})/.test(out.after||'');
out.dlg=!!document.querySelector('.dlg');out.head=out.tap1.slice(0,220);
out.sameHint=!out.opened&&/Tap to open the army/.test(out.tap1);
try{closeModal()}catch(e){}
return out;})())"""

RULE = r"""JSON.stringify((function(){var out={};
try{closeModal()}catch(e){}
try{explain('pop')}catch(e){out.err=''+e}
var t=document.body.innerText.replace(/\s+/g,' ');
out.hasTenth=/a tenth/i.test(t);
out.hasStreak=/90 days/i.test(t);
out.old=/declines by more than ten times|falls more than ten times/i.test(t);
out.text=t.slice(0,400);
try{closeModal()}catch(e){}
return out;})())"""

NOTES = r"""JSON.stringify((function(){var out={};
out.build=String(BUILD50);
out.marker=(function(){try{return localStorage.getItem('wsSeenBuild')}catch(e){return 'x'}})();
out.bar=!!document.getElementById('notesbar');
out.barText=(document.getElementById('notesbar')||{textContent:''}).textContent.replace(/\s+/g,' ').slice(0,80);
out.day=(typeof S!=='undefined'&&S)?S.day:null;
var st=document.getElementById('start');
out.pre=!!st&&!st.classList.contains('gone')&&getComputedStyle(st).display!=='none';
return out;})())"""


class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *x): pass


srv = http.server.ThreadingHTTPServer(('127.0.0.1', a.port), functools.partial(H, directory=a.root))
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = 'http://127.0.0.1:%d/index.html' % a.port
out = {'tree': a.root, 'fails': []}
b = None
try:
    b = B(a.w, a.h, 1)
    b.go(URL, 3.6); time.sleep(0.8)
    boot = b.ev(BOOT)
    time.sleep(0.8)
    play = b.ev(PLAY)
    time.sleep(0.9)
    out['boot'], out['play'] = boot, play
    # G77 first: set an old marker, reload, and let the real note path run on load
    b.go(URL, 3.6); time.sleep(0.6)
    b.ev("(function(){try{localStorage.setItem('wsSeenBuild','20261210000000')}catch(e){};return 1})()")
    b.go(URL, 3.6); time.sleep(7.5)
    nt = json.loads(b.ev(NOTES))
    out['notes'] = nt
    if nt.get('bar'):
        if nt.get('marker') != nt.get('build'):
            out['fails'].append('G77 the note showed but the marker did not move to this build')
    elif nt.get('pre'):
        out['fails'].append('G77 the note did not appear on the title screen')
    else:
        # a game is already running: the note cannot show, and the marker must not be spent
        if nt.get('marker') != '20261210000000':
            out['fails'].append('G77 the build marker was spent while the note could not be shown')
    if nt.get('day') in (0, None):
        boot = b.ev(BOOT); time.sleep(0.8); out['boot2'] = boot
        play = b.ev(PLAY); time.sleep(0.9); out['play2'] = play
    # G75
    ar = json.loads(b.ev(ARMY))
    out['army'] = ar
    if ar.get('err'):
        out['fails'].append('G75 ' + ar['err'])
    else:
        if not ar.get('opened'):
            out['fails'].append('G75 the army counter did not open the army screen')
        if ar.get('sameHint'):
            out['fails'].append('G75 the army counter still only re-shows the hint')
    # G76
    rl = json.loads(b.ev(RULE))
    out['rule'] = rl
    if not (rl.get('hasTenth') and rl.get('hasStreak')):
        out['fails'].append('G76 the population rule is not stated as the engine enforces it')
    if rl.get('old'):
        out['fails'].append('G76 the explain card still says "declines by more than ten times"')
    print('boot=%s play=%s' % (boot, play), flush=True)
    print('G75 direct=%r' % (ar.get('direct'),), flush=True)
    print('G75 army: opened=%s sameHint=%s before=%s after=%s dlg=%s' % (ar.get('opened'), ar.get('sameHint'), ar.get('before'), ar.get('after'), ar.get('dlg')), flush=True)
    print('G75 pill=%r dlgText=%r' % (ar.get('pill'), ar.get('dlgText')), flush=True)
    print('G76 rule: tenth=%s streak=%s old=%s' % (rl.get('hasTenth'), rl.get('hasStreak'), rl.get('old')), flush=True)
    print('G77 notes: bar=%s pre=%s day=%s marker=%s build=%s text=%r'
          % (nt.get('bar'), nt.get('pre'), nt.get('day'), nt.get('marker'), nt.get('build'), nt.get('barText')), flush=True)
finally:
    if a.out:
        json.dump(out, open(a.out, 'w'), indent=1)
    try:
        b.close()
    except Exception:
        pass
    srv.shutdown()
print('RESULT', 'PASS' if not out['fails'] else 'FAIL (%s)' % '; '.join(out['fails']))
sys.exit(0 if not out['fails'] else 1)
