// Option regression suite. node run.js [url] [filter]
// Needs: node serve.js <calc folder> 8790 running, and /tmp/wdps/ref.js (wiki/build.sh).
const {open}=require('./lib'),{execFileSync}=require('child_process'),fs=require('fs');
const CASES=require('./cases'),toWiki=require('./towiki'),H=require('./harness');
const url=process.argv[2]||'http://localhost:8790/index.html',flt=process.argv[3]?new RegExp(process.argv[3],'i'):null;
const rel=(a,b)=>Math.abs(a-b)/Math.max(1e-9,Math.abs(b));
(async()=>{const {b,p,errs}=await open(url);await p.evaluate(h=>window.__E(h),H);
 const cases=CASES.filter(c=>!flt||flt.test(c.id));const fails=[];const sides=[];
 for(const c of cases)for(const side of ["off","on"]){const r=await p.evaluate(x=>__E("T.shown("+JSON.stringify(x)+")"),c[side]);sides.push({c,side,r})}
 const wl=sides.filter(s=>s.c.ref==="wiki"&&!s.r.err).map(s=>toWiki(s.c[s.side],s.r.r));
 const W=wl.length?JSON.parse(execFileSync('node',['/tmp/wdps/ref.js'],{input:JSON.stringify(wl),maxBuffer:1<<28}).toString()):[];let wi=0;
 for(const s of sides){const {c,side,r}=s;const F=m=>fails.push({id:c.id,side,m});
  if(r.err){F(r.err);continue}const o=r.r;s.o=o;
  /* 1. what the page shows matches the engine, and the engine agrees with itself */
  if(!c[side].spec){if(r.o_max!==String(o.norm))F("shown max "+r.o_max+" but engine "+o.norm);
  if(r.o_dps!==o.dps.toFixed(2))F("shown DPS "+r.o_dps+" vs "+o.dps.toFixed(2));
  if(r.o_acc!==(o.acc*100).toFixed(1)+"%")F("shown accuracy "+r.o_acc);
  if(!r.eq.includes(o.dps.toFixed(2))||!r.eq.includes("Max "+o.norm))F("strip under the gear disagrees: "+r.eq)}
  if(o.max!==o.dmax)F("max shown "+o.max+" but the real highest hit is "+o.dmax);
  if(rel(o.dps,o.per/(o.eT*.6)+o.td)>1e-9)F("DPS isn't damage/attack time");
  if(o.ttk!=null&&o.dps>0&&o.ttk<o.hp/o.dmax*o.eT*.6*0.999-1e-9&&!o.td)F("kill time faster than max hits allow");
  /* 2. wiki engine */
  if(c.ref==="wiki"){const w=W[wi++];s.w=w;if(w.err){F("wiki: "+w.err);continue}const kn=c.known||[];const F0=F;const Fk=(k,m)=>{if(!kn.includes(k))F0(m)};
   if(o.max!==w.max)Fk("max","max "+o.max+" vs wiki "+w.max);
   if(!(o.dps===0&&w.dps===0)&&Math.abs(o.acc-w.acc)>1e-6)Fk("acc","accuracy "+(o.acc*100).toFixed(3)+"% vs wiki "+(w.acc*100).toFixed(3)+"%");
   if(rel(o.dps,w.dps)>1e-4)Fk("dps","DPS "+o.dps.toFixed(4)+" vs wiki "+w.dps.toFixed(4));
   if(o.ttk!=null&&w.ttk&&rel(o.ttk,w.ttk)>0.005)Fk("ttk","kill "+o.ttk.toFixed(2)+"s vs wiki "+w.ttk.toFixed(2)+"s")}}
 /* 3. each option must actually change something, the same way the wiki says (or the hand rule) */
 for(const c of cases){const off=sides.find(s=>s.c===c&&s.side==="off"),on=sides.find(s=>s.c===c&&s.side==="on");if(!off.o||!on.o)continue;
  const same=["max","acc","dps"].every(k=>off.o[k]===on.o[k])&&off.o.ttk===on.o.ttk;
  if(c.ref==="wiki"&&off.w&&on.w&&!off.w.err&&!on.w.err){const wsame=off.w.max===on.w.max&&off.w.acc===on.w.acc&&off.w.dps===on.w.dps;if(same&&!wsame)fails.push({id:c.id,side:"toggle",m:"option did nothing (wiki changes)"})}
  if(c.expect){const e=c.expect(off.o,on.o);if(e)fails.push({id:c.id,side:"toggle",m:e+" | off max "+off.o.max+" acc "+(off.o.acc*100).toFixed(2)+" dps "+off.o.dps.toFixed(3)+" ttk "+off.o.ttk+" → on max "+on.o.max+" acc "+(on.o.acc*100).toFixed(2)+" dps "+on.o.dps.toFixed(3)+" ttk "+on.o.ttk})}}
 const byId={};for(const f of fails)(byId[f.id]=byId[f.id]||[]).push(f.side+": "+f.m);
 const ids=Object.keys(byId);
 console.log(cases.length+" options, "+sides.length+" setups, "+(cases.length-ids.length)+" pass, "+ids.length+" fail");
 for(const id of ids)console.log("✗ "+id+"\n   "+[...new Set(byId[id])].join("\n   "));
 const kn=cases.filter(c=>c.known);if(kn.length)console.log("\nDeliberate differences from the wiki calculator ("+kn.length+"):\n"+[...new Set(kn.map(c=>c.known[c.known.length-1]))].map(r=>"  · "+kn.filter(c=>c.known[c.known.length-1]===r).map(c=>c.id).join(", ")+": "+r).join("\n"));
 if(errs.length)console.log("page errors:",errs.slice(0,5));
 fs.writeFileSync('/tmp/opt-results.json',JSON.stringify(sides.map(s=>({id:s.c.id,side:s.side,o:s.o,w:s.w,err:s.r.err})),null,1));
 await b.close();process.exit(ids.length?1:0)})();
