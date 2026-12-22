// Random parity sweep vs the wiki engine: boss x style x random weapon/ammo/spell/boosts. node random.js [n] [seed]
const {open}=require('./lib'),{execFileSync}=require('child_process'),toWiki=require('./towiki'),H=require('./harness');
const N=+process.argv[2]||400;let seed=+process.argv[3]||1;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,pick=a=>a[Math.floor(rnd()*a.length)];
(async()=>{const {b,p}=await open('http://localhost:8790/index.html');await p.evaluate(h=>window.__E(h),H);
 const pool=await p.evaluate(()=>__E(`(()=>{const W=s=>ITEMS.filter(r=>r[1]==="weapon"&&(s==="magic"?r[9]>5&&wstyle(r)!=="ranged":wstyle(r)===s)&&!/uncharged|inactive|empty|\\(broken\\)/i.test(r[0])).map(r=>r[0]);
  return {mon:MONL.filter(r=>r[14]&&!/Deadman|edited|^Bork$|^Yama/.test(r[0])).map(r=>r[0]),melee:W("melee"),ranged:W("ranged"),magic:W("magic"),ammo:ITEMS.filter(r=>r[1]==="ammo"&&/arrow|bolt|javelin|dart/i.test(r[0])&&!/\\(p/.test(r[0])).map(r=>r[0]),spells:SPELLS.filter(s=>!s[3]).map(s=>s[0])}})()`));
 const cases=[];for(let i=0;i<N;i++){const st=pick(["melee","ranged","magic"]);const c={mon:pick(pool.mon),style:st,gear:{weapon:pick(pool[st])},pot:st==="melee"?2:1,pray:5};
  if(st==="ranged"&&!/blowpipe/i.test(c.gear.weapon))c.gear.ammo=pick(pool.ammo);if(st==="magic")c.spell=pick(pool.spells);if(rnd()<.3)c.set={slay:true};if(rnd()<.15)c.spec=true;if(st==="melee")c.mtype=pick(["stab","slash","crush"]);cases.push(c)}
 const ours=[];for(const c of cases)ours.push(await p.evaluate(x=>__E("T.run("+JSON.stringify(x)+")"),c));
 const idx=cases.map((c,i)=>i).filter(i=>!ours[i].err);
 const W=JSON.parse(execFileSync('node',['/tmp/wdps/ref.js'],{input:JSON.stringify(idx.map(i=>toWiki(cases[i],ours[i]))),maxBuffer:1<<28}).toString());
 let same=0,cmp=0;const diff=[];idx.forEach((i,j)=>{const o=ours[i],w=W[j];if(w.err)return;cmp++;
  const ok=(o.dps===0&&w.dps===0)||o.max===w.max&&Math.abs(o.acc-w.acc)<1e-6&&Math.abs(o.dps-w.dps)<=1e-4*Math.max(1,w.dps);if(ok)same++;else diff.push(cases[i].mon+" | "+cases[i].style+" "+cases[i].gear.weapon+(cases[i].gear.ammo?" + "+cases[i].gear.ammo:"")+(cases[i].spell?" / "+cases[i].spell:"")+(cases[i].spec?" SPEC":"")+": ours max "+o.max+" acc "+(o.acc*100).toFixed(2)+" dps "+o.dps.toFixed(3)+" | wiki max "+w.max+" acc "+(w.acc*100).toFixed(2)+" dps "+w.dps.toFixed(3))});
 console.log(cmp+" compared, "+same+" identical ("+(100*same/cmp).toFixed(1)+"%)");for(const d of diff)console.log("  "+d);await b.close()})();
