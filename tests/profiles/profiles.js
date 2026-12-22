// Character profiles end to end. node profiles.js <scratch folder> : real app build in a test copy (own data folder, fake home), then the web hub.
const {chromium}=require(process.env.PW),fs=require('fs'),path=require('path'),{spawn}=require('child_process');
const S=process.argv[2],HOME=path.join(S,'fakehome'),EX=path.join(HOME,'.runelite','character-exporter');
let fails=0;const ok=(c,m,x)=>{if(!c)fails++;console.log((c?'ok   ':'FAIL ')+m+(x===undefined?'':'  ['+JSON.stringify(x)+']'))};
const wr=(n,f,o)=>{fs.mkdirSync(path.join(EX,n),{recursive:true});fs.writeFileSync(path.join(EX,n,f+'.json'),JSON.stringify(o))};
const J=f=>JSON.parse(fs.readFileSync(f));const FL=path.join(S,'fixture','TestPlayer');
const bank=items=>({exported_at:new Date().toISOString(),kind:'bank',item_count:items.length,items:items.map((i,n)=>({slot:n,id:i[0],quantity:i[2],name:i[1]}))});
const T=J(path.join(S,'new/app/tasks.json'));
fs.rmSync(HOME,{recursive:true,force:true});fs.rmSync(path.join(S,'udata'),{recursive:true,force:true});fs.mkdirSync(EX,{recursive:true});
fs.cpSync(FL,path.join(EX,'TestPlayer'),{recursive:true});fs.rmSync(path.join(EX,'TestPlayer','bank.json'),{force:true});
const B1=[[4151,'Abyssal whip',0],[20997,'Twisted bow',1],[2434,'Prayer potion(4)',4151],[11802,'Armadyl godsword',1]]; // whip is only a placeholder
const st={};for(const k of['Attack','Strength','Defence','Ranged','Magic','Prayer','Hitpoints','Slayer'])st[k]={real_level:k==='Attack'?75:70,boosted_level:99,experience:1};
wr('Test Iron','character',{exported_at:'2026-12-01T10:00:00+10:00',account_name:'Test Iron',stats:st});
wr('Test Iron','bank',bank([[4587,'Dragon scimitar',1]]));
wr('Test Iron','combat_achievements',{exported_at:'2026-12-01T10:00:00+10:00',tiers:{easy:{tasks:[{id:1,name:'Barrows Novice',complete:false},{id:0,name:'Noxious Foe',complete:true}]}}});
wr('Test Iron','quests',{quests:[{id:0,name:'Dragon Slayer II',state:'NOT_STARTED'}]});
const until=async(f,m,t=30000)=>{const e=Date.now()+t;let v;while(Date.now()<e){try{v=await f();if(v)return v}catch(x){}await new Promise(r=>setTimeout(r,150))}ok(false,'timed out: '+m);return null};
const G=(p,k)=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)||'null'),k);
(async()=>{fs.renameSync(EX,EX+'-later');
 const ca=J(path.join(FL,'combat_achievements.json')).summary.total_tasks_completed;
 const env=Object.assign({},process.env,{USERPROFILE:HOME});delete env.ELECTRON_RUN_AS_NODE;
 const app=spawn(path.join(S,'testapp','OSRS DPS Calculator.exe'),['--remote-debugging-port=9377','--user-data-dir='+path.join(S,'udata')],{env,stdio:'ignore'});
 const b=await until(()=>chromium.connectOverCDP('http://127.0.0.1:9377'),'app start');
 const p=await until(()=>b.contexts()[0].pages().find(x=>x.url().startsWith('app://calc/index')),'window');await until(()=>p.locator('.tile').count(),'tiles');ok(!(await p.locator('#charsel').isVisible())&&!(await p.locator('#charload').isVisible()),'no plugin files: header looks as before');const errs=[];p.on('pageerror',e=>errs.push(e.message));
 try{
 // an existing install: WikiSync name, pasted bank, a hand tick and a loadout
 await p.evaluate(()=>{localStorage.clear();const s=(k,v)=>localStorage.setItem(k,JSON.stringify(v));s('ca-sync',{rsn:'TestPlayer',time:'2026-12-10T00:00:00Z',done:[637,638],quests:{},levels:{}});s('ca-manual',{650:true});s('dps-bank',['Twisted bow','Fire cape']);s('dps-loadouts',[{name:'Mine',data:{style:'melee',gear:{weapon:'Abyssal whip'}}}])});
 fs.renameSync(EX+'-later',EX);await p.reload();
 const sel=p.locator('#charsel');await until(()=>sel.isVisible(),'selector');
 await until(async()=>((await G(p,'ca-sync'))||{}).src==='export'&&(await G(p,'ca-lvkey')),'export applied');
 ok((await sel.inputValue())==='TestPlayer','existing data goes to the matching character',await sel.inputValue());
 ok((await sel.locator('option').allTextContents()).join()==='TestPlayer,Test Iron','both characters listed');
 ok((await G(p,'ca-sync')).done.length===ca+2,'achievements: plugin count plus the 2 new-boss tasks from WikiSync',[(await G(p,'ca-sync')).done.length,ca]);
 {const t=(await p.locator('#tabs button').allTextContents()).join();ok(t==='Calculator,Combat achievements,Loot,Upgrade path','tab order',t)}
 {const g=(await G(p,'ca-sync')).done.filter(i=>i<637),want=J(S+'/diag.json')['ca-ws'].done.filter(i=>i<637).sort((a,b)=>a-b);ok(g.join()===want.join(),'every finished task matches the real WikiSync list',[g.length,want.length])}
 {const src=fs.readFileSync(S+'/out/src.html','utf8').match(/const plain=.*?return e\.value\};/)[0];
  const d=await p.evaluate(async src=>{const plain=new Function(src+'return plain')();const R=await(await fetch('tasks.json')).json();return R.filter(r=>/<\/?[a-z]|&#|&\w+;|\[\[|\]\]/i.test(plain(r[3])+plain(r[7]))||(!/<|&|\[\[/.test(r[3]+r[7])&&(plain(r[3])!==r[3]||plain(r[7])!==r[7]))).map(r=>r[1])},src);ok(!d.length,'no wiki markup left in any task, clean ones untouched',d);
  const hd=()=>p.locator('#fbar [aria-pressed=true]',{hasText:'Hide completed'});const was=await hd().count();if(was)await hd().click();const q=p.locator('input[type=search]').first();for(const n of['Ourg Freezer','Antifire Protection','Playing with Lasers','Showboating','Shadow dancer']){await q.fill(n);await p.waitForTimeout(300);const v=p.locator('[data-view=list]');if(await v.count())await v.click();const t=(await p.locator('.ds').allTextContents());ok(t.length>0&&!t.some(x=>/<|&#|\[\[/.test(x)),'shown cleanly: '+n,t.slice(0,2))}await q.fill('');if(was)await p.locator('#fbar button',{hasText:'Hide completed'}).click();await p.locator('[data-view=boss]').click()}
 ok((await G(p,'dps-bank')).length===2,'old pasted bank is kept until a bank export exists');
 ok(/Open your bank/.test(await p.locator('#syncstate').textContent()),'says the bank is missing',await p.locator('#syncstate').textContent());
 await p.screenshot({path:S+'/out/pc-1.png'});
 // the bank file appears while the app is open
 fs.writeFileSync(path.join(EX,'TestPlayer','bank.json'),JSON.stringify(bank(B1)));
 await until(async()=>(await G(p,'dps-bank')).includes('Armadyl godsword'),'bank picked up live');
 let bk=await G(p,'dps-bank');ok(bk.includes('Twisted bow')&&bk.includes('Infernal max cape')&&!bk.includes('Fire cape'),'bank = bank + worn, replaces the old paste',bk.length);
 ok(!bk.includes('Abyssal whip'),'placeholders and quantities are not read as items');
 // switch
 await sel.selectOption('Test Iron');await until(async()=>(await G(p,'dps-bank'))?.includes('Dragon scimitar'),'other bank');
 ok((await G(p,'dps-bank')).join()==='Dragon scimitar','Test Iron has only its own bank',await G(p,'dps-bank'));
 ok((await G(p,'ca-sync')).done.length===1&&(await p.locator('#ptsn').textContent())==='1','Test Iron has its own achievements');
 ok(!(await G(p,'ca-manual'))&&!((await G(p,'dps-loadouts'))||[]).length,'no hand ticks or loadouts carried over');
 await p.locator('[data-tab=calc]').click();const cf=()=>p.frames().find(f=>/calc\/index\.html$/.test(f.url())&&f!==p.mainFrame());
 await until(()=>cf().evaluate(()=>CAB.bankSize()===1&&document.getElementById('lv-atk').value==='75'),'calculator switched');
 ok(await cf().evaluate(()=>document.getElementById('lv-atk').value==='75'&&document.getElementById('lv-str').value==='70'),'calculator levels follow the character');
 await p.locator('[data-tab=upg]').click();await until(()=>p.frames().find(f=>/upgrades/.test(f.url())).evaluate(()=>document.querySelector('[data-lv=atk]').value==='75'),'upgrade path levels');ok(true,'upgrade path uses the character');
 // hand edits survive the next export
 await cf().evaluate(()=>{const r=CAB.raw;r.BANKALL.add('Fire cape');r.BANKALL.delete('Dragon scimitar');localStorage.setItem('dps-bank',JSON.stringify([...r.BANKALL]))});
 fs.writeFileSync(path.join(EX,'Test Iron','bank.json'),JSON.stringify(bank([[4587,'Dragon scimitar',1],[1215,'Dragon dagger',1]])));
 await until(async()=>(await G(p,'dps-bank')).some(n=>/Dragon dagger/.test(n)),'second export');bk=await G(p,'dps-bank');ok(bk.includes('Fire cape')&&!bk.includes('Dragon scimitar'),'hand edits survive the next export',bk);
 // and back, from the calculator tab, then a restart
 await p.locator('[data-tab=calc]').click();await sel.selectOption('TestPlayer');
 await until(()=>cf().evaluate(()=>CAB.bankSize()>3&&document.getElementById('lv-atk').value==='99'),'switch back inside the calculator');
 ok((await G(p,'ca-manual'))?.[650]===true&&(await G(p,'dps-loadouts')).length===1&&(await G(p,'dps-bank')).includes('Twisted bow'),'ticks, loadouts and bank come back');
 await p.reload();await until(()=>sel.isVisible(),'restart');ok((await sel.inputValue())==='TestPlayer','remembers the character after a restart');
 await p.locator('[data-tab=ca]').click();await p.screenshot({path:S+'/out/pc-2.png'});
 // gear check still runs, on this character's bank
 await p.locator('[data-sel=Vorkath]').first().click();await p.locator('.gc [data-gc]').first().click();await until(()=>p.locator('.gc .grow').count(),'gear check',60000);ok(/From your bank/.test(await p.locator('.gc').textContent()),'gear check uses the bank');
 // quick flipping must not mix characters
 for(let i=0;i<6;i++)await sel.selectOption(i%2?'TestPlayer':'Test Iron');await until(async()=>(await G(p,'ca-sync'))?.done.length===ca+2&&(await G(p,'dps-bank')).includes('Twisted bow'),'settles');
 await sel.selectOption('Test Iron');await until(async()=>(await G(p,'ca-sync'))?.done.length===1,'settles 2');bk=await G(p,'dps-bank');ok(!bk.includes('Twisted bow')&&bk.includes('Fire cape'),'fast switching keeps banks apart',bk);
 const bad=await p.evaluate(async()=>{const o=[];for(const n of['..','..\\..','TestPlayer\\..','nope'])try{await window.hubNative.character(n);o.push(n)}catch(e){}return o});ok(!bad.length,'the app only reads exporter character folders',bad);
 ok(!errs.length,'no page errors in the app',errs)
 }catch(e){ok(false,'app run stopped: '+e.message)}
 await b.close().catch(()=>{});app.kill();
 // ---------- web hubs ----------
 for(const[port,nm]of[[8793,'web hub'],[8794,'personal hub']]){
  const w=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});const q=await w.newPage({viewport:{width:1400,height:900}});const er=[];q.on('pageerror',e=>er.push(e.message));
  try{await q.goto('http://localhost:'+port+'/index.html');await until(()=>q.locator('.tile').count(),nm+' loads');
  ok(!(await q.locator('#charsel').isVisible())&&await q.locator('#charload').isVisible(),nm+': starts with a Load character button');
  {const t=(await q.locator('#tabs button').allTextContents()).join();ok(t==='Calculator,Combat achievements,Loot,Upgrade path',nm+': tab order',t)}
  await q.locator('#charload').click();await q.screenshot({path:S+'/out/'+port+'-dlg.png'});
  await q.locator('#cin-folder').setInputFiles(EX);await until(async()=>/Loaded/.test(await q.locator('#cmsg').textContent()),nm+' import');
  ok((await q.locator('#charsel option').count())===2,nm+': both characters loaded',await q.locator('#cmsg').textContent());await q.locator('#cclose').click();
  await q.locator('#charsel').selectOption('Test Iron');await until(async()=>((await G(q,'dps-bank'))||[]).includes('Dragon scimitar'),nm+' iron');
  ok((await G(q,'dps-bank')).length===2&&(await G(q,'ca-sync')).done.length===1,nm+': bank and achievements switch',await G(q,'dps-bank'));
  await q.locator('#charsel').selectOption('TestPlayer');await until(async()=>((await G(q,'dps-bank'))||[]).includes('Armadyl godsword'),nm+' testplayer');ok((await G(q,'ca-sync')).done.length===ca,nm+': switches back',(await G(q,'ca-sync')).done.length);
  {const right=(await G(q,'ca-sync')).done.join();await q.evaluate(([f,names])=>{const a=JSON.parse(localStorage.getItem('hub-chars')),c=a.TestPlayer,k=s=>s.toLowerCase().replace(/[^a-z0-9]/g,''),by=new Map(names.map(t=>[k(t[1]),t[0]])),L=Object.values(f.tiers).flatMap(t=>t.tasks);delete c.v;c.listed=L.map(x=>by.get(k(x.name)));c.done=L.filter(x=>x.complete).map(x=>by.get(k(x.name)));localStorage.setItem('hub-chars',JSON.stringify(a));const s=JSON.parse(localStorage.getItem('ca-sync'));s.done=c.done;localStorage.setItem('ca-sync',JSON.stringify(s))},[J(path.join(FL,'combat_achievements.json')),T.map(t=>[t[0],t[1]])]);
  await q.reload();await until(async()=>(await G(q,'ca-sync')).done.join()===right,nm+' repairs');ok((await G(q,'ca-sync')).done.join()===right,nm+': a character loaded with the first version is repaired')}
  await q.screenshot({path:S+'/out/'+port+'.png'});
  await q.locator('#syncstate').click();await q.locator('#clearbtn').click();ok((await q.locator('#charsel option').count())===2,nm+': forget asks first');await q.locator('#clearbtn').click();await until(async()=>(await q.locator('#charsel option').count())===1,nm+' forget');
  ok((await q.locator('#charsel').inputValue())==='Test Iron'&&(await G(q,'dps-bank')).includes('Dragon scimitar'),nm+': forgetting one leaves the other');
  ok(!er.length,nm+': no page errors',er)}catch(e){ok(false,nm+' stopped: '+e.message)}await w.close()}
 console.log(fails?fails+' FAILED':'ALL PASS');process.exit(fails?1:0)})();
