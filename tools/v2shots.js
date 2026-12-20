// node v2shots.js <url> <outdir> [w] [h] : scroll through page, viewport shots every ~0.85 vh
const { chromium } = require('C:/Users/Graph/litvm-mobile-qa/node_modules/playwright-core');
const fs=require('fs');
(async()=>{const [u,o,W=1440,H=900]=process.argv.slice(2);fs.mkdirSync(o,{recursive:true});
const b=await chromium.launch({executablePath:'C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe',headless:true});
const p=await(await b.newContext({viewport:{width:+W,height:+H}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto(u,{waitUntil:'load'});await p.waitForTimeout(3000);
const total=await p.evaluate(()=>document.documentElement.scrollHeight);let k=0;
for(let y=0;y<total;y+=Math.round(H*(+process.env.STEP||.85))){await p.evaluate(v=>{(window.__lenis?window.__lenis.scrollTo(v,{immediate:true}):window.scrollTo(0,v))},y);await p.waitForTimeout(1300);await p.screenshot({path:`${o}/s${String(k++).padStart(2,'0')}.png`});}
console.log('height',total,'shots',k,'errors',JSON.stringify(errs));await b.close();})();
