// Potion buttons: super combat and divine super combat on melee, and the Strength potion row for ranged weapons that hit with Strength. node potions.js [screenshot path]
const {open}=require('./lib');let fails=0;(async()=>{const {b,p,errs}=await open('http://localhost:8790/index.html');
const E=x=>p.evaluate(x=>__E(x),x),ok=(c,m)=>{console.log((c?'✓ ':'✗ ')+m);if(!c)fails++};
const names=id=>p.$$eval('#'+id+' .ob',l=>l.map(x=>x.title)),click=(id,t)=>p.locator(`#${id} .ob[title="${t}"]`).click({timeout:2000}).then(()=>true,()=>false);
await E('pickMon("General Graardor");S.gear={weapon:"Abyssal whip"};S.pot.melee=0;paint()');
const none=await E('R.max'),list=await names('pot');
ok(list.join()==='None,Attack + strength potion,Super combat potion,Divine super combat potion,Overload (+),Smelling salts','melee potions: '+list.join(', '));
const got={};for(const t of ['Super combat potion','Divine super combat potion']){ok(await click('pot',t),'can pick '+t);got[t]=await E('R.max');ok(got[t]>none&&await p.textContent('#pot-n')===t,t+': max '+none+' → '+got[t])}
ok(got['Super combat potion']===got['Divine super combat potion'],'both give the same boost');
ok(await p.$$eval('#pot img',l=>l.every(i=>i.complete&&i.naturalWidth>0)),'pictures load');
if(process.argv[2])await p.locator('section.c2').screenshot({path:process.argv[2]});
/* saved setups store the button's number: 2 must stay super combat, 3 overload, 4 salts */
ok(await E('[2,3,4].map(i=>POTS.melee[i][0]).join()')==='Super combat potion,Overload (+),Smelling salts','old saved setups keep their potion');
await E('setStyle("ranged");S.gear={weapon:"Twisted bow",ammo:"Dragon arrow (unp)"};paint()');ok(!await p.isVisible('#pot2'),'no Strength potion row for a bow');
await E('S.gear={weapon:ITEMS.find(x=>/^Eclipse atlatl/.test(x[0]))[0],ammo:"Atlatl dart"};S.pot.melee=0;paint()');ok(await p.isVisible('#pot2'),'Strength potion row for the Eclipse atlatl');
const a0=await E('R.max'),rp=await E('S.pot.ranged');ok(await click('pot2','Super combat potion'),'can pick super combat there');const a1=await E('R.max');ok(a1>a0,'atlatl max '+a0+' → '+a1);ok(await E('S.pot.ranged')===rp,'ranged potion left alone');
console.log('page errors:',errs.length?errs:'none');await b.close();process.exit(fails||errs.length?1:0)})().catch(e=>{console.log(e);process.exit(1)});
