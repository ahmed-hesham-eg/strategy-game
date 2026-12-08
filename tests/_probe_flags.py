import sys, os, time, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B, playable
GAME = os.path.abspath(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'index.html'))

Q = r"""(function(){var m=document.getElementById('map'),mr=m.getBoundingClientRect();
 var CN={}; for(var i in CD) CN[(CD[i].name||'').toUpperCase()]=1;
 function vis(e){var r=e.getBoundingClientRect();return r.width>0.5&&r.height>0.5&&r.right>mr.left&&r.left<mr.right&&r.bottom>mr.top&&r.top<mr.bottom}
 var fl=[].slice.call(document.querySelectorAll('#ov g[data-i]>svg'));
 var flv=fl.filter(vis);
 var grp=[].slice.call(document.querySelectorAll('#ov g[data-i]'));
 var nm=[].slice.call(document.querySelectorAll('#map text')).map(function(e){return e.textContent.trim()}).filter(function(t){return CN[t.toUpperCase()]});
 var any=[].slice.call(m.querySelectorAll('svg, image, use')).length;
 return JSON.stringify({k:Math.round(V.k*1000)/1000,kfit:Math.round(Math.min(MW/7200,MH/3400)*1000)/1000,
  flags:fl.length,flagsVisible:flv.length,groups:grp.length,names:nm.length,mapInner:any,
  sample:(flv[0]?[Math.round(flv[0].getBoundingClientRect().width),Math.round(flv[0].getBoundingClientRect().height)]:null)})})()"""

b = B(1600, 720, 1)
try:
    b.go('file://%s' % GAME, 8); time.sleep(1.4)
    playable(b)
    b.ev("(function(){closeModal();S.speed=0;return 1})()"); time.sleep(0.4)
    for (w, h, dpr) in ((1600, 720, 1), (1280, 720, 1)):
        b.view(w, h, dpr); time.sleep(0.7)
        for label, mult in (('world k0.13', '0'), ('ref36 3.28x', '3.28'), ('ref04 5.7x', '5.7')):
            if mult == '0':
                b.ev("(function(){centerOn('EGY',0.13);paintMap();return 1})()")
            else:
                b.ev("(function(){centerOn('EGY',Math.min(MW/7200,MH/3400)*%s);paintMap();return 1})()" % mult)
            time.sleep(0.5)
            print('%dx%d %-12s %s' % (w, h, label, b.ev(Q)), flush=True)
finally:
    b.close()
