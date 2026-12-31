// Pieces shared by the Earn and Launch films (round 17), taken from trade.js so the set looks like one.
import { cl, ease, out, L, TAU, THREE } from './world.js';
export const V = (a, b, k) => a.map((v, i) => L(v, b[i], k)), glide = k => k * .5 + ease(k) * .5, io = (t, a, b) => glide(cl((t - a) / (b - a)));
export const put = (g, x, y, z, rx = 0, ry = 0, rz = 0) => { g.position.set(x, y, z); g.rotation.set(rx, ry, rz); g.visible = true; };
export const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const drop = u => { u = cl(u); return u < .72 ? 1 - (u / .72) ** 2 : .07 * Math.sin((u - .72) / .28 * Math.PI) * (1 - u) * 3; };
export const FLAT = -Math.PI / 2, TH = .13;
export function kit(w) {
  const coins = (n, k, r) => Array.from({ length: n }, (_, i) => w.coin(typeof k === 'string' ? k : k[i % k.length], r));
  const stack = (cs, x, y, z, n, r, fall = 1.3) => cs.forEach((c, j) => { const k = cl(n - j); if (k <= 0) return; put(c, x + (rnd(j + x) - .5) * r * .07, y + r * TH * (j + .5) + drop(k) * fall, z + (rnd(j * 3 + z) - .5) * r * .07, FLAT, 0, j * 1.1 + x); });
  const lay = (T, x, z, t, a, b = 1e9, y = .012) => { T.rotation.x = FLAT; T.position.set(x, y, z); T.ms.forEach((m, i) => { const k = out((t - a - i * .03) / .5), q = ease((t - b - i * .01) / .35); m.position.y = 0; m.position.z = -.14 + (k - q) * .16; m.visible = k - q > .02; }); T.visible = true; };
  const flip = (T, t, a, b = 1e9) => { T.ms.forEach((m, i) => { const q = 1 - Math.pow(1 - cl((t - a - i * .03) / .6), 4), z = ease((t - b - i * .008) / .22); m.position.z = -(1 - q) * 1.2; m.position.y = 0; m.rotation.y = (1 - q) * 1.35 - z * 1.35; m.scale.setScalar(Math.max(.001, q * (1 - z))); m.visible = q * (1 - z) > .01; }); T.visible = t > a && t < b + .5; };
  const onRim = (G, r) => { G.position.set(0, 0, 0); G.ms.forEach(m => { m.geometry.boundingBox || m.geometry.computeBoundingBox(); const h = m.geometry.boundingBox.max.x / 2, sz = G.scale.x, a = (m.x0 + h - G.wid / sz / 2) * sz / r; m.rotation.y = -a; m.position.x = (Math.sin(a) * r - Math.cos(a) * h * sz) / sz; m.position.z = (-Math.cos(a) * r - Math.sin(a) * h * sz) / sz; }); };
  const arc = (c, p, q, k, h, r, r1 = r) => { put(c, L(p[0], q[0], k), L(p[1], q[1], k) + 4 * k * (1 - k) * h, L(p[2], q[2], k), FLAT + k * TAU, 0, k * 3); c.m.scale.setScalar(L(r, r1, k)); };
  // the big pool: two halves of tidy little stacks
  function bigPool(kl, kr) {
    const P = w.dish(3), FY = .17, CR = .36, spots = []; P.scale.y = 1.5; for (const x of [.5, 1.3, 2.1]) for (const z of [-1.6, -.8, 0, .8, 1.6]) if (Math.hypot(x, z) < 2.3) spots.push([x, z]);
    const half = (s, k) => spots.map(([x, z], i) => ({ x: s * x, z, i, cs: coins(5, k, CR) })), S = [half(-1, kl), half(1, kr)], heap = i => 3 + Math.round(rnd(i * 7 + 2) * 1.2);
    const each = f => S.forEach((H, q) => H.forEach(s => s.cs.forEach((c, j) => { if (j < heap(s.i)) f(c, s, j, q); })));
    return { P, FY, CR,
      draw(t, gauge = 1, glow = 2.4) { put(P, 0, 0, 0); P.ring(gauge, glow); each((c, s, j) => put(c, s.x + (rnd(j + s.i * 9) - .5) * .03, FY + CR * TH * (j + .5), s.z + (rnd(j * 3 + s.i) - .5) * .03, FLAT, 0, j * 1.1 + s.i)); },
      fill(t, a, dur, glow = 2.4) { put(P, 0, 0, 0); P.ring(1, glow); each((c, s, j, q) => { const n = s.i * 5 + j * 13 + q * 3, u = (t - a - (j / 5 + rnd(n) * .22) * dur) / .85; if (u <= 0) return; const k = cl(u), e = 1 - (1 - k) ** 1.7, an = rnd(n + 4) * TAU, R = 4.5 + rnd(n + 6) * 2; put(c, L(Math.cos(an) * R, s.x, e), L(4.6 + rnd(n + 7) * 1.5, FY + CR * TH * (j + .5), k * k), L(Math.sin(an) * R - 1, s.z, e), FLAT + (1 - e) * 5, 0, j * 1.1 + s.i + (1 - e) * 3); }); } };
  }
  // trades crossing a pool: kinds[0] comes in on the left, kinds[1] leaves on the right
  const swaps = (n, kinds, r = .36) => { const cs = coins(n, kinds, r); return (t, t0, o = {}) => { const X = o.x || 0, Z = o.z || 0, W = o.w || 1.3, per = o.per || 1.9, m = o.n || n; cs.forEach((c, i) => { if (i >= m) return; const u = (t - t0) / per + i / m, k = u - Math.floor(u), q = i % 2 ? 1 - k : k, s = i % 2 ? 1 : -1, z = (rnd(i) - .5) * 1.8 * W, sp = o.span || 4.6; put(c, X + s * (W * .9 + (1 - q) * sp), .5 + (1 - q) * (o.h || 1.5) - (1 - q) ** 2 * .3, Z + z + (1 - q) * (o.dz === undefined ? 2.6 : o.dz), k * 6 + i, i, k * 3); c.m.scale.setScalar(r * cl(k * 7) * cl((1 - k) * 7) + 1e-4); }); }; };
  // the closing name, the same in every film
  const logo = w.coin('arg', 1.42), wordm = w.letters('Argent', 1.9), tag = w.letters('Litecoin, with a market of its own.', .52, { ls: -.022, ei: .5, d: .05 });
  const end = (t, l, c0, hit) => { const e = ease((t - c0 + .4) / .95), k = 1 - Math.pow(1 - cl(l / 1.25), 3), s = (hit ? -TAU * ease((t - hit + 1.7) / 1.8) : -TAU * ease((t - c0 - 1.9) / 1.6)) + Math.sin(cl((t - c0 - 3.4) / 3) * Math.PI) * .12; put(logo, L(0, -3.28, e), L(1.75, 2.12, e), 0, L(-1.25, 0, k), L(-2.6, .1, k) + s, 0); logo.m.scale.setScalar(L(1.42, 1.06, e)); wordm.position.set(1.32, 1.52, -.1); flip(wordm, t, c0 - .15); tag.position.set(0, .42, .5); tag.rise(t, c0 + (hit ? 1.05 : .35), 1e9, .012); return { pos: V([0, 1.9, 7.2], [0, 1.62, 11.4], e * .92 + cl((t - c0) / (hit ? 8 : 4)) * .08), at: V([0, 1.75, 0], [0, 1.5, 0], e), fov: 34, lens: .045, floor: false }; };
  return { coins, stack, lay, flip, onRim, arc, bigPool, swaps, end };
}
