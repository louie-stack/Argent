// Shared product studio for every 3D asset on the page: same lighting, same materials as the hero coins.
import * as THREE from '../vendor/three.module.min.js';

export { THREE };

function envDark(pmrem) {
  const s = new THREE.Scene(); s.background = new THREE.Color('#030405');
  const box = (w, h, x, y, z, ry, rx, I, col = 0xffffff) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(I), side: THREE.DoubleSide })); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); s.add(m); };
  box(34, 14, 0, 9, 1, 0, Math.PI / 2, 1.5); box(30, 10, 0, 4, -9, 0, 0, .35);
  box(4, 14, -9, 1, 2, Math.PI / 2, 0, 2.6); box(2.2, 12, 9, 0, -1, -Math.PI / 2, 0, 2.0, 0xdfe8ff);
  box(16, 3, 0, -1, 9, Math.PI, 0, 1.1); box(20, 6, 0, -8, 0, 0, -Math.PI / 2, .12); box(3, 3, 6, 6, -8, 0, 0, 1.4, 0x9fb4ff);
  return pmrem.fromScene(s, .02).texture;
}
function envBright(pmrem) {
  const s = new THREE.Scene(); s.background = new THREE.Color('#9aa1ab');
  const flag = (w, h, x, y, z, ry, rx, c) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide })); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); s.add(m); };
  flag(30, 12, 0, 9, 1, 0, Math.PI / 2, new THREE.Color(2.4, 2.4, 2.4));
  flag(8, 16, -9, 0, 2, Math.PI / 2, 0, new THREE.Color('#0d0f12'));
  flag(6, 16, 9, 0, 0, -Math.PI / 2, 0, new THREE.Color('#1a1d22'));
  flag(10, 3, 0, 3, -9, 0, 0, new THREE.Color('#c3c8d0'));
  flag(30, 6, 0, -8, 0, 0, -Math.PI / 2, new THREE.Color('#6a717c'));
  flag(16, 4, 0, -1, 9, Math.PI, 0, new THREE.Color(1.8, 1.8, 1.9));
  flag(3, 3, 7, 5, -6, 0, 0, new THREE.Color(.6, .8, 2.2));
  return pmrem.fromScene(s, .02).texture;
}

export const mats = {
  chrome: () => new THREE.MeshPhysicalMaterial({ color: 0xe8ebf0, metalness: 1, roughness: .1 }),
  satin: () => new THREE.MeshPhysicalMaterial({ color: 0xdfe3e9, metalness: 1, roughness: .32 }),
  black: () => new THREE.MeshPhysicalMaterial({ color: 0x15171b, metalness: 1, roughness: .18, clearcoat: .6, clearcoatRoughness: .1 }),
  azure: () => new THREE.MeshPhysicalMaterial({ color: 0x3a5cff, metalness: .1, roughness: .16, clearcoat: 1, clearcoatRoughness: .06 }),
  glass: (o = {}) => new THREE.MeshPhysicalMaterial(Object.assign({ color: 0xffffff, metalness: 0, roughness: .04, transmission: 1, thickness: 1.4, ior: 1.5, attenuationColor: new THREE.Color('#dfe6ff'), attenuationDistance: 4, specularIntensity: 1, envMapIntensity: 1.3, transparent: false }, o)),
  frost: (o = {}) => new THREE.MeshPhysicalMaterial(Object.assign({ color: 0xffffff, metalness: 0, roughness: .38, transmission: 1, thickness: .9, ior: 1.45, attenuationColor: new THREE.Color('#d6defa'), attenuationDistance: 2.5, envMapIntensity: 1.2 }, o)),
  glow: (c = 0x6f8bff, i = 2.2) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), toneMapped: false })
};

// coin textures + geometry shared with the hero
let coinKit = null;
export function coins() {
  if (coinKit) return coinKit;
  const tl = new THREE.TextureLoader();
  const prep = (t, rot) => { t.colorSpace = THREE.NoColorSpace; t.flipY = false; t.anisotropy = 8; t.center.set(.5, .5); t.rotation = rot; return t; };
  const fN = prep(tl.load('img/coin_n.png'), -Math.PI / 2), fR = prep(tl.load('img/coin_r.png'), -Math.PI / 2);
  const eN = tl.load('img/edge_n.png'); eN.colorSpace = THREE.NoColorSpace; eN.wrapS = THREE.RepeatWrapping;
  const side = new THREE.MeshPhysicalMaterial({ color: 0xe6e9ee, metalness: 1, roughness: .22, normalMap: eN });
  const face = new THREE.MeshPhysicalMaterial({ color: 0xe6e9ee, metalness: 1, roughness: 1, roughnessMap: fR, normalMap: fN, normalScale: new THREE.Vector2(1.1, 1.1), clearcoat: .3, clearcoatRoughness: .2 });
  coinKit = { side, face, mats: [side, face, face] };
  return coinKit;
}
export function coinGeo(r = 1, t = .14, seg = 64) { const g = new THREE.CylinderGeometry(r, r, t, seg, 1); return g; } // axis = y (lies flat)

// mount a little studio scene on a canvas: resize, pause offscreen, pointer in [-1,1]
export function mount(canvas, { bright = false, fov = 30, cam = [0, 0, 10], look = [0, 0, 0], exposure = 1, bg = null, build }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = exposure; renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene(), pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = bright ? envBright(pmrem) : envDark(pmrem);
  if (bg) scene.background = new THREE.Color(bg);
  const camera = new THREE.PerspectiveCamera(fov, 1, .1, 200); camera.position.set(...cam); camera.lookAt(...look);
  const ptr = { x: 0, y: 0, tx: 0, ty: 0, inside: false };
  const host = canvas.parentElement || canvas;
  host.addEventListener('pointermove', e => { const r = canvas.getBoundingClientRect(); ptr.tx = ((e.clientX - r.left) / r.width) * 2 - 1; ptr.ty = -((e.clientY - r.top) / r.height) * 2 + 1; ptr.inside = true; });
  host.addEventListener('pointerleave', () => { ptr.tx = 0; ptr.ty = 0; ptr.inside = false; });
  const ctx = { scene, camera, renderer, ptr, w: 1, h: 1 };
  const update = build(ctx);
  const size = () => { const r = canvas.getBoundingClientRect(); ctx.w = r.width; ctx.h = r.height; renderer.setSize(r.width, r.height, false); if (ctx.camera.isPerspectiveCamera) { ctx.camera.aspect = r.width / Math.max(1, r.height); ctx.camera.updateProjectionMatrix(); } ctx.onResize && ctx.onResize(); };
  size(); addEventListener('resize', size); new ResizeObserver(size).observe(canvas);
  let running = false, last = performance.now(), t = 0;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const loop = now => {
    if (!running) return;
    const dt = Math.min((now - last) / 1000, 1 / 30); last = now; t += reduce ? 0 : dt;
    ptr.x += (ptr.tx - ptr.x) * .06; ptr.y += (ptr.ty - ptr.y) * .06;
    update(t, dt); renderer.render(scene, ctx.camera); requestAnimationFrame(loop);
  };
  new IntersectionObserver(([e]) => { const was = running; running = e.isIntersecting; if (running && !was) { last = performance.now(); requestAnimationFrame(loop); } }, { rootMargin: '120px' }).observe(canvas);
  update(0, 0); renderer.render(scene, ctx.camera);
  return ctx;
}

// a soft studio backlight card, opaque (glass only refracts opaque things), fading into the scene background
export function backlight(w, h, bg = '#0b0d10', glow = '#5d6a99', k = .55) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, 256, 256);
  const r = g.createRadialGradient(128, 128, 0, 128, 128, 128); r.addColorStop(0, glow); r.addColorStop(k, bg); r.addColorStop(1, bg);
  g.globalAlpha = 1; g.fillStyle = r; g.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
}
export const ss = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
export const eo = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(1 - x, 3);
