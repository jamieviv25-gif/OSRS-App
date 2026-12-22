// Smoke test: hub page + calculator features that read the engine (raid sim, spec planner, compare, Best/BiS). node smoke.js <hub url>
const {chromium}=require(process.env.PW||'/opt/node-tools/node_modules/playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const p=await b.newPage({viewport:{width:1400,height:900}});
 const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push('console: '+m.text())});
 await p.goto(process.argv[2]);await p.waitForTimeout(4000);
 if(!/calc\//.test(p.url())){const t=p.getByRole('button',{name:/Calculator/}).first();if(await t.count())await t.click();await p.waitForTimeout(6000)}
 const f=p.frames().find(x=>/calc\//.test(x.url()))||p.mainFrame();
 await f.waitForFunction(()=>window.__E&&__E('ITEMS.length>0'),null,{timeout:60000});
 const r=await f.evaluate(async()=>{const o={};
  __E('pickMon("Vorkath (Post-quest)");S.gear.weapon="Twisted bow";S.gear.ammo="Dragon arrow (unp)";setStyle("ranged");paint()');
  o.shown=document.getElementById("o-max").textContent+" / "+document.getElementById("o-dps").textContent;
  o.spec=__E('(()=>{const r=specPlans("all");return r.plans.slice(0,3).map(p=>p.name+" "+p.t.toFixed(1)).join(" | ")})()');
  __E('simOpen("Theatre of Blood")');await new Promise(r=>setTimeout(r,25000));
  o.sim=__E('simRes.map(c=>c.name+":"+(c.res?c.res.length:"-")).join(", ")');
  o.simcards=document.querySelectorAll("#sim-grid .sc, #sim-grid > *").length;
  __E('simTok++;document.getElementById("sim").classList.add("hide")');
  __E('bisPrev=null');document.getElementById("bis-btn").click();await new Promise(r=>setTimeout(r,8000));
  o.bis=document.getElementById("load-note").textContent.slice(0,120)+" | "+document.getElementById("o-max").textContent;
  return o});
 console.log(JSON.stringify(r,null,1));
 if(p.mainFrame()!==f){for(const t of await p.evaluate(()=>[...document.querySelectorAll('[data-tab],nav button,.tabs button')].map(x=>x.textContent.trim()).slice(0,6)))console.log('hub tab',t)}
 console.log('errors:',errs.length?errs.slice(0,8):'none');await b.close()})();
