// Potion buttons: every potion shows on every tab and can be picked any time. node potions.js [screenshot path]
const {open}=require('./lib');let fails=0;(async()=>{const {b,p,errs}=await open('http://localhost:8790/index.html');
const E=x=>p.evaluate(x=>__E(x),x),ok=(c,m)=>{console.log((c?'✓ ':'✗ ')+m);if(!c)fails++};
const names=()=>p.$$eval('#pot .ob',l=>l.map(x=>x.getAttribute('aria-label'))),on=()=>p.$$eval('#pot .ob[aria-pressed=true]',l=>l.map(x=>x.getAttribute('aria-label')).join()),
 click=t=>p.locator(`#pot .ob[aria-label="${t}"]`).click({timeout:2000}).then(()=>true,()=>false);
const ALL='None,Attack + strength potion,Super combat potion,Divine super combat potion,Ranging / divine ranging,Magic potion,Imbued heart,Saturated heart,Overload (+),Smelling salts';
await E('pickMon("General Graardor");S.gearBy={};S.pot={melee:0,ranged:0,magic:0};paint()');
const W={melee:'{weapon:"Abyssal whip"}',ranged:'{weapon:"Twisted bow",ammo:"Dragon arrow (unp)"}',magic:'{weapon:"Tumeken\'s shadow"}'};
const OWN={melee:'Super combat potion',ranged:'Ranging / divine ranging',magic:'Saturated heart'};
for(const st in W){await E(`setStyle("${st}");S.gear=${W[st]};S.pot={melee:0,ranged:0,magic:0};paint()`);
 ok((await names()).join()===ALL,st+' tab shows every potion');
 ok(await p.$$eval('#pot img',l=>l.every(i=>i.complete&&i.naturalWidth>0)),st+': pictures load');
 const m0=await E('R.max');for(const t of Object.values(OWN))ok(await click(t),st+': can pick '+t);
 ok(await on()===['Super combat potion','Ranging / divine ranging','Saturated heart'].join(),st+': all three stay on together: '+await on());
 const m1=await E('R.max');ok(m1>m0,`${st}: max ${m0} → ${m1}`);ok(await p.textContent('#pot-n')===OWN[st],st+': label names the one in use');
 if(process.argv[2])await p.locator('section.c2').screenshot({path:process.argv[2]+'-'+st+'.png'});
 await click(OWN[st]);ok(await E('R.max')===m0&&!(await on()).includes(OWN[st]),st+': clicking it again takes it off');
 await click('Overload (+)');ok(await on()==='Overload (+)'&&await E('JSON.stringify(Object.keys(POTS).map(t=>POTS[t][S.pot[t]][0]))')==='["Overload (+)","Overload (+)","Overload (+)"]',st+': overload boosts every style');
 await click('Super combat potion');ok(!(await on()).includes('Overload'),st+': another potion replaces overload: '+await on());
 await click('None');ok(await on()==='None'&&await E('R.max')===m0,st+': None clears them all')}
/* melee and divine super combat swap with each other, same boost */
await E('setStyle("melee");paint()');await click('Super combat potion');const a=await E('R.max');await click('Divine super combat potion');ok(await E('R.max')===a&&await on()==='Divine super combat potion','divine swaps with super combat, same boost');
/* saved setups store each potion's place in its style's list */
ok(await E('[2,3,4].map(i=>POTS.melee[i][0]).join()')==='Super combat potion,Overload (+),Smelling salts','old saved setups keep their potion');
/* Strength-based ranged weapon: the super combat sets its max hit */
await E('setStyle("ranged");S.gear={weapon:ITEMS.find(x=>/^Eclipse atlatl/.test(x[0]))[0],ammo:"Atlatl dart"};S.pot={melee:0,ranged:1,magic:0};paint()');
const a0=await E('R.max');await click('Super combat potion');const a1=await E('R.max');ok(a1>a0,'Eclipse atlatl with super combat: max '+a0+' → '+a1);ok(await p.textContent('#pot-n')==='Ranging / divine ranging + Super combat potion','label shows both for the atlatl');
console.log('page errors:',errs.length?errs:'none');await b.close();process.exit(fails||errs.length?1:0)})().catch(e=>{console.log(e);process.exit(1)});
