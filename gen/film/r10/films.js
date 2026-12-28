// The four films. Each: build(world, beats) -> { len, update(t) -> camera }. beats = { key: [start, end] } from the narration.
import { cl, ease, out, L, TAU, seg, key, LY, THREE } from './world.js';
const face = (g, x, y, z, rx = 0, ry = 0, rz = 0) => { g.position.set(x, y, z); g.rotation.set(rx, ry, rz); };
// a coin's dive: from A, up and over, in at (x,z) at time t0; returns y etc. for u in time
function dive(g, t, A, B, t0, dur = 1.15) { const k = cl((t - (t0 - dur)) / dur); if (t < t0) { const h = Math.max(A[1], LY) + .7; face(g, L(A[0], B[0], k), L(A[1], LY + g.r * .7, k * k) + Math.sin(Math.PI * k) * .55, L(A[2], B[1], k), k * k * 1.2, L(A[3] || 0, .2, k), k * .25); g.visible = true; } else { const d = t - t0; g.position.set(B[0], LY + g.r * .7 - d * 1.9, B[1]); g.rotation.set(1.2 + d * .6, .2, .25); g.visible = d < 1; } }
function rise(g, t, A, B, t0, dur = 1.3) { const k = out((t - t0) / dur); g.visible = t > t0; face(g, L(A[0], B[0], ease((t - t0) / dur)), L(LY - g.r * 1.15, B[1], k), L(A[1], B[2], ease((t - t0) / dur)), (1 - k) * -.9, (1 - k) * -2.6 + (B[3] || 0), (1 - k) * .3); }
// floaters: coins resting in the liquid, part sunk, bobbing
function floaters(w, list) { const cs = list.map(([k, x, z, r, ry, tilt]) => { const g = w.coin(k, r); g.f = [x, z, ry, tilt]; return g; }); const fn = (t, s = 1, from) => cs.forEach((g, i) => { const [x, z, ry, tilt] = g.f, k = from === undefined ? 1 : out((t - from - i * .16) / 1.2); g.visible = k > 0; g.position.set(x + (fn.dx || 0), LY + g.r * (.34 * s) + Math.sin(t * 1.1 + i * 1.7) * .025 - (1 - k) * g.r * 1.8, z); g.rotation.set(-tilt + Math.sin(t * .8 + i) * .04, ry + Math.sin(t * .45 + i * 2.1) * .12, Math.sin(t * .6 + i * 1.3) * .06); }); return fn; }
const POOLED = [['zkltc', -1.25, -.35, .44, .35, .25], ['arg', -.55, -1.05, .44, .1, .3], ['zkltc', .5, -1.1, .4, -.2, .22], ['arg', 1.3, -.4, .44, -.4, .28]];
const ramp = (t, a, b) => ease((t - a) / (b - a));

export const FILMS = {
  trade(w, B) {
    const P = w.pool(2.2), F = floaters(w, POOLED), A = w.coin('zkltc', .72), S = w.coin('arg', .72), b = B, t3 = b.trade3[0], tin = t3 + 1.05, tout = t3 + 2.35, fee = b.trade5[0];
    const T = [['You hold Litecoin.', b.trade1[0] - .2, b.trade2[0] - .2], ['Meet the pool.', b.trade2[0] + .3, t3 - .15], ['One in. One out.', t3 + .2, b.trade4[0] - .15], ['See the amount first.', b.trade4[0] + .1, fee - .15], ['A small fee pays the pool.', fee + .1, b.trade6[0] - .15], ['That is a swap.', b.trade6[0], b.end + 9]].map(([s, x, y], i) => [w.words(s, .92, i === 2 ? { y: 3.3 } : {}), x, y]);
    P.hits.push([0, .55, tin, 1.5], [.0, .55, tin + .22, .7], [.15, .5, tout, 1.1], [.15, .5, tout + .3, .8]);
    const beads = Array.from({ length: 10 }, () => w.bead(.06));
    return { update(t) {
      F(t); T.forEach(([m, x, y]) => m.show(t, x, y));
      if (t < tin + 1.2) { if (t < t3 - .1) { const k = seg(t, b.trade2[0], t3 - .3); face(A, L(0, -1.9, k), L(1.55, 1.5, k) + Math.sin(t * 1.2) * .05, L(1.9, .9, k), -.06 + Math.sin(t * .7) * .04, L(-.55 + t * .12, .42, k), 0); A.visible = true; } else dive(A, t, [-1.9, 1.5 + Math.sin(t3 * 1.2) * .05, .9, .42], [0, .55], tin, 1.15); } else A.visible = false;
      const see = seg(t, b.trade4[0] + 1.2, fee), end = seg(t, b.trade6[0] - .6, b.trade6[0] + .9);
      rise(S, t, [.15, .5], [L(.35, 0, end), L(1.55, 1.6, end) + Math.sin(t * 1.1) * .05 * cl(t - tout - 1), L(.7, 1.7, end), Math.sin(t * .6) * .25 * cl(t - tout - 1) + see * TAU - see * TAU], tout, 1.5);
      beads.forEach((m, i) => { const u = (t - fee - .3 - i * .17) / 1.25; m.visible = u > 0 && u < 1; if (m.visible) { const an = i / 10 * TAU + .3, k = ease(u); m.position.set(L(.35, Math.cos(an) * 2.3, k), L(1.4, .44, k) + Math.sin(Math.PI * k) * .7, L(.7, Math.sin(an) * 2.3, k)); m.scale.setScalar(.06 * Math.min(1, u * 8, (1 - u) * 8)); } });
      P.glow = .35 + .9 * seg(t, fee + 1.2, fee + 2.8) * (1 - .5 * seg(t, b.trade6[0], b.trade6[0] + 1.5)); P.sync(t);
      return { pos: key(t, [[0, [.6, 1.9, 7.6]], [b.trade2[0] - .4, [.35, 2.0, 7.9]], [t3 - .4, [-.9, 3.3, 10.6]], [b.trade4[0] + .3, [.5, 2.9, 10.0]], [fee + 1.4, [1.1, 3.7, 10.8]], [b.trade6[0] + 1.2, [0, 2.4, 9.6]], [b.end + 4, [0, 2.3, 9.2]]]), at: key(t, [[0, [0, 1.72, 0]], [b.trade2[0] - .4, [0, 1.75, 0]], [t3 - .4, [0, 1.62, 0]], [b.end + 4, [0, 1.7, 0]]]) };
    } };
  },
  earn(w, B) {
    const b = B, P = w.pool(2.2), F = floaters(w, POOLED), A = w.coin('zkltc', .6), S = w.coin('arg', .6), G = w.coin('arg', .66), K = w.collar(.93), pass = [];
    const e2 = b.earn2[0], e3 = b.earn3[0], e4 = b.earn4[0], e5 = b.earn5[0], e6 = b.earn6[0], i1 = e2 + 1.3, i2 = e2 + 1.75;
    const T = [['Fill a pool.', b.earn1[0] - .1, e2 - .15], ['Add two tokens.', e2 + .15, e3 - .15], ['Earn on every trade.', e3 + .1, e4 - .15], ['Busy pools pay ARG.', e4 + .1, e5 - .15], ['Lock it for six months.', e5 + .1, e6 - .15], ['Two ways to earn.', e6, b.end + 9]].map(([s, x, y], i) => [w.words(s, .92, i === 4 ? { y: 3.3 } : {}), x, y]);
    P.hits.push([-.75, .5, i1, 1.4], [.75, .5, i2, 1.4]);
    for (let i = 0; i < 4; i++) { const t0 = e3 - .1 + i * .62, l = i % 2 ? 1 : -1, c = w.coin(i % 2 ? 'arg' : 'zkltc', .34); pass.push([c, t0 + .8, l]); P.hits.push([.3 * l, .7, t0 + .8, 1]); }
    P.hits.push([0, .4, e4 + .5, 1.2]); const beads = Array.from({ length: 12 }, () => w.bead(.05));
    return { update(t) {
      const fill = seg(t, .5, b.earn1[1] + .3), sd0 = seg(t, e6 - .7, e6 + 1); P.fill = fill; F.dx = -1.15 * sd0; F(t, 1, b.earn1[1] - 1.1); T.forEach(([m, x, y]) => m.show(t, x, y));
      const app = seg(t, e2 - .6, e2 + .2);
      if (t < i1 + 1.2) { if (t < i1 - 1.1) { face(A, -1.5, L(4.6, 1.9, app), .8, 0, .3 + (1 - app) * 2, 0); A.visible = app > 0; } else dive(A, t, [-1.5, 1.9, .8, .3], [-.75, .5], i1, 1.1); } else A.visible = false;
      if (t < i2 + 1.2) { if (t < i2 - 1.1) { face(S, 1.5, L(4.6, 1.9, app), .8, 0, -.3 - (1 - app) * 2, 0); S.visible = app > 0; } else dive(S, t, [1.5, 1.9, .8, -.3], [.75, .5], i2, 1.1); } else S.visible = false;
      pass.forEach(([c, t0, l]) => { if (t > t0 - 1 && t < t0 + 1.1) dive(c, t, [l * 4.4, 1.5, 1.1, 0], [.3 * l, .7], t0, 1); else c.visible = false; });
      let puls = 0; pass.forEach(([, t0]) => { if (t > t0) puls += Math.exp(-(t - t0) * 1.8); });
      const side = seg(t, e6 - .7, e6 + 1), up = seg(t, e5 - .3, e5 + 1);
      rise(G, t, [0, .4], [L(0, 2.35, side), L(L(1.4, 1.5, up), 1.3, side) + Math.sin(t * 1.1) * .04, L(.8, 1.2, up), Math.sin(t * .6) * .18], e4 + .4, 1.6);
      const lk = seg(t, e5 + .1, e5 + 2.1); K.visible = lk > .001; K.position.copy(G.position); K.position.z += (1 - lk) * 11; K.position.y += (1 - lk) * .9; K.rotation.set(G.rotation.x, G.rotation.y, (1 - lk) * -1.6); K.keys.forEach((m, i) => m.emissiveIntensity = 3.2 * seg(t, e5 + 2.2 + i * .33, e5 + 2.55 + i * .33));
      beads.forEach((m, i) => { const st = e5 + 4.1 + i * .16, u = (t - st) / 1.1; m.visible = u > 0 && u < 1; if (m.visible) { const an = i * 2.4, k = ease(u); m.position.set(L(Math.cos(an) * 4.2, G.position.x, k), L(.6 + (i % 4) * .6, G.position.y, k), L(-1, G.position.z, k)); m.scale.setScalar(.05 * Math.min(1, u * 6, (1 - u) * 4)); } });
      P.position.x = -1.15 * side; P.glow = .3 + puls * .9 + .4 * side; P.sync(t);
      return { pos: key(t, [[0, [0, 4.4, 9.6]], [e2, [0, 3.3, 10.4]], [e3, [-.7, 3.0, 10.4]], [e4, [.7, 3.2, 10.2]], [e5 + .6, [.3, 2.6, 9.9]], [e6 - .6, [-.3, 2.6, 9.7]], [e6 + 1.4, [0, 2.9, 11.0]], [b.end + 4, [0, 2.8, 10.6]]]), at: key(t, [[0, [0, 1.5, 0]], [e2, [0, 1.65, 0]], [e4, [0, 1.65, 0]], [e5 + .6, [0, 1.75, 0]], [e6 + 1.4, [0, 1.6, 0]]]) };
    } };
  },
  launch(w, B) {
    const b = B, P = w.pool(2.2), F = floaters(w, [['arg', -1.25, -.4, .42, .35, .25], ['zkltc', -.45, -1.1, .42, .1, .3], ['zkltc', 1.25, -.45, .42, -.4, .28]]), Y = w.coin('yours', .8), kids = [];
    const l2 = b.launch2[0], l3 = b.launch3[0], l4 = b.launch4[0], l5 = b.launch5[0], tin = l3 + 1.5, sweep = w.glow(0x9db0ff); sweep.color.multiplyScalar(2);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(.86, .012, 12, 200), sweep); w.scene.add(ring);
    const T = [['Every token starts blank.', b.launch1[0] - .2, l2 - .15], ['Make it yours.', l2 + .1, l3 - .15], ['Open its first pool.', l3 + .1, l4 - .15], ['Keep up to 90% of the fee.', l4 + .1, l5 - .15], ['Your token. Your pool.', l5, b.end + 9]].map(([s, x, y], i) => [w.words(s, .92, i === 2 ? { y: 3.35 } : {}), x, y]);
    P.hits.push([0, .5, tin, 1.6], [0, .5, tin + .25, .7], [0, .5, tin + 1.0, .9]);
    for (let i = 0; i < 5; i++) { const t0 = l4 + .4 + i * .72, l = i % 2 ? 1 : -1, c = w.coin(i % 2 ? 'zkltc' : 'arg', .32); kids.push([c, t0, l]); P.hits.push([.8 * l, .75, t0, .9]); }
    const mats = [Y.m.material[1], Y.m.material[2]].map(w.blankable), beads = Array.from({ length: 5 }, () => w.bead(.055));
    return { update(t) {
      F(t, 1); T.forEach(([m, x, y]) => m.show(t, x, y));
      const mk = seg(t, l2 + .25, l2 + 1.7); mats.forEach(m => { m.normalScale.setScalar(1.25 * mk); m.userData.k.value = mk; });
      const near = 1 - seg(t, l3 - .4, l3 + .5), hx = 0, hy = L(1.45, 1.4, near), hz = L(.9, 1.5, near), ry = Math.sin(t * .7) * .3 - .5 * (1 - mk);
      if (t < tin - 1.1) { face(Y, hx, hy + Math.sin(t * 1.2) * .04, hz, -.05, ry, 0); Y.visible = true; } else if (t < tin + .95) dive(Y, t, [hx, hy, hz, ry], [0, .5], tin, 1.1);
      else { const e = seg(t, l5 - .5, l5 + .9); rise(Y, t, [0, .5], [0, L(1.0, 1.4, e) + Math.sin(t * 1.1) * .04, L(.5, 1.5, e), Math.sin(t * .6) * .25], tin + .95, 1.7); }
      ring.visible = t > l2 + .1 && t < l2 + 1.95; if (ring.visible) { const s = seg(t, l2 + .1, l2 + 1.9); ring.position.copy(Y.position); ring.rotation.copy(Y.rotation); ring.scale.setScalar(L(.05, 1, s)); ring.translateZ(.075); sweep.color.setRGB(.6, .75, 2.2).multiplyScalar(Math.sin(Math.PI * s) + .05); }
      let puls = 0; kids.forEach(([c, t0, l], i) => { if (t > t0 - 1 && t < t0 + 1.1) dive(c, t, [l * 4.4, 1.5, 1.2, 0], [.8 * l, .75], t0, 1); else c.visible = false; if (t > t0) puls += Math.exp(-(t - t0) * 1.8);
        const m = beads[i], u = (t - t0 - .15) / 1.0; m.visible = u > 0 && u < 1; if (m.visible) { const k = ease(u); m.position.set(L(.8 * l, 0, k), L(LY, Y.position.y, k) + Math.sin(Math.PI * k) * .6, L(.75, .75, k)); m.scale.setScalar(.055 * Math.min(1, u * 6, (1 - u) * 5)); } });
      P.glow = .3 + puls * .9; P.sync(t);
      return { pos: key(t, [[0, [-.6, 2.1, 9.2]], [l2, [0, 2.0, 8.7]], [l3 - .4, [.4, 2.1, 8.9]], [l3 + 1.3, [.6, 3.4, 10.6]], [l4 + 1, [-.6, 3.1, 10.2]], [l5 - .4, [-.8, 3.1, 10.2]], [l5 + 1.4, [0, 2.5, 9.6]], [b.end + 4, [0, 2.4, 9.2]]]), at: key(t, [[0, [0, 1.78, 0]], [l3 - .4, [0, 1.78, 0]], [l3 + 1.3, [0, 1.6, 0]], [b.end + 4, [0, 1.7, 0]]]) };
    } };
  },
  different(w, B) {
    const b = B, h = b.hour1[0], n1 = b.native1[0], n2 = b.native2[0], m1 = b.machine1[0], m2 = b.machine2[0], m3 = b.machine3[0], d3 = b.diff3[0];
    // five small pools; ARG stacks grow where people trade
    const X = [-3.76, -1.88, 0, 1.88, 3.76], Ps = X.map(x => { const p = w.pool(.74); p.position.x = x; return p; });
    const share = [[4, 4, 4, 4, 4], [3, 7, 4, 2, 5], [2, 10, 3, 1, 4], [1, 6, 10, 1, 3]], tk = [b.diff2[0] + .3, h + 1.4, h + 3.6];
    const stacks = X.map((x, i) => Array.from({ length: 11 }, (_, j) => { const c = w.coin('arg', .36); c.i = i; c.j = j; return c; }));
    const traf = []; const add = (i, t0, l) => { const c = w.coin(traf.length % 2 ? 'arg' : 'zkltc', .24); traf.push([c, i, t0, l]); Ps[i].hits.push([.1 * l, .5, t0, .8]); };
    [[1, .2], [1, .8], [4, 1.1], [1, 1.5], [2, 1.9]].forEach(([i, d]) => add(i, b.diff2[0] + d - .2, d * 10 % 2 ? 1 : -1)); [[1, .3], [1, .9], [2, 1.4], [2, 2.1], [2, 2.6], [1, 2.9], [2, 3.2]].forEach(([i, d], q) => add(i, h + d, q % 2 ? 1 : -1));
    // fees circling home
    const orbit = Array.from({ length: 42 }, () => w.bead(.05));
    // the Machine: a glass column that only ever fills
    const M = new THREE.Group(), MX = 2.35; M.position.x = MX; w.scene.add(M); const lathe = (p, m) => { const o = new THREE.Mesh(new THREE.LatheGeometry(p.slice().reverse().map(q => new THREE.Vector2(...q)), 200), m); o.castShadow = o.receiveShadow = true; M.add(o); return o; };
    lathe([[0, .5], [.86, .5], [1.0, .46], [1.06, .38], [1.06, .12], [1.0, .03], [.9, 0], [0, 0]], w.ceramic); lathe([[.66, 3.12], [.66, 3.4], [.72, 3.46], [.98, 3.46], [1.05, 3.4], [1.05, 3.18], [.98, 3.12], [.66, 3.12]], w.ceramic);
    const gl = new THREE.Mesh(new THREE.CylinderGeometry(.8, .8, 2.66, 160, 1, true), new THREE.MeshPhysicalMaterial({ color: 0xbfd0ff, transparent: true, opacity: 1, roughness: .03, metalness: 0, envMapIntensity: 1.6, side: THREE.DoubleSide, depthWrite: false })); gl.material.onBeforeCompile = q => { q.fragmentShader = q.fragmentShader.replace('#include <opaque_fragment>', 'float nv=abs(dot(normalize(vNormal),normalize(vViewPosition))); diffuseColor.a=.035+.6*pow(1.-nv,3.5);\n#include <opaque_fragment>'); }; gl.position.y = 1.81; gl.renderOrder = 6; M.add(gl);
    const gr = new THREE.Mesh(new THREE.TorusGeometry(1.063, .014, 12, 200), w.glow()); gr.rotation.x = Math.PI / 2; gr.position.y = .25; M.add(gr);
    const pile = Array.from({ length: 19 }, () => { const c = w.coin('arg', .66); return c; }), feed = Array.from({ length: 26 }, () => w.bead(.05));
    const hero = w.coin('arg', .95);
    const T = [['Where do rewards go?', b.diff1[0] - .2, b.diff2[0] - .15], ['They follow use.', b.diff2[0] + .1, h - .15], ['Every hour.', h + .1, n1 - .15], ['Fees stay here.', n1 + .1, m1 - .15], ['The ARGENT Machine.', m1 + .05, m2 - .15], ['It never sells.', m2 + .1, d3 - .15], ['Argent.', d3, b.end + 9]].map(([s, x, y], i) => [w.words(s, i === 6 ? .92 : i > 3 ? .98 : 1.2, i === 4 || i === 5 ? { dx: -2.15, y: 2.25, max: 5.5 } : i < 4 ? { y: 3.35, max: 7.6 } : {}), x, y]);
    return { at: { hour: h - .5, native: n1 - .5, machine: m1 - .5 }, update(t) {
      const toO = seg(t, n1 - .8, n1 + .5), toM = seg(t, m1 - .8, m1 + .5), toE = seg(t, d3 - .8, d3 + .5); T.forEach(([m, x, y]) => m.show(t, x, y));
      const cur = i => { let v = share[0][i]; tk.forEach((k, q) => { v = L(v, share[q + 1][i], seg(t, k, k + 1.5)); }); return v; };
      Ps.forEach((p, i) => { p.visible = toM < 1; const s = 1 - toM; p.position.y = -1.4 * toM; let g = 0; traf.forEach(([, k, t0]) => { if (k === i && t > t0) g += Math.exp(-(t - t0) * 1.6); }); p.glow = .25 + g * .8 + .7 * toO; p.sync(t); });
      stacks.forEach((st, i) => { const v = cur(i); st.forEach((c, j) => { const k = cl(v - j), y = LY - .02 + .096 * j + (1 - ease(k)) * 1.5; c.visible = k > .02 && toM < 1; c.position.set(X[i] + Math.sin(j * 2.3 + i) * .012, y - 1.4 * toM, 0); c.rotation.set(-Math.PI / 2, 0, j * 1.1 + i); c.m.scale.setScalar(.36 * Math.min(1, k * 4)); }); });
      traf.forEach(([c, i, t0, l]) => { if (t > t0 - .9 && t < t0 + .9 && toO < .5) dive(c, t, [X[i] + l * 1.3, 2.3, 2.2, 0], [X[i] + .1 * l, .5], t0, .9), c.m.scale.setScalar(.24 * out((t - t0 + .9) / .3)); else c.visible = false; });
      orbit.forEach((m, i) => { const k = toO * (1 - toM), a = i / orbit.length * TAU + t * .5; m.visible = k > .01; m.position.set(Math.cos(a) * 4.95, .5 + .16 * Math.sin(a * 3 + t), Math.sin(a) * 1.75); m.scale.setScalar(.05 * k * (1 + .4 * seg(t, n2, n2 + .8))); });
      const my = -4.2 * (1 - toM) - 4.6 * toE; M.visible = toM > 0 && toE < 1; M.position.y = my; const cnt = 5 + 13 * cl((t - m1 - .8) / (d3 - m1 - 1.4));
      pile.forEach((c, j) => { const k = cl(cnt - j); c.visible = k > .02 && M.visible; c.position.set(MX, my + .57 + j * .098 + (1 - k * k) * Math.min(1.5, 2.42 - j * .098), 0); c.rotation.set(-Math.PI / 2, 0, j * .9); c.m.scale.setScalar(.66); c.m.scale.z = .5; });
      feed.forEach((m, i) => { const u = ((t * .34 + i / feed.length) % 1), k = toM * (1 - toE); m.visible = k > .02; const a = 1 - u, x = (i % 2 ? 1 : -1) * (.2 + a * 6.2); m.position.set(MX + x, my + 3.62 + Math.sin(a * 1.9) * .75 - a * a * 1.7, -.2); m.scale.setScalar(.05 * k * Math.min(1, u * 8, a * 9)); });
      hero.visible = toE > 0; face(hero, 0, L(5.2, 1.4, toE) + Math.sin(t * 1.1) * .04, 1, -.05, (1 - toE) * -3 + Math.sin(t * .6) * .25, 0);
      return { pos: key(t, [[0, [-1.2, 3.3, 12.4]], [h, [0, 3.5, 12.2]], [n1 - .5, [1.1, 3.3, 12.3]], [n1 + .8, [.6, 4.4, 12.6]], [m1 - .6, [-.6, 4.2, 12.3]], [m1 + .8, [-1.0, 2.7, 11.6]], [m3, [.9, 2.7, 10.9]], [d3 + .8, [0, 2.2, 9.6]], [b.end + 4, [0, 2.2, 9.2]]]), at: key(t, [[0, [0, 1.65, 0]], [n1 - .5, [0, 1.65, 0]], [m1 - .6, [0, 1.6, 0]], [m1 + .8, [0, 2.15, 0]], [m3, [0, 2.15, 0]], [d3 + .8, [0, 1.75, 0]]]) };
    } };
  },
  // the silent loop behind "What makes Argent different": five pools at work, no words. 9 s, the last second crossfades into the first.
  loop(w) {
    const X = [-3.76, -1.88, 0, 1.88, 3.76], N = [2, 6, 9, 3, 5], Ps = X.map(x => { const p = w.pool(.74); p.position.x = x; return p; }), traf = [];
    X.forEach((x, i) => { for (let j = 0; j < N[i]; j++) { const c = w.coin('arg', .36); c.position.set(x + Math.sin(j * 2.3 + i) * .012, LY - .02 + .096 * j, 0); c.rotation.set(-Math.PI / 2, 0, j * 1.1 + i); } });
    [[2, 1.2], [1, 2.1], [4, 2.9], [2, 3.7], [0, 4.4], [2, 5.2], [1, 6.1], [3, 6.7], [2, 7.3]].forEach(([i, t0], q) => { const l = q % 2 ? 1 : -1, c = w.coin(q % 2 ? 'arg' : 'zkltc', .24); traf.push([c, i, t0, l]); Ps[i].hits.push([.1 * l, .5, t0, .8]); });
    const orbit = Array.from({ length: 42 }, () => w.bead(.05));
    return { len: 9, update(t) {
      Ps.forEach((p, i) => { let g = 0; traf.forEach(([, k, t0]) => { if (k === i && t > t0) g += Math.exp(-(t - t0) * 1.6); }); p.glow = .5 + g * .8; p.sync(t); });
      traf.forEach(([c, i, t0, l]) => { if (t > t0 - .9 && t < t0 + .9) dive(c, t, [X[i] + l * 1.3, 2.3, 2.2, 0], [X[i] + .1 * l, .5], t0, .9), c.m.scale.setScalar(.24 * out((t - t0 + .9) / .3)); else c.visible = false; });
      orbit.forEach((m, i) => { const a = i / 42 * TAU + t / 8 * TAU / 6; m.visible = true; m.position.set(Math.cos(a) * 4.95, .5 + .16 * Math.sin(a * 6), Math.sin(a) * 1.75); });
      const a = t / 8 * TAU; return { pos: [Math.sin(a) * .7, 3.5 + Math.cos(a) * .15, 12.6], at: [0, 1.45, 0] };
    } };
  },
};
