"""Gate: the running mission row carries a right-pointing chevron and nothing else changes.

Lane missions, DECISIONS 141. The running row (index.html openQuests, the act.forEach branch) is the
only row a player can tap, and it carries no button until the mission is complete, so the chevron is
the row's only signal that it opens something. This gate pins the four states and the geometry.

Run: python3 tests/missions_chevron.py
"""
import os, sys, json, time, functools, http.server, threading
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = int(os.environ.get('PORT', '10461'))
fails, passes = [], []


def check(name, ok, detail=''):
    (passes if ok else fails).append(name)
    print(('PASS ' if ok else 'FAIL ') + name + (' :: ' + str(detail) if detail else ''))


def serve():
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', PORT), h)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv


BOOT = ("(function(){S.name='T';S.pick=false;beginGame('USA');closeModal();"
        "var s=document.getElementById('start');if(s)s.style.display='none';"
        "var m=document.getElementById('menu60');if(m)m.style.display='none';"
        "P3.st().tut={i:0,done:1};S.hoff=1;S.speed=0;S.day=150;return 1})()")

STATE = ("(function(){openQuests();var cards=[].slice.call(document.querySelectorAll('.qcard'));"
         "var cur=cards.filter(function(c){return c.classList.contains('cur')});"
         "var lock=cards.filter(function(c){return c.classList.contains('lock')});"
         "function btn(c,t){return [].slice.call(c.querySelectorAll('.btn')).filter(function(e){return e.textContent.trim()===t}).length}"
         "return JSON.stringify({"
         "cards:cards.length,cur:cur.length,"
         "chevAll:document.querySelectorAll('.qchev').length,"
         "chevCur:cur.reduce(function(a,c){return a+c.querySelectorAll('.qchev').length},0),"
         "chevLock:lock.reduce(function(a,c){return a+c.querySelectorAll('.qchev').length},0),"
         "startLock:lock.reduce(function(a,c){return a+btn(c,'Start')},0),"
         "claimCur:cur.reduce(function(a,c){return a+btn(c,'Claim')},0),"
         "startCur:cur.reduce(function(a,c){return a+btn(c,'Start')},0),"
         "titles:cur.map(function(c){return c.querySelector('.qt').textContent.trim()})})})()")

GEOM = ("(function(){var c=document.querySelector('.qcard.cur'),v=c.querySelector('.qchev');"
        "function ov(a,b){return !(a.right<=b.left||b.right<=a.left||a.bottom<=b.top||b.bottom<=a.top)}"
        "var qr=c.querySelector('.qrw').getBoundingClientRect(),qr2=c.querySelector('.qt').getBoundingClientRect();"
        "if(!v)return JSON.stringify({missing:1});"
        "var cr=c.getBoundingClientRect(),vr=v.getBoundingClientRect();"
        "var body=c.closest('.sbody');var br=body?body.getBoundingClientRect():cr;"
        "var mid=document.elementFromPoint(vr.left+vr.width/2,vr.top+vr.height/2);"
        "var hit=mid?(mid.closest?mid.closest('.qcard'):null):null;"
        "return JSON.stringify({cardW:Math.round(cr.width),cardH:Math.round(cr.height),"
        "chevW:Math.round(vr.width),chevH:Math.round(vr.height),"
        "inside:vr.left>=cr.left&&vr.right<=cr.right&&vr.top>=cr.top&&vr.bottom<=cr.bottom,"
        "gapToEdge:Math.round(cr.right-vr.right),"
        "withinBody:vr.right<=br.right,"
        "hitCur:!!(hit&&hit.classList.contains('cur')),"
        "opacity:getComputedStyle(v).opacity,color:getComputedStyle(v).color,"
        "overlapsText:ov(vr,qr)||ov(vr,qr2),"
        "svgShown:v.getBBox?v.getBBox().width:null})})()")


def main():
    srv = serve()
    b = B(1600, 720, 1)
    try:
        b.go('http://127.0.0.1:%d/index.html' % PORT, 6)
        time.sleep(1.2)
        b.ev(BOOT)
        time.sleep(1.0)

        # A: one mission running, at 0 of n
        a = json.loads(b.ev(STATE))
        check('A running row exists', a['cur'] == 1, a['cur'])
        check('A running row carries exactly one chevron', a['chevCur'] == 1, a['chevCur'])
        check('A running row carries no Start and no Claim at 0/n',
              a['startCur'] == 0 and a['claimCur'] == 0, a)
        check('A available rows carry Start and no chevron',
              a['chevLock'] == 0 and a['startLock'] == a['cards'] - a['cur'], a)
        check('A total chevrons equal running rows', a['chevAll'] == a['cur'], a['chevAll'])

        g = json.loads(b.ev(GEOM))
        if g.get('missing'):
            check('A running row has a chevron to measure', False, 'no .qchev in the running row')
            g = {'chevW': 0, 'chevH': 0, 'gapToEdge': 0, 'opacity': '1', 'svgShown': 0}
        check('A chevron sits inside the card', g.get('inside') is True, g)
        check('A chevron sits inside the scrolling body', g.get('withinBody') is True, g)
        check('A chevron is small (<=20px) and left of the card edge', 10 <= g['chevW'] <= 20 and g['gapToEdge'] >= 4, g)
        check('A chevron centre resolves to the running card', g.get('hitCur') is True, g)
        check('A chevron is muted, not full strength', float(g['opacity']) < 1, g['opacity'])
        check('A chevron path has area', (g.get('svgShown') or 0) > 5, g.get('svgShown'))
        check('A chevron does not overlap the title or reward line', g.get('overlapsText') is False, g)

        # B: the same running mission complete - the row end carries the action, not the chevron
        b.ev("(function(){var a=S.mAct[0];a.got=a.n;openQuests();return 1})()")
        bb = json.loads(b.ev(STATE))
        check('B complete running row shows Claim and still no Start',
              bb['claimCur'] == 1 and bb['startCur'] == 0, bb)
        check('B complete running row carries no chevron (one control at the row end)',
              bb['chevCur'] == 0, bb['chevCur'])

        # C: three missions running, started through the real Start button
        b.ev("(function(){[].slice.call(document.querySelectorAll('.qcard.cur')).forEach(function(c){"
             "var b=c.querySelector('.btn');if(b)b.click()});"
             "var ids=[].slice.call(document.querySelectorAll('.qcard.lock')).map(function(c){"
             "var b=c.querySelector('.btn'),m=/mAccept\\('([^']+)'\\)/.exec((b&&b.getAttribute('onclick'))||'');return m?m[1]:null"
             "}).filter(Boolean).slice(0,3);ids.forEach(function(id){mAccept(id)});return 1})()")
        time.sleep(.3)
        c = json.loads(b.ev(STATE))
        check('C three running rows carry three chevrons', c['chevCur'] == 3 and c['cur'] == 3, c)
        check('C no chevron leaks onto an available row', c['chevLock'] == 0, c)

        # D: nothing running, dropped through the real Drop path
        b.ev("(function(){[].slice.call(document.querySelectorAll('.qcard.cur')).forEach(function(c){"
             "var b=c.querySelector('.btn');if(b)b.click();var m=/mOpen\\('([^']+)'\\)/.exec(c.getAttribute('onclick')||'');"
             "if(m)mDrop(m[1])});openQuests();return 1})()")
        time.sleep(.3)
        d = json.loads(b.ev(STATE))
        check('D no running row means no chevron', d['chevAll'] == 0, d['chevAll'])
        check('D every available row still carries Start', d['startLock'] == d['cards'], d)

        # E: geometry at phone width
        b.view(390, 844, 1)
        time.sleep(.6)
        b.ev("(function(){S.mAct=[];openQuests();var d=document.querySelector('.qcard.lock .btn');if(d)d.click();return 1})()")
        time.sleep(.4)
        e = json.loads(b.ev(GEOM))
        if e.get('missing'):
            check('E running row has a chevron to measure at 390', False, 'no .qchev in the running row')
            e = {'chevW': 0, 'chevH': 0, 'gapToEdge': 0, 'opacity': '1', 'svgShown': 0}
        check('E chevron sits inside the card at 390', e.get('inside') is True, e)
        check('E chevron sits inside the scrolling body at 390', e.get('withinBody') is True, e)
        check('E chevron centre resolves to the running card at 390', e.get('hitCur') is True, e)
        check('E chevron does not overlap the title or reward line at 390', e.get('overlapsText') is False, e)

        # F: no page errors
        bad = [x for x in b.logs if 'exc' in x or 'Error' in x]
        check('F no page exceptions', not bad, bad[:2])
    finally:
        b.close()
        srv.shutdown()
    print('\n%d passed, %d failed' % (len(passes), len(fails)))
    if fails:
        print('FAILED: ' + '; '.join(fails))
        return 1
    print('PASS missions_chevron')
    return 0


if __name__ == '__main__':
    sys.exit(main())
