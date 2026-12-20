// node shotat.js <url> <out> <selector> [offset] [w] [h]
const { chromium } = require('C:/Users/Graph/litvm-mobile-qa/node_modules/playwright-core');
(async()=>{const [u,o,sel,off=80,W=1440,H=900]=process.argv.slice(2);
const b=await chromium.launch({executablePath:'C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe',headless:true});
const p=await(await b.newContext({viewport:{width:+W,height:+H}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto(u,{waitUntil:'load'});await p.waitForTimeout(2500);
const y=await p.evaluate(([s,o])=>document.querySelector(s).getBoundingClientRect().top+scrollY-(+o),[sel,off]);
for(let k=1;k<=5;k++){await p.evaluate(v=>{window.__lenis?window.__lenis.scrollTo(v,{immediate:true}):scrollTo(0,v)},y*k/5);await p.waitForTimeout(200);}
await p.waitForTimeout(+(process.env.WAIT||2200));await p.screenshot({path:o});console.log('errors',JSON.stringify(errs));await b.close();})();
