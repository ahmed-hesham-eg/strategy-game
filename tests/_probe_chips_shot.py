import sys, os, time, json, base64
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B, playable

GAME = os.path.abspath(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'index.html'))

def boxes(raw):
    out = []
    for c in raw:
        x0 = c['lx'] - c['w'] / 2.0
        out.append({'l': c['l'], 'x0': round(x0, 1), 'x1': round(x0 + c['w'], 1),
                    'y0': round(c['ly'] - 11, 1), 'y1': round(c['ly'] + 3, 1),
                    'ax': round(c['ex'], 1), 'ay': round(c['ey'], 1)})
    return out

def pairs(bs):
    p = []
    for i in range(len(bs)):
        for j in range(i + 1, len(bs)):
            a, b = bs[i], bs[j]
            if a['x0'] < b['x1'] and b['x0'] < a['x1'] and a['y0'] < b['y1'] and b['y0'] < a['y1']:
                p.append([a['l'], b['l']])
    return p

b = B(1600, 720, 1)
try:
    b.go('file://%s' % GAME, 8)
    time.sleep(1.3)
    playable(b)
    b.ev("(function(){closeModal();S.speed=0;return 1})()")
    time.sleep(0.4)
    b.ev("(function(){for(var i=0;i<45;i++)tickDay();return 1})()")
    time.sleep(0.6)
    print('view:', b.ev("(function(){V.k=0.13;V.x=0;V.y=0;clampV();measure();drawMap();return JSON.stringify({W:W,H:H,k:V.k,x:V.x,y:V.y,pulses:(window.map3?map3().pulses:null)})})()"))
    time.sleep(0.8)
    raw = json.loads(b.ev("JSON.stringify(window.__CHIPS3||[])") or '[]')
    bs = boxes(raw)
    pr = pairs(bs)
    print('chips:', len(bs), 'pairs:', len(pr))
    for c in bs:
        print('  %-24s x %6.1f..%6.1f  y %6.1f..%6.1f  anchor %6.1f,%6.1f' % (c['l'], c['x0'], c['x1'], c['y0'], c['y1'], c['ax'], c['ay']))
    for p in pr:
        print('  OVERLAP:', p)
    r = b.cmd('Page.captureScreenshot', format='png')
    open('/downloads/chips_served_1600_k013.png', 'wb').write(base64.b64decode(r['data']))
    print('shot written')
finally:
    b.close()
