// Martin family long: all sets built in code — river floor with an upturned 1950s wagon, Gorge river surface, 1958 winter road,
// 1958 home, diner, sheriff's office, lab. No remains, no likenesses.
import * as THREE from 'three';
import * as WD from './core/world.js';
import { lightRig } from './core/engine.js';
const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const mat = WD.mat;
const box = (p, w, h, d, m, x = 0, y = 0, z = 0) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; p.add(b); return b; };
const cyl = (p, r1, r2, h, m, x = 0, y = 0, z = 0, s = 18) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, s), m); c.position.set(x, y, z); c.castShadow = c.receiveShadow = true; p.add(c); return c; };
const ball = (p, r, m, x, y, z, s) => { const c = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12), m); c.position.set(x, y, z); if (s) c.scale.set(...s); c.castShadow = true; p.add(c); return c; };
const radial = (key, a, b) => WD.canvasTex(key, 128, 128, (g) => { const r = g.createRadialGradient(64, 64, 3, 64, 64, 63); r.addColorStop(0, a); r.addColorStop(1, b); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
const sprite = (p, tex, s, o = {}) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, ...o })); m.scale.set(s, s, 1); p.add(m); return m; };
function points(p, n, spread, y0, yr, col, size) { const a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([(rnd(i) - 0.5) * spread, y0 + rnd(i * 3) * yr, (rnd(i * 7) - 0.5) * spread], i * 3); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(a, 3)); const m = new THREE.Points(g, new THREE.PointsMaterial({ color: col, size, map: radial('dot' + col, 'rgba(255,255,255,1)', 'rgba(255,255,255,0)'), transparent: true, depthWrite: false })); p.add(m); return m; }
function pines(p, n, place, col = '#1F4A34', s0 = 1) {
  const fol = new THREE.InstancedMesh(new THREE.ConeGeometry(1.3, 4, 7), mat({ color: col, flatShading: true }), n * 2), tr = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.18, 0.26, 1.4, 6), mat({ color: '#4A3426' }), n);
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
  for (let i = 0; i < n; i++) { const [x, y, z] = place(i); const s = s0 * (0.75 + rnd(i * 11) * 0.7);
    M.compose(new THREE.Vector3(x, y + 0.7 * s, z), q, new THREE.Vector3(s, s, s)); tr.setMatrixAt(i, M);
    for (let k = 0; k < 2; k++) { M.compose(new THREE.Vector3(x, y + (3 + k * 1.7) * s, z), q, new THREE.Vector3(s * (1 - k * 0.3), s * (1 - k * 0.12), s * (1 - k * 0.3))); fol.setMatrixAt(i * 2 + k, M); fol.setColorAt(i * 2 + k, c.setScalar(0.8 + rnd(i * 5 + k) * 0.45)); } }
  p.add(fol, tr); return fol;
}
/** 1950s station wagon facing +x: cream roof, red body (rust = river wreck) */
export function wagon(rust = false) {
  const g = new THREE.Group();
  const body = mat({ color: rust ? '#6E5238' : '#A8222E', roughness: rust ? 0.95 : 0.32, metalness: rust ? 0.1 : 0.35 }), cream = mat({ color: rust ? '#7C6E52' : '#EFE6CC', roughness: rust ? 0.95 : 0.4, metalness: 0.15 });
  const chrome = mat({ color: rust ? '#5A4A3A' : '#E4E8EE', metalness: rust ? 0.2 : 0.8, roughness: 0.3 }), glass = mat({ color: rust ? '#12201C' : '#7FA8C0', roughness: 0.12, metalness: 0.5 }), tyre = mat({ color: '#17171A' });
  const side = (pts, depth, m, z) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); const e = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: 0.07, bevelThickness: 0.07, bevelSegments: 3 }), m); e.position.z = z; e.castShadow = e.receiveShadow = true; g.add(e); return e; };
  side([[-2.4, 0.5], [2.35, 0.5], [2.45, 0.95], [2.2, 1.12], [0.85, 1.2], [-2.4, 1.2]], 1.7, body, -0.85);
  side([[-2.34, 1.2], [0.85, 1.2], [0.3, 1.95], [-2.2, 1.95]], 1.56, cream, -0.78);
  for (const z of [-0.87, 0.87]) { for (const [x0, w] of [[-2.1, 0.75], [-1.22, 0.78], [-0.32, 0.55]]) box(g, w, 0.5, 0.04, glass, x0 + w / 2, 1.55, z); box(g, 4.6, 0.07, 0.04, chrome, 0, 0.95, z * 1.06); }
  const ws = box(g, 0.05, 0.82, 1.4, glass, 0.66, 1.58, 0); ws.rotation.z = 0.64;
  box(g, 0.18, 0.2, 1.9, chrome, 2.46, 0.6, 0); box(g, 0.18, 0.2, 1.9, chrome, -2.5, 0.6, 0);
  for (const z of [-0.6, 0.6]) ball(g, 0.14, mat({ color: rust ? '#6A6050' : '#FFF3C0', emissive: rust ? '#000' : '#FFE090', emissiveIntensity: 0.9 }), 2.44, 0.9, z);
  g.wheels = [];
  for (const x of [-1.55, 1.55]) for (const z of [-0.88, 0.88]) { const w = new THREE.Group(); w.position.set(x, 0.45, z); g.add(w); const t = cyl(w, 0.45, 0.45, 0.28, tyre, 0, 0, 0, 24); t.rotation.x = Math.PI / 2; const h = cyl(w, 0.22, 0.22, 0.3, chrome, 0, 0, 0, 20); h.rotation.x = Math.PI / 2; box(w, 0.32, 0.06, 0.32, tyre, 0, 0, 0); g.wheels.push(w); }
  return g;
}
export function diverFig() {
  const g = new THREE.Group(), suit = mat({ color: '#1C2630', roughness: 0.5 }), acc = mat({ color: '#E8B030', roughness: 0.4 }), skin = mat({ color: '#D8A080' });
  const cap = (r, l, m, x, y, z, rz = 0) => { const c = new THREE.Mesh(new THREE.CapsuleGeometry(r, l, 6, 14), m); c.position.set(x, y, z); c.rotation.z = rz; g.add(c); return c; };
  cap(0.28, 0.75, suit, 0, 0, 0, Math.PI / 2); cap(0.15, 1.1, acc, -0.05, 0.36, 0, Math.PI / 2);
  ball(g, 0.25, suit, 0.78, 0.08, 0); ball(g, 0.14, mat({ color: '#8FD8E8', roughness: 0.1, metalness: 0.4 }), 0.99, 0.07, 0, [0.6, 0.9, 1.3]); ball(g, 0.07, skin, 0.97, -0.08, 0);
  const legs = [-1, 1].map((s) => { const l = new THREE.Group(); l.position.set(-0.55, 0, s * 0.18); g.add(l); const a = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.85, 4, 10), suit); a.position.x = -0.5; a.rotation.z = Math.PI / 2; l.add(a); box(l, 0.55, 0.05, 0.26, acc, -1.28, 0, 0); return l; });
  for (const s of [-1, 1]) cap(0.09, 0.6, suit, 0.55, -0.2, s * 0.32, 1.1);
  const beam = new THREE.Mesh(new THREE.ConeGeometry(1.5, 6, 24, 1, true), new THREE.MeshBasicMaterial({ color: '#CFFFE8', transparent: true, opacity: 0.09, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); beam.rotation.z = Math.PI / 2 - 0.35; beam.position.set(3.7, -1.35, 0); g.add(beam);
  g.kick = (t) => legs.forEach((l, i) => (l.rotation.z = Math.sin(t * 3.4 + i * Math.PI) * 0.28));
  return g;
}

export function deep(E) {
  const s = new THREE.Scene(); s.background = new THREE.Color('#123F33'); s.fog = new THREE.Fog('#123F33', 7, 46);
  s.add(new THREE.HemisphereLight('#C8F4D8', '#16281E', 2.0)); const k = new THREE.DirectionalLight('#F4FFD8', 1.7); k.position.set(6, 20, 10); s.add(k);
  const lamp = new THREE.PointLight('#E8FFE0', 24, 22, 1.4); lamp.position.set(2, 4, 4); s.add(lamp);
  const fg = new THREE.PlaneGeometry(200, 200, 70, 70).rotateX(-Math.PI / 2), p = fg.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, rnd(i) * 0.35 + Math.sin(p.getX(i) * 0.3) * 0.35 + Math.cos(p.getZ(i) * 0.22) * 0.3 - 0.3); fg.computeVertexNormals(); s.add(new THREE.Mesh(fg, mat({ color: '#6E6644' })));
  const car = wagon(true); car.rotation.set(Math.PI + 0.06, 0.35, 0.1); car.position.set(0, 1.62, 0); s.add(car);
  for (const [x, z, sx] of [[-1.8, 0.9, 2], [1.6, -0.9, 1.7], [0.3, 1.2, 1.5], [2.6, 0.7, 1.2]]) ball(s, 1, mat({ color: '#756C48' }), x, -0.12, z, [sx, 0.42, 1]);
  const rocks = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.5, 0), mat({ color: '#55604A', flatShading: true }), 220), M = new THREE.Matrix4(), q = new THREE.Quaternion();
  for (let i = 0; i < 220; i++) { const a = rnd(i) * 6.28, r = 4.5 + rnd(i * 3) * 30, sc = 0.3 + rnd(i * 5) * (i % 17 ? 1 : 4); M.compose(new THREE.Vector3(Math.cos(a) * r, 0.05, Math.sin(a) * r), q.setFromEuler(new THREE.Euler(rnd(i) * 3, rnd(i * 2) * 3, 0)), new THREE.Vector3(sc, sc * 0.6, sc)); rocks.setMatrixAt(i, M); } s.add(rocks);
  const log = mat({ color: '#3E3020' }); [[-7, 0.6, -3, 0.4], [8, 0.5, 4, -0.7], [-4, 0.4, 7, 1.2]].forEach(([x, y, z, r]) => { const l = cyl(s, 0.35, 0.45, 7, log, x, y, z, 9); l.rotation.set(0, r, Math.PI / 2 - 0.07); });
  const weed = mat({ color: '#3A7A3C' }); const weeds = []; for (let i = 0; i < 60; i++) { const a = rnd(i * 13) * 6.28, r = 5 + rnd(i * 17) * 16; const w = cyl(s, 0.01, 0.07, 1 + rnd(i) * 1.6, weed, Math.cos(a) * r, 0.7, Math.sin(a) * r, 5); w.castShadow = false; weeds.push(w); }
  const shaftT = WD.canvasTex('shaftg', 64, 256, (c) => { const g = c.createLinearGradient(0, 0, 64, 0); g.addColorStop(0, 'rgba(210,255,200,0)'); g.addColorStop(0.5, 'rgba(210,255,200,0.5)'); g.addColorStop(1, 'rgba(210,255,200,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 256); });
  const shafts = []; for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 28), new THREE.MeshBasicMaterial({ map: shaftT, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); m.position.set(-14 + i * 7, 11, -6 - (i % 3) * 3); m.rotation.z = 0.28; s.add(m); shafts.push(m); }
  const silt = points(s, 900, 34, 0, 10, '#C8D0A0', 0.09);
  const cloud = []; for (let i = 0; i < 14; i++) cloud.push(sprite(s, radial('murk', 'rgba(130,128,80,0.55)', 'rgba(130,128,80,0)'), 5, { fog: true }));
  const diver = diverFig(); s.add(diver);
  return { scene: s, car, diver, lamp, update(t, { murk = 0 } = {}) {
    silt.position.set((t * 0.35) % 3 - 1.5, Math.sin(t * 0.4) * 0.25, (t * 0.12) % 2);
    shafts.forEach((m, i) => { m.position.x = -14 + i * 7 + Math.sin(t * 0.3 + i) * 1.4; m.material.opacity = 0.12 + 0.07 * Math.sin(t * 0.8 + i * 2); });
    weeds.forEach((w, i) => (w.rotation.z = Math.sin(t * 1.4 + i) * 0.18));
    cloud.forEach((m, i) => { const ph = (t * 0.07 + i / 14) % 1; m.visible = murk > 0; m.position.set(-12 + ph * 24, 0.8 + rnd(i) * 2.5, -3 + rnd(i * 4) * 9); m.material.opacity = murk * Math.sin(ph * Math.PI); });
    diver.kick(t);
  } };
}

export function surface(E) {
  const s = new THREE.Scene(); const sk = WD.sky(s, { top: '#6C8A9A', horizon: '#C8D4D2', ground: '#C8D4D2', r: 460 }); s.fog = new THREE.Fog('#BCCAC8', 60, 330);
  s.environment = E.envMap; s.environmentIntensity = 0.3; const hemi = new THREE.HemisphereLight('#E4F0F4', '#3A5040', 1.6); s.add(hemi); const key = new THREE.DirectionalLight('#FFF0D8', 2.0); key.position.set(20, 30, 20); s.add(key);
  const wg = new THREE.PlaneGeometry(600, 260, 130, 60).rotateX(-Math.PI / 2); const water = new THREE.Mesh(wg, new THREE.MeshStandardMaterial({ color: '#1F5A4A', roughness: 0.25, metalness: 0.35, flatShading: true })); s.add(water); const base = wg.attributes.position.array.slice();
  const walls = (z, h, col, seed, treeCol) => { const g = new THREE.PlaneGeometry(640, 1, 90, 8); const p = g.attributes.position; const top = (x) => h * (0.55 + 0.25 * Math.sin(x * 0.021 + seed) + 0.16 * Math.sin(x * 0.067 + seed * 3) + 0.06 * rnd(Math.round(x) + seed));
    const dir = Math.sign(z) || -1; for (let i = 0; i < p.count; i++) { const x = p.getX(i), v = p.getY(i) + 0.5; p.setXYZ(i, x, v * top(x), z + dir * v * h * 0.9 + (rnd(i + seed * 99) - 0.5) * 5); } g.computeVertexNormals(); s.add(new THREE.Mesh(g, mat({ color: col, flatShading: true, side: THREE.DoubleSide })));
    pines(s, 420, (i) => { const x = -300 + rnd(i + seed) * 600, v = rnd(i * 3 + seed) * 0.9; return [x, v * top(x) - 0.6, z + dir * v * h * 0.9 + (dir < 0 ? 2.5 : -2.5)]; }, treeCol, 1.15); };
  walls(-95, 52, '#4A5A48', 1, '#23503A'); walls(120, 40, '#52604E', 5, '#2C5A40');
  // shore strip
  box(s, 600, 1.4, 12, mat({ color: '#5E6048' }), 0, 0, -92);
  const barge = new THREE.Group(); s.add(barge); box(barge, 16, 1.4, 9, mat({ color: '#6A3A30', metalness: 0.3 }), 0, 0.5, 0); box(barge, 15.4, 0.15, 8.4, mat({ color: '#8A8478' }), 0, 1.28, 0); box(barge, 3, 2.4, 2.6, mat({ color: '#E8E4D8' }), -5.5, 2.5, -2.2);
  const yel = mat({ color: '#E8B428', roughness: 0.5 }); cyl(barge, 1.3, 1.5, 1.4, mat({ color: '#3A3C42' }), -1.5, 2.0, 0); box(barge, 2.4, 1.8, 2, yel, -2, 3.5, 0);
  const boom = box(barge, 12, 0.55, 0.55, yel, 3.2, 8.0, 0); boom.rotation.z = 0.62;
  const cable = cyl(barge, 0.05, 0.05, 1, mat({ color: '#222' }), 8.1, 6, 0, 6);
  const load = new THREE.Group(); barge.add(load); const rm = mat({ color: '#7A4A2C', roughness: 0.95 });
  for (const z of [-0.75, 0.75]) box(load, 4.8, 0.18, 0.18, rm, 0, 0, z); for (const x of [-2.2, -0.8, 0.8, 2.2]) box(load, 0.18, 0.18, 1.6, rm, x, 0, 0);
  box(load, 0.9, 0.6, 0.8, mat({ color: '#4E3A2A', metalness: 0.4 }), 1.5, 0.35, 0); for (const x of [-1.5, 1.5]) for (const z of [-1, 1]) { const w = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.17, 10, 24), mat({ color: '#1A1814' })); w.position.set(x, -0.25, z); load.add(w); }
  for (const x of [-2.2, 2.2]) { const l = cyl(load, 0.03, 0.03, 3, mat({ color: '#222' }), x / 2, 1.4, 0, 5); l.rotation.z = Math.atan2(x, 2.8); }
  const drips = points(barge, 120, 1, 0, 1, '#E0F4F0', 0.14);
  const boat = new THREE.Group(); s.add(boat); const hull = new THREE.Shape(); hull.moveTo(-3, -1.2); hull.lineTo(1.8, -1.2); hull.quadraticCurveTo(3.6, 0, 1.8, 1.2); hull.lineTo(-3, 1.2); const hm = new THREE.Mesh(new THREE.ExtrudeGeometry(hull, { depth: 0.8, bevelEnabled: false }).rotateX(-Math.PI / 2), mat({ color: '#D8DCE0', roughness: 0.4 })); boat.add(hm); box(boat, 5, 0.18, 2.5, mat({ color: '#A8283A' }), -0.5, 0.85, 0); box(boat, 4.4, 0.05, 2, mat({ color: '#5A6068' }), -0.6, 0.96, 0); for (const z of [-0.5, 0.2]) cyl(boat, 0.2, 0.2, 0.9, mat({ color: '#E8B030', metalness: 0.4 }), -1.8, 1.45, z, 12);
  const search = new THREE.Group(); s.add(search); const wood = mat({ color: '#7A5234' }); const sboats = [[-9, 6], [5, -4], [13, 12]].map(([x, z], i) => { const b = new THREE.Group(); b.position.set(x, 0.25, z); search.add(b); box(b, 4.4, 0.6, 1.6, wood, 0, 0, 0); box(b, 3.9, 0.1, 1.2, mat({ color: '#4A3020' }), 0, 0.34, 0); for (const px of [-1, 0.9]) { cyl(b, 0.2, 0.26, 0.9, mat({ color: ['#3A4E6A', '#6A5A3A', '#4A4A52'][i] }), px, 0.85, 0, 10); ball(b, 0.2, mat({ color: '#D8A888' }), px, 1.45, 0); cyl(b, 0.24, 0.24, 0.12, mat({ color: '#3A2A20' }), px, 1.62, 0, 12); } const pl = cyl(b, 0.035, 0.035, 3.6, wood, 1.9, 0.5, 0.7, 6); pl.rotation.z = -0.7; return b; });
  const dam = new THREE.Group(); s.add(dam); dam.position.set(-20, 0, -45); const con = mat({ color: '#B4B2A8' }); box(dam, 110, 9, 5, con, 0, 4.5, 0); for (let i = 0; i < 17; i++) { box(dam, 1.4, 13, 6.4, con, -52 + i * 6.5, 6.5, 0); } box(dam, 112, 0.8, 7, mat({ color: '#6A6A66' }), 0, 13.2, 0);
  const foam = []; for (let i = 0; i < 70; i++) foam.push(sprite(dam, radial('foam', 'rgba(255,255,255,0.9)', 'rgba(255,255,255,0)'), 3));
  const bird = []; for (let i = 0; i < 6; i++) { const b = new THREE.Group(); const m = new THREE.MeshBasicMaterial({ color: '#F4EFE8' }); [-1, 1].forEach((k) => { const w = box(b, 0.8, 0.05, 0.22, m, k * 0.4, 0, 0); w.userData.k = k; }); s.add(b); bird.push(b); }
  const LOOKS = { day: ['#6C8A9A', '#C8D4D2', '#BCCAC8', '#1F5A4A', '#FFF0D8', 2.0], spring: ['#5A9AD0', '#D4EAF0', '#C4DCE0', '#2A6A52', '#FFF4DC', 2.5], dawn: ['#4A5A8A', '#F6B890', '#D8A898', '#2E5A5A', '#FFC090', 2.2] };
  return { scene: s, boat, barge, update(t, { mode = 'day', show = [], lift = 0 } = {}) {
    const L = LOOKS[mode]; sk.material.uniforms.top.value.set(L[0]); sk.material.uniforms.hor.value.set(L[1]); sk.material.uniforms.gnd.value.set(L[1]); s.fog.color.set(L[2]); water.material.color.set(L[3]); key.color.set(L[4]); key.intensity = L[5];
    const p = wg.attributes.position.array; for (let i = 0; i < p.length; i += 3) p[i + 1] = Math.sin(base[i] * 0.35 + t * 2.1) * 0.12 + Math.cos(base[i + 2] * 0.42 - t * 1.5) * 0.1 + Math.sin((base[i] + base[i + 2]) * 0.9 + t * 2.6) * 0.04; wg.attributes.position.needsUpdate = true;
    barge.visible = show.includes('barge'); boat.visible = show.includes('boat'); search.visible = show.includes('search'); dam.visible = show.includes('dam');
    barge.rotation.z = Math.sin(t * 0.7) * 0.008; boat.position.y = Math.sin(t * 1.4) * 0.09; boat.rotation.z = Math.sin(t * 1.1) * 0.025;
    sboats.forEach((b, i) => { b.position.y = 0.25 + Math.sin(t * 1.6 + i) * 0.08; b.position.x += 0; });
    const ly = -1.5 + lift * 6.5; load.position.set(8.1, ly, 0); load.rotation.set(Math.sin(t * 0.8) * 0.05, Math.sin(t * 0.37) * 0.25, 0.1 + Math.sin(t * 0.9) * 0.03); load.visible = lift > 0.02;
    const top = 11.6, len = top - (ly + 2.8); cable.scale.y = Math.max(0.2, len); cable.position.y = top - len / 2;
    const dp = drips.geometry.attributes.position.array; for (let i = 0; i < 120; i++) { const ph = (t * 1.3 + rnd(i)) % 1; dp[i * 3] = 8.1 + (rnd(i * 3) - 0.5) * 4.6; dp[i * 3 + 1] = ly - ph * ph * Math.max(0, ly); dp[i * 3 + 2] = (rnd(i * 5) - 0.5) * 2; } drips.geometry.attributes.position.needsUpdate = true; drips.visible = lift > 0.2;
    foam.forEach((m, i) => { const ph = (t * 0.6 + rnd(i)) % 1; m.position.set(-48 + rnd(i * 3) * 96, 4 * (1 - ph) + 0.5, 3.5 + ph * 5); m.scale.setScalar(1.5 + ph * 3); m.material.opacity = 0.8 * (1 - ph * 0.5); });
    bird.forEach((b, i) => { b.position.set(-30 + ((t * (2 + i * 0.2) + i * 12) % 60), 14 + i * 1.1 + Math.sin(t + i), -30 - i * 4); b.children.forEach((w) => (w.rotation.z = w.userData.k * Math.sin(t * 7 + i) * 0.5)); });
  } };
}

export function road(E) {
  const s = new THREE.Scene(); const sk = WD.sky(s, { top: '#7A93A8', horizon: '#D8DCDA', ground: '#D8DCDA', r: 460 }); s.fog = new THREE.Fog('#CCD2D2', 35, 240);
  const hemi = new THREE.HemisphereLight('#EAF2FA', '#3A4A38', 1.5); s.add(hemi); const key = new THREE.DirectionalLight('#FFF0DC', 1.9); key.position.set(-12, 20, 14); s.add(key);
  // bluff: land for z <= 7, river far below beyond
  box(s, 600, 12, 70, mat({ color: '#7E8870' }), 0, -6.05, -28);
  const water = new THREE.Mesh(new THREE.PlaneGeometry(900, 240).rotateX(-Math.PI / 2), mat({ color: '#2A6A5E', emissive: '#12332E', roughness: 0.35, metalness: 0.2 })); water.position.set(0, -11, 127); s.add(water);
  box(s, 600, 0.1, 6.4, mat({ color: '#3C3E44' }), 0, 0.02, 0); for (let i = -70; i < 70; i++) box(s, 2, 0.02, 0.14, mat({ color: '#E8C040' }), i * 4.2, 0.08, 0);
  for (let i = 0; i < 130; i++) { const x = -160 + i * 2.5 + rnd(i); const r = ball(s, 0.7 + rnd(i * 3), mat({ color: '#5E6460', flatShading: true }), x, -0.7, 7 + rnd(i * 5) * 0.6); if (Math.abs(x - 14) < 5) r.visible = false; }
  for (let i = 0; i < 70; i++) { const x = -80 + i * 2.6; if (Math.abs(x - 14) < 5) continue; cyl(s, 0.12, 0.14, 0.9, mat({ color: '#EFE6CC' }), x, 0.45, 5.6, 8); box(s, 0.26, 0.14, 0.26, mat({ color: '#C8283A' }), x, 0.95, 5.6); }
  for (let i = 0; i < 240; i++) box(s, 1.5 + rnd(i) * 4, 0.04, 0.14, new THREE.MeshBasicMaterial({ color: '#8FC8BC', transparent: true, opacity: 0.45 }), -110 + rnd(i * 3) * 240, -10.9, 12 + rnd(i * 7) * 130);
  const snowMat = mat({ color: '#F2F4F6' }); for (let i = 0; i < 110; i++) ball(s, 1, snowMat, -120 + rnd(i) * 240, 0, (i % 3 ? -4.6 - rnd(i * 3) * 9 : 4.6 + rnd(i * 7) * 1.4), [1 + rnd(i * 9) * 1.8, 0.13, 0.8 + rnd(i * 11)]);
  pines(s, 520, (i) => [-170 + rnd(i) * 340, 0, -8 - rnd(i * 3) * 50], '#27533C', 1.05);
  const ridge = (z, col, h, seed, y) => { const sh = new THREE.Shape(); sh.moveTo(-500, -30); for (let i = 0; i <= 60; i++) { const x = -500 + 1000 * i / 60; sh.lineTo(x, h * (0.5 + 0.3 * Math.sin(i * 0.5 + seed) + 0.2 * rnd(i + seed))); } sh.lineTo(500, -30); const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshBasicMaterial({ color: col, fog: false, side: THREE.DoubleSide })); m.position.set(0, y, z); s.add(m); return m; };
  const r1 = ridge(250, '#5E7478', 55, 2, -12), r2 = ridge(-180, '#6E8084', 60, 7, -2);
  const car = wagon(false); s.add(car);
  const greens = new THREE.Group(); car.add(greens); const gm = mat({ color: '#2E6A3A', flatShading: true }); for (let i = 0; i < 26; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.75, 6), gm); c.position.set(-1.9 + rnd(i) * 1.9, 2.14, (rnd(i * 3) - 0.5) * 1.1); c.rotation.set(rnd(i * 5) - 0.5, 0, Math.PI / 2 + (rnd(i * 7) - 0.5)); greens.add(c); } for (let i = 0; i < 12; i++) ball(greens, 0.05, mat({ color: '#C8283A' }), -1.9 + rnd(i * 9) * 1.8, 2.3, (rnd(i * 11) - 0.5) * 1);
  const tracks = new THREE.Group(); s.add(tracks); const tm = mat({ color: '#3A3228' }); for (const off of [-0.85, 0.85]) for (let i = 0; i < 40; i++) { const u = i / 39; const x = 7 + u * u * 7 + u * 2 + off * (1 - u * 0.5), z = 1 + u * 6; const b = box(tracks, 0.34, 0.03, 0.2, tm, x, 0.1, z); b.rotation.y = -0.4 - u * 0.5; }
  box(tracks, 9, 0.04, 4, mat({ color: '#8A7A60' }), 13.5, 0.03, 5);
  const station = new THREE.Group(); station.position.set(-30, 0, -9); s.add(station); box(station, 9, 3.6, 4, mat({ color: '#E8DFC8' }), 0, 1.8, -1); box(station, 11, 0.4, 8, mat({ color: '#A8283A' }), 0, 4.1, 1.4); for (const x of [-4.6, 4.6]) cyl(station, 0.12, 0.12, 4, mat({ color: '#DDD' }), x, 2, 4.8);
  for (const x of [-1.5, 1.5]) { box(station, 0.6, 1.7, 0.45, mat({ color: '#C8283A', metalness: 0.3 }), x, 0.85, 4); ball(station, 0.32, mat({ color: '#FFF4D0', emissive: '#FFD890', emissiveIntensity: 0.8 }), x, 2, 4); }
  for (const x of [-2.6, 0, 2.6]) box(station, 1.9, 1.6, 0.05, mat({ color: '#FFE4A0', emissive: '#E8B050', emissiveIntensity: 0.6 }), x, 1.9, 1.02);
  const sign = WD.signBoard('GAS', { w: 3, h: 1.1, bg: '#F2EAD0', fg: '#A8283A', font: 'Inter' }); sign.position.set(0, 4.9, 4); station.add(sign);
  const other = wagon(false); other.traverse((m) => { if (m.isMesh) { m.material = m.material.clone(); m.material.color.lerp(new THREE.Color('#F0F0EA'), 0.75); } }); s.add(other); other.position.set(-8, 0, -5); other.rotation.y = 0.5;
  const beams = [-0.6, 0.6].map((z) => { const b = new THREE.Mesh(new THREE.ConeGeometry(1.5, 9, 20, 1, true), new THREE.MeshBasicMaterial({ color: '#FFE8A8', transparent: true, opacity: 0.11, blending: THREE.AdditiveBlending, depthWrite: false })); b.rotation.z = Math.PI / 2; b.position.set(7, 0.85, z); car.add(b); return b; });
  const snow = points(s, 1100, 90, 0, 22, '#FFFFFF', 0.13);
  const LOOKS = { day: ['#7A93A8', '#D8DCDA', '#CCD2D2', 1.5, 1.9, '#FFF0DC', '#5E7478'], dusk: ['#35406A', '#E8A074', '#8A7480', 1.25, 1.6, '#FFB070', '#3E4260'], night: ['#0E1830', '#2E4264', '#22324E', 1.25, 1.1, '#A8C0FF', '#16223A'] };
  return { scene: s, car, update(t, cam, { mode = 'day', x = 0, z = 1.4, ry = 0, show = [], lights = false, snowOn = 1 } = {}) {
    const L = LOOKS[mode]; sk.material.uniforms.top.value.set(L[0]); sk.material.uniforms.hor.value.set(L[1]); sk.material.uniforms.gnd.value.set(L[1]); s.fog.color.set(L[2]); hemi.intensity = L[3]; key.intensity = L[4]; key.color.set(L[5]); r1.material.color.set(L[6]); r2.material.color.set(L[6]);
    car.visible = show.includes('car'); car.position.set(x, 0.06, z); car.rotation.y = ry; car.wheels.forEach((w) => (w.rotation.z = -x / 0.45));
    greens.visible = show.includes('greens'); tracks.visible = show.includes('tracks'); station.visible = show.includes('station'); other.visible = show.includes('stolen'); beams.forEach((b) => (b.visible = lights));
    snow.visible = !!snowOn; const p = snow.geometry.attributes.position.array; for (let i = 0; i < 1100; i++) { p[i * 3] = (rnd(i) - 0.5) * 90 + Math.sin(t + i) * 0.4; p[i * 3 + 1] = 22 - ((t * (1.4 + rnd(i * 9)) + rnd(i * 3) * 22) % 22); } snow.geometry.attributes.position.needsUpdate = true;
  } };
}

function room(s, wall, floor, w = 12, h = 4.4, z = -4) { box(s, w, 0.2, 12, mat({ map: WD.T.planks(floor) }), 0, -0.1, 1); box(s, w, h, 0.2, mat({ color: wall }), 0, h / 2, z - 0.1); box(s, 0.2, h, 12, mat({ color: wall }), -w / 2, h / 2, 1); box(s, 0.2, h, 12, mat({ color: wall }), w / 2, h / 2, 1); }
function warm(E, s, key = '#FFE0B8', i = 2.2) { s.environment = E.envMap; s.environmentIntensity = 0.3; lightRig(s, { key, keyI: i, keyPos: [3, 5, 5], rimCol: '#9AC0FF', rimI: 0.9, sky: '#FFEAD0', ground: '#5A3A2A', hemiI: 1.0, shadowBox: 6, target: [0, 1, -2] }); }
function winTex(key) { return WD.canvasTex(key, 256, 256, (c) => { const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#8FB0D0'); g.addColorStop(1, '#E4EEF4'); c.fillStyle = g; c.fillRect(0, 0, 256, 256); c.fillStyle = '#2E5A44'; for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(i * 42, 220); c.lineTo(i * 42 + 24, 110 + rnd(i) * 50); c.lineTo(i * 42 + 48, 220); c.fill(); } c.fillStyle = '#F4F8FA'; c.fillRect(0, 216, 256, 40); c.fillStyle = '#EFE6D0'; c.fillRect(124, 0, 8, 256); c.fillRect(0, 124, 256, 8); }); }
function wreath(p, x, y, z, r = 0.45) { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); const gm = mat({ color: '#2E6A3A', flatShading: true }); for (let i = 0; i < 46; i++) { const a = i / 46 * 6.283; ball(g, r * 0.24, gm, Math.cos(a) * r, Math.sin(a) * r, rnd(i) * 0.08, [1, 1, 0.6]); } for (let i = 0; i < 9; i++) { const a = i * 0.7; ball(g, 0.045, mat({ color: '#C8283A' }), Math.cos(a) * r, Math.sin(a) * r, 0.14); } const bm = mat({ color: '#C8283A' }); for (const sd of [-1, 1]) { const b = box(g, 0.28, 0.13, 0.05, bm, sd * 0.13, -r, 0.16); b.rotation.z = sd * 0.4; } return g; }

export function home(E) {
  const s = new THREE.Scene(); s.background = new THREE.Color('#2A1C18'); warm(E, s); room(s, '#7A9484', '#8A5E3C');
  const wt = winTex('win'); for (const x of [-2.9, 2.9]) { box(s, 1.9, 1.9, 0.08, mat({ color: '#EFE6D0' }), x, 2.3, -3.98); const w = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.7), new THREE.MeshBasicMaterial({ map: wt })); w.position.set(x, 2.3, -3.93); s.add(w); box(s, 0.35, 2.3, 0.1, mat({ color: '#A8283A' }), x - 1.1, 2.25, -3.9); box(s, 0.35, 2.3, 0.1, mat({ color: '#A8283A' }), x + 1.1, 2.25, -3.9); }
  const wr = wreath(s, 0, 2.75, -3.9, 0.5);
  const wood = mat({ map: WD.T.planks('#6A3E24') }); box(s, 3.2, 0.1, 1.4, wood, 0, 0.86, -1.2); for (const x of [-1.45, 1.45]) for (const z of [-1.75, -0.65]) box(s, 0.1, 0.84, 0.1, wood, x, 0.42, z);
  for (const x of [-1.1, -0.35, 0.4, 1.15]) for (const z of [-1.55, -0.85]) { cyl(s, 0.19, 0.19, 0.02, mat({ color: '#F4F0E8' }), x, 0.92, z, 24); cyl(s, 0.06, 0.05, 0.14, mat({ color: '#C8E0E8', metalness: 0.3, roughness: 0.2 }), x + 0.26, 0.98, z, 12); }
  for (const x of [-1.9, 1.9]) { box(s, 0.55, 0.08, 0.55, wood, x, 0.55, -1.2); box(s, 0.08, 0.8, 0.55, wood, x * 1.13, 0.97, -1.2); }
  box(s, 0.9, 0.05, 0.9, mat({ color: '#A8283A' }), 4.3, 0.03, -2.6); cyl(s, 0.22, 0.28, 0.3, mat({ color: '#3A3A40', metalness: 0.5 }), 4.3, 0.18, -2.6);
  const box1 = mat({ color: '#C89A62' }); [[-4.2, 0.3, -2.8], [-4.6, 0.3, -1.9], [-4.35, 0.85, -2.7]].forEach(([x, y, z]) => { box(s, 0.7, 0.5, 0.6, box1, x, y, z); box(s, 0.72, 0.06, 0.12, mat({ color: '#A8283A' }), x, y + 0.26, z); });
  const bulbs = []; for (let i = 0; i < 26; i++) bulbs.push(ball(s, 0.045, mat({ color: ['#E84040', '#40B060', '#F0C040'][i % 3], emissive: ['#E84040', '#40B060', '#F0C040'][i % 3], emissiveIntensity: 1 }), -5 + i * 0.4, 3.9 - Math.abs(Math.sin(i * 0.8)) * 0.2, -3.9));
  return { scene: s, update(t) { wr.rotation.z = Math.sin(t * 0.8) * 0.02; bulbs.forEach((b, i) => (b.material.emissiveIntensity = 0.7 + 0.35 * Math.sin(t * 3 + i * 2))); } };
}
export function diner(E) {
  const s = new THREE.Scene(); s.background = new THREE.Color('#2A1C18'); warm(E, s, '#FFE8C8', 2.0); room(s, '#C8DCD0', '#7A4E30');
  box(s, 7, 1.1, 0.9, mat({ color: '#A8283A', roughness: 0.4 }), 0, 0.55, -2.0); box(s, 7.2, 0.1, 1.05, mat({ color: '#E8EAEE', roughness: 0.2, metalness: 0.5 }), 0, 1.15, -2.0);
  for (let i = -3; i <= 3; i++) { cyl(s, 0.06, 0.06, 0.65, mat({ color: '#C8CCD4', metalness: 0.7 }), i * 0.95, 0.33, -1.0); cyl(s, 0.26, 0.26, 0.1, mat({ color: '#C8283A' }), i * 0.95, 0.7, -1.0, 24); }
  const wt = winTex('win'); for (const x of [-3.6, 3.6]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.6), new THREE.MeshBasicMaterial({ map: wt })); w.position.set(x, 2.5, -3.9); s.add(w); }
  const sg = WD.signBoard('HOT MEALS · COFFEE', { w: 3.4, h: 0.6, bg: '#1F4A3A', fg: '#F6F0E0', font: 'Inter' }); sg.position.set(0, 2.75, -3.85); s.add(sg);
  for (let i = 0; i < 12; i++) cyl(s, 0.09, 0.08, 0.14, mat({ color: i % 2 ? '#F4F0E8' : '#1F4A3A' }), -2.6 + i * 0.47, 1.99, -3.7, 14); box(s, 6, 0.08, 0.4, mat({ color: '#6A4A30' }), 0, 1.88, -3.75);
  for (const [x, z] of [[-1.9, -1.9], [-0.9, -1.8], [0.1, -1.85], [1.1, -1.8], [2.0, -1.9]]) { cyl(s, 0.2, 0.2, 0.02, mat({ color: '#F4F0E8' }), x, 1.22, z, 24); ball(s, 0.1, mat({ color: '#C89040' }), x, 1.25, z, [1.3, 0.5, 1]); }
  const steam = []; for (let i = 0; i < 10; i++) steam.push(sprite(s, radial('steam', 'rgba(255,255,255,0.5)', 'rgba(255,255,255,0)'), 0.2));
  return { scene: s, update(t) { steam.forEach((m, i) => { const ph = (t * 0.5 + i / 10) % 1; m.position.set(-1.9 + (i % 5) + Math.sin(t + i) * 0.05, 1.3 + ph * 0.6, -1.85); m.material.opacity = 1 - ph; m.scale.setScalar(0.12 + ph * 0.3); }); } };
}
export function sheriff(E) {
  const s = new THREE.Scene(); s.background = new THREE.Color('#141A18'); warm(E, s, '#FFE2B0', 1.9); room(s, '#5A6A5C', '#6A4428');
  const cork = WD.canvasTex('cork', 768, 448, (c) => { c.fillStyle = '#B08A5C'; c.fillRect(0, 0, 768, 448); for (let i = 0; i < 1500; i++) { c.fillStyle = 'rgba(80,50,20,0.3)'; c.fillRect(rnd(i) * 768, rnd(i * 3) * 448, 3, 3); }
    c.strokeStyle = '#4A7A8A'; c.lineWidth = 22; c.beginPath(); c.moveTo(40, 250); c.bezierCurveTo(220, 180, 420, 330, 730, 200); c.stroke(); const pins = [[100, 90], [300, 130], [520, 90], [640, 300], [220, 330], [450, 370]];
    c.strokeStyle = '#B8202C'; c.lineWidth = 4; c.beginPath(); pins.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); pins.forEach(([x, y], i) => { c.fillStyle = '#F2ECD8'; c.fillRect(x - 55, y - 30, 110, 80); c.fillStyle = '#6A6458'; for (let k = 0; k < 4; k++) c.fillRect(x - 42, y - 12 + k * 15, 60 + rnd(i + k) * 25, 4); c.fillStyle = '#C8202C'; c.beginPath(); c.arc(x, y - 28, 9, 0, 7); c.fill(); }); });
  const bd = new THREE.Mesh(new THREE.PlaneGeometry(4, 2.33), mat({ map: cork })); bd.position.set(-0.4, 2.4, -3.97); s.add(bd);
  const wood = mat({ map: WD.T.planks('#5A3620') }); box(s, 2.8, 0.1, 1.2, wood, 0.6, 0.85, -1.4); box(s, 2.6, 0.8, 0.1, wood, 0.6, 0.4, -0.88);
  cyl(s, 0.18, 0.2, 0.05, mat({ color: '#2A4A38' }), 1.6, 0.93, -1.5); cyl(s, 0.02, 0.02, 0.5, mat({ color: '#C9A13B', metalness: 0.6 }), 1.6, 1.18, -1.5); cyl(s, 0.1, 0.24, 0.22, mat({ color: '#2A6A4A', emissive: '#0A2A1A' }), 1.6, 1.48, -1.5);
  const l = new THREE.PointLight('#FFD890', 5, 6, 1.5); l.position.set(1.6, 1.35, -1.4); s.add(l);
  for (let i = 0; i < 7; i++) { const p = box(s, 0.4, 0.008, 0.3, mat({ color: i % 2 ? '#F2EAD6' : '#D8C8A0' }), -0.3 + rnd(i) * 1.4, 0.91 + i * 0.006, -1.4 + rnd(i * 3) * 0.3); p.rotation.y = rnd(i * 5) - 0.5; }
  box(s, 0.3, 0.16, 0.24, mat({ color: '#17171A' }), -0.55, 0.98, -1.6);
  box(s, 1, 2, 0.6, mat({ color: '#6A7270', metalness: 0.4 }), 3.7, 1, -3.4); for (let i = 0; i < 4; i++) box(s, 0.9, 0.03, 0.02, mat({ color: '#C8CCD0' }), 3.7, 0.5 + i * 0.45, -3.08);
  return { scene: s, update(t) { l.intensity = 5 + Math.sin(t * 7) * 0.15; } };
}
export function lab(E) {
  const s = new THREE.Scene(); s.background = new THREE.Color('#0E2420'); warm(E, s, '#F4FFF4', 1.9); room(s, '#2E5A50', '#4A5258');
  for (let r = 0; r < 3; r++) { box(s, 8, 0.07, 0.5, mat({ color: '#C8CCD0', metalness: 0.5 }), -0.5, 1.7 + r * 0.8, -3.7); for (let i = 0; i < 20; i++) cyl(s, 0.09, 0.09, 0.3 + rnd(i * r + 1) * 0.2, mat({ color: ['#E8E4D8', '#8AC0B0', '#C86A5A'][(i + r) % 3], roughness: 0.3 }), -4.2 + i * 0.39, 1.92 + r * 0.8, -3.7, 10); }
  box(s, 5.2, 0.12, 1.5, mat({ color: '#E8ECEC', roughness: 0.3 }), 0, 0.96, -1.2); for (const x of [-2.4, 2.4]) box(s, 0.1, 0.95, 1.2, mat({ color: '#7A8488', metalness: 0.5 }), x, 0.47, -1.2);
  for (let i = 0; i < 9; i++) { cyl(s, 0.045, 0.045, 0.34, mat({ color: ['#D84A5A', '#E8B04A', '#4AC0A0'][i % 3], roughness: 0.15, metalness: 0.2 }), -1.9 + i * 0.17, 1.2, -1.0, 10); } box(s, 1.7, 0.1, 0.3, mat({ color: '#3A4450' }), -1.22, 1.07, -1.0);
  box(s, 0.7, 0.5, 0.5, mat({ color: '#D8DCE0' }), 1.7, 1.28, -1.35); box(s, 0.5, 0.28, 0.02, mat({ color: '#102A20', emissive: '#2AC080', emissiveIntensity: 0.5 }), 1.7, 1.34, -1.09);
  const dna = new THREE.Group(); dna.position.set(3.5, 2.1, -2.4); s.add(dna); const a = mat({ color: '#E8B04A', emissive: '#6A4A10' }), b = mat({ color: '#5AD0B0', emissive: '#105040' });
  for (let i = 0; i < 26; i++) { const an = i * 0.45, y = -1.5 + i * 0.12; ball(dna, 0.09, a, Math.cos(an) * 0.45, y, Math.sin(an) * 0.45); ball(dna, 0.09, b, -Math.cos(an) * 0.45, y, -Math.sin(an) * 0.45); const r = box(dna, 0.85, 0.02, 0.02, mat({ color: '#C8D8D0' }), 0, y, 0); r.rotation.y = -an; }
  return { scene: s, update(t) { dna.rotation.y = t * 0.8; } };
}
