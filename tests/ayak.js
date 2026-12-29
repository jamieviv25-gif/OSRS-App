// Eye of Ayak drain: the damage box, the summary line, Max drain, and the spec planner. node ayak.js [screenshot path]
const {open}=require('./lib');let fails=0;(async()=>{const {b,p,errs}=await open('http://localhost:8790/index.html');
const E=x=>p.evaluate(x=>__E(x),x),ok=(c,m)=>{console.log((c?'✓ ':'✗ ')+m);if(!c)fails++},sum=()=>p.textContent('#dr-sum'),set=async v=>{const i=p.locator('#dr input[data-dr=ayak]');await i.fill(String(v));await i.dispatchEvent('change');await p.waitForTimeout(60)};
await E('pickMon("Corporeal Beast");S.gear={weapon:"Tumeken\'s shadow (Charged)"};setStyle("magic");paint()');
ok(await p.isVisible('#dr input[data-dr=ayak]'),'box is shown');ok(await p.locator('#dr .drr:has(input[data-dr=ayak]) .oi').innerHTML()!=='','has its picture');
const a0=await E('R.hc');await set(40);ok((await sum()).includes('150 → 110'),'custom damage 40: '+await sum());const a1=await E('R.hc');ok(a1>a0,'accuracy '+a0.toFixed(4)+' → '+a1.toFixed(4));
await set(999);ok((await sum()).includes('150 → 0'),'stops at 0');
await p.click('#dr-max');ok(await E('S.drMax&&S.dr.ayak===999'),'Max drain keeps it');await set(25);ok(await E('S.drMax&&S.dr.ayak===25'),'can edit while Max drain is on');await p.click('#dr-max');
await set(40);if(process.argv[2]){await p.locator('section.c4').screenshot({path:process.argv[2]})}
await E('pickMon("Zulrah (Serpentine)");paint()');ok(/nothing to lower/.test(await sum()),'negative bonus: '+await sum());
await E('pickMon("Archive Guardian (Grounded)");paint()');ok(/can't lower/.test(await sum()),'Archive Guardian: '+await sum());
await E('pickMon("Verzik Vitur (Normal mode, Phase 3)");paint()');console.log('  Verzik: '+await sum());
await p.click('#dr-reset');ok(await E('!S.dr.ayak'),'reset clears it');
for(const n of ["Corporeal Beast","Yama (Normal)","General Graardor"]){await E('pickMon('+JSON.stringify(n)+');S.dr={};paint()');const pl=await E('specPlans("all").plans.map(p=>[p.name,+p.t.toFixed(1),p.kind])');console.log('  '+n+': '+JSON.stringify(pl.slice(0,4)),JSON.stringify(pl.filter(x=>/Ayak/.test(x[0])).slice(0,5)));ok(pl.some(x=>/^2× Eye of Ayak$/.test(x[0])&&x[2]==='dr'),'planner ranks the drain')}
console.log('page errors:',errs.length?errs:'none');await b.close();process.exit(fails||errs.length?1:0)})().catch(e=>{console.log(e);process.exit(1)});
