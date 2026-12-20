const { chromium } = require('C:/Users/Graph/litvm-mobile-qa/node_modules/playwright-core');
const fs=require('fs');
(async () => {
  const out='C:/Users/Graph/Desktop/Argent/research/refs/lusion2'; fs.mkdirSync(out,{recursive:true});
  const b = await chromium.launch({ executablePath: 'C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe', headless: false, args:['--window-size=1440,900','--window-position=0,0'] });
  const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  await p.goto('https://lusion.co/', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await p.waitForTimeout(9000);
  await p.screenshot({ path: `${out}/a0.png` });
  for (let i=0;i<6;i++){ await p.mouse.move(300+i*180, 300+((i%2)*300), {steps:15}); await p.waitForTimeout(250);} 
  await p.screenshot({ path: `${out}/a1_mouse.png` });
  for (let k=0;k<40;k++){ await p.mouse.wheel(0,450); await p.waitForTimeout(700); await p.screenshot({ path: `${out}/s${String(k).padStart(2,'0')}.png` });
    const e=await p.evaluate(()=>[scrollY+innerHeight, document.documentElement.scrollHeight]); if(k>6 && e[0]>=e[1]-4) break; }
  fs.writeFileSync(`${out}/text.txt`, await p.evaluate(()=>document.body.innerText));
  await b.close();
})();
