const { chromium } = require('C:/Users/Graph/litvm-mobile-qa/node_modules/playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe',headless:true});
const p=await(await b.newContext({viewport:{width:1440,height:900}})).newPage();await p.goto('http://127.0.0.1:5191/',{waitUntil:'load'});await p.waitForTimeout(2500);
await p.mouse.move(200,400);for(let i=0;i<30;i++){await p.mouse.move(200+i*30,400+Math.sin(i/4)*120);await p.waitForTimeout(30);}
await p.screenshot({path:'C:/Users/Graph/Desktop/Argent/qa/v2_wake.png'});await b.close();})();
