# WARDEC: the war-end decision is a record the game holds in state (S.res71). Two rules have to hold:
#   A. a record that exists must be reachable - after a reload it comes back, or the "While you were away"
#      panel offers it. A record nobody can reach is the worst of the three outcomes.
#   B. a record must not outlive its own war - pressing Retreat ends the war, so the pending decision must go
#      with it rather than sit in state as a decision with no war left to fight it in.
#
# The reload is driven through svLoad() + svContinue() - the exact pair the start screen's Continue button
# runs - because this harness boots the page in test mode, where that button is not on the start screen.
# Everything else is a real press: the attack goes through atGo() and resolveAttack(), the decisions are
# pressed on their own buttons.
#
# Run: python3 tests/wardec.py
import sys, os, time, json, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
# a unique debugging port per run: a browser left on 9333 by an earlier run makes a new B attach to the wrong
# profile, and the wrong profile answers with another session's save
os.environ['PORT'] = str(random.randint(21000, 44000))
from cdp import B
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GAME = os.path.abspath(os.environ.get('GAME', os.path.join(HERE, 'index.html')))

URL = 'file://%s' % GAME
SETUP = ("(function(){P3.testGame('EGY');var s=document.getElementById('start');if(s){s.style.display='none';s.classList.add('gone')}"
         "P3.st().tut={i:0,done:1};closeModal();S.hoff=1;S.speed=0;S.p3.story.nextDay=99999;S.d24next=99999;"
         "S.calm50=0;S.scene9=null;S.cbok47=1;S.q=[];return 1})()")

FIGHT = r"""(function(){try{
 S.cbok47=1;S.q=S.q.filter(function(x){return x.t!=='attack'});
 AT.iso='VEN';AT.u={inf:120000,tank:9000,apc:6000,can:1200,heli:800,bomb:300};
 atGo();
 var it=S.q.filter(function(x){return x.t==='attack'})[0];
 if(!it)return JSON.stringify({err:'no attack queued'});
 S.q=S.q.filter(function(x){return x!==it});it.left=0;
 resolveAttack(it);
 var mom=document.getElementById('l4mom');if(mom){try{mom.click()}catch(e){}try{mom.remove()}catch(e){}}
 try{RES71.flush()}catch(e){}
 return JSON.stringify({ok:1,iso:it.iso});
}catch(e){return JSON.stringify({err:String(e&&e.message||e)})}})()"""

STATE = r"""(function(){
 var R=(typeof S!=='undefined'&&S.res71)?S.res71:null;
 var el=document.getElementById('r71');
 var f2=document.getElementById('f2');
 var away=[].slice.call(document.querySelectorAll('.aw27')).map(function(b){
   return {t:(b.textContent||'').replace(/\s+/g,' ').trim().slice(0,90),oc:String(b.getAttribute('onclick')||'')}});
 var btns=[].slice.call(document.querySelectorAll('.r71btn')).map(function(b){return b.getAttribute('data-k')});
 var head=el?(el.textContent||'').replace(/\s+/g,' ').trim().slice(0,140):'';
 return JSON.stringify({
  rec:R?{iso:R.iso,win:!!R.win,done:R.done,day:R.day,units:(R.mine||[]).length}:null,
  screen:!!el, btns:btns, head:head,
  f2kids:f2?f2.children.length:0,
  away:away, awayReach:away.filter(function(a){return /RES71|r71|resume/i.test(a.oc)}).length,
  resume:!!(window.RES71&&typeof RES71.resume==='function'),
  atWar:(function(){try{return !!(typeof war47of==='function'&&R&&war47of(R.iso))}catch(e){return null}})()})})()"""

RELOAD = r"""(async function(){try{var d=await svLoad();if(!d)return 'nosave';SV.pending=d;svContinue();return 'ok:'+d.S.day}
 catch(e){return 'ERR '+String(e&&e.message||e)}})()"""

def reload_and_continue(b):
    b.go(URL, 7)
    r = b.ev(RELOAD)
    time.sleep(2.8)          # the away panel fires 900ms after a continue; give the resume time to land too
    return r, json.loads(b.ev(STATE))

def reachable(d):
    if d.get('screen'): return True, 'screen'
    if d.get('awayReach'): return True, 'away entry'
    return False, ''

errs, notes = [], []

def note(s):
    notes.append(s)
    print(s)

# ---------- A: a record that exists must be reachable after a reload ----------
b = B(1280, 720, 1)
b.go(URL, 7)
b.ev(SETUP); time.sleep(0.8)
f = json.loads(b.ev(FIGHT))
if 'err' in f:
    print('FIGHT FAILED:', f); b.close(); sys.exit(2)
for _ in range(24):
    if b.ev("!!document.getElementById('r71')"): break
    time.sleep(0.25)
d0 = json.loads(b.ev(STATE))
note('A before reload: ' + json.dumps({k: d0[k] for k in ('rec', 'screen', 'btns', 'atWar')}))
if not d0['screen']: errs.append('A: the result screen did not open after the battle')
if not d0['rec']:   errs.append('A: no record in state after the battle')
if d0['rec'] and d0['rec']['done']: errs.append('A: the record was already marked answered')

saved = b.ev("(async function(){try{return JSON.stringify(await svSave(true))}catch(e){return JSON.stringify({err:String(e&&e.message||e)})}})()")
note('A save: ' + str(saved))
if not b.ev("!!localStorage.getItem('ws_save_a_EGY')"):
    errs.append('A: the save did not stick, so the reload cannot be tested')

src, dA = reload_and_continue(b)
note('A reload: ' + str(src))
note('A after reload: ' + json.dumps({k: dA.get(k) for k in ('rec', 'screen', 'btns', 'awayReach', 'resume', 'atWar')}))
if not dA.get('rec'):
    errs.append('A: the record did not survive the reload, so there is nothing to reach (test invalid)')
else:
    ok, how = reachable(dA)
    note('A reachable: %s (%s)' % (ok, how or '-'))
    if not ok:
        errs.append('A: the record survived the reload but nothing offers it - no screen, no "Waiting for you" entry')
    elif how == 'away entry':
        b.ev("(function(){var b=[].slice.call(document.querySelectorAll('.aw27')).filter(function(x){return /RES71|r71|resume/i.test(String(x.getAttribute('onclick')||''))})[0];if(b)b.click();return 1})()")
        time.sleep(1.2)
        dA = json.loads(b.ev(STATE))
        note('A after pressing the away entry: ' + json.dumps({k: dA[k] for k in ('rec', 'screen', 'btns')}))
        if not dA['screen']:
            errs.append('A: the "Waiting for you" entry did not open the decision')
    if dA.get('screen'):
        if sorted(dA['btns']) != ['annex', 'fight', 'plunder', 'retreat']:
            errs.append('A: the reopened screen carries buttons ' + str(dA['btns']))
        want = b.ev("(function(){try{return CD[S.res71.iso].name}catch(e){return ''}})()")
        if not want or want not in dA['head']:
            errs.append('A: the reopened screen does not name the country whose decision it is holding (want %r in %r)' % (want, dA['head'][:60]))
        b.shot('wardec_reopened_1280x720')

# ---------- C: the "While you were away" panel is the other door, and it must offer the decision ----------
# the screen is taken out of the page the way a reload takes it out - the record stays, the screen does
# not - and the panel is then shown the way a continue shows it
b.ev("(function(){var f=document.getElementById('f2');if(f)f.innerHTML='';return 1})()")
b.ev("(function(){try{closeModal()}catch(e){}try{S.away27={at:Date.now()-3600e3,day:S.day,coins:S.coins,pop:CD[MY].pop,d0:S.day-1,c0:S.coins-1,p0:CD[MY].pop};AWAY27.show()}catch(e){console.log('C show threw '+e.message)}return 1})()")
time.sleep(0.8)
dC = json.loads(b.ev(STATE))
dC2 = {'screen': None}
note('C panel: ' + json.dumps({'away': dC['away'], 'awayReach': dC['awayReach'], 'screen': dC['screen']}))
if not dC['awayReach']:
    errs.append('C: the "While you were away" panel does not list a decision the game is holding')
    note('C waits(): ' + str(b.ev("(function(){try{return JSON.stringify(AWAY27.waits())}catch(e){return 'ERR '+e.message}})()")))
    note('C show(): ' + str(b.ev("(function(){try{return String(AWAY27.show())}catch(e){return 'ERR '+e.message}})()")))
    note('C console: ' + str(b.console[-3:]))
    note('C gates: ' + str(b.ev("JSON.stringify({pick:!!S.pick,evOpen:(function(){try{return !!evOpen()}catch(e){return 'ERR '+e.message}})(),snap:(function(){try{return !!snap27()}catch(e){return 'ERR '+e.message}})(),f2:document.getElementById('f2').children.length})")))
else:
    first = dC['away'][0]['t'] if dC['away'] else ''
    if 'Battle decision' not in first:
        errs.append('C: the decision is not the first entry in the panel (first is %r)' % first)
    b.ev("(function(){var x=[].slice.call(document.querySelectorAll('.aw27')).filter(function(y){return /RES71|r71|resume/i.test(String(y.getAttribute('onclick')||''))})[0];if(x)x.click();return 1})()")
    time.sleep(1.2)
    dC2 = json.loads(b.ev(STATE))
    note('C after pressing the entry: ' + json.dumps({k: dC2[k] for k in ('screen', 'btns')}))
    if not dC2['screen']:
        errs.append('C: the panel entry did not open the decision screen')
    else:
        b.shot('wardec_away_entry_1280x720')

# ---------- B: Retreat ends the war, so the pending decision must not outlive it ----------
# a fresh battle of its own, because A ended with the screen unreachable and there was nothing to press
f2 = json.loads(b.ev(FIGHT))
note('B fresh battle: ' + json.dumps(f2))
for _ in range(24):
    if b.ev("!!document.getElementById('r71')"): break
    time.sleep(0.25)
if not b.ev("!!document.getElementById('r71')"):
    errs.append('B: the second battle did not open a decision screen, so Retreat could not be pressed')
pressed = b.ev("(function(){var x=document.querySelector('.r71btn[data-k=retreat]');if(!x)return 'nobtn';x.click();return 'pressed'})()")
note('B retreat: ' + str(pressed))
if pressed != 'pressed': errs.append('B: no Retreat button on the screen')
time.sleep(0.8)
dB = json.loads(b.ev(STATE))
note('B after Retreat: ' + json.dumps({k: dB[k] for k in ('rec', 'screen', 'atWar')}))
if dB['screen']:  errs.append('B: the decision screen is still up after Retreat')
if dB['atWar']:   errs.append('B: the war is still running after Retreat')
if dB['rec'] and not dB['rec']['done']:
    errs.append('B: Retreat ended the war but left the record pending - a decision with no war to fight it in')
if dB['rec']:
    errs.append('B: Retreat left the record in state at all (iso=%s done=%s)' % (dB['rec']['iso'], dB['rec']['done']))

b.ev("(async function(){try{await svSave(true)}catch(e){}return 1})()")
src2, dB2 = reload_and_continue(b)
note('B reload: ' + str(src2))
note('B after reload: ' + json.dumps({k: dB2.get(k) for k in ('rec', 'screen', 'awayReach', 'atWar')}))
okB, howB = reachable(dB2)
if okB: errs.append('B: an answered decision is offered again after a reload (' + howB + ')')
b.close()

print()
print('ROWS: A record=%s screen-before=%s reachable-after-reload=%s | C panel-entry=%s opens=%s | B record-after-Retreat=%s war=%s reoffered=%s' % (
    bool(dA.get('rec')), d0['screen'], reachable(dA)[0], dC['awayReach'], dC2['screen'],
    dB['rec'], dB['atWar'], reachable(dB2)[0]))
if errs:
    print('WARDEC FAIL')
    for e in errs: print('  -', e)
    sys.exit(1)
print('WARDEC PASS')
