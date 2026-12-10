#!/usr/bin/env python3
"""deploy_band_gate.py - G70: the deployment band's plates against the frame's band.

Reads the rendered deployment screen (openAttack) at 1600x720 and 1280x576 and reports, for the header
band and each plate in it, the rect it actually occupies and the background it actually paints. The
frame (ref40 at 1600x720, ref01 at 1280x576) puts its plates 16px below the top of the screen with 10px
of bare ground under them, and its plate composite measures alpha 0.50 with a tint near zero. Ours has
been flush to the top of a shorter band with a warm tint. This gate measures our side only; the frame's
numbers are recorded in G70 and DECISION 311's round.

Usage: python3 tests/deploy_band_gate.py [--root DIR] [--w 1600 --h 720]
"""
import sys, os, time, json, functools, http.server, threading, argparse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B
HERE = os.path.dirname(os.path.abspath(__file__))
ap = argparse.ArgumentParser()
ap.add_argument('--root', default=os.path.dirname(HERE))
ap.add_argument('--port', type=int, default=9701)
ap.add_argument('--w', type=int, default=1600)
ap.add_argument('--h', type=int, default=720)
ap.add_argument('--out', default='')
a = ap.parse_args()

BOOT = r"""(function(){var e=[].slice.call(document.querySelectorAll('div')).filter(function(x){return x.children.length===0&&(x.textContent||'').trim()==='New Game'})[0];
if(!e)return 'no';e.click();var v=document.getElementById('nm');if(v)v.value='';var g=document.getElementById('nmgo');if(!g)return 'no2';g.click();return 'ok'})()"""
PLAY = r"""(function(iso){try{enterPick();selectStart(iso);var b=document.querySelector('.pkgo');if(!b)return 'noPlay';b.click();return 'ok'}catch(e){return ''+e}})('EGY')"""
MIL = r"""(function(){try{closeModal()}catch(e){}try{openMil();return 'ok'}catch(e){return 'ERR '+e}})()"""
PICK = r"""(function(){try{milGo(0);return 'ok'}catch(e){return 'ERR '+e}})()"""
TAP = r"""(function(){var vis=function(x){return x.offsetParent!==null};
var ds=[].slice.call(document.querySelectorAll('.dlg')).filter(vis);if(!ds.length)return 'nodlg';
var d=ds[ds.length-1];
var rows=[].slice.call(d.querySelectorAll('.row,.qrow,.clk')).filter(vis);
if(!rows.length)return 'norows';
for(var i=0;i<rows.length&&i<8;i++){
 rows[i].click();
 var bs=[].slice.call(document.querySelectorAll('.btn')).filter(vis);
 var war=bs.filter(function(x){return /Declare war anyway/i.test(x.textContent||'')})[0];
 if(war)return 'ready at row '+i+': '+(rows[i].textContent||'').replace(/\s+/g,' ').slice(0,20);
 try{closeModal()}catch(e){}
}
return 'no war path in '+rows.length+' rows'})()"""
WAR = r"""(function(){var vis=function(x){return x.offsetParent!==null};
var ds=[].slice.call(document.querySelectorAll('.dlg')).filter(vis);
var txt=ds.length?(ds[ds.length-1].textContent||'').replace(/\s+/g,' ').slice(0,120):'nodlg';
var bs=[].slice.call(document.querySelectorAll('.btn')).filter(vis);
var names=bs.map(function(x){return (x.textContent||'').trim().slice(0,16)});
var b=bs.filter(function(x){return /Declare war anyway/i.test(x.textContent||'')})[0];
if(b){b.click();return 'clicked war|'+txt}
var a=bs.filter(function(x){return /^Attack|Ask to Attack/i.test((x.textContent||'').trim())})[0];
if(a){a.click();return 'clicked '+((a.textContent||'').trim().slice(0,20))+'|'+txt}
return 'nobtn|'+txt+'|vis='+names.join(',')})()"""
BAND = r"""JSON.stringify((function(){var out={};
try{closeModal()}catch(e){}
var band=document.querySelector('.atk .ahd');
if(!band)return {err:'no .ahd band'};
var r=band.getBoundingClientRect();
out.band={x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height),bottom:Math.round(r.bottom)};
var kids=[].slice.call(band.children).map(function(k){var q=k.getBoundingClientRect();
 return {cls:k.className,x:Math.round(q.x),y:Math.round(q.y),w:Math.round(q.width),h:Math.round(q.height),top:Math.round(q.y),bot:Math.round(q.bottom),
  bg:getComputedStyle(k).backgroundImage.slice(0,120)}});
out.kids=kids;
out.bandBg=getComputedStyle(band).backgroundImage.slice(0,140);
var c=document.querySelector('.atk .urow')||document.querySelector('.atk .ucols');
out.cardTop=c?Math.round(c.getBoundingClientRect().top):null;
out.chain=[].slice.call(document.querySelector('.atk').children).map(function(k){var q=k.getBoundingClientRect();
 var cs=getComputedStyle(k);return k.className+' top='+Math.round(q.top)+' h='+Math.round(q.height)+' pt='+cs.paddingTop+' mt='+cs.marginTop+' mb='+cs.marginBottom});
var sg=document.querySelector('.atk .p97sign');
out.signer=sg?{top:Math.round(sg.getBoundingClientRect().top),h:Math.round(sg.getBoundingClientRect().height),inFlow:getComputedStyle(sg).position!=='absolute'}:null;

out.viewport={w:innerWidth,h:innerHeight};
return out;})())"""

class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *x): pass

srv = http.server.ThreadingHTTPServer(('127.0.0.1', a.port), functools.partial(H, directory=a.root))
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = 'http://127.0.0.1:%d/index.html' % a.port
res = {'tree': a.root, 'fails': []}
b = None
try:
    b = B(a.w, a.h, 1)
    b.go(URL, 3.6); time.sleep(0.8)
    boot = b.ev(BOOT); time.sleep(0.8)
    play = b.ev(PLAY); time.sleep(1.2)
    res['boot'], res['play'] = boot, play
    res['mil'] = b.ev(MIL); time.sleep(0.8)
    res['pick'] = b.ev(PICK); time.sleep(1.0)
    res['tap'] = b.ev(TAP); time.sleep(1.2)
    res['war'] = b.ev(WAR); time.sleep(1.2)
    print('route: mil=%r pick=%r tap=%r war=%r' % (res.get('mil'), res.get('pick'), res.get('tap'), res.get('war')), flush=True)
    bd = json.loads(b.ev(BAND))
    res['band'] = bd
    if bd.get('err'):
        res['fails'].append('G70 ' + bd['err'])
    print('boot=%s play=%s' % (boot, play), flush=True)
    print('band=%s cardTop=%s signer=%s expected=%s' % (json.dumps(bd.get('band')), bd.get('cardTop'), json.dumps(bd.get('signer')), json.dumps(bd.get('expected'))), flush=True)
    if a.w < 1000:
        kids=bd.get('kids') or []
        sg=bd.get('signer') or {}
        if kids and sg.get('h'):
            if sg.get('top',0)+sg.get('h',0) > min(k['top'] for k in kids):
                res['fails'].append('G70 on the phone the signer line sits over the plates')
        print('phone: plates %s..%s, card top %s, signer h=%s' % (min(k['top'] for k in kids) if kids else None,
              max(k['bot'] for k in kids) if kids else None, bd.get('cardTop'), sg.get('h')), flush=True)
    sc=a.h/576.0
    ex={'cardTop': round(101*sc), 'plateTop': round(13*sc), 'plateBot': round(92*sc)}
    kids=bd.get('kids') or []
    if kids and a.w >= 1000:
        tops=[k['top'] for k in kids]; bots=[k['bot'] for k in kids]
        if abs(min(tops)-ex['plateTop'])>2:
            res['fails'].append('G70 plates start at %s, the frame puts them at %s' % (min(tops), ex['plateTop']))
        if abs(max(bots)-ex['plateBot'])>2:
            res['fails'].append('G70 plates end at %s, the frame puts them at %s' % (max(bots), ex['plateBot']))
    if a.w >= 1000 and bd.get('cardTop') is not None and ex.get('cardTop') is not None and abs(bd['cardTop']-ex['cardTop'])>1:
        res['fails'].append('G70 first card top %s against the frame %s' % (bd['cardTop'], ex['cardTop']))
    if bd.get('signer') and bd['signer'].get('inFlow'):
        res['fails'].append('G70 the signer line still pushes the roster')
    print('bandBg=%r' % (bd.get('bandBg'),), flush=True)
    for ch in (bd.get('chain') or []): print('chain', ch, flush=True)
    for k in (bd.get('kids') or []):
        print('plate %-12s y=%s h=%s bottom=%s bg=%r' % (k.get('cls'), k.get('y'), k.get('h'), k.get('bot'), k.get('bg')), flush=True)
finally:
    if a.out:
        json.dump(res, open(a.out, 'w'), indent=1)
    try:
        b.close()
    except Exception:
        pass
    srv.shutdown()
print('RESULT', 'MEASURED' if not res['fails'] else 'FAIL (%s)' % '; '.join(res['fails']))
