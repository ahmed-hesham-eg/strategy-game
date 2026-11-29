/* data/economy.js : EDIT HERE to change taxes, power plant facts and deposit rules. No engine code needed. */
/* Taxes: weight = share of tax income this tax brings (weights add up to 1). mood = how strongly it hurts approval. */
const TAXES10=[
 {k:'inc', n:'Income tax',    w:.40, mood:1.0, why:'Paid by workers. Raising it cuts approval the most.'},
 {k:'corp',n:'Corporate tax', w:.25, mood:.6,  why:'Paid by firms. Mild effect on mood.'},
 {k:'vat', n:'VAT',           w:.25, mood:.8,  why:'Paid on every purchase. Everyone feels it.'},
 {k:'cus', n:'Customs',       w:.10, mood:.3,  why:'Paid on imports. Small income, small effect.'}];
/* Power plants: facts shown on the info card. fuel / pollution / risk are descriptions. */
const POWER10={
 thermal:{fuel:'Oil and coal',pollution:'High',risk:'Medium: breakdowns and fires'},
 hydro:{fuel:'None (river water)',pollution:'Very low',risk:'Low: dams are costly to repair'},
 nuclear:{fuel:'Uranium',pollution:'Low air, hazardous waste',risk:'Low chance, severe if it happens'},
 alt:{fuel:'None (sun and wind)',pollution:'None',risk:'Very low; output is steady but small per unit'}};
/* Deposit rules: a building needs this deposit in your country to be built new. */
const BDEP10={derrick:'oil',iron:'iron',sawmill:'wood',gold:'gold',rubber:'rubber',rare:'rare',uranium:'uranium'};
