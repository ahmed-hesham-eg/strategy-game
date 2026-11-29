/* Phase 4 content: cabinet posts, factions, laws. Add an entry here to add a law or faction. */
const CABINET=[{k:'def',n:'Defence',eff:'Army strength and readiness'},{k:'fin',n:'Finance',eff:'Tax income'},{k:'for',n:'Foreign Affairs',eff:'Relations and trade terms'},{k:'int',n:'Interior',eff:'Order and coup resistance'},{k:'hea',n:'Health',eff:'Population mood'},{k:'edu',n:'Education',eff:'Research and long-term mood'}];
const FACTIONS=[{k:'mil',n:'Armed forces',likes:'A strong army, order, conscription',dem:'Raise the defence budget'},{k:'biz',n:'Business owners',likes:'Low taxes, privatization, open trade',dem:'Lower taxes'},{k:'wrk',n:'Workers',likes:'Jobs, healthcare, subsidies',dem:'Create jobs and cut unemployment'},{k:'rel',n:'Religious leaders',likes:'Stable order, education, restrained media',dem:'Limit corrosive media'}];
const LAWS=[{k:'consc',n:'Conscription',lvl:1,d:'Compulsory service. Larger army, lower mood.',appr:-2,mil:12,biz:-4,wrk:-5,coin:-.01},
{k:'subs',n:'Food and fuel subsidies',lvl:2,d:'Cheaper basics. Higher mood, costs the treasury.',appr:3,wrk:6,biz:-3,coin:-.05},
{k:'priv',n:'Privatization',lvl:3,d:'Sell state firms. Income now, anger among workers.',appr:-1,biz:8,wrk:-8,coin:.06},
{k:'immi',n:'Open immigration',lvl:4,d:'Population grows. Some voters object.',appr:-1,wrk:-3,biz:4,rel:-3,pop:.0004},
{k:'heal',n:'Universal healthcare',lvl:5,d:'Healthier people. High cost.',appr:4,wrk:6,biz:-3,coin:-.07},
{k:'educ',n:'Free education',lvl:6,d:'Long-term mood and skills. High cost.',appr:2,rel:2,wrk:3,coin:-.05},
{k:'secu',n:'Security law',lvl:7,d:'More police powers. Lower coup risk, less media freedom.',appr:-2,mil:4,rel:3,wrk:-3,coup:-.4,media:-25}];
