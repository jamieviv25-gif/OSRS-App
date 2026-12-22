// Picking a target from the search list must land on the highest-DPS style. node best.js <url> <character export folder>
const {open}=require('./lib'),fs=require('fs');const [,,url,EX]=process.argv;const rows=f=>{try{return JSON.parse(fs.readFileSync(EX+'/'+f+'.json')).items.filter(i=>i.quantity>0).map(i=>[i.id,i.name,i.quantity])}catch(e){return []}};
let fails=0;const ok=(c,m,x)=>{if(!c)fails++;console.log((c?'ok   ':'FAIL ')+m+(x===undefined?'':'  '+JSON.stringify(x)))};
(async()=>{const {b,p,errs}=await open(url);
 await p.evaluate(r=>CAB.setBankItems(r),[...rows('bank'),...rows('equipment'),...rows('inventory')]);await p.evaluate(()=>__E('bankUI()'));
 const pickIt=async q=>{await p.locator('#mon-q').fill(q);const t=Date.now();await p.evaluate(()=>{document.getElementById('load-note').textContent=''});await p.locator('#mon-res button').first().click();await p.waitForFunction(()=>/Highest DPS|locked/i.test(document.getElementById('load-note').textContent),null,{timeout:60000});return Date.now()-t};
 const state=()=>p.evaluate(()=>__E(`(()=>{const keep=structuredClone(S),o={mon:S.monName,style:S.style,d:{}};stashStyle();for(const st of ['melee','ranged','magic']){loadStyle(st);o.d[st]=+compute().dps.toFixed(3)}for(const k of Object.keys(S))if(!(k in keep))delete S[k];Object.assign(S,keep);const R=compute();o.eq=document.getElementById('eq-dps').textContent;o.per=R.per.toFixed(1);o.tab=document.querySelector('.tabs button[aria-pressed=true]').dataset.s;return o})()`));
 const seen=new Set();let slow=0;
 for(const q of['Vorkath','Zulrah','General Graardor','Kree','Commander Zilyana','Corporeal Beast','Cerberus','Kraken','Araxxor','Duke Sucellus','The Leviathan','The Whisperer','Vardorvis','Yama','Tormented Demon','Tekton','Verzik','Abyssal demon']){
  const ms=await pickIt(q);slow=Math.max(slow,ms);const s=await state(),top=Math.max(...Object.values(s.d));seen.add(s.style);
  ok(s.tab===s.style&&s.d[s.style]>=top-.0011&&s.eq.includes('Avg hit '+s.per),q+' -> '+s.mon+': '+s.style,{...s.d,avg:s.per,ms})}
 ok(seen.size===3,'all three styles get picked somewhere',[...seen]);console.log('slowest pick '+slow+' ms');
 // locked gear stays put
 await pickIt('Vorkath');const a=await state();await p.locator('#gear-lock').click();await p.locator('#mon-q').fill('Kraken');await p.locator('#mon-res button').first().click();await p.waitForTimeout(1500);const c=await state();ok(c.style===a.style&&/Kraken/.test(c.mon),'locked gear: style stays',[a.style,c.style]);await p.locator('#gear-lock').click();
 // auto-fill off: your own saved sets decide
 await p.locator('#auto-best').uncheck();await pickIt('Zulrah');const z=await state();ok(z.d[z.style]>=Math.max(...Object.values(z.d))-.0011,'auto-fill off: still the best of your sets',z.d);
 await p.locator('#auto-best').check();for(const w of[1400,1320,900,390]){await p.setViewportSize({width:w,height:860});await p.waitForTimeout(150);const o=await p.evaluate(()=>{const e=document.getElementById('eq-dps');return [e.scrollWidth-e.clientWidth,Math.round(e.getBoundingClientRect().height)]});ok(o[0]<=0,'strip fits at '+w,o)}
 await p.setViewportSize({width:1320,height:860});await p.screenshot({path:process.argv[4]});
 ok(!errs.length,'no page errors',errs);await b.close();console.log(fails?fails+' FAILED':'ALL PASS');process.exit(fails?1:0)})().catch(e=>{console.log('FAILED',e.message);process.exit(2)});
