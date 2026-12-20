// Small motion graphics that explain instead of text: veARG lock dial, the Machine loop, native vs multichain.
(() => {
  const TAU = Math.PI * 2, FONT = '"General Sans", sans-serif', MONO = '"Geist Mono", monospace';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function rig(id, draw) {
    const cv = document.getElementById(id); if (!cv) return;
    const ctx = cv.getContext('2d'); let W = 0, H = 0, vis = false, t0 = performance.now();
    const size = () => { const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio, 2); W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0); };
    size(); addEventListener('resize', size);
    const loop = now => { if (!vis) return; ctx.clearRect(0, 0, W, H); draw(ctx, W, H, reduce ? 6 : (now - t0) / 1000); requestAnimationFrame(loop); };
    new IntersectionObserver(([e]) => { const was = vis; vis = e.isIntersecting; if (vis && !was) requestAnimationFrame(loop); }).observe(cv);
  }
  const ease = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  const dot = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
  const lerp = (a, b, k) => a + (b - a) * k;

  // veARG: one locked position at the centre, fees arriving from every pool around it
  const POOLS = ['WzkLTC / USDC', 'ARG / WzkLTC', 'HEX / WzkLTC', 'AURA / WzkLTC', 'AURACAT / WzkLTC', 'USDC / ARG'];
  rig('lockCanvas', (c, W, H, t) => {
    const cx = W / 2, cy = H / 2, R = Math.min(W, H) * .33, r0 = Math.min(W, H) * .14;
    // orbit guide
    c.strokeStyle = 'rgba(238,240,243,.08)'; c.setLineDash([2, 6]); c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.stroke(); c.setLineDash([]);
    // lock dial: six month segments filling, azure renew window at the end
    const lock = (t / 9) % 1, seg = TAU / 6, gap = .05;
    for (let i = 0; i < 6; i++) {
      const a0 = -Math.PI / 2 + i * seg + gap, a1 = a0 + seg - gap * 2, fill = Math.min(1, Math.max(0, lock * 6 - i));
      c.lineWidth = 6; c.lineCap = 'round'; c.strokeStyle = 'rgba(238,240,243,.1)'; c.beginPath(); c.arc(cx, cy, r0 + 16, a0, a1); c.stroke();
      if (fill > 0) { c.strokeStyle = i === 5 ? '#5b78ff' : '#eef0f3'; c.beginPath(); c.arc(cx, cy, r0 + 16, a0, a0 + (a1 - a0) * fill); c.stroke(); }
    }
    c.lineCap = 'butt';
    // pools + fee streams
    POOLS.forEach((p, i) => {
      const a = -Math.PI / 2 + i * TAU / 6 + t * .05, x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R;
      c.strokeStyle = 'rgba(238,240,243,.1)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x, y); c.lineTo(cx + Math.cos(a) * (r0 + 28), cy + Math.sin(a) * (r0 + 28)); c.stroke();
      for (let k = 0; k < 3; k++) { const q = ((t * .45 + i * .37 + k / 3) % 1), e = ease(q); dot(c, lerp(x, cx + Math.cos(a) * (r0 + 26), e), lerp(y, cy + Math.sin(a) * (r0 + 26), e), 2.2, `rgba(91,120,255,${Math.sin(q * Math.PI)})`); }
      dot(c, x, y, 5, '#0b0d10'); c.strokeStyle = 'rgba(238,240,243,.5)'; c.beginPath(); c.arc(x, y, 5, 0, TAU); c.stroke();
      c.fillStyle = 'rgba(238,240,243,.55)'; c.font = `400 10.5px ${MONO}`; c.textAlign = Math.cos(a) > .3 ? 'left' : Math.cos(a) < -.3 ? 'right' : 'center';
      c.fillText(W < 460 ? p.split(' / ')[0] : p, x + Math.cos(a) * 12, y + Math.sin(a) * 14 + 3);
    });
    // centre position
    const g = c.createRadialGradient(cx - r0 * .3, cy - r0 * .4, 2, cx, cy, r0);
    g.addColorStop(0, '#f6f7f9'); g.addColorStop(.6, '#b9bfc8'); g.addColorStop(1, '#6d747f');
    dot(c, cx, cy, r0, g);
    c.fillStyle = '#0b0d10'; c.textAlign = 'center'; c.font = `500 ${Math.round(r0 * .36)}px ${FONT}`; c.fillText('veARG', cx, cy + r0 * .08);
    c.font = `400 10px ${MONO}`; c.fillStyle = '#3a414c'; c.fillText(`LOCKED · ${Math.ceil((1 - lock) * 6)} MO LEFT`, cx, cy + r0 * .42);
    c.fillStyle = 'rgba(238,240,243,.45)'; c.fillText('RENEW WINDOW', cx + (r0 + 34) * Math.cos(-Math.PI / 2 - seg * .5), cy + (r0 + 40) * Math.sin(-Math.PI / 2 - seg * .5));
  });

  // the Machine: revenue buys ARG on the market and locks it, forever
  rig('machineCanvas', (c, W, H, t) => {
    const y = H * .42, x0 = 8, x1 = W * .38, x2 = W * .72, x3 = W - 30;
    const label = (s, x) => { c.fillStyle = 'rgba(238,240,243,.6)'; c.font = `400 10.5px ${MONO}`; c.textAlign = 'center'; c.fillText(s, x, y - 18); };
    c.strokeStyle = 'rgba(238,240,243,.14)'; c.lineWidth = 1;
    c.beginPath(); c.moveTo(x0, y); c.lineTo(x3 - 20, y); c.stroke();
    // return path: the more it earns, the more it buys
    c.setLineDash([2, 5]); c.beginPath(); c.moveTo(x3 - 20, y + 10); c.lineTo(x3 - 20, H - 14); c.lineTo(x0 + 4, H - 14); c.lineTo(x0 + 4, y + 10); c.stroke(); c.setLineDash([]);
    label('REVENUE', x0 + 40); label('MARKET BUY', x1); label('LOCKED FOREVER', x2 + 40);
    for (let k = 0; k < 7; k++) {
      const q = (t * .16 + k / 7) % 1, x = lerp(x0, x2 + 10, q);
      dot(c, x, y, x < x1 ? 2.4 : 3.2, x < x1 ? '#5b78ff' : '#eef0f3');
    }
    // buy node
    c.strokeStyle = 'rgba(238,240,243,.6)'; c.beginPath(); c.arc(x1, y, 7, 0, TAU); c.stroke();
    // vault: a stack that only grows
    const n = 3 + Math.floor((t * .16 * 7) % 14);
    for (let i = 0; i < n; i++) { const yy = y + 4 - i * 5; c.fillStyle = i === n - 1 ? '#eef0f3' : '#9aa1ac'; c.beginPath(); c.ellipse(x2 + 40, yy, 16, 4, 0, 0, TAU); c.fill(); }
    c.fillStyle = 'rgba(238,240,243,.4)'; c.font = `400 10px ${MONO}`; c.textAlign = 'left'; c.fillText('THE MORE IT EARNS, THE MORE IT BUYS', x0 + 14, H - 20);
  });

  // multichain: value leaves
  rig('nvOut', (c, W, H, t) => {
    const cx = W * .3, cy = H / 2, ends = [['Token on another chain', .24], ['Weekly votes and bribes', .5], ['Other deployments', .76]];
    c.strokeStyle = 'rgba(11,13,16,.1)'; c.lineWidth = 1; c.setLineDash([3, 4]); c.beginPath(); c.arc(cx, cy, Math.min(H * .36, W * .22), 0, TAU); c.stroke(); c.setLineDash([]);
    c.fillStyle = '#9aa1ac'; c.font = `400 10px ${MONO}`; c.textAlign = 'center'; c.fillText('LITVM', cx, cy - Math.min(H * .36, W * .22) - 8);
    ends.forEach(([s, f], i) => {
      const ex = W - 16, ey = H * f;
      c.strokeStyle = 'rgba(11,13,16,.12)'; c.beginPath(); c.moveTo(cx, cy); c.bezierCurveTo(W * .55, cy, W * .6, ey, ex, ey); c.stroke();
      for (let k = 0; k < 3; k++) {
        const q = (t * .3 + i * .21 + k / 3) % 1, u = q, a = 1 - u;
        const x = a * a * a * cx + 3 * a * a * u * W * .55 + 3 * a * u * u * W * .6 + u * u * u * ex, y = a * a * a * cy + 3 * a * a * u * cy + 3 * a * u * u * ey + u * u * u * ey;
        dot(c, x, y, 2.4, `rgba(11,13,16,${.55 * (1 - q)})`);
      }
      c.fillStyle = '#6b7280'; c.textAlign = 'right'; c.fillText(s.toUpperCase(), ex, ey - 8);
    });
    dot(c, cx, cy, 16, '#0b0d10'); c.fillStyle = '#eef0f3'; c.font = `500 10px ${FONT}`; c.textAlign = 'center'; c.fillText('DEX', cx, cy + 3.5);
  });

  // Argent: value circles inside LitVM
  rig('nvIn', (c, W, H, t) => {
    const cx = W / 2, cy = H / 2 + 4, R = Math.min(H * .34, W * .26);
    c.strokeStyle = 'rgba(58,92,255,.35)'; c.lineWidth = 1; c.beginPath(); c.arc(cx, cy, R + 26, 0, TAU); c.stroke();
    c.fillStyle = '#3a5cff'; c.font = `400 10px ${MONO}`; c.textAlign = 'center'; c.fillText('LITVM', cx, cy - R - 34);
    c.strokeStyle = 'rgba(11,13,16,.12)'; c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.stroke();
    for (let k = 0; k < 14; k++) { const a = t * .5 + k / 14 * TAU; dot(c, cx + Math.cos(a) * R, cy + Math.sin(a) * R, 2.4, '#3a5cff'); }
    [['POOLS', -Math.PI / 2], ['LPS', 0], ['VEARG', Math.PI / 2], ['MACHINE', Math.PI]].forEach(([s, a]) => {
      const x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R;
      dot(c, x, y, 6, '#ffffff'); c.strokeStyle = '#0b0d10'; c.beginPath(); c.arc(x, y, 6, 0, TAU); c.stroke();
      c.fillStyle = '#0b0d10'; c.font = `500 10.5px ${MONO}`; c.textAlign = Math.cos(a) > .5 ? 'left' : Math.cos(a) < -.5 ? 'right' : 'center';
      c.fillText(s, x + Math.cos(a) * 14, y + Math.sin(a) * 16 + 4);
    });
    dot(c, cx, cy, 18, '#0b0d10'); c.fillStyle = '#eef0f3'; c.font = `500 10px ${FONT}`; c.textAlign = 'center'; c.fillText('ARGENT', cx, cy + 3.5);
  });
})();
