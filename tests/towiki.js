// Translate one of our test cases (plus what our page resolved: attack type, spell) into a wiki-calculator case.
const POT={melee:[[],["ATTACK","STRENGTH"],["SUPER_COMBAT"],["OVERLOAD_PLUS"],["SMELLING_SALTS"],["SUPER_COMBAT"]],ranged:[[],["RANGING"],["OVERLOAD_PLUS"],["SMELLING_SALTS"]],magic:[[],["MAGIC"],["IMBUED_HEART"],["SATURATED_HEART"],["OVERLOAD_PLUS"],["SMELLING_SALTS"]]};
const PRAY={melee:[[],["CLARITY_OF_THOUGHT","BURST_OF_STRENGTH"],["IMPROVED_REFLEXES","SUPERHUMAN_STRENGTH"],["INCREDIBLE_REFLEXES","ULTIMATE_STRENGTH"],["CHIVALRY"],["PIETY"],["ZEAL"]],ranged:[[],["SHARP_EYE"],["HAWK_EYE"],["EAGLE_EYE"],["DEADEYE"],["RIGOUR"]],magic:[[],["MYSTIC_WILL"],["MYSTIC_LORE"],["MYSTIC_MIGHT"],["MYSTIC_VIGOUR"],["AUGURY"]]};
const cap=s=>s[0].toUpperCase()+s.slice(1);
module.exports=function toWiki(c,ours){
 const st=c.style||"melee",set=c.set||{},lv=c.lv||{};
 const w={mon:c.mon.replace(/ \(edited\)$/,""),eq:Object.assign({},ours.gear),skills:{atk:lv.atk??99,str:lv.str??99,ranged:lv.rng??99,magic:lv.mag??99},pots:POT[st][c.pot||0],prayers:PRAY[st][c.pray||0],spec:!!c.spec,buffs:{},inputs:{}};
 if(st==="melee")w.style={type:ours.mtype,stance:cap(c.mstance||"aggressive")};
 else if(st==="ranged"){w.style={type:"ranged",stance:cap(c.rstance||"rapid")};if(/chinchompa/i.test(ours.gear.weapon||""))w.style.name={accurate:"Short fuse",rapid:"Medium fuse",longrange:"Long fuse"}[c.rstance||"rapid"];if(ours.dart)w.dart=ours.dart}
 else if(ours.powered)w.style={type:"magic",stance:(c.gstance||"normal")==="normal"?"Accurate":"Longrange"};
 else {w.style={type:"magic",stance:"Autocast"};w.spell=ours.spellName}
 const b=w.buffs;b.onSlayerTask=!!set.slay;b.kandarinDiary=set.kdiary!==false;b.inWilderness=!!set.wildy;b.forinthrySurge=!!set.fSurge;
 b.soulreaperStacks=set.srStacks??5;if(set.chDist)b.chinchompaDistance=set.chDist;
 const bf=c.buffs||{};b.fragmentOfWind=!!bf.wind;b.fragmentOfWater=!!bf.water;b.fragmentOfEarth=!!bf.earth;b.fragmentOfFire=!!bf.fire;b.markOfDarknessSpell=!!bf.mark;b.chargeSpell=!!bf.charge;b.usingSunfireRunes=!!bf.sunfire;
 if(set.hpLv){w.skills.hp=set.hpLv;w.boosts={hp:(set.hpCur??set.hpLv)-set.hpLv}}
 const d=c.dr||{},I=w.inputs;I.defenceReductions={vulnerability:d.vuln===1,accursed:!!d.acc,elderMaul:d.em||0,dwh:d.dwh||0,arclight:d.arc||0,emberlight:d.emb||0,bgs:d.bgs||0,tonalztic:d.ton||0,seercull:0,ayak:d.ayak||0};
 if(set.toaLvl!=null)I.toaInvocationLevel=set.toaLvl;if(set.toaPath!=null)I.toaPathLevel=set.toaPath;
 const party=set.toaParty??set.tobParty??set.coxParty;if(party!=null)I.partySize=party;else if(/^(The Maiden|Pestilent|Nylocas|Sotetseg|Xarpus|Verzik)/.test(c.mon))I.partySize=5;
 if(/Challenge Mode/.test(c.mon))I.isFromCoxCm=true;
 if(c.wiki){if(c.wiki.mon)w.mon=c.wiki.mon;if(c.wiki.phase)I.phase=c.wiki.phase}
 return w};
