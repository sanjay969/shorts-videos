// Lightning ranger pieces (1 Dec 2026): a stormy Blue Ridge world (layered ridges in blue haze, pine forests, a wooden
// fire lookout tower, a mountain road, a small house + yard with a power pole, a trout pool), a 3D lightning bolt,
// rain around the camera, and 2D graphics: jagged bolt, strike tally, odds crowd grid, fishing rod hold prop.
import * as THREE from 'three';
import * as WD from './core/world.js';
import { ctx, clamp, lerp, eo, eio, eob, rnd } from './core/lib.js';
import { INK } from './core/toon.js';
import { house } from './core/props.js';

const M = (o) => WD.mat(o);
const bx = (w, h, d, m, x, y, z, p) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; p.add(o); return o; };

function pineG(h = 4, seed = 1) { const g = new THREE.Group(), green = M({ color: ['#2F5A3E', '#355E3A', '#2A5034'][seed % 3], flatShading: true });
  const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, h * 0.3, 6), M({ color: '#5A3A24' })); tr.position.y = h * 0.15; g.add(tr);
  for (let i = 0; i < 3; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry((1 - i * 0.25) * h * 0.28, h * 0.42, 8), green); c.position.y = h * (0.32 + i * 0.2); c.castShadow = true; g.add(c); } return g; }

export function lookout() {
  const g = new THREE.Group(), w = M({ map: WD.T.planks('#8A6A48', [0.6, 2]) }), H = 6;
  [[-1.2, -1.2], [1.2, -1.2], [-1.2, 1.2], [1.2, 1.2]].forEach(([x, z]) => { const l = bx(0.18, H, 0.18, w, x, H / 2, z, g); l.rotation.z = -x * 0.02; l.rotation.x = z * 0.02; });
  for (let y = 1.5; y < H; y += 1.6) { [[0, -1.2, 2.4, 0.1], [0, 1.2, 2.4, 0.1]].forEach(([x, z, ww]) => bx(ww, 0.1, 0.1, w, x, y, z, g)); [[-1.2, 0], [1.2, 0]].forEach(([x, z]) => bx(0.1, 0.1, 2.4, w, x, y, z, g)); }
  bx(3.2, 0.2, 3.2, w, 0, H, 0, g);
  const cab = M({ map: WD.T.siding('#C9B48A', [2, 1]) }); bx(3.0, 0.9, 3.0, cab, 0, H + 0.55, 0, g);
  const glass = M({ color: '#9CC7E4', roughness: 0.15, metalness: 0.2, emissive: '#2A3A50', emissiveIntensity: 0.4 }); bx(2.9, 1.1, 2.9, glass, 0, H + 1.55, 0, g);
  [[-1.45, -1.45], [1.45, -1.45], [-1.45, 1.45], [1.45, 1.45]].forEach(([x, z]) => bx(0.12, 1.2, 0.12, w, x, H + 1.55, z, g));
  const roof = new THREE.Mesh(new THREE.ConeGeometry(2.5, 1.2, 4), M({ color: '#5A4A44' })); roof.rotation.y = Math.PI / 4; roof.position.y = H + 2.7; roof.castShadow = true; g.add(roof);
  const lad = new THREE.Group(); [-0.25, 0.25].forEach((x) => bx(0.06, H, 0.06, w, x, H / 2, 0, lad)); for (let y = 0.3; y < H; y += 0.35) bx(0.5, 0.04, 0.04, w, 0, y, 0, lad); lad.position.set(0, 0, 1.6); lad.rotation.x = -0.12; g.add(lad);
  g.top = H; return g;
}
export function truck(col = '#4E6A3E') {
  const g = new THREE.Group(), m = M({ color: col, roughness: 0.45, metalness: 0.2 }), dark = M({ color: '#1E1E24', roughness: 0.6 });
  bx(1.7, 0.6, 4.2, m, 0, 0.75, 0, g); bx(1.6, 0.08, 1.5, m, 0, 1.86, 0.6, g); bx(1.6, 0.85, 0.08, m, 0, 1.45, -0.13, g); [[-0.78, 1.33], [0.78, 1.33], [-0.78, -0.13], [0.78, -0.13]].forEach(([x, z]) => bx(0.08, 0.85, 0.08, m, x, 1.45, z, g)); bx(1.5, 0.25, 0.4, M({ color: '#3A2A22' }), 0, 1.15, 0.2, g); g.seat = [0.35, 0.55, 0.45];
  const glass = new THREE.MeshStandardMaterial({ color: '#9CC7E4', transparent: true, opacity: 0.22, roughness: 0.05, depthWrite: false });
  const ws = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.6), glass); ws.position.set(0, 1.5, 1.37); g.add(ws);
  [-1, 1].forEach((s) => bx(0.04, 0.1, 1.5, m, s * 0.8, 1.83, 0.6, g));
  bx(1.7, 0.4, 0.1, m, 0, 1.25, -2.05, g); [-1, 1].forEach((s) => bx(0.1, 0.4, 2.3, m, s * 0.8, 1.25, -0.95, g));
  [[-0.86, 1.3], [0.86, 1.3], [-0.86, -1.4], [0.86, -1.4]].forEach(([x, z]) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.26, 16), dark); w.rotation.z = Math.PI / 2; w.position.set(x, 0.4, z); g.add(w); });
  const badge = WD.canvasTex('npsdoor', 128, 128, (c) => { c.fillStyle = '#E8D9B0'; c.beginPath(); c.arc(64, 64, 56, 0, 7); c.fill(); c.strokeStyle = '#2A2630'; c.lineWidth = 6; c.stroke(); c.fillStyle = '#2E5A3A'; c.beginPath(); c.moveTo(64, 22); c.lineTo(100, 92); c.lineTo(28, 92); c.closePath(); c.fill(); });
  [-1, 1].forEach((s) => { const b = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), M({ map: badge, transparent: true })); b.position.set(s * 0.81, 1.35, 0.6); b.rotation.y = s * Math.PI / 2; g.add(b); });
  [-0.55, 0.55].forEach((x) => { const l = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), M({ color: '#FFF3C8', emissive: '#FFE7A0', emissiveIntensity: 1.0 })); l.position.set(x, 0.95, 2.1); g.add(l); });
  return g;
}
/** jagged 3D lightning bolt: .strike(from, to, seed, k) — k 0 hides it */
export function bolt3D() {
  const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#DDE8FF').multiplyScalar(3.2), toneMapped: false, transparent: true });
  const g = new THREE.Group(); let mesh = null, key = '';
  g.strike = (a, b, seed, k, branches = 2) => {
    g.visible = k > 0; if (k <= 0) return; mat.opacity = clamp(k);
    const kk = `${seed}|${a.toArray().map((v) => v.toFixed(1))}|${b.toArray().map((v) => v.toFixed(1))}`;
    if (kk !== key) { key = kk; if (mesh) { g.remove(mesh); mesh.traverse((o) => o.geometry && o.geometry.dispose()); }
      mesh = new THREE.Group(); const L = a.distanceTo(b);
      const path = (p0, p1, n, amp, s) => { const pts = []; for (let i = 0; i <= n; i++) { const p = p0.clone().lerp(p1, i / n); if (i > 0 && i < n) p.add(new THREE.Vector3((rnd(s + i) - 0.5) * amp, (rnd(s + i * 3) - 0.5) * amp * 0.3, (rnd(s + i * 7) - 0.5) * amp)); pts.push(p); } return pts; };
      const main = path(a, b, 14, L * 0.12, seed); mesh.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(main, false, 'catmullrom', 0.1), 80, L * 0.0028, 5), mat));
      for (let j = 0; j < branches; j++) { const i0 = 3 + Math.floor(rnd(seed * 9 + j) * 8), p0 = main[i0]; const p1 = p0.clone().add(new THREE.Vector3((rnd(seed + j * 5) - 0.5) * L * 0.35, -L * 0.18, (rnd(seed + j * 11) - 0.5) * L * 0.2));
        mesh.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path(p0, p1, 6, L * 0.06, seed + j * 13)), 24, L * 0.003, 4), mat)); }
      g.add(mesh); }
  };
  g.visible = false; return g;
}

export function ridge(E) {
  const scene = new THREE.Scene();
  const skyM = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false,
    uniforms: { top: { value: new THREE.Color('#2E3450') }, hor: { value: new THREE.Color('#8E93A8') }, flash: { value: 0 } },
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform vec3 top, hor; uniform float flash; varying vec3 vP; void main(){ float y = max(vP.y, 0.0); vec3 c = mix(hor, top, pow(clamp(y * 1.8, 0.0, 1.0), 0.7)); float cl = 0.5 + 0.5 * sin(vP.x * 9.0 + sin(vP.z * 7.0) * 2.0) * sin(vP.z * 6.0 + vP.y * 14.0); c *= 0.86 + 0.14 * cl; gl_FragColor = vec4(c + flash * vec3(0.55, 0.58, 0.7), 1.0); }' });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(420, 32, 16), skyM); sky.renderOrder = -10; scene.add(sky);
  scene.fog = new THREE.Fog('#7A8098', 25, 300);
  const hemi = new THREE.HemisphereLight('#C8D0E8', '#3A4430', 1.35); scene.add(hemi);
  const key = new THREE.DirectionalLight('#E0E6F4', 1.5); key.position.set(-8, 14, 8); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 0.5, far: 60 }); key.shadow.bias = -0.0006; key.shadow.camera.updateProjectionMatrix(); key.shadow.radius = 4; scene.add(key, key.target);
  key.aim = (x, z) => { key.target.position.set(x, 0, z); key.position.set(x - 8, 14, z + 8); };
  const flashL = new THREE.PointLight('#DDE6FF', 0, 60, 1.2); scene.add(flashL);
  // summit meadow + falling-away hills
  const geo = new THREE.PlaneGeometry(400, 400, 160, 160); const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), r = Math.hypot(x, y); const fall = Math.max(0, r - 14); p.setZ(i, -fall * 0.32 - Math.pow(fall, 1.3) * 0.02 + Math.sin(x * 0.11) * Math.min(2, fall * 0.1) + Math.cos(y * 0.09) * Math.min(2, fall * 0.1)); }
  geo.computeVertexNormals();
  const ground = new THREE.Mesh(geo, M({ map: WD.T.grass('#5E8A44', [60, 60]) })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  // layered blue ridges in the distance
  [[-120, '#4E6A60', 30], [-180, '#5E7488', 42], [-250, '#7A88A0', 55], [140, '#4E6A60', 28], [200, '#62788C', 40]].forEach(([z, col, h], i) => {
    const rg = new THREE.PlaneGeometry(900, h * 2, 120, 1); const rp = rg.attributes.position; for (let j = 0; j < rp.count; j++) if (rp.getY(j) > 0) rp.setY(j, h * (0.55 + 0.25 * Math.sin(rp.getX(j) * 0.018 + i * 2) + 0.15 * Math.sin(rp.getX(j) * 0.05 + i)) ); rg.computeVertexNormals();
    const m = new THREE.Mesh(rg, new THREE.MeshBasicMaterial({ color: col, fog: true })); m.position.set(0, -40 + i * 2, z); if (z > 0) m.rotation.y = Math.PI; scene.add(m); });
  // pine forest (instanced) on the slopes, clear on the summit
  const N = 1800, cone = new THREE.ConeGeometry(1.3, 5, 7); cone.translate(0, 2.5, 0); const trees = new THREE.InstancedMesh(cone, M({ color: '#2E5236', flatShading: true }), N); const d = new THREE.Object3D(); let n = 0;
  for (let i = 0; i < N * 3 && n < N; i++) { const x = (rnd(i) - 0.5) * 360, z = (rnd(i * 3) - 0.5) * 360, r = Math.hypot(x, z); if (r < 16) continue; const fall = Math.max(0, r - 14); const y = -fall * 0.32 - Math.pow(fall, 1.3) * 0.02 + Math.sin(x * 0.11) * Math.min(2, fall * 0.1) + Math.cos(-z * 0.09) * Math.min(2, fall * 0.1);
    d.position.set(x, y - 0.3, z); const s = 0.8 + rnd(i * 7) * 0.9; d.scale.set(s, s * (0.9 + rnd(i * 5) * 0.5), s); d.updateMatrix(); trees.setMatrixAt(n++, d.matrix); }
  trees.count = n; trees.castShadow = true; scene.add(trees);
  [[-7, -6], [6, -9], [-10, 2], [6, 13], [-3, -14], [12, -14], [-13, -11]].forEach(([x, z], i) => { const t = pineG(4 + rnd(i) * 2, i); t.position.set(x, 0, z); scene.add(t); });
  // rocks on the summit
  [[2.5, -3.5, 0.6], [-2.2, -2.0, 0.4], [3.6, -6.5, 0.9], [-4.8, -7.5, 0.7]].forEach(([x, z, s], i) => { const r = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), M({ color: '#8A8A86', flatShading: true })); r.position.set(x, s * 0.4, z); r.rotation.set(i, i * 2, 0); r.castShadow = true; r.receiveShadow = true; scene.add(r); });
  const tower = lookout(); tower.position.set(-5, 0, -11); tower.rotation.y = 0.3; scene.add(tower);
  // mountain road + truck (east side)
  const road = new THREE.Mesh(new THREE.PlaneGeometry(4, 60), M({ color: '#5A5650' })); road.rotation.x = -Math.PI / 2; road.position.set(10.5, 0.03, 0); scene.add(road);
  const tk = truck(); tk.position.set(10.5, 0, 0); scene.add(tk);
  // house + yard + power pole (west side)
  const home = house({ wall: '#E8DCC0', roof: '#4A4A52', door: '#7A2E2E' }); home.position.set(-11, 0, 4); home.rotation.y = Math.PI / 2 + 0.2; scene.add(home);
  const pole = WD.pole(6.5); pole.position.set(-6.5, 0, 7.5); scene.add(pole); const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.7, 12), M({ color: '#7A7E86', metalness: 0.5 })); tr.position.set(-6.2, 5.2, 7.5); tr.castShadow = true; scene.add(tr);
  const fen = WD.fence(8); fen.position.set(-9, 0, 9.5); scene.add(fen);
  // trout pool (south)
  const pool = new THREE.Mesh(new THREE.CircleGeometry(4.2, 40), M({ color: '#3E6A86', roughness: 0.1, metalness: 0.3 })); pool.rotation.x = -Math.PI / 2; pool.scale.set(1.4, 1, 1); pool.position.set(3, 0.04, 9); scene.add(pool);
  [[0, 12.5, 0.7], [7.5, 10.5, 0.8], [-2.5, 8, 0.6], [8, 6.5, 0.5]].forEach(([x, z, s], i) => { const r = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), M({ color: '#7E7A70', flatShading: true })); r.position.set(x, s * 0.3, z); r.castShadow = true; scene.add(r); });
  const bolt = bolt3D(); scene.add(bolt); const bolt2 = bolt3D(); scene.add(bolt2);
  // rain streaks in a box around the camera
  const RN = 1400, pos = new Float32Array(RN * 6); const rgeo = new THREE.BufferGeometry(); rgeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const rain = new THREE.LineSegments(rgeo, new THREE.LineBasicMaterial({ color: '#C8D4E8', transparent: true, opacity: 0.35, fog: false })); scene.add(rain);
  const update = (t, cam, f = 0, rainOn = 1, fx = null) => {
    sky.position.copy(cam.position); rain.position.copy(cam.position); rain.visible = rainOn > 0; const a = rgeo.attributes.position.array;
    for (let i = 0; i < RN; i++) { const x = (rnd(i) - 0.5) * 30, z = (rnd(i * 2) - 0.5) * 30, y = 14 - ((t * 24 + rnd(i * 3) * 28) % 28); a.set([x, y, z, x - 0.1, y - 0.9, z], i * 6); }
    rgeo.attributes.position.needsUpdate = true; skyM.uniforms.flash.value = f * 0.45; hemi.intensity = 1.35 + f * 0.9; flashL.intensity = f * 350; if (fx) flashL.position.copy(fx);
  };
  return { scene, key, update, bolt, bolt2, tower, truck: tk, home, pole, pool };
}

// ── 2D ──
/** jagged bolt across the frame with a glow */
export function bolt2D(x0, y0, x1, y1, seed, k, w = 14) {
  if (k <= 0) return; const pts = []; const n = 12; for (let i = 0; i <= n; i++) { const q = i / n; pts.push([lerp(x0, x1, q) + (i && i < n ? (rnd(seed + i) - 0.5) * 140 : 0), lerp(y0, y1, q)]); }
  ctx.save(); ctx.globalAlpha = clamp(k); ctx.lineJoin = 'miter'; ctx.lineCap = 'round';
  [[w * 3.2, 'rgba(140,180,255,0.35)', 40], [w, '#FFFFFF', 20]].forEach(([lw, c, b]) => { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.shadowColor = '#9CC2FF'; ctx.shadowBlur = b; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); });
  ctx.restore();
}
/** small bolt icon */
export function boltIcon(x, y, s, col = '#FFD43B', on = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = on ? col : 'rgba(255,255,255,0.18)'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(10, -50); ctx.lineTo(-24, 6); ctx.lineTo(0, 6); ctx.lineTo(-12, 50); ctx.lineTo(26, -10); ctx.lineTo(2, -10); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
}
/** strike tally: 7 bolt slots; n lit; label */
export function tally(n, k, { y = 330, label = '' } = {}) {
  const q = eob(clamp(k)); if (q <= 0) return; ctx.save(); ctx.translate(540, y); ctx.scale(q, q);
  ctx.fillStyle = 'rgba(16,22,40,0.88)'; ctx.strokeStyle = '#FFD43B'; ctx.lineWidth = 6; ctx.beginPath(); ctx.roundRect(-430, -90, 860, label ? 230 : 180, 30); ctx.fill(); ctx.stroke();
  for (let i = 0; i < 7; i++) { const lit = clamp(n - i); boltIcon(-360 + i * 120, 0, 0.9 * (1 + (lit > 0 && lit < 1 ? (1 - lit) * 0.4 : 0)), '#FFD43B', lit > 0); }
  if (label) { ctx.font = '900 54px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#FFFFFF'; ctx.fillText(label, 0, 100); }
  ctx.restore();
}
/** odds crowd: cols x rows tiny people, one lit yellow; zoom (0..1) pushes into the lit one */
export function oddsCrowd(k, zoom, t, { cols = 15, rows = 22 } = {}) {
  if (k <= 0) return; const sp = 64, lx = 11, ly = 15, x0 = 540 - (cols - 1) * sp / 2, y0 = 640 - (rows - 1) * sp / 2;
  const tx = x0 + lx * sp, ty = y0 + ly * sp; const z = lerp(1, 3.2, eio(clamp(zoom)));
  ctx.save(); ctx.translate(540, 640); ctx.scale(z, z); ctx.translate(-lerp(540, tx, eio(clamp(zoom))), -lerp(640, ty, eio(clamp(zoom))));
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const i = r * cols + c, appear = clamp(k * 3 - (r + c) / (rows + cols) * 2); if (appear <= 0) continue; const lit = r === ly && c === lx;
    ctx.save(); ctx.translate(x0 + c * sp, y0 + r * sp); ctx.scale(eob(appear) * 0.42, eob(appear) * 0.42); ctx.fillStyle = lit ? '#FFD43B' : 'rgba(244,239,228,0.85)'; ctx.strokeStyle = INK; ctx.lineWidth = 8;
    if (lit) { ctx.shadowColor = '#FFD43B'; ctx.shadowBlur = 40; }
    ctx.beginPath(); ctx.arc(0, -40, 24, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.roundRect(-30, -10, 60, 64, [24, 24, 8, 8]); ctx.fill(); ctx.stroke(); ctx.restore(); }
  ctx.restore();
}
/** fishing rod held in hand (toon hold prop) */
export const rodHold = (t, bend = 0) => (g, x, y) => { g.save(); g.translate(x, y - 20); g.strokeStyle = '#5A3A24'; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(120, -220 - bend * 40, 300 + bend * 30, -330 + bend * 120); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 3; g.beginPath(); g.moveTo(300 + bend * 30, -330 + bend * 120); g.lineTo(330 + Math.sin(t * 2) * 10, 160); g.stroke(); g.fillStyle = '#7A7A8A'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.arc(20, -20, 16, 0, 7); g.fill(); g.stroke(); g.restore(); };
/** watering can (yard) */
export const canHold = (g, x, y) => { g.save(); g.translate(x, y - 30); g.fillStyle = '#5C8FD6'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.roundRect(-40, -40, 80, 70, 8); g.fill(); g.stroke(); g.beginPath(); g.moveTo(40, -10); g.lineTo(100, -50); g.stroke(); g.beginPath(); g.arc(0, -40, 26, Math.PI, 0); g.stroke(); g.restore(); };
/** smoke puffs rising from a point */
export function smoke(x, y, t, k = 1, n = 6) { if (k <= 0) return; ctx.save(); for (let i = 0; i < n; i++) { const p = ((t * 0.9 + i / n) % 1); ctx.globalAlpha = (1 - p) * 0.55 * k; ctx.fillStyle = '#B8BCC6'; ctx.beginPath(); ctx.arc(x + Math.sin(i * 2 + t * 2) * 30 * p, y - p * 220, 20 + p * 46, 0, 7); ctx.fill(); } ctx.restore(); }
