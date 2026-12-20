const { chromium } = require('C:/Users/Graph/litvm-mobile-qa/node_modules/playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe',headless:true});
const p=await(await b.newContext({viewport:{width:1440,height:900}})).newPage();await p.goto('http://127.0.0.1:5191/',{waitUntil:'load'});
for(let k=0;k<4;k++){await p.waitForTimeout(1500);console.log(await p.evaluate(()=>{const P=window.__coins.P;const mx=P.reduce((a,v)=>a+v.x,0)/P.length;const my=P.reduce((a,v)=>a+v.y,0)/P.length;const hx=window.__coins.H.reduce((a,v)=>a+v.x,0)/P.length;return JSON.stringify({mx:mx.toFixed(2),my:my.toFixed(2),hx:hx.toFixed(2),halfW:window.__coins.ex.toFixed(2)})}));}
await b.close();})();
