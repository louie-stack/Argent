// node tools/desk.js <out dir> <w> <h> <selector>...: one shot per section, top aligned under the nav
const { chromium } = require('C:/Users/Graph/litvm-mobile-qa/node_modules/playwright-core'), fs = require('fs');
(async () => { const [o, W, H, ...S] = process.argv.slice(2); fs.mkdirSync(o, { recursive: true });
  const b = await chromium.launch({ executablePath: 'C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe', headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
  const p = await (await b.newContext({ viewport: { width: +W, height: +H } })).newPage(), er = []; p.on('pageerror', e => er.push(e.message)); p.on('response', r => r.status() >= 400 && er.push(r.status() + ' ' + r.url()));
  await p.goto(process.env.U || 'http://127.0.0.1:5191/'); await p.waitForTimeout(4200); let i = 0;
  for (const s of S) { await p.evaluate(s => { const e = document.querySelector(s); __lenis.scrollTo(e.getBoundingClientRect().top + scrollY - 90, { immediate: true, force: true }); }, s); await p.waitForTimeout(1900); await p.screenshot({ path: `${o}/p${String(i++).padStart(2, '0')}.png` }); }
  console.log('overflow', await p.evaluate(() => document.documentElement.scrollWidth - innerWidth), JSON.stringify(er)); await b.close(); })();
