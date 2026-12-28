// Hero: a dense cloud of struck coins (silver, black chrome, azure) that drift, tumble and shove each other; the cursor ploughs through.
import * as THREE from '../vendor/three.module.min.js';

// the room the coins are lit by (coin3d.js uses it too, so the coin that falls out is lit exactly like the others)
export function studioEnv(renderer, dark) {
  // bright product studio: a pale room with one huge softbox above and two dark flags, so silver still
  // gets crisp banding while the whole scene reads light and airy
  // the dark theme uses the same room with the walls dimmed to slate, so the silver keeps its shape and glows
  
  const studio = new THREE.Scene(); studio.background = new THREE.Color(dark ? '#4a525f' : '#b9c0cb');
  const box = (w, h, x, y, z, ry, rx, I, col = 0xffffff) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(I), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.rotation.set(rx, ry, 0); studio.add(m);
  };
  box(34, 16, 0, 9, 1, 0, Math.PI / 2, dark ? 2.2 : 2.6);
  box(30, 10, 0, 3, -9, 0, 0, dark ? .45 : 1.15, 0xe9eef6);
  box(9, 18, -9, 0, 2, Math.PI / 2, 0, .03);
  box(7, 16, 9, 0, -1, -Math.PI / 2, 0, .05, 0x1a1f2a);
  box(16, 4, 0, -1, 9, Math.PI, 0, dark ? 1.1 : 1.6);
  box(24, 8, 0, -8, 0, 0, -Math.PI / 2, dark ? .18 : .45);
  box(3, 3, 6, 6, -8, 0, 0, 2.2, 0x8fa6ff);
  return new THREE.PMREMGenerator(renderer).fromScene(studio, 0.02).texture;
  }

export function initCoins(canvas, opts = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(innerWidth < 760 ? Math.min(devicePixelRatio, 2) : 2);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const envs = {};

  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 200);
  // the medium: far coins sink into a faint blue-black haze
  scene.fog = new THREE.FogExp2(new THREE.Color('#dfe4ec'), 0.015);
  // suspended particles: fine specks and a few soft out-of-focus motes drifting through the light
  const dotTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.35, 'rgba(220,228,255,.55)'); r.addColorStop(1, 'rgba(220,228,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); return t; })();
  const mkDust = (n, size, op, zr) => { const g = new THREE.BufferGeometry(), a = new Float32Array(n * 3), sd = new Float32Array(n); for (let i = 0; i < n; i++) { a[i * 3] = (Math.random() * 2 - 1) * 16; a[i * 3 + 1] = (Math.random() * 2 - 1) * 9; a[i * 3 + 2] = zr[0] + Math.random() * (zr[1] - zr[0]); sd[i] = Math.random() * 100; } g.setAttribute('position', new THREE.BufferAttribute(a, 3)); g.userData.seed = sd; g.userData.base = a.slice(); const m = new THREE.PointsMaterial({ size, map: dotTex, transparent: true, opacity: op, depthWrite: false, blending: THREE.NormalBlending, sizeAttenuation: true, fog: false }); const pts = new THREE.Points(g, m); scene.add(pts); return pts; };
  const dustFine = mkDust(600, .1, .9, [-12, 6]), dustSoft = mkDust(26, 1.2, .35, [6, 16]);
  const key = new THREE.DirectionalLight(0xffffff, 1.1); key.position.set(-6, 10, 12); scene.add(key);
  const rim = new THREE.DirectionalLight(0xbfd0ff, 0.6); rim.position.set(8, -4, -6); scene.add(rim);

  const mgr = new THREE.LoadingManager(() => { window.__texReady = (window.__texReady || 0) + 1; });
  const tl = new THREE.TextureLoader(mgr);
  const prep = (t, rot) => { t.colorSpace = THREE.NoColorSpace; t.flipY = false; t.anisotropy = 16; if (rot) { t.center.set(.5, .5); t.rotation = rot; } return t; };
  const faceN = prep(tl.load('img/coin_n.webp'), -Math.PI / 2), faceR = prep(tl.load('img/coin_r.webp'), -Math.PI / 2);
  const backN = prep(tl.load('img/coin_back_n.webp'), -Math.PI / 2), backR = prep(tl.load('img/coin_back_r.webp'), -Math.PI / 2);
  const edgeN = prep(tl.load('img/edge_n.png')); edgeN.wrapS = THREE.RepeatWrapping;

  const R = 1.55, T = 0.27;
  const geo = new THREE.CylinderGeometry(R, R, T, 96, 1, false); geo.rotateX(Math.PI / 2);
  // the caps are flat, but shaded as if very slightly domed: a straight-on coin still gets a sweep of light
  { const n = geo.attributes.normal, q = geo.attributes.position; for (let i = 0; i < n.count; i++) if (Math.abs(n.getZ(i)) > .9) { const v = new THREE.Vector3(q.getX(i) * .08, q.getY(i) * .08, Math.sign(n.getZ(i))).normalize(); n.setXYZ(i, v.x, v.y, v.z); } }
  const side = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 1, roughness: 0.22, normalMap: edgeN, envMapIntensity: 1.1 });
  const face = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 1, roughness: 1, roughnessMap: faceR, normalMap: faceN, normalScale: new THREE.Vector2(.8, .8), clearcoat: 0.3, clearcoatRoughness: 0.2, envMapIntensity: 1.15 });

  const back = face.clone(); back.normalMap = backN; back.roughnessMap = backR;
  let mesh = null, N = 0;
  const P = [], V = [], Hm = [], Q = [], W = [], tint = [];
  const SILVER = new THREE.Color('#e8ebf0'), SABLE = new THREE.Color('#2a2e36'), AZURE = new THREE.Color('#3f5fff');
  const SABLES = { light: '#2a2e36', dark: '#454c58' };
  // coin 0 is the runner: it drifts and bumps like the rest, but coin3d.js draws it, so it can fall out of the box when you scroll
  const slot = { x: 0, y: 0 }, RZ = 4.2, run = window.__runner = { canvas, u: .5, v: .5, r: 0, q: new THREE.Quaternion(), on: 0 };
  let halfW = 10, halfH = 6, w = 1, h = 1;
  const D = 30; camera.position.set(0, 0, D); camera.lookAt(0, 0, 0);
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  // Lusion-style: a dense, loose cloud of coins in depth. Each has a home it drifts around; they shove each
  // other apart, tumble, and the cursor ploughs through them.
  function build() {
    if (mesh) { scene.remove(mesh); mesh.dispose(); }
    P.length = V.length = Hm.length = Q.length = W.length = tint.length = 0;
    seed = 7;
    const area = halfW * halfH * 4;
    N = Math.min(84, Math.max(26, Math.round(area / (R * R * 3.7))));
    for (let i = 0; i < N; i++) {
      let hm, best = null, bestD = -1;
      for (let tries = 0; tries < 60; tries++) {
        if (!i) { const f = (D - RZ) / D; best = new THREE.Vector3(slot.x * f, slot.y * f, RZ); break; }
        hm = new THREE.Vector3((rnd() * 2 - 1) * halfW * 1.12, (rnd() * 2 - 1) * halfH * 1.15, (rnd() * 2 - 1) * 5 - 1.6);
        if (hm.z > 1 && Math.hypot(hm.x - Hm[0].x, hm.y - Hm[0].y) < R * 3) continue;
        let md = 1e9; for (const o of Hm) md = Math.min(md, o.distanceTo(hm));
        if (md > bestD) { bestD = md; best = hm; }
        if (md >= R * 2.3) break;
      }
      if (!best) continue; hm = best; Hm.push(hm); P.push(hm.clone()); V.push(new THREE.Vector3());
      const qq = new THREE.Quaternion().setFromEuler(i ? new THREE.Euler((rnd() - .5) * 2.6, (rnd() - .5) * 2.6, rnd() * 6.28) : new THREE.Euler(-.42, .6, .35)); Q.push(qq);
      W.push(new THREE.Vector3((rnd() - .5) * .5, (rnd() - .5) * .5, (rnd() - .5) * .3));
      const k = i ? rnd() : 1; tint.push(k < .2 ? AZURE : k < .45 ? SABLE : SILVER);
    }
    N = Hm.length;
    mesh = new THREE.InstancedMesh(geo, [side, face, back], N);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    for (let i = 0; i < N; i++) mesh.setColorAt(i, tint[i]);
    mesh.instanceColor.needsUpdate = true;
    scene.add(mesh);
  }

  function theme() {
    const k = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light', dark = k === 'dark';
    scene.environment = envs[k] || (envs[k] = studioEnv(renderer, dark));
    scene.fog.color.set(dark ? '#343a44' : '#dfe4ec'); SABLE.set(SABLES[k]);
    dustFine.material.opacity = dark ? .4 : .9; dustSoft.material.opacity = dark ? .12 : .35;
    if (mesh) { for (let i = 0; i < N; i++) mesh.setColorAt(i, tint[i]); mesh.instanceColor.needsUpdate = true; }
  }
  theme(); addEventListener('argent:theme', theme);

  function size() {
    const r = canvas.getBoundingClientRect(); w = r.width; h = r.height;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    // coins keep a steady size on tall boxes instead of growing with them
    camera.fov = 26 * Math.min(1.5, Math.max(1, (canvas.clientHeight || 1) / 480)); camera.updateProjectionMatrix();
    halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * D; halfW = halfH * camera.aspect;
    const sl = document.querySelector('.hero__slot').getBoundingClientRect(); slot.x = ((sl.left - r.left) / w * 2 - 1) * halfW; slot.y = (1 - (sl.top - r.top) / h * 2) * halfH;
    build();
  }

  const mouse = new THREE.Vector2(), mW = new THREE.Vector3(999, 999, 0), mPrev = new THREE.Vector3(999, 999, 0), mV = new THREE.Vector3();
  const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  let inside = false, idle = 9;
  const target = opts.pointerTarget || canvas;
  target.addEventListener('pointermove', e => {
    const r = canvas.getBoundingClientRect();
    mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    inside = e.clientY >= r.top && e.clientY <= r.bottom; idle = 0;
  });
  target.addEventListener('pointerleave', () => { inside = false; });

  const m4 = new THREE.Matrix4(), dq = new THREE.Quaternion(), pos = new THREE.Vector3(), d = new THREE.Vector3(), sc = new THREE.Vector3(), ax = new THREE.Vector3();
  let t = 0, running = true, last = performance.now(), ghost = 0;
  let intro = opts.intro ? 0 : 1, introOn = !opts.gate;
  const eo = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(1 - x, 4);
  // coins are solid: two centres never come closer than a coin's full diameter (bounding sphere),
  // so they can only bump and roll off each other, never pass through
  const minD = R * 2.06;

  // hard contact: separate overlapping pairs and give them a soft, damped bounce (heavy liquid)
  const n_ = new THREE.Vector3();
  function collide() {
    for (let it = 0; it < 4; it++) {
      let any = false;
      for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
        n_.subVectors(P[i], P[j]); const l2 = n_.lengthSq();
        if (l2 >= minD * minD) continue;
        any = true;
        const l = Math.sqrt(l2) || 1e-4; n_.divideScalar(l);
        const push = (minD - l) * .5; P[i].addScaledVector(n_, push); P[j].addScaledVector(n_, -push);
        const vr = (V[i].x - V[j].x) * n_.x + (V[i].y - V[j].y) * n_.y + (V[i].z - V[j].z) * n_.z;
        if (vr < 0) {
          const imp = -vr * .5 * 1.4;           // restitution .4: they bump and drift apart
          V[i].addScaledVector(n_, imp); V[j].addScaledVector(n_, -imp);
          // glancing contact sets them tumbling a little
          W[i].x += n_.y * imp * .3; W[j].x -= n_.y * imp * .3; W[i].y -= n_.x * imp * .3; W[j].y += n_.x * imp * .3;
        }
      }
      if (!any) break;
    }
  }

  function step(dt) {
    t += dt; idle += dt;
    if (!introOn && opts.gate && opts.gate()) introOn = true;
    if (introOn && intro < 1) intro = Math.min(1, intro + dt / 1.8);
    if (!inside || idle > 4) { ghost += dt; mouse.set(Math.sin(ghost * .31) * .7, Math.sin(ghost * .47 + 1) * .5); }
    ray.setFromCamera(mouse, camera); ray.ray.intersectPlane(plane, mW);
    mV.subVectors(mW, mPrev).divideScalar(Math.max(dt, 1e-3)); if (mV.length() > 70) mV.setLength(70); mPrev.copy(mW);
    const speed = mV.length(), cutR = 6.2, sp = opts.scroll ? opts.scroll() : 0;
    for (let i = 0; i < N; i++) {
      const hm = Hm[i], p = P[i], v = V[i];
      // a slow current: a smooth swirling flow field the coins are carried along by
      const fx = Math.sin(p.y * .21 + t * .23) + Math.sin(p.z * .3 - t * .17) * .5;
      const fy = Math.sin(p.x * .18 - t * .19) * .8 + Math.cos(p.z * .25 + t * .13) * .4;
      const fz = Math.sin(p.x * .2 + p.y * .2 + t * .15) * .6;
      // buoyancy: each coin floats back toward its depth and place, very softly
      const hy = hm.y + Math.sin(t * .35 + i * 1.7) * .35 + (i ? sp : 0) * 9 * (1 + (hm.z + 6) * .06);
      v.x += ((hm.x - p.x) * .28 + fx * .55) * dt; v.y += ((hy - p.y) * .28 + fy * .55) * dt; v.z += ((hm.z - p.z) * .28 + fz * .4) * dt;
      // the hand in the water: the cursor drags the liquid with it and leaves a swirling wake
      d.subVectors(p, mW); d.z *= .4; const dist = d.length() || 1e-4;
      if (dist < cutR) {
        const f = 1 - dist / cutR, f2 = f * f * (3 - 2 * f);
        v.x += mV.x * f2 * 1.1 * dt; v.y += mV.y * f2 * 1.1 * dt;
        // swirl: perpendicular to the drag, so coins roll around the hand instead of being shoved
        v.x += -d.y / dist * speed * f2 * .18 * dt; v.y += d.x / dist * speed * f2 * .18 * dt;
        v.addScaledVector(d.divideScalar(dist), f2 * 2.2 * dt);
        W[i].x += -mV.y * f2 * .02 * dt * 8; W[i].y += mV.x * f2 * .02 * dt * 8; W[i].z += speed * f2 * .004 * (i % 2 ? 1 : -1);
      }
      // viscosity: heavy drag, so everything glides and settles slowly
      v.multiplyScalar(Math.pow(.42, dt)); if (v.length() > 6) v.setLength(6); p.addScaledVector(v, dt);
      // slow-motion tumble that lingers
      const wv = W[i]; wv.multiplyScalar(Math.pow(.62, dt)); wv.x += Math.sin(i * 3.1 + t * .2) * .035 * dt; wv.y += Math.cos(i * 1.3 + t * .17) * .035 * dt;
      if (wv.length() > 2.2) wv.setLength(2.2);
      const wl = wv.length();
      if (wl > 1e-5) { ax.copy(wv).divideScalar(wl); dq.setFromAxisAngle(ax, wl * dt * 1.6); Q[i].premultiply(dq); }
    }
    collide();
    for (let i = 0; i < N; i++) {
      const hm = Hm[i], p = P[i];
      const li = eo((intro * 1.6 - Math.hypot(hm.x / halfW, hm.y / halfH) * .45) / 1);
      pos.set(p.x, p.y - (1 - li) * 4, p.z - (1 - li) * 22);
      sc.setScalar(li < .001 ? .001 : .5 + .5 * li);
      if (!i) { const f = (D - pos.z) / D; run.u = pos.x / f / halfW / 2 + .5; run.v = .5 - pos.y / f / halfH / 2; run.r = R / f / halfH / 2 * sc.x; run.q.copy(Q[0]); run.on = li; sc.setScalar(1e-4); }
      m4.compose(pos, Q[i], sc); mesh.setMatrixAt(i, m4);
    }
    // drift the particles with the same current, plus a slow rise
    for (const D of [dustFine, dustSoft]) {
      const arr = D.geometry.attributes.position.array, bs = D.geometry.userData.base, sd = D.geometry.userData.seed;
      for (let k = 0; k < sd.length; k++) {
        const o = k * 3, s0 = sd[k];
        arr[o] = bs[o] + Math.sin(t * .11 + s0) * .9 + Math.sin(t * .05 + s0 * 2) * 1.4;
        arr[o + 1] = ((bs[o + 1] + t * (.12 + (s0 % 1) * .1) + 9) % 18) - 9 + sp * 6;
        arr[o + 2] = bs[o + 2] + Math.cos(t * .09 + s0) * .5;
      }
      D.geometry.attributes.position.needsUpdate = true;
    }
    // light moving through water: the key light wanders slowly, like caustics passing over
    key.position.set(-6 + Math.sin(t * .23) * 4, 10 + Math.cos(t * .19) * 2, 12); key.intensity = 1.0 + Math.sin(t * .7) * .1 + Math.sin(t * 1.13) * .06;
    mesh.instanceMatrix.needsUpdate = true;
  }

  function loop() {
    if (!running) return;
    const now = performance.now(), dt = Math.min((now - last) / 1000, 1 / 30); last = now;
    step(dt); renderer.render(scene, camera); requestAnimationFrame(loop);
  }
  size(); addEventListener('resize', size);
  if (!opts.intro) for (let k = 0; k < 60; k++) step(1 / 60);
  new IntersectionObserver(([en]) => { const was = running; running = en.isIntersecting; if (running && !was) { last = performance.now(); loop(); } }).observe(canvas);
  loop();
  return { renderer, scene, camera };
}
