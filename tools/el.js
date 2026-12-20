// usage: node el.js <url> <outdir> <w> <h> sel1 sel2 ...   (screenshots each element, centred in view)
const { chromium } = require('C:/Users/Graph/litvm-mobile-qa/node_modules/playwright-core');
(async () => {
  const [url, out, W, H, ...sels] = process.argv.slice(2);
  const b = await chromium.launch({ executablePath: 'C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe', headless: true });
  const p = await (await b.newContext({ viewport: { width: +W, height: +H }, deviceScaleFactor: 1 })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(url, { waitUntil: 'load' }); await p.waitForTimeout(2500);
  let i = 0;
  for (const s of sels) {
    const el = p.locator(s).first();
    await el.evaluate(e => { const r = e.getBoundingClientRect(); window.scrollTo(0, scrollY + r.top - Math.max(0, (innerHeight - r.height) / 2)); });
    await p.waitForTimeout(2600);
    const name = `${out}/e${i++}_${s.replace(/[^a-z0-9]+/gi, '_')}.png`;
    try { await el.screenshot({ path: name }); } catch (e) { await p.screenshot({ path: name }); }
  }
  console.log('errors', JSON.stringify(errs)); await b.close();
})();
