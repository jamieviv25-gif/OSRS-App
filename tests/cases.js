// Every user-facing option, toggle, boost, passive, set effect and boss setting, each as an off/on pair of cases.
// ref "wiki": both sides are checked against the wiki DPS calculator's engine (max hit, accuracy, DPS, kill time).
// expect(off,on): hand-written wiki-sourced rule for options the wiki calculator doesn't have.
const M={gear:{weapon:"Abyssal whip",head:"Neitiznot faceguard",neck:"Amulet of torture",cape:"Infernal cape",body:"Bandos chestplate",legs:"Bandos tassets",hands:"Ferocious gloves",feet:"Primordial boots",ring:"Ultor ring",shield:"Avernic defender"},mon:"General Graardor",style:"melee",pot:2,pray:5,mstance:"aggressive"};
const RG={gear:{weapon:"Armadyl crossbow",ammo:"Dragon bolts",head:"Armadyl helmet",body:"Armadyl chestplate",legs:"Armadyl chainskirt",neck:"Necklace of anguish",cape:"Ava's assembler",hands:"Zaryte vambraces",feet:"Pegasian boots",ring:"Venator ring"},mon:"General Graardor",style:"ranged",pot:1,pray:5,rstance:"rapid"};
const MG={gear:{weapon:"Kodai wand",head:"Ancestral hat",body:"Ancestral robe top",legs:"Ancestral robe bottom",neck:"Occult necklace",cape:"Imbued saradomin cape",hands:"Tormented bracelet",feet:"Eternal boots",ring:"Magus ring",shield:"Elidinis' ward (f)"},mon:"General Graardor",style:"magic",pot:3,pray:5,spell:"Fire Surge"};
const mix=(b,o)=>{const r=JSON.parse(JSON.stringify(b));for(const k in o){if(k==="gear")Object.assign(r.gear,o.gear);else if(o[k]&&typeof o[k]==="object"&&!Array.isArray(o[k])&&r[k]&&typeof r[k]==="object")Object.assign(r[k],o[k]);else r[k]=o[k]}for(const sl in r.gear)if(r.gear[sl]===null)delete r.gear[sl];return r};
const C=[];const W=(id,base,on,off)=>C.push({id,off:off?mix(base,off):base,on:mix(base,on),ref:"wiki"});
const X=(id,base,on,expect,off)=>C.push({id,off:off?mix(base,off):base,on:mix(base,on),expect});
const near=(a,b,t=1e-9)=>Math.abs(a-b)<=t*Math.max(1,Math.abs(b));
/* ---- melee: boosts, prayers, stances, levels ---- */
for(let i=1;i<=5;i++)W("melee potion "+i,M,{pot:i},{pot:0});
for(let i=1;i<=6;i++)W("melee prayer "+i,M,{pray:i},{pray:0});
for(const s of ["accurate","controlled","defensive"])W("melee stance "+s,M,{mstance:s});
for(const t of ["stab","slash","crush"])W("attack type "+t,mix(M,{gear:{weapon:"Zamorakian hasta"}}),{mtype:t});
W("attack level 80",M,{lv:{atk:80,str:99}});W("strength level 80",M,{lv:{atk:99,str:80}});
/* ---- melee set effects and passives ---- */
W("slayer task + slayer helmet (i)",mix(M,{mon:"Abyssal demon (Catacombs of Kourend)",gear:{head:"Slayer helmet (i)"}}),{set:{slay:true}});
W("slayer task + black mask (i)",mix(M,{mon:"Abyssal demon (Catacombs of Kourend)",gear:{head:"Black mask (i)"}}),{set:{slay:true}});
for(const s of ["Salve amulet","Salve amulet (e)","Salve amulet(i)","Salve amulet(ei)"])W("melee "+s+" vs undead",mix(M,{mon:"Vet'ion (Normal)"}),{gear:{neck:s}});
W("salve(ei) beats slayer helm",mix(M,{mon:"Vet'ion (Normal)",gear:{head:"Slayer helmet (i)",neck:"Salve amulet(ei)"}}),{set:{slay:true}});
W("void melee",M,{gear:{head:"Void melee helm",body:"Void knight top",legs:"Void knight robe",hands:"Void knight gloves"}});
W("elite void melee",M,{gear:{head:"Void melee helm",body:"Elite void top",legs:"Elite void robe",hands:"Void knight gloves"}});
W("inquisitor's set crush",mix(M,{gear:{weapon:"Inquisitor's mace"}}),{gear:{head:"Inquisitor's great helm",body:"Inquisitor's hauberk",legs:"Inquisitor's plateskirt"}});
W("inquisitor's on slash (no bonus)",M,{gear:{head:"Inquisitor's great helm",body:"Inquisitor's hauberk",legs:"Inquisitor's plateskirt"}});
W("obsidian set + tzhaar weapon",mix(M,{gear:{weapon:"Tzhaar-ket-om",shield:null}}),{gear:{head:"Obsidian helmet",body:"Obsidian platebody",legs:"Obsidian platelegs"}});
W("berserker necklace + tzhaar",mix(M,{gear:{weapon:"Tzhaar-ket-om",shield:null,head:"Obsidian helmet",body:"Obsidian platebody",legs:"Obsidian platelegs"}}),{gear:{neck:"Berserker necklace"}});
W("dragon hunter lance vs dragon",mix(M,{mon:"Vorkath (Post-quest)"}),{gear:{weapon:"Dragon hunter lance"}});
for(const w of ["Arclight (Charged)","Emberlight","Darklight","Silverlight (Normal)"])W(w+" demonbane",mix(M,{mon:"Abyssal demon (Catacombs of Kourend)"}),{gear:{weapon:w}});
W("arclight vs duke (70% demonbane)",mix(M,{mon:"Duke Sucellus (Post-quest, Awake)"}),{gear:{weapon:"Arclight (Charged)"}});
W("keris partisan vs kalphite",mix(M,{mon:"Kalphite Queen (Crawling)"}),{gear:{weapon:"Keris partisan"}});
W("keris partisan of breaching vs kalphite",mix(M,{mon:"Kalphite Queen (Crawling)"}),{gear:{weapon:"Keris partisan of breaching"}});
W("colossal blade size",mix(M,{gear:{shield:null}}),{gear:{weapon:"Colossal blade"}});
W("osmumten's fang stab",M,{gear:{weapon:"Osmumten's fang"},mtype:"stab"});
W("osmumten's fang slash",M,{gear:{weapon:"Osmumten's fang"},mtype:"slash"});
W("fang inside ToA",mix(M,{mon:"Ba-Ba",set:{toaLvl:300}}),{gear:{weapon:"Osmumten's fang"},mtype:"stab"});
W("scythe of vitur vs large",mix(M,{gear:{shield:null}}),{gear:{weapon:"Scythe of Vitur (Charged)"}});
W("scythe vs small target",mix(M,{mon:"Abyssal demon (Catacombs of Kourend)",gear:{shield:null}}),{gear:{weapon:"Scythe of Vitur (Charged)"}});
W("dharok's at 20 hp",mix(M,{gear:{weapon:"Dharok's greataxe",head:"Dharok's helm",body:"Dharok's platebody",legs:"Dharok's platelegs",shield:null},set:{hpLv:99,hpCur:99}}),{set:{hpLv:99,hpCur:20}});
W("verac's set",mix(M,{gear:{weapon:"Verac's flail",shield:null}}),{gear:{head:"Verac's helm",body:"Verac's brassard",legs:"Verac's plateskirt"}});
W("torag's hammers",mix(M,{gear:{shield:null}}),{gear:{weapon:"Torag's hammers"}});
for(const k of [0,1,3,5])W("soulreaper axe "+k+" stacks",mix(M,{gear:{weapon:"Soulreaper axe",shield:null}}),{set:{srStacks:k}},{set:{srStacks:5}});
W("viggora's chainmace in wilderness",mix(M,{mon:"Revenant knight",gear:{weapon:"Viggora's chainmace"},set:{wildy:false}}),{set:{wildy:true}});
W("avarice vs revenants",mix(M,{mon:"Revenant knight"}),{gear:{neck:"Amulet of avarice"}});
W("avarice + forinthry surge",mix(M,{mon:"Revenant knight",gear:{neck:"Amulet of avarice"}}),{set:{fSurge:true}});
W("dual macuahuitl",mix(M,{gear:{shield:null}}),{gear:{weapon:"Dual macuahuitl"}});
W("blood moon set + macuahuitl",mix(M,{gear:{shield:null,weapon:"Dual macuahuitl"}}),{gear:{head:"Blood moon helm",body:"Blood moon chestplate",legs:"Blood moon tassets"}});
W("leaf-bladed battleaxe vs kurask",mix(M,{mon:"Kurask (Normal)",gear:{shield:null,weapon:"Leaf-bladed sword"}}),{gear:{weapon:"Leaf-bladed battleaxe"}});
W("barronite mace vs golem",mix(M,{mon:"Ancient Guardian (Golem)"}),{gear:{weapon:"Barronite mace"}});
W("gadderhammer vs shade",mix(M,{mon:"Loar Shade (Shade)"}),{gear:{weapon:"Gadderhammer"}});
W("corp: spear vs whip",mix(M,{mon:"Corporeal Beast"}),{gear:{weapon:"Zamorakian spear"},mtype:"stab"});
X("tormented demon unshielded",mix(M,{mon:"Tormented Demon (Shielded)"}),{mon:"Tormented Demon (Unshielded)"},(off,on)=>on.acc===1&&on.eT===off.eT&&on.dps>off.dps?null:"unshielded with slash: always hits, no tick or damage bonus (crush/heavy/spell only)");
/* ---- melee special attacks ---- */
for(const w of ["Dragon claws","Burning claws","Voidwaker","Armadyl godsword","Bandos godsword","Elder maul","Dragon warhammer","Dragon dagger","Abyssal dagger","Dragon mace","Dragon longsword","Crystal halberd","Osmumten's fang","Dragon scimitar","Abyssal whip","Ancient godsword","Soulreaper axe"])
 W("spec "+w,mix(M,{gear:{weapon:w,shield:/claws|godsword|maul|warhammer|halberd|axe/i.test(w)?null:"Avernic defender"}}),{spec:true});
/* ---- defence reduction ---- */
for(const [k,v] of [["vuln",1],["acc",1],["em",1],["em",3],["dwh",1],["dwh",2],["arc",2],["emb",2],["bgs",80],["ton",3]])W("drain "+k+" "+v,M,{dr:{[k]:v}});
for(const v of [30,100,400])W("Eye of Ayak drain "+v,MG,{dr:{ayak:v}});
W("Eye of Ayak drain on Yama (magic stance)",mix(MG,{mon:"Yama (Normal)",set:{yamaDuo:false},wiki:{phase:"Tank using magic"}}),{dr:{ayak:50}});
W("Eye of Ayak drain works on Verzik (immune to stat drains)",mix(MG,{mon:"Verzik Vitur (Normal mode, Phase 3)"}),{dr:{ayak:20}});
X("Eye of Ayak drain stacks with accursed sceptre",mix(MG,{dr:{acc:1}}),{dr:{ayak:40}},(off,on)=>on.dR<off.dR&&on.acc>off.acc?null:"defence roll should fall further");
X("Eye of Ayak drain: magic defence below 0 stays put",mix(MG,{mon:"Zulrah (Serpentine)"}),{dr:{ayak:50}},(off,on)=>on.dR===off.dR?null:"must not change");
X("Eye of Ayak drain: Yama −30 stance stays put",mix(MG,{mon:"Yama (Normal)",set:{yamaMag:false}}),{dr:{ayak:50}},(off,on)=>on.dR===off.dR?null:"must not change");
X("Eye of Ayak drain: Archive Guardian immune",mix(MG,{mon:"Archive Guardian (Grounded)"}),{dr:{ayak:50}},(off,on)=>on.dR===off.dR?null:"must not change");
X("Eye of Ayak drain: melee unaffected",M,{dr:{ayak:50}},(off,on)=>on.dR===off.dR&&near(on.dps,off.dps)?null:"must not change melee");
W("arclight drain on demon",mix(M,{mon:"Abyssal demon (Catacombs of Kourend)"}),{dr:{arc:2}});
W("drain floor (Nex)",mix(M,{mon:"Nex"}),{dr:{em:5}});
/* ---- ranged ---- */
for(let i=1;i<=3;i++)W("ranged potion "+i,RG,{pot:i},{pot:0});
for(let i=1;i<=5;i++)W("ranged prayer "+i,RG,{pray:i},{pray:0});
for(const s of ["accurate","longrange"])W("ranged stance "+s,RG,{rstance:s});
W("ranged level 80",RG,{lv:{rng:80}});
W("twisted bow vs high magic",mix(RG,{mon:"Zulrah (Serpentine)",gear:{weapon:"Magic shortbow",ammo:"Amethyst arrow"}}),{gear:{weapon:"Twisted bow",ammo:"Dragon arrow"}});
W("twisted bow in CoX (cap 350)",mix(RG,{mon:"Great Olm (Head (Normal))",gear:{weapon:"Magic shortbow",ammo:"Amethyst arrow"}}),{gear:{weapon:"Twisted bow",ammo:"Dragon arrow"}});
W("dragon hunter crossbow vs dragon",mix(RG,{mon:"Vorkath (Post-quest)"}),{gear:{weapon:"Dragon hunter crossbow"}});
W("DHCB + slayer helm",mix(RG,{mon:"Vorkath (Post-quest)",gear:{weapon:"Dragon hunter crossbow",head:"Slayer helmet (i)"}}),{set:{slay:true}});
W("ranged slayer helm (i)",mix(RG,{mon:"Abyssal demon (Catacombs of Kourend)",gear:{head:"Slayer helmet (i)"}}),{set:{slay:true}});
W("ranged salve(ei)",mix(RG,{mon:"Vet'ion (Normal)"}),{gear:{neck:"Salve amulet(ei)"}});
W("ranged salve(e) (melee only)",mix(RG,{mon:"Vet'ion (Normal)"}),{gear:{neck:"Salve amulet (e)"}});
W("void ranged",RG,{gear:{head:"Void ranger helm",body:"Void knight top",legs:"Void knight robe",hands:"Void knight gloves"}});
W("elite void ranged",RG,{gear:{head:"Void ranger helm",body:"Elite void top",legs:"Elite void robe",hands:"Void knight gloves"}});
for(const [n,g] of [["1",{head:"Crystal helm"}],["3",{head:"Crystal helm",legs:"Crystal legs"}],["6",{head:"Crystal helm",legs:"Crystal legs",body:"Crystal body"}]])W("crystal armour "+n+" + bofa",mix(RG,{gear:{weapon:"Bow of faerdhinen",ammo:null}}),{gear:g});
for(const b of ["Ruby","Diamond","Dragonstone","Onyx","Opal","Pearl"]){W(b+" dragon bolts (e)",RG,{gear:{ammo:b+" dragon bolts (e)"}});
 W(b+" bolts: kandarin diary",mix(RG,{gear:{ammo:b+" dragon bolts (e)"},set:{kdiary:false}}),{set:{kdiary:true}})}
W("zaryte crossbow ruby",mix(RG,{gear:{weapon:"Zaryte crossbow",ammo:"Ruby dragon bolts (e)"}}),{gear:{ammo:"Diamond dragon bolts (e)"}});
W("zaryte crossbow spec",mix(RG,{gear:{weapon:"Zaryte crossbow",ammo:"Diamond dragon bolts (e)"}}),{spec:true});
W("ACB spec",mix(RG,{gear:{ammo:"Diamond dragon bolts (e)"}}),{spec:true});
W("dragonstone vs dragon (no effect)",mix(RG,{mon:"Vorkath (Post-quest)",gear:{ammo:"Dragon bolts"}}),{gear:{ammo:"Dragonstone dragon bolts (e)"}});
W("onyx vs undead (no effect)",mix(RG,{mon:"Vet'ion (Normal)",gear:{ammo:"Dragon bolts"}}),{gear:{ammo:"Onyx dragon bolts (e)"}});
for(const d of [1,4,7])for(const s of ["accurate","rapid","longrange"])W("chinchompa "+s+" at "+d,mix(RG,{gear:{weapon:"Black chinchompa",ammo:null},set:{chDist:4}}),{rstance:s,set:{chDist:d}});
W("eclipse atlatl uses strength",mix(RG,{gear:{weapon:"Eclipse atlatl",ammo:"Atlatl dart"}}),{lv:{str:80}});
W("scorching bow vs demon",mix(RG,{mon:"Abyssal demon (Catacombs of Kourend)",gear:{weapon:"Magic shortbow",ammo:"Amethyst arrow"}}),{gear:{weapon:"Scorching bow",ammo:"Dragon arrow"}});
W("webweaver in wilderness",mix(RG,{mon:"Revenant knight",gear:{weapon:"Webweaver bow",ammo:null},set:{wildy:false}}),{set:{wildy:true}});
W("craw's bow in wilderness",mix(RG,{mon:"Revenant knight",gear:{weapon:"Craw's bow",ammo:null},set:{wildy:false}}),{set:{wildy:true}});
W("dizana's quiver",mix(RG,{gear:{weapon:"Twisted bow",ammo:"Dragon arrow"}}),{gear:{cape:"Dizana's quiver"}});
W("karil's set + damned",mix(RG,{gear:{weapon:"Karil's crossbow",ammo:"Bolt rack",neck:"Amulet of the damned"}}),{gear:{head:"Karil's coif",body:"Karil's leathertop",legs:"Karil's leatherskirt"}});
W("tonalztics of ralos",RG,{gear:{weapon:"Tonalztics of ralos",ammo:null}});
W("holy water vs demon",mix(RG,{mon:"Abyssal demon (Catacombs of Kourend)",gear:{weapon:"Holy water",ammo:null}}),{pray:3});
for(const w of [["Toxic blowpipe",null],["Heavy ballista","Dragon javelin"],["Magic shortbow (i)","Amethyst arrow"],["Dark bow","Dragon arrow"],["Webweaver bow",null],["Dragon knife",null],["Eclipse atlatl","Atlatl dart"]])
 W("spec "+w[0],mix(RG,{gear:{weapon:w[0],ammo:w[1]}}),{spec:true});
/* ---- magic ---- */
for(let i=1;i<=5;i++)W("magic potion "+i,MG,{pot:i},{pot:0});
for(let i=1;i<=5;i++)W("magic prayer "+i,MG,{pray:i},{pray:0});
W("magic level 85",MG,{lv:{mag:85}});
W("magic level 75 (surge tier)",MG,{lv:{mag:75},spell:"Fire Wave"});
for(const sp of ["Ice Barrage","Blood Barrage","Fire Wave","Fire Blast","Fire Bolt","Fire Strike","Water Surge","Earth Surge","Wind Surge","Ice Blitz","Blood Blitz","Undead Grasp","Smoke Barrage","Shadow Barrage"])W("spell "+sp,MG,{spell:sp});
W("powered staff longrange",mix(MG,{gear:{weapon:"Trident of the swamp"},spell:null}),{gstance:"longrange"});
for(const w of ["Trident of the seas","Trident of the swamp","Sanguinesti staff","Tumeken's shadow","Warped sceptre","Accursed sceptre","Eye of ayak","Thammaron's sceptre","Bone staff","Dawnbringer"])W("powered staff "+w,mix(MG,{spell:null}),{gear:{weapon:w,shield:w==="Tumeken's shadow"?null:"Elidinis' ward (f)"}});
W("tumeken's shadow in ToA",mix(MG,{mon:"Ba-Ba",set:{toaLvl:300},gear:{shield:null},spell:null}),{gear:{weapon:"Tumeken's shadow"}});
W("void mage",MG,{gear:{head:"Void mage helm",body:"Void knight top",legs:"Void knight robe",hands:"Void knight gloves"}});
W("elite void mage",MG,{gear:{head:"Void mage helm",body:"Elite void top",legs:"Elite void robe",hands:"Void knight gloves"}});
W("magic slayer helm (i)",mix(MG,{mon:"Abyssal demon (Catacombs of Kourend)",gear:{head:"Slayer helmet (i)"}}),{set:{slay:true}});
W("magic salve(ei)",mix(MG,{mon:"Vet'ion (Normal)"}),{gear:{neck:"Salve amulet(ei)"}});
W("magic salve(i)",mix(MG,{mon:"Vet'ion (Normal)"}),{gear:{neck:"Salve amulet(i)"}});
W("smoke battlestaff",mix(MG,{gear:{weapon:"Mystic smoke staff"}}),{gear:{weapon:"Smoke battlestaff"}});
W("virtus set with ancients",mix(MG,{spell:"Ice Barrage"}),{gear:{head:"Virtus mask",body:"Virtus robe top",legs:"Virtus robe bottom"}});
W("tome of fire",mix(MG,{gear:{shield:"Mage's book"}}),{gear:{shield:"Tome of fire"}});
W("tome of water",mix(MG,{spell:"Water Surge",gear:{shield:"Mage's book"}}),{gear:{shield:"Tome of water"}});
W("chaos gauntlets bolt",mix(MG,{spell:"Fire Bolt"}),{gear:{hands:"Chaos gauntlets"}});
W("charge + zamorak cape",mix(MG,{spell:"Flames of Zamorak",gear:{weapon:"Zamorak staff",cape:"Imbued zamorak cape"}}),{buffs:{charge:true}});
W("charge without god cape",mix(MG,{spell:"Flames of Zamorak",gear:{weapon:"Zamorak staff"}}),{buffs:{charge:true}});
W("dark demonbane",mix(MG,{mon:"Abyssal demon (Catacombs of Kourend)",spell:"Fire Surge"}),{spell:"Dark Demonbane"});
W("mark of darkness",mix(MG,{mon:"Abyssal demon (Catacombs of Kourend)",spell:"Dark Demonbane"}),{buffs:{mark:true}});
W("mark of darkness + purging staff",mix(MG,{mon:"Abyssal demon (Catacombs of Kourend)",spell:"Dark Demonbane",gear:{weapon:"Purging staff"}}),{buffs:{mark:true}});
for(const [k,s] of [["fire","Fire Surge"],["water","Water Surge"],["earth","Earth Surge"],["wind","Wind Surge"]])W("fragment "+k,mix(MG,{spell:s}),{buffs:{[k]:true}});
W("fragment on wrong element",MG,{buffs:{water:true}});
W("sunfire runes",MG,{buffs:{sunfire:true}});
W("elemental weakness (fire)",mix(MG,{mon:"Vorkath (Post-quest)",spell:"Water Surge"}),{spell:"Fire Surge"});
W("confliction gauntlets",MG,{gear:{hands:"Confliction gauntlets"}});
W("brimstone ring",MG,{gear:{ring:"Brimstone ring"}});
W("ahrim's set + damned",mix(MG,{gear:{weapon:"Ahrim's staff",neck:"Amulet of the damned"}}),{gear:{head:"Ahrim's hood",body:"Ahrim's robetop",legs:"Ahrim's robeskirt"}});
W("dragon hunter wand vs dragon",mix(MG,{mon:"Vorkath (Post-quest)"}),{gear:{weapon:"Dragon hunter wand"}});
W("twinflame staff",mix(MG,{spell:"Fire Wave"}),{gear:{weapon:"Twinflame staff"}});
W("harmonised staff",MG,{gear:{weapon:"Harmonised nightmare staff"}});
W("magic dart on task with slayer's staff (e)",mix(MG,{mon:"Abyssal demon (Catacombs of Kourend)",spell:"Magic Dart",gear:{weapon:"Slayer's staff (e)"}}),{set:{slay:true}});
for(const w of ["Volatile nightmare staff","Eye of ayak","Accursed sceptre (a)"])W("spec "+w,mix(MG,{gear:{weapon:w},spell:w==="Volatile nightmare staff"||w==="Accursed sceptre (a)"?"Fire Surge":null}),{spec:true});
/* ---- target settings ---- */
for(const [l,p] of [[0,0],[150,2],[300,4],[500,6]])W("ToA raid level "+l+" path "+p,mix(M,{mon:"Zebak (Normal)",set:{toaLvl:0,toaPath:0,toaParty:1}}),{set:{toaLvl:l,toaPath:p}});
for(const n of [2,3,4,8])W("ToA party "+n,mix(M,{mon:"Zebak (Normal)",set:{toaLvl:300,toaParty:1}}),{set:{toaParty:n}});
for(const n of [1,3,4])W("ToB party "+n,mix(M,{mon:"Verzik Vitur (Normal mode, Phase 3)",set:{tobParty:5}}),{set:{tobParty:n}});
for(const n of [1,3,4])W("ToB entry party "+n,mix(M,{mon:"Verzik Vitur (Entry mode, Phase 3)",set:{tobParty:5}}),{set:{tobParty:n}});
/* Ruby bolts take a share of the HP the boss really has: in a trio a Nylocas Prinkipas has 300, not 400 */
for(const w of ["Armadyl crossbow","Zaryte crossbow"])W("ruby bolts use the party's boss HP, "+w,mix(RG,{mon:"Nylocas Prinkipas (Magic)",gear:{weapon:w,ammo:"Ruby dragon bolts (e)"},set:{tobParty:5}}),{set:{tobParty:3}});
W("ruby bolts use ToA raid level HP",mix(RG,{mon:"Obelisk (Tombs of Amascut)",gear:{weapon:"Zaryte crossbow",ammo:"Ruby dragon bolts (e)"},set:{toaLvl:0,toaParty:1}}),{set:{toaLvl:300}});
for(const n of [2,5,10])W("CoX party "+n,mix(M,{mon:"Tekton (Normal)",set:{coxParty:1}}),{set:{coxParty:n}});
W("vardorvis defence over HP",mix(M,{mon:"Vardorvis (Post-quest)"}),{pray:6});
/* ---- options the wiki calculator doesn't have: hand-written wiki rules ---- */
const ratio=(on,off,k,tol=1)=>Math.abs(on.max-Math.floor(off.max*k))<=tol;
X("Ocellus P3 backstab +10%",mix(M,{mon:"Ocellus (Phase 3)",gear:{weapon:"Soulreaper axe",shield:null}}),{set:{ocBs:true}},(off,on)=>
 on.max===Math.floor(off.max*11/10)&&near(on.acc,off.acc)&&on.dps/off.dps>1.07&&on.dps/off.dps<1.11&&on.ttk<off.ttk?null:"max should be floor(max*1.1), accuracy same, DPS ~+10%, kill faster");
X("Ocellus P3 backstab off while untethered",mix(M,{mon:"Ocellus (Phase 3)",set:{ocUn:true}}),{set:{ocBs:true}},(off,on)=>on.max===off.max&&near(on.dps,off.dps)?null:"backstab must do nothing while untethered");
X("Ocellus P3 untethered (ranged/magic def 100)",mix(RG,{mon:"Ocellus (Phase 3)"}),{set:{ocUn:true}},(off,on)=>on.max===off.max&&on.acc!==off.acc?null:"accuracy should change (defence 100), max not");
X("Abyssal Sire transition halves damage",mix(M,{mon:"Abyssal Sire (Phase 1)"}),{set:{sireT:true}},(off,on)=>on.max===Math.floor(off.max/2)&&near(on.acc,off.acc)&&near(on.dps*2,off.dps,0.03)?null:"max and DPS should halve");
X("Yama duo halves HP",mix(M,{mon:"Yama (Normal)",set:{yamaDuo:false}}),{set:{yamaDuo:true}},(off,on)=>on.hp===Math.ceil(off.hp/2)&&on.max===off.max&&near(on.dps,off.dps)&&on.ttk<off.ttk*0.6?null:"HP should halve, kill time roughly halve, max/DPS same");
for(const t of [1,2,3])X("thrall tier "+t,M,{set:{thrall:String(t)}},(off,on)=>near(on.dps-off.dps,t/2/2.4,1e-6)&&on.max===off.max&&on.ttk<off.ttk?null:"DPS should rise by max/2/2.4 and kill time fall");
X("vulnerability tome (15%)",M,{dr:{vuln:2}},(off,on)=>on.dR<off.dR&&on.acc>off.acc?null:"defence roll should fall");
X("bone dagger drain",M,{dr:{bone:30}},(off,on)=>on.dR<off.dR?null:"defence roll should fall");
X("max drain toggle",M,{set:{drMax:true}},(off,on)=>on.acc>off.acc?null:"accuracy should rise");
X("Pestilent Bloat: max drain does nothing",mix(RG,{mon:"Pestilent Bloat (Normal)"}),{set:{drMax:true}},(off,on)=>near(on.acc,off.acc)?null:"Bloat resets defence: no drain");
X("Wardens core: melee always max ×5",mix(M,{mon:"Tumeken's Warden (Core)"}),{pray:6},(off,on)=>on.acc===1&&on.max>off.max&&near(on.per,on.max,1e-9)?null:"always hits its max, max includes ×5");
X("Ocellus P4 void chain speed-up",mix(M,{mon:"Ocellus (Phase 4, Ground)",gear:{weapon:"Soulreaper axe",shield:null}}),{pray:6},(off,on)=>on.eT===2&&off.eT===2&&on.max===Math.floor(on.maxRoll*2/on.ticks)+1?null:"2-tick attacks; max shown includes the speed-up scaling (max×2/speed, +1)");
X("custom target: defence edit",M,{edit:{def:50}},(off,on)=>on.acc>off.acc&&on.max===off.max?null:"accuracy should rise, max not");
X("custom target: HP edit",M,{edit:{hp:100}},(off,on)=>on.ttk<off.ttk&&near(on.dps,off.dps)?null:"kill time should fall, DPS same");
X("custom target: undead tick + salve",mix(M,{gear:{neck:"Salve amulet(ei)"}}),{edit:{undead:true}},(off,on)=>on.max>off.max&&on.acc>off.acc?null:"salve should kick in");
X("attack speed box",mix(M,{gear:{weapon:"Obligator"}}),{set:{spdOv:{"Obligator":4}}},(off,on)=>on.ticks===4&&on.dps!==off.dps?null:"speed should change");

/* ---- boss phase settings (wiki calculator "phase" inputs) ---- */
W("Yama: tank not using magic",mix(MG,{mon:"Yama (Normal)",set:{yamaDuo:false},wiki:{phase:"Tank using magic"}}),{set:{yamaMag:false},wiki:{phase:"Tank not using magic"}});
for(const m of ["The Hueycoatl (Normal)","The Hueycoatl (Tail)"])W("Hueycoatl pillar: "+m,mix(M,{mon:m,mtype:"crush",gear:{weapon:"Inquisitor's mace"},wiki:{phase:"Without Pillar"}}),{set:{hueyP:true},wiki:{phase:"With Pillar"}});
for(const m of ["Branda the Fire Queen","Eldric the Ice King"])W("Titans out of melee range: "+m,mix(RG,{mon:m,wiki:{phase:"In Melee Range"}}),{set:{titOut:true},wiki:{phase:"Out of Melee Range"}});
const TD={wiki:{mon:"Tormented Demon (1)",phase:"Shielded"}};
W("Tormented demon defenceless",mix(M,{mon:"Tormented Demon (Shielded)",...TD}),{set:{tdDef:true},wiki:{phase:"Shielded (Defenceless)"}});
for(const [l,b] of [["crush",mix(M,{gear:{weapon:"Inquisitor's mace"},mtype:"crush"})],["slash",M],["crossbow",RG],["bow",mix(RG,{gear:{weapon:"Twisted bow",ammo:"Dragon arrow"}})],["spell",MG],["powered staff",mix(MG,{gear:{weapon:"Tumeken's shadow",shield:null},spell:null})]])
 W("Tormented demon unshielded: "+l,mix(b,{mon:"Tormented Demon (Shielded)",...TD}),{mon:"Tormented Demon (Unshielded)",wiki:{phase:"Unshielded"}});
const DOOM={mon:"Doom of Mokhaiotl (Delve 1) (level 558)",wiki:{mon:"Doom of Mokhaiotl (Delve 1)",phase:"Normal"}};
W("Doom burrowing",mix(M,DOOM),{set:{doomPh:"burrow"},wiki:{phase:"Burrowing"}});
W("Doom shielded (no demonbane)",mix(M,DOOM),{set:{doomPh:"shielded"},wiki:{phase:"Shielded"}});
W("Doom shielded with demonbane",mix(M,{...DOOM,gear:{weapon:"Emberlight"}}),{set:{doomPh:"shielded"},wiki:{phase:"Shielded"}});
for(const w of [["Inquisitor's mace","crush"],["Scythe of Vitur (Charged)","crush"],["Abyssal whip","slash"],["Dual macuahuitl","crush"]])
 W("Maggot King melee punish: "+w[0],mix(M,{mon:"Maggot King (Nearby)",gear:{weapon:w[0],shield:/Scythe|macu/.test(w[0])?null:"Avernic defender"},mtype:w[1],wiki:{phase:"Standard"}}),{set:{mkPun:true},wiki:{phase:"Melee Punish"}});
for(const ph of [["cleave","Sword Cleave"],["light","Perfect Lightning"]])for(const b of [M,mix(M,{gear:{weapon:"Dual macuahuitl",shield:null}}),RG,MG])
 W("Mad Angel "+ph[1]+": "+b.gear.weapon,mix(b,{mon:"Mad Angel (Post-quest)",wiki:{phase:"Standard"}}),{set:{maPh:ph[0]},wiki:{phase:ph[1]}});
for(let i=0;i<=4;i++)for(const b of [M,MG])W("Bork phase "+i+" "+b.style,mix(b,{mon:"Bork",wiki:{phase:"Smork HP 100% - 75%"}}),{set:{borkPh:i},wiki:{phase:["Smork HP 100% - 75%","Smork HP 75% - 50%","Smork HP 50% - 25%","Smork HP 25% - 0%","Stunned"][i]}});
X("Royal Titans elemental: splashes below +70 magic attack",mix(MG,{mon:"Fire elemental (Royal Titans)",spell:"Water Wave",gear:{weapon:"Water battlestaff",head:"Neitiznot faceguard",body:"Bandos chestplate",legs:"Bandos tassets",shield:null,neck:"Amulet of torture",hands:"Ferocious gloves"}}),{gear:{head:"Ancestral hat",body:"Ancestral robe top",legs:"Ancestral robe bottom",neck:"Occult necklace",hands:"Tormented bracelet",shield:"Elidinis' ward (f)"}},(off,on)=>off.acc<1&&on.acc===1&&near(off.dps,off.max*off.acc/3,1e-6)&&near(on.dps,on.max/3,1e-6)?null:"low magic attack should splash (DPS × accuracy), +70 should never splash");

/* deliberate differences from the wiki calculator (checked by hand rules instead, or only the fields named) */
const KNOWN={"spec Ancient godsword":["dps","ttk","the wiki calculator leaves out the +25 blood sacrifice hit (marks the spec partially implemented)"],
 "ACB spec":["acc","dps","ttk","the wiki calculator hasn't implemented the Armadyl crossbow spec (double accuracy, double bolt chance)"],
 "spec Eclipse atlatl":["max","acc","dps","ttk","the wiki calculator hasn't implemented it; ours needs the full Eclipse Moon set, so 0 without it"],
 "magic dart on task with slayer's staff (e)":["dps","ttk","wiki calculator bug: Magic Dart's max_hit is 0 in its spell list, so its accurate 0s aren't raised to 1"],
 "Bork phase 0 melee":["ttk","Bork HP: ours 1,650 (current wiki bucket), the wiki calculator's data has 1,500"],
 "vardorvis defence over HP":["ttk","ours lowers Vardorvis's Defence as his HP falls during the kill; the wiki's kill time keeps the full-HP Defence"]};
for(const c of C){if(KNOWN[c.id])c.known=KNOWN[c.id];if(/^Bork phase/.test(c.id))c.known=KNOWN["Bork phase 0 melee"]}
X("ACB spec doubles accuracy and bolt chance",mix(RG,{gear:{ammo:"Diamond dragon bolts (e)"}}),{spec:true},(off,on)=>near(on.aR,off.aR*2,1e-9)&&on.dps>off.dps*1.4?null:"attack roll should double");
X("AGS spec adds 25 per hit",mix(M,{gear:{weapon:"Armadyl godsword",shield:null}}),{gear:{weapon:"Ancient godsword"},spec:true},(off,on)=>on.per>0&&on.steps.some(x=>/Blood sacrifice/.test(x))?null:"blood sacrifice should be added");
module.exports=C;
