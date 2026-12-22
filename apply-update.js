// Started by updater.js as the app closes, using the freshly downloaded copy as plain Node. Waits for the app to exit,
// swaps in the files that changed and, if asked, starts the app again. Any failure puts every old file back.
process.noAsar=true; // app.asar is one file here, not a folder
const fs=require("fs"),path=require("path"),crypto=require("crypto"),{spawn}=require("child_process");
const {staged,dir,exe,pid,result,restart,args}=JSON.parse(process.argv[2]);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const running=()=>{try{process.kill(pid,0);return true}catch(e){return e.code==="EPERM"}};
const list=(d,rel="")=>fs.readdirSync(path.join(d,rel),{withFileTypes:true}).flatMap(x=>x.isDirectory()?list(d,path.join(rel,x.name)):[path.join(rel,x.name)]);
const hash=f=>new Promise((ok,no)=>{const h=crypto.createHash("sha256");fs.createReadStream(f).on("error",no).on("data",c=>h.update(c)).on("end",()=>ok(h.digest("hex")))});
async function same(a,b){try{if(fs.statSync(a).size!==fs.statSync(b).size)return false}catch(_){return false}return (await hash(a))===(await hash(b))}
// Windows can hold a file for a moment after the app exits (its helper processes, antivirus).
async function move(a,b){fs.mkdirSync(path.dirname(b),{recursive:true});
  for(let i=0;;i++)try{return fs.renameSync(a,b)}catch(e){if(i>=60||!["EBUSY","EPERM","EACCES"].includes(e.code))throw e;await sleep(500)}}

(async()=>{
  const tmp=path.join(dir,".update-tmp"),fresh=path.join(tmp,"new"),old=path.join(tmp,"old"),done=[];
  let res={ok:true},kept=false;
  try{
    for(let i=0;running();i++){if(i>240)throw new Error("The app didn't close.");await sleep(250)}
    fs.rmSync(tmp,{recursive:true,force:true});
    const changed=[];
    for(const f of list(staged))if(!await same(path.join(staged,f),path.join(dir,f))){
      const t=path.join(fresh,f);fs.mkdirSync(path.dirname(t),{recursive:true});fs.copyFileSync(path.join(staged,f),t);changed.push(f)}
    // Everything is on the same drive now, so the swap itself is only renames.
    for(const f of changed){const s={f,had:fs.existsSync(path.join(dir,f)),put:false};
      if(s.had)await move(path.join(dir,f),path.join(old,f));
      done.push(s);await move(path.join(fresh,f),path.join(dir,f));s.put=true}
  }catch(e){
    res={ok:false,error:e.message};
    for(const s of done.reverse())try{
      if(s.put)await move(path.join(dir,s.f),path.join(fresh,s.f));
      if(s.had)await move(path.join(old,s.f),path.join(dir,s.f));
    }catch(x){kept=true;res.error+="\n"+x.message}
    if(kept)res.error+="\nSome old files are still in "+old; // never delete the only copy
  }
  if(!kept)try{fs.rmSync(tmp,{recursive:true,force:true,maxRetries:10,retryDelay:300})}catch(_){}
  try{fs.writeFileSync(result,JSON.stringify(res))}catch(_){}
  if(restart){const env=Object.assign({},process.env);delete env.ELECTRON_RUN_AS_NODE;
    spawn(path.join(dir,exe),args,{cwd:dir,detached:true,stdio:"ignore",env}).unref()}
})();
