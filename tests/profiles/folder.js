// Choosing the export folder in the desktop app. node folder.js <scratch folder>. The system dialog is answered through the main process inspector.
const {chromium}=require(process.env.PW),fs=require('fs'),path=require('path'),{spawn}=require('child_process');
const S=process.argv[2],W=path.join(S,'foldertest'),HOME=path.join(W,'Other Person'),UD=path.join(W,'ud'),ALT=path.join(W,'Games','rl','.runelite','character-exporter');
let fails=0;const ok=(c,m,x)=>{if(!c)fails++;console.log((c?'ok   ':'FAIL ')+m+(x===undefined?'':'  '+JSON.stringify(x)))};
const until=async(f,m,t=30000)=>{const e=Date.now()+t;while(Date.now()<e){try{const v=await f();if(v)return v}catch(x){}await new Promise(r=>setTimeout(r,120))}throw Error('timed out: '+m)};
const mk=(d,n,id)=>{fs.mkdirSync(path.join(d,n),{recursive:true});fs.writeFileSync(path.join(d,n,'character.json'),JSON.stringify({exported_at:'2026-12-01T10:00:00Z',account_name:n,stats:{Attack:{real_level:70}}}));fs.writeFileSync(path.join(d,n,'bank.json'),JSON.stringify({exported_at:'2026-12-01T10:00:00Z',kind:'bank',items:[{slot:0,id,quantity:1,name:'x'}]}))};
fs.rmSync(W,{recursive:true,force:true});fs.mkdirSync(HOME,{recursive:true});fs.mkdirSync(path.join(W,'Empty'));mk(ALT,'Alt One',4587);
let app,b,p;const errs=[];
async function start(){const env=Object.assign({},process.env,{USERPROFILE:HOME});delete env.ELECTRON_RUN_AS_NODE;
 app=spawn(path.join(S,'testapp','OSRS DPS Calculator.exe'),['--inspect=9378','--remote-debugging-port=9379','--user-data-dir='+UD],{env,stdio:'ignore'});
 b=await until(()=>chromium.connectOverCDP('http://127.0.0.1:9379'),'start');p=await until(()=>b.contexts()[0].pages().find(x=>x.url().startsWith('app://')),'window');p.on('pageerror',e=>errs.push(e.message));await until(()=>p.locator('.tile,iframe').count(),'page')}
async function stop(){const gone=new Promise(r=>app.once('exit',r));await p.evaluate(()=>window.close()).catch(()=>{});const t=setTimeout(()=>app.kill(),6000);await gone;clearTimeout(t)}
async function answer(r){const u=await until(async()=>(await(await fetch('http://127.0.0.1:9378/json')).json())[0].webSocketDebuggerUrl,'inspector');const ws=new WebSocket(u);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});
 const v=await new Promise(res=>{ws.onmessage=m=>res(JSON.parse(m.data));ws.send(JSON.stringify({id:1,method:'Runtime.evaluate',params:{expression:'process.mainModule.require("electron").dialog.showOpenDialog=async()=>('+JSON.stringify(r)+');1'}}))});ws.close();if(v.result.exceptionDetails||v.result.result.value!==1)throw Error('stub '+JSON.stringify(v))}
const path_=()=>p.locator('#cpath').textContent(),msg=async(re,m)=>until(async()=>re.test(await p.locator('#dlg').innerText()),m);
(async()=>{try{await start();
 const STD=path.join(HOME,'.runelite','character-exporter');
 await p.locator('#syncstate').click();ok(!(await p.locator('#cpick').isVisible()),'folder choice is folded away');await p.locator('#charloc summary').click();await until(async()=>(await path_())===STD,'normal path');ok(true,"normal place is the logged-in person's own home folder",path.relative(W,STD));
 ok(!(await p.locator('#cnorm').isVisible())&&!(await p.locator('#charsel').isVisible()),'nothing exported yet: no picker');
 await answer({canceled:true,filePaths:[]});await p.locator('#cpick').click();await p.waitForTimeout(300);ok((await path_())===STD,'cancel changes nothing');
 await answer({canceled:false,filePaths:[path.join(W,'Empty')]});await p.locator('#cpick').click();await msg(/No exported characters in that folder/,'empty');ok((await path_())===STD&&!fs.existsSync(path.join(UD,'export-folder.json')),'a folder without exports is refused');
 for(const[n,d]of[['character-exporter',ALT],['.runelite',path.dirname(ALT)],['the folder above .runelite',path.join(W,'Games','rl')],['one character folder',path.join(ALT,'Alt One')]]){await answer({canceled:false,filePaths:[d]});await p.locator('#cpick').click();await until(async()=>(await path_())===ALT,n);ok(true,'picking '+n+' works');await p.locator('#cnorm').click();await until(async()=>(await path_())===STD,'back');}
 ok(!fs.existsSync(path.join(UD,'export-folder.json')),'back to the normal folder forgets the choice');
 await answer({canceled:false,filePaths:[ALT]});await p.locator('#cpick').click();await msg(/Found Alt One/,'found');await until(async()=>(await p.evaluate(()=>localStorage.getItem('dps-bank'))||'').includes('Dragon scimitar'),'bank');
 ok((await p.locator('#charsel').inputValue())==='Alt One','character and bank load from the chosen folder');await p.screenshot({path:S+'/out/folder.png'});
 await stop();await start();await until(async()=>(await p.locator('#charsel').inputValue())==='Alt One','restart');await p.locator('#syncstate').click();ok(!(await p.locator('#cpick').isVisible()),'folder choice is folded away');await p.locator('#charloc summary').click();await until(async()=>(await path_())===ALT,'kept');ok(true,'remembered after a restart');
 mk(STD,'Main One',4151);await p.locator('#cnorm').click();await until(async()=>(await p.locator('#charsel').inputValue())==='Main One','std');await until(async()=>(await p.evaluate(()=>localStorage.getItem('dps-bank'))||'').includes('Abyssal whip'),'std bank');ok(!(await p.evaluate(()=>localStorage.getItem('dps-bank'))).includes('Dragon scimitar'),'normal folder brings its own character and bank');
 ok(!errs.length,'no page errors',errs)}catch(e){ok(false,e.message)}
 try{await stop()}catch(e){app&&app.kill()}console.log(fails?fails+' FAILED':'ALL PASS');process.exit(fails?1:0)})();
