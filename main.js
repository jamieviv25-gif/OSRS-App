// Offline desktop shell for the OSRS PvM hub (combat achievements, upgrade path, DPS calculator).
// Serves the bundled pages from app/ on a private app:// origin so fetch() of the data files works and localStorage
// (bank, loadouts, progress) persists between launches. The origin stays app://calc, as in the calculator-only
// versions, so data saved by those carries over. Build the app/ folder with prepare_hub.py; preload.js sits beside this file.
const {app,BrowserWindow,protocol,net,shell,session,ipcMain,dialog}=require("electron");
const fs=require("fs"),os=require("os"),path=require("path"),{pathToFileURL}=require("url");
protocol.registerSchemesAsPrivileged([{scheme:"app",privileges:{standard:true,secure:true,supportFetchAPI:true}}]);
const ROOT=path.join(__dirname,"app");
app.whenReady().then(()=>{
  protocol.handle("app",req=>{
    const p=decodeURIComponent(new URL(req.url).pathname);
    const f=path.normalize(path.join(ROOT,p==="/"?"index.html":p));
    if(!f.startsWith(ROOT))return new Response("Not found",{status:404});
    return net.fetch(pathToFileURL(f).toString());
  });
  // WikiSync (the RuneLite plugin's player data) is read straight from the page. Let the app's own origin read the
  // reply even if the server does not list it in its CORS headers.
  session.defaultSession.webRequest.onHeadersReceived({urls:["https://sync.runescape.wiki/*"]},(d,cb)=>{
    const h=Object.assign({},d.responseHeaders||{});
    for(const k of Object.keys(h))if(/^access-control-allow-origin$/i.test(k))delete h[k];
    h["Access-Control-Allow-Origin"]=["*"];cb({responseHeaders:h});
  });
  // One-click WikiSync: the hub page calls window.hubNative.wikisync(rsn) (preload.js); the main process fetches it.
  ipcMain.handle("hub:wikisync",async(e,rsn)=>{
    if(!(e.senderFrame&&e.senderFrame.url.startsWith("app://calc/")))throw new Error("Not allowed");
    const name=String(rsn||"").trim();
    if(!/^[A-Za-z0-9 _-]{1,12}$/.test(name))throw new Error("That isn't a valid RuneScape name.");
    const r=await net.fetch("https://sync.runescape.wiki/runelite/player/"+encodeURIComponent(name)+"/STANDARD",{headers:{Accept:"application/json"}});
    const t=await r.text();
    try{return JSON.parse(t)}catch(_){throw new Error("WikiSync replied "+r.status+(r.ok?"":" "+r.statusText))}
  });
  // Character profiles: read-only access to the RuneLite Character Exporter plugin's folder (.runelite/character-exporter/<name>/*.json).
  // RuneLite keeps .runelite in the home folder of whoever is logged in. A different folder can be chosen in the app and is remembered.
  const EXPSTD=path.join(os.homedir(),".runelite","character-exporter"),EXPSET=path.join(app.getPath("userData"),"export-folder.json");
  let EXP=EXPSTD;try{const p=JSON.parse(fs.readFileSync(EXPSET,"utf8")).folder;if(typeof p==="string"&&path.isAbsolute(p))EXP=p}catch(_){}
  const EXPF=["character","combat_achievements","quests","bank","equipment","inventory"];
  const own=e=>{if(!(e.senderFrame&&e.senderFrame.url.startsWith("app://calc/")))throw new Error("Not allowed")};
  async function expFolders(){try{return (await fs.promises.readdir(EXP,{withFileTypes:true})).filter(d=>d.isDirectory()).map(d=>d.name)}catch(_){return []}}
  async function expJson(folder,f){const p=path.join(EXP,folder,f+".json");
    for(let i=0;;i++){let t;try{if((await fs.promises.stat(p)).size>2e7)return null;t=await fs.promises.readFile(p,"utf8")}catch(e){if(e.code==="ENOENT")return null;if(i>2)throw e}
      if(t!==undefined)try{return JSON.parse(t)}catch(e){if(i>2)throw e}
      await new Promise(r=>setTimeout(r,150))}} // RuneLite may be half way through writing the file
  const expNames=new Map();
  async function expInfo(folder){const st=await Promise.all(EXPF.map(f=>fs.promises.stat(path.join(EXP,folder,f+".json")).then(s=>s.mtimeMs,()=>0)));
    const last=Math.max(...st);if(!last)return null;
    if(!expNames.has(folder)){const c=await expJson(folder,"character").catch(()=>null);if(c&&c.account_name)expNames.set(folder,String(c.account_name))}
    return {folder,name:expNames.get(folder)||folder,stamp:st.join(","),last}}
  const expState=()=>({path:EXP,custom:EXP!==EXPSTD});
  const hasExport=async d=>{try{for(const x of await fs.promises.readdir(d,{withFileTypes:true}))if(x.isDirectory()&&EXPF.some(f=>fs.existsSync(path.join(d,x.name,f+".json"))))return true}catch(_){}return false};
  ipcMain.handle("hub:folder",e=>{own(e);return expState()});
  // The page never supplies a path: the player picks one in the system dialog, or goes back to the normal folder.
  ipcMain.handle("hub:pickfolder",async(e,std)=>{own(e);
    if(std===true){EXP=EXPSTD;expNames.clear();await fs.promises.rm(EXPSET,{force:true});return Object.assign({ok:true},expState())}
    const r=await dialog.showOpenDialog(BrowserWindow.fromWebContents(e.sender),{title:"Choose the character-exporter folder",defaultPath:fs.existsSync(EXP)?EXP:os.homedir(),properties:["openDirectory","showHiddenFiles"]});
    if(r.canceled||!r.filePaths[0])return Object.assign({ok:false},expState());
    const d=r.filePaths[0]; // the folder itself, .runelite or the folder above it, or one character's folder
    let hit=null;for(const c of[d,path.join(d,"character-exporter"),path.join(d,".runelite","character-exporter")])if(await hasExport(c)){hit=c;break}
    if(!hit&&EXPF.some(f=>fs.existsSync(path.join(d,f+".json"))))hit=path.dirname(d);
    if(!hit)return Object.assign({ok:false,none:true},expState());
    if(hit===EXPSTD)await fs.promises.rm(EXPSET,{force:true});else await fs.promises.writeFile(EXPSET,JSON.stringify({folder:hit}));
    EXP=hit;expNames.clear();return Object.assign({ok:true},expState())});
  // Saved loadouts live in a JSON file in the player's app data folder (loadouts.json), so they belong to that player's PC.
  const LOFILE=path.join(app.getPath("userData"),"loadouts.json");
  ipcMain.handle("hub:loadouts",async e=>{own(e);try{const a=JSON.parse(await fs.promises.readFile(LOFILE,"utf8"));return Array.isArray(a)?a:null}catch(_){return null}});
  ipcMain.handle("hub:saveloadouts",async(e,a)=>{own(e);if(!Array.isArray(a))throw new Error("Not a list");const t=JSON.stringify(a,null,1);if(t.length>5e6)throw new Error("Too big");
    const tmp=LOFILE+".tmp";await fs.promises.writeFile(tmp,t);await fs.promises.rename(tmp,LOFILE);return true});
  ipcMain.handle("hub:characters",async e=>{own(e);return (await Promise.all((await expFolders()).map(expInfo))).filter(Boolean).sort((a,b)=>b.last-a.last)});
  ipcMain.handle("hub:character",async(e,folder)=>{own(e);if(!(await expFolders()).includes(folder))throw new Error("No such character");
    const info=await expInfo(folder);if(!info)throw new Error("No such character");const files={};await Promise.all(EXPF.map(async f=>{files[f]=await expJson(folder,f)}));return Object.assign(info,{files})});
  const w=new BrowserWindow({width:1320,height:860,minWidth:900,minHeight:600,title:"OSRS PvM hub",autoHideMenuBar:true,
    icon:path.join(ROOT,"icons","app.png"),webPreferences:{contextIsolation:true,sandbox:true,preload:path.join(__dirname,"preload.js")}});
  // Wiki links open in the normal browser, from the hub page or from the calculator and upgrade path inside it.
  const ext=url=>/^https?:/.test(url);
  w.webContents.setWindowOpenHandler(({url})=>{if(ext(url))shell.openExternal(url);return{action:"deny"}});
  w.webContents.on("will-navigate",(e,url)=>{if(!url.startsWith("app://")){e.preventDefault();shell.openExternal(url)}});
  w.webContents.on("will-frame-navigate",e=>{if(!e.isMainFrame&&ext(e.url)){e.preventDefault();shell.openExternal(e.url)}});
  w.loadURL("app://calc/index.html");
  require("./updater").start(w); // does nothing unless package.json has an "updates" block
});
app.on("window-all-closed",()=>app.quit());
