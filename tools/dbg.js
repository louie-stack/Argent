const { chromium } = require('C:/Users/Graph/litvm-mobile-qa/node_modules/playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe',headless:true});
const p=await(await b.newContext({viewport:{width:390,height:844}})).newPage();await p.goto('http://127.0.0.1:5191/',{waitUntil:'load'});await p.waitForTimeout(4000);
await p.evaluate(()=>document.querySelector('.chain__wrap').scrollIntoView());await p.waitForTimeout(2500);
console.log(await p.evaluate(()=>{const c=document.getElementById('chainCanvas');const r=c.getBoundingClientRect();return JSON.stringify({w:r.width,h:r.height,cw:c.width,ch:c.height,ics:[...document.querySelectorAll('.chain .ic')].map(e=>{const q=e.getBoundingClientRect();return [q.left-r.left,q.top-r.top,q.width,q.height]})})}));
await b.close();})();
