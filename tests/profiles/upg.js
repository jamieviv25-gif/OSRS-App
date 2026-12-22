// Upgrade path: boss picker. node upg.js <hub url> <character export folder> <png folder>
const {chromium}=require(process.env.PW),fs=require('fs');const [,,url,EX,PNG]=process.argv;
const rows=f=>{try{return JSON.parse(fs.readFileSync(EX+'/'+f+'.json')).items.filter(i=>i.quantity>0).map(i=>[i.id,i.name,i.quantity])}catch(e){return []}};
let fails=0;const ok=(c,m,x)=>{if(!c)fails++;console.log((c?'ok   ':'FAIL ')+m+(x===undefined?'':'  '+JSON.stringify(x)))};
(async()=>{const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--no-sandbox']});const p=await b.newPage({viewport:{width:1400,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto(url);await p.locator('#tabs button').first().waitFor();
 const bank=[...rows('bank'),...rows('equipment'),...rows('inventory')];ok(bank.length>100,'bank read',bank.length);
 await p.evaluate(async r=>{const c=await HUB.calc();c.setBankItems(r)},bank);
 await p.locator('[data-tab=upg]').click();let f;for(let i=0;i<100&&!f;i++){f=p.frames().find(x=>/upgrades/.test(x.url()));await p.waitForTimeout(100)}
 await f.locator('.up-b').first().waitFor();const cnt=()=>f.locator('#u-cnt').textContent();const on=()=>f.locator('#u-rt input:checked').count();
 const idle=t=>f.waitForFunction(()=>![...document.querySelectorAll('.up-b')].some(d=>d.querySelector('input').checked&&d.querySelector('.kt').textContent==='…'),null,{timeout:t||300000});
 ok(await on()===15,'the usual 15 are ticked first',await cnt());ok(await f.locator('#u-boost').count()===0&&!/Boosts you use/.test(await f.locator('body').innerText()),'boosts are gone');
 const all=await f.locator('.up-b').count();console.log('bosses listed',all);
 const miss=await f.evaluate(()=>{const R=E('RAIDS'),g=Object.values(GROUPS).flatMap(x=>x[0]),l=new Set(allBosses().flatMap(s=>s[1]));return [...E('MG').keys()].filter(n=>E('gBoss')(n)&&!l.has(n)&&!E('RAIDOF')[n]&&!g.includes(n)).concat(Object.keys(R).filter(n=>!l.has(n)))});ok(miss.every(n=>/Hunllef/.test(n)),'every calculator boss is here except the Gauntlet',miss);
 await idle();const k15=await f.evaluate(()=>Object.fromEntries(ROUT().map(r=>[r.n,KT[r.n]])));console.log(JSON.stringify(k15));
 await p.screenshot({path:PNG+'/upg1.png'});
 const run=async t=>{const s=Date.now();await f.locator('#u-run').click();await f.waitForFunction(()=>!running(),null,{timeout:t});return Math.round((Date.now()-s)/1000)};
 let s=await run(900000);console.log('run with 15:',s+'s',await f.locator('#u-st').textContent());const path=()=>f.locator('#u-path .up-step b').allTextContents();const p15=await path();ok(p15.length>0,'path with 15',p15);
 // untick, search, tick
 await f.locator('[data-pick="Vorkath"]').uncheck();ok(await on()===14&&/Something changed/.test(await f.locator('#u-st').textContent()),'untick Vorkath',await cnt());
 await f.locator('#u-bq').fill('dharok');ok((await f.locator('.up-b').count())===1&&await f.locator('[data-pick="Barrows"]').count()===1,'search finds Barrows by brother');
 await f.locator('#u-all').click();ok(/^15 of/.test(await cnt()),'select shown only adds what is shown',await cnt());await f.locator('#u-bq').fill('');
 await f.locator('#u-none').click();ok(await on()===0,'clear all');await f.locator('#u-run').click();ok(/at least one boss/.test(await f.locator('#u-st').textContent()),'nothing ticked is explained');
 await f.locator('[data-pick="Kraken"]').check();await idle();s=await run(600000);ok(/against 1 boss\./.test(await f.locator('#u-st').textContent()),'one boss only: '+s+'s',await path());
 const only=await f.evaluate(()=>RES.every(r=>r.res.length===1&&r.res[0].n==='Kraken'));ok(only,'results only use ticked bosses');
 // a change while running stops it
 await f.locator('[data-pick="Cerberus"]').check();await f.locator('#u-run').click();await p.waitForTimeout(400);await f.locator('[data-pick="Vorkath"]').check();ok(/Stopped because/.test(await f.locator('#u-st').textContent())&&!(await f.evaluate(()=>running())),'changing bosses stops a run');
 // calculator boosts are used, and a change there is noticed
 await idle();const t0=await f.evaluate(()=>KT.Vorkath);await p.locator('[data-tab=calc]').click();await p.waitForTimeout(400);await p.evaluate(async()=>{const c=await HUB.calc();c.raw.S.pot={melee:0,ranged:0,magic:0};c.raw.paint()});await p.locator('[data-tab=upg]').click();await p.waitForTimeout(500);await idle();const t1=await f.evaluate(()=>KT.Vorkath);ok(t1>t0*1.02,'potions come from the calculator',[t0,t1]);
 await p.evaluate(async()=>{const c=await HUB.calc();c.raw.S.pot={melee:2,ranged:1,magic:1}});
 // Calc button
 await f.locator('.up-b[data-b="Cerberus"] .go').click();await p.waitForFunction(()=>true);await p.waitForTimeout(4000);ok(await p.evaluate(async()=>{const c=await HUB.calc();return c.raw.S.monName==='Cerberus'&&c.raw.S.style==='melee'}),'Calc opens the boss on its best style');
 await p.locator('[data-tab=upg]').click();
 // remembered
 await p.reload();await p.locator('[data-tab=upg]').click();f=null;for(let i=0;i<100&&!f;i++){f=p.frames().find(x=>/upgrades/.test(x.url()));await p.waitForTimeout(100)}await f.locator('.up-b').first().waitFor();ok(/^3 of/.test(await cnt()),'choices are remembered',await cnt());
 // everything
 await f.locator('#u-all').click();ok(await on()===all,'select all',await cnt());let a=Date.now();await idle(900000);console.log('kill times for all:',Math.round((Date.now()-a)/1000)+'s');
 console.log(JSON.stringify(await f.evaluate(()=>Object.fromEntries(Object.entries(KT).map(([k,v])=>[k,v>CANT?'cant':v&&fmtT(v)])))));
 await p.screenshot({path:PNG+'/upg2.png'});
 if(process.argv[5]==='all'){s=await run(3000000);console.log('run with all:',s+'s',await f.locator('#u-st').textContent());console.log(await path());ok(await f.evaluate(()=>{const s=LS.get('res',null);return !!s&&s.BASE.length===BASE.length&&!STALE}),'saved',await f.evaluate(()=>localStorage.getItem('iup:res').length));await p.screenshot({path:PNG+'/upg3.png'})}
 ok(!errs.length,'no page errors',errs);await b.close();console.log(fails?fails+' FAILED':'ALL PASS');process.exit(fails?1:0)})().catch(e=>{console.log('FAILED',e.message);process.exit(2)});
