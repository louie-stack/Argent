const { chromium } = require('C:/Users/Graph/litvm-mobile-qa/node_modules/playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe',headless:true});
const p=await(await b.newContext({viewport:{width:1200,height:630},deviceScaleFactor:2})).newPage();await p.goto('http://127.0.0.1:5191/',{waitUntil:'load'});
await p.addStyleTag({content:'.nav,.rail,.hero__cta,.hero__lede,.lede{display:none!important}.hero{height:630px!important;min-height:0!important}.hero__title{font-size:84px!important}'});
await p.evaluate(()=>{const b=document.querySelector('.nav a').cloneNode(true);b.style.cssText='position:fixed;right:44px;bottom:50px;z-index:99;zoom:1.7;margin:0;color:#eef0f3';document.body.append(b)});
await p.evaluate(()=>dispatchEvent(new Event('resize')));await p.waitForTimeout(4500);await p.screenshot({path:'C:/Users/Graph/Desktop/Argent/qa/r10/og2x.png'});await b.close();})();
