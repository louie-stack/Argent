const { chromium } = require('C:/Users/Graph/litvm-mobile-qa/node_modules/playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe',headless:true,args:['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist']});
const p=await(await b.newContext({viewport:{width:1200,height:630},deviceScaleFactor:2})).newPage();await p.goto('http://127.0.0.1:5191/',{waitUntil:'load'});
await p.addStyleTag({content:'.nav,.rail,.hero__side,.lede{display:none!important}.hero{height:630px!important;min-height:0!important;padding-top:34px!important}.hero__title{font-size:84px!important}'});
await p.evaluate(()=>{const b=document.querySelector('.nav a').cloneNode(true);b.style.cssText='position:fixed;right:44px;bottom:50px;z-index:99;zoom:1.7;margin:0;color:#eef0f3';document.body.append(b)});
await p.waitForTimeout(4500);await p.evaluate(()=>dispatchEvent(new Event('resize')));await p.waitForTimeout(3000);await p.screenshot({path:'C:/Users/Graph/Desktop/Argent/qa/r11/og2x.png'});await b.close();})();
