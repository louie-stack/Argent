// "Trade", round 16: one Litecoin coin that needs a swap. Nobody turns up; a pool opens; one token goes in, the other comes out.
import { cl, ease, out, L, TAU, seg, THREE } from './world.js';
const V = (a, b, k) => a.map((v, i) => L(v, b[i], k)), glide = k => k * .5 + ease(k) * .5, io = (t, a, b) => glide(cl((t - a) / (b - a)));
const put = (g, x, y, z, rx = 0, ry = 0, rz = 0) => { g.position.set(x, y, z); g.rotation.set(rx, ry, rz); g.visible = true; };
const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const drop = u => { u = cl(u); return u < .72 ? 1 - (u / .72) ** 2 : .07 * Math.sin((u - .72) / .28 * Math.PI) * (1 - u) * 3; };
const FLAT = -Math.PI / 2, TH = .13;
export function trade(w, b, at) {
  const coins = (n, k, r) => Array.from({ length: n }, (_, i) => w.coin(typeof k === 'string' ? k : k[i % k.length], r));
  const stack = (cs, x, y, z, n, r, fall = 1.3) => cs.forEach((c, j) => { const k = cl(n - j); if (k <= 0) return; put(c, x + (rnd(j + x) - .5) * r * .07, y + r * TH * (j + .5) + drop(k) * fall, z + (rnd(j * 3 + z) - .5) * r * .07, FLAT, 0, j * 1.1 + x); });
  const lay = (T, x, z, t, a, b = 1e9, y = .012) => { T.rotation.x = FLAT; T.position.set(x, y, z); T.ms.forEach((m, i) => { const k = out((t - a - i * .03) / .5), q = ease((t - b - i * .01) / .35); m.position.y = 0; m.position.z = -.14 + (k - q) * .16; m.visible = k - q > .02; }); T.visible = true; };
  // ---------- times ----------
  const t1 = b.trade1[0], some = at('trade1', 'something'), trd = at('trade1', 'trade');
  const t2 = b.trade2[0], other = at('trade2', 'other'), wants = at('trade2', 'wants'), right = at('trade2', 'right'), t3 = b.trade3[0], pool3 = at('trade3', 'pool'), youT = at('trade3', 'trade');
  const t4 = b.trade4[0], side = at('trade4', 'side'), ppl = at('trade4', 'people'), t5 = b.trade5[0], see = at('trade5', 'see'), bef = at('trade5', 'before');
  const t6 = b.trade6[0], inn = at('trade6', 'in'), oth = at('trade6', 'other'), outw = at('trade6', 'out'), str = at('trade6', 'straight'), wal = at('trade6', 'wallet');
  const t7 = b.trade7[0], fee = at('trade7', 'fee'), most = at('trade7', 'most'), t8 = b.trade8[0], done = at('trade8', 'done'), nob = at('trade8', 'nobody'), t9 = b.trade9[0], trad = at('trade9', 'trading');

  // ---------- 1. a coin with somewhere to be ----------
  const hero = w.coin('zkltc', 1.2), opts = ['usdc', 'arg', 'litvm'].map(k => w.coin(k, .95)), T1 = w.letters('Trade', 1.6);
  // ---------- 2. nobody on the other side ----------
  const pedA = w.dish(1.35), pedB = w.dish(1.35), pass = coins(7, ['usdc', 'litvm', 'arg'], .78), T2 = w.letters('No match', 1.15);
  // ---------- 3. the pool ----------
  const PR = 3, P = w.dish(PR); P.scale.y = 1.5; const FY = .17, CR = .36, spots = []; for (const x of [.5, 1.3, 2.1]) for (const z of [-1.6, -.8, 0, .8, 1.6]) if (Math.hypot(x, z) < 2.3) spots.push([x, z]);
  const HB = 5, half = s => spots.map(([x, z], i) => ({ x: s * x, z, i, cs: coins(HB + 1, s < 0 ? 'zkltc' : 'usdc', CR) })), A = half(-1), B = half(1);
  const heap = i => 3 + Math.round(rnd(i * 7 + 2) * 1.2);
  const pool = (t, gauge = 1, glow = 2.2, da = 0, db = 0) => { put(P, 0, 0, 0); P.ring(gauge, glow); for (const [S, d] of [[A, da], [B, db]]) S.forEach(s => { s.cs.forEach((c, j) => { if (j >= heap(s.i) + (s.i % 4 === 1 ? d : 0)) return; put(c, s.x + (rnd(j + s.i * 9) - .5) * .03, FY + CR * TH * (j + .5), s.z + (rnd(j * 3 + s.i) - .5) * .03, FLAT, 0, j * 1.1 + s.i); }); }); };
  // filling: every coin arrives on its own arc, from all round the room
  const fill = (t, a, dur) => { put(P, 0, 0, 0); P.ring(1, 2.2); [A, B].forEach((S, q) => S.forEach(s => s.cs.forEach((c, j) => { if (j >= heap(s.i)) return; const n = s.i * 5 + j * 13 + q * 3, d = a + (j / 5 + rnd(n) * .22) * dur, u = (t - d) / .85; if (u <= 0) return; const k = cl(u), e = 1 - (1 - k) ** 1.7, an = rnd(n + 4) * TAU, R0 = 4.5 + rnd(n + 6) * 2, y1 = FY + CR * TH * (j + .5); put(c, L(Math.cos(an) * R0, s.x, e), L(4.6 + rnd(n + 7) * 1.5, y1, k * k), L(Math.sin(an) * R0 - 1, s.z, e), FLAT + (1 - e) * 5, 0, j * 1.1 + s.i + (1 - e) * 3); }))); };
  const T3 = w.letters('The pool', .98), T4a = w.letters('zkLTC', .95), T4b = w.letters('USDC', .95), drp = w.coin('zkltc', CR * 1.5);
  // ---------- 4. how much, and what comes back ----------
  const dA = w.dish(1.15), dB = w.dish(1.15), sA = coins(9, 'zkltc', .72), sB = coins(9, 'usdc', .72), PX = [0, 84, 168, 251, 335, 418, 501, 583], Ln = PX.map((_, i) => i ? w.letters(i + ' zkLTC', .72) : 0), Rn = PX.map((v, i) => i ? w.letters(v + ' USDC', .72) : 0), Tx = w.letters('Example price', .34, { ei: .3, d: .04, ls: -.01 });
  const N = 5, amount = t => { const u = cl((t - t5 + .1) / (see - t5 - .15)); return u < .45 ? L(1, 7, ease(u / .45)) : u < .55 ? 7 : L(7, N, ease((u - .55) / .45)); };
  // ---------- 5. in, and out ----------
  const fly = coins(N, 'zkltc', .5), ret = coins(N, 'usdc', .5), T6a = w.letters('In', 1.25), T6b = w.letters('Out', 1.25), tray = w.dish(1.35), mine = coins(N, 'usdc', .92), T7 = w.letters('Yours', 1.35);
  const arc = (c, p, q, k, h, r, r1 = r) => { put(c, L(p[0], q[0], k), L(p[1], q[1], k) + 4 * k * (1 - k) * h, L(p[2], q[2], k), FLAT + (1 - k) * 0 + k * TAU * 1, 0, k * 3); c.m.scale.setScalar(L(r, r1, k)); };
  // ---------- 6. the fee ----------
  const GA = [66, 104, 144, -144, -104, -66].map(d => d / 360 * TAU), GR = 5.1, gd = GA.map(() => w.dish(.72)), gs = GA.map(() => coins(5, 'usdc', .2)), bits = coins(42, 'usdc', .17), sw = coins(12, ['zkltc', 'usdc'], .36), T8 = w.letters('Fees shared', 1.55, { ei: .5 });
  const onRim = (G, r) => { G.position.set(0, 0, 0); G.ms.forEach(m => { m.geometry.boundingBox || m.geometry.computeBoundingBox(); const h = m.geometry.boundingBox.max.x / 2, sz = G.scale.x, a = (m.x0 + h - G.wid / sz / 2) * sz / r; m.rotation.y = -a; m.position.x = (Math.sin(a) * r - Math.cos(a) * h * sz) / sz; m.position.z = (-Math.cos(a) * r - Math.sin(a) * h * sz) / sz; }); };
  // ---------- 7. one move ----------
  const f1 = w.coin('zkltc', 1.35), f2 = w.coin('usdc', 1.35), T9 = w.letters('One move.', 1.15), T10 = w.letters('No middleman.', 1.0), cA = w.coin('zkltc', 1.1), cB = w.coin('usdc', 1.1);
  const logo = w.coin('arg', 1.42), wordm = w.letters('Argent', 1.9), tag = w.letters('Litecoin, with a market of its own.', .52, { ls: -.022, ei: .5, d: .05 });

  const shots = [
    // A. it rolls in, stops, and has a look at what is out there
    { a: 0, look: 'deep', go(t, l) { const k = 1 - Math.pow(1 - cl(t / (trd + .1)), 2.2), x = L(-9.5, 1.75, k); put(hero, x, 1.2, 0, 0, L(.5, -.16, k), -(x - 1.75) / 1.2 * (1 - 0)); T1.position.set(-1.85, 0, .15); T1.rise(t, trd - .5);
        opts.forEach((c, i) => { const u = 1 - Math.pow(1 - cl((t - some + .55 - i * .16) / 1.15), 2.4), X = L(11 + i * 2, 1.1 + i * 2.35, u); put(c, X, .95, -3.6, 0, -.2, -(X - 1.1 - i * 2.35) / .95); c.visible = u > 0; });
        const m = io(t, .1, trd + .1), z = io(t, some - .5, t2 + .2); return { pos: V(V([-7.6, .7, 3.0], [-.3, 1.35, 8.0], m), [.95, 1.85, 10.6], z), at: V(V([x, 1.15, 0], [-.05, 1.15, 0], m), [.95, 1.15, 0], z), roll: L(-.09, 0, m), fov: 35, lens: .055 }; } },
    // B. two places, one of them empty; everybody else is on their way somewhere
    { a: t2 - .12, look: 'cold', go(t, l) { put(pedA, -3.1, 0, 0); pedA.ring(1, 1.2, 0xffffff); put(pedB, 3.1, 0, 0); pedB.ring(1, .7 + .7 * Math.sin((t - other) * 5) ** 2, 0xffffff); put(hero, -3.1, 1.36 + Math.sin(t * 1.7) * .03, 0, 0, .35 * Math.sin((t - t2) * 1.1) + .15, 0);
        pass.forEach((c, i) => { const s = i % 2 ? -1 : 1, X = s * (((t - t2) * (2.7 + rnd(i) * .8)) - 5.5 - i * 1.55), z = -1.9 - (i % 3) * .95; if (Math.abs(X) > 13) return; put(c, X, .78, z, 0, 0, -X / .78); });
        T2.position.set(2.3, 0, 3.5); T2.rise(t, right - .15); const k = io(t, t2 - .1, wants + .2), z = io(t, wants + .2, right + .5); return { pos: V(V([-4.6, 1.8, 6.4], [0, 2.1, 9.8], k), [1.2, 2.9, 11.6], z), at: V(V([-2.9, 1.1, 0], [0, 1.0, 0], k), [1.35, .55, 0], z), roll: L(.05, 0, k), fov: 35, lens: .05 }; } },
    // C. a pool opens under it
    { a: t3 - .1, look: 'deep', go(t, l) { const T = t4 + .1, k = cl((t - t3 + .1) / (T - t3)); put(P, 0, 0, 0); P.ring(ease((t - t3) / (pool3 - t3)), 3); const u = cl((t - t3 + .1) / (pool3 - t3 + .1)); const e = ease(u); put(drp, L(-.6, -2.2, e), L(8.6, FY + .05, u * u), L(1.6, 0, e), FLAT + (1 - u) * 5.2, (1 - u) * .6, 1); drp.m.scale.setScalar(L(.9, CR, e)); lay(T3, .3, .3, t, youT - .1, t4 - .2, FY + .012);
        return { pos: V([-1.2, 13.4, 3.2], [0, 9.4, 1.4], io(t, t3 - .1, t4)), at: V([-.3, 0, .2], [0, 0, 0], k), top: 1, roll: L(-.35, 0, ease(k * 1.15)), fov: 40, lens: .05 }; } },
    // D. filled from every side
    { a: t4 - .1, look: 'deep', go(t, l) { fill(t, t4 - .55, ppl - t4 + .5); T4a.position.set(-1.75, 0, 4.4); T4b.position.set(1.75, 0, 4.4); T4a.rise(t, side - .45); T4b.rise(t, side + .02); const k = io(t, t4 - .1, t5 - .1); return { pos: V([-5.4, 5.4, 9.4], [.6, 4.3, 12.0], k), at: V([-.3, .4, .9], [0, .6, 1.1], k), roll: L(-.06, 0, k), fov: 34, lens: .055 }; } },
    // E. the amount is a dial, the answer moves with it
    { a: t5 - .1, look: 'deep', go(t, l) { const n = amount(t), i = Math.round(n), rdy = ease((t - bef + .1) / .5); put(dA, -2.35, 0, 0, 0, 0, 0); put(dB, 2.35, 0, 0); dA.ring(n / 8, 2.6 + rdy * 1.6); dB.ring(n / 8, 2.6 + rdy * 1.6); const st = (cs, x, nn) => cs.forEach((c, j) => { const k = cl(nn - j); if (k <= 0) return; put(c, x + (rnd(j) - .5) * .04, .14 + .72 * TH * (j + .5) + (1 - ease(k)) * .5, (rnd(j + 5) - .5) * .04, FLAT, 0, j * 1.1); c.m.scale.setScalar(.72 * ease(k * 1.6)); }); st(sA, -2.35, n); st(sB, 2.35, n);
        Ln.forEach((T, q) => { if (!q || q !== i) return; T.position.set(-2.35, 0, 2.45); T.show(); }); Rn.forEach((T, q) => { if (!q || q !== i) return; T.position.set(2.35, 0, 2.45); T.show(); }); lay(Tx, 2.35, 3.2, t, t5 + .1);
        const a = io(t, t5 - .1, see - .1), z = io(t, see - .1, bef + .1), y = io(t, bef - .25, t6 - .3); return { pos: V(V(V([-4.0, 2.4, 6.4], [-2.2, 2.1, 6.7], a), [1.9, 2.3, 7.1], z), [0, 3.0, 9.6], y), at: V(V(V([-2.35, .28, .3], [-2.35, .4, .3], a), [2.4, .38, .3], z), [0, .5, .3], y), roll: L(-.05, 0, a), fov: 35, lens: .055 }; } },
    // F. one goes in, the other comes out
    { a: t6 - .12, look: 'deep', go(t, l) { let da = 0, db = 0; fly.forEach((c, i) => { const s = inn - .75 + i * .12, k = cl((t - s) / .85), g = spots[(i * 4 + 1) % spots.length]; if (k <= 0 || k >= 1) { if (k >= 1) put(c, -g[0], FY + CR * TH * (heap((i * 4 + 1) % spots.length) + .5 + (i > 2 ? 1 : 0)), g[1], FLAT, 0, i); c.m.scale.setScalar(CR); return; } arc(c, [-6.4, .8, 4.4], [-g[0], FY + CR * TH * 4.5, g[1]], k, 2.0, .55, CR); });
        ret.forEach((c, i) => { const s = oth - .1 + i * .13, k = cl((t - s) / 1.05), g = spots[(i * 4 + 1) % spots.length]; if (k <= 0 || k >= 1) return; arc(c, [g[0], FY + .25, g[1]], [6.0, 1.1, 6.6], k, 2.6, CR, .6); }); pool(t, 1, 2.2 + 3 * Math.exp(-Math.max(0, t - inn) * 2) * (t > inn ? 1 : 0));
        T6a.position.set(-1.9, 0, 4.35); T6b.position.set(1.9, 0, 4.35); T6a.rise(t, inn - .35); T6b.rise(t, outw - .35); const k = io(t, t6 - .1, str); return { pos: V([-2.6, 2.7, 10.2], [1.7, 3.0, 10.6], k), at: V([-.7, .8, .6], [.4, .75, .6], k), fov: 35, lens: .055 }; } },
    // G. straight into your own hands
    { a: str - .15, look: 'deep', go(t, l) { put(tray, 1.55, 0, 0); tray.ring(ease((t - str) / (wal - str + .3)), 3.2); mine.forEach((c, i) => { const s = str - .5 + i * .17, k = cl((t - s) / .75); if (k <= 0) return; const y1 = .16 + .92 * TH * (i + .5); put(c, L(-6, 1.55 + (rnd(i) - .5) * .05, 1 - (1 - k) ** 1.5), L(4.4, y1, k * k), L(-3.5, (rnd(i + 4) - .5) * .05, k), FLAT + (1 - k) * 5, 0, i * 1.2 + (1 - k) * 2); }); T7.position.set(-1.75, 0, .35); T7.rise(t, wal - .45); const k = io(t, str - .1, t7); return { pos: V([1.2, 3.2, 6.4], [-.1, 1.9, 8.0], k), at: V([.3, .6, 0], [-.1, .75, 0], k), roll: L(.07, 0, k), fov: 35, lens: .055 }; } },
    // H. a sliver of every swap goes back to the people who filled it
    { a: t7 - .12, look: 'deep', go(t, l) { pool(t, 1, 2.6); gd.forEach((d, i) => { const X = Math.sin(GA[i]) * GR, Z = -Math.cos(GA[i]) * GR, n = cl((t - most - i * .06) / 2.2) * 5; put(d, X, 0, Z); d.ring(cl((t - most - i * .06) / 2.2), 2.8); gs[i].forEach((c, j) => { const k = cl(n - j); if (k <= 0) return; const a = j * TAU / 5; put(c, X + Math.cos(a) * .32, .15, Z + Math.sin(a) * .32, FLAT, 0, a); c.m.scale.setScalar(.2 * ease(k * 3)); }); });
        sw.forEach((c, i) => { const per = 1.9, u = (t - t7) / per + i / 12, k = u - Math.floor(u), q = i % 2 ? 1 - k : k, s = i % 2 ? 1 : -1, z = (rnd(i) - .5) * 2.4; put(c, s * (1.3 + (1 - q) * 4.6), .5 + (1 - q) * 1.5 - (1 - q) ** 2 * .3, z + .3 + (1 - q) * 2.6, k * 6 + i, i, k * 3); c.m.scale.setScalar(CR * cl(k * 7) * cl((1 - k) * 7) + 1e-4); });
        bits.forEach((c, i) => { const s = fee - .1 + i * .085, k = (t - s) / .95; if (k <= 0 || k >= 1) return; const g = GA[i % 6]; arc(c, [(rnd(i) - .5) * 1.6, .7, (rnd(i + 3) - .5) * 1.6], [Math.sin(g) * GR, .2, -Math.cos(g) * GR], k, .8, .17); }); onRim(T8, 5.6); T8.rise(t, most - .2, 1e9, .03);
        const k = io(t, t7 - .1, most + .6), z = cl((t - most) / 3); return { pos: V([3.2, 3.0, 8.4], [0, 6.6 - z * .4, 12.2 - z * .7], k), at: V([.8, .6, 0], [0, .2, -.7], k), roll: L(.06, 0, k), fov: 36, lens: .055 }; } },
    // I. one move: it goes up as one thing and comes down as another
    { a: t8 - .12, look: 'deep', go(t, l) { const s = t8 - .1, T = Math.max(1.2, done - s + .4), u = cl((t - s) / T), tum = 1 - Math.pow(1 - u, 1.7), a = tum * TAU * 2.0, y = 1.4 + 4 * u * (1 - u) * 1.25 + (u >= 1 ? 0 : 0), c = a < TAU * 1.25 ? f1 : f2; put(c, 2.25, y, 0, -a, L(.2, -.18, u), 0); T9.position.set(-1.65, 0, .35); T9.rise(t, t8 + .02); const k = io(t, t8 - .1, nob); return { pos: V([.6, 1.1, 8.6], [-.1, 1.5, 9.4], k), at: V([.3, 1.75, 0], [.05, 1.35, 0], k), fov: 35, lens: .055 }; } },
    // J. the two of them, trading places. Nothing else there
    { a: nob - .12, look: 'deep', go(t, l) { const k = io(t, nob - .5, t9 + .1), a = L(-.35, Math.PI * .92, k); put(cA, -Math.cos(a) * 2.7, 1.8, Math.sin(a) * 2.0 - .6, 0, .3 * Math.cos(a), .12 * Math.sin(a * 2)); put(cB, Math.cos(a) * 2.7, 1.8, -Math.sin(a) * 2.0 - .6, 0, -.3 * Math.cos(a), -.12 * Math.sin(a * 2)); T10.position.set(0, 0, 2.7); T10.rise(t, at('trade8', 'middle') - .75, 1e9, .022); return { pos: V([-1.3, 2.3, 9.4], [0, 2.2, 9.9], k), at: V([0, 1.2, 0], [0, 1.12, 0], k), fov: 35, lens: .055 }; } },
    // K. the name
    { a: t9 - .14, look: 'deep', go(t, l) { const c0 = trad + .1, e = ease((t - c0 + .4) / .95), k = 1 - Math.pow(1 - cl(l / 1.25), 3), sw_ = -TAU * ease((t - t8 - 7.0) / 1.5) + Math.sin(cl((t - t8 - 8.5) / 3) * Math.PI) * .12; put(logo, L(0, -3.28, e), L(1.75, 2.12, e), 0, L(-1.25, 0, k), L(-2.6, .1, k) + sw_, 0); logo.m.scale.setScalar(L(1.42, 1.06, e)); wordm.position.set(1.32, 1.52, -.1); wordm.ms.forEach((m, i) => { const q = 1 - Math.pow(1 - cl((t - c0 + .15 - i * .045) / .75), 4); m.position.y = 0; m.position.z = -(1 - q) * 1.2; m.rotation.y = (1 - q) * 1.35; m.scale.setScalar(Math.max(.001, q)); m.visible = q > .01; }); wordm.visible = t > c0 - .15; tag.position.set(0, .42, .5); tag.rise(t, c0 + .35, 1e9, .012); return { pos: V([0, 1.9, 7.2], [0, 1.62, 11.4], e * .92 + cl((t - c0) / 4) * .08), at: V([0, 1.75, 0], [0, 1.5, 0], e), fov: 34, lens: .045, floor: false }; } },
  ];
  return { shots, cards: [], at: {} };
}
