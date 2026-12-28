// The struck coins, drawn in one fixed overlay.
// 1. The ARG coin: one of the coins in the hero box (coins.js moves it) until you scroll, then it falls out and lands between the two supplies.
// 2. The token family (LTC, zkLTC, ARG, veARG, LITVM): one coin per [data-tok] anchor.
import * as THREE from '../vendor/three.module.min.js';
import { studioEnv } from './coins.js';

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
  // same room, same haze and same proportions as the coins in the box
  const room = studioEnv(renderer, true); coin.geometry = geo.clone(); coin.geometry.scale(1, 1, 1.34);
  coin.material.forEach((m, i) => { m.envMap = room; m.envMapIntensity = 1.15; m.color.set('#e8ebf0'); if (i) { m.normalScale.set(1.15, 1.15); m.clearcoat = .3; m.clearcoatRoughness = .2; } });
  scene.fog = new THREE.FogExp2('#343a44', 0);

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
  }
  // prepared in quiet moments after load, one texture a frame, so nothing hitches when the row arrives
  const tokSec = $('#tokens'), warm = [], dry = []; let warmed = false;
  async function prewarm() {
    if (warmed) return; warmed = true; mintTokens(); const seen = new Set();
    scene.traverse(o => [].concat(o.material || []).forEach(m => ['normalMap', 'roughnessMap'].forEach(k => m[k] && seen.add(m[k]))));
    warm.push(...seen); toks.forEach(o => { o.g.visible = true; }); coin.visible = true; try { await renderer.compileAsync(scene, camera); } catch (e) {} toks.forEach(o => { o.g.visible = false; }); dry.push(...toks.map(o => o.g));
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

  const land = $('[data-coin=supply]'), TAU = Math.PI * 2, Qa = new THREE.Quaternion(), Qb = new THREE.Quaternion(), E = new THREE.Euler(), X = new THREE.Vector3(1, 0, 0);
  let t = 0, last = performance.now(), turn = 0, since = 0, down = false, dip = 0, dv = 0;

  function travel(dt) {
    const run = window.__runner, sr = land.getBoundingClientRect(); if (!run || !run.on || sr.bottom < -80) { coin.visible = false; return; }
    const br = run.canvas.getBoundingClientRect(), R1 = sr.height / 2, supX = sr.left + sr.width / 2, supY = sr.top + R1;
    const len = Math.max(1, supY + scrollY - vh * .52), k = cl(scrollY / len), fall = Math.pow(k, 2.2), sway = ss(k);
    // starts exactly where the liquid has carried it, then gravity takes over
    const x0 = br.left + run.u * br.width, y0 = br.top + run.v * br.height, r0 = run.r * br.height;
    // touching down: a small, heavy settle
    if (k >= .985 && !down) { down = true; since = t; dv = 170; } else if (k < .9) down = false;
    dv += (-dip * 60 - dv * 7) * dt; dip += dv * dt;
    coin.visible = true; put(coin, L(x0, supX, sway), L(y0, supY, fall) + (down ? dip + Math.sin(t * 1.1) * 3 : 0), L(r0, R1, sway));
    // rests on the A, then turns once to show its reverse
    turn += ((down && t - since > 1.8 ? 1 : 0) - turn) * .04;
    E.set(-.08 + my * .25, Math.sin(t * .45) * .1 + ss(turn) * Math.PI + mx * .35, 0); Qa.copy(run.q).slerp(Qb.setFromEuler(E), sway);
    if (k < 1) Qa.premultiply(Qb.setFromAxisAngle(X, -fall * TAU)); coin.quaternion.copy(Qa);
    scene.fog.density = (1 - sway) * .0097; coin.material.forEach(m => { m.envMapIntensity = 1.15 + sway * .3; });
  }

  function tokens() {
    if (!mintTokens.done) return;
    for (const o of toks) {
      const r = o.el.getBoundingClientRect(), vis = r.bottom > -40 && r.top < vh + 40 && r.right > -40 && r.left < vw + 40;
      o.g.visible = vis; if (!vis) continue;
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2, off = (cx - vw * .5) / vw;
      put(o.g, cx, cy + Math.sin(t * .9 + cx * .004) * 4, r.width / 2);
      o.g.rotation.set(-.1 + my * .22, off * (vw < 900 ? 0 : .7) + mx * .3 + Math.sin(t * .5 + o.el.offsetLeft) * .05, 0);
      if (o.keys) { const on = cl((vh * .85 - cy) / (vh * .45)) * 6.2; o.keys.forEach((m, i) => { m.emissiveIntensity = 2.4 * cl(on - i); }); }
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
    travel(dt); tokens();
    const any = coin.visible || toks.some(o => o.g && o.g.visible);
    if (any || !blank) renderer.render(scene, camera); blank = !any;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
