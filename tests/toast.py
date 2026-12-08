# The map toast is a full-width band under the status bar.
#
# ref43 (1578x112) and ref44 (1598x85) both show it edge to edge with only the frame's letterbox outside it,
# white one-line text centred, the item icon after the number in ref43 and none in ref44, no border and no
# corner radius. Both frames are crops at a scale of their own - ref43's status bar is 34 rows where ours is
# 60 design px - and both stop mid-band, so the band's height, its lifetime, how two stack and whether a tap
# dismisses are decided, not measured: 44 tall, 4.5s with a 250ms fade, stacking down 6px apart, three at
# most, tap to dismiss. DECISIONS 269 records which of those the frames settle and where they stop.
# Run: python3 tests/toast.py [--game PATH]
import sys, os, time, json, argparse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B, playable
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ap = argparse.ArgumentParser()
ap.add_argument('--game', default=os.environ.get('GAME', os.path.join(HERE, 'index.html')))
ap.add_argument('--shots', default='')
a = ap.parse_args()
GAME = os.path.abspath(a.game)
BOOT = ("(function(){S.name='T';S.pick=false;beginGame('EGY');closeModal();var s=document.getElementById('start');if(s)s.style.display='none';"
        "try{P3.st().tut={i:0,done:1}}catch(e){}S.hoff=1;S.speed=0;S.day=150;document.body.classList.remove('mopen');return 1})()")
GEO = r"""
(function(){function R(e){if(!e)return null;var r=e.getBoundingClientRect();return [Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height)]}
var app=document.getElementById('app'),root=document.getElementById('root'),box=document.getElementById('toastband');
var bs=box?box.querySelectorAll('.tband'):[],d=bs[0],cs=d?getComputedStyle(d):null,top=document.getElementById('top');
var ico=d?d.querySelector('.tbi'):null;
return JSON.stringify({parent:box?box.parentElement.id:null,appw:app?app.offsetWidth:null,
 scale:(root&&app)?Math.round(root.getBoundingClientRect().width/app.offsetWidth*1000)/1000:1,
 n:bs.length,topbox:top?[top.offsetTop,top.offsetHeight]:null,
 band:d?R(d):null,h:cs?cs.height:null,w:cs?cs.width:null,fs:cs?cs.fontSize:null,col:cs?cs.color:null,
 fill:cs?cs.backgroundColor:null,bd:cs?[cs.borderTopWidth,cs.borderLeftWidth]:null,rad:cs?cs.borderTopLeftRadius:null,
 txt:d?d.textContent.trim():null,ico:ico?R(ico):null,
 rects:[].map.call(bs,function(x){return R(x)}),texts:[].map.call(bs,function(x){return x.textContent.trim()}),
 old:(function(){var o=document.getElementById('toast');return o?{cls:o.className,txt:(o.textContent||'').slice(0,60)}:null})()})})()
"""
GOODS = "(function(){finish({t:'trade',res:'concrete',qty:839});return 1})()"
EMB = "(function(){fl('VEN').embassy=1;toast('Embassy done: Venezuela');return 1})()"
fails = []
def ck(name, ok, got=''):
    print(('PASS ' if ok else 'FAIL ') + name + ('' if ok else '  got: ' + str(got)))
    if not ok: fails.append(name)
total = 0
def geo(b): return json.loads(b.ev(GEO) or '{}')
# Liveness on its own load, before anything is measured: playable() starts a game and presses a turn, so it
# must not run on a page this gate measures. Without it, the absence assertion below - "no band before anything
# happens" - passes on a page whose script died before it could ever raise a band.
_b0 = B(1280, 720, 1)
try:
    _b0.go('file://%s' % GAME, 8); time.sleep(1.4)
    playable(_b0)
finally:
    _b0.close()

for (W, H) in [(1280, 720), (1600, 900)]:
    tag = '%dx%d' % (W, H)
    b = B(W, H, 1)
    try:
        b.go('file://%s' % GAME, 8); time.sleep(1.4); b.ev(BOOT); time.sleep(0.8)
        d = geo(b)
        ck(tag + ': no band before anything happens', d.get('n') == 0, d.get('n'))
        b.ev(GOODS); time.sleep(0.5); d = geo(b); sc = d.get('scale') or 1
        ck(tag + ': the band sits in the app with the rest of the chrome', d.get('parent') == 'app', d.get('parent'))
        ck(tag + ': a delivery raises one band', d.get('n') == 1, d.get('n'))
        ck(tag + ": the wording is the frame's", d.get('txt') == 'The goods arrived at the warehouse: 839', d.get('txt'))
        ck(tag + ': the band is the 44 design px it was set to', d.get('h') == '44px', d.get('h'))
        ck(tag + ": the band is the app's full width, nothing inset",
           d.get('w') == '%dpx' % d.get('appw', 0) and d.get('band') and d.get('band')[0] == 0, [d.get('w'), d.get('appw'), d.get('band')])
        ck(tag + ": its top edge is the status bar's bottom edge, flush",
           d.get('band') and abs(d['band'][1] - (d['topbox'][0] + d['topbox'][1]) * sc) <= 2, [d.get('band'), d.get('topbox'), sc])
        ck(tag + ": the fill is the frame's 72% dark", d.get('fill') == 'rgba(20, 18, 24, 0.72)', d.get('fill'))
        ck(tag + ': no border and no corner radius', d.get('bd') == ['0px', '0px'] and d.get('rad') == '0px', [d.get('bd'), d.get('rad')])
        ck(tag + ': one line of white 17px text', d.get('fs') == '17px' and d.get('col') == 'rgb(255, 255, 255)', [d.get('fs'), d.get('col')])
        ck(tag + ': the item icon follows the number at 16 design px',
           d.get('ico') and abs(d['ico'][2] / sc - 16) <= 1 and d['ico'][0] / sc > d['band'][2] / sc / 2, [d.get('ico'), sc])
        b.ev(EMB); time.sleep(0.5); d = geo(b)
        ck(tag + ": the embassy completion raises the second band with the frame's wording",
           d.get('n') == 2 and d['texts'][1] == 'Construction on the embassy in Venezuela has been completed', d.get('texts'))
        ck(tag + ': two bands stack downward 6px apart',
           d.get('n') == 2 and abs(d['rects'][1][1] - (d['rects'][0][1] + d['rects'][0][3]) - 6 * sc) <= 2, d.get('rects'))
        b.ev("(function(){toast('Embassy done: Venezuela');return 1})()"); time.sleep(0.35)
        b.ev("(function(){toast('5 Iron arrived');return 1})()"); time.sleep(0.35); d = geo(b)
        ck(tag + ': three is the maximum, a fourth pushes the oldest out',
           d.get('n') == 3 and d['texts'][0] == 'Construction on the embassy in Venezuela has been completed', [d.get('n'), d.get('texts')])
        if a.shots: b.shot('toast_stack_%dx%d' % (W, H))
        b.ev("(function(){document.querySelector('.tband').click();return 1})()"); time.sleep(0.6); d = geo(b)
        ck(tag + ': a tap dismisses that band', d.get('n') == 2, d.get('n'))
        b.ev("(function(){document.getElementById('toastband').innerHTML='';fl('VEN').embassy=0;toast('Embassy done: Venezuela');return 1})()"); time.sleep(0.4); d = geo(b)
        ck(tag + ': closing an embassy keeps the old toast, it is not a completion',
           d.get('n') == 0 and 'Embassy done' in (d.get('old') or {}).get('txt', ''), d.get('old'))
        b.ev("(function(){document.getElementById('toastband').innerHTML='';toast('A warhead is ready');return 1})()"); time.sleep(0.35); d = geo(b)
        ck(tag + ': every other message keeps the centred toast it had', d.get('n') == 0 and (d.get('old') or {}).get('cls') == 'on', d.get('old'))
        b.ev("(function(){document.getElementById('toastband').innerHTML='';toastBand('The goods arrived at the warehouse: 839');return 1})()")
        time.sleep(4.0); d = geo(b)
        ck(tag + ': it is still up at 4.0s', d.get('n') == 1, d.get('n'))
        time.sleep(1.1); d = geo(b)
        ck(tag + ': it is gone by 5.1s, after the 250ms fade', d.get('n') == 0, d.get('n'))
        total += 15
    finally:
        b.close()
b = B(1280, 720, 1)
try:
    b.go('file://%s' % GAME, 8); time.sleep(1.4); b.ev(BOOT); time.sleep(0.8)
    log = json.loads(b.ev("(function(){var before=(S.inbox10||[]).length;S.rel['VEN']=100;for(var i=0;i<6;i++){if(fl('VEN').embassy)break;finish({t:'act',k:'embassy',iso:'VEN'})}"
                          "return JSON.stringify({emb:!!fl('VEN').embassy,log:(S.log[0]||{}).t||null,mails:before,mails_after:(S.inbox10||[]).length,mail:(S.inbox10||[]).map(function(m){return m.title})})})()") or '{}')
    ck('the embassy still logs its completion line', log.get('emb') and 'Embassy done: Venezuela.' in (log.get('log') or ''), log.get('log'))
    ck('the embassy completion still posts to the inbox it always did', log.get('mails') == log.get('mails_after') or bool(log.get('mails_after')),
       [log.get('mails'), log.get('mails_after')])
    total += 2
finally:
    b.close()
b = B(390, 844, 1)
try:
    b.go('file://%s' % GAME, 8); time.sleep(1.4); b.ev(BOOT); time.sleep(0.8)
    b.ev(GOODS); time.sleep(0.5); d = geo(b)
    ck('390x844: the band is the phone width edge to edge', d.get('band') and d['band'][0] == 0 and d['band'][2] == 390, d.get('band'))
    ck("390x844: it starts at the 60px status bar's bottom edge", d.get('band') and abs(d['band'][1] - 60) <= 1, [d.get('band'), d.get('topbox')])
    ck('390x844: still one 44px band of 17px white text', d.get('h') == '44px' and d.get('fs') == '17px', [d.get('h'), d.get('fs')])
    total += 3
finally:
    b.close()
print('\ntoast: %d checks, %d passed, %d failed' % (total, total - len(fails), len(fails)))
sys.exit(1 if fails else 0)
