#!/usr/bin/env python3
"""UI70: country sheet shots + metrics. usage: ui70_sheet.py GAME_INDEX OUTPREFIX"""
import sys,time,os,base64,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from cdp import B
game,pre=sys.argv[1],sys.argv[2]
res={}
for (W,H) in [(740,360),(844,390),(915,412),(800,360)]:
    b=B(W,H,1); b.go('file://'+os.path.abspath(game)+'?r=9#x',4.5)
    def clk(t): b.ev("(()=>{const e=[...document.querySelectorAll('#menu60 *,#intro60 *,#start *')].filter(x=>x.children.length===0||x.tagName==='BUTTON').find(x=>x.textContent.trim().toLowerCase()==='%s');if(e)e.click()})()"%t)
    clk('new game'); time.sleep(.8); b.ev("document.querySelector('#nm60')&&(document.querySelector('#nm60').value='T')")
    clk('begin'); time.sleep(1.5); clk('skip'); time.sleep(1.5)
    b.ev("S.pick&&beginGame('FRA')");time.sleep(2.5);b.ev("closeModal();closeModal();setSpeed(0)")
    for tab in (0,1,2):
      for sc in (0,1):
          b.ev("openSheet('EGY',%d)"%tab+""); time.sleep(1.5)
          if sc: b.ev("(()=>{const d=document.querySelector('.dlg.sheet');const sb=d.querySelector('.sbody');(d.scrollHeight>d.clientHeight+2?d:sb).scrollTop=140})()"); time.sleep(.5)
          m=b.ev("""(()=>{const d=document.querySelector('.dlg.sheet'),sb=d.querySelector('.sbody'),pg=d.querySelector(".dlg.sheet>.bn");
  const vis=(()=>{const a=(d.scrollHeight>d.clientHeight+2?d:sb);const r=d.getBoundingClientRect(),p=pg.getBoundingClientRect();return Math.round(r.bottom-p.bottom)})();
  const dos=document.querySelector('.d3btn'),dec=document.querySelector('.war50');const o=(a,c)=>{const x=a.getBoundingClientRect(),y=c.getBoundingClientRect();return !(x.right<=y.left||x.left>=y.right||x.bottom<=y.top||x.top>=y.bottom)};
  return {content_px_below_tabs:vis,dlg_h:Math.round(d.getBoundingClientRect().height),vh:innerHeight,dossier_overlaps_declare:dec?o(dos,dec):null,hscroll:d.scrollWidth>d.clientWidth+2,scrollTop:d.scrollTop||sb.scrollTop}})()""")
          res['%dx%d_t%d_%s'%(W,H,tab,'scrolled' if sc else 'top')]=m
          r=b.cmd('Page.captureScreenshot',format='png'); open('%s_%dx%d_t%d_%s.png'%(pre,W,H,tab,'scrolled' if sc else 'top'),'wb').write(base64.b64decode(r['data']))
    b.close()
json.dump(res,open(pre+'.json','w'),indent=1); print(json.dumps(res,indent=0))
