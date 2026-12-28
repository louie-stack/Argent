// "What makes Argent different", round 15: one connected world. A vote in a cold room, an ARG coin that clears it away,
// then a stage that is a coin itself: the pools are its clock, the fees never leave its edge, and the Machine rises from its middle.
import { cl, ease, out, L, TAU, seg, key, THREE } from './world.js';
const V = (a, b, k) => a.map((v, i) => L(v, b[i], k)), glide = k => k * .5 + ease(k) * .5, io = (t, a, b) => glide(cl((t - a) / (b - a)));
const put = (g, x, y, z, rx = 0, ry = 0, rz = 0) => { g.position.set(x, y, z); g.rotation.set(rx, ry, rz); g.visible = true; };
const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const drop = u => { u = cl(u); return u < .72 ? 1 - (u / .72) ** 2 : .07 * Math.sin((u - .72) / .28 * Math.PI) * (1 - u) * 3; };       // 1 -> 0: falls, one small tap, still
const FLAT = -Math.PI / 2;
export function different(w, b, at) {
  const coins = (n, k, r) => Array.from({ length: n }, (_, i) => w.coin(typeof k === 'string' ? k : k[i % k.length], r));
  // a tidy stack: n may be fractional, the last coin is still falling
  const stack = (cs, x, y, z, n, r, fall = 1.3) => cs.forEach((c, j) => { const k = cl(n - j); if (k <= 0) return; put(c, x + (rnd(j + x) - .5) * r * .07, y + r * .13 * (j + .5) + drop(k) * fall, z + (rnd(j * 3 + z) - .5) * r * .07, FLAT, 0, j * 1.1 + x); });
  // ---------- times ----------
  const d1 = b.diff1[0], rew = at('diff1', 'rewards'), votes = at('diff1', 'votes'), land = at('diff1', 'land'), trd = at('diff1', 'trading');
  const d2 = b.diff2[0], gone = at('diff2', 'vote'), foll = at('diff2', 'follows'), d2e = b.diff2[1];
  const h = b.hour1[0], most = at('hour1', 'most'), sends = at('hour1', 'sends'), busy = at('hour1', 'busy'), quiet = at('hour1', 'quiet');
  const n1 = b.native1[0], some = at('native1', 'some'), stay = at('native1', 'stay');
  const m1 = b.machine1[0], hold = at('machine1', 'holding'), nin = at('machine1', 'nineteen'), locked = at('machine1', 'locked');
  const m2 = b.machine2[0], buys = at('machine2', 'buying'), gets = at('machine2', 'gets'), itB = at('machine2', 'buys'), itL = at('machine2', 'locks'), never = at('machine2', 'never');
  const m3 = b.machine3[0], more = at('machine3', 'more', 1), d3 = b.diff3[0], litc = at('diff3', 'litecoin'), END = b.end;

  // ---------- 1. the vote: five pools in a row ----------
  const RX = [-5.4, -2.7, 0, 2.7, 5.4], row = RX.map(() => w.dish(.82)), fillA = RX.map((_, i) => coins(6, i % 2 ? ['usdc', 'zkltc'] : ['zkltc', 'usdc'], .25)), rowS = RX.map((_, i) => coins(i === 3 ? 13 : 2, 'arg', .34));
  const VN = 44, bal = Array.from({ length: VN }, () => w.vote(1.02)), balT = i => i < 3 ? -.35 + i * .3 : .6 + (i - 3) * .095;
  const balAt = i => { const p = i % 7 === 5 ? 1 : i % 9 === 4 ? 4 : i % 11 === 6 ? 0 : 3, a = rnd(i) * TAU, r = p === 3 ? .1 + rnd(i + 9) * .34 : .15; return [RX[p] + Math.cos(a) * r, .3 + (p === 3 ? i * .0125 : .03 + i * .002), Math.sin(a) * r, (rnd(i + 3) - .5) * .5, (rnd(i + 5) - .5) * 2.6]; };
  const T1 = w.letters('Most   votes', 1.25), T2 = w.letters('Most trading', 1.3), T3 = w.letters('No votes.', 1.85), big = w.coin('arg', 1.55);
  const drawRow = (t, blow = 1e9) => {
    row.forEach((d, i) => { put(d, RX[i], 0, 0); const hot = i === 1 ? .55 + .45 * Math.sin(t * 7) : 0; d.ring(i === 1 ? 1 : .0, 1.2 + hot, 0xffffff); });
    fillA.forEach((cs, i) => cs.forEach((c, j) => { if (i === 3 && t > 1.2) return; const a = j * 1.05 + i; put(c, RX[i] + Math.cos(a) * .36, .15 + (j % 3) * .035, Math.sin(a) * .36, FLAT + .08 * Math.sin(j * 2), .05, a); }));
    rowS.forEach((s, i) => stack(s, RX[i] + 1.3, 0, .5, i === 3 ? cl((t - rew + .35) / 1.9) * 13 : i === 1 ? cl((t - rew) / .8) : cl((t - rew + .1) / .9) * (i % 2 ? 1 : 2), .34, 1.5));
    bal.forEach((m, i) => { const [x, y, z, rx, ry] = balAt(i), u = cl((t - balT(i)) / .95), e = 1 - (1 - u) ** 1.6; if (t < balT(i)) return;
      const H = i === 0 ? 3.0 : 3.6; let X = x + (1 - e) * (rnd(i + 20) - .5) * 1.6, Y = y + (1 - e) * H, Z = z + (1 - e) * (rnd(i + 30) - .3) * 1.4, A = FLAT + rx * .16 + (1 - e) * (i % 3 === 2 ? 4.2 : 1.75), C = ry * (i ? 1 : .1) + (1 - e) * .5, B = (1 - e) * .7 * (rnd(i + 8) - .3);
      const s = t - blow - (x + 4) * .055; if (s > 0) { const q = 1 - Math.exp(-s * 1.7); X += q * (3 + rnd(i + 40) * 5); Y += q * (2.4 + rnd(i + 41) * 3.2) - s * s * 1.1; Z += q * (rnd(i + 42) - .35) * 5; A += s * (5 + rnd(i) * 5); B += s * (rnd(i + 1) - .5) * 9; } put(m, X, Y, Z, A, B, C); });
  };
  // trades at the busy pool of the row
  const trA = coins(10, ['zkltc', 'usdc'], .27), tradeRow = (t, from) => trA.forEach((c, i) => { const p = 1.5, u = ((t - from) / p + i / 10), k = u - Math.floor(u); if (t < from - .4) return; const s = i % 2 ? 1 : -1, a = rnd(i + Math.floor(u) * 7); const io_ = i % 2 ? 1 - k : k; put(c, RX[1] + s * (1 - io_) * (1.5 + a), .3 + (1 - io_) * (2.4 + a) - .15 * io_, (1 - io_) * (.6 + a * 1.4), k * 5 + a * 3, a * 4, k * 3); c.m.scale.setScalar(.27 * cl(k * 8) * cl((1 - k) * 8)); });

  // ---------- 2. the stage: six pools round a LitVM coin ----------
  const R = 6.6, S = w.stage(R), PA = i => i / 6 * TAU, FEE = [.92, .3, .62, .14, .8, .42], RD = 4.0, RS = 2.55, dirs = FEE.map((_, i) => [Math.sin(PA(i)), -Math.cos(PA(i))]);
  const pools = FEE.map(() => w.dish(.8)), KP = [['zkltc', 'usdc'], ['usdc', 'litvm'], ['zkltc', 'arg'], ['litvm', 'zkltc'], ['usdc', 'zkltc'], ['arg', 'usdc']], fillB = KP.map(k => coins(6, k, .24)), HS = [13, 3, 8, 1, 11, 5], rs = FEE.map((_, i) => coins(HS[i], 'arg', .36));
  const drawPools = (t, gauge, glow = () => 2.2) => pools.forEach((d, i) => { const [x, z] = dirs[i]; put(d, x * RD, 0, z * RD, 0, -PA(i)); d.ring(gauge(i), glow(i)); fillB[i].forEach((c, j) => { const a = j * 1.05 + i; put(c, x * RD + Math.cos(a) * .35, .15 + (j % 3) * .035, z * RD + Math.sin(a) * .35, FLAT + .08 * Math.sin(j * 2), .05, a); }); });
  const drawStacks = n => rs.forEach((s, i) => stack(s, dirs[i][0] * RS, 0, dirs[i][1] * RS, n(i), .36, 1.5));
  // trades: more of them where the fees are
  const TR = [0, 0, 0, 0, 4, 4, 4, 2, 2, 5, 5, 1, 3, 0, 4, 2, 0, 4], tr = TR.map((p, i) => w.coin(KP[p][i % 2], .25)), trades = (t, amt = 1) => tr.forEach((c, i) => { if (i >= amt * TR.length) return; const p = TR[i], [dx, dz] = dirs[p], per = 1.7 + rnd(i) * .5, u = t / per + rnd(i + 5), k = u - Math.floor(u), e = i % 2 ? 1 - k : k, a = rnd(i + Math.floor(u) * 3), s = (a - .5) * 2.4, q = 1 - e; put(c, dx * RD + (dx * 1.1 - dz * s) * q, .3 + q * (2.3 + a) - q * q * .9, dz * RD + (dz * 1.1 + dx * s) * q, k * 5 + a * 4, a * 5, k * 3); c.m.scale.setScalar(.25 * cl(k * 7) * cl((1 - k) * 7)); });
  const hub = w.dish(.82), feedN = 34, feed = coins(feedN, 'arg', .3);
  const T4 = w.letters('Every hour', 1.65), T5 = w.letters('More', 2.1), T6 = w.letters('Less', 2.1), T7 = w.letters('Fees stay on LitVM', 1.62, { ei: .62 });
  // the clock hand: a blade of light with a soft wake
  const hand = new THREE.Mesh(new THREE.CircleGeometry(4.95, 90, 0, 1.15), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { o: { value: 1 } }, vertexShader: 'varying vec2 p; void main(){p=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float o; varying vec2 p; void main(){ float a=atan(p.y,p.x)/1.15, r=length(p); float w=pow(1.-a,3.)*.34, e=1.-smoothstep(.0,.012,a*r/4.95*1.2); float f=smoothstep(.8,1.3,r)*(1.-smoothstep(4.7,4.95,r)); gl_FragColor=vec4(vec3(.30,.42,1.)*w*f*o+vec3(.8,.87,1.)*e*f*1.6*o,1.); }' })); hand.rotation.x = FLAT; hand.position.y = .02; hand.renderOrder = 4; w.scene.add(hand);
  // fees: they lift out of the pools, head for the edge, and curve back in
  const FN = 42, fees = coins(FN, ['usdc', 'zkltc'], .2), feeP = (i, u) => { const p = i % 6, a0 = PA(p) - Math.PI / 2, sw = (i % 2 ? 1 : -1) * (1.05 + rnd(i) * .1), k = cl(u), a = a0 + sw * ease(k), r = RD + Math.sin(k * Math.PI) * (1.55 + rnd(i + 2) * .45); return [Math.cos(a) * r, .3 + Math.sin(k * Math.PI) * (1.0 + rnd(i + 4) * 1.1), Math.sin(a) * r]; };
  const drawFees = (t, t0, rate = .16) => fees.forEach((c, i) => { const s = t - t0 - i * rate, per = FN * rate, u = s < 0 ? -1 : (s % per) / 2.3; if (u < 0 || u > 1) return; const [x, y, z] = feeP(i, u); put(c, x, y, z, u * 6, i + u * 4, u * 2); c.m.scale.setScalar(.2 * cl(u * 9) * cl((1 - u) * 9)); });

  // ---------- 3. the Machine: a drum, three posts, and a ring that comes down and locks ----------
  const M = new THREE.Group(); w.scene.add(M); const lathe = (p, m) => { const o = new THREE.Mesh(new THREE.LatheGeometry(p.map(q => new THREE.Vector2(...q)), 180), m); o.castShadow = o.receiveShadow = true; return o; };
  const steel = new THREE.MeshPhysicalMaterial({ color: 0x9ba4b3, metalness: 1, roughness: .26, clearcoat: .4 }), dark = new THREE.MeshPhysicalMaterial({ color: 0x2a313d, metalness: .9, roughness: .38 }), cer = w.ceramic.clone(); cer.side = THREE.DoubleSide;
  M.add(lathe([[0, 0], [1.22, 0], [1.26, .04], [1.26, .3], [1.22, .34], [1.0, .34], [.98, .3], [0, .3]], cer)); const blue = w.glow(), bl = new THREE.Mesh(new THREE.TorusGeometry(1.262, .016, 12, 200), blue); bl.rotation.x = Math.PI / 2; bl.position.y = .17; M.add(bl);
  const posts = [0, 1, 2].map(i => { const a = i / 3 * TAU + .52, p = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, 1, 32), steel); p.castShadow = true; p.position.set(Math.cos(a) * 1.06, 0, Math.sin(a) * 1.06); M.add(p); return p; });
  const cap = lathe([[.86, 0], [1.16, 0], [1.2, .03], [1.2, .17], [1.16, .2], [.86, .2], [.83, .17], [.83, .03], [.86, 0]], cer); M.add(cap);
  const ringL = w.collar(1.14), tower = coins(60, 'arg', .74), TY = .3, CH = .74 * .13;
  // n coins high, the lock at height ly (coins), twist 0..1 = open..locked, lift = how far the whole thing has risen
  const machine = (t, n, o = {}) => { const Hh = o.h || 4.4, y0 = o.y || 0; M.visible = true; M.position.set(0, y0, 0); posts.forEach(p => { p.scale.y = Hh; p.position.y = .3 + Hh / 2; }); cap.position.y = .3 + Hh; blue.color.setRGB(.16, .26, 1).multiplyScalar(o.glow || 1.8);
    tower.forEach((c, j) => { const k = cl(n - j); if (k <= 0) return; put(c, 0, y0 + TY + CH * (j + .5) + (o.fall === undefined ? 1.2 : o.fall) * drop(k), 0, FLAT, 0, j * .37); c.m.scale.set(.74, .74, .74 * .86); c.position.x += (rnd(j) - .5) * .03; c.position.z += (rnd(j + 50) - .5) * .03; });
    if (o.ly !== undefined) { put(ringL, 0, y0 + TY + CH * o.ly + .06, 0, FLAT, 0, (1 - (o.twist || 0)) * 1.05); ringL.keys.forEach((m, i) => { m.emissiveIntensity = 3 * cl((o.twist || 0) * 7 - i); }); } };
  // 100 coins, 19 of them the Machine's
  const G100 = coins(100, 'arg', .4), is19 = i => { const x = i % 10, y = Math.floor(i / 10); return (x > 2 && x < 7 && y > 2 && y < 7) || (y === 7 && x > 2 && x < 6); }, N19 = G100.map((_, i) => i).filter(is19), T8 = w.letters('19% of all ARG', 2.15), T9 = w.letters('Never sells.', 1.4), T10 = w.letters('The Argent Machine', 1.3, { ei: .55 });
  // the gate: dollars go in, ARG comes out
  const gate = w.collar(1.35), inC = coins(9, 'zkltc', .52), outC = coins(9, 'arg', .52), GS = 1.95;
  const gateRun = (t, v = 2.6, ry = 0) => { for (let i = 0; i < 9; i++) { const span = 9 * GS, x = ((i * GS + t * v) % span + span) % span - span / 2, c = x < 0 ? inC[i] : outC[i], _ = 0; put(c, x, 1.55 + Math.sin(t * 2 + i) * .02, 0, 0, ry + (Math.abs(x) < 1.1 ? (x / 1.1) * 1.57 + (x < 0 ? 1.57 : -1.57) : 0) , 0); } };
  // everything home: streams from the pools to the top of the tower
  const SN = 48, str = coins(SN, ['usdc', 'zkltc'], .2), streams = (t, top, t0) => str.forEach((c, i) => { const p = i % 6, u0 = (t - t0) / 1.5 + rnd(i) * 1.2 - .2 - i / SN * .6; if (u0 < 0) return; const k = u0 % 1, [dx, dz] = dirs[p], sw = k * 1.5, a = PA(p) - Math.PI / 2 + sw, r = RD * (1 - k ** 1.6) + .02; put(c, Math.cos(a) * r, L(.35, top, ease(k)) + Math.sin(k * Math.PI) * .9, Math.sin(a) * r, k * 7, i, k * 4); c.m.scale.setScalar(.2 * cl(k * 8) * cl((1 - k) * 8)); });
  const hero = w.coin('arg', 1.42), wordm = w.letters('Argent', 1.9), tag = w.letters('Litecoin, with a market of its own.', .52, { ls: -.022, ei: .5, d: .05 });

  // shared state of the tower through the closing shots
  const twr = t => 19 + Math.max(0, t - m3 + .2) * 4.6;
  const shots = [
    // A. votes fall like snow on a pool nobody is using
    { a: 0, look: 'cold', go(t, l) { drawRow(t); const k = io(t, 0, rew + .1); return { pos: V([4.15, 2.75, 3.1], [5.0, 1.35, 5.4], k), at: V([2.75, 1.75, 0], [3.2, .62, .1], k), fov: 31, lens: .05 }; } },
    // B. the rewards stack up beside it; then across to the pool that is actually busy
    { a: rew - .1, look: 'cold', go(t, l) { drawRow(t); tradeRow(t, 0); T1.position.set(2.56, .12, -2.7); T1.rise(t, rew + .1, land + .15); T2.position.set(-2.1, .12, -2.7); T2.rise(t, trd - .55);
        const k = ease((t - land + .15) / (trd - land + .25)), p = V([3.0, 1.1, 5.1], [3.45, 1.25, 6.2], io(t, rew - .1, land)), q = V([-2.3, 1.15, 6.1], [-2.0, 1.0, 5.3], io(t, trd, d2)); return { pos: V(p, q, k), at: V([3.35, 1.1, 0], [-2.05, 1.1, 0], k), roll: Math.sin(k * Math.PI) * .035, fov: 32, lens: .05 }; } },
    // C. an ARG coin rolls through and clears the votes off the floor
    { a: d2 - .12, look: 'cold', go(t, l) { const x0 = -10.5, x = x0 + 15.4 * (1 - Math.pow(1 - cl((t - d2 + .15) / (gone - d2 + .5)), 1.7)) , z = 1.95; drawRow(t, d2 + .22); tradeRow(t, 0); T3.position.set(-1.75, 0, -2.2); T3.rise(t, gone - .7); const e = Math.pow(cl((t - foll + .8) / .7), 2.6); put(big, L(x, 2.3, e), L(1.55, 1.75, e), L(z, 8.6, e), 0, -.12 - e * .1, -(x - x0) / 1.55); return { pos: V([-2.2, 1.35, 9.2], [1.0, 1.7, 10.4], io(t, d2, foll)), at: V([-1.6, 1.35, 0], [.55, 1.62, 0], io(t, d2, foll)), fov: 32, lens: .05 }; } },
    // D. through the metal into the stage, on the tail of a coin on its way to a trade
    { a: foll - .1, look: 'deep', go(t, l) { const T = d2e + .32, k = cl((t - foll + .1) / (T - foll + .1)), c = tr[0], A = [-7.4, 5.4, 9.0], B = [0, .34, -RD]; const P = u => { const e = u; return [L(A[0], B[0], e) + Math.sin(e * Math.PI) * 1.5, L(A[1], B[1], e * e * .5 + e * .5) + Math.sin(e * Math.PI) * .7, L(A[2], B[2], e)]; }; S.visible = true; drawPools(t, i => FEE[i], i => 1.6); trades(t, 1); drawStacks(() => 1); put(hub, 0, 0, 0); hub.ring(1, 1.6); const p = P(k); put(c, ...p, k * 9, .5 + k * 2, .3); c.m.scale.setScalar(.36 * (1 - .3 * k)); const q = P(Math.max(-.12, k - .17)); return { pos: [q[0] + .5 * (1 - k), q[1] + L(.32, 1.5, ease(k)), q[2] + L(.8, 2.4, ease(k))], at: V([p[0], p[1], p[2]], [0, .5, -RD], ease(k) * .7), roll: L(-.22, 0, ease(k)), fov: 40, lens: .03, floor: false }; } },
    // E. from above: the pools are a clock
    { a: h - .1, look: 'deep', go(t, l) { S.visible = true; const t0 = h - .05, t1 = sends - .1, a = ease((t - t0) / (t1 - t0)) * .35 * TAU * 0 + io(t, t0, t1) * TAU; hand.visible = true; hand.rotation.z = -a + Math.PI / 2; hand.material.uniforms.o.value = cl((t1 + .1 - t) / .3); drawPools(t, i => FEE[i] * ease((a - PA(i) + .02) / .75), i => 1.4 + 3.2 * Math.exp(-Math.max(0, a - PA(i)) * 1.6) * (a > PA(i) ? 1 : 0)); trades(t, 1); T4.rotation.x = FLAT; T4.position.set(0, .012, .5); T4.ms.forEach((m, i) => { const k = out((t - h - .02 - i * .03) / .5), z = ease((t - sends + .5 - i * .01) / .35); m.position.y = 0; m.position.z = -.14 + (k - z) * .16; m.visible = k - z > .02; }); T4.visible = true;
        return { pos: V([0, 19.6, .4], [0, 16.4, .2], io(t, h, sends)), at: [0, 0, 0], top: 1, roll: L(-.12, .02, io(t, h, sends)), fov: 38, lens: .05, floor: false }; } },
    // F. ARG pours out of the middle to the busy ones
    { a: sends - .08, look: 'deep', go(t, l) { S.visible = true; const g = io(t, sends, busy); drawPools(t, i => FEE[i], i => 1.4 + 2 * FEE[i] * ease(l)); trades(t, 1); put(hub, 0, 0, 0); hub.ring(1, 3.4); let n = 0; const tot = HS.reduce((a, v) => a + v, 0), land_ = HS.map(() => 0); feed.forEach((c, i) => { let q = (i * 7 + 3) % tot, p = 0; while (q >= HS[p]) { q -= HS[p]; p++; } const s = (t - sends - i * .045) / .75; if (s <= 0 || s >= 1) return; const [dx, dz] = dirs[p]; put(c, dx * RS * s, .3 + Math.sin(s * Math.PI) * 2.5 + s * .3, dz * RS * s, s * 6.5, i, s * 2); }); drawStacks(i => HS[i] * ease((l - .45) / 1.5)); return { pos: V([5.2, 7.6, 9.2], [-3.2, 2.7, 9.0], g), at: V([0, 0, 0], [0, .55, -.3], g), roll: L(.1, 0, g), fov: 35, lens: .06, floor: false }; } },
    // G. one busy, one quiet: a single swing between the two
    { a: busy - .12, look: 'deep', go(t, l) { S.visible = true; drawPools(t, i => FEE[i], i => i === 0 ? 3.2 : 1.2); trades(t, 1); const k = ease((t - quiet + .42) / .62), A = PA(0), Bq = PA(3), an = L(A, Bq, k); drawStacks(i => i === 0 ? 6 + 7 * cl((t - busy) / 1.0) : i === 3 ? 1 : HS[i]); const f = (G, a, t0) => { G.position.set(Math.sin(a) * 5.7, 0, -Math.cos(a) * 5.7); G.rotation.y = -a; G.rise(t, t0); }; f(T5, A, busy - .02); f(T6, Bq, quiet - .1); const d = L(1.75, 1.35, Math.sin(k * Math.PI)); return { pos: [-Math.sin(an) * d + Math.cos(an) * .35, 1.62, Math.cos(an) * d + Math.sin(an) * .35], at: [Math.sin(an) * 4, .92 - .1 * k, -Math.cos(an) * 4], fov: L(43, 39, cl(l / 3)), lens: .04, floor: false }; } },
    // H. fees head for the edge and turn back; the camera pulls out until the whole coin shows
    { a: n1 - .15, look: 'deep', go(t, l) { S.visible = true; S.relief(seg(t, some, stay + .7)); drawPools(t, i => FEE[i], () => 2.2); drawFees(t, n1 - 1.6, .12); drawStacks(i => HS[i]); T7.position.set(0, .1, -5.6); T7.rise(t, stay - .5, 1e9, .02); const k = io(t, n1 - .5, stay + .1), z = cl((t - stay) / 2.4); return { pos: V(V([7.7, .95, 3.4], [2.6, 5.8, 13.4], k), [.6, 4.7, 11.5], z), at: V(V([4.9, .62, -.4], [0, .85, -.4], k), [0, .95, -.5], z), roll: L(-.07, 0, k), fov: 36, lens: .06, floor: false }; } },
    // I. the Machine comes up through the middle of the coin
    { a: m1 - .15, look: 'deep', go(t, l) { S.visible = true; S.relief(1); drawPools(t, i => FEE[i], () => 1.8); drawStacks(i => HS[i]); trades(t, 1); const k = out((t - m1 + .1) / 1.5), e = io(t, m1 - .1, hold + .3); machine(t, 0, { y: L(-4.2, 0, k), glow: 3, h: 3.2 }); T10.position.set(-5.2, .35, -4.4); T10.rise(t, m1 + .35, 1e9, .02); return { pos: V([-5.2, 2.0, 11.6], [-3.2, 3.2, 12.2], e), at: V([-2.6, 1.3, 0], [-2.7, 1.3, 0], e), fov: 36, lens: .05, floor: false }; } },
    // J. a hundred coins, nineteen of them set aside
    { a: hold - .15, look: 'deep', go(t, l) { const up = nin - .05; G100.forEach((c, i) => { const x = (i % 10 - 4.5) * .92, z = (Math.floor(i / 10) - 4.5) * .92 + .6; let y = .05; if (is19(i)) { const j = N19.indexOf(i), k = out((t - up - j * .022) / .7); y += k * .95 + Math.sin(t * 1.8 + j) * .02 * k; } else { const q = ease((t - up) / .8); c.m.material.forEach(m => m.color.setScalar(L(.8, .16, q))); y -= .04 * q; } put(c, x, y, z, FLAT, 0, 0); }); T8.position.set(0, 0, -4.9); T8.rise(t, hold - .05, 1e9, .035); const k = io(t, hold, locked); return { pos: V([-1.4, 5.9, 11.2], [.7, 4.3, 12.6], k), at: V([-.2, .5, .1], [0, 1.0, -.8], k), roll: L(.06, 0, k), fov: 34, lens: .06 }; } },
    // K. locked from day one
    { a: locked - .3, look: 'deep', go(t, l) { const tw = ease((t - locked - .08) / .5), dr = drop((t - locked + .28) / .5); machine(t, 19, { ly: 19 + dr * 22, twist: tw, h: 4.4, glow: 1.4 + tw * 1.6 }); const k = io(t, locked - .3, m2); return { pos: V([3.1, 4.3, 3.2], [1.2, 2.5, 5.2], k), at: V([0, 1.75, 0], [0, 1.85, 0], k), fov: 36, lens: .045 }; } },
    // L. dollars in, ARG out
    { a: m2 - .12, look: 'deep', go(t, l) { put(gate, 0, 1.55, 0, 0, Math.PI / 2, 0); gate.keys.forEach(m => { m.emissiveIntensity = 2.6; }); gateRun(t, 2.7); const k = io(t, m2 - .1, gets); return { pos: V([-5.4, 1.75, 4.5], [3.7, 1.95, 5.6], k), at: V([-2.0, 1.5, 0], [1.5, 1.45, 0], k), fov: 36, lens: .05 }; } },
    // M. down onto the pile, and the lock follows
    { a: gets - .2, look: 'deep', go(t, l) { const n = 19 + cl((t - gets + .3) / 1.0) * 7, lk = gets + .3, dr = drop((t - lk) / .4); machine(t, n, { ly: t < lk ? 45 : 26 + dr * 20, twist: ease((t - lk - .3) / .4), fall: 2.2 }); const k = io(t, gets - .2, itB); return { pos: V([-3.6, 1.1, 5.4], [-2.4, 2.5, 5.0], k), at: V([0, 2.3, 0], [0, 2.25, 0], k), fov: 38, lens: .045 }; } },
    // N. it buys
    { a: itB - .28, look: 'deep', go(t, l) { put(gate, 0, 1.55, 0, 0, Math.PI / 2, 0); gate.keys.forEach(m => { m.emissiveIntensity = 3.2; }); gateRun(t * 1.25 + .3, 2.7, .75); return { pos: V([4.3, 1.9, 2.2], [3.5, 1.75, 1.75], cl(l / 1.0)), at: [.1, 1.55, 0], fov: 40, lens: .06 }; } },
    // O. it locks
    { a: itL - .28, look: 'deep', go(t, l) { const tw = ease((t - itL + .12) / .42); machine(t, 26, { ly: 26, twist: tw, glow: 1.6, h: 5.6 }); return { pos: V([.9, 5.0, 2.7], [.55, 4.75, 2.4], cl(l / 1.0)), at: [0, 2.8, .05], roll: L(-.18, -.08, cl(l)), fov: 40, lens: .05 }; } },
    // P. and it never sells
    { a: never - .32, look: 'deep', go(t, l) { machine(t, 26, { ly: 26, twist: 1, glow: 2.4 }); T9.position.set(-4.72, .05, -.2); T9.rise(t, never - .3); const k = io(t, never - .3, m3 + .1); return { pos: V([-4.4, .8, 9.6], [-2.9, 1.0, 10.8], k), at: V([-3.0, 1.85, 0], [-3.1, 1.8, 0], k), fov: 34, lens: .06 }; } },
    // Q. all of it at once: trading, fees coming home, the tower climbing
    { a: m3 - .2, look: 'deep', go(t, l) { S.visible = true; S.relief(1); const n = twr(t), top = TY + CH * Math.min(58, n) + .4; drawPools(t, i => FEE[i], () => 2.6); drawStacks(i => HS[i]); trades(t, 1); streams(t, top, m3 - 1.6); machine(t, n, { h: 5.6, fall: 1, glow: 2.8 }); const u = cl((t - m3 + .2) / (d3 - m3 + .1)), a = L(-.75, .42, glide(u)), r = L(12.6, 11.2, u); return { pos: [Math.sin(a) * r, L(2.4, 7.2, glide(u)), Math.cos(a) * r], at: [0, L(1.7, 2.15, u), 0], fov: 37, lens: .06, floor: false }; } },
    // R. the last coin turns to face us and becomes the name
    { a: d3 - .14, look: 'deep', go(t, l) { const e = ease((t - litc + .55) / .95), k = 1 - Math.pow(1 - cl(l / 1.25), 3), sw = -TAU * ease((t - m3 - 7.0) / 1.5) + Math.sin(cl((t - m3 - 8.5) / 3) * Math.PI) * .12; put(hero, L(0, -3.28, e), L(1.75, 2.12, e), 0, L(-1.25, 0, k), L(-2.6, .1, k) + sw, 0); hero.m.scale.setScalar(L(1.42, 1.06, e)); wordm.position.set(1.32, 1.52, -.1); wordm.ms.forEach((m, i) => { const q = 1 - Math.pow(1 - cl((t - litc + .3 - i * .045) / .75), 4); m.position.y = 0; m.position.z = -(1 - q) * 1.2; m.rotation.y = (1 - q) * 1.35; m.scale.setScalar(Math.max(.001, q)); m.visible = q > .01; }); wordm.visible = t > litc - .3; tag.position.set(0, .42, .5); tag.rise(t, litc + .12, 1e9, .012); return { pos: V([0, 1.9, 7.2], [0, 1.62, 11.4], e * .92 + cl((t - litc) / 4) * .08), at: V([0, 1.75, 0], [0, 1.5, 0], e), fov: 34, lens: .045, floor: false }; } },
  ];
  return { shots: shots.map(s => ({ ...s, go(...a) { M.visible = hand.visible = false; S.relief(0); return s.go(...a); } })), cards: [], at: { hour: h - .3, native: n1 - .3, machine: m1 - .3 } };
}
