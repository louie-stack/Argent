// The Argent object set: every icon and scene asset is made from the same three things.
//   frosted glass (the body), polished silver (trim, the coins), azure light (the accent)
import { THREE } from './studio.js';
import { SVGLoader } from '../vendor/SVGLoader.js';

export const set = {
  frost: (o = {}) => new THREE.MeshPhysicalMaterial(Object.assign({
    color: 0xf3f6ff, metalness: 0, roughness: .42, transmission: 1, thickness: 1.2, ior: 1.45,
    clearcoat: 1, clearcoatRoughness: .05, specularIntensity: 1, envMapIntensity: 1.35,
    attenuationColor: new THREE.Color('#cfd9ff'), attenuationDistance: 2.6
  }, o)),
  accent: (o = {}) => new THREE.MeshPhysicalMaterial(Object.assign({
    color: 0x4466ff, metalness: 0, roughness: .22, transmission: .7, thickness: 1.2, ior: 1.5,
    clearcoat: 1, clearcoatRoughness: .04, emissive: new THREE.Color(0x1f3dff), emissiveIntensity: .32,
    attenuationColor: new THREE.Color('#3a5cff'), attenuationDistance: .7, envMapIntensity: 1.2
  }, o)),
  silver: (o = {}) => new THREE.MeshPhysicalMaterial(Object.assign({ color: 0xeef1f5, metalness: 1, roughness: .16 }, o)),
  light: (i = 2.2) => new THREE.MeshBasicMaterial({ color: new THREE.Color(0x5f7dff).multiplyScalar(i), toneMapped: false })
};

// ---- logo shapes from the real marks ----
const LTC = 'M42,42.7,37.7,57.2h23a1.16,1.16,0,0,1,1.2,1.12v.38l-2,6.9a1.49,1.49,0,0,1-1.5,1.1H23.2l5.9-20.1-6.6,2L24,44l6.6-2,8.3-28.2a1.51,1.51,0,0,1,1.5-1.1h8.9a1.16,1.16,0,0,1,1.2,1.12v.38L43.5,38l6.6-2-1.4,4.8Z';
const LITVM = [
  'M12.8471 35.1047V8.88962C12.8471 7.70799 11.4237 7.11043 10.5802 7.93798L0.399504 17.9266C0.14397 18.1773 0 18.5203 0 18.8783V47.4064C0 48.1427 0.596893 48.7396 1.33319 48.7396H29.2815C29.624 48.7396 29.9533 48.6078 30.2013 48.3715L40.3113 38.7362C41.1823 37.906 40.5947 36.4379 39.3915 36.4379H14.1803C13.444 36.4379 12.8471 35.841 12.8471 35.1047Z',
  'M23.6716 0.355228L14.7144 9.4617C14.5156 9.66374 14.6588 10.0053 14.9422 10.0053H26.8009C26.9774 10.0053 27.1205 10.1483 27.1205 10.3248V22.4668C27.1205 22.6433 27.2635 22.7863 27.44 22.7863H39.4222C39.5987 22.7863 39.7417 22.9294 39.7417 23.1058V34.3166C39.7417 34.6013 40.0859 34.7439 40.2872 34.5426L49.2339 25.5959C49.2938 25.5359 49.3275 25.4547 49.3275 25.3699V12.881C49.3275 12.7046 49.1844 12.5615 49.008 12.5615H37.0258C36.8493 12.5615 36.7062 12.4184 36.7062 12.242V0.579291C36.7062 0.402822 36.5632 0.259766 36.3867 0.259766H23.8994C23.8137 0.259766 23.7316 0.294159 23.6716 0.355228Z'
];
const shapesOf = d => { const data = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`); return data.paths.flatMap(p => SVGLoader.createShapes(p)); };

// Ramer-Douglas-Peucker, for the traced Argent mark
function rdp(pts, eps) {
  if (pts.length < 3) return pts;
  const a = pts[0], b = pts[pts.length - 1]; let dmax = 0, idx = 0;
  const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
  for (let i = 1; i < pts.length - 1; i++) { const d = Math.abs(dy * pts[i].x - dx * pts[i].y + b.x * a.y - b.y * a.x) / len; if (d > dmax) { dmax = d; idx = i; } }
  if (dmax <= eps) return [a, b];
  return rdp(pts.slice(0, idx + 1), eps).slice(0, -1).concat(rdp(pts.slice(idx), eps));
}
function cleanShape(s, eps) {
  const { shape, holes } = s.extractPoints(8);
  const out = new THREE.Shape(rdp(shape, eps));
  holes.forEach(h => out.holes.push(new THREE.Path(rdp(h, eps))));
  return out;
}

// extrude, flip out of SVG space, centre on a common box, scale to a target height
function extrude(shapes, depth, bevel, size, box) {
  const g = new THREE.ExtrudeGeometry(shapes, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel * .8, bevelSegments: 6, curveSegments: 24 });
  g.rotateX(Math.PI);
  const b = box || (g.computeBoundingBox(), g.boundingBox);
  const c = new THREE.Vector3(); b.getCenter(c);
  g.translate(-c.x, -c.y, -c.z);
  const h = b.max.y - b.min.y; g.scale(size / h, size / h, size / h);
  g.computeVertexNormals();
  return g;
}
const unionBox = shapesList => { const b = new THREE.Box3(); shapesList.forEach(ss => { const g = new THREE.ExtrudeGeometry(ss, { depth: 1, bevelEnabled: false }); g.rotateX(Math.PI); g.computeBoundingBox(); b.union(g.boundingBox); g.dispose(); }); return b; };

export function ltcMark(size = 1, depth = 3) { return extrude(shapesOf(LTC), depth, .9, size); }

// LitVM: two pieces sharing one frame, so they can carry different materials
export function litvmMark(size = 1, depth = 8) {
  const parts = LITVM.map(shapesOf), box = unionBox(parts);
  return parts.map(ss => extrude(ss, depth, 1.6, size, box.clone().expandByVector(new THREE.Vector3(0, 0, 0))));
}

// Argent: traced mark loaded from img/mark.svg, simplified to clean edges
export async function argentMark(size = 1, depth = 14) {
  const txt = await (await fetch(window.__argentMark || 'img/mark.svg')).text();
  const data = new SVGLoader().parse(txt);
  const shapes = data.paths.flatMap(p => SVGLoader.createShapes(p)).map(s => cleanShape(s, .45));
  // split into separate solids by size: the large blade and the small foot
  shapes.sort((a, b) => area(b) - area(a));
  const box = unionBox(shapes.map(s => [s]));
  return shapes.map(s => extrude([s], depth, 2.2, size, box));
}
const area = s => Math.abs(THREE.ShapeUtils.area(s.extractPoints(4).shape));

// a glass coin: lathed body with a soft rim, silver edge band, the face recessed slightly
export function glassCoinGeo(r = 1, t = .2) {
  const p = [], h = t / 2, e = t * .45;
  p.push(new THREE.Vector2(0, h * .78));
  p.push(new THREE.Vector2(r * .8, h * .78));
  p.push(new THREE.Vector2(r * .84, h));
  for (let i = 0; i <= 8; i++) { const a = Math.PI / 2 - i / 8 * Math.PI / 2; p.push(new THREE.Vector2(r - e + Math.cos(a) * e, h - e + Math.sin(a) * e)); }
  for (let i = 1; i <= 8; i++) { const a = -i / 8 * Math.PI / 2; p.push(new THREE.Vector2(r - e + Math.cos(a) * e, -h + e + Math.sin(a) * e)); }
  p.push(new THREE.Vector2(r * .84, -h)); p.push(new THREE.Vector2(r * .8, -h * .78)); p.push(new THREE.Vector2(0, -h * .78));
  return new THREE.LatheGeometry(p, 128);
}

// soft contact shadow under every object
let shTex = null;
export function contact(scale = 1, dark = false) {
  if (!shTex) {
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(10,14,30,.5)'); r.addColorStop(.45, 'rgba(10,14,30,.16)'); r.addColorStop(1, 'rgba(10,14,30,0)');
    g.fillStyle = r; g.fillRect(0, 0, 128, 128); shTex = new THREE.CanvasTexture(c);
  }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false, toneMapped: false, opacity: dark ? .9 : 1 }));
  m.rotation.x = -Math.PI / 2; m.scale.setScalar(scale); return m;
}

// common camera: every object seen from the same raised three-quarter angle
export const VIEW = { elev: THREE.MathUtils.degToRad(20) };
export const camAt = (dist, lookY = 0) => [0, lookY + Math.sin(VIEW.elev) * dist, Math.cos(VIEW.elev) * dist];
