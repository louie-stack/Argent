// draw the engraved line SVGs once as transparent images: waves 3200x880, rays 2000x2000
const { chromium } = require('C:/Users/Graph/litvm-mobile-qa/node_modules/playwright-core'),fs=require('fs');
(async()=>{const b=await chromium.launch({executablePath:'C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe',headless:true});
for(const [n,w,h,k] of [['waves',1600,440,2],['rays',1000,1000,2]]){const p=await(await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:k})).newPage();const s=fs.readFileSync(`v2/img/bg/${n}.svg`).toString('base64');
await p.setContent(`<body style="margin:0;background:transparent"><img style="display:block;width:${w}px;height:${h}px" src="data:image/svg+xml;base64,${s}">`);await p.waitForTimeout(500);await p.screenshot({path:`qa/r10/${n}.png`,omitBackground:true});}
await b.close();})();
