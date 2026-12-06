#!/usr/bin/env python3
"""rep109.py - the Report-a-problem control, end to end, in a session with more than 20 real actions.

Checks, in order:
 1. the report module is defined before the first blocking prem script, so the control can never be
    dead while the menu is already usable (the #audit failure at pk108: reportBug50 undefined at 8018);
 2. 24 real chrome taps, then three named taps (State affairs, the bottom chrome, a map control):
    every recorded label is one short name, never a run of child text;
 3. the menu at 390 reports how many items sit below the fold, and says so itself when there are any;
 4. the report's six fields are true, the list keeps exactly the last 20 with the newest last, and
    the report button is not one of them;
 5. the typed leader name is scrubbed where it really appears: a window title carries it, so the
    Screen field must read <name> and the raw name must be absent;
 6. generating and copying the report makes zero network calls, and no save contents appear.

Usage: python3 tests/rep109.py [--game index.html] [--width 390] [--height 844]
Exit 0 = PASS. Prints one JSON object with the parsed report and every assertion.
"""
import argparse, base64, functools, http.server, json, os, sys, threading, time
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from cdp import B

FIELDS = ('Build', 'Country', 'In-game date', 'Screen', 'Save size')
NAME = 'ZZTOPTEST'

CLICK_24 = r"""(function(){
 var done=[];
 function vis(e){var r=e.getBoundingClientRect();return r.width>8&&r.height>8}
 function chrome(){return [].slice.call(document.querySelectorAll('#nav [onclick],#bl [onclick],#br [onclick]')).filter(vis)}
 var n0=chrome().length;
 if(n0<8)return {err:'only '+n0+' chrome buttons'};
 for(var i=0;i<24;i++){
   var els=chrome();                       /* re-read every time: the chrome is rebuilt after a panel opens */
   var e=els[i%els.length];
   var lab=(e.getAttribute('title')||(e.textContent||'').trim()||e.getAttribute('onclick')||'').slice(0,40);
   try{e.click()}catch(x){return {err:'click '+i+': '+x.message}}
   done.push(lab);
   try{closeModal()}catch(x){}
   try{closeMain()}catch(x){}
 }
 return {done:done,rec:window.__ACT50.length}})()"""

# the three taps the report has to name properly: a tab strip (the blob case), the chrome, the map
TAPS = r"""(function(){
 var out=[], n0;
 function rec(){var a=window.__ACT50;return a.length?[a[a.length-1].a]:[]}
 function vis(e){var r=e.getBoundingClientRect();return r.width>8&&r.height>8}
 try{closeModal()}catch(e){}; try{closeMain()}catch(e){}
 openNation();
 var d=document.querySelector('#f2 .dlg,#f1 .dlg');
 var tabs=d&&[].slice.call(d.querySelectorAll('.ntabs'))[0];
 if(!tabs)return {err:'no .ntabs strip in the State affairs panel'};
 tabs.click(); out.push({tap:'State affairs tabs', got:rec()});
 try{closeModal()}catch(e){}
 var ch=[].slice.call(document.querySelectorAll('#nav [onclick],#bl [onclick],#br [onclick]')).filter(vis)[1];
 if(!ch)return {err:'no chrome button'};
 ch.click(); out.push({tap:'bottom chrome', got:rec()});
 try{closeModal()}catch(e){}
 var mc=[].slice.call(document.querySelectorAll('#hudl [onclick],#hudr [onclick],#mapw [onclick]')).filter(vis)[0];
 if(!mc)return {err:'no map control'};
 mc.click(); out.push({tap:'map control', got:rec(), onclick:mc.getAttribute('onclick')});
 try{closeModal()}catch(e){}
 return {taps:out}})()"""

JS_REPORT = r"""(function(){
 var err=[], net=0;
 var _f=window.fetch,_xo=XMLHttpRequest.prototype.open,_ws=window.WebSocket,_sb=navigator.sendBeacon;
 window.fetch=function(){net++;return Promise.reject(new Error('net'))};
 XMLHttpRequest.prototype.open=function(){net++};
 window.WebSocket=function(){net++};
 navigator.sendBeacon=function(){net++;return false};
 try{closeModal()}catch(e){}
 var av=document.getElementById('avatarw');
 if(!av){err.push('no avatar control'); return {err:err}}
 av.click();
 var d=document.querySelector('#f2 .dlg');
 var items=[].slice.call(d.querySelectorAll('.btn')).map(function(x){var r=x.getBoundingClientRect();
   return {t:(x.textContent||'').replace(/\s+/g,' ').trim().slice(0,24), top:Math.round(r.top), bottom:Math.round(r.bottom)}});
 var below=items.filter(function(i){return i.bottom>window.innerHeight}).length;
 var hint=d.querySelector('.m50hint');
 var hintVis=!!(hint&&getComputedStyle(hint).display!=='none'&&hint.getBoundingClientRect().width>0);
 var btn=[].slice.call(d.querySelectorAll('.btn')).filter(function(b){return b.textContent.trim()==='Report a problem'})[0];
 if(!btn){err.push('menu has no Report a problem item'); return {err:err}}
 btn.click();
 var ta=document.getElementById('rp50');
 if(!ta){err.push('no report textarea'); return {err:err}}
 var v=ta.value;
 var cp=[].slice.call(document.querySelectorAll('#f2 .btn')).filter(function(b){return b.textContent.trim()==='Copy'})[0];
 if(!cp)err.push('no Copy button'); else cp.click();
 window.fetch=_f;XMLHttpRequest.prototype.open=_xo;window.WebSocket=_ws;navigator.sendBeacon=_sb;
 var head={}, acts=[];
 v.split('\n').forEach(function(ln){
   var m=ln.match(/^(Build|Country|In-game date|Screen|Save size): (.*)$/);
   if(m){head[m[1]]=m[2];return}
   var a=ln.match(/^  d(\d+) \[(.*?)\] (.*)$/);
   if(a){acts.push({d:+a[1],screen:a[2],act:a[3]})}
 });
 return {err:err, net:net, head:head, acts:acts, nActs:acts.length, nRec:(window.__ACT50||[]).length,
   lastRec:(window.__ACT50||[]).slice(-1)[0], build:window.BUILD50,
   dstr:(typeof dstr==='function'?dstr():''), day:S.day, country:CD[MY].name, iso:MY,
   menu:{items:items.length, below:below, hint:hintVis, hintText:hint?hint.textContent.trim():''},
   text:v}})()"""

# the game's own welcome window is titled "Welcome, <name>", so the Screen field really carries it
# the welcome window is the game's own first screen (index.html beginGame: infoModal('Welcome, '+S.name, ...)),
# and its title is what UI70.screen() returns, so the Screen field really carries the typed name
JS_SCRUB_OPEN = r"""(function(){
 try{closeModal()}catch(e){}
 S.name='ZZTOPTEST';
 try{infoModal('Welcome, '+S.name,'<p class="pt">probe</p>','man')}catch(e){return 'infoModal '+e.message}
 return 'ok'})()"""

JS_SCRUB = r"""(function(){
 var d=document.querySelector('#f2 .dlg,#fl .dlg,#f1 .dlg');
 if(!d)return {err:'no window is open after beginGame'};
 var t=d.querySelector('.bn,.ttl,h2,h3');
 var title=((t&&t.textContent)||d.textContent||'').replace(/\s+/g,' ').trim().slice(0,60);
 if(title.indexOf('ZZTOPTEST')<0)return {err:'the welcome window does not carry the name: '+title};
 try{reportBug50()}catch(e){return {err:'reportBug50 '+e.message}}
 var ta=document.getElementById('rp50'); if(!ta)return {err:'no textarea in the scrub run'};
 var v=ta.value;
 return {title:title, screen:(v.match(/Screen: .*/)||[''])[0], hasRaw:v.indexOf('ZZTOPTEST')>=0, hasTag:v.indexOf('<name>')>=0}})()"""


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--game', default=os.path.join(os.path.dirname(HERE), 'index.html'))
    ap.add_argument('--width', type=int, default=390)
    ap.add_argument('--height', type=int, default=844)
    ap.add_argument('--shot', default='/downloads/rep109-report-390.png')
    ap.add_argument('--text', default='/downloads/rep109-report.txt')
    a = ap.parse_args()
    root = os.path.dirname(os.path.abspath(a.game))
    fails, notes = [], []

    html = open(a.game, encoding='utf-8').read()
    i_def = html.find('window.reportBug50=')
    i_blk = html.find('<script src="prem/p3.js')
    if i_def < 0:
        fails.append('reportBug50 is never defined in the build')
    elif i_blk > 0 and i_def > i_blk:
        fails.append('reportBug50 is defined after the first blocking prem script (%d > %d): the menu is '
                     'usable before it exists' % (i_def, i_blk))
    else:
        notes.append('reportBug50 defined at byte %d, before the first blocking prem script at %d' % (i_def, i_blk))

    class H(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *x): pass
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 8981), functools.partial(H, directory=root))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    os.environ['PORT'] = '9991'
    b = B(a.width, a.height, 1)
    res, taps, scrub = {}, {}, {}
    try:
        b.go('http://127.0.0.1:8981/index.html', 3.5)
        for _ in range(25):
            if b.ev("!!(navigator.serviceWorker&&navigator.serviceWorker.controller)"): break
            time.sleep(0.3)
        b.ev("P3.testGame('EGY');try{closeModal()}catch(e){};S.hoff=1;S.speed=0;"
             "var s=document.getElementById('start');if(s)s.style.display='none';"
             "S.name='%s';1" % NAME)
        time.sleep(0.8)
        b.ev("window.__ACT50.length=0;1")
        clk = b.ev(CLICK_24)
        if not isinstance(clk, dict) or clk.get('err'):
            fails.append('could not make 24 real clicks: %s' % (clk,))
        else:
            notes.append('24 chrome clicks made; recorder holds %s' % clk.get('rec'))

        taps = b.ev(TAPS) or {}
        if taps.get('err'):
            fails.append('taps: %s' % taps['err'])
        for t in taps.get('taps') or []:
            got = (t.get('got') or [''])[-1]
            if not got:
                fails.append('%s recorded nothing' % t['tap'])
            elif len(got) > 40:
                fails.append('%s label runs to %d chars: %r' % (t['tap'], len(got), got[:60]))
            if t['tap'].startswith('State affairs') and got != 'State affairs':
                fails.append('a tap on the State affairs strip reads %r, not "State affairs"' % got)
        if taps.get('taps'):
            notes.append('tap labels: %s' % json.dumps([(t['tap'], (t.get('got') or [''])[-1]) for t in taps['taps']]))

        res = b.ev(JS_REPORT) or {}
        if not isinstance(res, dict):
            fails.append('report step returned nothing'); res = {}
        if res.get('err'):
            fails.extend(res['err'])
        head = res.get('head') or {}
        for f in FIELDS:
            if f not in head:
                fails.append('report has no %s field' % f)
        if head.get('Build') != res.get('build'):
            fails.append('Build says %r, page says %r' % (head.get('Build'), res.get('build')))
        want_c = '%s (%s)' % (res.get('country'), res.get('iso'))
        if head.get('Country') != want_c:
            fails.append('Country says %r, game says %r' % (head.get('Country'), want_c))
        want_d = '%s (day %s)' % (res.get('dstr'), res.get('day'))
        if head.get('In-game date') != want_d:
            fails.append('In-game date says %r, game says %r' % (head.get('In-game date'), want_d))
        if 'Menu' not in (head.get('Screen') or ''):
            fails.append('Screen does not name the menu: %r' % head.get('Screen'))
        if not (head.get('Save size') or '').endswith(' KB'):
            fails.append('Save size is not a size: %r' % head.get('Save size'))
        if res.get('nActs') != 20:
            fails.append('the report lists %s actions, not the last 20' % res.get('nActs'))
        acts = res.get('acts') or []
        if acts:
            last = acts[-1]['act']
            if last == 'Report a problem':
                fails.append('the report lists its own button as the newest action')
            elif last != 'openMenu()':
                fails.append('the newest action is %r, not the click that opened the menu' % last)
        if res.get('nRec') != 20:
            fails.append('the recorder holds %s actions, not 20' % res.get('nRec'))
        if NAME in (res.get('text') or ''):
            fails.append('the typed leader name leaked into the report text')
        if res.get('net'):
            fails.append('%s network call(s) during generate + copy' % res.get('net'))
        txt = res.get('text') or ''
        if '{"' in txt or any(len(ln) > 300 for ln in txt.split('\n')):
            fails.append('the report text looks like it carries save contents')
        menu = res.get('menu') or {}
        notes.append('menu at %dx%d: %s items, %s below the fold, scroll notice %s'
                     % (a.width, a.height, menu.get('items'), menu.get('below'),
                        ('"%s"' % menu.get('hintText')) if menu.get('hint') else 'ABSENT'))
        if (menu.get('below') or 0) > 0 and not menu.get('hint'):
            fails.append('the menu has %s items below the fold and shows no scroll notice' % menu.get('below'))

        b.ev(JS_SCRUB_OPEN); time.sleep(0.5)
        scrub = b.ev(JS_SCRUB) or {}
        if scrub.get('err'):
            fails.append('scrub proof: %s' % scrub['err'])
        else:
            if not scrub.get('hasTag'):
                fails.append('the Screen field does not carry <name> although the window title holds the name')
            if scrub.get('hasRaw'):
                fails.append('the raw leader name is still in the report text')
            notes.append('scrub: window title %r -> %r' % (scrub.get('title'), scrub.get('screen')))

        # the preview is re-opened through the menu for the screenshot and left untouched: that is
        # the state the player actually reads (Copy closes the dialog)
        opened = b.ev("(function(){try{closeModal()}catch(e){};"
                      "var av=document.getElementById('avatarw');if(!av)return 'no avatar';av.click();"
                      "var btn=[].slice.call(document.querySelectorAll('#f2 .btn')).filter(function(x){return x.textContent.trim()==='Report a problem'})[0];"
                      "if(!btn)return 'no menu item';btn.click();"
                      "var t=document.getElementById('rp50');if(!t)return 'no textarea';t.scrollTop=0;"
                      "return t.value.split('\\n').length+' lines'})()")
        notes.append('preview re-opened for the screenshot: %s' % opened)
        if isinstance(opened, str) and opened.endswith('lines'):
            time.sleep(0.35)
            if res.get('text'):
                open(a.text, 'w').write(res['text'])
            shot = b.cmd('Page.captureScreenshot', format='png')
            open(a.shot, 'wb').write(base64.b64decode(shot['data']))
            notes.append('screenshot %s and text %s written' % (a.shot, a.text))
        else:
            fails.append('the preview could not be re-opened for the screenshot: %s' % opened)
    finally:
        b.close(); srv.shutdown()

    out = {'err': fails, 'notes': notes, 'head': res.get('head'), 'nActs': res.get('nActs'),
           'newest': (res.get('acts') or [{}])[-1], 'net': res.get('net'), 'menu': res.get('menu'),
           'taps': [(t['tap'], (t.get('got') or [''])[-1]) for t in (taps.get('taps') or [])],
           'scrub': {k: scrub.get(k) for k in ('title', 'screen', 'hasRaw', 'hasTag')}}
    print('REP109 ' + json.dumps(out))
    return 1 if fails else 0


if __name__ == '__main__':
    sys.exit(main())
