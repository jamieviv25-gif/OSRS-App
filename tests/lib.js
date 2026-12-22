// Shared helpers: open the calculator with fresh storage and wait for data.
const {chromium}=require(process.env.PW||'/opt/node-tools/node_modules/playwright-core');
async function open(url){
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const ctx=await b.newContext({viewport:{width:1400,height:900}});
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto(url);
 await p.waitForFunction(()=>window.__E&&window.__E('ITEMS.length>0&&MONL.length>0'),null,{timeout:60000});
 await p.waitForTimeout(500);
 return {b,p,errs};
}
module.exports={open};
