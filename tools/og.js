const { chromium } = require('C:/Users/Graph/litvm-mobile-qa/node_modules/playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe',headless:true});
const p=await(await b.newContext({viewport:{width:1200,height:630}})).newPage();await p.goto('http://127.0.0.1:5191/',{waitUntil:'load'});
await p.addStyleTag({content:'.nav,.hero__row,.marks,.rail{display:none!important}.hero{padding:0!important;min-height:0!important;height:630px!important}.hero__frame{position:fixed!important;inset:0!important;border-radius:0!important;transform:none!important;clip-path:none!important}'});
await p.evaluate(()=>dispatchEvent(new Event('resize')));await p.waitForTimeout(4500);await p.screenshot({path:'C:/Users/Graph/Desktop/Argent/v2/img/og.jpg',type:'jpeg',quality:86});await b.close();})();
