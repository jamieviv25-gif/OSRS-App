// Stands in for main.js in the test builds: answers the update dialogs from HUB_TEST and logs what happened.
const {app,dialog}=require("electron"),fs=require("fs"),cp=require("child_process");
const t=JSON.parse(process.env.HUB_TEST),t0=Date.now();
const log=o=>fs.appendFileSync(t.log,JSON.stringify(Object.assign({at:Date.now()-t0},o))+"\n");
process.on("uncaughtException",e=>{log({crash:e.stack});app.exit(9)});process.on("unhandledRejection",e=>log({rejected:String(e&&e.stack||e)}));
for(const n of["before-quit","will-quit","window-all-closed","render-process-gone","child-process-gone"])app.on(n,(e,...x)=>log({event:n,info:x.length?x[x.length-1]:undefined}));
app.on("browser-window-created",(e,w)=>{w.on("close",()=>log({event:"window close"}));let p=-1;const s=w.setProgressBar;w.setProgressBar=v=>{const c=Math.floor(v*4);if(c!==p){p=c;log({progress:v})}s.call(w,v)}});
Object.assign(require("./package.json").updates,t.urls); // the stand-in for GitHub
log({start:app.getVersion()});
dialog.showMessageBox=async(w,o)=>{const a=t.answers[o.message.replace(/[\d.-]+/,"V")];log({dialog:o.message,detail:o.detail,button:o.buttons[a||0]});
  if(/is ready$/.test(o.message)&&a===1)setTimeout(()=>app.quit(),1500);
  if(/didn't download$/.test(o.message))setTimeout(done,1000);
  return {response:a||0}};
const spawn=cp.spawn;cp.spawn=(f,...r)=>{fs.chmodSync(f,0o755);return spawn(f,...r)}; // the app's zip reader drops Linux file modes
app.on("web-contents-created",(e,c)=>c.once("did-finish-load",async()=>{
  log({saved:await c.executeJavaScript("localStorage.getItem('update-test')")});
  await c.executeJavaScript("localStorage.setItem('update-test','kept')")}));
const done=()=>{log({exit:app.getVersion()});app.quit()};
setTimeout(done,app.getVersion()==="2026.1.1"&&t.life||9000); // the updated copy only has to start
require("./main.js");
