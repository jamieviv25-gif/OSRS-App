// Right-click exclude and the Excluded items window. Needs node serve.js running on 8790. node exclude.js
const {open}=require('./lib');let fails=0;(async()=>{const {b,p,errs}=await open('http://localhost:8790/index.html');
const E=x=>p.evaluate(x=>__E(x),x),note=()=>p.textContent('#load-note'),ok=(c,m)=>{if(!c)fails++;console.log(c?'ok  ':'FAIL',m)};
const names=["Twisted bow","Toxic blowpipe (Charged)","Bow of faerdhinen (c)","Dragon arrow (unp)","Masori mask (f)","Masori body (f)","Masori chaps (f)","Zaryte vambraces","Necklace of anguish","Dizana's quiver (Charged)","Scythe of vitur (Charged)","Abyssal whip","Dragon defender","Torva full helm","Torva platebody","Torva platelegs","Amulet of torture","Dragon dart (unp)","Amethyst dart (unp)","Rune arrow","Ghrazi rapier"];
await p.evaluate(n=>localStorage.setItem('dps-bank',JSON.stringify(n)),names);await p.reload();await p.waitForFunction(()=>window.__E&&__E('ITEMS.length>0&&MONL.length>0'));await p.waitForTimeout(500);
await E('S.style="ranged";pickMon("Zulrah (Serpentine)")||0;paint()');console.log(await E('S.monName'),await E('BANK.size'));
await p.click('#bank-best');await p.waitForTimeout(1500);const g0=await E('JSON.stringify(S.gear)'),d0=await p.textContent('#o-dps');console.log(g0,d0);
ok(!await p.isVisible('#eq-tab ~ .ex-open'),'no Excluded button at start');
await p.click('.sl[data-slot=weapon]',{button:'right'});ok(await p.isVisible('#ctx'),'menu');console.log(await p.textContent('#ctx'));
await p.click('#ctx [data-a=x]');console.log(await note(),await E('JSON.stringify(S.gear)'),await p.textContent('#o-dps'));
ok(!(await E('S.gear.weapon')||'').includes('Twisted'),'swapped');
const btn=p.locator('section .ex-open');ok(await btn.isVisible(),'button '+await btn.textContent());
// second: excluded survives reload
await p.click('#bank-best');await p.waitForTimeout(1500);ok(await E('S.gear.weapon')!=='Twisted bow','Best avoids it');
await p.click('#bis-btn');await p.waitForTimeout(3500);ok(!/Twisted bow/.test(await E('S.gear.weapon')),'BiS avoids it: '+await E('S.gear.weapon'));await p.click('#bis-btn');
await btn.click();await p.click('#ex-grid button');console.log(await note());
ok(await E('BANKEX.size')===0,'cleared');ok(!await btn.isVisible(),'button hidden');
// exact reversal
await p.click('#bank-best');await p.waitForTimeout(1500);const g1=await E('JSON.stringify(S.gear)');
await p.click('.sl[data-slot=head]',{button:'right'});await p.click('#ctx [data-a=x]');console.log(await note());await btn.click();await p.click('#ex-grid button');
ok(await E('gearKey(S.gear)')===await E('gearKey('+g1+')'),'put back restores set');
// picker
await p.click('.sl[data-slot=body]');await p.uncheck('#pk-own').catch(()=>{});await p.waitForTimeout(200);
await p.click('#pk-grid .it >> nth=3',{button:'right'});const t=await p.textContent('#ctx b');await p.click('#ctx [data-a=x]');ok(await p.locator('#pk-grid .it.ex').count()>=1,'dimmed in picker '+t);
await p.click('#pick .ex-open');ok(await p.isVisible('#ex-grid button'),'list over picker');await p.keyboard.press('Escape');ok(await p.isVisible('#pick')&&!await p.isVisible('#exd'),'Esc closes only the list');
await p.click('#pk-grid .it.ex >> nth=0',{button:'right'});ok(/Put back/.test(await p.textContent('#ctx')),'put back in menu');await p.keyboard.press('Escape');ok(await p.isVisible('#pick')&&!await p.$('#ctx'),'Esc closes only the menu');await p.keyboard.press('Escape');
// reload keeps
await p.reload();await p.waitForFunction(()=>window.__E&&__E('ITEMS.length>0'));await p.waitForTimeout(800);ok(await btn.isVisible(),'kept after restart '+await btn.textContent());
await btn.click();await p.click('#ex-all');ok(await E('BANKEX.size')===0,'put all back');
// other tab
await E('S.gearBy.melee={weapon:"Scythe of vitur (Charged)"};S.style="ranged";paint();exAdd("Scythe of vitur (Charged)")');console.log('melee tab now',await E('JSON.stringify(S.gearBy.melee)'),'group',await E('BANKEX.size'));await E('exDel(["Scythe of vitur (Charged)"])');ok(await E('S.gearBy.melee.weapon')==='Scythe of vitur (Charged)','other tab restored');
// blowpipe dart, 2h->1h, locks
await E('S.gear={weapon:"Toxic blowpipe (Charged)"};S.bpDart="Dragon dart";paint();exAdd("Dragon dart")');ok(await E('bpDart()[0]')==='Amethyst dart','dart falls to amethyst');
await p.click('#bank-open');await p.click('#bv-grid .it.ex');ok(await E('BANKEX.size')===0,'bank click puts back');await p.click('#bv-grid .it >> nth=0',{button:'right'});
console.log('page errors:',errs.length?errs:'none');await b.close();process.exit(fails||errs.length?1:0)})().catch(e=>{console.log(e);process.exit(1)});
