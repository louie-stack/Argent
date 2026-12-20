const { chromium } = require('C:/Users/Graph/litvm-mobile-qa/node_modules/playwright-core');
(async()=>{const [u,o,W=1440,H=900,full]=process.argv.slice(2);const b=await chromium.launch({executablePath:'C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe',headless:true});
const p=await(await b.newContext({viewport:{width:+W,height:+H}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto(u,{waitUntil:'load'});await p.waitForTimeout(+(process.env.WAIT||2500));await p.screenshot({path:o,fullPage:!!full});console.log('errors',JSON.stringify(errs));await b.close();})();
