// Engine viz: each testnet pair is a stack of struck coins. Every simulated hour the controller
// measures fees, weighs shares and pays: stacks grow or shrink as coins drop on or lift off.
(() => {
  const cv = document.getElementById('engineCanvas'); if (!cv) return;
  const ctx = cv.getContext('2d');
  const PAIRS = [['WzkLTC', 'USDC'], ['ARG', 'WzkLTC'], ['HEX', 'WzkLTC'], ['AURA', 'WzkLTC'], ['AURACAT', 'WzkLTC']];
  const BASE = [1400, 1150, 600, 300, 280];
  const CYCLE = 4.2; // seconds per simulated hour
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const fees = BASE.map(b => b), share = BASE.map(b => b / BASE.reduce((a, c) => a + c, 0)), shown = share.slice();
  let scrollHour = 0, hour = 0, t0 = performance.now(), W = 0, H = 0, dpr = 1, drops = [];
  function size() { const r = cv.getBoundingClientRect(); dpr = Math.min(devicePixelRatio, 2); W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  size(); addEventListener('resize', size);
  function newHour() {
    hour++;
    for (let i = 0; i < 5; i++) fees[i] = Math.max(120, BASE[i] * (0.65 + rnd() * .8) + (i === (hour % 5) ? BASE[i] * .5 : 0));
    const tot = fees.reduce((a, c) => a + c, 0);
    for (let i = 0; i < 5; i++) share[i] = fees[i] / tot;
  }
  newHour();
  let visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) requestAnimationFrame(draw); }).observe(cv);

  // Blender-rendered sprites at this chart's exact angle: a pool plinth, a coin carrying its own contact
  // shadow (layers perfectly when stacked), and a loose coin for drops. Sprite px per coin radius = 128.
  const PPU = 128, SPR = {};
  [['plinth', 'img/eng/plinth.webp'], ['coinS', 'img/eng/coin_s.webp'], ['coinF', 'img/eng/coin_f.webp']].forEach(([k, src]) => { const im = new Image(); im.src = src; SPR[k] = im; });
  const ready = () => Object.values(SPR).every(im => im.complete && im.naturalWidth);
  function sprite(im, x, y, rx, alpha = 1) {
    const s = rx / PPU, w = im.naturalWidth * s, h = im.naturalHeight * s;
    if (alpha < 1) ctx.globalAlpha = alpha;
    ctx.drawImage(im, x - w / 2, y - h / 2, w, h);
    if (alpha < 1) ctx.globalAlpha = 1;
  }
  // canvas inks follow the theme
  let C = {};
  const inks = () => { const g = getComputedStyle(document.documentElement), v = n => g.getPropertyValue(n).trim(); C = { ink: v('--ink'), ink2: v('--ink-2'), ink3: v('--ink-3'), line: v('--line'), azure: v('--azure-ink') }; };
  inks(); addEventListener('argent:theme', inks);
  const stacks = [[], [], [], [], []];
  let lastT = performance.now();

  function draw(now) {
    if (!visible) return;
    now = now || performance.now();
    let p;
    if (window.__engineP !== undefined) {
      // scroll drives the hour while the section is pinned: two simulated hours across the pin
      const cyc = Math.min(window.__engineP * 2, 1.999), h = Math.floor(cyc);
      if (h !== scrollHour) { scrollHour = h; newHour(); }
      p = cyc - h; t0 = now - p * CYCLE * 1000;
    } else {
      p = (now - t0) / 1000 / CYCLE;
      if (p >= 1) { t0 = now; p = 0; newHour(); }
    }
    const phase = p < .3 ? 0 : p < .55 ? 1 : 2; window.__phase = phase;
    ctx.clearRect(0, 0, W, H);
    const padX = 8, colW = (W - padX * 2) / 5, rx = Math.min(colW * .34, 46), ry = rx * .3, step = rx * .2;
    const dt = Math.min(.05, (now - lastT) / 1000); lastT = now;
    const baseY = H - 70, maxCoins = Math.max(3, Math.floor((baseY - rx * .42 - 60 - ry) / step));
    // ease displayed shares toward target during "pay"
    for (let i = 0; i < 5; i++) shown[i] += (share[i] - shown[i]) * (phase === 2 ? (window.__engineP !== undefined ? .18 : .085) : .0);
    const maxS = Math.max(...shown);
    const E = window.__eng || (window.__eng = { cx: [], n: [] }); E.baseY = baseY; E.rx = rx; E.step = step; E.phase = phase; E.p = p;
    for (let i = 0; i < 5; i++) {
      const cx = padX + colW * (i + .5);
      const n = Math.max(1, Math.round(shown[i] / Math.max(maxS, .4) * maxCoins * .92));
      E.cx[i] = cx; E.n[i] = n;
      if (ready()) {
        const st = stacks[i]; let alive = st.filter(c => !c.out);
        if (!st.init) { for (let j = 0; j < n; j++) st.push({ y: j * step, vy: 0, out: false, life: 1 }); st.init = true; alive = st.filter(c => !c.out); }
        for (let j = alive.length; j < n; j++) st.push({ y: j * step + 120 + (j - alive.length) * 24, vy: 0, out: false, life: 1 });
        alive = st.filter(c => !c.out);
        for (let j = alive.length - 1; j >= n; j--) alive[j].out = true;
        const by = baseY - rx * .42;          // stack base sits above the labels
        sprite(SPR.plinth, cx, by, rx);
        let idx = 0;
        for (const c of st) {
          if (c.out) { c.y += 90 * dt; c.life -= dt * 2.2; continue; }
          const rest = idx * step; idx++;
          if (c.y > rest || c.vy !== 0) { c.vy -= 2400 * dt; c.y += c.vy * dt; if (c.y <= rest) { c.y = rest; c.vy = Math.abs(c.vy) > 110 ? -c.vy * .2 : 0; } }
          else c.y = rest;
        }
        for (let k = st.length - 1; k >= 0; k--) if (st[k].out && st[k].life <= 0) st.splice(k, 1);
        // bottom-up: resting coins carry their contact shadow, coins in flight don't; lifted coins fade on top
        let top = 0, k = 0;
        for (const c of st) { if (c.out) continue; const resting = c.vy === 0 && Math.abs(c.y - k * step) < .5; sprite(resting ? SPR.coinS : SPR.coinF, cx, by - c.y, rx); if (resting) top = k + 1; k++; }
        for (const c of st) if (c.out) sprite(SPR.coinF, cx, by - c.y, rx, Math.max(0, c.life));
        // measure: a fine azure ring breathes out from the top coin
        if (phase === 0) { const u = Math.min(1, p / .3); ctx.strokeStyle = C.azure; ctx.globalAlpha = (1 - u) * .7; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.ellipse(cx, by - top * step - ry * .1, rx * (1 + u * .7), ry * (1 + u * .7), 0, 0, 6.2832); ctx.stroke(); ctx.globalAlpha = 1; }
      }
      // labels
      ctx.textAlign = 'center';
      ctx.fillStyle = C.ink; ctx.font = `500 ${colW < 90 ? 18 : 22}px "General Sans", sans-serif`;
      ctx.fillText(Math.round(shown[i] * 100) + '%', cx, baseY + ry + 30);
      ctx.fillStyle = C.ink2; ctx.font = `500 ${colW < 90 ? 10.5 : 12}px "General Sans", sans-serif`;
      ctx.fillText(colW < 90 ? PAIRS[i][0] : PAIRS[i].join(' / '), cx, baseY + ry + 47);
      ctx.fillStyle = phase === 0 ? C.azure : C.ink3; ctx.font = `400 10.5px "Geist Mono", monospace`;
      ctx.fillText('$' + Math.round(fees[i]).toLocaleString('en-US') + (colW < 90 ? '' : ' fees/h'), cx, 16);
    }
    // hour ticks
    ctx.strokeStyle = C.line; ctx.beginPath(); ctx.moveTo(padX, 26); ctx.lineTo(W - padX, 26); ctx.stroke();
    ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(padX, 26); ctx.lineTo(padX + (W - padX * 2) * p, 26); ctx.stroke(); ctx.lineWidth = 1;
    requestAnimationFrame(draw);
  }
  (document.fonts ? Promise.all(['500 20px "General Sans"', '400 11px "Geist Mono"'].map(f => document.fonts.load(f))) : Promise.resolve()).then(() => requestAnimationFrame(draw));
})();
