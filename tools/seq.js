// node seq.js <url> <outprefix> <fromSel> <toPx> <n> [w h] : scroll in small steps (smooth) from selector top, shoot n frames
const { chromium } = require('C:/Users/Graph/litvm-mobile-qa/node_modules/playwright-core');
(async()=>{const [u,o,sel,dist,n,W=1440,H=900]=process.argv.slice(2);
const b=await chromium.launch({executablePath:'C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe',headless:true});
const p=await(await b.newContext({viewport:{width:+W,height:+H}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(u,{waitUntil:'load'});await p.waitForTimeout(4500);
const y0=await p.evaluate(s=>{const e=document.querySelector(s);return e?e.getBoundingClientRect().top+scrollY:0},sel);
for(let k=0;k<+n;k++){const y=y0+(+dist)*k/(+n-1);
 for(let j=1;j<=4;j++){await p.evaluate(v=>window.__lenis.scrollTo(v,{immediate:true}),y-(+dist)/(+n-1)*(1-j/4));await p.waitForTimeout(60);}
 await p.waitForTimeout(900);await p.screenshot({path:`${o}_${String(k).padStart(2,'0')}.png`});}
console.log('errors',JSON.stringify(errs));await b.close();})();
