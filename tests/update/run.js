// End-to-end test of the self-update against a local stand-in for GitHub. Works on Windows and Linux:
//   node tests/update/run.js <folder with the Electron app, exe included> [folder with old.asar and new.asar]
// The second argument is for a PC without the npm packages; "--build <folder>" makes those two files.
// Uses throwaway folders only (--user-data-dir), so an installed copy and its saved data are never touched.
const fs=require("fs"),os=require("os"),path=require("path"),zlib=require("zlib"),http=require("http"),crypto=require("crypto"),{spawn,spawnSync}=require("child_process");
process.noAsar=true;
const root=path.join(__dirname,"..",".."),runtime=path.resolve(process.argv[2]==="--build"?".":process.argv[2]),EXE="OSRS PvM Hub.exe",win=process.platform==="win32";
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),"hub-update-")),ZIP="OSRS-PvM-Hub-Windows.zip",sleep=ms=>new Promise(r=>setTimeout(r,ms));
let fails=0;const ok=(c,m,x)=>{console.log((c?"ok   ":"FAIL ")+m+(c||x===undefined?"":" "+JSON.stringify(x)));if(!c)fails++};
const walk=(d,r="")=>fs.readdirSync(path.join(d,r),{withFileTypes:true}).flatMap(x=>x.isDirectory()?walk(d,path.join(r,x.name)):[path.join(r,x.name)]);
const crcT=Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n>>>0});
const crc=b=>{let c=~0;for(let i=0;i<b.length;i++)c=crcT[(c^b[i])&255]^(c>>>8);return ~c>>>0};
function zip(dir,out,top){const f=fs.openSync(out,"w"),cd=[];let off=0,n=0;
  for(const p of walk(dir)){const b=fs.readFileSync(path.join(dir,p)),z=zlib.deflateRawSync(b,{level:1}),nm=Buffer.from(top+"/"+p.split(path.sep).join("/")),h=Buffer.alloc(26);
    h.writeUInt16LE(20,0);h.writeUInt16LE(8,4);h.writeUInt32LE(crc(b),10);h.writeUInt32LE(z.length,14);h.writeUInt32LE(b.length,18);h.writeUInt16LE(nm.length,22);
    const l=Buffer.concat([Buffer.from([0x50,0x4b,3,4]),h,nm]);fs.writeSync(f,l);fs.writeSync(f,z);
    const c=Buffer.alloc(16);c.writeUInt32LE(off,10+2);cd.push(Buffer.concat([Buffer.from([0x50,0x4b,1,2,20,0]),h.subarray(0,24),Buffer.alloc(2),Buffer.alloc(10),(()=>{const o=Buffer.alloc(4);o.writeUInt32LE(off);return o})(),nm]));
    off+=l.length+z.length;n++}
  const d=Buffer.concat(cd),e=Buffer.alloc(22);e.write("PK\x05\x06",0,"latin1");e.writeUInt16LE(n,8);e.writeUInt16LE(n,10);e.writeUInt32LE(d.length,12);e.writeUInt32LE(off,16);fs.writeSync(f,d);fs.writeSync(f,e);fs.closeSync(f)}

(async()=>{
  const rels={};const srv=http.createServer((q,r)=>{if(q.url.startsWith("/latest/")){const x=rels[q.url.slice(8)];return x?r.end(JSON.stringify(x)):(r.statusCode=404,r.end("{}"))}
    r.setHeader("Content-Length",fs.statSync(zipFile).size);fs.createReadStream(zipFile).pipe(r)});
  await new Promise(r=>srv.listen(0,"127.0.0.1",r));const base="http://127.0.0.1:"+srv.address().port,zipFile=path.join(tmp,"rel.zip");
  async function build(v,out){const {createPackage}=await import("@electron/asar");const s=path.join(tmp,"src-"+v);for(const f of ["main.js","preload.js","updater.js","apply-update.js","app"])fs.cpSync(path.join(root,f),path.join(s,f),{recursive:true});
    fs.copyFileSync(path.join(__dirname,"main-under-test.js"),path.join(s,"test-main.js"));
    const p=JSON.parse(fs.readFileSync(path.join(root,"package.json")));Object.assign(p,{version:v,main:"test-main.js"});delete p.devDependencies;
    fs.writeFileSync(path.join(s,"package.json"),JSON.stringify(p));await createPackage(s,out)}
  const bi=process.argv[2]==="--build",kit=process.argv[3]?path.resolve(process.argv[3]):tmp,oldAsar=path.join(kit,"old.asar"),newAsar=path.join(kit,"new.asar");
  if(bi||kit===tmp){fs.mkdirSync(kit,{recursive:true});await Promise.all([build("2026.1.1",oldAsar),build("2026.1.2",newAsar)])}
  if(bi){fs.rmSync(tmp,{recursive:true,force:true});console.log("Built old.asar and new.asar");process.exit(0)}
  const copyApp=(to,asar)=>{fs.cpSync(runtime,to,{recursive:true});fs.mkdirSync(path.join(to,"resources"),{recursive:true});fs.copyFileSync(asar,path.join(to,"resources","app.asar"));
    fs.rmSync(path.join(to,"resources","default_app.asar"),{force:true});if(!fs.existsSync(path.join(to,EXE)))fs.renameSync(path.join(to,"electron"),path.join(to,EXE))};
  const next=path.join(tmp,"next");copyApp(next,newAsar);fs.writeFileSync(path.join(next,"locales","added.txt"),"new file");zip(next,zipFile,"OSRS PvM Hub");
  const digest="sha256:"+crypto.createHash("sha256").update(fs.readFileSync(zipFile)).digest("hex"),rel=(d=digest,tag="v2026.1.2")=>({tag_name:tag,assets:[{name:ZIP,size:fs.statSync(zipFile).size,digest:d,browser_download_url:base+"/"+ZIP}]});
  const sum=f=>crypto.createHash("sha256").update(fs.readFileSync(f)).digest("hex");

  async function scene(name,release,answers,expect){
    const dir=path.join(tmp,name),inst=path.join(dir,"It's the app"),data=path.join(dir,"data"),log=path.join(dir,"log");
    copyApp(inst,oldAsar);fs.writeFileSync(path.join(inst,"my notes.txt"),"mine");const id=name.replace(/ /g,"-");rels[id]=release;
    const env=Object.assign({},process.env,{HUB_TEST:JSON.stringify({log,answers,life:expect.life,urls:{latest:base+"/latest/"+id,files:base+"/",page:base+"/page"}})});delete env.ELECTRON_RUN_AS_NODE;
    const err=fs.openSync(path.join(dir,"stderr.txt"),"w"),t0=Date.now();
    const child=spawn(path.join(inst,EXE),["--user-data-dir="+data].concat(win?[]:["--no-sandbox","--disable-gpu"]),{env,stdio:["ignore",err,err]});let died=null;child.on("exit",(code,signal)=>{died={code,signal,after:Date.now()-t0}});
    let l=[];const exits=expect.exits||1;for(let i=0;i<360;i++){await sleep(500);l=fs.existsSync(log)?fs.readFileSync(log,"utf8").trim().split("\n").map(JSON.parse):[];
      if(expect.closes?l.some(x=>/is ready$/.test(x.dialog))&&fs.existsSync(path.join(data,"updates","result.json")):l.filter(x=>x.exit).length>=exits)break}
    await sleep(1500);
    console.log("-- "+name);const before=fails;const starts=l.filter(x=>x.start).map(x=>x.start),dialogs=l.filter(x=>x.dialog).map(x=>x.dialog);
    ok(starts.join()===expect.starts,"versions started: "+expect.starts);ok(dialogs.join("|")===expect.dialogs,"dialogs: "+(expect.dialogs||"none"),dialogs);
    const updated=sum(path.join(inst,"resources","app.asar"))===sum(newAsar);ok(updated===!!expect.updated,expect.updated?"new files in place":"files unchanged");
    ok(fs.existsSync(path.join(inst,"locales","added.txt"))===!!expect.updated,"added file "+(expect.updated?"present":"absent"));
    ok(fs.readFileSync(path.join(inst,"my notes.txt"),"utf8")==="mine","player's own file kept");ok(!fs.existsSync(path.join(inst,".update-tmp")),"no leftovers in the app folder");
    if(fails>before){console.log(JSON.stringify({firstRunExit:died,waited:Date.now()-t0}));for(const x of l)console.log("  "+JSON.stringify(x));console.log(fs.readFileSync(path.join(dir,"stderr.txt"),"utf8").slice(-3000))}
    if(expect.saved)ok(l.filter(x=>"saved" in x).pop().saved==="kept","saved data survives the update",l);
    return {inst,data}}
  const A="Version 2026.1.2 is available",R="Version 2026.1.2 is ready",m={a:"Version V is available",r:"Version V is ready"};
  const run=[
    ()=>scene("restart now",rel(),{[m.a]:0,[m.r]:0},{starts:"2026.1.1,2026.1.2",dialogs:A+"|"+R,updated:1,saved:1,life:90000}),
    ()=>scene("install on close",rel(),{[m.a]:0,[m.r]:1},{starts:"2026.1.1",dialogs:A+"|"+R,updated:1,closes:1,life:60000}),
    ()=>scene("not now",rel(),{[m.a]:1},{starts:"2026.1.1",dialogs:A}),
    ()=>scene("bad download",rel("sha256:"+"0".repeat(64)),{[m.a]:0},{starts:"2026.1.1",dialogs:A+"|The update didn't download",life:90000}),
    ()=>scene("same version",rel(digest,"v2026.1.1"),{},{starts:"2026.1.1",dialogs:""}),
    ()=>scene("no release yet",null,{},{starts:"2026.1.1",dialogs:""})];
  // HUB_SCENES="restart now" runs just the cases whose name matches, one at a time.
  const only=process.env.HUB_SCENES;if(only)for(let i=run.length;i--;)if(!String(run[i]).includes('"'+only+'"'))run.splice(i,1);
  await Promise.all((only?[0]:[0,1,2]).map(async()=>{while(run.length)await run.shift()()})); // three at a time

  console.log("-- failed swap rolls back");
  const dir=path.join(tmp,"rollback"),st=path.join(dir,"staged"),inst=path.join(dir,"app");for(const d of[st,inst])fs.mkdirSync(d,{recursive:true});
  fs.writeFileSync(path.join(st,"a"),"new a");fs.writeFileSync(path.join(inst,"a"),"old a");fs.mkdirSync(path.join(st,"b"));fs.writeFileSync(path.join(st,"b","c"),"x");fs.writeFileSync(path.join(inst,"b"),"a file where the update needs a folder");
  spawnSync(process.execPath,[path.join(root,"apply-update.js"),JSON.stringify({staged:st,dir:inst,exe:EXE,pid:999999,result:path.join(dir,"r.json"),restart:false})],{env:Object.assign({},process.env,{ELECTRON_RUN_AS_NODE:"1"})});
  ok(JSON.parse(fs.readFileSync(path.join(dir,"r.json"))).ok===false,"failure reported");ok(fs.readFileSync(path.join(inst,"a"),"utf8")==="old a"&&walk(inst).length===2,"old files back",walk(inst));
  srv.close();await sleep(1000);try{fs.rmSync(tmp,{recursive:true,force:true,maxRetries:10,retryDelay:500})}catch(e){console.log("left "+tmp)}
  console.log(fails?fails+" failed":"all passed");process.exit(fails?1:0);
})();
