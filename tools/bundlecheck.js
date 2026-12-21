const { chromium } = require('C:/Users/Graph/litvm-mobile-qa/node_modules/playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe',headless:true});const p=await(await b.newContext({viewport:{width:1440,height:900}})).newPage();const e=[];p.on('pageerror',x=>e.push(x.message));p.on('requestfailed',r=>e.push(r.url().slice(0,90)));
await p.goto('file:///C:/Users/Graph/Desktop/Argent%20Homepage%20v2.html');await p.waitForTimeout(4000);await p.click('#themeBtn');await p.waitForTimeout(1500);
console.log('bundle',await p.evaluate(()=>[document.documentElement.dataset.theme,...[...document.querySelectorAll('video')].map(v=>v.readyState)]),e);await p.screenshot({path:'qa/r8/bundle.png'});await b.close();})();
