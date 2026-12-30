// "Create a pool" (key: launch), round 17, script and opening changed in round 18: a token with no market gets a pool. Argent does not make tokens, so nothing is minted here.
import { cl, ease, L, TAU } from './world.js'; import { kit, V, io, put, rnd, drop, FLAT, TH } from './common.js';
export function launch(w, b, at) {
  const K = kit(w), { coins, stack, arc } = K;
  const l1 = b.launch1[0], tok = at('launch1', 'token'), rgt = at('launch1', 'right'), mkt = at('launch1', 'market'), l2 = b.launch2[0], home = at('launch2', 'market'), opn = at('launch2', 'create'), l3 = b.launch3[0], ltc = at('launch3', 'litecoin'), tk3 = at('launch3', 'token'), open3 = at('launch3', 'open');
  const l4 = b.launch4[0], cre = at('launch4', 'creator'), cho = at('launch4', 'choose'), l5 = b.launch5[0], nin = at('launch5', 'ninety'), you5 = at('launch5', 'you'), l6 = b.launch6[0], trd = at('launch6', 'trade'), l7 = b.launch7[0], pl7 = at('launch7', 'pool'), sh7 = at('launch7', 'share'), l8 = b.launch8[0], lau = at('launch8', 'creating');
  const Y = w.coin('yours', 1.2), M = [Y.m.material[1], Y.m.material[2]].map(w.blankable), T1 = w.letters('Your token', 1.05), T2 = w.letters('No market', 1.2), T3 = w.letters('A market', .96), dh = w.dish(1.7);
  const P = K.bigPool('yours', 'zkltc'), sw = K.swaps(14, ['zkltc', 'yours']), T4a = w.letters('Your token', .78), T4b = w.letters('Litecoin', .78), T5 = w.letters('Live', 1.15);
  const cd = w.dish(1.6), cs = coins(6, 'yours', .95), T6 = w.letters('Creator', 1.25), F = [1, 2, 3, 4, 5].map(n => w.letters(n + '% fee', 1.45)), fee = t => { const u = cl((t - cho + .15) / 2.3); return u < .5 ? L(1, 5, ease(u / .5)) : L(5, 3, ease((u - .55) / .45)); };
  const T7 = w.letters('Up to 90%', .7), ten = coins(10, 'zkltc', .5), last = w.coin('arg', .5), big = w.dish(3.1);
  const od = w.dish(1.5), sw2 = K.swaps(16, ['zkltc', 'yours'], .33), pay = coins(22, 'zkltc', .72), pd = w.dish(1.1), bits = coins(34, 'zkltc', .18), T8 = w.letters('More trades', .86);
  const Q = ['Your token.', 'Your pool.', 'Your share.'].map(s => w.letters(s, 1.12));
  const blank = v => M.forEach(m => { m.userData.k.value = v; });
  const shots = [
    // A. your token: it exists already
    { a: 0, look: 'deep', go(t) { blank(1); const k = 1 - Math.pow(1 - cl(t / (tok + .5)), 2.6); put(Y, 2.35, 1.2, 0, 0, L(-1.5, -.16, 1 - (1 - cl(t / (tok + .2))) ** 2.2), 0); T1.position.set(-1.8, 0, .4); T1.rise(t, tok - .3); return { pos: V([3.1, 1.5, 3.5], [.1, 1.8, 9.9], k), at: V([2.35, 1.2, 0], [.15, 1.1, 0], k), roll: L(-.08, 0, k), fov: 35, lens: .05 }; } },
    // B. and there is nobody there
    { a: mkt - .55, look: 'cold', go(t) { blank(1); put(Y, 0, 1.2, 0, 0, .3 * Math.sin((t - mkt) * .9), 0); T2.position.set(0, 0, 3.6); T2.rise(t, mkt - .3); const k = io(t, mkt - .55, l2 + .1); return { pos: V([1.4, 2.4, 10.2], [-.6, 3.8, 15.0], k), at: V([.1, .85, .4], [0, .95, 0], k), fov: 35, lens: .05 }; } },
    // C. a pool comes up under it
    { a: l2 - .12, look: 'deep', go(t) { blank(1); const u = ease((t - opn + .45) / 1.15), y = L(-.6, 0, u); put(dh, 2.2, y, 0); dh.ring(ease((t - home + .75) / 1.0), 3.2); put(Y, 2.2, L(1.2, 1.42, u) + Math.sin(t * 1.8) * .02, 0, 0, L(.5, -.18, io(t, l2, l3)), 0); T3.position.set(-1.98, 0, .4); T3.rise(t, home - .4); const k = io(t, l2 - .1, l3); return { pos: V([2.4, 1.1, 8.0], [.1, 2.2, 9.7], k), at: V([.7, 1.05, 0], [.2, 1.05, 0], k), fov: 35, lens: .055 }; } },
    // D. your token on one side, Litecoin on the other
    { a: l3 - .12, look: 'deep', go(t) { P.fill(t, l3 - .5, ltc - l3 + .5); T4a.position.set(-2.15, 0, 4.4); T4b.position.set(2.15, 0, 4.4); T4a.rise(t, tk3 - .15); T4b.rise(t, ltc - .3); const k = io(t, l3 - .1, open3); return { pos: V([-3.6, 5.6, 11.4], [.6, 4.4, 12.2], k), at: V([-.1, .4, 1.5], [0, .6, 1.2], k), roll: L(-.06, 0, k), fov: 34, lens: .055 }; } },
    // E. open
    { a: open3 - .12, look: 'deep', go(t, l) { P.draw(t, 1, 2.6 + 3.5 * Math.exp(-l * 2)); sw(t, open3 - .5); T5.position.set(0, 0, 5.3); T5.rise(t, open3 - .1); const k = io(t, open3 - .1, l4); return { pos: V([2.4, 4.2, 11.8], [-.6, 4.8, 12.6], k), at: V([.2, .75, 1.0], [0, .7, 1.0], k), fov: 35, lens: .055 }; } },
    // F. the fee is a dial, and it is yours to turn
    { a: l4 - .12, look: 'deep', go(t) { blank(1); const on = t > cho - .2, n = fee(t), i = Math.round(n) - 1; put(cd, 2.45, 0, 0); cd.ring(on ? n / 5 : ease((t - cre) / .6) * .2, 3.2); put(Y, 2.45, 1.4, 0, 0, L(-.6, -.16, cl((t - l4) / 2)) + (on ? (n - 1) * .0 : 0), on ? -(n - 1) * TAU / 5 : 0); T6.position.set(-1.65, 0, .4); T6.rise(t, cre - .4, cho - .55); if (on) { const T = F[i]; T.position.set(-1.8, 0, .4); T.rise(t, cho - .25); } const k = io(t, l4 - .1, l5); return { pos: V([1.8, 2.8, 8.4], [.1, 2.1, 9.8], k), at: V([.55, 1.0, 0], [.15, 1.05, 0], k), roll: L(.05, 0, k), fov: 35, lens: .055 }; } },
    // G. ten parts of the fee; nine can be yours
    { a: l5 - .12, look: 'deep', go(t) { put(big, 0, 0, 0); big.scale.y = 1.5; const g = ease((t - l5 + .1) / (you5 - l5 + .1)); big.ring(.9 * g, 3); [...ten.slice(0, 9), last].forEach((c, i) => { const s = l5 - .15 + i * .11, k = cl((t - s) / .6), a = (i + .5) * TAU / 10; if (k <= 0) return; put(c, Math.sin(a) * 2.12, .21 + drop(k) * 5, -Math.cos(a) * 2.12, FLAT, 0, 0); }); K.lay(T7, 0, .3, t, nin - .35, 1e9, .185); const k = io(t, l5 - .1, l6); return { pos: V([.8, 12.4, 3.4], [0, 9.6, 1.2], k), at: V([0, 0, .1], [0, 0, 0], k), top: 1, roll: L(.25, 0, ease(k * 1.15)), fov: 40, lens: .05 }; } },
    // H. more trades, a taller stack
    { a: l6 - .12, look: 'deep', go(t) { blank(1); put(od, -2.3, 0, 0); od.ring(1, 3); put(Y, -2.3, 1.25, 0, 0, .2 + .15 * Math.sin(t), 0); Y.m.scale.setScalar(1.0); sw2(t, l6, { x: -2.3, w: 1.0, span: 2.2, h: 2.2, dz: 1.0, per: 1.5 }); put(pd, 2.9, 0, .4); const n = 1 + 17 * ease((t - l6 + .1) / (l7 - l6)); pd.ring(n / 18, 3); stack(pay, 2.9, .14, .4, n, .72, .8); bits.forEach((c, i) => { const k = (t - l6 - i * .08) / .8; if (k <= 0 || k >= 1) return; arc(c, [-1.6, 1.0, .5], [2.9, .3 + n * .094, .4], k, 1.4, .18); }); T8.position.set(-.55, 0, 4.2); T8.rise(t, trd - .4, 1e9, .022); const k = io(t, l6 - .1, l7); return { pos: V([-3.4, 2.2, 8.8], [.4, 4.0, 12.2], k), at: V([-.8, .9, .3], [.2, .75, .9], k), fov: 35, lens: .055 }; } },
    // I. three things that are yours
    { a: l7 - .14, look: 'deep', go(t, l) { blank(1); put(Y, -3.1, 1.62, 0, 0, L(-1.6, .12, 1 - (1 - cl(l / 1.1)) ** 3) + TAU * (ease((t - pl7 + .45) / .7) + ease((t - sh7 + .45) / .7)), 0); Q.forEach((T, i) => { T.position.set(1.4, 1.22, 0); K.flip(T, t, [l7 - .1, pl7 - .45, sh7 - .45][i], [pl7 - .55, sh7 - .55, 1e9][i]); }); return { pos: [L(-.4, .1, cl(l / 4)), 1.7, L(11.0, 10.2, cl(l / 4))], at: [-.1, 1.6, 0], fov: 34, lens: .045, floor: false }; } },
    { a: l8 - .14, look: 'deep', go(t, l) { return K.end(t, l, lau + .1); } },
  ];
  return { shots: shots.map(s => ({ ...s, go(...a) { Y.m.scale.setScalar(1.2); return s.go(...a); } })), cards: [], at: {} };
}
