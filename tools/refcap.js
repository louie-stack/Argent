// node refcap.js <url> <outdir>  : hero over time + scroll frames + text dump
const { chromium } = require('C:/Users/Graph/litvm-mobile-qa/node_modules/playwright-core');
const fs = require('fs');
(async () => {
  const [url, out] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ executablePath: 'C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe', headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
  const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  try { await p.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 }); } catch (e) { console.log('goto', e.message); }
  for (let t = 0; t < 4; t++) { await p.waitForTimeout(2500); await p.screenshot({ path: `${out}/t${t}.png` }); }
  await p.mouse.move(900, 400); await p.waitForTimeout(800); await p.mouse.move(500, 600); await p.waitForTimeout(800);
  await p.screenshot({ path: `${out}/t_mouse.png` });
  let H = await p.evaluate(() => Math.max(document.documentElement.scrollHeight, document.body.scrollHeight));
  let k = 0;
  for (let y = 0; k < 28; y += 650) {
    await p.mouse.wheel(0, 650); await p.waitForTimeout(1100);
    await p.screenshot({ path: `${out}/s${String(k).padStart(2, '0')}.png` }); k++;
    const at = await p.evaluate(() => [scrollY, innerHeight, document.documentElement.scrollHeight]);
    if (k > 4 && at[0] + at[1] >= at[2] - 5) break;
  }
  const txt = await p.evaluate(() => document.body.innerText.slice(0, 6000));
  fs.writeFileSync(`${out}/text.txt`, txt);
  const meta = await p.evaluate(() => ({ canvas: document.querySelectorAll('canvas').length, video: document.querySelectorAll('video').length, fonts: [...new Set([...document.querySelectorAll('h1,h2,h3,p,a,span')].slice(0, 200).map(e => getComputedStyle(e).fontFamily))].slice(0, 8), scripts: [...document.scripts].map(s => s.src).filter(Boolean).slice(0, 25) }));
  fs.writeFileSync(`${out}/meta.json`, JSON.stringify(meta, null, 1));
  console.log(url, 'frames', k, JSON.stringify(meta.fonts));
  await b.close();
})();
