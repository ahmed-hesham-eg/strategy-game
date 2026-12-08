# ref38's tax screen (1600x720, MANIFEST ref38-0b5f159e) draws each tax row as: an illustration on the left, the tax
# name, a light percentage box, a face that answers the rate, the row's coin income right-aligned, and a glossy bar
# underneath. Ours printed one text line ("30% - brings 795 / day - approval +0.0") over a native slider. This gate
# holds the rebuilt row: the six parts, one sprite for the four illustrations, the box and the bar both driving
# setTax12 with the 8..45 clamp untouched, the face following the row's own approval effect (dm), the income matching
# the live figure, and the approval number still reachable in the explain popup for that row.
# Run: python3 tests/tax_row_internals.py [--game PATH]
import sys, os, time, json, argparse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B

ap = argparse.ArgumentParser()
ap.add_argument('--game', default=os.environ.get('GAME', os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'index.html')))
a = ap.parse_args()
GAME = os.path.abspath(a.game)

BOOT = ("(function(){S.name='T';S.pick=false;beginGame('EGY');closeModal();var s=document.getElementById('start');if(s)s.style.display='none';"
        "var m=document.getElementById('menu60');if(m)m.style.display='none';try{P3.st().tut={i:0,done:1}}catch(e){}S.hoff=1;S.speed=0;S.day=150;"
        "document.body.classList.remove('mopen');return 1})()")

STRUCT = r"""(function(){try{
 var d=document.querySelector('.natdlg')||document.querySelector('.dlg.sheet');if(!d)return '{"err":"no sheet"}';
 var rows=[].slice.call(d.querySelectorAll('.trow'));
 var out=rows.map(function(r){
  var ic=r.querySelector('.tic svg'), use=ic?ic.querySelector('use'):null, nm=r.querySelector('.tnm'),
      pc=r.querySelector('.tpc input'), fa=r.querySelector('.tf'), fi=r.querySelector('.ti'), sl=r.querySelector('.tsl');
  return {k:r.getAttribute('data-tax'),name:nm?nm.textContent.trim():'',icon:!!ic,iconRef:use?(use.getAttribute('href')||use.getAttribute('xlink:href')||''):'',
   box:!!pc,boxVal:pc?pc.value:'',face:!!fa,faceF:fa?fa.getAttribute('data-f'):'',income:fi?fi.textContent.trim():'',coin:!!(fi&&fi.querySelector('svg')),
   slider:!!sl,sliderVal:sl?sl.value:'',txt:r.innerText.replace(/\s+/g,' ').trim(),
   tp12:!!r.querySelector('[id^=tp12_]'),why:!!r.querySelector('.why'),
   r:{x:Math.round(r.getBoundingClientRect().left),y:Math.round(r.getBoundingClientRect().top),w:Math.round(r.getBoundingClientRect().width),h:Math.round(r.getBoundingClientRect().height)},
   b:{ic:ic?ic.getBoundingClientRect():null,nm:nm?nm.getBoundingClientRect():null,pc:(r.querySelector('.tpc')||{getBoundingClientRect:function(){return null}}).getBoundingClientRect(),fa:fa?fa.getBoundingClientRect():null,fi:fi?fi.getBoundingClientRect():null,sl:sl?sl.getBoundingClientRect():null}}});
 var sp=d.querySelectorAll('#tx12_sprite');
 return JSON.stringify({n:rows.length,rows:out,sprite:sp.length,symbols:sp.length?[].slice.call(sp[0].querySelectorAll('symbol')).map(function(s){return s.id}):[],
  imgs:d.querySelectorAll('.trow img').length,faceParts:sp.length?[].slice.call(sp[0].querySelectorAll('symbol[id^=txf-]')).map(function(sym){return {id:sym.id,circles:sym.querySelectorAll('circle').length,mouth:(sym.querySelector('rect')?1:0)+(sym.querySelectorAll('path').length>0?1:0)}}):[],panelTxt:(d.querySelector('.sbody')||d).innerText.replace(/\s+/g,' ').toLowerCase()})}catch(e){return JSON.stringify({err:String(e)})}})()"""

def rects(r):
    b = r['b']
    return {k: (v if v else None) for k, v in b.items()}

fails = []
CNT = [0]
def ck(name, ok, got=''):
    CNT[0] += 1
    print(('PASS ' if ok else 'FAIL ') + name + ('' if ok else '  got: ' + str(got)))
    if not ok: fails.append(name)

WANT = [('vat', 'Value-Added Tax'), ('corp', 'Corporate Tax'), ('inc', 'Personal Income Tax'), ('cus', 'Excise Tax')]
for (W, H) in [(1280, 720), (800, 720)]:
    tag = '%dx%d' % (W, H)
    b = B(W, H, 1)
    try:
        b.go('file://%s' % GAME, 8); time.sleep(1.2); b.ev(BOOT); time.sleep(1.0)
        b.ev("(function(){window.__e=[];window.addEventListener('error',function(e){__e.push(String(e.message))});return 1})()")
        b.ev("(function(){openNation('bud');return 1})()"); time.sleep(1.2)
        d = json.loads(b.ev(STRUCT) or '{}')
        if d.get('err') or not d.get('rows'):
            ck(tag + ': the Budget tab draws four tax rows', False, d.get('err') or d.get('n'))
            ck(tag + ': the old "brings / day - approval" line is gone from the panel',
               'brings' not in (d.get('panelTxt') or '') and 'approval +' not in (d.get('panelTxt') or ''), (d.get('panelTxt') or '')[:200])
            b.close(); continue
        rows = d['rows']
        ck(tag + ': the Budget tab draws four tax rows', d['n'] == 4, d['n'])
        ck(tag + ': the four rows are vat, corp, inc and cus, one each', sorted(r['k'] for r in rows) == sorted(k for k, _ in WANT), [r['k'] for r in rows])
        ck(tag + ': every row is named and the names are distinct', all(r['name'] for r in rows) and len(set(r['name'] for r in rows)) == 4, [r['name'] for r in rows])
        ck(tag + ': every row has its own illustration from the sprite',
           all(r['icon'] and r['iconRef'] == '#txi-' + r['k'] for r in rows), [(r['icon'], r['iconRef']) for r in rows])
        ck(tag + ': every row has the rate box, the face, the coin income and the bar',
           all(r['box'] and r['face'] and r['coin'] and r['slider'] for r in rows), [(r['box'], r['face'], r['coin'], r['slider']) for r in rows])
        ck(tag + ': one sprite holds the four illustrations, the coin and the three faces',
           d['sprite'] == 1 and sorted(d['symbols']) == sorted(['txi-vat', 'txi-corp', 'txi-inc', 'txi-cus', 'txc', 'txf-mild', 'txf-mid', 'txf-angry']),
           (d['sprite'], d['symbols']))
        ck(tag + ': every face is a face in one family (head, two eyes, a mouth), no dial language left',
           len(d.get('faceParts') or []) == 3 and all(f['circles'] >= 3 and f['mouth'] >= 1 for f in d['faceParts']), d.get('faceParts'))
        ck(tag + ': the row illustrations add no image requests', d['imgs'] == 0, d['imgs'])
        ck(tag + ': the text line is gone from the row (no "brings", no "approval" printed in it)',
           all('brings' not in r['txt'].lower() and 'approval' not in r['txt'].lower() for r in rows), [r['txt'] for r in rows])
        ck(tag + ': the old line and the why sentence stay in the DOM, hidden', all(r['tp12'] and r['why'] for r in rows), [(r['tp12'], r['why']) for r in rows])
        ck(tag + ': the panel still says approval, never Mood', 'approval' in d['panelTxt'] and 'mood' not in d['panelTxt'], d['panelTxt'][:160])
        # geometry, in the frame's proportions at the 1280 reference (86x67 and 30x30 divide by 1.25)
        g = rects(rows[0])
        ck(tag + ': the illustration box is 69x54', g['ic'] and abs(g['ic']['width'] - 69) <= 2 and abs(g['ic']['height'] - 54) <= 2,
           g['ic'] and (round(g['ic']['width'], 1), round(g['ic']['height'], 1)))
        ck(tag + ': the rate box is 54x23', g['pc'] and abs(g['pc']['width'] - 54) <= 2 and abs(g['pc']['height'] - 23) <= 2,
           g['pc'] and (round(g['pc']['width'], 1), round(g['pc']['height'], 1)))
        ck(tag + ': the face is 24x24', g['fa'] and abs(g['fa']['width'] - 24) <= 2 and abs(g['fa']['height'] - 24) <= 2,
           g['fa'] and (round(g['fa']['width'], 1), round(g['fa']['height'], 1)))
        ck(tag + ': the bar is 11px thick', g['sl'] and abs(g['sl']['height'] - 11) <= 2, g['sl'] and round(g['sl']['height'], 1))
        ck(tag + ': the row is 99px tall, as the frame pitches them', all(abs(r['r']['h'] - 99) <= 6 for r in rows), [r['r']['h'] for r in rows])
        ordered = all(r['b']['ic']['right'] <= r['b']['nm']['left'] + 1 and r['b']['nm']['right'] <= r['b']['pc']['left'] + 1
                      and r['b']['pc']['right'] <= r['b']['fa']['left'] + 1 and r['b']['fa']['right'] <= r['b']['fi']['left'] + 1 for r in rows)
        ck(tag + ': the rate box sits right after the name, as the frame has it',
           all(0 <= r['b']['pc']['left'] - r['b']['nm']['right'] <= 70 for r in rows), [round(r['b']['pc']['left'] - r['b']['nm']['right'], 1) for r in rows])
        ck(tag + ': the income is pushed to the right edge of the row, as the frame has it',
           all(r['r']['x'] + r['r']['w'] - r['b']['fi']['right'] <= 24 for r in rows), [round(r['r']['x'] + r['r']['w'] - r['b']['fi']['right'], 1) for r in rows])
        ck(tag + ': illustration, name, rate box, face and income sit left to right without overlapping', ordered,
           [(round(r['b']['ic']['right']), round(r['b']['nm']['left']), round(r['b']['nm']['right']), round(r['b']['pc']['left'])) for r in rows])
        # the rate box drives the row: press it and name the action that fired
        st = json.loads(b.ev("""(function(){var el=document.getElementById('tx12_vat');var before=sync12().vat;
          el.focus();el.value='33';el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));el.blur();
          var t=sync12();
          return JSON.stringify({before:before,vat:t.vat,taxr:S.taxr,box:document.getElementById('tx12_vat').value,
            bar:document.getElementById('ts12_vat').value,boxes:TAXES10.map(function(x){return [x.k,document.getElementById('tx12_'+x.k).value,t[x.k]]})})})()""") or '{}')
        ck(tag + ': pressing the rate box fires setTax12 on that row', st.get('vat') == 33 and st.get('before') != 33, st)
        ck(tag + ': the box and the bar agree after the press', str(st.get('box')) == '33' and str(st.get('bar')) == '33', (st.get('box'), st.get('bar')))
        ck(tag + ': the panel\'s average rate follows the row', isinstance(st.get('taxr'), int), st.get('taxr'))
        ck(tag + ': every row box shows the live rate, none left stale',
           all(str(a) == str(b) for _, a, b in (st.get('boxes') or [])), st.get('boxes'))
        oob = json.loads(b.ev("""(function(){var el=document.getElementById('tx12_vat');var keep=sync12().vat;
          el.value='60';el.dispatchEvent(new Event('input',{bubbles:true}));var mid=sync12().vat;
          el.dispatchEvent(new Event('change',{bubbles:true}));el.blur();var hi=sync12().vat;
          el.value='2';el.dispatchEvent(new Event('change',{bubbles:true}));el.blur();var lo=sync12().vat;
          return JSON.stringify({keep:keep,mid:mid,hi:hi,lo:lo,box:document.getElementById('tx12_vat').value})})()""") or '{}')
        ck(tag + ': the 8..45 clamp holds when the box is typed out of range', oob.get('mid') == oob.get('keep') and oob.get('hi') == 45 and oob.get('lo') == 8, oob)
        # the box shows the rate the row is using the moment the commit lands, without waiting for a repaint
        boxc = json.loads(b.ev("""(function(){var el=document.getElementById('tx12_inc');el.focus();el.value='90';
          el.dispatchEvent(new Event('input',{bubbles:true}));var mid=el.value;
          el.dispatchEvent(new Event('change',{bubbles:true}));
          return JSON.stringify({mid:mid,after:el.value,rate:sync12().inc})})()""") or '{}')
        ck(tag + ': a committed 90 leaves 45 in the box, not 90', boxc.get('mid') == '90' and boxc.get('after') == '45' and boxc.get('rate') == 45, boxc)
        boxl = json.loads(b.ev("""(function(){var el=document.getElementById('tx12_corp');el.focus();el.value='1';
          el.dispatchEvent(new Event('input',{bubbles:true}));
          el.dispatchEvent(new Event('change',{bubbles:true}));
          return JSON.stringify({after:el.value,rate:sync12().corp})})()""") or '{}')
        ck(tag + ': a committed 1 leaves 8 in the box, not 1', boxl.get('after') == '8' and boxl.get('rate') == 8, boxl)
        # headless Chrome sets activeElement but delivers no blur event for el.blur(), so the gate dispatches the same
        # event the handler listens for: the commit has to land on the blur path without a change event
        blurc = json.loads(b.ev("""(function(){var el=document.getElementById('tx12_vat');el.focus();el.value='90';
          el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('blur'));
          return JSON.stringify({after:el.value,rate:sync12().vat})})()""") or '{}')
        ck(tag + ': leaving the box with 90 in it also leaves 45 behind', blurc.get('after') == '45' and blurc.get('rate') == 45, blurc)
        dragc = json.loads(b.ev("""(function(){var el=document.getElementById('tx12_inc');el.focus();el.value='90';
          el.dispatchEvent(new Event('input',{bubbles:true}));
          var bar=document.getElementById('ts12_inc');bar.value='25';bar.dispatchEvent(new Event('input',{bubbles:true}));
          return JSON.stringify({box:el.value,rate:sync12().inc})})()""") or '{}')
        ck(tag + ': a bar drag while the box has focus shows the dragged rate in the box', dragc.get('box') == '25' and dragc.get('rate') == 25, dragc)
        # the bar drives the row
        sl = json.loads(b.ev("""(function(){var el=document.getElementById('ts12_vat');el.value='25';
          el.dispatchEvent(new Event('input',{bubbles:true}));
          return JSON.stringify({vat:sync12().vat,box:document.getElementById('tx12_vat').value})})()""") or '{}')
        ck(tag + ': dragging the bar fires setTax12 and the box follows', sl.get('vat') == 25 and str(sl.get('box')) == '25', sl)
        # the face follows the rate (ref38 anchors)
        faces = json.loads(b.ev("""(function(){var out={};[45,40,35,30,29,20,19,13,8].forEach(function(v){
           document.getElementById('ts12_vat').value=String(v);document.getElementById('ts12_vat').dispatchEvent(new Event('input',{bubbles:true}));
           out[String(v)]=[sync12().vat,document.getElementById('tf12_vat').getAttribute('data-f')]});
           return JSON.stringify(out)})()""") or '{}')
        F = lambda q: (faces.get(str(q)) or [0, ''])[1]
        ck(tag + ': the face follows the rate as ref38 does: 30 and 35 share the red angry face, 13 is the mild frown, 8 is no happier',
           F(30) == 'angry' and F(35) == 'angry' and F(13) == 'mild' and F(8) == 'mild' and F(45) == 'angry', faces)
        rank = {'mild': 0, 'mid': 1, 'angry': 2}
        seq = [rank.get(F(q), -1) for q in (8, 13, 19, 20, 29, 30, 40, 45)]
        ck(tag + ': the face never gets calmer as the rate rises', seq == sorted(seq) and seq[0] == 0 and seq[-1] == 2, (seq, faces))
        # pkl139: the row now prints its share of the printed total, apportioned with the other three rows, so it can
        # sit a coin either side of the row's own exact share. The sum itself is gated by tests/tax_lines_sum.py.
        inc = json.loads(b.ev("""(function(){var t=sync12(),x=TAXES10[0],v=t[x.k],g=S.taxes*(S.appr>70?1.05:1);
          var share=g*x.w*v/20,got=(document.getElementById('ti12_'+x.k)||{}).textContent||'';
          return JSON.stringify({share:share,got:parseInt(got.replace(/[^0-9-]/g,''),10),v:v})})()""") or '{}')
        ck(tag + ': the income printed on the row is that row\'s share, to the nearest coin',
           isinstance(inc.get('got'), int) and abs(inc['got'] - inc['share']) <= 1.5, inc)
        # the approval number the row used to print is in the explain popup for that row
        ex = json.loads(b.ev("""(function(){try{var el=document.getElementById('tx12_vat');var res=P3X.explain(el);
          var lines=(res&&res.lines)||[];var txt=(document.querySelector('.dlg')||document.body).innerText.replace(/\\s+/g,' ');
          closeModal();return JSON.stringify({key:res&&res.key,lines:lines,popup:/Approval: [-+]?\\d/.test(txt)})}catch(e){return JSON.stringify({err:String(e)})}})()""") or '{}')
        ck(tag + ': the explain popup for the row is the tax-row rule', ex.get('key') == 'taxrow', ex.get('key') or ex.get('err'))
        ck(tag + ': the approval figure the row used to print is in that popup',
           any('Approval:' in l and any(c.isdigit() for c in l) for l in (ex.get('lines') or [])), ex.get('lines'))
        errs = json.loads(b.ev("JSON.stringify(window.__e||[])") or '[]')
        ck(tag + ': no console errors while opening and pressing the rows', not errs, errs)
    finally:
        b.close()

print('\ntax_row_internals: %d checks, %d passed, %d failed' % (CNT[0], CNT[0] - len(fails), len(fails)))
sys.exit(1 if fails else 0)
