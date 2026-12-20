// capture the last N screens of a page in small wheel steps
const { chromium } = require('C:/Users/Graph/litvm-mobile-qa/node_modules/playwright-core');
const fs=require('fs');
(async()=>{const [url,out]=process.argv.slice(2);fs.mkdirSync(out,{recursive:true});
const b=await chromium.launch({executablePath:'C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe',headless:true,args:['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist']});
const p=await(await b.newContext({viewport:{width:1440,height:900}})).newPage();
try{await p.goto(url,{waitUntil:'domcontentloaded',timeout:60000});}catch(e){console.log(e.message)}
await p.waitForTimeout(4000);
for(let i=0;i<80;i++){await p.mouse.wheel(0,900);await p.waitForTimeout(250);}
await p.waitForTimeout(1500);
const H=await p.evaluate(()=>document.documentElement.scrollHeight);console.log('H',H);
// go back up ~4 screens then step down
for(let i=0;i<16;i++){await p.mouse.wheel(0,-300);await p.waitForTimeout(120);}
await p.waitForTimeout(1500);
for(let k=0;k<18;k++){await p.screenshot({path:`${out}/f${String(k).padStart(2,'0')}.png`});await p.mouse.wheel(0,300);await p.waitForTimeout(900);}
fs.writeFileSync(`${out}/tail.txt`,await p.evaluate(()=>document.body.innerText.slice(-2500)));
await b.close();})();
