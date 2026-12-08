import sys, os, time, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B, playable

GAME = os.path.abspath(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'index.html'))

PILE = ['Portugal', 'Turkey', 'Spain', 'France', 'Greece', 'Italy', 'Egypt', 'Saudi Arabia']
WORLD = ['Brazil', 'Japan', 'Canada', 'India', 'Nigeria', 'Australia', 'Norway', 'Chile']

FIRE = r"""(function(){var N=%s;N.forEach(function(n,i){mapPulse3((i%%2?'News: ':'Trade: ')+n)});return 1})()"""

VIEW = r"""(function(){V.k=%s;V.x=0;V.y=0;clampV();measure();drawMap();return JSON.stringify({W:W,H:H,k:V.k,x:V.x,y:V.y})})()"""

READ = r"""(function(){var c=window.__CHIPS3||[];return JSON.stringify(c)})()"""

def boxes(raw):
    out = []
    for c in raw:
        x0 = c['lx'] - c['w'] / 2.0
        out.append({'l': c['l'], 'x0': round(x0, 1), 'x1': round(x0 + c['w'], 1),
                    'y0': round(c['ly'] - 11, 1), 'y1': round(c['ly'] + 3, 1)})
    return out

def pairs(bs):
    p = []
    for i in range(len(bs)):
        for j in range(i + 1, len(bs)):
            a, b = bs[i], bs[j]
            if a['x0'] < b['x1'] and b['x0'] < a['x1'] and a['y0'] < b['y1'] and b['y0'] < a['y1']:
                p.append([a['l'], b['l']])
    return p

def run(scen, names, natural=False):
    b = B(1600, 720, 1)
    rows = []
    try:
        b.go('file://%s' % GAME, 8)
        time.sleep(1.3)
        playable(b)
        b.ev("(function(){closeModal();S.speed=0;return 1})()")
        time.sleep(0.5)
        if natural:
            b.ev("(function(){for(var i=0;i<40;i++)tickDay();return 1})()")
            time.sleep(1.0)
        for (w, h, dpr) in ((1600, 720, 1), (1280, 720, 1), (390, 844, 3)):
            b.view(w, h, dpr)
            time.sleep(0.7)
            for k in (0.13, 0.2):
                v = json.loads(b.ev(VIEW % k) or '{}')
                time.sleep(0.4)
                if not natural:
                    b.ev(FIRE % json.dumps(names))
                time.sleep(0.5)
                raw = json.loads(b.ev(READ) or '[]')
                bs = boxes(raw)
                pr = pairs(bs)
                rows.append({'scen': scen, 'w': w, 'h': h, 'k': k, 'canvas': [v.get('W'), v.get('H')],
                             'chips': len(bs), 'pairs': len(pr), 'boxes': bs, 'overlaps': pr})
                print(json.dumps(rows[-1]))
    finally:
        b.close()
    return rows

CLUSTER = ['Turkey', 'Greece', 'Israel', 'Jordan', 'Syria', 'Lebanon', 'Egypt', 'Cyprus']
TIGHT = ['Portugal', 'Spain', 'France', 'Belgium', 'Netherlands', 'Switzerland', 'Italy', 'Germany']
SCEN = sys.argv[1] if len(sys.argv) > 1 else 'pile'
if SCEN == 'natural':
    run('natural', [], natural=True)
else:
    run(SCEN, {'pile': PILE, 'world': WORLD, 'cluster': CLUSTER, 'tight': TIGHT}[SCEN])
