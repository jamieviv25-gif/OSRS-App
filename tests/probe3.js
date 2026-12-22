const {open}=require('./lib');
(async()=>{const {b,p}=await open('http://localhost:8790/index.html');
 console.log(await p.evaluate(q=>__E(`JSON.stringify(${JSON.stringify(q)}.map(x=>[x,MONL.filter(r=>r[0].startsWith(x)).map(r=>r[0]).slice(0,6)]))`),process.argv.slice(2)));await b.close()})();
