import io
p = '/tmp/w/index.html'
L = open(p, encoding='utf-8').read().split('\n')

i1747 = 1747 - 1
old = L[i1747]
assert 'onclick="chDep()"' in old and 'class="dep"' in old, old[:160]

fallback = ('<div class="dep"><span>Troop deployment point: <b>\'+S.dep+\'</b></span>'
            '<div class="btn teal sm" onclick="chDep()">Change</div>'
            '<div class="btn teal sm" onclick="openTrain(\\\'tank\\\')">\'+ic(\'hammer\',16)+\'</div></div>')
new = "  h+='</div></div>'+(window.depBar50?window.depBar50():'" + fallback + "');"
L[i1747] = new

i = 6652 - 1
assert 'function depList50()' in L[i], L[i][:160]
block = [
"/* fix50: the Army window's Change control. depList50 is the list the player can actually gather at - their capital",
"   plus every captured capital - so with one point there is nothing to change. The control then renders disabled and",
"   the reason sits in the same bar, instead of a live button whose only job is to toast an excuse. The war room",
"   keeps its own markup and its own pill; nothing here touches it. */",
"function depBar50(){let n=1;try{n=depList50().length}catch(e){}",
" const why='Your capital is the only gathering point. Capture a state to add more.';",
" const one=n<2;",
" return '<div class=\"dep'+(one?' dep1':'')+'\"><span>Troop deployment point: <b>'+(S.dep||'')+'</b>'",
"  +(one?'<small class=\"depwhy\">'+why+'</small>':'')+'</span>'",
"  +(one?'<div class=\"btn teal sm depdis\" aria-disabled=\"true\" title=\"'+why+'\">Change</div>'",
"        :'<div class=\"btn teal sm\" onclick=\"chDep()\">Change</div>')",
"  +'<div class=\"btn teal sm\" onclick=\"openTrain(\\'tank\\')\">'+ic('hammer',16)+'</div></div>'}",
"window.depBar50=depBar50;window.depList50=depList50;",
"(function(){try{const s=document.createElement('style');s.id='dep71css';",
" s.textContent='html body .dep.dep1{height:auto!important;min-height:34px!important;align-items:center!important}'",
" +'html body .dep .depwhy{display:block;font-size:11px;line-height:1.25;opacity:.78;margin-top:1px}'",
" +'html body .dep .depdis{filter:grayscale(1);opacity:.55;cursor:default;pointer-events:none}';",
" document.head.appendChild(s)}catch(e){}})();",
]
L[i + 1:i + 1] = block

open(p, 'w', encoding='utf-8').write('\n'.join(L))
print('patched')
