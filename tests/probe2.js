const {open}=require('./lib');
(async()=>{const {b,p,errs}=await open('http://localhost:8790/index.html');
 const r=await p.evaluate(()=>__E(`(()=>{
  const cnt={};let n=0,bad=0;const rnd=a=>a[Math.floor(Math.random()*a.length)];
  const W={melee:ITEMS.filter(r=>r[1]==="weapon"&&wstyle(r)==="melee"),ranged:ITEMS.filter(r=>r[1]==="weapon"&&wstyle(r)==="ranged"),magic:ITEMS.filter(r=>r[1]==="weapon"&&r[9]>0)};
  const ammo=ITEMS.filter(r=>r[1]==="ammo");const S0=structuredClone(S);
  for(let i=0;i<4000;i++){S=structuredClone(S0);const m=rnd(MONL);pickMon(m[0]);S.style=rnd(["melee","ranged","magic"]);
   const w=rnd(W[S.style]);S.gear={weapon:w[0]};if(S.style==="ranged")S.gear.ammo=rnd(ammo)[0];
   if(Math.random()<.3)S.gear.neck=rnd(["Salve amulet(ei)","Amulet of torture","Amulet of avarice"]);
   S.slay=Math.random()<.5;S.ocBs=Math.random()<.5;S["m-type"]=rnd(["stab","slash","crush"]);S["g-spell"]=String(Math.floor(Math.random()*SPELLS.length));
   let R;try{R=compute({spec:Math.random()<.2})}catch(e){cnt["ERR "+e.message]=(cnt["ERR "+e.message]||0)+1;continue}n++;
   if(R.max!==R.dmax){bad++;const k=R.steps.filter(s=>/applied per hit|included below|always|×|hits|Dies/.test(s.join(" "))).map(s=>s[0].replace(/[0-9.]+/g,"#")).slice(-2).join(" | ")||"?";cnt[k]=(cnt[k]||0)+1}}
  S=S0;return n+" cases, "+bad+" mismatches\\n"+Object.entries(cnt).sort((a,b)=>b[1]-a[1]).slice(0,60).map(x=>x[1]+"  "+x[0]).join("\\n")})()`));
 console.log(r,errs);await b.close()})();
