// usage: node fullshot.js <url> <out.png> [w] [h]
const { chromium } = require('C:/Users/Graph/litvm-mobile-qa/node_modules/playwright-core');
(async () => {
  const [url, out, W = 1440, H = 900] = process.argv.slice(2);
  const b = await chromium.launch({ executablePath: 'C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe', headless: true });
  const p = await (await b.newContext({ viewport: { width: +W, height: +H } })).newPage();
  await p.goto(url, { waitUntil: 'load' }); await p.waitForTimeout(1500);
  await p.screenshot({ path: out, fullPage: true }); await b.close();
})();
