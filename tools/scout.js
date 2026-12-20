// Capture testnetargentdex.com pages (screens + text) and list asset URLs
const { chromium } = require('C:/Users/Graph/litvm-mobile-qa/node_modules/playwright-core');
const fs = require('fs');
const OUT = 'C:/Users/Graph/Desktop/Argent/research/live/';
const pages = process.argv.slice(2);
(async () => {
  const b = await chromium.launch({ executablePath: 'C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe', headless: true });
  const ctx = await b.newContext({ viewport: { width: 1600, height: 1000 } });
  const assets = new Set();
  for (const path of pages) {
    const p = await ctx.newPage();
    p.on('response', r => { const u = r.url(); if (/\.(png|jpe?g|webp|svg|mp4|webm|woff2?)(\?|$)/i.test(u)) assets.add(u); });
    try { await p.goto('https://testnetargentdex.com' + path, { waitUntil: 'networkidle', timeout: 45000 }); } catch (e) { console.log('timeout', path); }
    await p.waitForTimeout(3000);
    const name = path.replace(/[\/?=&]+/g, '_').replace(/^_/, '') || 'home';
    await p.screenshot({ path: OUT + name + '.png', fullPage: true });
    const txt = await p.evaluate(() => document.body.innerText);
    fs.writeFileSync(OUT + name + '.txt', txt);
    const links = await p.evaluate(() => [...document.querySelectorAll('a')].map(a => a.href + ' | ' + a.innerText.trim().slice(0, 40)));
    fs.writeFileSync(OUT + name + '.links.txt', [...new Set(links)].join('\n'));
    console.log('ok', path, txt.length);
    await p.close();
  }
  fs.writeFileSync(OUT + 'assets.txt', [...assets].join('\n'));
  await b.close();
})();
