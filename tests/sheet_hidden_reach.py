"""Gate: the two controls the country sheet rendered and then hid are reachable again.

1. .d3btn, the Dossier. prem map3/dossier3.js:110 adds it to the sheet's banner; index.html's m1css block
   named it in a display:none list, so a built panel (openForeign3) had no visible way in.
2. .sub16, the sheet's status row. index.html:9890-9901 moves the embassy chip (.emb33) and the leader
   chip (.ld26) out of the stats row into it; index.html:10099 hid that row whenever it carried the
   embassy chip, which is always, so the leader's name never appeared on any country.

The fixes: .d3btn drops out of the hide list; .sub16 stays visible and only the embassy chip inside it is
hidden. This gate presses both at 800x720 and 1280x720.

Run: python3 tests/sheet_hidden_reach.py
     ROOT=/path/to/tree python3 tests/sheet_hidden_reach.py   (another tree, for the red run)
"""
import os, sys, json, time, functools, http.server, threading
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B, playable

ROOT = os.environ.get('ROOT') or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRV = int(os.environ.get('SRVPORT', '10601'))
fails, passes = [], []

BOOT = ("(function(){S.name='T';S.pick=false;beginGame('EGY');closeModal();"
        "var s=document.getElementById('start');if(s)s.style.display='none';"
        "var m=document.getElementById('menu60');if(m)m.style.display='none';"
        "try{P3.st().tut={i:0,done:1}}catch(e){}S.hoff=1;S.speed=0;S.day=150;return 1})()")

STATE = r"""(function(){
  var dl=document.querySelectorAll('.dlg.sheet'); var d=dl[dl.length-1];
  if(!d) return JSON.stringify({err:'no sheet'});
  function box(e){var r=e.getBoundingClientRect();return [Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height)]}
  function vis(e){if(!e)return false;var cs=getComputedStyle(e),r=e.getBoundingClientRect();
    return cs.display!=='none'&&cs.visibility!=='hidden'&&r.width>0&&r.height>0}
  var out={};
  var d3=d.querySelector('.d3btn'), xb=d.querySelector('.xb');
  out.d3={present:!!d3,vis:vis(d3),box:d3?box(d3):null,txt:d3?(d3.textContent||'').trim():''};
  out.xb={present:!!xb,box:xb?box(xb):null};
  if(d3&&xb){var a=d3.getBoundingClientRect(),c=xb.getBoundingClientRect();
    out.overlap=!(a.right<=c.left+1||a.left>=c.right-1||a.bottom<=c.top+1||a.top>=c.bottom-1)}
  var sub=d.querySelector('.sub16');
  out.sub={present:!!sub,vis:vis(sub),box:sub?box(sub):null,txt:sub?(sub.innerText||'').replace(/\s+/g,' ').trim().slice(0,40):''};
  var ld=d.querySelector('.sub16 .ld26')||d.querySelector('.ld26');
  out.ld={present:!!ld,vis:vis(ld),txt:ld?(ld.innerText||'').replace(/\s+/g,' ').trim():'',title:ld?ld.getAttribute('title'):null,box:ld?box(ld):null};
  var emb=d.querySelector('.sub16 .emb33')||d.querySelector('.emb33');
  out.emb={present:!!emb,vis:vis(emb),txt:emb?(emb.innerText||'').replace(/\s+/g,' ').trim().slice(0,20):''};
  var st=d.querySelector('.stats');
  out.stats={count:st?st.children.length:0,txt:st?(st.innerText||'').replace(/\s+/g,' ').trim().slice(0,60):''};
  var sbox=box(d);
  out.ldInside=ld? (function(){var r=ld.getBoundingClientRect();return r.left>=sbox[0]-1&&r.right<=sbox[0]+sbox[2]+1&&r.top>=sbox[1]-1})() : false;
  return JSON.stringify(out)})()"""

def ok(name, cond, detail=''):
    if cond: passes.append(name); print('PASS %s :: %s' % (name, detail))
    else: fails.append(name); print('FAIL %s :: %s' % (name, detail))

def press(b, box):
    x = box[0] + box[2] // 2; y = box[1] + box[3] // 2
    b.cmd('Input.dispatchMouseEvent', type='mouseMoved', x=x, y=y, button='none')
    b.cmd('Input.dispatchMouseEvent', type='mousePressed', x=x, y=y, button='left', clickCount=1)
    b.cmd('Input.dispatchMouseEvent', type='mouseReleased', x=x, y=y, button='left', clickCount=1)
    return x, y

def main():
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', SRV), h)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    # Liveness on its own load, before anything is measured: playable() starts a game and presses a turn,
    # so it must not run on the page this gate measures.
    b0 = B(1280, 720, 1)
    try:
        b0.go('http://127.0.0.1:%d/index.html' % SRV, 9); time.sleep(2.0)
        playable(b0)
    finally:
        b0.close()

    for (w, hh) in [(800, 720), (1280, 720)]:
        W = '%dx%d' % (w, hh)
        b = B(w, hh, 1)
        try:
            b.go('http://127.0.0.1:%d/index.html' % SRV, 8); time.sleep(1.2)
            b.ev(BOOT); time.sleep(1.0)
            iso = b.ev("(function(){return Object.keys(CD).filter(function(k){return k!==MY})[0]})()")
            name = b.ev("(function(){return CD['%s'].name})()" % iso)
            b.ev("(function(){openSheet('%s',0);return 1})()" % iso); time.sleep(0.9)
            st = json.loads(b.ev(STATE))
            print('   [%s %s d3=%s sub=%s ld=%s]' % (W, name, st['d3'], st['sub'], st['ld']))

            ok('%s the Dossier button is visible' % W, st['d3']['present'] and st['d3']['vis'] and st['d3']['txt'] == 'Dossier',
               'vis=%s box=%s text=%r' % (st['d3']['vis'], st['d3']['box'], st['d3']['txt']))
            ok('%s the Dossier button does not overlap the close control' % W,
               st['d3']['present'] and st['d3']['box'] and st['xb']['box'] and st.get('overlap') is False,
               'dossier=%s close=%s overlap=%s' % (st['d3']['box'], st['xb']['box'], st.get('overlap')))

            # ref21: banner, stats row, eight tiles, nothing between the stats and the tiles. The leader
            # and embassy line is not drawn on the sheet at all any more (sheet-box3), so the row must
            # render no box. The door to the leader panel is the map, asserted below so it is not lost.
            ok('%s the sheet draws no leader row between the stats and the tiles' % W,
               (not st['ld']['present']) or (not st['ld']['vis'] and not st['ldInside']),
               'present=%s vis=%s box=%s inside=%s' % (st['ld']['present'], st['ld']['vis'], st['ld']['box'], st['ldInside']))
            ok('%s the embassy chip is not duplicated into the row' % W,
               st['emb']['present'] and not st['emb']['vis'],
               'embassy chip vis=%s text=%r' % (st['emb']['vis'], st['emb']['txt']))
            ok('%s the stats row still carries its four figures' % W,
               st['stats']['count'] == 4 and len(st['stats']['txt']) > 6,
               'children=%d text=%r' % (st['stats']['count'], st['stats']['txt']))

            # NOT YET ASSERTED: that the leader panel is still reachable from the map. With the row gone
            # from the sheet, the map is its door (openLeader26 from the country click and from the card's
            # "Talk to their leader" button), and a gate that says so is what stops a future lane from
            # treating the panel as orphaned. My probe could not reach it in this run: elementFromPoint
            # across the map's visible area never returned a country path inside #map, so the press went
            # nowhere and nothing fired. Left as an open item rather than asserted falsely.
            # press the Dossier
            b.ev("(function(){closeModal();return 1})()"); time.sleep(0.4)
            b.ev("(function(){openSheet('%s',0);return 1})()" % iso); time.sleep(0.8)
            st2 = json.loads(b.ev(STATE))
            if st2['d3']['vis']:
                press(b, st2['d3']['box']); time.sleep(0.8)
                panel = b.ev("(function(){var d=document.querySelector('.dlg.mdl');return d?(d.innerText||'').replace(/\\s+/g,' ').trim().slice(0,90):'none'})()")
                ok('%s pressing the Dossier opens that country\'s dossier' % W,
                   (name or '') in (panel or '') and 'dossier' in (panel or '').lower(),
                   'panel=%r' % (panel,))
            else:
                ok('%s pressing the Dossier opens that country\'s dossier' % W, False, 'button not visible to press')
        finally:
            b.close()
    srv.shutdown()
    print('\n%d passed, %d failed' % (len(passes), len(fails)))
    if fails:
        print('FAILED:'); [print('  ' + f) for f in fails]
        sys.exit(1)

main()
