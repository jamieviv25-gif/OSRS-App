// Theatre of Blood: one Entry / Normal / Hard switch for the whole raid, its bosses, the raid sim and the search. node tobmode.js [screenshot path]
const {open}=require('./lib');let fails=0;(async()=>{const {b,p,errs}=await open('http://localhost:8790/index.html');
const E=x=>p.evaluate(x=>__E(x),x),ok=(c,m)=>{console.log((c?'✓ ':'✗ ')+m);if(!c)fails++},mon=()=>E('S.monName'),wait=ms=>p.waitForTimeout(ms);
const pressed=()=>p.$$eval('#mon-sub [data-tobm][aria-pressed=true]',l=>l.map(x=>x.textContent).join()),
 tap=s=>p.locator(s).first().click({timeout:2000}).then(()=>wait(60)).then(()=>true,()=>false),
 find=async q=>{await p.fill('#mon-q',q);return p.$$eval('#mon-res button span',l=>l.map(x=>x.textContent))};
await E('S.autoBest=false;S.monF="all";userPick("The Maiden of Sugadinti (Normal)");paint()');await wait(80);
ok(await pressed()==='Normal','Maiden (Normal) shows Normal');
ok(await tap('#mon-sub [data-tobm=Hard]')&&await mon()==='The Maiden of Sugadinti (Hard Mode)','Hard switches the boss: '+await mon());
for(const [r,n] of [['Pestilent Bloat','Pestilent Bloat (Hard)'],['Nylocas Vasilias','Nylocas Vasilias (Hard)'],['Sotetseg','Sotetseg (Hard)'],['Xarpus','Xarpus (Hard mode)'],['Verzik Vitur','Verzik Vitur (Hard mode, Phase 1)']]){
 await tap(`#mon-sub [data-room="${r}"]`);ok(await mon()===n&&await pressed()==='Hard',r+' stays on Hard: '+await mon())}
await tap('#mon-sub [data-dim="1"][data-v="Phase 3"]');ok(await mon()==='Verzik Vitur (Hard mode, Phase 3)','Verzik phase buttons keep the mode');
if(process.argv[2])await p.screenshot({path:process.argv[2]+'-target.png'});
await tap('#mon-sub [data-tobm=Entry]');ok(await mon()==='Verzik Vitur (Entry mode, Phase 3)','changing mode keeps the phase: '+await mon());
await tap('#mon-sub [data-tobm=Hard]');
// raid sim
const forms=()=>E('simRes.map(c=>c.form+"="+c.hp).join()'),HARD='The Maiden of Sugadinti (Hard Mode)=3500,Pestilent Bloat (Hard)=2400,Nylocas Vasilias (Hard)=2500,Sotetseg (Hard)=4000,Xarpus (Hard mode)=6000,Verzik Vitur (Hard mode, Phase 2)=3500,Verzik Vitur (Hard mode, Phase 3)=3500';
await E('S.tobParty=5;allPool=()=>new Set(["Abyssal whip","Twisted bow","Dragon arrow","Tumeken\'s shadow","Torva full helm"]);simSrc="bis"');
await tap('#mon-sub [data-sim]');ok(await forms()===HARD,'raid sim runs Hard: '+await forms());
const done=()=>p.waitForFunction(()=>__E('simRes.length&&simRes.every(c=>c.res)'),null,{timeout:60000}).then(()=>wait(60));await done();
ok(/Hard Mode/.test(await p.textContent('#sim-st')),'sim says which mode: '+(await p.textContent('#sim-st')).slice(0,110));
if(process.argv[2])await p.screenshot({path:process.argv[2]+'-sim.png'});
await tap('#sim-ch [data-tobm=Normal]');ok(/Xarpus \(Normal mode\)=5000/.test(await forms())&&/Bloat \(Normal\)=2000/.test(await forms()),'sim switch to Normal');await done();
ok(await mon()==='Verzik Vitur (Normal mode, Phase 3)'&&await pressed()==='Normal','target follows the sim switch: '+await mon());await tap('#sim-close');
// search
for(const q of ['hard tob','tob hard','hmt','tob hm','hard mode','theatre of blood hard mode','hardmode tob'])ok((await find(q)).slice(0,8).includes('Theatre of Blood: Hard Mode'),q+' → '+(await find(q)).slice(0,3).join(' | '));
ok((await find('tob')).slice(0,3).join()==='Theatre of Blood,Theatre of Blood: Entry Mode,Theatre of Blood: Hard Mode','tob lists all three modes');
ok((await find('hard verzik'))[0]==='Verzik Vitur: Hard Mode','hard verzik finds her');
await tap('#mon-res button');ok(await mon()==='Verzik Vitur (Hard mode, Phase 1)','and picks Hard: '+await mon());
await find('hmt');await tap('#mon-res button');ok(await mon()==='The Maiden of Sugadinti (Hard Mode)','hmt opens the raid on Hard: '+await mon());
await find('theatre of blood');await tap('#mon-res button');ok(await mon()==='The Maiden of Sugadinti (Normal)','the plain raid entry opens Normal: '+await mon());
ok(!(await find('hardened')).some(x=>/Theatre/.test(x))&&!(await find('zulrah')).some(x=>/Mode/.test(x)),'other searches unchanged');
console.log('page errors:',errs.length?errs:'none');console.log(fails+' failures');await b.close();process.exit(fails||errs.length?1:0)})();
