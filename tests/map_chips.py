#!/usr/bin/env python3
"""Gate: the map carries no invented chips, and both map layers still work from the Map layers menu.

pkl139 removed the two chips that floated over the top-left of the map - "My deposits" (the first child of #dep34)
and the trade chip under it (span.rtc3: pointer-events:none and no handler, so taps fell through to whatever country
was under it). Neither appears in any reference frame, and both toggles already live in Menu > Map layers. This gate
holds the map clean and holds the two menu entries working: Trade routes still draws route lines, My deposits still
opens the deposits list, and both turn off again.

Run: python3 tests/map_chips.py [--game PATH]
"""
import sys, os, time, json, argparse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B, playable

ap = argparse.ArgumentParser()
ap.add_argument('--game', default=os.environ.get('GAME', os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'index.html')))
a = ap.parse_args()
GAME = os.path.abspath(a.game)

CHIPS = r"""(function(){var out={rtc3:document.querySelectorAll('.rtc3').length,
 dep34:!!document.getElementById('dep34'),chipTexts:[],clickable:0};
 document.querySelectorAll('#mapw>*').forEach(function(e){var t=(e.textContent||'').replace(/\s+/g,' ').trim();
  if(/^My deposits$|^My routes only$|^All routes$/.test(t))out.chipTexts.push(t)});
 var d=document.getElementById('dep34');
 if(d)d.querySelectorAll('[onclick]').forEach(function(){out.clickable++});
 out.txt=d?(d.textContent||'').replace(/\s+/g,' ').trim():null;
 return JSON.stringify(out)})()"""

MENU = r"""(function(){openLayers1();var d=document.querySelector('.dlg,.mdl');
 var b=[].slice.call(document.querySelectorAll('.dlg .btn,.mdl .btn')).map(function(e){return (e.textContent||'').trim()});
 return JSON.stringify({found:b,open:!!d})})()"""

CLICK = r"""(function(){var want='%s';
 var b=[].slice.call(document.querySelectorAll('.dlg .btn,.mdl .btn')).filter(function(e){return (e.textContent||'').trim().indexOf(want)===0})[0];
 if(!b)return JSON.stringify({err:'no menu entry '+want});
 b.click();
 return JSON.stringify({clicked:want,rlayer:!!S.rlayer,dep34:!!S.dep34,
  routes:(typeof RT==='undefined'?null:RT.length),hits:document.querySelectorAll('[data-rt]').length,
  rows:(function(){var d=document.getElementById('dep34');return d?d.querySelectorAll('div').length:0})(),
  want:(CD[MY]&&CD[MY].dep?CD[MY].dep.length:0),
  txt:(function(){var d=document.getElementById('dep34');return d?(d.textContent||'').replace(/\s+/g,' ').trim():''})()})})()"""

STATE = r"""(function(){
 function labels(){openLayers1();var b=[].slice.call(document.querySelectorAll('.dlg .btn,.mdl .btn')).map(function(e){return (e.textContent||'').trim()});closeModal();
  var o={};['Relations colors','War map','Trade routes','My deposits'].forEach(function(k){o[k]=(b.filter(function(t){return t.indexOf(k)===0})[0]||'')});
  return o}
 S.mm10=false;S.cmode=false;S.rlayer=false;S.dep34=false;var off=labels();
 S.mm10='rel';S.cmode=true;S.rlayer=true;S.dep34=true;var on=labels();
 S.mm10=false;S.cmode=false;S.rlayer=false;S.dep34=false;
 return JSON.stringify({off:off,on:on})})()"""

SEED = r"""(function(){['SAU','LBY','SDN','JOR','IRQ'].forEach(function(i){if(CD[i]&&!S.cap[i]&&i!==MY){S.fl[i]=S.fl[i]||{};S.fl[i].trade=1}});V.k=.15;V.x=0;V.y=0;clampV();drawMap();return 1})()"""

fails = []
CNT = [0]
def ck(name, ok, got=''):
    CNT[0] += 1
    if not ok:
        fails.append(name)
        print('FAIL ' + name + '  got: ' + str(got))

def click(label):
    b.ev(MENU)
    time.sleep(0.3)
    return json.loads(b.ev(CLICK % label) or '{}')

b = B(1280, 720, 1)
try:
    b.go('file://%s' % GAME, 8)
    time.sleep(1.2)
    b.ev("(function(){window.__e=[];window.addEventListener('error',function(e){window.__e.push(String(e.message))});return 1})()")
    playable(b)
    b.ev("(function(){closeModal();S.speed=0;return 1})()")
    time.sleep(0.6)

    c = json.loads(b.ev(CHIPS) or '{}')
    ck('no .rtc3 chip element exists anywhere in the page', c.get('rtc3') == 0, c)
    ck('no chip text is left over the map', not c.get('chipTexts'), c)
    ck('the deposits container carries no clickable chip', c.get('clickable') == 0, c)

    m = json.loads(b.ev(MENU) or '{}')
    ck('the Map layers menu opens', m.get('open') is True, m)
    ck('the menu still offers Trade routes', any(x.startswith('Trade routes') for x in (m.get('found') or [])), m.get('found'))
    ck('the menu still offers My deposits', any(x.startswith('My deposits') for x in (m.get('found') or [])), m.get('found'))
    b.ev("(function(){closeModal();return 1})()")

    b.ev(SEED)
    time.sleep(0.6)
    on = click('Trade routes')
    time.sleep(0.6)
    ck('Trade routes from the menu turns the layer on', on.get('rlayer') is True, on)
    ck('Trade routes from the menu draws route lines', (on.get('routes') or 0) > 0, on)
    ck('the drawn routes are the clickable ones', (on.get('hits') or 0) > 0, on)
    off = click('Trade routes')
    time.sleep(0.4)
    ck('Trade routes from the menu turns the layer off again', off.get('rlayer') is False, off)

    dep = click('My deposits')
    time.sleep(0.6)
    ck('My deposits from the menu turns the layer on', dep.get('dep34') is True, dep)
    ck('My deposits from the menu opens the deposits list', (dep.get('rows') or 0) > 0, dep)
    w = dep.get('want') or 0
    ok = (dep.get('rows') or 0) == w + 1 if w else ('no deposits' in (dep.get('txt') or '').lower())
    ck('the list holds exactly the deposits the country has', ok, dep)

    dep2 = click('My deposits')
    time.sleep(0.6)
    ck('My deposits from the menu closes the list again', (dep2.get('rows') or 0) == 0, dep2)
    ck('no chip came back when the layers were toggled', json.loads(b.ev(CHIPS) or '{}').get('rtc3') == 0)

    # every layer entry says whether it is on. The deposits entry lost its chip, and with it the tick that used to
    # be the only sign the layer was on, so the menu has to carry the state like its three neighbours do.
    st = json.loads(b.ev(STATE) or '{}')
    for label in ('Relations colors', 'War map', 'Trade routes', 'My deposits'):
        ck('the menu shows %s off with no state mark' % label,
           (st.get('off') or {}).get(label) == label, st.get('off'))
        ck('the menu shows %s on with its state mark' % label,
           (st.get('on') or {}).get(label) == label + 'on', st.get('on'))
    ck('no console errors along the way', not json.loads(b.ev("JSON.stringify(window.__e||[])") or '[]'),
       b.ev("JSON.stringify(window.__e||[])"))
finally:
    b.close()

print('\nmap_chips: %d checks, %d passed, %d failed' % (CNT[0], CNT[0] - len(fails), len(fails)))
sys.exit(1 if fails else 0)
