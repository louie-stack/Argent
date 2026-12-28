// node shoot.js <film> still <out dir> t1,t2,.. [samples]   |   node shoot.js <film> full <out.mp4> [samples] [t0] [t1]
const { chromium } = require('C:/Users/Graph/litvm-mobile-qa/node_modules/playwright-core'), fs = require('fs'), path = require('path'), http = require('http'), { spawn } = require('child_process');
const V = path.resolve(__dirname, '../../v2'), MT = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
(async () => {
  const [film, mode, out, a4, a5, a6] = process.argv.slice(2);
  const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]), f = u.startsWith('/__film/') ? path.join(__dirname, u.slice(8)) : path.join(V, u); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': MT[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(0, '127.0.0.1'); await new Promise(r => srv.on('listening', r));
  const b = await chromium.launch({ executablePath: 'C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe', headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
  const p = await (await b.newContext({ viewport: { width: 1920, height: 1080 } })).newPage(); p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => { if (m.type() === 'error') console.log('CON', m.text().slice(0, 600)); });
  await p.goto(`http://127.0.0.1:${srv.address().port}/__film/film.html?f=${film}`); await p.waitForFunction('window.ready', null, { timeout: 60000 }); const info = await p.evaluate('({len:film.len,beats:film.beats,at:film.at})');
  const grab = (t, n, type) => p.evaluate(([t, n, type]) => { film.seek(t, n); return document.getElementById('o').toDataURL(type, .97).split(',')[1]; }, [t, n, type]);
  await grab(0, 2, 'image/jpeg'); await grab(0, 2, 'image/jpeg');
  if (mode === 'still') { fs.mkdirSync(out, { recursive: true }); console.log(JSON.stringify(info)); let i = 0; const ts = Date.now(); for (const t of a4.split(',')) fs.writeFileSync(`${out}/s${String(i++).padStart(2, '0')}.png`, Buffer.from(await grab(+t < 0 ? info.len + +t : +t, +(a5 || 16), 'image/png'), 'base64')); console.log('ms/shot', (Date.now() - ts) / i); }
  else { const n = +(a4 || 16), t0 = +(a5 || 0), t1 = +(a6 || info.len), N = Math.round((t1 - t0) * 30); fs.writeFileSync(out.replace(/\.mp4$/, '.json'), JSON.stringify(info));
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', '30', '-i', '-', '-vf', 'scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-crf', '12', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', out], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let i = 0; i < N; i++) { const d = Buffer.from(await grab(t0 + i / 30, n, 'image/jpeg'), 'base64'); if (!ff.stdin.write(d)) await new Promise(r => ff.stdin.once('drain', r)); if (i % 60 === 0) console.log(i, '/', N); } ff.stdin.end(); await new Promise(r => ff.on('close', r)); }
  await b.close(); srv.close();
})();
