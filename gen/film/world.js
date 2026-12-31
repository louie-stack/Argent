// The film world: a dark slate room, a ceramic pool of liquid, struck coins, and headlines that stand in the room.
// Every frame is the average of N passes with the time, lens, light and sub-pixel jittered: real soft shadows, depth of field, motion blur.
import * as THREE from '/vendor/three.module.min.js';
export { THREE };
export const cl = x => x < 0 ? 0 : x > 1 ? 1 : x, ease = x => { x = cl(x); return x * x * x * (x * (6 * x - 15) + 10); }, out = x => 1 - Math.pow(1 - cl(x), 3), L = (a, b, k) => a + (b - a) * k, TAU = Math.PI * 2;
export const seg = (t, a, b) => ease((t - a) / (b - a));
export function key(t, ks) { if (t <= ks[0][0]) return ks[0][1]; for (let i = 1; i < ks.length; i++) if (t < ks[i][0]) { const k = seg(t, ks[i - 1][0], ks[i][0]), a = ks[i - 1][1], b = ks[i][1]; return Array.isArray(a) ? a.map((v, j) => L(v, b[j], k)) : L(a, b, k); } return ks[ks.length - 1][1]; }
export const W = 1920, H = 1080, LY = .30;            // LY: liquid level

export async function makeWorld(canvas) {
  const R = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  R.setSize(W, H, false); R.setPixelRatio(1); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.autoClear = true;
  const BG = new THREE.Color('#363d49'), scene = new THREE.Scene(); scene.background = BG; scene.fog = new THREE.Fog(BG, 9, 24);
  const pm = new THREE.PMREMGenerator(R), st = new THREE.Scene(); st.background = new THREE.Color('#3d444f');
  const box = (w, h, x, y, z, ry, rx, I, c = 0xffffff) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(I), side: THREE.DoubleSide })); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); st.add(m); };
  box(30, 12, 0, 9, 1, 0, Math.PI / 2, 1.5); box(30, 10, 0, 4, -9, 0, 0, .4); box(4, 14, -9, 1, 2, Math.PI / 2, 0, 2.2); box(2.4, 12, 9, 0, -1, -Math.PI / 2, 0, 1.6, 0xdfe8ff);
  box(16, 3, 0, -1, 9, Math.PI, 0, .8); box(20, 6, 0, 4.2, 10, Math.PI, 0, .3); box(11, 1.3, -2, 2.6, 9.6, Math.PI, 0, 1.5); box(9, .8, 3, 5.2, 9.4, Math.PI, 0, 1.1); box(3, 3, 6, 6, -8, 0, 0, 1.2, 0x9fb4ff);
  scene.environment = pm.fromScene(st, .02).texture; scene.environmentIntensity = .9;
  const keyL = new THREE.DirectionalLight(0xffffff, 1.7), KP = new THREE.Vector3(-5, 10, 6); keyL.castShadow = true; keyL.shadow.mapSize.set(2048, 2048);
  Object.assign(keyL.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 30 }); keyL.shadow.bias = -.0006; keyL.shadow.normalBias = .01; scene.add(keyL);

  // ---- materials and coins ----
  const tl = new THREE.TextureLoader(), wait = [];
  const load = u => { let r; wait.push(new Promise(ok => r = ok)); return tl.load(u, r, undefined, r); };
  const prep = (u, rot) => { const t = load(u); t.colorSpace = THREE.NoColorSpace; t.flipY = false; t.anisotropy = 16; t.center.set(.5, .5); t.rotation = rot; return t; };
  const eN = load('/img/edge_n.png'); eN.colorSpace = THREE.NoColorSpace; eN.wrapS = THREE.RepeatWrapping;
  const T = .13, geo = new THREE.CylinderGeometry(1, 1, T, 200, 1); geo.rotateX(Math.PI / 2);
  { const n = geo.attributes.normal, q = geo.attributes.position; for (let i = 0; i < n.count; i++) if (Math.abs(n.getZ(i)) > .9) { const v = new THREE.Vector3(q.getX(i) * .15, q.getY(i) * .15, Math.sign(n.getZ(i))).normalize(); n.setXYZ(i, v.x, v.y, v.z); } }
  const SILVER = 0xe6e9ee, AZ = 0x3e60ff, TX = {};
  const files = Object.fromEntries(['arg', 'zkltc', 'usdc', 'ltc', 'litvm', 'yours'].map(k => [k, [`@${k}_n`, `@${k}_r`]])); files.back = ['@back_n', '@back_r'];
  const all = [];   // everything a shot may use: hidden before each shot, which then shows what it needs
  const tex = (k, s) => TX[k + s] || (TX[k + s] = files[k].map(f => prep(f[0] === '@' ? `/__film/tex/${f.slice(1)}.webp` : `/img/${f}.webp`, s * Math.PI / 2)));
  const metal = (k, s, c) => { const [n, r] = tex(k, s); return new THREE.MeshPhysicalMaterial({ color: c, metalness: 1, roughness: 1, roughnessMap: r, normalMap: n, normalScale: new THREE.Vector2(1.25, 1.25), clearcoat: .4, clearcoatRoughness: .15 }); };
  // a face that starts as a plain polished blank and takes its relief when k goes 0 -> 1
  const blankable = m => { const u = m.userData.k = { value: 0 }; m.onBeforeCompile = s => { s.uniforms.uK = u; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uK;').replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nfloat kR=distance(vRoughnessMapUv,vec2(.5))*2.; float kM=mix(uK,1.,smoothstep(.855,.87,kR)); roughnessFactor=mix(.24,roughnessFactor,kM);').replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=normalize(mix(nonPerturbedNormal,normal,kM));'); }; m.needsUpdate = true; return m; };
  const sideM = c => new THREE.MeshPhysicalMaterial({ color: c, metalness: 1, roughness: .2, normalMap: eN });
  function coin(k = 'arg', r = .6) {
    const c = k === 'zkltc' ? AZ : SILVER, g = new THREE.Group(), m = new THREE.Mesh(geo, [sideM(c), metal(k, -1, c), metal(k === 'arg' ? 'back' : k, 1, c)]);
    m.castShadow = true; m.scale.setScalar(r); g.add(m); g.r = r; g.m = m; scene.add(g); all.push(g); return g;
  }
  const ceramic = new THREE.MeshPhysicalMaterial({ color: 0xdfe3ea, roughness: .36, clearcoat: .45, clearcoatRoughness: .25 });
  const glow = (c = 0x4e6dff) => new THREE.MeshBasicMaterial({ color: c, fog: false });
  function collar(r) {
    const g = new THREE.Group(), pts = [[.75, -.1], [.75, .1], [.78, .13], [.95, .13], [1, .08], [1, -.08], [.95, -.13], [.78, -.13], [.75, -.1]].map(p => new THREE.Vector2(...p)), a = new THREE.LatheGeometry(pts, 200); a.rotateX(Math.PI / 2);
    const m = new THREE.Mesh(a, ceramic); m.castShadow = true; g.add(m); g.keys = [];
    for (let i = 0; i < 6; i++) { const k = new THREE.Mesh(new THREE.TorusGeometry(.87, .026, 14, 60, Math.PI / 3 - .16), new THREE.MeshStandardMaterial({ color: 0x6f7886, metalness: .8, roughness: .3, emissive: 0x3a5cff, emissiveIntensity: 0 })); k.position.z = .13; k.rotation.z = Math.PI / 2 - (i + 1) * Math.PI / 3 + .08; g.add(k); g.keys.push(k.material); }
    g.scale.setScalar(r); scene.add(g); all.push(g); return g;
  }

  // ---- mirrors: one for the floor, one for the liquid ----
  const mirror = y => ({ y, rt: new THREE.WebGLRenderTarget(W / 2, H / 2, { type: THREE.HalfFloatType, samples: 4 }), cam: new THREE.PerspectiveCamera(), m: new THREE.Matrix4() });
  const MF = mirror(0), ML = mirror(LY), J = { value: new THREE.Vector2() };
  const noGlass = [], liquids = [];
  const floorG = new THREE.Group(); scene.add(floorG);
  function floorMesh() {
    const m = new THREE.MeshStandardMaterial({ color: 0x2a303b, roughness: .8, metalness: 0, envMapIntensity: .35 });
    m.onBeforeCompile = s => { Object.assign(s.uniforms, { uM: { value: MF.rt.texture }, uTM: { value: MF.m }, uJ: J });
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform mat4 uTM; varying vec4 vM; varying vec3 vWp;').replace('#include <project_vertex>', '#include <project_vertex>\nvec4 wp0=modelMatrix*vec4(transformed,1.); vWp=wp0.xyz; vM=uTM*wp0;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uM; uniform vec2 uJ; varying vec4 vM; varying vec3 vWp;')
        .replace('#include <opaque_fragment>', 'vec2 mu=vM.xy/vM.w; vec3 rf=texture2D(uM,mu+uJ*vec2(.011,.02)).rgb; float ndv=clamp(dot(normalize(cameraPosition-vWp),vec3(0.,1.,0.)),0.,1.); float fr=.07+.5*pow(1.-ndv,3.); outgoingLight=mix(outgoingLight,rf,fr);\n#include <opaque_fragment>'); };
    const f = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), m); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; floorG.add(f); return f;
  }
  const floor = floorMesh(); noGlass.push(floor);

  function pool(r = 2.2, tint = 0x1026b4) {
    const g = new THREE.Group(), p = [[0, .02], [r - .24, .02], [r - .16, .06], [r - .13, .38], [r - .1, .425], [r - .05, .44], [r + .04, .44], [r + .09, .425], [r + .12, .38], [r + .13, .12], [r + .1, .04], [r + .05, 0], [0, 0]].reverse().map(q => new THREE.Vector2(...q));
    const b = new THREE.Mesh(new THREE.LatheGeometry(p, 240), ceramic); b.castShadow = b.receiveShadow = true; g.add(b);
    const gm = glow(), ring = new THREE.Mesh(new THREE.TorusGeometry(r + .13, .014, 12, 240), gm); ring.rotation.x = Math.PI / 2; ring.position.y = .24; g.add(ring);
    const N = 16, U = { uM: { value: ML.rt.texture }, uTM: { value: ML.m }, uJ: J, uH: { value: Array.from({ length: N }, () => new THREE.Vector4(0, 0, -99, 0)) }, uT: { value: 0 }, uC: { value: new THREE.Color(tint) }, uG: { value: 0 }, uR: { value: r } };
    const lm = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: true,
      vertexShader: 'uniform mat4 uTM; varying vec4 vM; varying vec3 vP; varying vec2 vL; void main(){ vL=position.xy*vec2(1.,-1.); vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; vM=uTM*w; gl_Position=projectionMatrix*viewMatrix*w; }',
      fragmentShader: `uniform sampler2D uM; uniform vec2 uJ; uniform vec4 uH[${N}]; uniform float uT,uG,uR; uniform vec3 uC; varying vec4 vM; varying vec3 vP; varying vec2 vL;
        float hgt(vec2 p){ float h=.0035*sin(p.x*2.1+uT*.9)*sin(p.y*2.6-uT*.7)+.002*sin(p.x*4.3-p.y*3.1+uT*1.3); for(int i=0;i<${N};i++){ float a=uT-uH[i].z; if(a<0.||a>5.) continue; float d=length(p-uH[i].xy), f=a*1.5; h+=uH[i].w*.034*exp(-a*1.15)*sin((d-f)*9.)*exp(-pow((d-f*.72)*1.5,2.))/(1.+d*.5); } return h; }
        void main(){ float e=.012; float h0=hgt(vL); vec3 n=normalize(vec3(-(hgt(vL+vec2(e,0.))-h0)/e,1.,-(hgt(vL+vec2(0.,e))-h0)/e));
          vec3 v=normalize(cameraPosition-vP); float nv=clamp(dot(n,v),0.,1.); float fr=.05+.95*pow(1.-nv,4.); vec3 r=reflect(-v,n);
          vec2 mu=vM.xy/vM.w+n.xz*vec2(.22,-.30)+uJ*.003; vec3 rf=texture2D(uM,mu).rgb;
          float bx=smoothstep(.30,.42,r.y)*(1.-smoothstep(.62,.80,r.y))*smoothstep(-.95,-.4,r.x)*(1.-smoothstep(.15,.6,r.x));
          float d=length(vL)/uR; vec3 body=uC*(.55+1.1*pow(1.-clamp(d,0.,1.),1.2)+uG)*(1.+h0*9.); vec3 c=mix(body,rf,clamp(fr*1.1+.02,0.,1.))+vec3(.6,.7,1.)*bx*.05;
          c+=uC*2.2*smoothstep(.93,1.,d)*.35; gl_FragColor=vec4(c,.93); }` });
    const l = new THREE.Mesh(new THREE.CircleGeometry(r - .13, 160), lm); l.rotation.x = -Math.PI / 2; l.position.y = LY; l.renderOrder = 5; g.add(l); liquids.push(l);
    g.hits = []; g.glow = .55; g.fill = 1; g.sync = t => { const hs = g.hits.filter(h => t >= h[2] - .001 && t - h[2] < 5).slice(-N); U.uH.value.forEach((v, i) => hs[i] ? v.set(...hs[i]) : v.set(0, 0, -99, 0)); U.uT.value = t; gm.color.setRGB(.16, .26, 1).multiplyScalar(.25 + g.glow * 2.2); U.uG.value = g.boost || 0; l.position.y = L(.05, LY, g.fill); };
    scene.add(g); all.push(g); return g;
  }

  // ---- headlines: letters that stand in the room, behind the action ----
  await document.fonts.load('500 100px GS');
  const texts = [];
  function words(txt, h = 1, o = {}) {
    const c = document.createElement('canvas'), g = c.getContext('2d'), px = 300, f = `500 ${px}px GS`; g.font = f; g.letterSpacing = '-12px'; const w = Math.ceil(g.measureText(txt).width) + 40; c.width = w; c.height = px * 1.3; g.font = f; g.letterSpacing = '-12px'; g.fillStyle = '#fff'; g.textBaseline = 'alphabetic'; g.fillText(txt, 20, px);
    const t = new THREE.CanvasTexture(c); t.anisotropy = 16; t.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w / px * h, 1.3 * h), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, fog: false })); m.renderOrder = -1; m.scale.setScalar(Math.min(1, (o.max || 7.0) / (w / px * h))); texts.push(m);
    m.dx = o.dx || 0; m.free = o.free; m.position.set(0, o.y || 3.05, o.z || -3.2); m.base = m.position.clone(); m.show = (t, a, b) => { const i = out((t - a) / .9), u = seg(t, b - .5, b), k = i * (1 - u); m.visible = k > .002; m.material.opacity = k; m.material.color.setScalar(1.05); m.position.y = m.base.y - (1 - i) * .45 + u * .25; }; m.visible = false; scene.add(m); all.push(m); return m;
  }
  const beadG = new THREE.SphereGeometry(1, 24, 18);
  function bead(r = .05) { const m = new THREE.Mesh(beadG, glow(0x7f97ff)); m.material.color.multiplyScalar(1.8); m.scale.setScalar(r); m.visible = false; scene.add(m); all.push(m); return m; }

  // ---- light trails: a bright head running along a path, with a soft tail ----
  function trail(pts, r = .018, c = 0x5f7dff) {
    const cv = pts.getPoint ? pts : new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), false, 'centripetal');
    const u = { h: { value: 0 }, l: { value: .35 }, c: { value: new THREE.Color(c) }, g: { value: 3 } };
    const m = new THREE.Mesh(new THREE.TubeGeometry(cv, 160, r, 10, false), new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: 'varying float k; void main(){ k=uv.x; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform float h,l,g; uniform vec3 c; varying float k; void main(){ float d=h-k; float a=d<0.?0.:pow(max(0.,1.-d/l),2.2); a*=smoothstep(0.,.03,k)*smoothstep(1.,.985,k); if(a<.002) discard; gl_FragColor=vec4(mix(c,vec3(1.),a*a*.6)*g*a,1.); }' }));
    m.run = (k, len = .35, g = 3) => { u.h.value = k * (1 + len); u.l.value = len; u.g.value = g; m.visible = k > 0 && k < 1; }; m.curve = cv; m.visible = false; m.renderOrder = 8; scene.add(m); all.push(m); return m;
  }
  // ---- the interface: a slab of dark glass with a live 2D face ----
  function panel(pw, ph, width, paint) {
    const c = document.createElement('canvas'), S = 1.6; c.width = pw * S; c.height = ph * S; const g = c.getContext('2d'), tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 16;
    const h = width * ph / pw, rr = 44 / pw * width, sh = new THREE.Shape(), a = -width / 2, b = -h / 2; sh.moveTo(a + rr, b); sh.lineTo(-a - rr, b); sh.quadraticCurveTo(-a, b, -a, b + rr); sh.lineTo(-a, -b - rr); sh.quadraticCurveTo(-a, -b, -a - rr, -b); sh.lineTo(a + rr, -b); sh.quadraticCurveTo(a, -b, a, -b - rr); sh.lineTo(a, b + rr); sh.quadraticCurveTo(a, b, a + rr, b);
    const G = new THREE.Group(), slab = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: .07, bevelEnabled: true, bevelSize: .018, bevelThickness: .018, bevelSegments: 4, curveSegments: 24 }), new THREE.MeshPhysicalMaterial({ color: 0x8d97a8, metalness: 1, roughness: .28 })); slab.position.z = -.09; slab.castShadow = true;
    const f = new THREE.Mesh(new THREE.PlaneGeometry(width, h), new THREE.MeshBasicMaterial({ map: tx, transparent: true, fog: false })); f.material.color.setScalar(1.12); f.position.z = .002; G.add(slab, f); G.visible = false; G.w = width; G.h = h; scene.add(G); all.push(G);
    let was; G.paint = (t, st) => { const k = JSON.stringify(st); if (k === was) return; was = k; g.setTransform(S, 0, 0, S, 0, 0); g.clearRect(0, 0, pw, ph); paint(g, st, pw, ph); tx.needsUpdate = true; };
    G.at = (x, y) => [(x / pw - .5) * width, (.5 - y / ph) * h]; return G;
  }
  // ---- worlds: the same room under different light ----
  const LOOK = { slate: ['#363d49', '#2a303b', .9, 1.7], night: ['#161b25', '#0f1626', .8, 1.9], azure: ['#2a48f0', '#2140e2', .95, 1.8], light: ['#dfe5ee', '#ccd4df', 1.05, 1.5] }; let lookNow = '';
  function look(n) { if (n === lookNow) return; lookNow = n; const [b, f, e, k] = LOOK[n]; BG.set(b); scene.fog.color.set(b); floor.material.color.set(f); scene.environmentIntensity = e; keyL.intensity = k; }
  const hideAll = () => { all.forEach(o => { o.visible = false; }); floorG.visible = true; };

  // ---- round 15: headlines as real 3D letters that rise out of the floor, a coin the size of the stage, dry pools ----
  const GLY = await fetch('/__film/tex/letters.json').then(r => r.json()), GL2 = await fetch('/__film/tex/letters_geist.json').then(r => r.ok ? r.json() : GLY), LG = {};
  const letterGeo = (c, d, G = GLY) => LG[c + d + (G === GL2)] || (LG[c + d + (G === GL2)] = (() => { const p = new THREE.ShapePath(); let x = 0, y = 0; for (const [k, ...a] of G[c][1]) { if (k === 'moveTo') p.moveTo(a[0], a[1]); else if (k === 'lineTo') p.lineTo(a[0], a[1]); else if (k === 'curveTo') p.bezierCurveTo(...a); else if (k === 'qCurveTo') { for (let i = 0; i < a.length - 2; i += 2) { const e = i + 4 >= a.length ? [a[i + 2], a[i + 3]] : [(a[i] + a[i + 2]) / 2, (a[i + 1] + a[i + 3]) / 2]; p.quadraticCurveTo(a[i], a[i + 1], ...e); } } if (k !== 'closePath') { x = a[a.length - 2]; y = a[a.length - 1]; } }
    const g = new THREE.ExtrudeGeometry(p.toShapes(true), { depth: d, bevelEnabled: true, bevelSize: .006, bevelThickness: .008, bevelSegments: 3, curveSegments: 14 }); return g; })());
  // letters(text, size): a group whose baseline is at y = 0 and which is centred on x. rise(t, a, b): up out of the floor from a, gone by b
  function letters(txt, size = 1, o = {}) {
    const G = new THREE.Group(), mat = new THREE.MeshPhysicalMaterial({ color: o.c || 0xf3f5f8, roughness: .42, clearcoat: .3, emissive: o.e || 0xffffff, emissiveIntensity: o.ei === undefined ? .34 : o.ei, fog: false }), tr = o.ls === undefined ? -.032 : o.ls; let x = 0; const ms = [];
    const FN = o.geist ? GL2 : GLY; for (const c of txt) { const adv = FN[c][0]; if (FN[c][1].length) { const m = new THREE.Mesh(letterGeo(c, o.d || .11, FN), o.mats ? o.mats : mat); m.castShadow = true; m.x0 = x; ms.push(m); G.add(m); } x += adv + tr; }
    ms.forEach(m => { m.position.x = m.x0 - x / 2; }); G.scale.setScalar(size); G.wid = x * size; G.mat = mat; G.visible = false;
    G.rise = (t, a, b = 1e9, st = .028) => { let any = false; ms.forEach((m, i) => { const u = (t - a - i * st) / .62, k = u <= 0 ? 0 : 1 - Math.pow(1 - cl(u), 4), z = ease((t - b - i * st * .5) / .4); m.position.y = -(1 - k) * 1.05 - z * 1.05; m.visible = k > 0 && z < 1; any = any || m.visible; }); G.visible = any; };
    G.show = () => { ms.forEach(m => { m.position.y = 0; m.visible = true; }); G.visible = true; }; G.ms = ms; scene.add(G); all.push(G); return G;
  }
  // the stage: a LitVM coin lying flat, top face at y = 0. relief(k): 0 plain, 1 struck
  const STAGE_ROT = -1;
  function stage(R) {
    const [n, r] = tex('litvm', STAGE_ROT), m = new THREE.MeshPhysicalMaterial({ color: 0x8792a6, metalness: .85, roughness: 1, roughnessMap: r, normalMap: n, normalScale: new THREE.Vector2(1.5, 1.5), envMapIntensity: 1.15 }), u = { value: 0 };
    m.onBeforeCompile = s => { Object.assign(s.uniforms, { uK: u, uM: { value: MF.rt.texture }, uTM: { value: MF.m }, uJ: J });
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform mat4 uTM; varying vec4 vM;').replace('#include <project_vertex>', '#include <project_vertex>\nvM=uTM*(modelMatrix*vec4(transformed,1.));');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uK; uniform sampler2D uM; uniform vec2 uJ; varying vec4 vM;')
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nfloat kR=distance(vRoughnessMapUv,vec2(.5))*2.; float kM=mix(smoothstep(kR-.12,kR+.02,uK*1.15)*smoothstep(0.,.05,uK),1.,smoothstep(.9,.91,kR)); roughnessFactor=mix(.5,roughnessFactor*.6+.24,kM);')
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=normalize(mix(nonPerturbedNormal,normal,kM));')
        .replace('#include <opaque_fragment>', 'vec2 dn=(normal-nonPerturbedNormal).xy; vec2 mu=vM.xy/vM.w+dn*.05; vec3 rf=texture2D(uM,mu+uJ*vec2(.009,.016)).rgb; float ndv=clamp(dot(normalize(vViewPosition),normal),0.,1.); outgoingLight=mix(outgoingLight,rf,.16+.4*pow(1.-ndv,3.));\n#include <opaque_fragment>'); };
    const g = new THREE.Group(), side = sideM(0x8d96a6), c = new THREE.Mesh(geo, [side, m, side]); side.normalMap = eN.clone(); side.normalMap.repeat.set(3, 1); side.normalMap.needsUpdate = true; c.scale.set(R, R, R * .75); c.rotation.x = -Math.PI / 2; c.position.y = -R * T * .375; c.receiveShadow = true; g.add(c); g.relief = k => { u.value = k; }; g.visible = false; scene.add(g); all.push(g); return g;
  }
  // a pool: a round dish with a light ring that doubles as a gauge (0..1 of the way round)
  const dishG = (() => { const p = [[0, .0], [1.0, 0], [1.03, .03], [1.03, .25], [1.0, .28], [.93, .28], [.9, .25], [.88, .12], [.86, .1], [0, .1]].map(q => new THREE.Vector2(...q)); return new THREE.LatheGeometry(p, 160); })();
  const dishM = new THREE.MeshPhysicalMaterial({ color: 0xd3d8e0, roughness: .4, clearcoat: .35, clearcoatRoughness: .3, side: THREE.DoubleSide }), wellM = new THREE.MeshPhysicalMaterial({ color: 0x1b212c, roughness: .35, metalness: .4 }), ringG = new THREE.RingGeometry(.935, .99, 200, 1);
  function dish(r) {
    const g = new THREE.Group(), b = new THREE.Mesh(dishG, dishM), w0 = new THREE.Mesh(new THREE.CircleGeometry(.875, 100), wellM); b.castShadow = b.receiveShadow = true; w0.rotation.x = -Math.PI / 2; w0.position.y = .115; w0.receiveShadow = true;
    const u = { a: { value: 1 }, c: { value: new THREE.Color(0x3a5cff) }, g: { value: 1 } }, l = new THREE.Mesh(ringG, new THREE.ShaderMaterial({ uniforms: u, vertexShader: 'varying vec2 p; void main(){p=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float a,g; uniform vec3 c; varying vec2 p; void main(){float q=fract(atan(p.x,p.y)/6.2831853+1.); float o=1.-smoothstep(a-.002,a+.002,q); gl_FragColor=vec4(mix(vec3(.16,.18,.22),c*g,o),1.);}' })); l.rotation.x = -Math.PI / 2; l.position.y = .286;
    g.add(b, w0, l); g.scale.setScalar(r); g.ring = (a, gl = 2, c = 0x3a5cff) => { u.a.value = a; u.g.value = gl; u.c.value.set(c); }; g.visible = false; scene.add(g); all.push(g); return g;
  }
  // a vote: a small card with a tick on it
  const votM = (() => { const c = document.createElement('canvas'); c.width = 384; c.height = 264; const g = c.getContext('2d'); g.fillStyle = '#eceff3'; g.fillRect(0, 0, 384, 264); g.strokeStyle = '#1c212a'; g.lineWidth = 30; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(128, 136); g.lineTo(174, 184); g.lineTo(262, 82); g.stroke(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; const f = new THREE.MeshStandardMaterial({ map: t, roughness: .6 }), e = new THREE.MeshStandardMaterial({ color: 0xdfe3e9, roughness: .6 }); return [e, e, e, e, f, f]; })(), votG = new THREE.BoxGeometry(.6, .4125, .022);
  function vote(s = 1) { const m = new THREE.Mesh(votG, votM); m.castShadow = true; m.scale.setScalar(s); m.visible = false; scene.add(m); all.push(m); return m; }
  LOOK.giga = ['#0c0b0b', '#0c0b0b', .55, 1.5]; LOOK.cold = ['#23272e', '#1c2026', .82, 1.75]; LOOK.deep = ['#161b25', '#10182a', .95, 2.1];
  await Promise.all(wait);

  // ---- accumulate ----
  const cam = new THREE.PerspectiveCamera(26, W / H, .1, 80), one = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 }), acc = new THREE.WebGLRenderTarget(W, H, { type: THREE.FloatType });
  const qs = new THREE.Scene(), qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), qg = new THREE.PlaneGeometry(2, 2), VS = 'varying vec2 u; void main(){u=uv; gl_Position=vec4(position.xy,0.,1.);}';
  const add = new THREE.ShaderMaterial({ uniforms: { m: { value: one.texture }, k: { value: 1 } }, vertexShader: VS, fragmentShader: 'uniform sampler2D m; uniform float k; varying vec2 u; void main(){gl_FragColor=vec4(min(texture2D(m,u).rgb,vec3(6.))*k,1.);}', blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, depthTest: false, depthWrite: false, toneMapped: false });
  const gt = () => new THREE.WebGLRenderTarget(W / 4, H / 4, { type: THREE.HalfFloatType }), g1 = gt(), g2 = gt();
  const blur = new THREE.ShaderMaterial({ uniforms: { m: { value: null }, d: { value: new THREE.Vector2() }, th: { value: 0 } }, vertexShader: VS, depthTest: false, toneMapped: false, fragmentShader: 'uniform sampler2D m; uniform vec2 d; uniform float th; varying vec2 u; void main(){ vec3 c=vec3(0.); float w=0.; for(int i=-24;i<=24;i++){ float x=float(i), k=exp(-x*x/170.); vec3 s=texture2D(m,u+d*x).rgb; if(th>0.) s=min(max(s-th,0.),vec3(4.)); c+=s*k; w+=k; } gl_FragColor=vec4(c/w,1.); }' });
  const fin = new THREE.ShaderMaterial({ uniforms: { m: { value: acc.texture }, g: { value: g1.texture }, fade: { value: 1 }, s: { value: 0 } }, vertexShader: VS, depthTest: false, toneMapped: true,
    fragmentShader: 'uniform sampler2D m,g; uniform float fade,s; varying vec2 u; float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+s)*43758.5453);} void main(){vec3 c=texture2D(m,u).rgb; c+=texture2D(g,u).rgb*.5; vec2 q=u-.5; c*=1.-dot(q,q)*.55; gl_FragColor=vec4(c*fade,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\ngl_FragColor.rgb+=(h(gl_FragCoord.xy)+h(gl_FragCoord.yx+7.)-1.)/255.;}' });
  const quad = new THREE.Mesh(qg, add); qs.add(quad);
  const hal = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
  const vT = new THREE.Vector3(), plane = new THREE.Plane(), refl = new THREE.Vector3(), rt = new THREE.Vector3(), up = new THREE.Vector3();
  const bias = new THREE.Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1);
  function renderMirror(M, hide) {
    M.cam.copy(cam, false); refl.copy(cam.position); refl.y = 2 * M.y - refl.y; rt.copy(vT); rt.y = 2 * M.y - rt.y; M.cam.position.copy(refl); M.cam.up.set(0, 1, 0); if (cam.up.y === 0) M.cam.up.copy(cam.up); M.cam.lookAt(rt); M.cam.updateMatrixWorld(); M.cam.projectionMatrix.copy(cam.projectionMatrix); M.cam.projectionMatrixInverse.copy(cam.projectionMatrixInverse);
    M.m.multiplyMatrices(bias, new THREE.Matrix4().multiplyMatrices(M.cam.projectionMatrix, M.cam.matrixWorldInverse));
    plane.set(up.set(0, 1, 0), -M.y - .001); R.clippingPlanes = [plane]; hide.forEach(o => o.visible = false); R.setRenderTarget(M.rt); R.render(scene, M.cam); hide.forEach(o => o.visible = true); R.clippingPlanes = [];
  }
  function shot(t, update, N = 16, fps = 30, shut = .55) {
    R.setRenderTarget(acc); R.setClearColor(0, 1); R.clear(); let C;
    for (let i = 0; i < N; i++) {
      const a = hal(i + 1, 2), b = hal(i + 1, 3), c = hal(i + 1, 5), d = hal(i + 1, 7);
      C = update(t + ((i + .5) / N - .5) * shut / fps, t); vT.set(...C.at); texts.forEach(m => { if (m.free) return; m.position.x = (C.pos[0] + (C.at[0] - C.pos[0]) * (C.pos[2] - m.position.z) / (C.pos[2] - C.at[2])) * (m.dx ? .4 : .85) + (m.dx || 0); });
      cam.fov = C.fov || 26; cam.position.set(...C.pos); if (C.top) cam.up.set(Math.sin(C.roll || 0), 0, -Math.cos(C.roll || 0)); else cam.up.set(Math.sin(C.roll || 0), Math.cos(C.roll || 0), 0); cam.lookAt(vT); const ang = a * TAU, rad = Math.sqrt(b) * (C.lens === undefined ? .035 : C.lens);
      const X = new THREE.Vector3().setFromMatrixColumn(cam.matrix, 0), Y = new THREE.Vector3().setFromMatrixColumn(cam.matrix, 1); cam.position.addScaledVector(X, Math.cos(ang) * rad).addScaledVector(Y, Math.sin(ang) * rad); cam.lookAt(vT);
      cam.setViewOffset(W, H, c - .5, d - .5, W, H); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
      const la = b * TAU, lr = Math.sqrt(a) * 1.7; keyL.position.set(KP.x + Math.cos(la) * lr, KP.y, KP.z + Math.sin(la) * lr); J.value.set(c - .5, d - .5);
      R.toneMapping = THREE.NoToneMapping; R.shadowMap.autoUpdate = false; R.shadowMap.needsUpdate = true;
      if (!C.flat) { renderMirror(MF, [floor, ...liquids, ...texts.filter(m => m.visible)]); renderMirror(ML, [floor, ...liquids]); }
      R.setRenderTarget(one); R.render(scene, cam);
      quad.material = add; add.uniforms.k.value = 1 / N; R.autoClear = false; R.setRenderTarget(acc); R.render(qs, qc); R.autoClear = true;
    }
    quad.material = blur; blur.uniforms.m.value = acc.texture; blur.uniforms.th.value = 1.15; blur.uniforms.d.value.set(1.6 / (W / 4), 0); R.setRenderTarget(g2); R.render(qs, qc); blur.uniforms.m.value = g2.texture; blur.uniforms.th.value = 0; blur.uniforms.d.value.set(0, 1.6 / (H / 4)); R.setRenderTarget(g1); R.render(qs, qc);
    quad.material = fin; fin.uniforms.fade.value = C.fade === undefined ? 1 : C.fade; fin.uniforms.s.value = 0; R.toneMapping = C.flat ? THREE.NoToneMapping : THREE.ACESFilmicToneMapping; fin.toneMapped = !C.flat; R.toneMappingExposure = 1.05; R.setRenderTarget(null); R.render(qs, qc);
  }
  return { letters, stage, dish, vote, sideM, R, scene, cam, trail, panel, look, hideAll, floorG, coin, pool, collar, words, bead, shot, ceramic, glow, metal, blankable };
}
