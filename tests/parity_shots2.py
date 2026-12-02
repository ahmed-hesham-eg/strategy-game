import sys, time, json, base64
sys.path.insert(0,'/downloads/repo/tests')
from cdp import B
b=B(844,390,1)
def shot(n):
    r=b.cmd('Page.captureScreenshot',format='png');open('/downloads/pg/shots/par/%s.png'%n,'wb').write(base64.b64decode(r['data']))
CL="(()=>{try{closeModal()}catch(e){}try{closeModal()}catch(e){}return 1})()"
STEPS=[
('01_attack',"openAttack('JOR')"),
('02_army',"openArmy()"),
('03_dossier_foreign',"openSheet('ITA',0)"),
('04_research_pick',"openResearch()"),
('05_build_dialog',"openBuildModal(BLD.find(x=>x.cat!=='p').id)"),
('06_research_tree_eco',"openBranch('eco')"),
('07_embassy_build',"openBuildModal('embassy')"),
('08_build_list',"openBuild()"),
('09_sheet_p1',"openSheet('ITA',1)"),
('10_research_tree_dip',"openBranch('dip')"),
('11_train',"openTrain(UNITS[0].id)"),
('12_sheet_p2',"openSheet('ITA',2)"),
('13_rank',"openRank29()"),
('14_trade',"openTrade()"),
('15_sheet_p3',"openSheet('ITA',3)"),
('17_research_tree_war',"openBranch('war')"),
('19_missions',"openQuests()"),
('20_mil_hub',"openMil()"),
('21_sheet_p4',"openSheet('ITA',4)"),
('24_might_info',"incomeTip22()"),
('25_pop_info',"popRules()"),
('26_news',"openNews()"),
('27_save',"openLoad50('save')"),
('28_load',"openLoad50('load')"),
('29_settings',"openSet22()"),
('30_war',"openWar18()"),
('31_war47',"openWar47()"),
('32_state_affairs',"openNation()"),
('33_cabinet',"openCabinet16()"),
('34_leader',"openLeader26('ITA')"),
('35_encyclopedia',"openHelp17()"),
('36_chronicle',"openChron9()"),
('37_menu',"openMenu()"),
('38_pol',"openPol410()"),
]
try:
    b.go('file:///downloads/repo/index.html',wait=6)
    shot('00_start_screen')
    b.ev("(()=>{const st=document.querySelector('#start');if(st){st.classList.add('gone');st.style.display='none'}return 1})()")
    b.ev("(()=>{P3.testGame('EGY');S.speed=0;try{P3TUT.skip()}catch(e){}try{closeModal()}catch(e){}return 1})()")
    time.sleep(1.2)
    out={}
    for n,js in [x for x in STEPS if x[0] in ('01_attack','26_news','30_war','13_rank','32_state_affairs')]:
        b.ev(CL)
        r=b.ev("(()=>{try{%s;return 'ok'}catch(e){return 'ERR '+e}})()"%js)
        time.sleep(0.45)
        t=b.ev("(()=>{const m=[...document.querySelectorAll('.mdl,.dlg')].pop();return m?((m.querySelector('.bn span,.bn')||{}).textContent||'?').slice(0,40):'(none)'})()")
        shot(n);out[n]=[r,t];print(n,r,t)
    # letters
    b.ev(CL)
    b.ev("(()=>{try{const A=lt22();for(const t of ['offer','warning','ultimatum']){A.pend=null;A.cd={};ltSend22('ITA',t,{amount:50000,cause:'You embargoed their goods',line:'x'})}A.pend=null;S.mtab11='dip';openMail('ITA')}catch(e){}return 1})()")
    time.sleep(0.6);shot('40_inbox_letters')
    b.ev(CL)
    b.ev("(()=>{try{const A=lt22();A.pend=null;A.cd={};ltSend22('ITA','request',{amount:50000,cause:'x',line:'y'});A.pend.seen=null;S.mtab11='dip';openMail('ITA')}catch(e){}return 1})()")
    time.sleep(0.6);shot('41_letter_choice_card')
    json.dump(out,open('/downloads/pg/shots/par/steps.json','w'),indent=1)
finally:
    b.close()
