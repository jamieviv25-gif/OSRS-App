// Enchanted bolts: the max hit shown is the normal one, with the bolt effect's max beside it. node procmax.js [screenshot path]
const {open}=require('./lib'),H=require('./harness');let fails=0;(async()=>{const {b,p,errs}=await open('http://localhost:8790/index.html');await p.evaluate(h=>__E(h),H);
const ok=(c,m)=>{console.log((c?'✓ ':'✗ ')+m);if(!c)fails++};
const M={weapon:"Ascension crossbows",head:"Masori mask (f)",body:"Masori body (f)",legs:"Masori chaps (f)",cape:"Dizana's quiver",neck:"Necklace of rupture",hands:"Zaryte vambraces",feet:"Avernic treads (max)",ring:"Venator ring"};
for(const [mon,g,pot,rstance,n,top] of [["General Graardor",{ammo:"Onyx ascension bolts (e)"},2,"accurate",37,44],["General Graardor",{ammo:"Diamond ascension bolts (e)"},1,"rapid",34,39],["General Graardor",{ammo:"Ascension bolts"},1,"rapid",33,33],["Pestilent Bloat (Normal)",{ammo:"Onyx ascension bolts (e)"},1,"rapid",34,34],["General Graardor",{weapon:"Zaryte crossbow",ammo:"Ruby dragon bolts (e)"},1,"rapid",48,56]]){
 const c={mon,style:"ranged",gear:{...M,...g},pot,pray:5,rstance};
 const r=await p.evaluate(c=>__E('(()=>{const r=T.shown('+JSON.stringify(c)+').r,g=i=>document.getElementById(i).textContent;return {real:r.max,plain:r.maxRoll,main:g("o-max"),proc:g("o-proc"),eq:g("eq-dps")}})()'),c);
 const want=n??r.plain,t=mon+', '+c.gear.weapon+', '+g.ammo+': '+r.main+' '+r.proc;
 ok(r.real===top&&r.main===String(want),t);
 ok(r.proc===(top>want?'max hit · '+top+' on bolt proc':'max hit'),'  label: '+r.proc);ok(r.eq.includes('Max '+want+(top>want?' ('+top+' proc)':'')),'  under the gear: '+r.eq);
 if(process.argv[2]&&n===37)await p.screenshot({path:process.argv[2]})}
console.log('page errors:',errs.length?errs:'none');await b.close();process.exit(fails||errs.length?1:0)})().catch(e=>{console.log(e);process.exit(1)});
