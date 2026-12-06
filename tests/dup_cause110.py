#!/usr/bin/env python3
"""dup_cause110.py - a cause line must not name the same subject twice.

Bug (pk110, s48 report): the first treasury decision read "The treasury holds 1.2M and the
treasury does not run out at today's income." The composition named the subject in the prefix
and named it again in the growing branch of the ternary. The doubling is not in one string:
any cause built as "<Subject> holds X" + (finite ? ", about N days" : " and <Subject> does not
...") has it, so this gate scans every cause line in both decision registries under both
treasury regimes instead of checking the two known strings.

Scanned: 50 story beats (ST.beats, cause()) and 20 live events (P3LB.defs, c()) under
  growing  - days = Infinity, the normal state at day 0 (net >= 0)
  tight    - days = 40
Asserted:
  A. no watched subject phrase ("the treasury", "the army", ...) appears twice in one sentence
  B. no phrase is repeated next to itself
  C. a1_books and a3_factory under the growing regime say "the treasury" exactly once and
     carry the growing predicate ("and does not run out at today's income")

Seen failing on 8ce8412 (main before this fix): A failed twice, a1_books and a3_factory, both
under the growing regime, text "The treasury holds 1.2M and the treasury does not run out at
today's income." - the same two elements and the same text this gate prints on the fixed tree
as clean.

Usage: python3 tests/dup_cause110.py [--root DIR] [--shots]
Exit 0 = clean, 1 = a doubled subject was found.
"""
import sys, os, time, json, functools, http.server, threading, argparse

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import B

ap = argparse.ArgumentParser()
ap.add_argument('--root', default=os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ap.add_argument('--port', type=int, default=9317)
ap.add_argument('--shots', action='store_true')
a = ap.parse_args()

fails, lines = [], []


def say(ok, msg):
    lines.append(('ok   ' if ok else 'FAIL ') + msg)
    if not ok:
        fails.append(msg)


SCAN = r"""(function(){
 var out={beats:0,events:0,checks:0,dup:[],err:''};
 var ST=window.P3S||{}, LB=window.P3LB||{defs:[]};
 var WATCH=['the treasury','the army','the opposition','the tax','army loyalty','mood','the budget','the plan'];
 var DUP=/\b([A-Za-z][A-Za-z'\-]+(?:\s+[A-Za-z][A-Za-z'\-]+){1,3})\s+\1\b/i;
 function chk(txt,id,regime){
   if(typeof txt!=='string'||!txt)return;
   out.checks++;
   var m=txt.match(DUP);
   if(m)out.dup.push({id:id,regime:regime,why:'repeated phrase',s:m[1],text:txt});
   txt.split(/(?<=\.)\s+/).forEach(function(s){
     WATCH.forEach(function(w){
       var c=(s.match(new RegExp('\\b'+w.replace(/ /g,'\\s+')+'\\b','gi'))||[]).length;
       if(c>1)out.dup.push({id:id,regime:regime,why:'x'+c+' '+w,text:txt});
     });
   });
 }
 var base=(LB.cx?LB.cx():null)||(ST.cx?ST.cx():{});
 var ctx={growing:Object.assign({},base,{days:Infinity,coins:1234567,net:120}),
          tight:Object.assign({},base,{days:40,coins:1234567,net:-3000})};
 out.regimes={growing_days:String(ctx.growing.days),tight_days:ctx.tight.days};
 (ST.beats||[]).forEach(function(d){out.beats++;if(typeof d.cause!=='function')return;
   Object.keys(ctx).forEach(function(k){try{chk(d.cause(ctx[k]),d.id,k)}catch(e){out.err+=' '+d.id+':'+e}})});
 (LB.defs||[]).forEach(function(d){out.events++;if(typeof d.c!=='function')return;
   Object.keys(ctx).forEach(function(k){try{chk(d.c(ctx[k]),d.id,k)}catch(e){out.err+=' '+d.id+':'+e}})});
 out.fixed={};
 ['a1_books','a3_factory'].forEach(function(id){
   var d=(ST.beats||[]).filter(function(x){return x.id===id})[0];
   if(!d||typeof d.cause!=='function'){out.fixed[id]='missing';return}
   var t='';try{t=d.cause(ctx.growing)}catch(e){t='THROW '+e}
   out.fixed[id]={text:t,n:(t.match(/the treasury/gi)||[]).length,
     predicate:/and does not run out at today's income\./.test(t)};
 });
 return out})()"""


class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


srv = http.server.ThreadingHTTPServer(('127.0.0.1', a.port), functools.partial(H, directory=a.root))
threading.Thread(target=srv.serve_forever, daemon=True).start()
os.environ.setdefault('PORT', '9986')
b = B(1280, 576, 1)
try:
    b.go('http://127.0.0.1:%d/index.html' % a.port, 4.0)
    time.sleep(1.0)
    b.ev("try{P3.testGame('EGY');closeModal();S.hoff=1;S.speed=0;"
         "var s=document.getElementById('start');if(s)s.style.display='none'}catch(e){};1")
    time.sleep(1.0)
    r = b.ev(SCAN)
    if not r:
        print('FAIL scan returned nothing (page did not boot)')
        sys.exit(1)
    print('regimes %s  beats %d  events %d  checks %d' % (json.dumps(r['regimes']), r['beats'], r['events'], r['checks']))
    if r['err']:
        say(False, 'a cause threw: ' + r['err'][:200])
    say(r['beats'] == 50, 'all 50 story beats scanned (got %d)' % r['beats'])
    say(r['events'] == 20, 'all 20 live events scanned (got %d)' % r['events'])
    for h in r['dup']:
        say(False, 'doubled subject %s [%s] %s: %s' % (h['id'], h['regime'], h['why'], h['text'][:150]))
    say(not r['dup'], 'no cause line names one subject twice (%d found)' % len(r['dup']))
    for k, v in r['fixed'].items():
        if not isinstance(v, dict):
            say(False, '%s cause missing (%s)' % (k, v))
            continue
        say(v['n'] == 1, '%s under a growing treasury says "the treasury" %d time(s)' % (k, v['n']))
        say(v['predicate'], '%s carries the growing predicate: %s' % (k, v['text'][:150]))
    if a.shots:
        try:
            b.ev("(function(){var ST=window.P3S,LB=window.P3LB,cx=LB.cx();cx.days=Infinity;cx.coins=1234567;"
                 "var d=ST.beats.filter(function(x){return x.id==='a1_books'})[0];"
                 "S.scene9={id:'a1_books',tk:ST.tk(d,cx),d0:S.day};ST.card();return 1})()")
            time.sleep(0.6)
            print('shot', b.shot('dup110-card'))
        except Exception as e:
            print('shot failed', e)
finally:
    b.close()
    srv.shutdown()

print('\n'.join(lines))
print('DUPCAUSE %s (%d fail)' % ('PASS' if not fails else 'FAIL', len(fails)))
sys.exit(0 if not fails else 1)
