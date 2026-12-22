// Self-update for the shared build. Runs only when package.json has an "updates" block and the app is packaged, so
// builds without that block never contact GitHub or change themselves.
// On start: ask GitHub for the newest release. If it is newer, offer it; download the zip, check it against the SHA-256
// GitHub publishes for it, unpack it beside the saved data, then let apply-update.js swap the files once the app closes.
const {app,dialog,net,shell}=require("electron");
const fs=require("fs"),path=require("path"),zlib=require("zlib"),crypto=require("crypto"),{spawn}=require("child_process");
const {Transform}=require("stream"),{pipeline}=require("stream/promises");
const raw=require("original-fs"); // plain fs that doesn't treat app.asar as a folder
const ASSET="OSRS-PvM-Hub-Windows.zip";

// "v2026.12.22" < "v2026.12.22-1" < "v2026.12.23"
const nums=v=>(String(v).match(/\d+/g)||[]).map(Number);
function newer(a,b){const x=nums(a),y=nums(b);for(let i=0;i<Math.max(x.length,y.length);i++){const d=(x[i]||0)-(y[i]||0);if(d)return d>0}return false}

// Unpacks a normal (not zip64 or encrypted) zip, streaming each file, and refuses names that would land outside dest.
async function unzip(file,dest){
  const h=await raw.promises.open(file,"r");
  try{
    const size=(await h.stat()).size,at=async(pos,len)=>{const b=Buffer.alloc(len);const r=await h.read(b,0,len,pos);if(r.bytesRead!==len)throw new Error("The zip is cut short");return b};
    const tailLen=Math.min(size,65557),tail=await at(size-tailLen,tailLen),e=tail.lastIndexOf(Buffer.from([0x50,0x4b,5,6]));
    if(e<0)throw new Error("Not a zip file");
    const count=tail.readUInt16LE(e+10),cd=await at(tail.readUInt32LE(e+16),tail.readUInt32LE(e+12));
    for(let i=0,p=0;i<count;i++){
      if(cd.readUInt32LE(p)!==0x02014b50)throw new Error("The zip is damaged");
      const method=cd.readUInt16LE(p+10),csize=cd.readUInt32LE(p+20),usize=cd.readUInt32LE(p+24),n=cd.readUInt16LE(p+28),off=cd.readUInt32LE(p+42);
      const name=cd.toString("utf8",p+46,p+46+n);p+=46+n+cd.readUInt16LE(p+30)+cd.readUInt16LE(p+32);
      const out=path.resolve(dest,name);
      if(!out.startsWith(path.resolve(dest)+path.sep))throw new Error("The zip has an unsafe path");
      if(/[\\/]$/.test(name)){await raw.promises.mkdir(out,{recursive:true});continue}
      await raw.promises.mkdir(path.dirname(out),{recursive:true});
      const lh=await at(off,30),start=off+30+lh.readUInt16LE(26)+lh.readUInt16LE(28);
      if(method!==0&&method!==8)throw new Error("The zip uses an unknown compression");
      if(!csize){await raw.promises.writeFile(out,"");continue}
      const src=raw.createReadStream(file,{start,end:start+csize-1}),dst=raw.createWriteStream(out);
      if(method===8)await pipeline(src,zlib.createInflateRaw(),dst);else await pipeline(src,dst);
      if((await raw.promises.stat(out)).size!==usize)throw new Error("The zip is damaged");
    }
  }finally{await h.close()}
}

async function download(asset,file,onPart){
  const r=await net.fetch(asset.browser_download_url);
  if(!r.ok||!r.body)throw new Error("GitHub replied "+r.status);
  const hash=crypto.createHash("sha256");let got=0;
  await pipeline(r.body,new Transform({transform(c,_,cb){hash.update(c);got+=c.length;onPart(got/asset.size);cb(null,c)}}),raw.createWriteStream(file));
  if("sha256:"+hash.digest("hex")!==asset.digest)throw new Error("The download didn't match the release");
}

async function writable(dir){const t=path.join(dir,".update-check");try{await raw.promises.writeFile(t,"");await raw.promises.rm(t);return true}catch(_){return false}}

async function check(w,cfg){
  const dir=path.dirname(process.execPath),exe=path.basename(process.execPath),work=path.join(app.getPath("userData"),"updates"),result=path.join(work,"result.json");
  const ask=o=>dialog.showMessageBox(w,Object.assign({title:"OSRS PvM Hub",noLink:true},o));
  const now=app.getVersion();
  // How the last swap went. Only a failure is worth a message.
  let last=null;try{last=JSON.parse(raw.readFileSync(result,"utf8"))}catch(_){}
  if(last){await raw.promises.rm(result,{force:true});
    if(!last.ok){const a=await ask({type:"warning",message:"The last update couldn't be installed",detail:"You still have version "+now+" and your saved data is untouched.\n\n"+last.error,buttons:["OK","Open the download page"],cancelId:0});
      if(a.response===1)shell.openExternal(cfg.page);return}}

  let rel;try{const r=await net.fetch(cfg.latest,{headers:{Accept:"application/vnd.github+json"}});if(!r.ok)return;rel=await r.json()}catch(_){return} // offline: say nothing
  if(!rel||!newer(rel.tag_name,now))return;
  const asset=(rel.assets||[]).find(a=>a.name===ASSET),v=String(rel.tag_name).replace(/^v/i,"");
  if(!asset||!/^sha256:[0-9a-f]{64}$/.test(asset.digest||"")||!String(asset.browser_download_url).toLowerCase().startsWith(cfg.files.toLowerCase()))return;
  if(!await writable(dir)){
    const a=await ask({type:"info",message:"Version "+v+" is available",detail:"You have "+now+". The app can't change its own folder here, so this one has to be downloaded by hand.",buttons:["Open the download page","Not now"],defaultId:0,cancelId:1});
    if(a.response===0)shell.openExternal(cfg.page);return}
  const a=await ask({type:"info",message:"Version "+v+" is available",detail:"You have "+now+". The download is "+Math.round(asset.size/1e6)+" MB and you can keep using the app while it runs. Your bank, loadouts and progress are kept.",buttons:["Update","Not now"],defaultId:0,cancelId:1});
  if(a.response!==0)return;

  const title=w.getTitle(),zip=path.join(work,"update.zip"),out=path.join(work,"new");
  const progress=p=>{if(w.isDestroyed())return;w.setProgressBar(p);w.setTitle(p<0?title:title+" - downloading update "+Math.floor(Math.min(p,1)*100)+"%")};
  let staged;
  try{
    await raw.promises.rm(work,{recursive:true,force:true});await raw.promises.mkdir(out,{recursive:true});
    let shown=-1;await download(asset,zip,p=>{const c=Math.floor(p*100);if(c!==shown){shown=c;progress(p)}});
    await unzip(zip,out);await raw.promises.rm(zip,{force:true});
    // The zip holds one folder with the app in it.
    staged=[out,...(await raw.promises.readdir(out)).map(n=>path.join(out,n))].find(d=>raw.existsSync(path.join(d,exe))&&raw.existsSync(path.join(d,"resources","app.asar")));
    if(!staged)throw new Error("The release doesn't contain this app");
    await raw.promises.writeFile(path.join(work,"apply-update.js"),await fs.promises.readFile(path.join(__dirname,"apply-update.js")));
  }catch(e){
    progress(-1);if(w.isDestroyed())return;
    const b=await ask({type:"warning",message:"The update didn't download",detail:"You still have version "+now+". The app will offer it again next time it starts.\n\n"+e.message,buttons:["OK","Open the download page"],cancelId:0});
    if(b.response===1)shell.openExternal(cfg.page);return}
  progress(-1);if(w.isDestroyed())return;
  // The swap runs from the new copy, as plain Node, because Windows locks the files of the running one.
  let restart=false;
  app.once("will-quit",()=>{
    spawn(path.join(staged,exe),[path.join(work,"apply-update.js"),JSON.stringify({staged,dir,exe,pid:process.pid,result,restart,args:process.argv.slice(1)})],
      {cwd:work,detached:true,stdio:"ignore",windowsHide:true,env:Object.assign({},process.env,{ELECTRON_RUN_AS_NODE:"1"})}).unref()});
  const b=await ask({type:"info",message:"Version "+v+" is ready",detail:"Restart now, or keep going and it installs when you close the app.",buttons:["Restart now","When I close it"],defaultId:0,cancelId:1});
  if(b.response===0){restart=true;app.quit()}
}

module.exports={start(w){
  const cfg=require("./package.json").updates;if(!cfg||!app.isPackaged)return;
  // Clear what the last update left behind, once its helper has had time to exit.
  const work=path.join(app.getPath("userData"),"updates");
  w.webContents.once("did-finish-load",()=>setTimeout(async()=>{
    await raw.promises.rm(path.join(work,"new"),{recursive:true,force:true,maxRetries:5,retryDelay:500}).catch(()=>{});
    check(w,cfg).catch(e=>console.error("Update check failed:",e.message));
  },3000));
},newer,unzip};
