#!/usr/bin/env python3
"""map36.py - the top bar and the map layer, from ref36.

pk138. Six items the sheet read off ref36 (1600x720). Five are built, one is not by decision:
  A  the leader's bust in the gold ring, where the emblem disc was
  B  the gold plate beside it: level from the game's own lvl16() and a thin bar of progress in it
  C  the gold exchange button, after the counters
  D  the army-power figure at the right end of the top bar, under the flag
  E  the rocket tile in the left column, at the ref's height (0.66 of the map)
  F  country names are a zoomed-in layer and nothing else: absent at the widest zoom the app allows (measured
     at k 0.13: 0 names) and at ref36's camera (3.28x kfit, k 0.659 at 1600x720: 0 names), present above
     ctryGate = 3.6x kfit (index.html:1131) - 23 names at 4.0x kfit and 14 at ref04's 5.7x (k 1.146 here).
     Flag markers follow the same gate, not a different one: 0 #map g[data-i] below ctryGate and 36 at 4.0x
     kfit, which is what ref36 shows (no flag icon at 3.28x kfit) and index.html:2727 says outright. The gate
     had this inverted until DECISIONS 2066; the app never needed a change - see DECISIONS 272. Read it as
     written: this item does NOT claim names come back at a world zoom.
  G  the percentage tag with its countdown is NOT built (GAPS G18, Ahmed 2026-12-07) - asserted absent
  H  the old save still loads
  I  nothing new overflows the top bar or leaves the map at any of the three sizes

Usage: python3 tests/map36.py [--w W] [--h H] [--tag T] [--shots]
"""
import sys, os, time, json, functools, http.server, threading, argparse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B
ap = argparse.ArgumentParser()
ap.add_argument('--root', default=os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ap.add_argument('--port', type=int, default=9561)
ap.add_argument('--w', type=int, default=1600)
ap.add_argument('--h', type=int, default=720)
ap.add_argument('--tag', default='1600')
ap.add_argument('--shots', action='store_true')
a = ap.parse_args()
os.environ['PORT'] = str(a.port)
srv = http.server.ThreadingHTTPServer(('127.0.0.1', a.port + 700), functools.partial(http.server.SimpleHTTPRequestHandler, directory=a.root))
threading.Thread(target=srv.serve_forever, daemon=True).start()
b = B(a.w, a.h, 1)
fails = []
def ck(name, cond, detail=''):
    if not cond: fails.append(name + (' :: ' + str(detail) if detail else ''))
    print(('PASS ' if cond else 'FAIL ') + name + ((' :: ' + str(detail)) if detail else ''))
def evj(expr):
    """cdp returns a JSON body already parsed when it recognises one, and a plain string otherwise."""
    r = b.ev(expr)
    return r if isinstance(r, (dict, list)) else json.loads(r)
def cam(kexpr):
    """Country names drawn with the camera at kexpr x kfit, centred on Africa: the frame's own camera."""
    return json.loads(b.ev("(function(){try{centerOn('EGY',%s);paintMap();var t=[].slice.call(document.querySelectorAll('#map text')).map(function(e){return e.textContent.trim()});var cd=Object.keys(CD).map(function(k){return CD[k].name.toUpperCase()});return JSON.stringify({k:Math.round(V.k*1000)/1000,hit:t.filter(function(x){return cd.indexOf(x)>=0})})}catch(e){return JSON.stringify({err:String(e)})}})()" % kexpr))

try:
    b.go('http://127.0.0.1:%d/index.html' % (a.port + 700), 5.0); time.sleep(2.0)
    boot = b.ev("""(function(){try{S.name='T';S.pick=false;beginGame('USA');closeModal();S.hoff=1;S.speed=0;var s=document.getElementById('start');if(s)s.style.display='none';try{P3TUT.skip()}catch(e){};tickDay();S.xp=47;updHUD();return JSON.stringify({ok:1})}catch(e){return 'ERR '+e}})()""")
    ck('boot', '"ok":1' in str(boot), boot)
    st = json.loads(b.ev("""(function(){function R(id){var e=document.getElementById(id);if(!e)return null;var r=e.getBoundingClientRect();return {d:getComputedStyle(e).display,l:r.left,t:r.top,w:r.width,h:r.height,txt:e.textContent.replace(/\\s+/g,' ').trim()}}
      var aw=document.getElementById('avatarw'),mw=document.getElementById('mapw').getBoundingClientRect(),rk=document.getElementById('rk138')||document.querySelector('#hudl .fb[onclick="openRocket()"]');
      var want='';try{var c=MY||'USA';var hh=((c.charCodeAt(0)||65)*7919+(c.charCodeAt(1)||66)*104729+(c.charCodeAt(2)||67)*1299709+17)>>>0;want=LEAD26.face({h:hh,g:'m'},64)}catch(e){}
      return JSON.stringify({avatar:aw?aw.innerHTML:'',bust:(function(){var e=document.querySelector('#avatarw .avc');return e?e.innerHTML:''})(),want:want,vip:R('vip26'),vl:(document.querySelector('#vip26 .vl')||{}).textContent||'',bar:((document.querySelector('#vip26 .vb i')||{}).style||{}).width||'',xchg:R('xchg'),armv:R('armv'),rocket:rk?{d:getComputedStyle(rk).display,t:rk.getBoundingClientRect().top,w:rk.getBoundingClientRect().width}:null,
        mapT:mw.top,mapH:mw.height,mapR:mw.right,flag:R('flagbtn'),lvl:(typeof lvl16==='function')?lvl16():-1,xp:S.xp,army:fmt(armyPower()),
        topinLast:(function(){var e=document.querySelector('#topin>*:last-child');return e?e.id||e.className:''})(),
        xchgRight:(document.getElementById('xchg')||{getBoundingClientRect:function(){return{right:0}}}).getBoundingClientRect().right,
        order:(function(){return [].slice.call(document.getElementById('topin').children).map(function(e){return e.id||e.className})})(),
        goodR:(function(){var c=document.querySelectorAll('#topin .tbl>.cnt');return c.length?c[c.length-1].getBoundingClientRect().right:0})(),
        goodT:(function(){var c=document.querySelectorAll('#topin .tbl>.cnt');return c.length?c[c.length-1].getBoundingClientRect().top:0})(),
        popL:(function(){var e=document.querySelector('#topin .tbr>.cnt');return e?e.getBoundingClientRect().left:0})()})})()"""))
    import re as _re
    V = r'(?:rect|path|circle|ellipse|line|polyline|polygon)'
    norm = lambda x: _re.sub(r'(<'+V+r'\b[^>]*?)></'+V+r'>', r'\1/>', x or '')
    # map36 A, corrected 2026-12-08: #avatarw is the RING, and it holds the bust inside .avc plus the gold
    # badge at .avb. Comparing the ring's innerHTML to the bare bust string could never pass, whatever the
    # page drew, and the badge is the reference's own (DECISIONS 1909: 21px at x11..32 in the frame against
    # 21px at x10..31 in ours). The assertion reads the bust node, which is what "the avatar is the leader
    # bust" means. Measured: the bust is byte-identical to LEAD26.face({h,g:'m'},64) after normalisation.
    ck('A avatar is the leader bust', norm(st['bust']) == norm(st['want']) and len(st['bust']) > 200, (st['bust'] or '')[:80])
    ck('A not the emblem disc', 'M50 24l6 14' not in st['avatar'])
    # map36 B: the plate is hidden at phone width and compact above it. 481 is where the compact plate stops
    # colliding with the gems counter (measured: 390 -> plate 70..116 against gems at 81; 800 -> portrait
    # ends 59, gems starts 127), not the old 901, which also hid it in an 800-wide window where platefix
    # deliberately keeps it.
    wide = a.w >= 481
    if wide:
        ck('B plate visible', st['vip'] and st['vip']['d'] != 'none', st['vip'])
        ck('B level from lvl16', st['vl'] == 'LV %d' % st['lvl'], st['vl'])
        per = 15
        exp = 100 if st['lvl'] >= 10 else round((st['xp'] % per) / per * 100)
        ck('B bar width matches xp in level', st['bar'] == str(exp) + '%', st['bar'] + ' want ' + str(exp) + '%')
        ck('B plate clear of the ring', st['vip']['l'] >= 70, st['vip']['l'])
    else:
        ck('B plate hidden on a phone', st['vip'] is None or st['vip']['d'] == 'none', st['vip'])
    ck('C exchange shown', st['xchg'] and st['xchg']['d'] != 'none', st['xchg'])
    # map36 C, corrected 2026-12-08 against ref36 and ref04. "The last counter chip" means the last of the
    # COUNTER chips - the goods counters - and the button stands immediately before the two-row right
    # cluster (population in the row, coins on the strip under it), with the cluster between it and the
    # flag. Both frames show that order; "last child of the row" was a misreading of the same sentence and
    # it is not what either frame draws.
    # map36 C, second correction 2026-12-08: the counter cluster is two pages and the exchange button between it
    # and the right-hand figures is the switch (Ahmed: the two-arrow button "switches the bar", and switching is
    # its only job). A phone-only layout spacer (#brk36, display:none above 899px, height 0) sits between the
    # counters and the switch so the button keeps one place on both pages; it carries nothing, so the order
    # assertion reads the items that do.
    ck('C exchange sits after the counter row, before the right cluster', [x for x in st['order'] if x != 'brk36'] == ['tbl', 'xchg', 'tbr'], st['order'])
    # the bar wraps to two rows on a phone (the goods chips on the first, the button and the cluster on the
    # second), so the geometry is only comparable when the button shares a row with the last goods chip.
    same_row = abs(st['goodT'] - st['xchg']['t']) < 10
    ck('C exchange follows the goods chips', (not same_row) or st['goodR'] <= st['xchg']['l'] + 1,
       [st['goodR'], st['xchg']['l'], 'same row' if same_row else 'button starts a new row'])
    ck('C cluster sits between the button and the flag', st['xchg']['l'] + st['xchg']['w'] <= st['popL'] + 1 and st['popL'] < st['flag']['l'], [st['xchg']['l'] + st['xchg']['w'], st['popL'], st['flag']['l']])
    # map36 C, changed 2026-12-08: the button used to open Trade. It is now the page switch (Ahmed, through main:
    # the two-arrow button switches the bar and that is its only job), so this asserts the switch instead, and
    # asserts separately that Trade is still reachable from the two places that always offered it.
    sw = evj("""(function(){try{function visCount(){return [].slice.call(document.querySelectorAll('.mdl,.dlg')).filter(function(e){var s=getComputedStyle(e);return s.display!=='none'&&s.visibility!=='hidden'&&e.getBoundingClientRect().width>0}).length}
      var x=document.getElementById('xchg');var before=barPage();var v0=visCount();x.click();var v1=visCount();var after=barPage();var t=document.getElementById('toast');var toast=!!(t&&t.classList.contains('on'));if(after!==before)x.click();return JSON.stringify({before:before,after:after,panel:v1-v0,visBefore:v0,visAfter:v1,toast:toast})}catch(e){return 'ERR '+e}})()""")
    ck('C the button switches the counter page', sw.get('before') != 'cur' and sw.get('after') == 'cur' and sw.get('panel') == 0 and not sw.get('toast'), sw)
    kb = evj("""(function(){try{var x=document.getElementById('xchg');x.focus();var before=barPage();x.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));var after=barPage();var f=document.activeElement&&document.activeElement.id;if(after!==before)x.click();return JSON.stringify({before:before,after:after,focus:f})}catch(e){return 'ERR '+e}})()""")
    ck('C the switch answers the keyboard', kb.get('before') != kb.get('after') and kb.get('focus') == 'xchg', kb)
    # map36 C, trend arrow 2026-12-08: the leading triangle is smaller than the icon beside it in both
    # dimensions in the frames (ref36 at 1600: 14x13 against 15x18; ref04 at 1280: 12x10 against 18x15), and it
    # was 29x25 against 15x19 here because every counter icon took clamp(14px,2.2vw,28px). The rule is written for
    # every width the triangle renders at, because only index.html's max-width:420px block hides it: run this at
    # 800 or 899 and the ratio check alone would pass an inflated triangle, so the size is pinned as well. Hidden
    # below 421px reads as 0x0 and passes.
    tri = evj("""(function(){try{var c=document.querySelector('#topin .tbl>.cnt');if(!c)return JSON.stringify({err:'no chip'});
      function R(e){if(!e)return null;var b=e.getBoundingClientRect();return [Math.round(b.width*10)/10,Math.round(b.height*10)/10]}
      var t=c.querySelector('svg.ic'),i=c.querySelector('img.a9');
      return JSON.stringify({chip:c.getAttribute('data-k'),tri:R(t),icon:R(i),triFs:t?getComputedStyle(t).fontSize:null,triCss:t?parseFloat(getComputedStyle(t).width):null,disp:t?getComputedStyle(t).display:null})}catch(e){return 'ERR '+e}})()""")
    ck('C the trend triangle is smaller than its icon', tri.get('tri') and tri.get('icon') and tri['tri'][0] < tri['icon'][0] and tri['tri'][1] <= tri['icon'][1] + 0.5, tri)
    # the computed width is the CSS px value, so it is the same at 1600 (root scale 1.25) as at 1280; the bounding
    # rect is device px and would read 19.4 there. Pre-fix this reads 28 at 1600 and 1280, 17.6 at 800, 19.8 at 899.
    ck('C the trend triangle is 15.5px at every width it renders', tri.get('triCss') is not None and tri['triCss'] <= 16.5, tri)
    # map36 C, counter dividers 2026-12-08: the frames draw a vertical rule between the counter cells - ref04 and
    # ref21 bit-identical, ref36 at 1600 the same once its left black band and scale are taken out - and the
    # separator element the bar already emits never drew, because height:70% collapsed to 0 against an auto-height
    # flex parent. The rule has to sit in the gap it divides, and a phone keeps none.
    dv = evj("""(function(){try{function R(e){var b=e.getBoundingClientRect();return [Math.round(b.left*10)/10,Math.round(b.right*10)/10,Math.round(b.height*10)/10]}
      var out={w:innerWidth,seps:[]};
      [].slice.call(document.querySelectorAll('#topin .tbl>.sep')).forEach(function(e){var c=getComputedStyle(e),p=e.previousElementSibling,n=e.nextElementSibling;
        out.seps.push({r:R(e),vis:c.visibility,prev:p?R(p):null,next:n?R(n):null})});
      return JSON.stringify(out)}catch(e){return 'ERR '+e}})()""")
    if dv['w'] <= 420:
        ck('C the counter divider is absent on a phone', len(dv['seps']) > 0 and all(x['vis'] == 'hidden' for x in dv['seps']), dv)
    else:
        ok = len(dv['seps']) > 0 and all(x['vis'] == 'visible' and x['r'][2] >= 20 and x['prev'] and x['next']
                                         and x['r'][0] > x['prev'][1] and x['r'][1] < x['next'][0] for x in dv['seps'])
        ck('C the counter divider is drawn in the gap between the chips', ok, dv)
    # the button a player just pressed must not move under the finger: both pages put it and the two right-hand
    # figures in the same place, at every width the gate runs
    pages = evj("""(function(){function R(e){if(!e)return null;var r=e.getBoundingClientRect();return [Math.round(r.left),Math.round(r.top),Math.round(r.width)]}
      function snap(){return JSON.stringify({page:barPage(),x:R(document.getElementById('xchg')),pop:R(document.querySelector('#topin .tbr>.cnt')),army:R(document.getElementById('armv')),
        keys:[].slice.call(document.querySelectorAll('#topin .cnt')).map(function(e){return e.getAttribute('data-k')}).join(','),
        rows:[].slice.call(document.querySelectorAll('#topin .cnt')).map(function(e){return Math.round(e.getBoundingClientRect().top)}).join(','),
        scroll:document.documentElement.scrollWidth,bar:Math.round(document.getElementById('topin').getBoundingClientRect().height)})}
      var a=JSON.parse(snap());document.getElementById('xchg').click();var c=JSON.parse(snap());document.getElementById('xchg').click();return JSON.stringify({mat:a,cur:c})})()""")
    mm, cc = pages['mat'], pages['cur']
    ck('C both pages put the switch in the same place', mm['x'] == cc['x'] and mm['pop'] == cc['pop'] and mm['army'] == cc['army'], [mm['x'], cc['x']])
    ck('C the two pages carry different counters', mm['keys'] != cc['keys'] and len(mm['keys'].split(',')) == 5 and len(cc['keys'].split(',')) == 5, [mm['keys'], cc['keys']])
    ck('C materials page counts goods, currencies page counts money', mm['keys'].startswith('concrete,iron,wood') and cc['keys'].startswith('coins,gems,stars'), [mm['keys'], cc['keys']])
    # the values still explain themselves: every chip on either page raises its own tip
    tips = evj("""(function(){try{var out=[];function page(){var cs=[].slice.call(document.querySelectorAll('#topin .cnt'));cs.forEach(function(e){e.dispatchEvent(new MouseEvent('mouseover',{bubbles:true}));var t=document.getElementById('tip10');out.push(t&&t.style.display==='block'?t.textContent.replace(/\\s+/g,' ').trim().slice(0,24):'')});}
      page();document.getElementById('xchg').click();page();document.getElementById('xchg').click();return JSON.stringify(out)}catch(e){return 'ERR '+e}})()""")
    ck('C every counter on both pages opens a tip', isinstance(tips, list) and len(tips) == 10 and all(len(x) > 4 for x in tips), tips)
    sv = evj("""(function(){try{var was=barPage();document.getElementById('xchg').click();var flipped=barPage();var d=JSON.parse(JSON.stringify(svSnap()));svRestore(d);var back=barPage();var old=JSON.parse(JSON.stringify(svSnap()));delete old.S.barPage;svRestore(old);var oldpage=barPage();if(barPage()!==was)document.getElementById('xchg').click();return JSON.stringify({was:was,flipped:flipped,back:back,oldpage:oldpage})}catch(e){return 'ERR '+e}})()""")
    ck('C the open page survives the save', sv.get('was') != sv.get('flipped') and sv.get('back') == sv.get('flipped') and sv.get('oldpage') == 'mat', sv)
    tr = b.ev("(function(){try{var n=document.querySelector('#nav [onclick=\"openTrade()\"]');if(!n)return 'no nav button';n.click();var m=document.querySelector('.mdl');var t=m?m.innerText.replace(/\\n+/g,' ').slice(0,40):'none';closeModal();return t}catch(e){return 'ERR '+e}})()")
    ck('C trade still opens from the nav', 'Trade' in str(tr), tr)
    trs = b.ev("(function(){try{var all=[].slice.call(document.querySelectorAll('[onclick*=\"openTrade\"]')).filter(function(e){return e.id!=='xchg'});return all.length+' :: '+all.map(function(e){return (e.id||e.className||e.tagName)}).join(',')}catch(e){return 'ERR '+e}})()")
    ck('C trade keeps its other ways in', int(str(trs).split(' :: ')[0] or 0) >= 2, trs)
    ck('D army pill shown', st['armv'] and st['armv']['d'] != 'none', st['armv'])
    ck('D army pill reads fmt(armyPower())', st['armv'] and st['armv']['txt'].endswith(st['army']), (st['armv'] or {}).get('txt'))
    ck('D army pill inside the map', st['armv'] and st['armv']['l'] + st['armv']['w'] <= st['mapR'] + 1, st['armv'])
    ck('E rocket shown', st['rocket'] and st['rocket']['d'] != 'none', st['rocket'])
    want_top = st['mapT'] + round(st['mapH'] * 0.66)
    ck('E rocket at 0.66 of the map height', st['rocket'] and abs(st['rocket']['t'] - want_top) <= 8, '%s want %s' % ((st['rocket'] or {}).get('t'), want_top))
    rk = b.ev("(function(){try{(document.getElementById('rk138')||document.querySelector('#hudl .fb[onclick=\"openRocket()\"]')).click();var m=document.querySelector('.mdl');var t=m?m.innerText.replace(/\\n+/g,' ').slice(0,40):'none';closeModal();return t}catch(e){return 'ERR '+e}})()")
    ck('E rocket opens the space program', any(w in str(rk) for w in ('Space','space','Moon','Venus','Jupiter')), rk)
    nm = b.ev("""(function(){var t=[].slice.call(document.querySelectorAll('#map text')).map(function(e){return e.textContent.trim()});var cd=Object.keys(CD).map(function(k){return CD[k].name.toUpperCase()});return JSON.stringify({hit:t.filter(function(x){return cd.indexOf(x)>=0}),flags:document.querySelectorAll('#map g[data-i]').length,flagids:[].slice.call(document.querySelectorAll('#map g[data-i]')).map(function(g){return g.getAttribute('data-i')}),k:Math.round(V.k*1000)/1000})})()""")
    nm = json.loads(nm)
    ck('F flags still on the map', nm['flags'] >= 1 and 'USA' in nm['flagids'], nm['flagids'])
    if a.shots: b.shot('map36-%s-start' % a.tag)
    b.ev("(function(){var n=0;while(V.k>0.14&&n<80){zoomAt(MW/2,MH/2,0.85);n++}try{paintMap()}catch(e){}return 1})()"); time.sleep(0.5)
    wv = json.loads(b.ev("""(function(){var t=[].slice.call(document.querySelectorAll('#map text')).map(function(e){return e.textContent.trim()});var cd=Object.keys(CD).map(function(k){return CD[k].name.toUpperCase()});return JSON.stringify({hit:t.filter(function(x){return cd.indexOf(x)>=0}),mine:t.indexOf(CD[MY].name.toUpperCase())>=0})})()"""))
    # a phone at its own overview has room for about one name: the fitting rules drop the rest, so the bar is
    # one name at 390 and three at the wider sizes, not the same number everywhere
    # map36 F, corrected 2026-12-08. The item was written as "an overview layer: none at a region zoom,
    # present at a world zoom", which is the opposite of what the frames show. ref36 (1600x720, the widest
    # camera in the 39 at 3.28x kfit) carries no country name at all; ref04, whose camera is k 0.92 at
    # 1280x576 (DECISIONS 1217, two landmark pairs) i.e. ~5.7x kfit, carries ALGERIA, NIGER, CAMEROON,
    # C.A.R., ETHIOPIA, IRAN, OMAN. No frame in the set is a world view. DECISIONS 2066 is the decision
    # this encodes: names are a zoomed-in layer with ctryGate = 3.6x kfit between the two measured facts.
    # So the gate now asserts the frame: none at the widest zoom the app allows, and a real set at the
    # reference's own camera.
    if a.shots: b.shot('map36-%s-world' % a.tag)
    ck('F no country name at the widest zoom', len(wv['hit']) == 0, wv['hit'])
    # and at the frame's own camera: ref36 is 1600x720 at k 0.66, which is 3.28x kfit for that viewport,
    # and it carries no country name anywhere in the frame. This is the measured number, not the app floor.
    r36 = cam('Math.min(MW/7200,MH/3400)*3.28')
    ck('F no country name at ref36 camera', len(r36.get('hit', [])) == 0, r36)
    ref = cam('Math.min(MW/7200,MH/3400)*5.7')
    ck('F country names at the reference camera', len(ref.get('hit', [])) >= (1 if a.w < 700 else 3), ref)
    clk = json.loads(b.ev("(function(){var t=document.body.innerText;var m=t.match(/\\b\\d{1,3}:\\d{2}\\b/g);var vis=[].slice.call(document.querySelectorAll('#hudr>*')).filter(function(e){return getComputedStyle(e).display!=='none'&&e.getBoundingClientRect().width>0});return JSON.stringify({times:m||[],vis:vis.length,gift:!!document.querySelector('#hudr [onclick=\"claimGift()\"]'),news:!!document.querySelector('#hudr [onclick=\"openNews()\"]')})})()"))
    ck('G no countdown pill anywhere', len(clk['times']) == 0, clk['times'])
    ck('G right column keeps gift and newspaper, adds nothing', clk['vis'] >= 2 and clk['gift'] and clk['news'], clk)
    ck('I exchange button inside the screen', st['xchgRight'] <= a.w - 2, st['xchgRight'])
    ov = json.loads(b.ev("(function(){var x=document.getElementById('xchg').getBoundingClientRect(),f=document.getElementById('flagbtn').getBoundingClientRect();return JSON.stringify({xr:x.right,fl:f.left})})()"))
    ck('I exchange does not run under the flag', ov['xr'] <= ov['fl'] + 1, ov)
    old = json.loads(b.ev("""(function(){try{var d=JSON.parse(JSON.stringify(svSnap()));delete d.S.res.sugar;delete d.S.res.bread;delete d.S.res.shipparts;delete d.S.savedBy50;delete d.S.rs50;svRestore(d);var r={sugar:S.res.sugar,bread:S.res.bread,shipparts:S.res.shipparts,day:S.day,err:window.ERRMIG||''};for(var i=0;i<5;i++)tickDay();r.sugar5=S.res.sugar;r.nan=isNaN(S.res.sugar)||isNaN(S.res.bread)||isNaN(S.res.shipparts)||isNaN(S.res.food);openStock();r.rows=document.querySelectorAll('.stk .sr').length;closeModal();return JSON.stringify(r)}catch(e){return 'ERR '+e}})()"""))
    ck('H old save restores the three goods at 0', old['sugar'] == 0 and old['bread'] == 0 and old['shipparts'] == 0, old)
    ck('H no migration error', old['err'] == '', old['err'])
    ck('H five days later: no NaN', not old['nan'], old)
    ck('H stock still lists 16 rows', old['rows'] == 16, old['rows'])
finally:
    b.close(); srv.shutdown()
print('\nMAP36 %s %dx%d: %d failed' % (a.tag, a.w, a.h, len(fails)))
if fails:
    print('FAILED:'); [print(' -', f) for f in fails]
    sys.exit(1)
