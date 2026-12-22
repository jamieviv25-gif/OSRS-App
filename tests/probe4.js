const {open}=require('./lib'),H=require('./harness');
(async()=>{const {b,p}=await open('http://localhost:8790/index.html');await p.evaluate(h=>window.__E(h),H);
 const c=JSON.parse(process.argv[2]);for(const v of [{},JSON.parse(process.argv[3]||"{}")]){const r=await p.evaluate(x=>__E("T.run("+JSON.stringify(x)+")"),Object.assign({},c,{set:Object.assign({},c.set||{},v)}));console.log(JSON.stringify(v),r.err||"",r.max,r.acc,r.dps,"\n  "+(r.steps||[]).join("\n  "))}
 await b.close()})();
