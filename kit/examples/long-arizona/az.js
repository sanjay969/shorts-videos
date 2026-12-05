// USS Arizona long: 3D sets built in code (dawn harbor + memorial, 1941 battleship, underwater wreck, crater cemetery, lab, family kitchen).
import * as THREE from 'three';
import * as WD from './core/world.js';
import { ocean } from './core/sea.js';
import { lightRig } from './core/engine.js';

const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const mat = WD.mat;
const box = (p, w, h, d, m, x = 0, y = 0, z = 0) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; p.add(b); return b; };
const cyl = (p, r1, r2, h, m, x = 0, y = 0, z = 0, s = 18) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, s), m); c.position.set(x, y, z); c.castShadow = c.receiveShadow = true; p.add(c); return c; };
const ball = (p, r, m, x, y, z) => { const c = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), m); c.position.set(x, y, z); c.castShadow = true; p.add(c); return c; };
const spriteTex = (key, inner, outer) => WD.canvasTex(key, 128, 128, (g) => { const r = g.createRadialGradient(64, 64, 4, 64, 64, 62); r.addColorStop(0, inner); r.addColorStop(1, outer); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
const spr = (p, tex, s, o = {}) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, ...o })); m.scale.set(s, s, 1); p.add(m); return m; };

function ridge(scene, col, z, h, seed, w = 700) {
  const sh = new THREE.Shape(); sh.moveTo(-w / 2, -4); for (let i = 0; i <= 40; i++) { const x = -w / 2 + w * i / 40; sh.lineTo(x, h * (0.45 + 0.35 * Math.sin(i * 0.55 + seed) + 0.2 * rnd(i + seed * 9))); } sh.lineTo(w / 2, -4);
  const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshBasicMaterial({ color: col, fog: false, side: THREE.DoubleSide })); m.position.z = z; scene.add(m); return m;
}
export function palm(p, x, y, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); p.add(g);
  const tr = cyl(g, 0.12, 0.22, 5, mat({ color: '#7A5A3A' }), 0, 2.5, 0, 8); tr.rotation.z = (rnd(x * 7 + z) - 0.5) * 0.14;
  const lm = mat({ color: '#3F7A3C', side: THREE.DoubleSide });
  for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; const l = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 6), lm); l.scale.set(1.5, 0.07, 0.32); l.position.set(Math.cos(a) * 1.25, 4.9, Math.sin(a) * 1.25); l.rotation.y = -a; l.rotation.z = -0.35; g.add(l); }
  return g;
}

/** white memorial spanning the sunken hull (sagging roofline, open windows) */
function memorial() {
  const g = new THREE.Group(), white = mat({ color: '#F6F1E6', roughness: 0.7 });
  const top = (x) => 3.0 + 2.1 * Math.pow(Math.abs(x) / 11, 1.8);
  const sh = new THREE.Shape(); sh.moveTo(-11, 0); sh.lineTo(11, 0); for (let i = 0; i <= 30; i++) { const x = 11 - 22 * i / 30; sh.lineTo(x, top(x)); } sh.lineTo(-11, 0);
  for (let i = -3; i <= 3; i++) { const x = i * 2.5, h = top(x) - 1.4; const w = new THREE.Path(); w.moveTo(x - 0.75, 0.9); w.lineTo(x - 0.75, h); w.lineTo(x + 0.75, h); w.lineTo(x + 0.75, 0.9); w.lineTo(x - 0.75, 0.9); sh.holes.push(w); }
  for (const z of [-2.1, 1.7]) { const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.4, bevelEnabled: false }), white); m.position.set(0, 0.8, z); m.castShadow = m.receiveShadow = true; g.add(m); }
  box(g, 22, 0.5, 4.2, white, 0, 0.75, 0);
  for (let i = 0; i < 30; i++) { const x = -10.65 + i * 0.735; const s = box(g, 0.76, 0.22, 4.2, white, x, 0.8 + top(x) - 0.1, 0); s.rotation.z = Math.atan((top(x + 0.2) - top(x - 0.2)) / 0.4); }
  for (const x of [-8, 8]) for (const z of [-1.5, 1.5]) cyl(g, 0.35, 0.4, 2, mat({ color: '#CFC8B8' }), x, -0.2, z);
  const pole = cyl(g, 0.07, 0.09, 6, white, 0, 8, 0, 8);
  const flagT = WD.canvasTex('flag', 380, 200, (c) => { for (let i = 0; i < 13; i++) { c.fillStyle = i % 2 ? '#F4F0E8' : '#B22234'; c.fillRect(0, i * 200 / 13, 380, 200 / 13 + 1); } c.fillStyle = '#2A3A6E'; c.fillRect(0, 0, 170, 108); c.fillStyle = '#FFF'; for (let r = 0; r < 5; r++) for (let k = 0; k < 6; k++) { c.beginPath(); c.arc(16 + k * 28, 14 + r * 20, 4, 0, 7); c.fill(); } });
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.4, 16, 4), mat({ map: flagT, side: THREE.DoubleSide })); flag.position.set(1.35, 10.2, 0); g.add(flag);
  const base = flag.geometry.attributes.position.array.slice();
  g.wave = (t) => { const p = flag.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = base[i * 3]; p.setZ(i, Math.sin(x * 3 - t * 4) * 0.12 * (x + 1.3) / 2.6); } p.needsUpdate = true; flag.geometry.computeVertexNormals(); };
  return g;
}

export function harbor(E) {
  const O = ocean(E, { dawn: true }); const s = O.scene; s.fog = new THREE.Fog('#E9B49A', 90, 380);
  O.water.material.color.set('#274A72'); O.water.material.roughness = 0.24; O.water.material.metalness = 0.3;
  ridge(s, '#6A6490', -330, 34, 1); ridge(s, '#46507A', -250, 18, 4);
  const mem = memorial(); mem.position.set(0, 0.3, -6); s.add(mem);
  const rust = mat({ color: '#7A4630', roughness: 0.75 });
  const ring = cyl(s, 3.2, 3.4, 1.8, rust, 0, 0.1, 10, 40); cyl(s, 2.2, 2.2, 1.9, mat({ color: '#3A2418' }), 0, 0.1, 10, 40);
  for (let i = 0; i < 26; i++) { const x = -16 + i * 1.3; if (Math.abs(x) < 3.6) continue; cyl(s, 0.1, 0.14, 0.5 + rnd(i) * 0.8, rust, x, 0.15, 4 + (i % 2) * 7 + rnd(i * 3), 8); }
  const oilT = WD.canvasTex('oil2', 256, 256, (c) => { const cols = ['255,190,90', '200,110,230', '80,200,230', '120,235,150', '255,225,120']; c.filter = 'blur(5px)';
    const blob = (R, f, seed) => { c.beginPath(); for (let i = 0; i <= 48; i++) { const a = i / 48 * 6.283; const r = R * (1 + 0.2 * Math.sin(a * 3 + seed) + 0.13 * Math.sin(a * 5 + seed * 2.3)); const x = 128 + Math.cos(a) * r, y = 128 + Math.sin(a) * r * 0.8; i ? c.lineTo(x, y) : c.moveTo(x, y); } f(); };
    for (let i = 4; i >= 0; i--) blob(24 + i * 17, () => { c.fillStyle = `rgba(${cols[i]},0.48)`; c.fill(); }, i * 1.7); blob(14, () => { c.fillStyle = 'rgba(10,8,18,0.7)'; c.fill(); }, 9); c.filter = 'blur(2px)'; c.lineWidth = 3; [38, 58, 80].forEach((R, i) => blob(R, () => { c.strokeStyle = `rgba(${cols[i + 1]},0.5)`; c.stroke(); }, i * 2.9 + 1)); });
  const oils = []; for (let i = 0; i < 16; i++) { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshBasicMaterial({ map: oilT, transparent: true, depthWrite: false, fog: false })); m.rotation.x = -Math.PI / 2; m.rotation.z = rnd(i * 17) * 6.28; m.scale.set(1, 1, 1); s.add(m); oils.push(m); }
  // shore + palms
  for (const sd of [-1, 1]) { box(s, 60, 1.2, 90, mat({ color: '#4E6A44' }), sd * 78, 0, -40); for (let i = 0; i < 12; i++) palm(s, sd * (50 + rnd(i * sd + 5) * 22), 0.5, -75 + i * 8, 1.1 + rnd(i) * 0.5); }
  const birds = []; for (let i = 0; i < 7; i++) { const b = new THREE.Group(); const m = new THREE.MeshBasicMaterial({ color: '#F4EFE8' }); [-1, 1].forEach((k) => { const w = box(b, 0.7, 0.04, 0.2, m, k * 0.34, 0, 0); w.userData.k = k; }); s.add(b); birds.push(b); }
  return { scene: s, update(t, cam, oilOn = 1) {
    O.update(t, cam); mem.wave(t);
    oils.forEach((m, i) => { const per = 5.5, ph = ((t + i * per / 16 * 3.7) % per) / per; m.visible = !!oilOn && ph < 0.98; const bx = i < 6 ? -4 + rnd(i) * 8 : -7 + rnd(i) * 14, bz = i < 6 ? 14 + rnd(i * 5) * 5 : 6 + rnd(i * 5) * 14; m.position.set(bx + ph * 1.8, 0.55, bz + ph * 0.8); m.scale.set((0.5 + ph * 2.3) * 1.35, (0.5 + ph * 2.3) * 0.72, 1); m.material.opacity = Math.min(1, ph * 8) * (1 - ph) * 1.3; });
    birds.forEach((b, i) => { b.position.set(-30 + ((t * (2.2 + i * 0.2) + i * 11) % 60), 12 + i * 0.9 + Math.sin(t + i) * 0.5, -20 - i * 3); b.children.forEach((w) => (w.rotation.z = w.userData.k * Math.sin(t * 7 + i) * 0.5)); });
  } };
}

function battleship() {
  const g = new THREE.Group(), grey = mat({ color: '#9AA3AE', roughness: 0.6 }), dk = mat({ color: '#5E6772' }), deck = mat({ color: '#B99A74' });
  const sh = new THREE.Shape(); sh.moveTo(-19, -3); sh.lineTo(13, -3); sh.quadraticCurveTo(19, -1.5, 21, 0); sh.quadraticCurveTo(19, 1.5, 13, 3); sh.lineTo(-19, 3); sh.quadraticCurveTo(-21, 0, -19, -3);
  const hull = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 3, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, -0.8, 0), grey); hull.castShadow = hull.receiveShadow = true; g.add(hull);
  const dm = new THREE.Mesh(new THREE.ShapeGeometry(sh).rotateX(-Math.PI / 2).translate(0, 2.22, 0), deck); dm.receiveShadow = true; g.add(dm);
  const turret = (x, y, dir) => { const t = new THREE.Group(); t.position.set(x, y, 0); g.add(t); cyl(t, 1.7, 1.9, 0.5, dk, 0, 0.25, 0); box(t, 2.8, 1.1, 2.9, grey, 0, 1.0, 0); for (const z of [-0.75, 0, 0.75]) { const b = cyl(t, 0.14, 0.18, 4, dk, dir * 3.2, 1.05, z, 8); b.rotation.z = Math.PI / 2; } };
  turret(11, 2.2, 1); turret(7.4, 3.2, 1); turret(-11, 3.2, -1); turret(-14.6, 2.2, -1);
  box(g, 11, 1.6, 4.4, grey, -1, 3, 0); box(g, 4, 1.6, 3.4, grey, 2, 4.6, 0); box(g, 2.4, 1.2, 2.6, dk, 2.4, 6, 0);
  cyl(g, 0.9, 1.1, 4.2, dk, -2.4, 5.8, 0);
  for (const x of [3.4, -6.4]) { for (const [dx, dz] of [[-1.4, -1.2], [-1.4, 1.2], [1.2, 0]]) { const l = cyl(g, 0.12, 0.16, 10, grey, x + dx / 2, 8, dz / 2, 8); l.rotation.z = dx * 0.095; l.rotation.x = -dz * 0.095; } cyl(g, 1.2, 0.8, 1.1, grey, x, 13.2, 0); cyl(g, 0.05, 0.07, 3, dk, x, 15.2, 0, 6); }
  for (let i = -17; i < 14; i += 1.4) for (const s of [-1, 1]) box(g, 0.06, 0.7, 0.06, dk, i, 2.55, s * 2.85);
  return g;
}
function plane() { const g = new THREE.Group(), m = mat({ color: '#8E9A8A' }); const f = cyl(g, 0.3, 0.12, 3, m, 0, 0, 0, 10); f.rotation.z = -Math.PI / 2; box(g, 0.7, 0.08, 4.6, m, 0.3, 0, 0); box(g, 0.45, 0.06, 1.6, m, -1.3, 0, 0); box(g, 0.45, 0.7, 0.07, m, -1.3, 0.35, 0); return g; }

export function row1941(E) {
  const O = ocean(E, { day: true }); const s = O.scene; s.fog = new THREE.Fog('#C4E2F2', 110, 390);
  ridge(s, '#7FA6A0', -300, 30, 2); ridge(s, '#5C8A70', -230, 15, 7);
  const az = battleship(); s.add(az); const b2 = battleship(); b2.position.set(48, 0, -3); s.add(b2); const b3 = battleship(); b3.position.set(-48, 0, -3); s.add(b3);
  box(s, 240, 1.4, 22, mat({ color: '#6F8A54' }), 0, 0, -24); for (let i = 0; i < 34; i++) palm(s, -100 + i * 6 + rnd(i) * 3, 0.7, -20 - rnd(i * 4) * 10, 0.9 + rnd(i * 2) * 0.5);
  for (let i = 0; i < 9; i++) { const x = -80 + i * 20; box(s, 9, 3, 6, mat({ color: ['#E9DFC8', '#D8C8A8', '#C9B090'][i % 3] }), x, 2.2, -32); box(s, 9.6, 0.6, 6.6, mat({ color: '#9A4A3A' }), x, 4, -32); }
  const planes = []; for (let i = 0; i < 7; i++) { const p = plane(); s.add(p); planes.push(p); }
  const smokeT = spriteTex('smoke', 'rgba(40,36,36,0.95)', 'rgba(40,36,36,0)'), fireT = spriteTex('fire', 'rgba(255,220,130,1)', 'rgba(230,80,20,0)');
  const smoke = [], fire = []; for (let i = 0; i < 46; i++) smoke.push(spr(s, smokeT, 4)); for (let i = 0; i < 18; i++) fire.push(spr(s, fireT, 3, { blending: THREE.AdditiveBlending }));
  const fl = new THREE.PointLight('#FF9A40', 0, 90, 1.2); fl.position.set(10, 8, 2); s.add(fl);
  return { scene: s, az, update(t, cam, { planesOn = 0, burn = 0, age = 10 } = {}) {
    O.update(t, cam);
    planes.forEach((p, i) => { p.visible = !!planesOn; p.position.set(-90 + ((t * 17 + i * 17) % 180), 22 + (i % 3) * 4 + Math.sin(t * 0.7 + i), -40 + i * 8); p.rotation.x = Math.sin(t + i) * 0.1; });
    smoke.forEach((m, i) => { const ph = ((t * 0.14 + i / 46) % 1); m.visible = burn > 0 && ph < Math.min(1, age * 0.25); m.position.set(9 + (rnd(i) - 0.5) * 7 + ph * ph * 22, 3 + ph * 30, (rnd(i * 3) - 0.5) * 5 - ph * 4); m.scale.setScalar((3 + ph * 15) * burn); m.material.opacity = 0.9 * (1 - ph) * Math.min(1, ph * 10); });
    fire.forEach((m, i) => { const ph = ((t * (0.9 + rnd(i) * 0.6) + i / 18) % 1); m.visible = burn > 0; m.position.set(8 + (rnd(i * 7) - 0.5) * 9, 2.4 + ph * 5, 2.6 + (rnd(i * 9) - 0.5) * 2); m.scale.setScalar((3.6 - ph * 2.6) * burn * Math.min(1, age * 2)); m.material.opacity = (1 - ph) * 0.9; });
    fl.intensity = burn > 0 ? 250 * burn * (0.8 + 0.2 * Math.sin(t * 17)) : 0;
  } };
}

export function deep(E) {
  const s = new THREE.Scene(); s.background = new THREE.Color('#0F3A4E'); s.fog = new THREE.Fog('#0F3A4E', 14, 90);
  s.add(new THREE.HemisphereLight('#BFEAF2', '#12262C', 2.1)); const k = new THREE.DirectionalLight('#FFF0CE', 2.0); k.position.set(8, 30, 14); s.add(k);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(300, 300, 60, 60).rotateX(-Math.PI / 2), mat({ color: '#6A6048' })); const p = floor.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, rnd(i) * 0.5 + Math.sin(p.getX(i) * 0.2) * 0.4 - 1); floor.geometry.computeVertexNormals(); s.add(floor);
  const b = battleship(); b.position.y = -1.2; b.rotation.x = 0.07; b.children.forEach((c, i) => { if (c.position.y > 7) c.visible = false; }); const cols = ['#6E5A46', '#5E6A52', '#7A4E38', '#4E5E54']; let n = 0; b.traverse((m) => { if (m.isMesh) m.material = mat({ color: cols[n++ % 4], roughness: 0.95 }); }); s.add(b);
  const crust = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.3, 0), mat({ color: '#8A7A5A', flatShading: true }), 420); const M = new THREE.Matrix4(); for (let i = 0; i < 420; i++) { const x = -19 + rnd(i) * 38; const side = rnd(i * 2) > 0.5 ? 1 : -1; const onDeck = i % 3 === 0; M.makeScale(0.5 + rnd(i * 3), 0.3 + rnd(i * 5) * 0.7, 0.5 + rnd(i * 7)); M.setPosition(x, onDeck ? 1.15 : -0.8 + rnd(i * 9) * 1.8, onDeck ? (rnd(i * 11) - 0.5) * 5 : side * (2.9 + rnd(i * 13) * 0.4)); crust.setMatrixAt(i, M); } s.add(crust);
  const shaftT = WD.canvasTex('shaft', 64, 256, (c) => { const g = c.createLinearGradient(0, 0, 64, 0); g.addColorStop(0, 'rgba(190,240,240,0)'); g.addColorStop(0.5, 'rgba(190,240,240,0.55)'); g.addColorStop(1, 'rgba(190,240,240,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 256); const v = c.createLinearGradient(0, 0, 0, 256); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,1)'); c.globalCompositeOperation = 'destination-out'; c.fillStyle = v; c.fillRect(0, 0, 64, 256); });
  const shafts = []; for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(3, 30), new THREE.MeshBasicMaterial({ map: shaftT, transparent: true, opacity: 0.32, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })); m.position.set(-24 + i * 8, 14, -6 + (i % 3) * 5); m.rotation.z = 0.22; s.add(m); shafts.push(m); }
  const n2 = 500, pos = new Float32Array(n2 * 3); for (let i = 0; i < n2; i++) pos.set([(rnd(i) - 0.5) * 60, rnd(i * 3) * 18, (rnd(i * 7) - 0.5) * 40], i * 3); const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); const pts = new THREE.Points(pg, new THREE.PointsMaterial({ color: '#CFEFEA', size: 0.09, transparent: true, opacity: 0.6 })); s.add(pts);
  const fish = []; for (let i = 0; i < 16; i++) { const f = new THREE.Group(); const m = mat({ color: '#C8D4B0', roughness: 0.4 }); const bd = ball(f, 0.22, m, 0, 0, 0); bd.scale.set(1.6, 0.8, 0.5); const tl = box(f, 0.22, 0.3, 0.04, m, -0.45, 0, 0); s.add(f); fish.push(f); }
  const oil = []; for (let i = 0; i < 14; i++) { const m = ball(s, 0.17, mat({ color: '#0A0806', roughness: 0.15, metalness: 0.4 }), 0, 0, 0); oil.push(m); }
  return { scene: s, update(t) { pts.position.y = (t * 0.25) % 2; pts.position.x = Math.sin(t * 0.2); shafts.forEach((m, i) => { m.position.x = -24 + i * 8 + Math.sin(t * 0.3 + i) * 1.5; m.material.opacity = 0.22 + 0.12 * Math.sin(t * 0.7 + i * 2); });
    fish.forEach((f, i) => { f.position.set(-22 + ((t * (1.3 + rnd(i) * 0.6) + i * 3.1) % 44), 4 + rnd(i * 5) * 5 + Math.sin(t + i) * 0.3, 3 + rnd(i * 3) * 5); f.rotation.y = Math.sin(t * 5 + i) * 0.12; });
    oil.forEach((m, i) => { const ph = (t * 0.13 + i / 14) % 1; m.position.set(4 + Math.sin(ph * 9 + i) * 0.5, 1.5 + ph * 18, 3.2 + Math.cos(ph * 7) * 0.4); m.scale.setScalar(0.5 + ph); }); } };
}

export function cemetery(E) {
  const s = new THREE.Scene(); WD.sky(s, { top: '#35508E', horizon: '#F6C88E', ground: '#F6C88E', r: 420 }); s.fog = new THREE.Fog('#EFC79C', 70, 340);
  WD.sunlight(s, E, { col: '#FFD9A0', i: 2.8, pos: [-14, 11, 9], box: 16, sky: '#BFD0FF', ground: '#5A6A44', hemi: 1.15 });
  const grassT = WD.canvasTex('lawn', 256, 256, (c) => { c.fillStyle = '#58853E'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 2600; i++) { c.fillStyle = ['#4C7835', '#679A48', '#74A452'][i % 3]; c.fillRect(rnd(i) * 256, rnd(i * 3) * 256, 2, 5); } c.fillStyle = 'rgba(255,255,210,0.07)'; c.fillRect(0, 0, 128, 256); }, [30, 30]);
  const g = new THREE.Mesh(new THREE.PlaneGeometry(300, 300).rotateX(-Math.PI / 2), mat({ map: grassT })); g.receiveShadow = true; s.add(g);
  for (let i = 0; i < 46; i++) { const a = i / 46 * 6.283; const r = 120 + rnd(i) * 14; const h = ball(s, 1, mat({ color: ['#466A3C', '#52763F', '#3C5C38'][i % 3] }), Math.cos(a) * r, -3, Math.sin(a) * r); h.scale.set(17, 13 + rnd(i * 3) * 11, 17); h.castShadow = false; }
  const mm = mat({ color: '#D6D2C8', roughness: 0.6 }); const N = 13 * 18; const im = new THREE.InstancedMesh(new THREE.BoxGeometry(0.9, 0.09, 0.5), mm, N); const M = new THREE.Matrix4(); let k = 0; for (let r = 0; r < 18; r++) for (let c = 0; c < 13; c++) { M.makeTranslation((c - 6) * 2.1, 0.05, -r * 1.9 + 6); im.setMatrixAt(k++, M); } im.receiveShadow = true; s.add(im);
  const plateT = WD.canvasTex('plate', 512, 288, (c) => { c.fillStyle = '#CFCABF'; c.fillRect(0, 0, 512, 288); for (let i = 0; i < 1400; i++) { c.fillStyle = `rgba(90,84,74,${rnd(i) * 0.18})`; c.fillRect(rnd(i * 3) * 512, rnd(i * 7) * 288, 3, 3); } c.strokeStyle = '#6A645A'; c.lineWidth = 6; c.strokeRect(14, 14, 484, 260); c.fillStyle = '#34302A'; c.textAlign = 'center'; c.font = '900 78px Caladea, serif'; c.fillText('UNKNOWN', 256, 120); c.font = '700 44px Caladea, serif'; c.fillText('DECEMBER 7, 1941', 256, 205); });
  const plate = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.1, 0.63), [mm, mm, mat({ map: plateT }), mm, mm, mm]); plate.position.set(0, 0.11, 8); plate.receiveShadow = true; s.add(plate);
  const flowers = new THREE.Group(); s.add(flowers); for (let i = 0; i < 26; i++) { const x = 0.8 + rnd(i) * 0.4, z = 7.8 + rnd(i * 3) * 0.5; ball(flowers, 0.055, mat({ color: ['#E24A5A', '#F4EFE4', '#F2B73A', '#B84AA0'][i % 4] }), x, 0.14 + rnd(i * 7) * 0.12, z); cyl(flowers, 0.008, 0.008, 0.15, mat({ color: '#3A6A2E' }), x, 0.08, z, 5); }
  const flagT = WD.canvasTex('flag', 380, 200, () => {}); const flag = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.4), mat({ map: flagT, side: THREE.DoubleSide })); flag.position.set(13.4, 7.4, -9); s.add(flag); cyl(s, 0.07, 0.1, 8.4, mat({ color: '#E8E4DA' }), 12, 4.2, -9, 8);
  for (const [x, z, sc] of [[-17, -6, 1.2], [-19, -20, 1.5], [18, -18, 1.3], [-24, 4, 1.3], [23, -2, 1.1], [16, -34, 1.4], [-14, -36, 1.2], [28, -24, 1.4]]) { const t = WD.tree(sc * 1.8, '#3E6E38'); t.position.set(x, 0, z); s.add(t); }
  for (let i = 0; i < 9; i++) palm(s, -32 + i * 8, 0, -50 - (i % 2) * 6, 1.4);
  return { scene: s, update(t) { flag.rotation.y = Math.sin(t * 2.4) * 0.18; } };
}

export function lab(E) {
  const s = new THREE.Scene(); s.background = new THREE.Color('#101C34'); s.fog = new THREE.Fog('#101C34', 12, 34);
  s.environment = E.envMap; s.environmentIntensity = 0.35; lightRig(s, { key: '#FFF1DC', keyI: 2.2, keyPos: [3, 6, 4], rimCol: '#8AB0FF', rimI: 1.3, sky: '#DCE6FF', ground: '#2A2E3E', hemiI: 1.0, shadowBox: 6 });
  box(s, 24, 0.2, 18, mat({ color: '#3A4258' }), 0, -0.1, 0); box(s, 24, 8, 0.3, mat({ color: '#2E4066' }), 0, 4, -6);
  for (let r = 0; r < 3; r++) { box(s, 12, 0.08, 0.6, mat({ color: '#C9A25A', metalness: 0.4, roughness: 0.4 }), 0, 1.7 + r * 1.1, -5.6); for (let i = 0; i < 17; i++) box(s, 0.5, 0.55 + rnd(i * r) * 0.2, 0.45, mat({ color: ['#D8CCB0', '#B8A888', '#E4DCC8'][(i + r) % 3] }), -5.6 + i * 0.7, 2.05 + r * 1.1, -5.55); }
  box(s, 5.4, 0.12, 1.7, mat({ color: '#E8EAF0', roughness: 0.35 }), 0, 0.96, -1.2); for (const x of [-2.5, 2.5]) for (const z of [-1.9, -0.5]) box(s, 0.1, 0.95, 0.1, mat({ color: '#6A7088', metalness: 0.6 }), x, 0.47, z);
  const cols = ['#D84A5A', '#E8B04A', '#4AA0D8', '#7AC088']; for (let i = 0; i < 8; i++) { const x = -2.1 + i * 0.2; cyl(s, 0.05, 0.05, 0.34, new THREE.MeshPhysicalMaterial({ color: '#EAF4FF', transparent: true, opacity: 0.4, roughness: 0.05 }), x, 1.2, -1.2, 12); cyl(s, 0.04, 0.04, 0.16, mat({ color: cols[i % 4] }), x, 1.12, -1.2, 12); } box(s, 1.75, 0.07, 0.24, mat({ color: '#2E3448' }), -1.4, 1.08, -1.2);
  const sc = new THREE.Group(); sc.position.set(1.55, 1.02, -1.25); s.add(sc); const bm = mat({ color: '#2A2E3C', metalness: 0.5, roughness: 0.35 }); box(sc, 0.5, 0.08, 0.4, bm, 0, 0.04, 0); const arm = cyl(sc, 0.05, 0.06, 0.5, bm, -0.15, 0.3, 0); arm.rotation.z = -0.2; const tube = cyl(sc, 0.07, 0.055, 0.34, mat({ color: '#E8E8EE', roughness: 0.3 }), 0.03, 0.46, 0); tube.rotation.z = 0.35; box(sc, 0.26, 0.04, 0.24, bm, 0.08, 0.22, 0);
  // sealed evidence boxes (no remains shown)
  [[0.1, -1.35], [0.75, -0.95]].forEach(([x, z], i) => { box(s, 0.55, 0.24, 0.38, mat({ color: '#C8B48A' }), x, 1.14, z); box(s, 0.3, 0.005, 0.16, mat({ color: '#F6F2E8' }), x, 1.265, z); });
  const dna = new THREE.Group(); dna.position.set(3.6, 2.4, -2.6); s.add(dna); const a = mat({ color: '#E8B04A', roughness: 0.3, emissive: '#6A4A10' }), b = mat({ color: '#6AB0E8', roughness: 0.3, emissive: '#103A6A' }), rm = mat({ color: '#E8ECF4' });
  for (let i = 0; i < 30; i++) { const an = i * 0.42, y = -1.9 + i * 0.13; ball(dna, 0.11, a, Math.cos(an) * 0.55, y, Math.sin(an) * 0.55); ball(dna, 0.11, b, -Math.cos(an) * 0.55, y, -Math.sin(an) * 0.55); const r = cyl(dna, 0.022, 0.022, 1.1, rm, 0, y, 0, 6); r.rotation.set(0, -an, Math.PI / 2); }
  return { scene: s, dna, update(t) { dna.rotation.y = t * 0.7; } };
}

export function kitchen(E) {
  const R = WD.interior(E, { w: 8, depth: 6, h: 3.6, wall: '#34507A', motif: '#3E5E8A', floor: '#8A5E3C', ceiling: '#E8DCC4', signText: null, picture: false, counterOn: false, litter: false, bulbs: false });
  if (R.window) R.window.material.color.set('#F4C27A');
  const s = R.scene; const wood = mat({ map: WD.T.planks('#7A4E30') });
  box(s, 2.8, 0.1, 1.3, wood, 0, 0.82, -3.2); for (const x of [-1.25, 1.25]) for (const z of [-3.75, -2.65]) box(s, 0.09, 0.8, 0.09, wood, x, 0.4, z);
  const lamp = new THREE.PointLight('#FFD08A', 6, 8, 1.5); lamp.position.set(-0.9, 1.7, -3.2); s.add(lamp); cyl(s, 0.03, 0.12, 0.35, mat({ color: '#C9A13B', metalness: 0.6 }), -1.0, 1.04, -3.3); cyl(s, 0.14, 0.24, 0.24, mat({ color: '#F6D8A0', emissive: '#E8A84A', emissiveIntensity: 0.7 }), -1.0, 1.33, -3.3);
  const photo = WD.canvasTex('sailorphoto', 256, 320, (c) => { c.fillStyle = '#E8DCC4'; c.fillRect(0, 0, 256, 320); c.fillStyle = '#7A6A52'; c.fillRect(20, 20, 216, 250); c.fillStyle = '#E8DCC4'; c.beginPath(); c.arc(128, 125, 46, 0, 7); c.fill(); c.beginPath(); c.roundRect(58, 178, 140, 92, [70, 70, 0, 0]); c.fill(); c.fillRect(82, 62, 92, 34); c.fillStyle = '#4A3A28'; c.font = '700 22px Caladea, serif'; c.textAlign = 'center'; c.fillText('ILLUSTRATION', 128, 302); });
  const fr = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.42), mat({ map: photo })); fr.position.set(0.1, 1.09, -3.35); fr.rotation.x = -0.12; s.add(fr); box(s, 0.38, 0.46, 0.03, mat({ color: '#C9A13B', metalness: 0.5, roughness: 0.35 }), 0.1, 1.09, -3.38).rotation.x = -0.12;
  for (let i = 0; i < 6; i++) { const p = box(s, 0.34, 0.006, 0.24, mat({ color: i % 2 ? '#F2EAD6' : '#E4D8BC' }), -0.4 + rnd(i) * 1.3, 0.878 + i * 0.004, -3.0 + rnd(i * 3) * 0.3); p.rotation.y = rnd(i * 7) * 1.4 - 0.7; }
  // wall map + framed family tree
  const mt = WD.canvasTex('ftree', 512, 384, (c) => { c.fillStyle = '#EFE6D0'; c.fillRect(0, 0, 512, 384); c.strokeStyle = '#6A5030'; c.lineWidth = 5; [[256, 60, 130, 170], [256, 60, 382, 170], [130, 170, 70, 300], [130, 170, 190, 300], [382, 170, 322, 300], [382, 170, 442, 300]].forEach(([a, b, d, e]) => { c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke(); }); [[256, 60], [130, 170], [382, 170], [70, 300], [190, 300], [322, 300], [442, 300]].forEach(([x, y], i) => { c.fillStyle = i === 6 ? '#C8962E' : '#34507A'; c.beginPath(); c.arc(x, y, 32, 0, 7); c.fill(); }); });
  const tp = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.12), mat({ map: mt })); tp.position.set(-2.85, 2.1, -5.86); s.add(tp);
  return R;
}
