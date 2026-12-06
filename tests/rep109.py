#!/usr/bin/env python3
"""rep109.py - the Report-a-problem control, end to end, in a session with more than 20 real actions.

Checks, in order:
 1. the report module is defined before the first blocking prem script, so the control can never be
    dead while the menu is already usable (the #audit failure at pk108: reportBug50 undefined at 8018);
 2. 24 real clicks in a live game, then the menu item opens a report whose six fields are true;
 3. the action list keeps exactly the last 20, newest last, and the newest is the click just made;
 4. a typed leader name never appears in the text (placeholder instead), and no save contents do;
 5. generating and copying the report makes zero network calls.

Usage: python3 tests/rep109.py [--game index.html] [--width 390] [--height 844] [--shot PATH] [--text PATH]
Exit 0 = PASS. Prints one JSON object with the parsed report and every assertion.
"""
import argparse, base64, functools, http.server, json, os, sys, threading, time
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from cdp import B

FIELDS = ('Build', 'Country', 'In-game date', 'Screen', 'Save size')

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

JS_REPORT = r"""(function(){
 var err=[], net=0;
 var _f=window.fetch,_xo=XMLHttpRequest.prototype.open,_ws=window.WebSocket,_sb=navigator.sendBeacon;
 window.fetch=function(){net++;return Promise.reject(new Error('net'))};
 XMLHttpRequest.prototype.open=function(){net++};
 window.WebSocket=function(){net++};
 navigator.sendBeacon=function(){net++;return false};
 var n0=(window.__ACT50||[]).length;
 try{closeModal()}catch(e){};try{closeModal()}catch(e){};
 var av=document.getElementById('avatarw');
 if(!av){err.push('no avatar control'); return {err:err}}
 av.click();
 var btn=[].slice.call(document.querySelectorAll('#f2 .btn')).filter(function(b){return b.textContent.trim()==='Report a problem'})[0];
 if(!btn){err.push('menu has no Report a problem item'); return {err:err}}
 btn.click();
 var ta=document.getElementById('rp50');
 if(!ta){err.push('no report textarea'); return {err:err}}
 var v=ta.value;
 var cp=[].slice.call(document.querySelectorAll('#f2 .btn')).filter(function(b){return b.textContent.trim()==='Copy'})[0];
 if(!cp)err.push('no Copy button'); else cp.click();
 window.fetch=_f;XMLHttpRequest.prototype.open=_xo;window.WebSocket=_ws;navigator.sendBeacon=_sb;
 var lines=v.split('\n');
 var head={}, acts=[];
 lines.forEach(function(ln){
   var m=ln.match(/^(Build|Country|In-game date|Screen|Save size): (.*)$/);
   if(m){head[m[1]]=m[2];return}
   var a=ln.match(/^  d(\d+) \[(.*?)\] (.*)$/);
   if(a){acts.push({d:+a[1],screen:a[2],act:a[3]})}
 });
 return {err:err, net:net, head:head, acts:acts, nActs:acts.length, nRec:(window.__ACT50||[]).length,
   lines:lines.length, lastRec:(window.__ACT50||[]).slice(-1)[0], build:window.BUILD50,
   dstr:(typeof dstr==='function'?dstr():''), day:S.day, country:CD[MY].name, iso:MY,
   name:S.name, text:v}})()"""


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
    res = {}
    try:
        b.go('http://127.0.0.1:8981/index.html', 3.5)
        for _ in range(25):
            if b.ev("!!(navigator.serviceWorker&&navigator.serviceWorker.controller)"): break
            time.sleep(0.3)
        b.ev("P3.testGame('EGY');try{closeModal()}catch(e){};S.hoff=1;S.speed=0;"
             "var s=document.getElementById('start');if(s)s.style.display='none';"
             "S.name='ZZTOPTEST';1")
        time.sleep(0.8)
        b.ev("""(function(){var b=[].slice.call(document.querySelectorAll('button,.btn')).filter(function(x){return /Never show/i.test(x.textContent)});
          if(b.length)b[0].click();try{closeModal()}catch(e){}
          var w=document.querySelector('.p3card,#p3tut');if(w)w.remove();
          return document.querySelectorAll('#fl .dlg').length})()""")
        time.sleep(0.5)
        b.ev("window.__ACT50.length=0;1")
        clk = b.ev(CLICK_24)
        if not isinstance(clk, dict) or clk.get('err'):
            fails.append('could not make 24 real clicks: %s' % (clk,))
        else:
            notes.append('24 chrome clicks made; recorder holds %s' % clk.get('rec'))
        res = b.ev(JS_REPORT) or {}
        if not isinstance(res, dict):
            fails.append('report step returned nothing')
            res = {}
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
        if 'ZZTOPTEST' in (res.get('text') or ''):
            fails.append('the typed leader name leaked into the report text')
        if res.get('net'):
            fails.append('%s network call(s) during generate + copy' % res.get('net'))
        # the save must never appear, only its size: a save blob is long and carries JSON keys
        txt = res.get('text') or ''
        if '{"' in txt or any(len(ln) > 300 for ln in txt.split('\n')):
            fails.append('the report text looks like it carries save contents')
        # Copy closes the dialog (infoModal footer buttons do), so the preview is re-opened through the
        # menu for the screenshot and left untouched - that is the state the player actually reads.
        opened = b.ev("(function(){try{closeModal()}catch(e){};"
                      "var av=document.getElementById('avatarw');if(!av)return 'no avatar';av.click();"
                      "var btn=[].slice.call(document.querySelectorAll('#f2 .btn')).filter(function(x){return x.textContent.trim()==='Report a problem'})[0];"
                      "if(!btn)return 'no menu item';btn.click();"
                      "var t=document.getElementById('rp50');if(!t)return 'no textarea';t.scrollTop=0;"
                      "return t.value.split('\\n').length+' lines'})()")
        notes.append('preview re-opened for the screenshot: %s' % opened)
        if opened != 'no textarea' and isinstance(opened, str) and opened.endswith('lines'):
            notes.append('preview holds %s' % opened)
        else:
            fails.append('the preview could not be re-opened for the screenshot: %s' % opened)
        time.sleep(0.35)
        if res.get('text'):
            open(a.text, 'w').write(res['text'])
            shot = b.cmd('Page.captureScreenshot', format='png')
            open(a.shot, 'wb').write(base64.b64decode(shot['data']))
            notes.append('screenshot %s and text %s written' % (a.shot, a.text))
    finally:
        b.close(); srv.shutdown()

    out = {'err': fails, 'notes': notes, 'head': res.get('head'), 'nActs': res.get('nActs'),
           'newest': (res.get('acts') or [{}])[-1], 'net': res.get('net')}
    print('REP109 ' + json.dumps(out))
    return 1 if fails else 0


if __name__ == '__main__':
    sys.exit(main())
