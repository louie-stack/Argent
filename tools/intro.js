const { chromium } = require('C:/Users/Graph/litvm-mobile-qa/node_modules/playwright-core');
(async()=>{const [u,out,W=1440,H=900]=process.argv.slice(2);
const b=await chromium.launch({executablePath:'C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe',headless:true,args:['--use-angle=d3d11','--enable-gpu']});
const p=await(await b.newContext({viewport:{width:+W,height:+H}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
const t0=Date.now();await p.goto(u,{waitUntil:'commit'});
for(const ms of (process.env.TS||"400,1300,1900,2500,3200,4500").split(",").map(Number)){const w=ms-(Date.now()-t0);if(w>0)await p.waitForTimeout(w);await p.screenshot({path:`${out}_${ms}.png`});}
console.log('errors',JSON.stringify(errs));await b.close();})();
