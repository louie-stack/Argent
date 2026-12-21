// One large struck coin, drawn in a fixed overlay and pinned to [data-coin] anchors.
// Token section: it flips from the A to "84B" as you scroll. veARG chapter: it turns slowly, locked in its rings.
import * as THREE from '../vendor/three.module.min.js';

export function initCoin3d(canvas) {
  const anchors = [...document.querySelectorAll('[data-coin]')];
  if (!anchors.length) return;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const studio = new THREE.Scene(); studio.background = new THREE.Color('#050607');
  const box = (w, h, x, y, z, ry, rx, I, col = 0xffffff) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(I), side: THREE.DoubleSide })); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); studio.add(m); };
  box(30, 12, 0, 9, 1, 0, Math.PI / 2, 1.6); box(30, 10, 0, 4, -9, 0, 0, .4);
  box(4, 14, -9, 1, 2, Math.PI / 2, 0, 2.4); box(2.4, 12, 9, 0, -1, -Math.PI / 2, 0, 1.8, 0xdfe8ff);
  box(16, 3, 0, -1, 9, Math.PI, 0, 1.2); box(3, 3, 6, 6, -8, 0, 0, 1.2, 0x9fb4ff);
  const envDark = pmrem.fromScene(studio, 0.02).texture;
  // slate room for the dark theme: same softboxes, walls lifted so the fields read as silver, not black
  studio.background = new THREE.Color('#4b525e'); const envSlate = pmrem.fromScene(studio, 0.02).texture;
  // bright studio for the light sections: white sweep with a few dark flags so the chrome still has shape
  const bright = new THREE.Scene(); bright.background = new THREE.Color('#8f96a0');
  const flag = (w, h, x, y, z, ry, rx, c) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide })); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); bright.add(m); };
  flag(30, 12, 0, 9, 1, 0, Math.PI / 2, new THREE.Color(2.2, 2.2, 2.2));
  flag(8, 16, -9, 0, 2, Math.PI / 2, 0, new THREE.Color('#0d0f12'));
  flag(6, 16, 9, 0, 0, -Math.PI / 2, 0, new THREE.Color('#1a1d22'));
  flag(10, 3, 0, 3, -9, 0, 0, new THREE.Color('#101215'));
  flag(30, 6, 0, -8, 0, 0, -Math.PI / 2, new THREE.Color('#5a616c'));
  flag(16, 4, 0, -1, 9, Math.PI, 0, new THREE.Color(1.6, 1.6, 1.7));
  const envBright = pmrem.fromScene(bright, 0.02).texture;
  scene.environment = envDark;
  const key = new THREE.DirectionalLight(0xffffff, 1.3); key.position.set(-5, 8, 10); scene.add(key);

  const tl = new THREE.TextureLoader();
  const prep = (t, rot) => { t.colorSpace = THREE.NoColorSpace; t.flipY = false; t.anisotropy = 12; t.center.set(.5, .5); t.rotation = rot; return t; };
  const fN = prep(tl.load('img/coin_n.webp'), -Math.PI / 2), fR = prep(tl.load('img/coin_r.webp'), -Math.PI / 2);
  const bN = prep(tl.load('img/coin_back_n.webp'), Math.PI / 2), bR = prep(tl.load('img/coin_back_r.webp'), Math.PI / 2);
  const eN = tl.load('img/edge_n.png'); eN.colorSpace = THREE.NoColorSpace; eN.wrapS = THREE.RepeatWrapping;
  const geo = new THREE.CylinderGeometry(1, 1, 0.13, 160, 1); geo.rotateX(Math.PI / 2);
  const side = new THREE.MeshPhysicalMaterial({ color: 0xe6e9ee, metalness: 1, roughness: .2, normalMap: eN });
  const mk = (n, r) => new THREE.MeshPhysicalMaterial({ color: 0xe6e9ee, metalness: 1, roughness: 1, roughnessMap: r, normalMap: n, normalScale: new THREE.Vector2(1.25, 1.25), clearcoat: .4, clearcoatRoughness: .15 });
  // cylinder groups: 0 side, 1 top cap (+y → +z after rotateX: faces camera), 2 bottom cap
  const coin = new THREE.Mesh(geo, [side, mk(fN, fR), mk(bN, bR)]);
  scene.add(coin);

  const camera = new THREE.PerspectiveCamera(18, 1, .1, 100); const D = 40; camera.position.set(0, 0, D);
  let vw = 1, vh = 1;
  const size = () => { vw = innerWidth; vh = innerHeight; renderer.setSize(vw, vh, false); camera.aspect = vw / vh; camera.updateProjectionMatrix(); };
  size(); addEventListener('resize', size);
  const halfH = () => Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * D;

  let mx = 0, my = 0, tx = 0, ty = 0;
  addEventListener('pointermove', e => { tx = (e.clientX / vw - .5); ty = (e.clientY / vh - .5); }, { passive: true });
  const ss = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
  let t = 0, last = performance.now();

  // each anchor describes where the coin wants to be; the coin blends between the two nearest,
  // so it travels through the page instead of jumping between sections
  const st = (a, r) => {
    const id = a.dataset.coin, wpp = (2 * halfH()) / vh;
    const prog = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
    const o = { x: (r.left + r.width / 2 - vw / 2) * wpp, y: -(r.top + r.height / 2 - vh / 2) * wpp, s: (Math.min(r.width, r.height) / 2) * (+a.dataset.size || 1) * .86 * wpp, rx: 0, ry: 0, rz: 0, bright: id !== 'earn' };
    if (id === 'roll') {
      // rolls in from the right along the line, comes to rest at the centre
      o.s = Math.min(r.height * .5, 150) * wpp; const k = ss((prog - .12) / .6);
      const x0 = (vw / 2 + 200) * wpp; o.x = x0 * (1 - k);
      o.y = -(r.bottom - o.s / wpp - vh / 2) * wpp;
      o.rz = -o.x / o.s; o.rx = -.08 + my * .2; o.ry = mx * .3;
    } else if (id === 'supply') {
      const flip = location.hash === '#back' ? 1 : location.hash === '#front' ? 0 : ss((prog - .3) / .32);
      o.rx = -.18 + my * .25; o.ry = flip * Math.PI + mx * .35; o.rz = Math.sin(t * .5) * .03;
    } else {
      o.rx = -.2 + my * .3 + Math.sin(t * .4) * .06; o.ry = Math.sin(t * .45) * .62 + mx * .5; o.rz = -.08;
    }
    return o;
  };
  const L = (a, b, k) => a + (b - a) * k;

  function frame(now) {
    const dt = Math.min((now - last) / 1000, .05); last = now; t += dt;
    mx += (tx - mx) * .06; my += (ty - my) * .06;
    const cand = [];
    for (const a of anchors) {
      const r = a.getBoundingClientRect();
      const c = r.top + r.height / 2, reachPx = Math.max(vh * .85, r.height * .5 + vh * .35);
      const f = 1 - Math.abs(c - vh / 2) / reachPx;
      if (f > 0) cand.push({ a, r, f });
    }
    cand.sort((p, q) => q.f - p.f);
    if (!cand.length) { coin.visible = false; renderer.render(scene, camera); requestAnimationFrame(frame); return; }
    coin.visible = true;
    const A = st(cand[0].a, cand[0].r);
    let o = A, vis = cand[0].f;
    if (cand[1]) {
      const B = st(cand[1].a, cand[1].r), k = ss(cand[1].f / (cand[0].f + cand[1].f) * 2) * .5;
      // only travel between neighbours that share a lighting world; otherwise just hand over
      if (A.bright === B.bright && vw >= 900) { o = { x: L(A.x, B.x, k), y: L(A.y, B.y, k), s: L(A.s, B.s, k), rx: L(A.rx, B.rx, k), ry: L(A.ry, B.ry, k), rz: L(A.rz, B.rz, k), bright: A.bright }; vis = Math.max(vis, cand[1].f); }
      else vis = Math.min(vis, (cand[0].f - cand[1].f) * 1.2); // hand over: fade out, fade in
    }
    const appear = ss(vis / .35);
    scene.environment = !o.bright ? envDark : document.documentElement.dataset.theme === 'dark' ? envSlate : envBright;
    coin.position.set(o.x, o.y - (1 - appear) * o.s * .4, 0); coin.scale.setScalar(o.s * (.82 + .18 * appear));
    coin.rotation.set(o.rx + (1 - appear) * .6, o.ry, o.rz);
    renderer.toneMappingExposure = .9 + appear * .15;
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
