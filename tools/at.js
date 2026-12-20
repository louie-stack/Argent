// usage: node at.js <url> <out.png> <selector> <offsetPx> [w] [h]  -> viewport shot with selector top at offset
const { chromium } = require('C:/Users/Graph/litvm-mobile-qa/node_modules/playwright-core');
(async () => {
  const [url, out, sel, off, W = 1440, H = 900] = process.argv.slice(2);
  const b = await chromium.launch({ executablePath: 'C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe', headless: true });
  const p = await (await b.newContext({ viewport: { width: +W, height: +H } })).newPage();
  await p.goto(url, { waitUntil: 'load' }); await p.waitForTimeout(2000);
  const y = await p.evaluate(([s, o]) => { const e = document.querySelector(s); return e.getBoundingClientRect().top + scrollY - (+o); }, [sel, off]);
  for (let k = 1; k <= 6; k++) { await p.evaluate(v => window.scrollTo(0, v), y * k / 6); await p.waitForTimeout(250); }
  await p.waitForTimeout(2000); await p.screenshot({ path: out }); await b.close();
})();
