const { chromium } = require('C:/Users/Graph/litvm-mobile-qa/node_modules/playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: 'C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe', headless: true });
  const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  await p.goto(process.argv[2], { waitUntil: 'load' }); await p.waitForTimeout(1500);
  const H = await p.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < H; y += 700) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(120); }
  await p.locator('.faq details').nth(1).evaluate(d => d.open = true);
  await p.locator('.faq').evaluate(e => scrollTo(0, e.getBoundingClientRect().top + scrollY - 60)); await p.waitForTimeout(1500);
  await p.screenshot({ path: process.argv[3] + '/faq.png' });
  await p.evaluate(() => scrollTo(0, document.documentElement.scrollHeight)); await p.waitForTimeout(1800);
  await p.screenshot({ path: process.argv[3] + '/end.png' });
  await b.close();
})();
