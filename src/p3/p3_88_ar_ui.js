/* p3_88_ar_ui (lane 5): Arabic for the last English strings seen in Arabic mode on the relations panel, the stance and personality words,
   the reason line "Slow drift toward the natural level" and the victory bars ("to go"). They are built inside core screens (core7 and the explain
   panel are not touched), so a text-node pass runs while the UI is Arabic and replaces exact strings and numeric patterns. English mode is never touched. */
(function(){
const ar=function(){try{return PREF22&&PREF22.lang==='ar'}catch(e){return false}};
const X={
 'Formal status':'\u0627\u0644\u0648\u0636\u0639 \u0627\u0644\u0631\u0633\u0645\u064a','No treaty':'\u0628\u0644\u0627 \u0645\u0639\u0627\u0647\u062f\u0629',
 'short':'\u0646\u0642\u0635',
 'Why':'\u0627\u0644\u0633\u0628\u0628',
 'Slow drift toward the natural level':'\u0627\u0646\u062c\u0631\u0627\u0641 \u0628\u0637\u064a\u0621 \u0646\u062d\u0648 \u0627\u0644\u0645\u0633\u062a\u0648\u0649 \u0627\u0644\u0637\u0628\u064a\u0639\u064a',
 'Relations with you:':'\u0627\u0644\u0639\u0644\u0627\u0642\u0627\u062a \u0645\u0639\u0643:',
 'Hostility':'\u0639\u062f\u0627\u0621','Tension':'\u062a\u0648\u062a\u0631','Neutral':'\u062d\u064a\u0627\u062f','Friendship':'\u0635\u062f\u0627\u0642\u0629','Alliance':'\u062a\u062d\u0627\u0644\u0641',
 'Defensive Alliance':'\u062a\u062d\u0627\u0644\u0641 \u062f\u0641\u0627\u0639\u064a','Leave Alliance':'\u0627\u0644\u0627\u0646\u0633\u062d\u0627\u0628 \u0645\u0646 \u0627\u0644\u062a\u062d\u0627\u0644\u0641',
 /* stance (stance17) */
 'Hawkish':'\u0645\u062a\u0634\u062f\u062f\u0629','Friendly partner':'\u0634\u0631\u064a\u0643 \u0648\u062f\u0651\u064a','Hostile':'\u0645\u0639\u0627\u062f\u064a\u0629','Pragmatic power':'\u0642\u0648\u0629 \u0639\u0645\u0644\u064a\u0629','Cautious':'\u062d\u0630\u0631\u0629',
 'Strong army and cool relations. It may test you.':'\u062c\u064a\u0634 \u0642\u0648\u064a \u0648\u0639\u0644\u0627\u0642\u0627\u062a \u0641\u0627\u062a\u0631\u0629. \u0642\u062f \u062a\u062e\u062a\u0628\u0631\u0643.',
 'Shared ideology and good relations. Open to deals.':'\u0623\u064a\u062f\u064a\u0648\u0644\u0648\u062c\u064a\u0627 \u0645\u0634\u062a\u0631\u0643\u0629 \u0648\u0639\u0644\u0627\u0642\u0627\u062a \u062c\u064a\u062f\u0629. \u0645\u0646\u0641\u062a\u062d\u0629 \u0639\u0644\u0649 \u0627\u0644\u0635\u0641\u0642\u0627\u062a.',
 'It sees you as a rival and may support your enemies.':'\u062a\u0631\u0649 \u0641\u064a\u0643 \u062e\u0635\u0645\u0627\u064b \u0648\u0642\u062f \u062a\u062f\u0639\u0645 \u0623\u0639\u062f\u0627\u0621\u0643.',
 'Weighs every deal by its own interest and its rivals.':'\u062a\u0632\u0646 \u0643\u0644 \u0635\u0641\u0642\u0629 \u0628\u0645\u0635\u0644\u062d\u062a\u0647\u0627 \u0648\u0645\u0635\u0627\u0644\u062d \u062e\u0635\u0648\u0645\u0647\u0627.',
 'Looks for safe agreements and avoids quarrels.':'\u062a\u0628\u062d\u062b \u0639\u0646 \u0627\u062a\u0641\u0627\u0642\u0627\u062a \u0622\u0645\u0646\u0629 \u0648\u062a\u062a\u062c\u0646\u0628 \u0627\u0644\u062e\u0644\u0627\u0641\u0627\u062a.',
 /* personalities (PERS44) */
 'Opportunist':'\u0627\u0646\u062a\u0647\u0627\u0632\u064a\u0629','Aggressive':'\u0639\u062f\u0648\u0627\u0646\u064a\u0629','Trader':'\u062a\u062c\u0627\u0631\u064a\u0629','Isolationist':'\u0627\u0646\u0639\u0632\u0627\u0644\u064a\u0629',
 'Avoids risk, arms only when threatened':'\u062a\u062a\u062c\u0646\u0628 \u0627\u0644\u0645\u062e\u0627\u0637\u0631\u0629 \u0648\u0644\u0627 \u062a\u062a\u0633\u0644\u062d \u0625\u0644\u0627 \u0639\u0646\u062f \u0627\u0644\u062a\u0647\u062f\u064a\u062f',
 'Strikes when a neighbour is weak':'\u062a\u0636\u0631\u0628 \u062d\u064a\u0646 \u064a\u0636\u0639\u0641 \u062c\u0627\u0631',
 'Pressures and expands':'\u062a\u0636\u063a\u0637 \u0648\u062a\u062a\u0648\u0633\u0639',
 'Looks for trade and growth':'\u062a\u0628\u062d\u062b \u0639\u0646 \u0627\u0644\u062a\u062c\u0627\u0631\u0629 \u0648\u0627\u0644\u0646\u0645\u0648',
 'Avoids treaties and foreign trouble':'\u062a\u062a\u062c\u0646\u0628 \u0627\u0644\u0645\u0639\u0627\u0647\u062f\u0627\u062a \u0648\u0645\u062a\u0627\u0639\u0628 \u0627\u0644\u062e\u0627\u0631\u062c'};
const SUB=[
 ['Industrial','\u0635\u0646\u0627\u0639\u064a'],
 ['Diplomatic','\u062f\u0628\u0644\u0648\u0645\u0627\u0633\u064a'],
 ['Scientific','\u0639\u0644\u0645\u064a'],
 ['Agrarian','\u0632\u0631\u0627\u0639\u064a'],
 ['Goal:','\u0627\u0644\u0647\u062f\u0641:'],
 ['Character:','\u0627\u0644\u0637\u0627\u0628\u0639:'],
 ['Army (estimate): about','\u0627\u0644\u062c\u064a\u0634 (\u062a\u0642\u062f\u064a\u0631): \u0646\u062d\u0648'],
 ['Nuclear: Yes','\u0646\u0648\u0648\u064a: \u0646\u0639\u0645'],
 ['Nuclear: No','\u0646\u0648\u0648\u064a: \u0644\u0627'],
 ['Recent decisions','\u0627\u0644\u0642\u0631\u0627\u0631\u0627\u062a \u0627\u0644\u0623\u062e\u064a\u0631\u0629'],
 ['Nothing yet.','\u0644\u0627 \u0634\u064a\u0621 \u0628\u0639\u062f.'],
 ['Grow the economy','\u062a\u0646\u0645\u064a\u0629 \u0627\u0644\u0627\u0642\u062a\u0635\u0627\u062f'],
 ['Secure its borders','\u062a\u0623\u0645\u064a\u0646 \u062d\u062f\u0648\u062f\u0647\u0627'],
 ['Win regional influence','\u0643\u0633\u0628 \u0627\u0644\u0646\u0641\u0648\u0630 \u0627\u0644\u0625\u0642\u0644\u064a\u0645\u064a'],
 ['Become self-sufficient','\u062a\u062d\u0642\u064a\u0642 \u0627\u0644\u0627\u0643\u062a\u0641\u0627\u0621 \u0627\u0644\u0630\u0627\u062a\u064a'],
 ['Build a stronger army','\u0628\u0646\u0627\u0621 \u062c\u064a\u0634 \u0623\u0642\u0648\u0649']];

/* AI country log lines (plog44) shown on the relations card: "<date>: Signed a trade deal with X for iron (a shortage)." */
const cnm=function(n){try{if(/[\u0600-\u06FF]/.test(n))return n;const k=Object.keys(CD).find(function(i){return CD[i].name===n});return k?tok10('{c}',{c:k}):n}catch(e){return n}};
const rsn=function(n){try{const k=n.toLowerCase();const R=(typeof RESN9!=='undefined')?RESN9:{};const key=R[k]!==undefined?k:(Object.keys(R).find(function(x){return String(R[x]).toLowerCase()===k})||k);return tok10('{res}',{res:key})}catch(e){return n}};
const LOG=[
 [/^Started a secret nuclear program\.$/,function(){return '%s'}],
 [/^Signed a trade deal with (.+?) for (.+?) \(a shortage\)\.$/,function(m){return '%s'+cnm(m[1])+' %s'+rsn(m[2])+' (%s).'}],
 [/^Signed a non-aggression pact with (.+?)\.$/,function(m){return '%s'+cnm(m[1])+'.'}],
 [/^Signed a research contract with (.+?)\.$/,function(m){return '%s'+cnm(m[1])+'.'}],
 [/^Invested its surplus in growth\.$/,function(){return '%s'}],
 [/^Began a troop buildup near (.+?)\.$/,function(m){return '%s'+(m[1]==='you'?'%s':cnm(m[1]))+'.'}],
 [/^Gained a protection guarantee from (.+?)\.$/,function(m){return '%s'+cnm(m[1])+'.'}],
 [/^Allied with (.+?) for protection(?: against (.+?))?\.$/,function(m){return '%s'+cnm(m[1])+' %s'+(m[2]?' %s'+cnm(m[2]):'')+'.'}],
 [/^Raised defense spending because of tension with (.+?)\.$/,function(m){return '%s'+(m[1]==='you'?'%s':'%s'+cnm(m[1]))+'.'}],
 [/^At war with (.+?)\.$/,function(m){return '%s'+m[1].split(', ').map(cnm).join('\u060c ')+'.'}]];
const LOGAR=[['\\u0628\\u062f\\u0623\\u062a \\u0628\\u0631\\u0646\\u0627\\u0645\\u062c\\u064b\\u0627 \\u0646\\u0648\\u0648\\u064a\\u064b\\u0627 \\u0633\\u0631\\u064a\\u064b\\u0627.'], ['\\u0648\\u0642\\u0651\\u0639\\u062a \\u0635\\u0641\\u0642\\u0629 \\u062a\\u062c\\u0627\\u0631\\u064a\\u0629 \\u0645\\u0639 ', '\\u0645\\u0646 \\u0623\\u062c\\u0644 ', '\\u0628\\u0633\\u0628\\u0628 \\u0646\\u0642\\u0635'], ['\\u0648\\u0642\\u0651\\u0639\\u062a \\u0645\\u0639\\u0627\\u0647\\u062f\\u0629 \\u0639\\u062f\\u0645 \\u0627\\u0639\\u062a\\u062f\\u0627\\u0621 \\u0645\\u0639 '], ['\\u0648\\u0642\\u0651\\u0639\\u062a \\u0639\\u0642\\u062f \\u0623\\u0628\\u062d\\u0627\\u062b \\u0645\\u0639 '], ['\\u0627\\u0633\\u062a\\u062b\\u0645\\u0631\\u062a \\u0641\\u0627\\u0626\\u0636\\u0647\\u0627 \\u0641\\u064a \\u0627\\u0644\\u0646\\u0645\\u0648.'], ['\\u0628\\u062f\\u0623\\u062a \\u062d\\u0634\\u062f \\u0642\\u0648\\u0627\\u062a \\u0642\\u0631\\u0628 ', '\\u0645\\u0639\\u0643'], ['\\u062d\\u0635\\u0644\\u062a \\u0639\\u0644\\u0649 \\u0636\\u0645\\u0627\\u0646 \\u062d\\u0645\\u0627\\u064a\\u0629 \\u0645\\u0646 '], ['\\u062a\\u062d\\u0627\\u0644\\u0641\\u062a \\u0645\\u0639 ', '\\u0644\\u0644\\u062d\\u0645\\u0627\\u064a\\u0629', '\\u0636\\u062f '], ['\\u0631\\u0641\\u0639\\u062a \\u0627\\u0644\\u0625\\u0646\\u0641\\u0627\\u0642 \\u0627\\u0644\\u062f\\u0641\\u0627\\u0639\\u064a \\u0628\\u0633\\u0628\\u0628 \\u0627\\u0644\\u062a\\u0648\\u062a\\u0631 \\u0645\\u0639 ', '\\u0645\\u0639\\u0643'], ['\\u0641\\u064a \\u062d\\u0631\\u0628 \\u0645\\u0639 ']];
function logFix(s){const m0=/^((?:[^:\n]{1,40}: )?)(.+)$/.exec(s);if(!m0)return null;const pre=m0[1],body=m0[2];
 for(let i=0;i<LOG.length;i++){const m=LOG[i][1]&&LOG[i][0].exec(body);if(!m)continue;const P=LOGAR[i];let k=0;const out=LOG[i][1](m).replace(/%s/g,function(){return P[k++]||''});
  return pre+out}return null}
P3.arUi=X;
const LV=X;
function put(n,r){const p=n.parentNode;if(!p||!/\u2066[+\-\u2212]/.test(r)){n.nodeValue=r;return}const parts=r.split(/(\u2066[^\u2069]*\u2069)/),fr=document.createDocumentFragment();parts.forEach(function(pt){if(!pt)return;if(pt.charCodeAt(0)===0x2066&&/^\u2066[+\-\u2212]/.test(pt)){const sp=document.createElement('span');sp.setAttribute('dir','ltr');sp.setAttribute('data-sg','1');sp.style.unicodeBidi='isolate';sp.textContent=pt.slice(1,-1);fr.appendChild(sp)}else fr.appendChild(document.createTextNode(pt))});p.replaceChild(fr,n)}
function fix(t){
 const s=t.trim();if(!s||!/[A-Za-z]/.test(s))return t;
 if(X.hasOwnProperty(s)){const i=t.indexOf(s);return t.slice(0,i)+X[s]+t.slice(i+s.length)}
 /* the game's own whole-string tables win before the phrase pass below, so a bare word
    (Trader, Leader) never rewrites part of a longer string the game can translate whole
    ("Trader: Loves deals. Hates embargoes.", "Leader level 1. Coup risk 3%.") */
 try{if(window.AR4tu){const w=AR4tu(s);if(w&&w!==s&&w.trim()&&/[\u0600-\u06FF]/.test(w)){const i=t.indexOf(s);return t.slice(0,i)+w+t.slice(i+s.length)}}}catch(e){}
 let m;
 if((m=/^(\d+) \/ 100, (Hostility|Tension|Neutral|Friendship|Alliance)$/.exec(s)))return m[1]+' / 100\u060c '+LV[m[2]];
 if((m=/^(.*?\d+%)\s*\u00b7\s*(?:(\d+) to go|done)$/.exec(s)))return m[1]+' \u00b7 '+(m[2]?'\u0645\u062a\u0628\u0642\u0651\u064d '+m[2]:'\u0627\u0643\u062a\u0645\u0644');
 if((m=/^Slow drift toward the natural level \((loss|gain)\)$/.exec(s)))return X['Slow drift toward the natural level']+' ('+(m[1]==='loss'?'\u062e\u0633\u0627\u0631\u0629':'\u0645\u0643\u0633\u0628')+')';
 /* Treasurer monthly report (core10 mail body, stored English): "Power: N made, M used (short). Mood: ..." split over three text nodes */
 const I=function(v){return '\u2066'+v+'\u2069'};
 if((m=/^Power: (\d+) made, (\d+) used \($/.exec(s)))return '\u0627\u0644\u0637\u0627\u0642\u0629: \u0627\u0644\u0645\u0646\u062a\u064e\u062c '+I(m[1])+'\u060c \u0627\u0644\u0645\u0633\u062a\u062e\u062f\u064e\u0645 '+I(m[2])+' (';
 if((m=/^\)\. Mood: (\d+)%\. Tax rate: (\d+)\.$/.exec(s)))return '). \u0627\u0644\u0645\u0632\u0627\u062c: '+I(m[1]+'%')+'. \u0627\u0644\u0636\u0631\u064a\u0628\u0629: '+I(m[2])+'.';
 if((m=/^Short of: (.+)\.$/.exec(s))){const R=(typeof RESN9!=='undefined')?RESN9:{};const names=m[1].split(', ').map(function(n){const k=Object.keys(R).find(function(x){return R[x]===n})||n;try{return tok10('{res}',{res:k})}catch(e){return n}});return '\u064a\u0646\u0642\u0635\u0643: '+names.join('\u060c ')+'.'}
 if((m=/^(\d+) to go$/.exec(s)))return '\u0645\u062a\u0628\u0642\u0651\u064d '+m[1];
 {const lg=logFix(s.length?t.trim():'');if(lg!==null)return t.replace(s,lg)}
 /* phrases inside a longer text node (the country card: "Aggressive (Pressures and expands)", "Goal: ...") */
 let o=t,ch=false;
 Object.keys(X).filter(function(k){return (k.length>=7||/^(Trader|Cautious|Aggressive|Opportunist|Isolationist)$/.test(k))&&k!=='Relations with you:'&&k!=='Slow drift toward the natural level'}).sort(function(a,b){return b.length-a.length}).concat(SUB.map(function(x){return x[0]})).forEach(function(k){if(o.indexOf(k)>=0&&!/^(Why|Neutral|Tension|Hostile|Cautious|Alliance|Friendship|Hostility)$/.test(k)){const v=X.hasOwnProperty(k)?X[k]:SUB.find(function(x){return x[0]===k})[1];o=o.split(k).join(v);ch=true}});
 return ch?o:t}
P3.arUiFix=fix;
function pass(root){if(!ar()||!root)return;try{const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);const a=[];let n;while(n=w.nextNode())a.push(n);
 a.forEach(function(n){const v=n.nodeValue;if(!v||!/[A-Za-z]/.test(v))return;const r=fix(v);if(r!==v)put(n,r)})}catch(e){}}
P3.arUiPass=pass;
try{const mo=new MutationObserver(function(ms){if(!ar())return;ms.forEach(function(m){if(m.type==='characterData'){const v=m.target.nodeValue,r=v&&/[A-Za-z]/.test(v)?fix(v):v;if(r!==v)put(m.target,r)}else m.addedNodes.forEach(function(n){if(n.nodeType===3){const v=n.nodeValue,r=fix(v);if(r!==v)put(n,r)}else if(n.nodeType===1)pass(n)})})});
 mo.observe(document.body,{childList:true,subtree:true,characterData:true})}catch(e){}
const _l=window.lang22;if(typeof _l==='function')window.lang22=function(){const r=_l.apply(this,arguments);try{pass(document.body)}catch(e){}return r};

if(/^#p3t88/.test(location.hash)){setTimeout(async function(){const out={err:[]};const sl=function(ms){return new Promise(function(r){setTimeout(r,ms)})};
 try{P3.testGame('DZA');closeModal();
  const strings=Object.keys(X).concat(SUB.map(function(x){return x[0]}));out.strings=strings.length;
  /* A: every fixed string, bare, in both languages */
  const box=document.createElement('div');box.id='t88';document.body.appendChild(box);
  const mkbox=function(){box.innerHTML='';const nodes=strings.concat(['52 / 100, Neutral','12 / 100, Tension','70% \u00b7 54 to go','100% \u00b7 done','5 to go','Power: 90 made, 95 used (','). Mood: 55%. Tax rate: 20.','Short of: iron, wood.']).map(function(s){const e=document.createElement('span');e.textContent=s;box.appendChild(e);return[s,e]});return nodes};
  PREF22.lang='en';try{lang22()}catch(e){};let nodes=mkbox();await sl(50);
  nodes.forEach(function(x){if(x[1].textContent!==x[0])out.err.push('english changed: '+x[0])});
  PREF22.lang='ar';try{lang22()}catch(e){};try{AR4apply()}catch(e){};nodes=mkbox();await sl(80);
  const bad=[];nodes.forEach(function(x){const t=x[1].textContent;if(/[A-Za-z]{3,}/.test(t))bad.push(x[0]+' -> '+t)});
  if(bad.length)out.err.push('bare latin: '+bad.slice(0,4).join(' | '));
  /* B: real surfaces in Arabic: stance + personality on every country sheet, relation card tabs, victory */
  const surf={};const rd=function(tag,root){const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),a=[];let n;while(n=w.nextNode()){let t=n.nodeValue;const r=(t.trim()&&window.AR4tu&&AR4tu(t.trim()))||P3.arUiFix(t);a.push(r||t)}
   const full=a.join(' ');const lat=full.replace(/[\u0600-\u06FF]+/g,' ').replace(/\b[A-Z][A-Z0-9]{1,}\b/g,'').match(/[A-Za-z]{3,}/g)||[];(surf[tag]=surf[tag]||[]).push.apply(surf[tag],lat.map(function(w){const k=full.indexOf(w);return w+'@'+full.slice(Math.max(0,k-25),k+25).replace(/\s+/g,' ')}))};
  const isos=Object.keys(CD).filter(function(i){return i!==MY&&CD[i].m}).slice(0,40);
  for(const i of isos){openSheet(i,3);await sl(30);const d=[].slice.call(document.querySelectorAll('.dlg')).pop();if(d)rd('sheet',d);closeModal()}
  for(const i of isos.slice(0,12)){openSheet(i,0);await sl(30);const d=[].slice.call(document.querySelectorAll('.dlg')).pop();if(d)rd('diplo',d);closeModal()}
  S.mm10='rel';for(const i of isos.slice(0,12)){try{modeCard11(i);await sl(30);const d=[].slice.call(document.querySelectorAll('.dlg,#mc11,.mcard')).pop();if(d)rd('relcard',d)}catch(e){}}
  {const t=isos[1],N=CD[t].name,L=['Allied with '+N+' for protection.','Allied with '+N+' for protection against '+N+'.','Began a troop buildup near '+N+'.','Began a troop buildup near you.','Gained a protection guarantee from '+N+'.','Raised defense spending because of tension with you.','Raised defense spending because of tension with '+N+'.','Signed a non-aggression pact with '+N+'.','Signed a trade deal with '+N+' for iron (a shortage).','Signed a research contract with '+N+'.','Invested its surplus in growth.','Started a secret nuclear program.'];
   L.forEach(function(x){plog44(t,x)});S.mm10='rel';modeCard11(t);await sl(120);const d=document.querySelector('.itext');if(d)rd('plog44',d);out.plogLines=L.length}
  openVictory();await sl(100);{const d=[].slice.call(document.querySelectorAll('.dlg')).pop();if(d)rd('victory',d)}closeModal();
  out.surfaces=Object.keys(surf).map(function(k){return k+':'+surf[k].length});
  Object.keys(surf).forEach(function(k){if(surf[k].length)out.err.push(k+' latin: '+Array.from(new Set(surf[k])).slice(0,6).join(','))});
 }catch(e){out.err.push('x '+e.message)}
 P3.report('P3T88',out)},3000)}
})();
