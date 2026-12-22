const {open}=require('./lib');
(async()=>{const {b,p,errs}=await open('http://localhost:8790/index.html');
 const r=await p.evaluate(()=>__E(`(()=>{const out=[];
  out.push(MONL.length, ITEMS.length, typeof pickMon, JSON.stringify(Object.keys(S)));
  return out.join("\\n")})()`));
 console.log(r,errs);await b.close()})();
