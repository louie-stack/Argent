// Real 3D assets for the explainer sections, all lit by the same studio as the hero.
import { THREE, mount, mats, coins, coinGeo, ss, eo, backlight } from './studio.js';
import { set, ltcMark, litvmMark, argentMark, glassCoinGeo, contact, camAt } from './set.js';

const TAU = Math.PI * 2;
const L = (a, b, k) => a + (b - a) * k;

// soft contact shadow texture
let shadowTex = null;
function shadow() {
  if (shadowTex) return shadowTex;
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(11,13,16,.55)'); r.addColorStop(.5, 'rgba(11,13,16,.18)'); r.addColorStop(1, 'rgba(11,13,16,0)');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128); shadowTex = new THREE.CanvasTexture(c); return shadowTex;
}
const shadowMesh = (s) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: shadow(), transparent: true, depthWrite: false, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.scale.setScalar(s); return m; };

// 1. The chain, three objects from the set: a Litecoin stack, the LitVM mark, the Argent mark
export function chain(canvas) {
  const items = [...canvas.parentElement.querySelectorAll('li')];
  mount(canvas, {
    bright: true, bg: '#eef0f3', fov: 22, cam: camAt(16), look: [0, 0, 0], exposure: 1.1,
    build(ctx) {
      const { scene, camera } = ctx;
      const frost = set.frost(), accent = set.accent(), silver = set.silver();
      const D = camera.position.length();
      // Litecoin: four glass coins in a loose stack, one stood up against it; silver edges, the mark in azure
      const g1 = new THREE.Group(), cg = glassCoinGeo(1, .2), band = new THREE.TorusGeometry(1, .03, 12, 160), mark = ltcMark(1.0, 2);
      const ltcCoin = (withMark) => { const c = new THREE.Group(); c.add(new THREE.Mesh(cg, frost)); const b = new THREE.Mesh(band, silver); b.rotation.x = Math.PI / 2; c.add(b);
        if (withMark) { const m = new THREE.Mesh(mark, accent); m.rotation.x = -Math.PI / 2; m.position.y = .085; c.add(m); } return c; };
      const stack = new THREE.Group();
      [[0, 0, 0, .0], [.05, .21, -.03, .5], [-.04, .42, .02, 1.1], [.03, .63, -.02, 1.9]].forEach(([x, y, z, r], i) => { const c = ltcCoin(i === 3); c.position.set(x, y, z); c.rotation.y = r; stack.add(c); });
      stack.position.set(-.45, -.6, -.2); g1.add(stack);
      const stand = ltcCoin(true); stand.rotation.set(Math.PI / 2 - .14, 0, 0); stand.position.set(.95, .1, .35);
      const standPivot = new THREE.Group(); standPivot.add(stand); standPivot.rotation.y = .1; g1.add(standPivot);
            // LitVM: the mark, extruded; the L in frosted glass, the stepped block in azure glass
      const g2 = new THREE.Group(), [lv1, lv2] = litvmMark(2.1, 9);
      g2.add(new THREE.Mesh(lv1, frost), new THREE.Mesh(lv2, accent));
      // Argent: the mark, extruded the same way
      const g3 = new THREE.Group();
      argentMark(2.1, 16).then(([blade, ...rest]) => { g3.add(new THREE.Mesh(blade, frost)); rest.forEach(r => g3.add(new THREE.Mesh(r, accent))); });
      const groups = [g1, g2, g3]; groups.forEach(g => scene.add(g));
      const shadows = groups.map(() => { const sh = contact(1); scene.add(sh); return sh; });
      const v = new THREE.Vector3(), dir = new THREE.Vector3();
      const wpp = () => 2 * Math.tan(THREE.MathUtils.degToRad(11)) * D / ctx.h;
      return (t) => {
        const cr = canvas.getBoundingClientRect();
        groups.forEach((g, i) => {
          const li = items[i]; if (!li) return;
          const ic = li.querySelector('.ic').getBoundingClientRect();
          const px = (ic.left - cr.left) + Math.min(i === 0 ? 135 : 110, ic.width * .5), py = (ic.top - cr.top) + ic.height * .46;
          // place on the camera ray through that pixel, at the focus distance
          v.set(px / ctx.w * 2 - 1, -(py / ctx.h) * 2 + 1, .5).unproject(camera); dir.subVectors(v, camera.position).normalize();
          g.position.copy(camera.position).addScaledVector(dir, D);
          const sc = (ctx.w < 700 ? 100 : Math.min(150, ctx.w * .105)) * wpp() / 2.4;
          g.scale.setScalar(sc);
          const bob = Math.sin(t * .9 + i * 1.3) * .06 * sc;
          g.position.y += bob;
          shadows[i].position.set(g.position.x, g.position.y - bob - 1.2 * sc, g.position.z); shadows[i].scale.setScalar(3 * sc);
          const tilt = ctx.ptr.x * .3;
          if (i === 0) g.rotation.y = .15 + Math.sin(t * .3) * .2 + tilt;
          else g.rotation.set(-.08 + Math.sin(t * .4 + i) * .05, Math.sin(t * .35 + i) * .45 + tilt, 0);
        });
      };
    }
  });
}

// 2. The engine: real coin stacks; coins drop on and lift off as the hourly shares move
export function engine(canvas) {
  mount(canvas, {
    bright: true, bg: '#f7f8fa', exposure: 1.05,
    build(ctx) {
      const { scene } = ctx;
      const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, -2000, 2000); ctx.camera = cam;
      const th = Math.asin(.3), up = new THREE.Vector3(0, Math.cos(th), -Math.sin(th)), fwd = new THREE.Vector3(0, -Math.sin(th), -Math.cos(th));
      const kit = coins(), geo = coinGeo(1, .2, 72);
      const MAX = 220, mesh = new THREE.InstancedMesh(geo, kit.mats, MAX); mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(mesh);
      const ringMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0x3a5cff), transparent: true, depthWrite: false, toneMapped: false });
      const rings = [0, 1, 2, 3, 4].map(() => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, .035, 12, 120), ringMat.clone()); m.rotation.x = Math.PI / 2; scene.add(m); return m; });
      const shadows = [0, 1, 2, 3, 4].map(() => { const s = shadowMesh(1); scene.add(s); return s; });
      const baseGeo = glassCoinGeo(1, .22), baseMat = set.frost({ roughness: .34, attenuationColor: new THREE.Color('#f2f5ff'), attenuationDistance: 12 }), bandMat = set.light(.9);
      const bases = [0, 1, 2, 3, 4].map(() => { const b = new THREE.Group(); b.add(new THREE.Mesh(baseGeo, baseMat)); const r = new THREE.Mesh(new THREE.TorusGeometry(1, .012, 8, 120), bandMat); r.rotation.x = Math.PI / 2; b.add(r); scene.add(b); return b; });
      const stacks = [[], [], [], [], []];
      const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), sc = new THREE.Vector3();
      ctx.onResize = () => { cam.left = -ctx.w / 2; cam.right = ctx.w / 2; cam.top = ctx.h / 2; cam.bottom = -ctx.h / 2; cam.updateProjectionMatrix(); };
      let seed = 3; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      return (t, dt) => {
        const E = window.__eng; if (!E) return;
        // place the camera so the floor lines up with the 2D labels
        const off = (E.baseY - ctx.h / 2);
        cam.position.copy(fwd).multiplyScalar(-1000).addScaledVector(up, off); cam.up.copy(up); cam.lookAt(p.copy(up).multiplyScalar(off));
        const rx = E.rx, step = E.step;
        let k = 0;
        for (let i = 0; i < 5; i++) {
          const st = stacks[i], x = E.cx[i] - ctx.w / 2, n = E.n[i];
          const alive = st.filter(c => !c.out);
          for (let j = alive.length; j < n; j++) { const c = { y: (alive.length + (j - alive.length)) * step + 140 + (j - alive.length) * 26, vy: 0, rot: rnd() * TAU, dx: (rnd() - .5) * rx * .06, life: 1, out: false }; st.push(c); alive.push(c); }
          for (let j = alive.length - 1; j >= n; j--) { alive[j].out = true; }
          let idx = 0;
          for (const c of st) {
            if (c.out) { c.y += 260 * dt; c.life -= dt * 2.4; continue; }
            const rest = idx * step; idx++;
            if (c.y > rest || c.vy !== 0) { c.vy -= 2600 * dt; c.y += c.vy * dt; if (c.y <= rest) { c.y = rest; c.vy = Math.abs(c.vy) > 120 ? -c.vy * .22 : 0; } }
            else c.y = rest;
          }
          stacks[i] = st.filter(c => c.life > 0);
          for (const c of stacks[i]) {
            if (k >= MAX) break;
            const s = c.out ? Math.max(.001, c.life) : 1;
            p.set(x + c.dx, c.y + step * .5, 0); e.set(0, c.rot + (c.out ? (1 - c.life) * 2 : 0), 0); q.setFromEuler(e); sc.set(rx * s, rx * s, rx * s);
            m4.compose(p, q, sc); mesh.setMatrixAt(k++, m4);
          }
          const top = (stacks[i].filter(c => !c.out).length) * step;
          const r = rings[i];
          if (E.phase === 0) { const u = Math.min(1, E.p / .3); r.visible = true; r.position.set(x, top + 1, 0); r.scale.setScalar(rx * (1.02 + u * .9)); r.material.opacity = (1 - u) * .9; }
          else r.visible = false;
          bases[i].position.set(x, -rx * .13, 0); bases[i].scale.set(rx * 1.38, rx * 1.1, rx * 1.38);
          shadows[i].position.set(x, -rx * .26, 0); shadows[i].scale.setScalar(rx * 3.8);
        }
        mesh.count = k; mesh.instanceMatrix.needsUpdate = true;
      };
    }
  });
}

// 3. veARG: a dark veARG coin sealed in a clear capsule, a satin lock band whose six month-ticks light up,
//    light trails arriving from every pool
export function lock(canvas) {
  mount(canvas, {
    bright: true, bg: '#0b0d10', fov: 28, cam: camAt(11), look: [0, 0, 0], exposure: 1.0,
    build(ctx) {
      const { scene } = ctx, kit = coins();
      const bl = backlight(12, 12, '#0b0d10', '#4c5888', .6); bl.position.set(0, .3, -4); scene.add(bl);
      const g = new THREE.Group(); scene.add(g);
      // capsule: a lathed puck with soft edges
      const Rc = 1.62, Hc = .56, er = .2, pts = [];
      pts.push(new THREE.Vector2(0, -Hc / 2));
      for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + i / 10 * Math.PI / 2; pts.push(new THREE.Vector2(Rc - er + Math.cos(a) * er, -Hc / 2 + er + Math.sin(a) * er)); }
      for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI / 2; pts.push(new THREE.Vector2(Rc - er + Math.cos(a) * er, Hc / 2 - er + Math.sin(a) * er)); }
      pts.push(new THREE.Vector2(0, Hc / 2));
      const cap = new THREE.Mesh(new THREE.LatheGeometry(pts, 128), set.frost({ roughness: .2, thickness: .5, attenuationDistance: 8 }));
      const face = kit.face, side = kit.side;
      const coin = new THREE.Mesh(coinGeo(1.15, .15, 96), [side, face, face]);
      const band = new THREE.Mesh(new THREE.CylinderGeometry(Rc + .015, Rc + .015, .2, 128, 1, true), new THREE.MeshPhysicalMaterial({ color: 0xd8dde4, metalness: 1, roughness: .3, side: THREE.DoubleSide }));
      const ticks = [], tg = new THREE.BoxGeometry(.06, .1, .03), off = set.silver({ roughness: .3 }), on = set.light(2.2);
      for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, m = new THREE.Mesh(tg, off); m.position.set(Math.cos(a) * (Rc + .03), 0, Math.sin(a) * (Rc + .03)); m.lookAt(0, 0, 0); ticks.push(m); }
      const puck = new THREE.Group(); puck.add(cap, coin, band, ...ticks); puck.rotation.x = Math.PI / 2; g.add(puck);
      // light trails from six pools
      const NT = 6, PER = 7, trail = new THREE.InstancedMesh(new THREE.SphereGeometry(.035, 12, 8), set.light(2.4), NT * PER); scene.add(trail);
      const ends = Array.from({ length: NT }, (_, i) => { const a = i / NT * Math.PI * 2 + .3; return new THREE.Vector3(Math.cos(a) * 5.2, Math.sin(a * 1.7) * 1.6, Math.sin(a) * 2.2 - 1); });
      const m4 = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3();
      let pulse = 0;
      return (t, dt) => {
        g.rotation.y = Math.sin(t * .32) * .55 + ctx.ptr.x * .35; g.rotation.x = -.22 + Math.sin(t * .25) * .08 - ctx.ptr.y * .15;
        puck.position.y = Math.sin(t * .8) * .06;
        const lk = (t / 12) % 1;
        ticks.forEach((m, i) => { m.material = lk * 6 > i ? on : off; });
        let k = 0;
        for (let i = 0; i < NT; i++) for (let j = 0; j < PER; j++) {
          const u = (t * .28 + i * .19) % 1, lag = j * .018, uu = Math.max(0, u - lag), e = eo(uu);
          p.copy(ends[i]).multiplyScalar(1 - e); p.y += Math.sin(uu * Math.PI) * .4;
          const sc = (1 - j / PER) * Math.sin(uu * Math.PI) + .001; s.set(sc, sc, sc);
          if (j === 0 && u > .985) pulse = 1;
          m4.compose(p, q, s); trail.setMatrixAt(k++, m4);
        }
        trail.instanceMatrix.needsUpdate = true;
        pulse *= Math.pow(.2, dt); band.material.emissive = band.material.emissive || new THREE.Color(); band.material.emissive.setRGB(.12 * pulse, .16 * pulse, .45 * pulse);
      };
    }
  });
}

// 4. The Machine: revenue arrives, buys ARG, and every coin drops into a glass column that only fills
export function machine(canvas) {
  mount(canvas, {
    bright: true, bg: '#0b0d10', fov: 28, cam: [0, 2.7, 9.2], look: [.6, .2, 0], exposure: 1.0,
    build(ctx) {
      const { scene } = ctx, kit = coins();
      const X = 1.4, ringY = 2.35, tubeTop = 1.55;
      const bl = backlight(9, 9, '#0b0d10', '#4c5888', .6); bl.position.set(X, .2, -3); scene.add(bl);
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(.92, .92, 8, 96, 1, true), set.frost({ side: THREE.DoubleSide, thickness: .12, roughness: .17, attenuationDistance: 30 }));
      tube.position.set(X, tubeTop - 4, 0); scene.add(tube);
      const lip = new THREE.Mesh(new THREE.TorusGeometry(.92, .04, 16, 120), set.silver()); lip.rotation.x = Math.PI / 2; lip.position.set(X, tubeTop, 0); scene.add(lip);
      const buy = new THREE.Mesh(new THREE.TorusGeometry(.42, .07, 24, 100), set.accent()); buy.position.set(X, ringY, 0); scene.add(buy);
      const rail = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, 9, 8), set.light(.6)); rail.rotation.z = Math.PI / 2; rail.position.set(X - 4.9, ringY, 0); scene.add(rail);
      const NB = 14, beads = new THREE.InstancedMesh(new THREE.SphereGeometry(.07, 16, 12), set.light(2), NB); scene.add(beads);
      const geo = coinGeo(.72, .13, 72), MAX = 60, mesh = new THREE.InstancedMesh(geo, kit.mats, MAX); mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(mesh);
      const list = []; let spawn = 0, base = 0, seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      const m4 = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Euler(), one = new THREE.Vector3(1, 1, 1);
      for (let i = 0; i < 34; i++) list.push({ y: 0, vy: 0, landed: true, rx: 0, rz: 0, ry: rnd() * TAU });
      base = 1.08 - 34 * .135;
      return (t, dt) => {
        buy.rotation.y = t * .9; buy.rotation.x = Math.sin(t * .6) * .3;
        for (let i = 0; i < NB; i++) { const u = (t * .22 + i / NB) % 1; p.set(L(-5.6, X - .45, u), ringY, 0); const s = u < .92 ? 1 : (1 - u) / .08; m4.compose(p, q, one.set(s, s, s)); beads.setMatrixAt(i, m4); }
        beads.instanceMatrix.needsUpdate = true;
        spawn += dt; if (spawn > 1.05) { spawn = 0; list.push({ y: ringY - base, vy: 0, landed: false, rx: (rnd() - .5) * 2.4, rz: (rnd() - .5) * 1.6, ry: rnd() * TAU }); }
        const landedN = list.filter(c => c.landed).length;
        const target = 1.08 - landedN * .135; base += (target - base) * Math.min(1, dt * 2.5);
        let idx = 0, k = 0;
        for (const c of list) {
          const rest = idx * .135;
          if (!c.landed) { c.vy -= 9 * dt; c.y += c.vy * dt; const prog = Math.min(1, (ringY - base - c.y) / Math.max(.1, ringY - base - rest)); c.rx *= Math.pow(.02, dt); c.rz *= Math.pow(.02, dt); if (c.y <= rest) { c.y = rest; c.landed = true; c.rx = c.rz = 0; } }
          if (c.landed) { c.y = rest; idx++; }
          const wy = c.y + base;
          if (wy < -6) continue;
          p.set(X + (c.landed ? Math.sin(c.ry * 3) * .03 : 0), wy, 0); e.set(c.rx, c.ry, c.rz); q.setFromEuler(e);
          m4.compose(p, q, one.set(1, 1, 1)); if (k < MAX) mesh.setMatrixAt(k++, m4);
        }
        while (list.length > 70) { list.shift(); base += .135; }
        mesh.count = k; mesh.instanceMatrix.needsUpdate = true;
      };
    }
  });
}

// 5. Native vs multichain: glass spheres. Out: value drifts away. In: value circles inside and stays.
function sphereScene(canvas, bg, leak) {
  mount(canvas, {
    bright: true, bg, fov: 28, cam: camAt(11), look: [0, 0, 0], exposure: 1.05,
    build(ctx) {
      const { scene } = ctx, g = new THREE.Group(); scene.add(g);
      const orb = new THREE.Mesh(new THREE.SphereGeometry(1.7, 96, 64), set.frost({ roughness: .16, thickness: .6, attenuationDistance: 8 })); g.add(orb);
      const halo = new THREE.Mesh(new THREE.TorusGeometry(1.95, .018, 12, 200), set.silver()); halo.rotation.x = Math.PI / 2 - .25; g.add(halo);
      const N = leak ? 90 : 64, pm = new THREE.InstancedMesh(new THREE.SphereGeometry(.07, 16, 12), leak ? set.silver() : set.light(3.2), N); scene.add(pm);
      const sh = shadowMesh(4.2); sh.position.set(leak ? -1.6 : 0, -2.25, 0); scene.add(sh);
      const m4 = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3();
      const seeds = Array.from({ length: N }, (_, i) => ({ a: i * 2.399, b: (i * .618) % 1, c: (i * .37) % 1 }));
      return (t) => {
        g.rotation.y = ctx.ptr.x * .3; g.position.x = leak ? -1.6 : 0;
        for (let i = 0; i < N; i++) {
          const sd = seeds[i];
          if (leak) {
            // born inside, drifts out through the shell and away to the right
            const u = (t * .09 + sd.b) % 1, r = u < .35 ? u / .35 * 1.4 : 1.4 + (u - .35) * 14;
            const a = sd.a, el = (sd.c - .5) * 1.4;
            p.set(-1.6 + Math.cos(a) * Math.min(r, 1.5) * .6 + Math.max(0, r - 1.4) * 1.0, Math.sin(el) * Math.min(r, 1.4) * .9 + Math.sin(a) * Math.max(0, r - 1.4) * .12, Math.sin(a) * Math.min(r, 1.5) * .6 - Math.max(0, r - 1.4) * .5);
            const k = u < .35 ? 1 : Math.max(.001, 1 - (u - .35) / .65);
            s.setScalar(k * (.7 + sd.c * .6));
          } else {
            // a closed loop inside the sphere: a ring flow that never leaves
            const ring = i % 2, a = t * (ring ? .42 : -.33) + i / N * TAU * 2, rr = ring ? 1.12 : .82, tl = ring ? .42 : -.6;
            p.set(Math.cos(a) * rr, Math.sin(a) * rr * Math.sin(tl), Math.sin(a) * rr * Math.cos(tl));
            s.setScalar(ring ? 1.25 : 1);
          }
          m4.compose(p, q, s); pm.setMatrixAt(i, m4);
        }
        pm.instanceMatrix.needsUpdate = true;
        halo.rotation.z = t * .1;
      };
    }
  });
}
export const nativeOut = c => sphereScene(c, '#eef0f3', true);
export const nativeIn = c => sphereScene(c, '#ffffff', false);
