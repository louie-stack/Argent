// The struck coins, drawn in one fixed overlay.
// 1. The travelling ARG coin: floats in the hero, falls out of the liquid, lands on the waterline between the two supplies,
//    skips across Litecoin, LitVM and Argent, and drops in once more at the end of the page.
// 2. The token family (LTC, zkLTC, ARG, veARG, LITVM): one coin per [data-tok] anchor, turning as the row slides sideways.
import * as THREE from '../vendor/three.module.min.js';

export function initCoin3d(canvas) {
  const $ = s => document.querySelector(s);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(innerWidth < 760 ? Math.min(devicePixelRatio, 2) : 2);   // 2x even on ordinary screens: the fine relief stays smooth
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene();

  // slate room, softboxes: silver reads as silver, not black
  const pmrem = new THREE.PMREMGenerator(renderer), studio = new THREE.Scene(); studio.background = new THREE.Color('#4b525e');
  const box = (w, h, x, y, z, ry, rx, I, col = 0xffffff) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(I), side: THREE.DoubleSide })); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); studio.add(m); };
  box(30, 12, 0, 9, 1, 0, Math.PI / 2, 1.6); box(30, 10, 0, 4, -9, 0, 0, .4);
  box(4, 14, -9, 1, 2, Math.PI / 2, 0, 2.4); box(2.4, 12, 9, 0, -1, -Math.PI / 2, 0, 1.8, 0xdfe8ff);
  box(16, 3, 0, -1, 9, Math.PI, 0, 1.2); box(20, 6, 0, 4.2, 10, Math.PI, 0, .3); box(11, 1.3, -2, 2.6, 9.6, Math.PI, .0, 1.5); box(9, .8, 3, 5.2, 9.4, Math.PI, 0, 1.1); box(14, 1.6, 0, -4.6, 9.4, Math.PI, 0, .55); box(3, 3, 6, 6, -8, 0, 0, 1.2, 0x9fb4ff);
  scene.environment = pmrem.fromScene(studio, 0.02).texture;
  const key = new THREE.DirectionalLight(0xffffff, 1.3); key.position.set(-5, 8, 10); scene.add(key);

  const tl = new THREE.TextureLoader();
  const prep = (t, rot) => { t.colorSpace = THREE.NoColorSpace; t.flipY = false; t.anisotropy = 12; t.center.set(.5, .5); t.rotation = rot; return t; };
  const F = u => prep(tl.load(u), -Math.PI / 2), B = u => prep(tl.load(u), Math.PI / 2);
  const argF = [F('img/coin_n.webp'), F('img/coin_r.webp')], argB = [B('img/coin_back_n.webp'), B('img/coin_back_r.webp')];
  const eN = tl.load('img/edge_n.png'); eN.colorSpace = THREE.NoColorSpace; eN.wrapS = THREE.RepeatWrapping;
  const geo = new THREE.CylinderGeometry(1, 1, 0.13, 160, 1); geo.rotateX(Math.PI / 2);
  // the caps are flat, but shaded as if very slightly domed: a straight-on coin still gets a sweep of light
  { const n = geo.attributes.normal, q = geo.attributes.position; for (let i = 0; i < n.count; i++) if (Math.abs(n.getZ(i)) > .9) { const v = new THREE.Vector3(q.getX(i) * .15, q.getY(i) * .15, Math.sign(n.getZ(i))).normalize(); n.setXYZ(i, v.x, v.y, v.z); } }
  const SILVER = 0xe6e9ee, AZURE = 0x3e60ff;
  const side = c => new THREE.MeshPhysicalMaterial({ color: c, metalness: 1, roughness: .2, normalMap: eN });
  const face = ([n, r], c) => new THREE.MeshPhysicalMaterial({ color: c, metalness: 1, roughness: 1, roughnessMap: r, normalMap: n, normalScale: new THREE.Vector2(1.25, 1.25), clearcoat: .4, clearcoatRoughness: .15 });
  // cylinder groups: 0 side, 1 the cap that faces the camera, 2 the back
  const mk = (f, b, c = SILVER) => new THREE.Mesh(geo, [side(c), face(f, c), face(b, c)]);

  const coin = mk(argF, argB); coin.visible = false; scene.add(coin);

  // ---- token family (built when the section comes near, so the first load stays light) ----
  const toks = [...document.querySelectorAll('[data-tok]')].map(el => ({ el, k: el.dataset.tok, g: null }));
  function mintTokens() {
    if (mintTokens.done) return; mintTokens.done = true;
    for (const t of toks) {
      const g = new THREE.Group(); g.visible = false;
      if (t.k === 'arg') g.add(mk(argF, argB));
      else if (t.k === 'vearg') {
        // the ARG coin, held: a white ceramic collar and six keys, one for each month of the lock
        const c = mk(argF, argB); c.scale.setScalar(.72); g.add(c);
        const pts = [[.75, -.1], [.75, .1], [.78, .13], [.95, .13], [1, .08], [1, -.08], [.95, -.13], [.78, -.13], [.75, -.1]].map(p => new THREE.Vector2(...p));
        const ring = new THREE.LatheGeometry(pts, 160); ring.rotateX(Math.PI / 2);
        g.add(new THREE.Mesh(ring, new THREE.MeshPhysicalMaterial({ color: 0xdfe3ea, roughness: .34, clearcoat: .5, clearcoatRoughness: .2 })));
        t.keys = [];
        for (let i = 0; i < 6; i++) {
          const a = new THREE.TorusGeometry(.87, .026, 14, 48, Math.PI / 3 - .16);
          const m = new THREE.MeshStandardMaterial({ color: 0x9aa3b2, metalness: .8, roughness: .3, emissive: 0x3a5cff, emissiveIntensity: 0 });
          const k = new THREE.Mesh(a, m); k.position.z = .13; k.rotation.z = Math.PI / 2 - (i + 1) * Math.PI / 3 + .08; g.add(k); t.keys.push(m);
        }
      } else {
        const tx = [F(`img/tok_${t.k}_n.webp`), F(`img/tok_${t.k}_r.webp`)];
        g.add(mk(tx, tx, t.k === 'zkltc' ? AZURE : SILVER));
      }
      t.g = g; scene.add(g);
    }
    for (const k of ['give', 'get']) {
      const f = k === 'give' ? 'zkltc' : 'usdc', from = toks.find(o => o.k === f), tx = from ? null : [F(`img/tok_${f}_n.webp`), F(`img/tok_${f}_r.webp`)];
      const g = new THREE.Group(), m = from ? new THREE.Mesh(geo, from.g.children[0].material.map(q => q.clone())) : mk(tx, tx);
      m.material.forEach(q => { q.transparent = true; }); g.add(m); g.visible = false; scene.add(g); pool[k] = g;
    }
  }
  // the practice pool: press Swap and the coin you give dives in, the coin you get comes up
  const poolEl = $('[data-pool]'), pool = { give: null, get: null, amt: .1, t0: -1, up: false, live: false, ready: 1, full: true, a: .1, r: 1, hit: 0 };
  addEventListener('argent:swap', ({ detail: { k, v } }) => {
    if (k === 'amount') { if (v >= 0) pool.amt = v; pool.full = v >= 0; if (pool.t0 >= 0 && pool.live) { pool.live = false; pool.up = true; pool.t0 = -1; pool.ready = 0; } }
    else if (k === 'swap') { pool.t0 = t; pool.live = true; pool.hit = 0; }
    else { pool.t0 = -1; pool.live = false; pool.up = false; pool.ready = 0; }
  });
  function swapCoins() {
    if (!pool.give) return;
    const r = poolEl.getBoundingClientRect(), vis = r.bottom > -60 && r.top < vh + 60; pool.give.visible = pool.get.visible = vis; if (!vis) return;
    const line = r.top + r.height * .76, R = Math.min(r.height * .33, r.width * .18), gx = r.left + r.width * (vw < 760 ? .27 : .22), ox = r.left + r.width * (vw < 760 ? .73 : .62);
    pool.a += (pool.amt - pool.a) * .12; pool.ready += (1 - pool.ready) * .07; pool.r += ((pool.up ? 1 : 0) - pool.r) * .06;
    const fade = (g, a) => { g.children[0].material.forEach(q => { q.opacity = a; }); g.visible = a > .01; };
    const s = still ? 9 : pool.live ? t - pool.t0 : -1, size = R * (.8 + .2 * pool.a), rest = line - R * 1.24 + Math.sin(t * 1.1) * 5, deep = line + R * .42;
    // give
    if (s >= 0) {
      const k = cl(s / .62), y = k < 1 ? rest - Math.sin(Math.PI * Math.min(1, k * 1.25)) * R * .3 + (line - rest) * k * k * k : L(line, deep + R * .8, 1 - Math.pow(1 - cl((s - .62) / .9), 3));
      put(pool.give, gx + (ox - gx) * .16 * ss(k), y, size); pool.give.rotation.set(-k * k * 2.2 - .1, .35 + k * .5, k * .5); fade(pool.give, k < 1 ? 1 : 1 - ss((s - .62) / .8));
      if (k > .92 && pool.hit < 1) { pool.hit = 1; splash('swap', gx + (ox - gx) * .16, 15); }
    } else {
      const e = pool.ready; put(pool.give, gx, rest - (1 - e) * R * .35, size); pool.give.rotation.set(-.08 + my * .22 - (1 - e) * .8, .3 + mx * .35 + Math.sin(t * .5) * .12 + pool.a * .8, -.05); fade(pool.give, pool.full ? ss(e * 1.15) : 0);
    }
    // get: waits half under the surface, then comes up and floats
    const wait = line + R * .5 + Math.sin(t * .9 + 1) * 3, top = line - R * .66 + Math.sin(t * 1.2 + 1) * 4;
    let u = pool.up ? 1 : Math.max(0, pool.r < .02 ? 0 : pool.r), spin = 0, y;
    if (s >= 0) { const dip = pool.up ? Math.sin(Math.PI * cl((s - .3) / .6)) * .8 : 0, k = cl((s - .78) / 1.05), o = 1 - Math.pow(1 - k, 3) * Math.cos(k * 5.2); u = pool.up ? 1 - dip : o; spin = (1 - Math.pow(1 - k, 3)) * TAU; if (k > .12 && pool.hit < 2) { pool.hit = 2; splash('swap', ox, -13); } }
    y = L(wait, top, u); put(pool.get, ox, y, R); pool.get.rotation.set(-.1 - (1 - u) * .35 + my * .22, -.28 + mx * .35 + Math.sin(t * .45) * .12 + spin, .05); fade(pool.get, 1);
  }
  // prepared in quiet moments after load, one texture a frame, so nothing hitches when the row arrives
  const tokSec = $('#tokens'), warm = [], dry = []; let warmed = false;
  async function prewarm() {
    if (warmed) return; warmed = true; mintTokens(); const seen = new Set();
    scene.traverse(o => [].concat(o.material || []).forEach(m => ['normalMap', 'roughnessMap'].forEach(k => m[k] && seen.add(m[k]))));
    warm.push(...seen); toks.forEach(o => { o.g.visible = true; }); pool.give.visible = pool.get.visible = true; coin.visible = true; try { await renderer.compileAsync(scene, camera); } catch (e) {} toks.forEach(o => { o.g.visible = false; }); dry.push(...toks.map(o => o.g), pool.give, pool.get);
  }
  if (tokSec) { setTimeout(() => (window.requestIdleCallback || setTimeout)(prewarm), 2600); new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { prewarm(); o.disconnect(); } }, { rootMargin: '150% 0px' }).observe(tokSec); }

  const camera = new THREE.PerspectiveCamera(18, 1, .1, 100), D = 40; camera.position.set(0, 0, D);
  let vw = 1, vh = 1, wpp = 1;
  const size = () => { vw = canvas.clientWidth; vh = canvas.clientHeight; renderer.setSize(vw, vh, false); camera.aspect = vw / vh; camera.updateProjectionMatrix(); wpp = 2 * Math.tan(THREE.MathUtils.degToRad(9)) * D / vh; };
  size(); addEventListener('resize', size);

  let mx = 0, my = 0, tx = 0, ty = 0;
  addEventListener('pointermove', e => { tx = e.clientX / vw - .5; ty = e.clientY / vh - .5; }, { passive: true });
  const cl = x => x < 0 ? 0 : x > 1 ? 1 : x, ss = x => { x = cl(x); return x * x * (3 - 2 * x); }, L = (a, b, k) => a + (b - a) * k;
  const put = (o, x, y, r) => { o.position.set((x - vw / 2) * wpp, (vh / 2 - y) * wpp, 0); o.scale.setScalar(r * wpp); };

  const A = { hero: $('[data-coin=hero]'), supply: $('[data-coin=supply]'), skip: $('[data-coin=skip]'), end: $('[data-coin=end]') };
  const story = $('#story'), head = $('#story .h2'), stops = [...document.querySelectorAll('#chain li')];
  let t = 0, last = performance.now(), landed = null, station = -1, endIn = false;
  const splash = (name, x, v) => window.__water && window.__water[name] && window.__water[name].hit(x, v);
  const TAU = Math.PI * 2, CLIP = [new THREE.Plane(new THREE.Vector3(0, 1, 0), 1e3)];
  renderer.clippingPlanes = CLIP;
  let born = 0, turn = 0, since = 0;

  // where the skipping coin is for a pin progress p: rests on a station, then arcs to the next
  const HOPS = [[.12, .4], [.5, .78]];
  function skipAt(p) {
    let i = 0, u = 0; for (const [a, b] of HOPS) { if (p >= b) i++; else { u = cl((p - a) / (b - a)); break; } }
    return { i, u };
  }

  function travel() {
    const hr = A.hero.getBoundingClientRect(), sr = A.supply.getBoundingClientRect(), kr = A.skip.getBoundingClientRect(), er = A.end.getBoundingClientRect(), st = story.getBoundingClientRect();
    const y0 = scrollY, small = vw < 760;
    const sink = .16;                                       // how much of the coin sits below the waterline
    const R1 = sr.height / 2, supY = sr.top + sr.height / 2, supX = sr.left + sr.width / 2;
    const R2 = small ? 44 : Math.min(64, vh * .072), line = kr.top + kr.height;
    const sx = i => { const n = 3, r = stops[i].getBoundingClientRect(); return small ? vw * (i * 2 + 1) / (n * 2) : r.left + Math.min(r.width * .5, stops[i].firstElementChild.offsetHeight * .5 - 14); };

    // end of page
    CLIP[0].constant = 1e3;   // parked: clips nothing
    if (er.top < vh * 1.1) {
      // surfaces out of the blue: hidden below the line (where the liquid is opaque), then floats
      const R = er.height / 2, x = er.left + er.width / 2, y = er.top + er.height / 2, surf = er.top + er.height * .84;
      const k = cl((vh * 1.02 - surf) / (vh * .4)), f = 1 - Math.pow(1 - k, 3);
      CLIP[0].constant = -(vh / 2 - (surf + 52)) * wpp;
      coin.visible = k > 0; put(coin, x, L(surf + R * 1.1, y, f) + Math.sin(t * 1.1) * 4 * f, R);
      coin.rotation.set((1 - f) * 1.1 + my * .25 - .06, mx * .45 + Math.sin(t * .5) * .16 + (1 - f) * -2.4, (1 - f) * .5);
      if (k > .1 && !endIn) { endIn = true; splash('end', x, -13); } else if (k <= 0) endIn = false;
      return;
    }
    // the skip: from just before the pin until the section has gone
    if (st.top < vh * .32) {
      if (st.bottom < -100) { coin.visible = false; return; }
      const into = 1 - cl(st.top / (vh * .32)), p = cl(-st.top / Math.max(1, st.height - vh)), { i, u } = skipAt(p);
      const rest = line - R2 * (1 - sink * 2), room = Math.max(46, Math.min(150, rest - R2 - head.getBoundingClientRect().bottom - 14));
      let x, y, k;
      if (into < 1) {                                       // skims in from the left edge, like a skipped stone
        k = into; x = L(-R2 * 2.5, sx(0), k); y = rest - Math.sin(Math.PI * (.35 + .65 * k)) * room; if (k > .97) land(0, x); else station = -1;
      } else {
        k = ss(u); x = i < 2 ? L(sx(i), sx(i + 1), k) : sx(2); y = rest - Math.sin(Math.PI * k) * room;
        if (u <= .02 || i === 2) land(i, sx(i)); else if (u > .97) land(i + 1, sx(i + 1));
        if (u <= .03 || u >= .97) y += Math.sin(t * 1.5) * 2.5;
      }
      coin.visible = true; put(coin, x, y, R2); coin.rotation.set(k * TAU + my * .2 - .05, mx * .35, 0);
      return;
    }
    // hero, the fall, and the landing
    const travelLen = Math.max(1, (sr.top + y0 + sr.height / 2) - vh * .52);
    const k = cl(y0 / travelLen), fall = Math.pow(k, 2.2), sway = ss(k);
    const hx = hr.left + hr.width / 2, hy = hr.top + y0 + hr.height / 2, R0 = hr.height / 2;
    const bob = (1 - ss(k * 6)) * (1 - 0), x = L(hx, supX, sway) + Math.sin(t * .5) * 10 * bob;
    const y = k < 1 ? L(hy + k * vh * .04, supY, fall) + Math.sin(t * .8) * 9 * bob : supY + Math.sin(t * 1.2) * 3;
    born += ((window.__introGo ? 1 : 0) - born) * .05;
    coin.visible = born > .02; put(coin, x, y + (1 - born) * 120, L(R0, R1, sway) * (.6 + .4 * born));
    // tumbles as it falls, lands on the A, then shows its reverse while you read
    turn += ((k >= .985 && t - since > 1.5 ? 1 : 0) - turn) * .045; const flip = ss(turn);
    coin.rotation.set(-.3 * (1 - k) + (Math.sin(t * .4) * .08) * bob - fall * TAU * 2 * (k < 1 ? 1 : 0) - .08 + my * .25, .55 * (1 - sway) + Math.sin(t * .45) * .25 * bob + flip * Math.PI + mx * .35, .22 * (1 - sway));
    if (k >= .985 && landed !== true) { landed = true; since = t; splash('supply', supX, 16); } else if (k < .9) landed = false;
  }
  function land(i, x) {
    if (station === i) return; station = i; splash('skip', x, 11);
    stops.forEach((s, n) => { s.classList.toggle('is-on', n <= i); s.classList.toggle('is-now', n === i); });
  }

  function tokens() {
    if (!mintTokens.done) return;
    for (const o of toks) {
      const r = o.el.getBoundingClientRect(), vis = r.bottom > -40 && r.top < vh + 40 && r.right > -40 && r.left < vw + 40;
      o.g.visible = vis; if (!vis) continue;
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2, off = (cx - vw * .42) / vw;
      put(o.g, cx, cy + Math.sin(t * .9 + cx * .004) * 4, r.width / 2);
      o.g.rotation.set(-.1 + my * .22, off * 1.7 + mx * .3 + Math.sin(t * .5 + o.el.offsetLeft) * .05, off * -.25);
      if (o.keys) { const on = cl(1 - (off - .02) / .55) * 6.2; o.keys.forEach((m, i) => { m.emissiveIntensity = 2.4 * cl(on - i); }); }
    }
  }

  let blank = false;
  function frame(now) {
    const dt = Math.min((now - last) / 1000, .05); last = now; if (!still) t += dt;
    mx += (tx - mx) * .06; my += (ty - my) * .06;
    if (warm.length) { const i = warm.findIndex(x => x.image && x.image.complete !== false && x.image.width); if (i >= 0) renderer.initTexture(warm.splice(i, 1)[0]); }
    if (dry.length && !warm.length) {       // a first real draw of each coin, inside one pixel, both ways up: the driver builds its shaders now, not mid-scroll
      const g = dry.pop(), v = coin.visible; coin.visible = false; g.visible = true; g.position.set(0, 0, 0); g.scale.setScalar(1);
      renderer.setScissorTest(true); renderer.setScissor(0, 0, 1, 1); for (const y of [0, Math.PI]) { g.rotation.set(0, y, 0); renderer.render(scene, camera); } renderer.setScissorTest(false); g.visible = false; coin.visible = v;
    }
    travel(); tokens(); swapCoins();
    const any = coin.visible || toks.some(o => o.g && o.g.visible) || !!(pool.give && (pool.give.visible || pool.get.visible));
    if (any || !blank) renderer.render(scene, camera); blank = !any;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
