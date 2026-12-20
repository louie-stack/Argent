// usage: node shots.js <url> <outdir> [w] [h] [step]
const { chromium } = require('C:/Users/Graph/litvm-mobile-qa/node_modules/playwright-core');
(async () => {
  const [url, out, W = 1440, Hh = 900, step] = process.argv.slice(2);
  const b = await chromium.launch({ executablePath: 'C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe', headless: true, args: ['--enable-gpu', '--use-angle=d3d11', '--ignore-gpu-blocklist'] });
  const p = await (await b.newContext({ viewport: { width: +W, height: +Hh } })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()) });
  await p.goto(url, { waitUntil: 'load' }); await p.waitForTimeout(3500);
  const H = await p.evaluate(() => document.documentElement.scrollHeight);
  const st = +(step || Hh);
  for (let y = 0, i = 0; y < H && i < 40; y += st, i++) {
    // scroll gradually so scroll-triggered animations fire
    await p.evaluate(v => window.scrollTo(0, v), y); await p.waitForTimeout(1100);
    await p.screenshot({ path: `${out}/s${String(i).padStart(2, '0')}.png` });
  }
  console.log('height', H, 'errors', JSON.stringify(errs.slice(0, 8)));
  await b.close();
})();
