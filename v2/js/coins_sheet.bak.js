// Hero: a sheet of pressed-silver ARG coins that behaves like a liquid.
// Coins rest on a packed grid, a slow swell rolls through them, the cursor cuts a wake and flips them.
import * as THREE from '../vendor/three.module.min.js';

export function initCoins(canvas, opts = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  // product studio: black room, broad softboxes, so chrome gets clean black/white banding
  const studio = new THREE.Scene(); studio.background = new THREE.Color('#030405');
  const box = (w, h, x, y, z, ry, rx, I, col = 0xffffff) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(I), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.rotation.set(rx, ry, 0); studio.add(m);
  };
  box(34, 14, 0, 9, 1, 0, Math.PI / 2, 1.5);
  box(30, 10, 0, 4, -9, 0, 0, 0.35);
  box(4, 14, -9, 1, 2, Math.PI / 2, 0, 2.6);
  box(2.2, 12, 9, 0, -1, -Math.PI / 2, 0, 2.0, 0xdfe8ff);
  box(16, 3, 0, -1, 9, Math.PI, 0, 1.1);
  box(20, 6, 0, -8, 0, 0, -Math.PI / 2, 0.12);
  box(3, 3, 6, 6, -8, 0, 0, 1.4, 0x9fb4ff);
  scene.environment = pmrem.fromScene(studio, 0.02).texture;

  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 200);
  const key = new THREE.DirectionalLight(0xffffff, 1.4); key.position.set(-6, 10, 12); scene.add(key);
  const rim = new THREE.DirectionalLight(0xbfd0ff, 0.9); rim.position.set(8, -4, -6); scene.add(rim);

  const mgr = new THREE.LoadingManager(() => { window.__texReady = (window.__texReady || 0) + 1; });
  const tl = new THREE.TextureLoader(mgr);
  const prep = (t, rot) => { t.colorSpace = THREE.NoColorSpace; t.flipY = false; t.anisotropy = 8; if (rot) { t.center.set(.5, .5); t.rotation = rot; } return t; };
  const faceN = prep(tl.load('img/coin_n.png'), -Math.PI / 2), faceR = prep(tl.load('img/coin_r.png'), -Math.PI / 2);
  const backN = prep(tl.load('img/coin_back_n.png'), -Math.PI / 2), backR = prep(tl.load('img/coin_back_r.png'), -Math.PI / 2);
  const edgeN = prep(tl.load('img/edge_n.png')); edgeN.wrapS = THREE.RepeatWrapping;

  const R = 1.3, T = 0.19;
  const geo = new THREE.CylinderGeometry(R, R, T, 96, 1, false); geo.rotateX(Math.PI / 2);
  const side = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 1, roughness: 0.22, normalMap: edgeN, envMapIntensity: 1.1 });
  const face = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 1, roughness: 1, roughnessMap: faceR, normalMap: faceN, normalScale: new THREE.Vector2(1.15, 1.15), clearcoat: 0.3, clearcoatRoughness: 0.2, envMapIntensity: 1.15 });

  const back = face.clone(); back.normalMap = backN; back.roughnessMap = backR;
  let mesh = null, N = 0, home = [], kick = [], kv = [], push = [], pv = [], tint = [];
  const SILVER = new THREE.Color('#e2e6ec'), SABLE = new THREE.Color('#1d2026'), AZURE = new THREE.Color('#3a5cff');
  let halfW = 10, halfH = 6, w = 1, h = 1;
  const D = 30; camera.position.set(0, -6.5, D); camera.lookAt(0, 0, 0);

  function build() {
    if (mesh) { scene.remove(mesh); mesh.dispose(); }
    const gap = 2.1 * R, rowH = gap * Math.sqrt(3) / 2;
    const cols = Math.ceil((halfW * 2.5) / gap) + 2, rows = Math.ceil((halfH * 2.9) / rowH) + 2;
    home = []; kick = []; kv = []; push = []; pv = []; tint = [];
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const x = (c - cols / 2) * gap + (r % 2 ? gap / 2 : 0) + (rnd() - .5) * .18;
      const y = (r - rows / 2) * rowH + (rnd() - .5) * .18;
      home.push(new THREE.Vector3(x, y, (rnd() - .5) * .25));
      kick.push(new THREE.Vector3((rnd() - .5) * .12, (rnd() - .5) * .12, (rnd() - .5) * .07)); kv.push(new THREE.Vector3());
      push.push(new THREE.Vector3()); pv.push(new THREE.Vector3());
      const k = rnd(); tint.push(k < .014 ? AZURE : SILVER);
    }
    N = home.length;
    mesh = new THREE.InstancedMesh(geo, [side, face, back], N);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    for (let i = 0; i < N; i++) mesh.setColorAt(i, tint[i]);
    mesh.instanceColor.needsUpdate = true;
    scene.add(mesh);
  }

  function size() {
    const r = canvas.getBoundingClientRect(); w = r.width; h = r.height;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * D; halfW = halfH * camera.aspect;
    build();
  }

  const mouse = new THREE.Vector2(), mW = new THREE.Vector3(999, 999, 0), mPrev = new THREE.Vector3(999, 999, 0), mV = new THREE.Vector3();
  const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  let inside = false, idle = 0;
  const target = opts.pointerTarget || canvas;
  target.addEventListener('pointermove', e => {
    const r = canvas.getBoundingClientRect();
    mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    inside = e.clientY >= r.top && e.clientY <= r.bottom; idle = 0;
  });
  target.addEventListener('pointerleave', () => { inside = false; });

  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e3 = new THREE.Euler(), one = new THREE.Vector3(1, 1, 1), pos = new THREE.Vector3(), d = new THREE.Vector3();
  let t = 0, running = true, last = performance.now(), ghost = 0;
  // intro: coins rise out of the dark and settle, centre first. Waits for opts.gate() (the loader).
  let intro = opts.intro ? 0 : 1, introOn = !opts.gate;
  const ss = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x), eo = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(1 - x, 4);
  const sc = new THREE.Vector3();

  function step(dt) {
    t += dt; idle += dt;
    if (!introOn && opts.gate && opts.gate()) introOn = true;
    if (introOn && intro < 1) intro = Math.min(1, intro + dt / 2.1);
    const sp = opts.scroll ? opts.scroll() : 0, reach = Math.hypot(halfW, halfH);
    // nobody touching it: a slow ghost cursor drifts through so the sheet is alive at first sight
    if (!inside || idle > 4) { ghost += dt; mouse.set(Math.sin(ghost * .23) * .75, Math.sin(ghost * .37 + 1) * .45); }
    ray.setFromCamera(mouse, camera); ray.ray.intersectPlane(plane, mW);
    mV.subVectors(mW, mPrev).divideScalar(Math.max(dt, 1e-3)); if (mV.length() > 60) mV.setLength(60); mPrev.copy(mW);
    const speed = mV.length(), wakeR = 4.2;
    for (let i = 0; i < N; i++) {
      const hm = home[i];
      d.subVectors(hm, mW); d.z = 0; const dist = d.length() || 1e-4;
      if (dist < wakeR) {
        const f = 1 - dist / wakeR, f2 = f * f;
        pv[i].addScaledVector(d.divideScalar(dist), f2 * (8 + speed * .25) * dt);
        pv[i].z += f2 * (2 + speed * .08) * dt;
        kv[i].x += (-mV.y) * f2 * .22 * dt + (Math.random() - .5) * f2 * 2 * dt;
        kv[i].y += (mV.x) * f2 * .22 * dt + (Math.random() - .5) * f2 * 2 * dt;
      }
      pv[i].addScaledVector(push[i], -9 * dt); pv[i].multiplyScalar(Math.pow(.06, dt)); push[i].addScaledVector(pv[i], dt);
      kv[i].x += -kick[i].x * 7 * dt; kv[i].y += -kick[i].y * 7 * dt;
      kv[i].multiplyScalar(Math.pow(.12, dt)); kick[i].x += kv[i].x * dt * 6; kick[i].y += kv[i].y * dt * 6;
      const sw = Math.sin(hm.x * .26 - t * .7 + hm.y * .18) * .5 + Math.sin(hm.y * .33 + t * .5) * .3;
      // intro rise, delayed by distance from the centre
      const li = eo((intro * 1.7 - Math.hypot(hm.x, hm.y * 1.3) / reach * .7) / 1);
      // scroll: a wave turns every coin over to its reverse, bottom row first
      const yn = (hm.y / (halfH * 1.45) + 1) / 2, fl = ss((sp * 2.3 - yn * .9) / .4);
      pos.set(hm.x + push[i].x, hm.y + push[i].y + (1 - li) * 3, hm.z + push[i].z + sw * .35 - (1 - li) * 16 + Math.sin(fl * Math.PI) * 1.6);
      e3.set(kick[i].x + Math.cos(hm.x * .26 - t * .7) * .1 + (1 - li) * 2.4 + fl * Math.PI, kick[i].y + Math.cos(hm.y * .33 + t * .5) * .08, kick[i].z);
      q.setFromEuler(e3); sc.setScalar(li < .001 ? .001 : .55 + .45 * li); m4.compose(pos, q, sc); mesh.setMatrixAt(i, m4);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }

  function loop() {
    if (!running) return;
    const now = performance.now(), dt = Math.min((now - last) / 1000, 1 / 30); last = now;
    step(dt); renderer.render(scene, camera); requestAnimationFrame(loop);
  }
  size(); addEventListener('resize', size);
  if (!opts.intro) for (let k = 0; k < 30; k++) step(1 / 60);
  new IntersectionObserver(([en]) => { const was = running; running = en.isIntersecting; if (running && !was) { last = performance.now(); loop(); } }).observe(canvas);
  loop();
  return { renderer, scene, camera };
}
