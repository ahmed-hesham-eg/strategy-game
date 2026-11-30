import json
css=open('style.css').read()+"\ninput{user-select:text;-webkit-user-select:text}\n.layer{display:none}.layer.full{z-index:70}#top,.sq,.gbtn,#nav,#date,#hud{}#l1{z-index:50}#l2{z-index:80}\n"
mp=open('map.json').read()
ct=open('countries.txt').read()
import base64
import glob,os
ph={os.path.basename(f)[:-4]:base64.b64encode(open(f,'rb').read()).decode() for f in glob.glob('ph/*.jpg')}
rl=base64.b64encode(open('relief.jpg','rb').read()).decode()
ph={}
js=open('art.js').read()+open('symart.js').read()+"\nwindow.PH=%s;window.RELIEF='%s';window.MAP=%s;window.CTXT=%s;\n"%(json.dumps(ph),rl,mp,json.dumps(ct))+open('app1.js').read()+open('rel.js').read()+open('app2.js').read()+open('app3.js').read()+open('view.js').read()+open('game2.js').read()+open('core2.js').read()+open('extras.js').read()+open('icons2.js').read()+open('buildings2.js').read()+open('core3.js').read()+open('core4.js').read()+open('core5.js').read()+open('core6.js').read()+open('core7.js').read()+open('core8.js').read()+open('config10.js').read()+open('data_events.js').read()+open('data_events2.js').read()+open('data_econ.js').read()+open('core9.js').read()+open('core10.js').read()+open('core11.js').read()+open('core12.js').read()+open('core13.js').read()+open('ui_images.js').read()+open('core14.js').read()+open('core15.js').read()+open('data_gov.js').read()+open('core16.js').read()+open('data_help.js').read()+open('core17.js').read()+open('core18.js').read()+open('core19.js').read()+open('data_ach.js').read()+open('core20.js').read()+open('core21.js').read()+open('core22.js').read()+open('ico22.js').read()+open('wire22.js').read()+open('ribbon22.js').read()+open('next23.js').read()+open('dec24.js').read()+open('grow25.js').read()+open('lead26.js').read()+open('tens27.js').read()+open('away27.js').read()+open('rank29.js').read()+open('snd30.js').read()+open('adv31.js').read()+open('pop32.js').read()+open('emb33.js').read()+open('st34.js').read()+open('vic35.js').read()+open('ar22.js').read()+open('data_research.js').read()+open('research22.js').read()+open('unl22.js').read()+open('res36.js').read()+open('rel37.js').read()+open('bc38.js').read()+open('data_adj.js').read()+open('data_stock.js').read()+open('build22.js').read()+open('start41.js').read()+open('dev42.js').read()+open('char43.js').read()+open('ai44.js').read()+open('war47.js').read()+open('nuc46.js').read()+open('stab49.js').read()+open('pol410.js').read()+open('reg411.js').read()+open('sim412.js').read()+open('play412.js').read()+open('fix50.js').read()+open('flow.js').read()+open('icsheet.js').read()+open('actsheet.js').read()+open('audit.js').read()
html='''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover"><title>World Strategy</title><style>%s</style></head><body><div id="root"><div id="app">
<div id="top"><div id="topin"></div><div id="xchg" onclick="openTrade()" title="Trade" aria-label="Trade">%s</div></div>
<div id="mapw"><svg id="map" viewBox="0 0 844 316" preserveAspectRatio="none"></svg><div id="hudl"></div><div id="hudr"></div><div id="f1" class="flr"></div><div id="wtick"><span></span></div></div>
<div id="bot"><div id="bl"></div><div id="nav"></div><div id="br"></div></div>
<div id="avatarw" onclick="openMenu()"></div><div id="flagbtn" onclick="popRules()"><div id="flagw" style="width:100%%;height:100%%"></div></div>
<div id="fl" class="flr full"></div><div id="f2" class="flr"></div>
<div id="toast"></div>
<div id="start"><div class="stc"><div class="stban"><div class="sttl">World Strategy</div></div><div class="stsub">Trade, research, build an army and take the world.</div><div class="btn gold stgo" id="stbtn">Start Game</div><div class="sthint">Tap to go fullscreen</div><div class="stn"><div class="stsub">Your name</div><input id="nm" maxlength="20" placeholder="Commander" autocomplete="off"><div class="btn gold stgo" id="nmgo">Continue</div></div></div></div>
<div id="pickbar"></div><div id="stat"></div><div id="rlegend"><i style="background:#0b6e27"></i>75+<i style="background:#3fae45"></i>60<i style="background:#d9d36a"></i>42<i style="background:#f09a3a"></i>25<i style="background:#d03626"></i>hostile</div>
<script>%s</script></body></html>'''
open('game.html','w').write(html%(css,'<svg class="ic" viewBox="0 0 32 32" style="font-size:26px"><path d="M4 11h20l-5-5M28 21H8l5 5" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',js))
print(len(html))

# host variant
import re
h=open('game.html').read()
css=re.search(r'<style>(.*?)</style>',h,re.S).group(1)
body=re.search(r'<body>(.*)<script>',h,re.S).group(1).replace('<div id="root">','<div id="gr">',1)
css=css.replace('html,body{margin:0;height:100%;overflow:hidden;','html,body{margin:0;')
css=css.replace('#root{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;overflow:hidden}','')
css+='#rot{position:fixed}\n#gr{position:relative;width:100%;height:100vh;margin:0;overflow:hidden}\nbody{background:#0d0f14}\n'
open('/downloads/pgfile/src/game.css','w').write(css)
open('/downloads/pgfile/src/game-body.html','w').write(body)
open('/downloads/pgfile/src/game.js','w').write(js)
