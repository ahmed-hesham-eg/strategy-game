# The Army roster takes ref02's grid and ref11's medallion fan.
#
# What was measured on the frames (1280x576 files; design = (x-41)/0.968, so the canvas is 1280x595):
#   dialog 916x451 = 71.6vw x 75.8vh, no title bar, roster starts at the panel's top edge
#   cards 188 wide by 145 tall, column pitch 296 (108 gutter), row pitch 208.6 (30 gap between the 179px
#   card-plus-label boxes), left pad 22 to the card's edge
#   medallion 168 across, centre 124 from the dialog's left edge and 106 from its top
#   fan inner radius 101, outer 165, four segments of about 40 degrees from 7.5 to 180 with y down
#   the dialog is dimmed to 50% behind the fan and the medallion and fan stay bright
# What this gate holds: those numbers at both widths, the four segment actions, and the two ways out
# (a tap outside the dialog, and the X) - the title bar is gone, so the exits are the only chrome left.
# Run: python3 tests/army_fan.py [--game PATH]
import sys, os, re, time, json, argparse

def rgb(s):
    m = re.findall(r'\d+', s or '')
    return tuple(int(x) for x in m[:3])
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B

ap = argparse.ArgumentParser()
ap.add_argument('--game', default=os.environ.get('GAME', os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'index.html')))
ap.add_argument('--shots', default='')
a = ap.parse_args()
GAME = os.path.abspath(a.game)
PORT = int(os.environ.get('PORT', '9441'))
BOOT = ("(function(){S.name='T';S.pick=false;beginGame('EGY');closeModal();var s=document.getElementById('start');if(s)s.style.display='none';"
        "try{P3.st().tut={i:0,done:1}}catch(e){}S.hoff=1;S.speed=0;S.day=150;document.body.classList.remove('mopen');return 1})()")
GEO = r"""
(function(){function R(x){if(!x)return null;var b=x.getBoundingClientRect();return [b.left,b.top,b.width,b.height]}
var d=document.querySelector('.dlg.armydlg');if(!d)return JSON.stringify({err:'no army dialog'});
var sc=Math.max(1,innerWidth/1280),g=d.querySelector('.ugrid'),c=d.querySelector('.ucard'),pc=c.querySelector('.pcard2');
var cs=getComputedStyle(g),b=d.getBoundingClientRect(),cb=pc.getBoundingClientRect();
return JSON.stringify({sc:sc,dlg:[b.width/sc,b.height/sc],bn:!!d.querySelector('.bn'),
 cols:cs.gridTemplateColumns.split(' ').map(function(v){return parseFloat(v)}),
 rowGap:parseFloat(cs.rowGap),colGap:parseFloat(cs.columnGap),
 pc:[cb.width/sc,cb.height/sc],ncards:d.querySelectorAll('.ucard').length,
 stat:(function(){var e=document.querySelector('#stat');if(!e)return null;var r=e.getBoundingClientRect();return [Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height)]})(),
 card:(function(){var bc=c.querySelector('.bcnt'),nm=c.querySelector('.bname'),uf=c.querySelector('.ufoot'),pb=pc.getBoundingClientRect();
  var sb=getComputedStyle(bc),sn=getComputedStyle(nm);
  return {bcntImg:sb.backgroundImage,bcntBg:sb.backgroundColor,bcntFs:parseFloat(sb.fontSize),
   nameGap:(nm.getBoundingClientRect().top-pb.bottom)/sc,nameImg:sn.backgroundImage,
   footIn:(pb.bottom-uf.getBoundingClientRect().bottom)/sc,
   cardFill:getComputedStyle(pc).backgroundColor,dlgImg:getComputedStyle(d).backgroundImage}})()})})()
"""
FAN = r"""
(function(){function R(x){if(!x)return null;var b=x.getBoundingClientRect();return [b.left,b.top,b.width,b.height]}
var d=document.querySelector('.dlg.armydlg');if(!d)return JSON.stringify({err:'nodlg'});
d.querySelector('.ucard').click();
var sc=Math.max(1,innerWidth/1280),L=d.querySelector('.fanL');if(!L)return JSON.stringify({err:'nofan'});
var b=d.getBoundingClientRect(),m=L.querySelector('.medal').getBoundingClientRect(),paths=[].slice.call(L.querySelectorAll('path.seg'));
var u={l:1e9,t:1e9,r:-1e9,bo:-1e9};
paths.forEach(function(p){var q=p.getBoundingClientRect();
 u.l=Math.min(u.l,q.left);u.t=Math.min(u.t,q.top);u.r=Math.max(u.r,q.right);u.bo=Math.max(u.bo,q.bottom)});
var cx=(m.left+m.width/2-b.left)/sc,cy=(m.top+m.height/2-b.top)/sc;
return JSON.stringify({sc:sc,medal:m.width/sc,cx:cx,cy:cy,nseg:paths.length,
 fan:[(u.l-b.left)/sc,(u.t-b.top)/sc,(u.r-b.left)/sc,(u.bo-b.top)/sc],
 dim:getComputedStyle(d,'::before').backgroundColor,
 medalOpaque:getComputedStyle(L.querySelector('.medal')).opacity,
 lock:getComputedStyle(d.querySelector('.sbody')).overflowY})})()
"""
ACT = r"""
(function(){var d=document.querySelector('.dlg.armydlg'),hits=[];
window._spy={info:0,train:0,max:0};
var oi=window.infoUnit,ot=window.openTrain,om=window.tuMax;
window.infoUnit=function(){_spy.info++;};window.openTrain=function(){_spy.train++;};window.tuMax=function(){_spy.max++;};
function clickSeg(i){var L=d.querySelector('.fanL');if(!L)return 'nofan';
 var p=L.querySelectorAll('path.seg')[i];if(!p)return 'noseg';p.dispatchEvent(new MouseEvent('click',{bubbles:true}));
 return d.querySelector('.fanL')?'open':'closed'}
var r=[];
d.querySelector('.ucard').click();r.push(clickSeg(2));
d.querySelector('.ucard').click();r.push(clickSeg(1));
d.querySelector('.ucard').click();r.push(clickSeg(0));
d.querySelector('.ucard').click();r.push(clickSeg(3));
window.infoUnit=oi;window.openTrain=ot;window.tuMax=om;
return JSON.stringify({closed:r,spy:window._spy,fanGone:!d.querySelector('.fanL')})})()
"""
fails = []
def ck(name, ok, got=''):
    print(('PASS ' if ok else 'FAIL ') + name + ('' if ok else '  got: ' + str(got)))
    if not ok: fails.append(name)

total = 0
for (W, H) in [(1280, 720), (1600, 720)]:
    b = B(W, H, 1)
    try:
        b.go('file://%s' % GAME, 8); time.sleep(1.4)
        b.ev(BOOT); time.sleep(0.8)
        b.ev("(function(){openArmy();return 1})()"); time.sleep(0.9)
        d = json.loads(b.ev(GEO) or '{}')
        tag = '%dx%d' % (W, H)
        if d.get('err'):
            ck(tag + ': the army window opens', False, d['err']); continue
        sc = d['sc']
        ck(tag + ': the dialog is the frames 920 x 0.758 of the canvas', abs(d['dlg'][0] - 920) <= 6 and abs(d['dlg'][1] - 0.758 * H / sc) <= 8, [round(v, 1) for v in d['dlg']])
        ck(tag + ': the frame has no title bar and neither do we', d['bn'] is False, d['bn'])
        # computed style is CSS px, which is the design px inside the app's scaled root, so it is not divided
        # by the scale; auto-fit, not auto-fill, so the frame's three tracks are the only tracks.
        ck(tag + ': exactly three 188px columns, 108 gutter, 30 row gap',
           len(d['cols']) == 3 and all(abs(v - 188) <= 2 for v in d['cols']) and abs(d['colGap'] - 108) <= 2 and abs(d['rowGap'] - 30) <= 2,
           [round(v, 1) for v in d['cols']] + [d['colGap'], d['rowGap']])
        ck(tag + ': the card is 188 x 145', abs(d['pc'][0] - 188) <= 2 and abs(d['pc'][1] - 145) <= 2, [round(v, 1) for v in d['pc']])
        cr = d['card']
        ck(tag + ': the number sits on the parchment with no band behind it',
           cr['bcntImg'] == 'none' and cr['bcntBg'] == 'rgba(0, 0, 0, 0)', [cr['bcntImg'][:40], cr['bcntBg'], cr['bcntFs']])
        ck(tag + ': the label sits outside the card on the parchment below it',
           cr['nameGap'] >= 6 and cr['nameImg'] == 'none', [round(cr['nameGap'], 1), cr['nameImg'][:40]])
        ck(tag + ': the cost row sits inside the card above its border', 1 <= cr['footIn'] <= 14, round(cr['footIn'], 1))
        ck(tag + ": the card's fill is lighter than the dialog's",
           sum(rgb(cr['cardFill'])) - sum(rgb(cr['dlgImg'])) >= 60, [cr['cardFill'], (cr['dlgImg'] or '')[:44]])
        stat0 = d['stat']
        f = json.loads(b.ev(FAN) or '{}')
        if f.get('err'):
            ck(tag + ': the fan opens on a tapped card', False, f['err']); continue
        ck(tag + ': the medallion is 168 across', abs(f['medal'] - 168) <= 3, round(f['medal'], 1))
        ck(tag + ': the medallion sits 124 from the left edge and 106 from the top', abs(f['cx'] - 124) <= 6 and abs(f['cy'] - 106) <= 8, [round(f['cx'], 1), round(f['cy'], 1)])
        ck(tag + ': four segments', f['nseg'] == 4, f['nseg'])
        fx0, fy0, fx1, fy1 = f['fan']
        ck(tag + ': the fan runs 165 out on the left and 164 on the right',
           abs((f['cx'] - fx0) - 165) <= 6 and abs((fx1 - f['cx']) - 164) <= 7, [round(f['cx'] - fx0, 1), round(fx1 - f['cx'], 1)])
        # the left segment ends on the horizontal (ref11: its top edge sits 8 below the centre), the bottom
        # of the arc is the outer radius straight down. A fan ending at 180 lands at 0, at 177 at 8.
        ck(tag + ': the fan starts on the horizontal and ends 165 below the centre',
           abs(fy0 - f['cy']) <= 10 and abs((fy1 - f['cy']) - 165) <= 6, [round(fy0 - f['cy'], 1), round(fy1 - f['cy'], 1)])
        ck(tag + ': the dialog is dimmed to half behind the fan', f['dim'] == 'rgba(0, 0, 0, 0.5)', f['dim'])
        ck(tag + ': the medallion is not dimmed with it', f['medalOpaque'] == '1', f['medalOpaque'])
        ck(tag + ': the roster is locked while the fan is open', f['lock'] == 'hidden', f['lock'])
        ck(tag + ': nothing outside the Army window moved', json.loads(b.ev(GEO))['stat'] == stat0, [stat0, json.loads(b.ev(GEO))['stat']])
        if a.shots:
            b.shot('army_fan_%dx%d' % (W, H))
        total += 15
    finally:
        b.close()

# the frames are 1280 and 1600 wide. The phone is not in them, so at 390 the Army screen must be
# exactly what 9ea22058 rendered: same box, same three columns, same nine cards, title bar and chips.
PHONE = r"""
(function(){function R(x){if(!x)return null;var b=x.getBoundingClientRect();return [Math.round(b.left),Math.round(b.top),Math.round(b.width),Math.round(b.height)]}
var d=document.querySelector('.dlg.armydlg');if(!d)return JSON.stringify({err:'nodlg'});
var g=d.querySelector('.ugrid'),cs=getComputedStyle(g);
return JSON.stringify({dlg:R(d),cols:cs.gridTemplateColumns.split(' ').length,cards:d.querySelectorAll('.ucard').length,
 bn:!!d.querySelector('.bn'),chips:!!d.querySelector('.m9chips')})})()
"""
b = B(390, 844, 1)
try:
    b.go('file://%s' % GAME, 8); time.sleep(1.4)
    b.ev(BOOT); time.sleep(0.8)
    b.ev("(function(){openArmy();return 1})()"); time.sleep(0.9)
    p = json.loads(b.ev(PHONE) or '{}')
    if p.get('err'):
        ck('390x844: the army window opens', False, p['err'])
    else:
        ck('390x844: the dialog is the phone layout it always was, 330 x 770 at y 69', p['dlg'] == [30, 69, 330, 770], p['dlg'])
        ck('390x844: the roster keeps three columns and nine cards', p['cols'] == 3 and p['cards'] == 9, [p['cols'], p['cards']])
        ck('390x844: the title bar and the stats row are still there', p['bn'] is True and p['chips'] is True, [p['bn'], p['chips']])
        b.ev("(function(){document.querySelector('.dlg.armydlg .ucard').click();return 1})()"); time.sleep(0.5)
        ck('390x844: a tapped card opens no fan', b.ev("(function(){return !document.querySelector('.dlg.armydlg .fanL')})()") is True)
        total += 4
finally:
    b.close()

# the four segment actions, and the two ways out, at 1280
b = B(1280, 720, 1)
try:
    b.go('file://%s' % GAME, 8); time.sleep(1.4)
    b.ev(BOOT); time.sleep(0.8)
    b.ev("(function(){openArmy();return 1})()"); time.sleep(0.9)
    r = json.loads(b.ev(ACT) or '{}')
    ck('the four segments close the fan and fire their own handler',
       r.get('closed') == ['closed', 'closed', 'closed', 'closed'] and r['spy'] == {'info': 1, 'train': 2, 'max': 1} and r['fanGone'],  # clock is openTrain+tuMax, coin is openTrain
       r)
    # way out 1: a tap outside the dialog
    box = json.loads(b.ev(GEO))['dlg']
    d0 = json.loads(b.ev("(function(){var b=document.querySelector('.dlg.armydlg').getBoundingClientRect();return JSON.stringify([b.left,b.top,b.width,b.height])})()"))
    x, y = d0[0] - 60, d0[1] + 200
    b.cmd('Input.dispatchMouseEvent', type='mousePressed', x=x, y=y, button='left', clickCount=1)
    b.cmd('Input.dispatchMouseEvent', type='mouseReleased', x=x, y=y, button='left', clickCount=1)
    time.sleep(0.5)
    ck('a tap outside the dialog closes it', b.ev("(function(){return !document.querySelector('.dlg.armydlg')})()") is True)
    # way out 2: the X
    b.ev("(function(){openArmy();return 1})()"); time.sleep(0.8)
    xb = json.loads(b.ev("(function(){var b=document.querySelector('.dlg.armydlg .xb').getBoundingClientRect();return JSON.stringify([b.left+b.width/2,b.top+b.height/2])})()"))
    b.cmd('Input.dispatchMouseEvent', type='mousePressed', x=xb[0], y=xb[1], button='left', clickCount=1)
    b.cmd('Input.dispatchMouseEvent', type='mouseReleased', x=xb[0], y=xb[1], button='left', clickCount=1)
    time.sleep(0.5)
    ck('the X closes it', b.ev("(function(){return !document.querySelector('.dlg.armydlg')})()") is True)
    total += 2
finally:
    b.close()

print('\narmy_fan: %d checks, %d passed, %d failed' % (total, total - len(fails), len(fails)))
sys.exit(1 if fails else 0)
