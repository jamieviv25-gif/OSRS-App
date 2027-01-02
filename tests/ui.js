// UI wiring test: clicks every option control the way a person would and checks the numbers on screen
// (headline + strip under the gear) follow the engine, and that each target/boss option visibly changes something.
// node ui.js [url]
const {open}=require('./lib'),H=require('./harness');
const url=process.argv.slice(2).find(a=>!a.startsWith('-'))||'http://localhost:8790/index.html';
const SC=[
 {mon:"General Graardor",style:"melee",gear:{weapon:"Abyssal whip",head:"Slayer helmet (i)"}},
 {mon:"Vorkath (Post-quest)",style:"ranged",gear:{weapon:"Armadyl crossbow",ammo:"Ruby dragon bolts (e)"}},
 {mon:"Abyssal demon (Catacombs of Kourend)",style:"magic",gear:{weapon:"Kodai wand"},spell:"Fire Surge"},
 {mon:"Ocellus (Phase 3)",style:"melee",gear:{weapon:"Soulreaper axe"},must:["ocBs","ocUn"]},
 {mon:"Ocellus (Phase 3)",style:"ranged",gear:{weapon:"Twisted bow",ammo:"Dragon arrow (unp)"},must:["ocBs","ocUn"]},
 {mon:"Abyssal Sire (Phase 1)",style:"melee",gear:{weapon:"Abyssal whip"},must:["sireT"]},
 {mon:"Yama (Normal)",style:"magic",gear:{weapon:"Tumeken's shadow"},must:["yamaDuo","yamaMag"]},
 {mon:"The Hueycoatl (Tail)",style:"melee",gear:{weapon:"Inquisitor's mace"},must:["hueyP"]},
 {mon:"Branda the Fire Queen",style:"ranged",gear:{weapon:"Twisted bow",ammo:"Dragon arrow (unp)"},must:["titOut"]},
 {mon:"Tormented Demon (Shielded)",style:"melee",gear:{weapon:"Abyssal whip"},must:["tdDef"]},
 {mon:"Maggot King (Nearby)",style:"melee",gear:{weapon:"Inquisitor's mace"},mtype:"crush",must:["mkPun"]},
 {mon:"Doom of Mokhaiotl (Delve 1) (level 558)",style:"melee",gear:{weapon:"Abyssal whip"},must:["doomPh"]},
 {mon:"Mad Angel (Post-quest)",style:"melee",gear:{weapon:"Abyssal whip"},must:["maPh"]},
 {mon:"Bork",style:"melee",gear:{weapon:"Abyssal whip"},must:["borkPh"]},
 {mon:"Zebak (Normal)",style:"melee",gear:{weapon:"Abyssal whip"},must:["toaLvl","toaParty","toaPath"]},
 {mon:"Verzik Vitur (Normal mode, Phase 3)",style:"melee",gear:{weapon:"Abyssal whip"},must:["tobParty"]},
 {mon:"Tekton (Normal)",style:"melee",gear:{weapon:"Abyssal whip"},must:["coxParty"]},
 {mon:"Revenant knight",style:"melee",gear:{weapon:"Viggora's chainmace",neck:"Amulet of avarice"},must:["wildy","fSurge"]},
 {mon:"General Graardor",style:"melee",gear:{weapon:"Dharok's greataxe",head:"Dharok's helm",body:"Dharok's platebody",legs:"Dharok's platelegs"},must:["hpCur"]},
 {mon:"General Graardor",style:"melee",gear:{weapon:"Soulreaper axe"},must:["srStacks"]},
 {mon:"General Graardor",style:"ranged",gear:{weapon:"Black chinchompa"},rstance:"accurate",must:["chDist"]},
];
(async()=>{const {b,p,errs}=await open(url);await p.evaluate(h=>window.__E(h),H);
 const read=()=>p.evaluate(()=>{const g=id=>document.getElementById(id).textContent;return {max:g("o-max"),acc:g("o-acc"),dps:g("o-dps"),ttk:g("o-ttk"),eq:g("eq-dps")}});
 const expect=()=>p.evaluate(()=>__E(`(()=>{const R=compute(),t=R.dps>0?R.ttk():Infinity;return {max:String(R.norm),acc:(R.hc*100).toFixed(1)+"%",dps:R.dps.toFixed(2),ttk:isFinite(t)?(t>=120?(t/60).toFixed(1)+"m":t.toFixed(1)+"s"):"never"}})()`));
 const fails=[];let n=0;const noEff=[];
 for(const sc of SC){
  const r0=await p.evaluate(c=>{const r=__E("T.run("+JSON.stringify(c)+")");if(!r.err)__E("paint()");return r},Object.assign({pot:0,pray:0},sc));
  if(r0.err){fails.push(sc.mon+": "+r0.err);continue}await p.waitForTimeout(80);
  /* every control in the option panels */
  const ctl=await p.evaluate(()=>{const L=[];const q=(sel,kind)=>document.querySelectorAll(sel).forEach((e,i)=>{if(e.offsetParent===null)return;L.push({sel,i,kind,key:e.dataset.k||e.dataset.dr||e.dataset.v||e.id,label:(e.getAttribute("aria-label")||e.title||e.parentElement.textContent||"").trim().slice(0,60)})});
   q("#tgt-opt input[type=checkbox],#sit input[type=checkbox]","ck");q("#tgt-opt input[type=number],#sit input[type=number]","num");q("#tgt-opt button[data-k]","btn");
   q("#pot .ob,#pray .ob,#m-type .ob,#m-stance .ob,#r-stance .ob,#g-stance .ob,#thrall .ob,#buffs .ob","btn");q("#dr button[data-dr]","btn");q("#dr input[type=checkbox]","ck");q("#slay,#kdiary","ck");q("#lv-atk,#lv-str,#lv-rng,#lv-mag","num");return L});
  for(const c of ctl){n++;const before=await read();
   const h=p.locator(c.sel).nth(c.i);
   if(c.kind==="ck")await h.click();else if(c.kind==="btn")await h.click();else{const v=await h.inputValue();const x=+v||0,nv=c.key==="hpCur"?"20":c.key==="chDist"?"7":String(x>10?x-7:x>1?x-1:x+1);await h.fill(nv);await h.dispatchEvent("input")}
   await p.waitForTimeout(30);const after=await read(),exp=await expect();
   for(const k of ["max","acc","dps","ttk"])if(after[k]!==exp[k])fails.push(sc.mon+" / "+c.label+": shown "+k+" "+after[k]+" but the engine says "+exp[k]);
   if(!after.eq.includes(exp.dps)||!after.eq.includes("Max "+exp.max))fails.push(sc.mon+" / "+c.label+": strip under the gear is stale ("+after.eq+")");
   const changed=["max","acc","dps","ttk"].some(k=>after[k]!==before[k]);
   if(process.argv.includes("-d")&&sc.must&&sc.must.includes(c.key))console.log("  "+sc.mon+" "+sc.style+" "+c.key+": "+JSON.stringify(before)+" -> "+JSON.stringify(after));
   if(!changed)noEff.push(sc.mon+" ["+sc.style+"] / "+c.key);
   if(sc.must&&sc.must.includes(c.key)&&!changed){/* a boss option may need its partner off (e.g. backstab while untethered): judged below */sc.miss=(sc.miss||[]).concat(c.key)}
   else if(sc.must&&sc.must.includes(c.key))sc.ok=(sc.ok||[]).concat(c.key)}
  for(const k of sc.must||[])if(!(sc.ok||[]).includes(k))fails.push(sc.mon+": option "+k+" "+(ctl.some(c=>c.key===k)?"changes nothing on screen":"isn't shown"))}
 console.log(n+" control clicks across "+SC.length+" setups, "+fails.length+" problems");for(const f of fails)console.log("✗ "+f);
 if(process.argv.includes("-v"))console.log("no visible effect (fine when the option doesn't apply):\n  "+noEff.join("\n  "));
 if(errs.length)console.log("page errors:",errs.slice(0,5));
 await b.close();process.exit(fails.length?1:0)})();
