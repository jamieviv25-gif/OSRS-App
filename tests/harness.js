// In-page harness: T.run(case) sets the calculator to a case (fresh defaults) and returns what the page shows.
// case: {mon, style, gear:{slot:name}, lv:{atk,str,rng,mag}, pot, pray, mtype, mstance, rstance, gstance, spell, set:{S key: value}, dr:{}, buffs:{}, spec}
module.exports=`window.T={
 /* item names as written in the cases: exact, any case, else the first version "Name (…)" (charged/normal ones first) */
 res(n){if(item(n))return n;const l=n.toLowerCase();let r=ITEMS.find(x=>x[0].toLowerCase()===l);if(r)return r[0];
  const v=ITEMS.filter(x=>x[0].toLowerCase().startsWith(l+" ("));r=v.find(x=>/\\((Charged|Normal|Active|Unpoisoned|unp|Lit|Unfused|Standard|Full|Locked \\+ Charged)\\)$/.test(x[0]))||v[0];return r?r[0]:null},
 run(c){
  S=structuredClone(DEF);S.gearBy={};S.kitBy={};S.slay=false;S.dr={};S.drMax=false;S.buffs={};S.thrall="0";
  S.style=c.style||"melee";S.gear=Object.assign({},c.gear||{});
  for(const sl in S.gear){const n=T.res(S.gear[sl]);if(!n)return {err:"no item "+S.gear[sl]};S.gear[sl]=n}
  if(c.set&&c.set.spdOv){const o={};for(const k in c.set.spdOv)o[T.res(k)]=c.set.spdOv[k];c=Object.assign({},c,{set:Object.assign({},c.set,{spdOv:o})})}
  if(!MONL.find(x=>x[0]===c.mon))return {err:"no monster "+c.mon};
  pickMon(c.mon);
  const lv=c.lv||{};S["lv-atk"]=lv.atk??99;S["lv-str"]=lv.str??99;S["lv-rng"]=lv.rng??99;S["lv-mag"]=lv.mag??99;
  S.pot={melee:0,ranged:0,magic:0};S.pray={melee:0,ranged:0,magic:0};S.pot[S.style]=c.pot||0;S.pray[S.style]=c.pray||0;
  if(c.mtype)S["m-type"]=c.mtype;if(c.mstance)S["m-stance"]=c.mstance;if(c.rstance)S["r-stance"]=c.rstance;if(c.gstance)S["g-stance"]=c.gstance;
  if(c.spell!=null){const i=SPELLS.findIndex(s=>s[0]===c.spell);if(i<0)return {err:"no spell "+c.spell};S["g-spell"]=String(i)}
  Object.assign(S,c.set||{});S.dr=Object.assign({},c.dr||{});S.buffs=Object.assign({},c.buffs||{});
  if(c.edit)Object.assign(S.monStats,c.edit);
  if(S.style==="melee")S["m-type"]=validType(item(S.gear.weapon),S["m-type"]);
  if(S.drMax){S.dr=maxDrSet()}
  const R=compute({spec:!!c.spec}),t=R.dps>0?R.ttk():Infinity;
  return {max:R.max,norm:R.norm,maxRoll:R.maxRoll,dmax:R.dmax,acc:R.hc,dps:R.dps,ttk:isFinite(t)?t:null,per:R.per,eT:R.eT,td:R.td,hp:R.hp,aR:R.aR,dR:R.dR,ticks:R.ticks,mtype:S["m-type"],gear:Object.assign({},S.gear),dart:BPRE.test(S.gear.weapon||"")&&!S.gear.ammo?bpDart()[0]:null,spellName:S.style==="magic"?SPELLS[spellIdx()][0]:null,powered:S.style==="magic"&&!!SPELLS[spellIdx()][3],steps:R.steps.map(s=>s.join(": "))}},
 /* the same case through the page itself: paint() + calc() and read the numbers the user sees */
 shown(c){const r=T.run(c);if(r.err)return r;paint();
  const g=id=>document.getElementById(id).textContent;
  return {o_max:g("o-max"),o_acc:g("o-acc"),o_dps:g("o-dps"),o_ttk:g("o-ttk"),eq:g("eq-dps"),r}}
};"ok"`;
