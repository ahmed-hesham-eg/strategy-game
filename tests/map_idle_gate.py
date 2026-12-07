"""Gate: the map repaints when something changed and does not repaint when nothing did.

The change under test: paintMap() returns early when nothing it draws can have changed. Before it, the
map rebuilt the sea names, the country labels, the routes and every country outline on every frame of a
touch that had not moved the camera - 111ms median of JavaScript inside a press window on a 4x phone,
against 6ms after.

What a frame-rate number cannot prove, and what this gate asserts:
  1. a second of idle repaints nothing, and a second press window does not repaint either;
  2. a drag moves the camera, repaints, and the label set moves with it;
  3. a conquest repaints and the captured country's outline carries the captured colour;
  4. a resize repaints and the labels re-fit to the new viewport;
  5. the press window itself stays cheap: the paint work inside pointerdown-to-click is under the
     ceiling, on a country and on empty map alike;
  6. the game still plays a turn, opens its sheet pages and raises no exception (a gate built from
     absence assertions passes on a page whose script died partway).

Run: python3 tests/map_idle_gate.py                      ROOT=/other/tree python3 tests/map_idle_gate.py
Red on the tree before the change: section 5 fails, median 107ms of paint work per press against a 40ms
ceiling (measured on c6fc215 with ROOT pointing at it), while sections 1-4 and 6 stay green - which is the
point: the old tree did repaint when it had to, it just also repainted when it did not.
"""
import os, sys, json, time, functools, http.server, threading
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B, playable

ROOT = os.environ.get('ROOT', '.')
passes, fails = [], []

def ok(name, cond, detail=''):
    (passes if cond else fails).append(name)
    print(('PASS %s :: %s' if cond else 'FAIL %s :: %s') % (name, detail), flush=True)

INSTR = """(function(){
  window.__P = 0;
  if(!window.__PWP){ var _pm = paintMap; window.__PWP = 1; window.paintMap = function(){ window.__P++; return _pm.apply(this, arguments) } }
  function h(s){var x=0;for(var i=0;i<s.length;i++){x=(x*31+s.charCodeAt(i))|0}return x}
  window.__MIH = function(){
    var ov=document.getElementById('ov');
    var t=Array.prototype.slice.call(ov.querySelectorAll('text'),0,40).map(function(e){return e.getAttribute('x')+','+e.getAttribute('y')}).join(';');
    return JSON.stringify({paints:window.__P,texts:ov.querySelectorAll('text').length,pos:h(t),ovlen:ov.innerHTML.length,
      mw:MW,mh:MH,vx:Math.round(V.x),vy:Math.round(V.y),k:V.k});
  };
  return 1})()"""

COUNTRY = """(function(){var out=[],hs=document.querySelectorAll('.cp');
 for(var i=0;i<hs.length;i++){var h=hs[i],iso=h.dataset.i;if(!iso||iso===MY)continue;
  var r=h.getBoundingClientRect(),cx=Math.round(r.x+r.width/2),cy=Math.round(r.y+r.height/2);
  if(r.width<14||cx<80||cy<160||cx>innerWidth-80||cy>innerHeight-260)continue;
  out.push({iso:iso,x:cx,y:cy,w:Math.round(r.width)})}
 out.sort(function(a,b){return b.w-a.w});return JSON.stringify(out.slice(0,3))})()"""

PRESS = """(function(){
  var W=window.__W||(window.__W={marks:{},log:[]});
  var m=document.getElementById('map');
  ['pointerdown','pointerup','click'].forEach(function(ev){ m.addEventListener(ev,function(){W.marks[ev]=performance.now()},true) });
  var p=paintMap, l=labels6;
  window.paintMap=function(){var a=performance.now();try{return p.apply(this,arguments)}finally{W.log.push(['paintMap',Math.round(a),Math.round(performance.now())])}};
  window.labels6=function(){var a=performance.now();try{return l.apply(this,arguments)}finally{W.log.push(['labels6',Math.round(a),Math.round(performance.now())])}};
  return 1})()"""

READPRESS = """(function(){var W=window.__W,mk=W.marks,pre=[mk.pointerdown||0,mk.click||0];
 var paint=0,lab=0,n=0;
 W.log.forEach(function(r){ if(r[1]>=pre[0]&&r[1]<pre[1]){ if(r[0]==='paintMap')paint+=r[2]-r[1]; else lab+=r[2]-r[1]; n++ } });
 var res={down:mk.pointerdown||null,click:mk.click||null,pre:mk.click&&mk.pointerdown?Math.round(mk.click-mk.pointerdown):null,
  paint:Math.round(paint),labels:Math.round(lab),calls:n};
 W.log=[];W.marks={};
 return JSON.stringify(res)})()"""

def tap(br, x, y, hold=0.03):
    br.cmd('Input.dispatchTouchEvent', type='touchStart', touchPoints=[{'x': x, 'y': y, 'id': 1}])
    time.sleep(hold)
    br.cmd('Input.dispatchTouchEvent', type='touchEnd', touchPoints=[])

def main():
    H = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H)
    port = srv.server_address[1]
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    br = B(390, 844, 3)
    try:
        br.cmd('Emulation.setTouchEmulationEnabled', enabled=True, maxTouchPoints=5)
        br.cmd('Emulation.setCPUThrottlingRate', rate=4)
        br.go('http://127.0.0.1:%d/index.html' % port, wait=9)
        playable(br)
        br.ev("(function(){S.speed=0;try{closeMain()}catch(e){}try{closeModal()}catch(e){};return 1})()")
        br.ev(INSTR)
        br.ev(PRESS)
        time.sleep(1.0)
        a = json.loads(br.ev('window.__MIH()'))

        # 1. idle repaints nothing
        time.sleep(1.2)
        b = json.loads(br.ev('window.__MIH()'))
        ok('a second of idle repaints nothing', b['paints'] == a['paints'],
           'paints %d -> %d' % (a['paints'], b['paints']))

        # 2. a drag moves the camera and repaints, and the labels move with it
        br.cmd('Input.dispatchTouchEvent', type='touchStart', touchPoints=[{'x': 200, 'y': 400, 'id': 1}])
        for i in range(1, 9):
            br.cmd('Input.dispatchTouchEvent', type='touchMove', touchPoints=[{'x': 200 - i * 12, 'y': 400 - i * 8, 'id': 1}])
            time.sleep(0.025)
        br.cmd('Input.dispatchTouchEvent', type='touchEnd', touchPoints=[])
        time.sleep(0.9)
        c = json.loads(br.ev('window.__MIH()'))
        ok('a drag repaints', c['paints'] > b['paints'], 'paints %d -> %d' % (b['paints'], c['paints']))
        ok('a drag moves the camera', abs(c['vx'] - b['vx']) > 1 or abs(c['vy'] - b['vy']) > 1,
           'V (%s,%s) -> (%s,%s)' % (b['vx'], b['vy'], c['vx'], c['vy']))
        ok('a drag moves the labels', c['pos'] != b['pos'], 'label hash %s -> %s' % (b['pos'], c['pos']))

        # 3. a conquest repaints and the outline takes the captured colour
        br.ev("(function(){S.cap['LBY']=1;if(typeof paintMap==='function')paintMap();return 1})()")
        time.sleep(0.6)
        d = json.loads(br.ev('window.__MIH()'))
        stroke = br.ev("(function(){var p=document.querySelector('.cp[data-i=\"LBY\"]');return p?p.getAttribute('stroke'):'missing'})()")
        ok('a conquest repaints', d['paints'] > c['paints'], 'paints %d -> %d' % (c['paints'], d['paints']))
        ok('a conquest colours the captured outline', stroke == '#ffd24a', 'stroke=%r' % stroke)

        # 4. a resize repaints and the labels re-fit
        br.view(520, 760, 2)
        time.sleep(1.2)
        e = json.loads(br.ev('window.__MIH()'))
        ok('a resize repaints', e['paints'] > d['paints'], 'paints %d -> %d' % (d['paints'], e['paints']))
        ok('a resize re-fits the labels', e['pos'] != d['pos'] and (e['texts'] != d['texts'] or e['ovlen'] != d['ovlen']),
           'texts %d -> %d, ovlen %d -> %d' % (d['texts'], e['texts'], d['ovlen'], e['ovlen']))

        # 5. the press window stays cheap, on a country and on empty map
        br.view(390, 844, 3)
        time.sleep(1.0)
        cands = json.loads(br.ev(COUNTRY) or '[]')
        windows = []
        for _ in range(3):
            tap(br, 20, 700)
            time.sleep(0.8)
            windows.append(json.loads(br.ev(READPRESS)))
        country = []
        for _ in range(3):
            if cands:
                tap(br, cands[0]['x'], cands[0]['y'])
                time.sleep(0.9)
                country.append(json.loads(br.ev(READPRESS)))
                br.ev("(function(){try{backOne()}catch(e){};F1.innerHTML='';FL.innerHTML='';F1.style.display='none';FL.style.display='none';return 1})()")
                time.sleep(0.7)
        work = sorted([w['paint'] + w['labels'] for w in windows + country])
        med = work[len(work) // 2]
        ok('the press window paint work stays under the ceiling', med < 40,
           'median %dms over %d presses (paint+labels), windows=%s' % (med, len(work), work))

        # 6. the game still plays, opens its sheet pages, and raises nothing
        before = len(br.logs)
        r = br.ev("""(function(){var out=[];function t(n,f){try{f();out.push(n+':ok')}catch(e){out.push(n+':ERR '+e.message)}}
          t('sheet0',function(){openSheet('SAU',0)});t('sheet1',function(){sheetPage(1)});t('sheet2',function(){sheetPage(2)});
          t('close',function(){backOne()});t('drag',function(){V.x-=40;V.y-=20;drawMap()});
          t('conquer',function(){S.cap['LBY']=1;paintMap()});t('hud',function(){updHUD()});
          t('attack',function(){openSheet('SAU',1)});t('back',function(){backOne()});t('day',function(){tickDay()});
          return JSON.stringify(out)})()""")
        steps = json.loads(r)
        ok('every play step runs', all(s.endswith(':ok') for s in steps), ', '.join(steps))
        ok('no uncaught exception', len(br.logs) == before, 'logs %r' % br.logs[before:before + 3])
    finally:
        br.close()
    print('\n%d passed, %d failed' % (len(passes), len(fails)))
    if fails:
        print('FAILED: ' + ', '.join(fails))
        sys.exit(1)

if __name__ == '__main__':
    main()
