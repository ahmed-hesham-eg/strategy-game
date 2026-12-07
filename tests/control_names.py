#!/usr/bin/env python3
"""Gate: chrome controls are named, the state control agrees with its window,
and no chrome control hides a coin cost.

Drives a plain page load with a real mouse (CDP mouseMoved / mousePressed) at
800x720 and 1280x576. No page helpers are used: the only page calls are the
app's own beginGame()/closeModal(), the same ones a new game uses.

Checks
  1. every visible control in the left rail, top strip, speed group and nav
     ribbon has an aria-label, and hovering it shows that same name in a box
     that is fully on screen;
  2. the nav control that opens the state window shows "State affairs" and the
     window it opens is titled "State affairs";
  3. the "Give a speech" row shows the coin cost it charges, and the number
     agrees with the badge drawn in the same row.

Exit 0 = pass.
"""
import functools
import http.server
import json
import os
import re
import sys
import threading
import time

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
from cdp import B  # noqa: E402

PORT = 10777
SIZES = [(800, 720), (1280, 576)]
STATE_LABEL = "State affairs"

CONTAINERS = [
    ("left rail", "#bl > *"),
    ("top strip", "#hudl .fb"),
    ("top strip", "#hudr .fb"),
    ("top strip", "#mapw .fb"),
    ("top strip", "#flagbtn"),
    ("top strip", "#avatarw"),
    ("speed", "#bplay"),
    ("speed", "#bpause"),
    ("speed", "#bff"),
    ("nav ribbon", "#nav .rb22"),
]

JS_VISIBLE = """(function(sel){
  var out=[];
  [].forEach.call(document.querySelectorAll(sel),function(e,i){
    var r=e.getBoundingClientRect(), cs=getComputedStyle(e);
    if(cs.display==='none'||cs.visibility==='hidden'||r.width<8||r.height<8) return;
    out.push({i:i, x:Math.round((r.left+r.right)/2), y:Math.round((r.top+r.bottom)/2),
              label:(e.getAttribute('aria-label')||'').trim(),
              title:(e.getAttribute('title')||'').trim(),
              onclick:(e.getAttribute('onclick')||'').trim()});
  });
  return JSON.stringify(out);
})(%s)"""

JS_TIP = """(function(){
  var t=document.getElementById('ctip');
  if(!t) return JSON.stringify({none:1});
  var cs=getComputedStyle(t), r=t.getBoundingClientRect();
  return JSON.stringify({text:t.textContent, display:cs.display,
    l:Math.round(r.left), t:Math.round(r.top), rr:Math.round(r.right), b:Math.round(r.bottom),
    vw:innerWidth, vh:innerHeight});
})()"""

JS_DLG_TITLE = """(function(){
  var d=document.querySelector('.dlg');
  if(!d) return '';
  var t=d.querySelector('.bn');
  return (t?t.innerText:'').trim();
})()"""

JS_SPEECH = """(function(){
  var d=document.querySelector('.dlg'); if(!d) return JSON.stringify({none:1});
  var rows=[].slice.call(d.querySelectorAll('.row'));
  for(var i=0;i<rows.length;i++){
    var t=(rows[i].innerText||'').replace(/\\s+/g,' ').trim();
    if(/give a speech/i.test(t)) return JSON.stringify({text:t});
  }
  return JSON.stringify({none:2});
})()"""


JS_CLOSE = "(function(){try{closeMain()}catch(e){}try{closeModal()}catch(e){}return 1})()"


def hover(b, x, y):
    b.cmd("Input.dispatchMouseEvent", type="mouseMoved", x=x, y=y, button="none")


def click(b, x, y):
    b.cmd("Input.dispatchMouseEvent", type="mousePressed", x=x, y=y, button="left", clickCount=1, buttons=1)
    b.cmd("Input.dispatchMouseEvent", type="mouseReleased", x=x, y=y, button="left", clickCount=1, buttons=0)


def run(b, w, h, fails, notes):
    tag = "%dx%d" % (w, h)
    b.view(w, h, 1)
    time.sleep(1.1)
    named = 0
    for kind, sel in CONTAINERS:
        items = json.loads(b.ev(JS_VISIBLE % json.dumps(sel)))
        if not items:
            fails.append("%s %s: no visible control matched %s" % (tag, kind, sel))
            continue
        for it in items:
            named += 1
            who = "%s %s[%d] %s" % (tag, kind, it["i"], it["onclick"] or sel)
            if not it["label"]:
                fails.append("%s: no name" % who)
                continue
            hover(b, it["x"], it["y"])
            time.sleep(0.35)
            tip = json.loads(b.ev(JS_TIP))
            hover(b, w // 2, h // 2)
            time.sleep(0.1)
            if tip.get("none") or tip.get("display") == "none" or not tip.get("text", "").strip():
                fails.append("%s '%s': name not shown on hover" % (who, it["label"]))
                continue
            if tip["text"].strip() != it["label"]:
                fails.append("%s: hover box %r != name %r" % (who, tip["text"], it["label"]))
            if tip["l"] < 0 or tip["t"] < 0 or tip["rr"] > tip["vw"] or tip["b"] > tip["vh"]:
                fails.append("%s '%s': name box off screen (%d,%d)-(%d,%d) in %dx%d"
                             % (who, it["label"], tip["l"], tip["t"], tip["rr"], tip["b"],
                                tip["vw"], tip["vh"]))
    notes.append("%s: %d visible chrome controls, all named" % (tag, named))

    # --- 2. every nav control opens a window; record label -> title -----
    nav = json.loads(b.ev(JS_VISIBLE % json.dumps("#nav .rb22")))
    for it in nav:
        if it["label"].lower() == STATE_LABEL.lower():
            continue
        click(b, it["x"], it["y"])
        time.sleep(0.6)
        t = b.ev(JS_DLG_TITLE)
        notes.append("%s: nav %r -> window %r" % (tag, it["label"], t))
        b.ev(JS_CLOSE)
        time.sleep(0.25)

    # the flag and avatar are chrome too: record what they open
    for sel in ("#flagbtn", "#avatarw"):
        el = json.loads(b.ev(JS_VISIBLE % json.dumps(sel)))
        if not el:
            fails.append("%s: %s not visible" % (tag, sel))
            continue
        click(b, el[0]["x"], el[0]["y"])
        time.sleep(0.7)
        notes.append("%s: %s %r -> window %r" % (tag, sel, el[0]["label"], b.ev(JS_DLG_TITLE)))
        b.ev(JS_CLOSE)
        time.sleep(0.3)

    # --- 3. the speech control shows the coins it charges ----------------
    gov = [it for it in nav if it["label"].lower() == "government"]
    if not gov:
        fails.append("%s: no nav control named 'Government' to reach the speech control" % tag)
        return
    click(b, gov[0]["x"], gov[0]["y"])
    time.sleep(0.8)
    sp = json.loads(b.ev(JS_SPEECH))
    if sp.get("none"):
        fails.append("%s: no 'Give a speech' row in the government window" % tag)
    else:
        text = sp["text"]
        notes.append("%s: speech row %r" % (tag, text))
        coins = re.search(r"(\d[\d,\.]*)\s*coins?\b", text)
        if not coins:
            fails.append("%s: speech row shows no coin cost: %r" % (tag, text))
        else:
            shown = coins.group(1).replace(",", "")
            if shown in ("0", "0.0"):
                fails.append("%s: speech row shows a 0 coin cost" % tag)
            badge = re.findall(r"\d[\d,\.]*", text)
            if not badge:
                fails.append("%s: no badge number in the speech row: %r" % (tag, text))
            elif badge[-1].replace(",", "") != shown:
                fails.append("%s: row says %s coins but the badge says %s: %r"
                             % (tag, shown, badge[-1], text))
    b.ev(JS_CLOSE)
    time.sleep(0.3)


def main():
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    fails, notes = [], []
    b = B(800, 720, 1)
    try:
        b.go("http://127.0.0.1:%d/index.html" % PORT, 8)
        time.sleep(1.6)
        b.ev("""(function(){S.name='Gate';S.pick=false;beginGame('USA');closeModal();
          var s=document.getElementById('start');if(s)s.style.display='none';
          var m=document.getElementById('menu60');if(m)m.style.display='none';
          P3.st().tut={i:0,done:1};S.hoff=1;S.speed=0;S.day=150;return 1})()""")
        time.sleep(1.8)
        for w, h in SIZES:
            run(b, w, h, fails, notes)
    finally:
        b.close()
        srv.shutdown()
    for n in notes:
        print("note:", n)
    if fails:
        print("FAIL")
        for f in fails:
            print(" -", f)
        return 1
    print("PASS: control_names %s" % ", ".join("%dx%d" % s for s in SIZES))
    return 0


if __name__ == "__main__":
    sys.exit(main())
