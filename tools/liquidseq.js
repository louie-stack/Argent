const { chromium } = require('C:/Users/Graph/litvm-mobile-qa/node_modules/playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe',headless:true,args:['--use-angle=d3d11','--enable-gpu']});
const p=await(await b.newContext({viewport:{width:1440,height:900}})).newPage();await p.goto('http://127.0.0.1:5191/',{waitUntil:'load'});await p.waitForTimeout(9000);
await p.mouse.move(300,380);for(let i=0;i<40;i++){await p.mouse.move(300+i*22,380+Math.sin(i/5)*140);await p.waitForTimeout(25);}
for(let k=0;k<4;k++){await p.screenshot({path:`C:/Users/Graph/Desktop/Argent/qa/r5_liq${k}.png`,clip:{x:32,y:84,width:1376,height:590}});await p.waitForTimeout(700);}
await b.close();})();
