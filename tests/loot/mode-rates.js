// Rates that depend on raid mode or team size, checked on the page. Serve app/ first: python3 -m http.server 8766 -d app
const {chromium}=require(process.env.PLAYWRIGHT||'playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const p=await b.newPage({viewport:{width:1500,height:900}});let bad=0;p.on('pageerror',e=>{bad++;console.log('ERR',e.message)});
await p.goto('http://localhost:8766/loot/index.html');await p.waitForSelector('.bt');
const eq=(n,a,w)=>{const ok=Math.abs(a-w)<1e-9;if(!ok)bad++;console.log(ok?'ok  ':'FAIL',n,a,w)};
const get=(boss,vi,item,raid)=>p.evaluate(([boss,vi,item,raid])=>{const e=L.e.find(x=>x.n===boss);UI.raid[boss]=raid||{};
  return merged(e,vi).list.find(x=>iname(x.r[IT])===item)?.p||0},[boss,vi,item,raid]);
for(const [m,c,z] of [[0,1/25,0],[1,3/25,1/650],[2,3.5/25,1/500]]){eq('ToB clue, mode '+m,await get('Theatre of Blood',m,'Clue scroll (elite)'),c);eq("ToB Lil' Zik, mode "+m,await get('Theatre of Blood',m,"Lil' Zik"),z)}
for(const [s,x] of [[1,800],[2,1600],[3,2400],[4,3200],[5,4000],[20,4000]])eq('Little Nightmare, team of '+s,await get('The Nightmare',-1,'Little Nightmare',{size:s,share:100/s}),1/x);
const sim=await p.evaluate(()=>{const e=L.e.find(x=>x.n==='Theatre of Blood'),n=60000;const R=simulate(e,1,n);return R.got.get(e.t.find(r=>iname(r[IT])==='Clue scroll (elite)')[IT])/n});
if(Math.abs(sim-.12)>.008)bad++;console.log('sim ToB clue rate',sim.toFixed(3),'(0.12)');
// every boss draws without errors, whichever version is picked
console.log('drawn:',await p.evaluate(()=>{let n=0;for(const e of L.e)for(let v=0;v<Math.max(1,e.v.length);v++){UI.sel=e.n;UI.vi[e.n]=v;render();if(!document.querySelector('#drops .sl'))throw Error(e.n);n++}return n}));
await b.close();console.log(bad?'FAILED':'all passed');process.exit(bad?1:0)})();
