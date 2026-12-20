const { chromium } = require('C:/Users/Graph/litvm-mobile-qa/node_modules/playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: 'C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe', headless: true });
  const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  await p.goto(process.argv[2], { waitUntil: 'load' }); await p.waitForTimeout(2500);
  await p.mouse.move(1400, 880, { steps: 20 }); await p.waitForTimeout(2500);
  await p.screenshot({ path: process.argv[3] }); await b.close();
})();
