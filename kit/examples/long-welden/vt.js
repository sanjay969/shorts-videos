// VERMONT, DEC 1 1946 (Paula Welden long): late-autumn mountain forest at golden hour → blue dusk → snowy night.
// forestSet: the Long Trail climbing toward Glastenbury Mountain (birches, maples, hemlocks, white blazes, stone wall,
//   Whitman's cabin at the foot, a three-walled trail shelter, falling snow). roadSet: Route 9 two-lane road, the
//   contractor's farmhouse + mailbox, a 1940s pickup, an old gravel pit. campusSet: white clapboard college houses + lawn.
// Sky dome + snow follow the camera (review-lessons 1). All drawn in code.
import * as THREE from 'three';
import * as WD from './core/world.js';
import { house2 } from './core/winter.js';
import { house } from './core/props.js';
import { rnd } from './core/lib.js';

const M = (o) => WD.mat(o);
const box = (w, h, d, m, x = 0, y = 0, z = 0, p) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; if (p) p.add(b); return b; };
const cyl = (r1, r2, h, m, x, y, z, p, s = 10) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, s), m); c.position.set(x, y, z); c.castShadow = c.receiveShadow = true; if (p) p.add(c); return c; };
const glowM = (col, k = 1.4) => new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), toneMapped: false });

const leafTex = WD.canvasTex('leaflitter', 512, 512, (c) => { c.fillStyle = '#6A5640'; c.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) { const x = rnd(i) * 512, y = rnd(i * 3.1) * 512, r = 2 + rnd(i * 7) * 6; c.fillStyle = ['#7E5E3A', '#8A6A44', '#5A4630', '#9A7448', '#6E5034', '#7A6A4A'][i % 6]; c.beginPath(); c.ellipse(x, y, r, r * 0.6, rnd(i * 5) * 3, 0, 7); c.fill(); }
  for (let i = 0; i < 400; i++) { c.fillStyle = 'rgba(220,226,236,0.35)'; c.fillRect(rnd(i * 11) * 512, rnd(i * 13) * 512, 3, 2); } }, [60, 60]);
const barkTex = (col, birch) => WD.canvasTex('bark' + col + birch, 64, 256, (c) => { c.fillStyle = col; c.fillRect(0, 0, 64, 256); for (let i = 0; i < 40; i++) { c.fillStyle = birch ? '#2A2622' : 'rgba(0,0,0,0.25)'; c.fillRect(rnd(i) * 60, rnd(i * 3) * 256, birch ? 6 + rnd(i * 2) * 14 : 3, birch ? 3 : 20 + rnd(i * 5) * 40); } });
const trailTex = WD.canvasTex('trailtex', 128, 512, (c) => { c.fillStyle = '#A89274'; c.fillRect(0, 0, 128, 512); for (let i = 0; i < 500; i++) { c.fillStyle = ['#968066', '#B8A080', '#8A765C', '#C0AA88'][i % 4]; c.fillRect(rnd(i) * 128, rnd(i * 2) * 512, 3 + rnd(i * 3) * 6, 3 + rnd(i * 4) * 5); } }, [1, 30]);

// ── trees ──
const hemM = M({ color: '#2E4A3A', flatShading: true }), hemM2 = M({ color: '#36543E', flatShading: true });
export function hemlock(h = 7, seed = 1) {
  const g = new THREE.Group(); cyl(0.12, 0.2, h * 0.3, M({ color: '#4A3626' }), 0, h * 0.15, 0, g, 6);
  for (let i = 0; i < 4; i++) { const r = (1.0 - i * 0.2) * h * 0.24, y = h * (0.3 + i * 0.17); const c = new THREE.Mesh(new THREE.ConeGeometry(r, h * 0.32, 7), i % 2 ? hemM : hemM2); c.position.y = y; c.castShadow = true; g.add(c); }
  g.rotation.y = rnd(seed) * 6; return g;
}
export function bareTree(h = 8, seed = 1, birch = false) {
  const g = new THREE.Group(), m = M({ map: barkTex(birch ? '#E8E4DA' : '#6E625A', birch), roughness: 0.9 });
  cyl(0.07, birch ? 0.14 : 0.2, h, m, 0, h / 2, 0, g, 7);
  for (let i = 0; i < 6; i++) { const y = h * (0.45 + rnd(seed * 9 + i) * 0.45), a = rnd(seed * 3 + i) * 6.28, l = h * (0.25 + rnd(seed + i * 7) * 0.2);
    const b = cyl(0.02, 0.06, l, m, 0, 0, 0, g, 5); b.castShadow = false; b.position.set(Math.cos(a) * l * 0.35, y + l * 0.3, Math.sin(a) * l * 0.35); b.rotation.set(Math.sin(a) * 0.8, 0, -Math.cos(a) * 0.8); }
  if (!birch && rnd(seed * 13) > 0.93) { const lf = new THREE.Mesh(new THREE.IcosahedronGeometry(h * 0.18, 0), M({ color: ['#A0522D', '#B8742E', '#8A4A2A'][seed % 3], flatShading: true })); lf.position.y = h * 0.78; lf.scale.set(1.3, 0.8, 1.2); lf.castShadow = true; g.add(lf); }
  g.rotation.y = rnd(seed * 2) * 6; return g;
}
function rock(s = 1, seed = 1) { const r = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), M({ color: '#7A7A78', flatShading: true })); r.scale.set(1.2, 0.6, 1); r.rotation.y = rnd(seed) * 6; r.castShadow = r.receiveShadow = true; return r; }

// ── sky that turns from golden hour to night (k: 0 golden, 1 blue dusk, 2 night) ──
function makeSky(scene) {
  const u = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunC: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3(-0.8, 0.12, -0.6).normalize() }, sunK: { value: 1 } };
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false, uniforms: u,
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform vec3 top, hor, sunC, sunDir; uniform float sunK; varying vec3 vP; void main(){ float y = max(vP.y, 0.0); vec3 c = mix(hor, top, pow(clamp(y * 2.0, 0.0, 1.0), 0.55)); float s = max(dot(normalize(vP), sunDir), 0.0); c += sunC * (pow(s, 40.0) * 0.9 + pow(s, 5.0) * 0.35) * sunK; gl_FragColor = vec4(c, 1.0); }' });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(460, 32, 16), m); sky.renderOrder = -10; sky.frustumCulled = false; scene.add(sky);
  return { sky, u };
}
const PAL = [
  { top: '#3E5A8A', hor: '#F2A868', sun: '#FFB860', fog: '#B8A08E', hemiS: '#FFE2C0', hemiG: '#5A4A3A', hemi: 1.15, key: '#FFC488', keyI: 2.3, exp: 1.12 },
  { top: '#1E2A52', hor: '#8A6A8A', sun: '#E07858', fog: '#5A5E78', hemiS: '#A8B4E0', hemiG: '#3A3640', hemi: 1.2, key: '#D8A8C0', keyI: 1.2, exp: 1.2 },
  { top: '#0C1430', hor: '#2E3C64', sun: '#000000', fog: '#26304E', hemiS: '#8AA0D8', hemiG: '#1E2236', hemi: 1.3, key: '#B8CCFF', keyI: 1.5, exp: 1.25 },
];
const cl = (h) => new THREE.Color(h);
function palAt(k) { const i = Math.min(1, Math.floor(k)), f = Math.min(1, k - i), A = PAL[i], B = PAL[Math.min(2, i + 1)]; const o = {}; for (const key in A) o[key] = typeof A[key] === 'number' ? A[key] + (B[key] - A[key]) * f : cl(A[key]).lerp(cl(B[key]), f); return o; }

function baseWorld(E, { groundCol = '#FFFFFF' } = {}) {
  const scene = new THREE.Scene(); const S = makeSky(scene);
  scene.fog = new THREE.Fog('#B8A08E', 60, 420); scene.environment = E.envMap; scene.environmentIntensity = 0.18;
  const hemi = new THREE.HemisphereLight('#FFE2C0', '#5A4A3A', 1.15); scene.add(hemi);
  const key = new THREE.DirectionalLight('#FFC488', 2.3); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03;
  Object.assign(key.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 160 }); key.shadow.camera.updateProjectionMatrix(); scene.add(key, key.target);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400), M({ map: leafTex, color: groundCol, roughness: 0.97 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const snowM = new THREE.MeshStandardMaterial({ color: '#EEF2FA', roughness: 0.9, transparent: true, opacity: 0 }); const snowG = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400), snowM); snowG.rotation.x = -Math.PI / 2; snowG.position.y = 0.02; snowG.receiveShadow = true; scene.add(snowG);
  // far mountains (Glastenbury + the Green Mountain ridge)
  const mts = [['#6E6A8A', 520, 0.55], ['#4E5470', 430, 0.75]];
  mts.forEach(([col, dist, hk], L) => { const mm = new THREE.MeshBasicMaterial({ color: col, fog: false }); for (let i = 0; i < 14; i++) { const a = -2.4 + i * 0.36 + rnd(i + L * 9) * 0.2, r = 70 + rnd(i * 3 + L) * 60, h = (40 + rnd(i * 7 + L) * 55) * hk;
    const c = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7, 1), mm); c.position.set(Math.sin(a) * dist, h / 2 - 3, -Math.cos(a) * dist * 0.9 - 60); c.rotation.y = rnd(i) * 3; c.scale.z = 0.7; c.renderOrder = -5; scene.add(c); } });
  // falling snow
  const n = 1600, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) pos.set([(rnd(i) - 0.5) * 50, rnd(i * 2) * 18, (rnd(i * 3) - 0.5) * 50], i * 3);
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const flakes = new THREE.Points(sg, new THREE.PointsMaterial({ color: '#FFFFFF', size: 0.08, transparent: true, opacity: 0.9, depthWrite: false })); flakes.frustumCulled = false; scene.add(flakes);
  const sync = (cam, t, { tod = 0, snow = 0, ground: gs = 0 } = {}) => {
    const p = palAt(tod); S.u.top.value.copy(p.top); S.u.hor.value.copy(p.hor); S.u.sunC.value.copy(p.sun); S.u.sunK.value = Math.max(0, 1 - tod);
    scene.fog.color.copy(p.fog); hemi.color.copy(p.hemiS); hemi.groundColor.copy(p.hemiG); hemi.intensity = p.hemi; key.color.copy(p.key); key.intensity = p.keyI;
    S.sky.position.copy(cam.position);
    const sd = tod < 1.5 ? new THREE.Vector3(-60, 22, -40) : new THREE.Vector3(-20, 60, 30);
    key.position.copy(cam.position).add(sd); key.target.position.copy(cam.position).add(new THREE.Vector3(0, -2, -6));
    snowM.opacity = gs; flakes.visible = snow > 0; flakes.material.opacity = 0.9 * snow;
    if (snow > 0) { flakes.position.set(cam.position.x, cam.position.y - 6, cam.position.z); const a = sg.attributes.position.array; for (let i = 0; i < n; i++) { a[i * 3 + 1] = 18 - ((t * (0.7 + rnd(i * 5) * 0.5) + rnd(i * 2) * 18) % 18); a[i * 3] = (rnd(i) - 0.5) * 50 + Math.sin(t * 0.7 + i) * 0.5; } sg.attributes.position.needsUpdate = true; }
    return p.exp;
  };
  return { scene, sync, key };
}
function scatter(scene, n, seed, ok, { hem = 0.45, birch = 0.25 } = {}) {
  let placed = 0; for (let i = 0; placed < n && i < n * 6; i++) { const x = (rnd(seed + i * 1.7) - 0.5) * 2, z = (rnd(seed + i * 2.3) - 0.5) * 2; const p = ok(x, z, i); if (!p) continue;
    const r = rnd(seed + i * 5), tr = r < hem ? hemlock(6 + rnd(i * 3) * 7, i + seed) : bareTree(7 + rnd(i * 7) * 6, i + seed, r > 1 - birch); tr.position.set(p[0], 0, p[1]); if (Math.hypot(p[0], p[1] + 40) > 70) tr.traverse((o) => { o.castShadow = false; }); scene.add(tr); placed++; }
}
export function farForest(scene, n, seed, ok) {
  const g = new THREE.ConeGeometry(1, 1, 6), ms = [M({ color: '#2E4A3A', flatShading: true }), M({ color: '#3A5640', flatShading: true }), M({ color: '#5A4A3E', flatShading: true })];
  const pts = []; for (let i = 0; pts.length < n && i < n * 5; i++) { const x = (rnd(seed + i * 1.3) - 0.5) * 2, z = (rnd(seed + i * 2.9) - 0.5) * 2; const p = ok(x, z); if (p) pts.push([p[0], p[1], 7 + rnd(i * 3 + seed) * 8]); }
  const m4 = new THREE.Matrix4(); ms.forEach((m, j) => { const sub = pts.filter((_, i) => i % 3 === j); const im = new THREE.InstancedMesh(g, m, sub.length);
    sub.forEach(([x, z, h], i) => { m4.compose(new THREE.Vector3(x, h / 2 + 0.5, z), new THREE.Quaternion(), new THREE.Vector3(h * 0.24, h, h * 0.24)); im.setMatrixAt(i, m4); }); im.frustumCulled = false; scene.add(im); });
}
function blaze(tree, h = 1.7) { const b = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.3), M({ color: '#FFFFFF', roughness: 0.6 })); b.position.set(0, h, 0.23); tree.add(b); return b; }
function signPost(lines) { const g = new THREE.Group(); box(0.14, 2.2, 0.14, M({ color: '#5A4028' }), 0, 1.1, 0, g); const s = WD.signBoard(lines, { w: 1.5, h: 0.45, bg: '#3E5A36', fg: '#F2E6CF' }); s.position.y = 1.9; g.add(s); return g; }

/** the Long Trail climbing north. trail(u) = point on the path (u 0..1 ≈ 0..140 m) */
export function forestSet(E) {
  const W = baseWorld(E); const s = W.scene;
  const trail = (u) => new THREE.Vector3(Math.sin(u * 4.2) * 7 + Math.sin(u * 11) * 1.5, 0, 6 - u * 140);
  // path ribbon
  const N = 160, pts = []; for (let i = 0; i <= N; i++) pts.push(trail(i / N));
  const pos = [], uv = [], idx = []; pts.forEach((p, i) => { const q = pts[Math.min(N, i + 1)], r = pts[Math.max(0, i - 1)]; const d = q.clone().sub(r).normalize(), nx = -d.z, nz = d.x, w = 1.0 + Math.sin(i * 0.7) * 0.15;
    pos.push(p.x + nx * w, 0.04, p.z + nz * w, p.x - nx * w, 0.04, p.z - nz * w); uv.push(0, i / N, 1, i / N); if (i < N) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); });
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); pg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); pg.setIndex(idx); pg.computeVertexNormals();
  const path = new THREE.Mesh(pg, M({ map: trailTex, color: '#E8D8C0', roughness: 0.95, side: THREE.DoubleSide })); path.receiveShadow = true; s.add(path);
  const nearTrail = (x, z) => { let m = 1e9; for (let i = 0; i <= N; i += 2) { const p = pts[i]; m = Math.min(m, Math.hypot(p.x - x, p.z - z)); } return m; };
  scatter(s, 230, 11, (x, z) => { const X = x * 60, Z = 20 + (z * 0.5 - 0.5) * 190; const d = nearTrail(X, Z); return d > 2.6 && d < 40 && !(Math.hypot(X - 9, Z - 4) < 7) ? [X, Z] : null; });
  scatter(s, 140, 77, (x, z) => { const X = x * 220, Z = -20 + z * 220; return Math.abs(X) > 45 ? [X, Z] : null; }, { hem: 0.6 });
  farForest(s, 900, 501, (x, z) => { const X = x * 300, Z = -60 + z * 260; return (Math.abs(X) > 38 || Z < -150) && !(Math.hypot(X - 9, Z - 4) < 12) ? [X, Z] : null; });
  // blazed trees right beside the path
  const blazed = []; for (let i = 0; i < 16; i++) { const u = 0.04 + i * 0.06, p = trail(u), sd = i % 2 ? 1 : -1; const t = bareTree(8, 300 + i, i % 3 === 0); t.position.set(p.x + sd * 1.9, 0, p.z); t.rotation.y = sd > 0 ? -Math.PI / 2 : Math.PI / 2; blaze(t); s.add(t); blazed.push(t); }
  for (let i = 0; i < 40; i++) { const u = rnd(i * 3) * 0.95, p = trail(u), sd = rnd(i) > 0.5 ? 1 : -1; const r = rock(0.3 + rnd(i * 5) * 0.6, i); r.position.set(p.x + sd * (1.6 + rnd(i * 7) * 3), 0.1, p.z + (rnd(i * 9) - 0.5) * 3); s.add(r); }
  // old stone wall crossing the woods
  for (let i = 0; i < 26; i++) { const r = rock(0.35, 900 + i); r.position.set(-28 + i * 1.0, 0.25 + (i % 2) * 0.2, -46 + Math.sin(i * 0.4) * 0.6); if (Math.abs(r.position.x - trail(0.37).x) > 1.6) s.add(r); }
  // trailhead sign + Whitman's cabin at the foot of the trail
  const sign = signPost(['LONG TRAIL']); const p0 = trail(0.02); sign.position.set(p0.x - 1.8, 0, p0.z + 0.5); sign.rotation.y = 0.5; s.add(sign);
  const cab = new THREE.Group(); cab.position.set(9, 0, 4); cab.rotation.y = -0.5; s.add(cab);
  const logM = M({ map: WD.T.planks('#6A4A30', [1, 3]), roughness: 0.9 }); box(4.4, 2.6, 3.6, logM, 0, 1.3, 0, cab);
  const roofM = M({ color: '#3A3438' }); const rf1 = box(4.8, 0.12, 2.3, roofM, 0, 3.05, 0.95, cab); rf1.rotation.x = 0.5; const rf2 = box(4.8, 0.12, 2.3, roofM, 0, 3.05, -0.95, cab); rf2.rotation.x = -0.5;
  box(3.6, 1.0, 0.1, M({ color: '#6A4A30' }), 0, 3.0, 1.75, cab).visible = false;
  box(0.5, 1.6, 0.5, M({ color: '#7A6A60' }), 1.4, 3.4, -0.6, cab);
  const winG = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.7), glowM('#FFC870', 1.3)); winG.position.set(-1.0, 1.5, 1.82); cab.add(winG);
  box(0.9, 1.9, 0.08, M({ color: '#3A2618' }), 0.8, 0.95, 1.82, cab);
  const porchL = new THREE.PointLight('#FFB060', 0, 9, 1.6); porchL.position.set(-1.0, 1.6, 2.6); cab.add(porchL);
  const smoke = []; for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.35, 8, 6), new THREE.MeshStandardMaterial({ color: '#C8C4C0', transparent: true, opacity: 0.35, depthWrite: false })); cab.add(m); smoke.push(m); }
  // three-walled log shelter higher up the trail
  const ps = trail(0.62); const sh = new THREE.Group(); sh.position.set(ps.x + 4.2, 0, ps.z); sh.rotation.y = -Math.PI / 2 + 0.2; s.add(sh);
  box(3.4, 0.2, 2.4, logM, 0, 0.4, 0, sh); box(3.4, 1.9, 0.15, logM, 0, 1.0, -1.15, sh); [-1, 1].forEach((x) => box(0.15, 1.9, 2.4, logM, x * 1.7, 1.0, 0, sh)); const sr = box(3.8, 0.12, 2.9, roofM, 0, 2.1, -0.1, sh); sr.rotation.x = -0.25;
  const can = cyl(0.12, 0.12, 0.22, M({ color: '#A83A2E', metalness: 0.4 }), 0.6, 0.62, -0.6, sh); cyl(0.12, 0.12, 0.22, M({ color: '#C9A13B', metalness: 0.4 }), 0.95, 0.62, -0.7, sh);
  const update = (t, cam, o = {}) => { const exp = W.sync(cam, t, o); porchL.intensity = (o.tod || 0) > 0.6 ? 6 : 1.5; smoke.forEach((m, i) => { const f = ((t * 0.25 + i / 7) % 1); m.position.set(1.4 + f * 0.8, 4.3 + f * 3, -0.6 + Math.sin(t + i) * 0.3); m.scale.setScalar(0.6 + f * 1.6); m.material.opacity = 0.35 * (1 - f); }); return exp; };
  return { scene: s, update, trail, cabin: cab, shelter: sh, sign, blazed };
}

/** Route 9: road along x at z = 0, farmhouse at (-6, 0, -14), mailbox, pickup, gravel pit at x ≈ 70 */
export function roadSet(E) {
  const W = baseWorld(E); const s = W.scene;
  const road = new THREE.Mesh(new THREE.PlaneGeometry(900, 7), M({ color: '#4A4A4E', roughness: 0.9 })); road.rotation.x = -Math.PI / 2; road.position.y = 0.03; road.receiveShadow = true; s.add(road);
  for (let x = -440; x < 440; x += 6) { const l = new THREE.Mesh(new THREE.PlaneGeometry(3, 0.16), M({ color: '#E8D8A0' })); l.rotation.x = -Math.PI / 2; l.position.set(x, 0.04, 0); s.add(l); }
  [-1, 1].forEach((sd) => { const sh = new THREE.Mesh(new THREE.PlaneGeometry(900, 1.6), M({ color: '#7A6A52' })); sh.rotation.x = -Math.PI / 2; sh.position.set(0, 0.035, sd * 4.3); s.add(sh); });
  const hs = house({ wall: '#E8E0CE', roof: '#4A3A36', trim: '#FFFFFF', door: '#3A5A3A' }); hs.position.set(-6, 0, -16); s.add(hs);
  const mb = new THREE.Group(); box(0.1, 1.1, 0.1, M({ color: '#5A4028' }), 0, 0.55, 0, mb); box(0.3, 0.3, 0.55, M({ color: '#9AA0A8', metalness: 0.4 }), 0, 1.2, 0, mb); mb.position.set(-2.5, 0, -5.4); s.add(mb);
  const drive = new THREE.Mesh(new THREE.PlaneGeometry(3, 11), M({ color: '#8A7A62' })); drive.rotation.x = -Math.PI / 2; drive.position.set(-3, 0.036, -10); s.add(drive);
  const fz = WD.fence(18, '#8A7A66'); fz.position.set(4, 0, -6); s.add(fz);
  // 1940s pickup: car body + open bed
  const truck = new THREE.Group(); const tm = M({ color: '#3E5A44', roughness: 0.5, metalness: 0.2 }), dk = M({ color: '#1E1E24' });
  box(1.6, 0.6, 1.8, tm, 0, 0.85, 1.1, truck); box(1.5, 0.85, 1.1, tm, 0, 1.55, 0.2, truck); box(1.3, 0.45, 0.05, M({ color: '#9CC7E4', roughness: 0.1 }), 0, 1.65, 0.76, truck);
  box(1.7, 0.5, 2.2, tm, 0, 0.8, -1.4, truck); box(1.5, 0.1, 2.0, M({ map: WD.T.planks('#7A5A3A') }), 0, 1.0, -1.4, truck);
  [[-0.85, 1.3], [0.85, 1.3], [-0.85, -1.5], [0.85, -1.5]].forEach(([x, z]) => { const w = cyl(0.4, 0.4, 0.25, dk, x, 0.4, z, truck, 16); w.rotation.z = Math.PI / 2; });
  [-0.55, 0.55].forEach((x) => { const l = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), M({ color: '#FFF3C8', emissive: '#FFE7A0', emissiveIntensity: 0.4 })); l.position.set(x, 1.05, 2.02); truck.add(l); });
  truck.rotation.y = Math.PI / 2; s.add(truck);
  // old gravel pit: an excavated bank of pale gravel heaps around a flat floor
  const pit = new THREE.Group(); pit.position.set(75, 0, -26); s.add(pit);
  const gm = M({ color: '#B4A488', flatShading: true }), gm2 = M({ color: '#A08E70', flatShading: true });
  const pf = new THREE.Mesh(new THREE.CircleGeometry(15, 28), M({ color: '#A8987C' })); pf.rotation.x = -Math.PI / 2; pf.position.y = 0.05; pf.receiveShadow = true; pit.add(pf);
  for (let i = 0; i < 11; i++) { const a = -1.35 + i * 0.27, R = 14; const h = new THREE.Mesh(new THREE.ConeGeometry(4 + rnd(i) * 2.5, 4 + rnd(i * 3) * 3, 8), i % 2 ? gm : gm2); h.position.set(Math.sin(a) * R, 1.6, -Math.cos(a) * R * 0.7 - 2); h.scale.z = 1.4; h.castShadow = h.receiveShadow = true; pit.add(h); }
  for (let i = 0; i < 5; i++) { const h = new THREE.Mesh(new THREE.ConeGeometry(1.2, 1.0, 8), gm); h.position.set(-6 + i * 3, 0.45, 1 + rnd(i) * 2); h.castShadow = true; pit.add(h); }
  // hide the ground over the pit: a black-free dark disc under it is the pit floor; cut the main ground visually with a ring
  scatter(s, 200, 21, (x, z) => { const X = x * 200, Z = z * 120; return Math.abs(Z) > 7 && !(Math.hypot(X + 6, Z + 16) < 10) && !(Math.hypot(X + 3, Z + 9) < 4) && !(Math.hypot(X - 75, Z + 26) < 22) && !(X > 2 && X < 24 && Z > -8 && Z < -4) ? [X, Z] : null; });
  farForest(s, 500, 601, (x, z) => { const X = x * 320, Z = z * 260; return Math.abs(Z) > 60 ? [X, Z] : null; });
  const update = (t, cam, o = {}) => W.sync(cam, t, o);
  return { scene: s, update, truck, house: hs, pit, mailbox: mb };
}

/** Bennington College: white clapboard houses around a sloping lawn, a gate, bare elms. */
export function campusSet(E) {
  const W = baseWorld(E, { groundCol: '#C8C0A0' }); const s = W.scene;
  const lawn = new THREE.Mesh(new THREE.PlaneGeometry(90, 70), M({ color: '#7A7A4E', roughness: 0.95 })); lawn.rotation.x = -Math.PI / 2; lawn.position.set(0, 0.03, -20); lawn.receiveShadow = true; s.add(lawn);
  const houses = []; [[-18, -30, 0.3], [0, -38, 0], [18, -30, -0.3], [-26, -12, 0.9], [26, -12, -0.9]].forEach(([x, z, r], i) => { const h = house2({ wall: '#F2EEE6', roof: '#2E3238', trim: '#FFFFFF' }); h.position.set(x, 0, z); h.rotation.y = r; s.add(h); houses.push(h); if (h.setLit) h.setLit(false); });
  const walk = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 46), M({ color: '#B8AE98' })); walk.rotation.x = -Math.PI / 2; walk.position.set(0, 0.04, -12); s.add(walk);
  [-1, 1].forEach((sd) => { box(0.7, 2.4, 0.7, M({ color: '#8A8478' }), sd * 2.2, 1.2, 10, s); });
  const gs = WD.signBoard(['BENNINGTON COLLEGE'], { w: 3.6, h: 0.55, bg: '#2E3A30', fg: '#F2E6CF' }); gs.position.set(0, 2.9, 10); s.add(gs);
  scatter(s, 60, 41, (x, z) => { const X = x * 60, Z = -20 + z * 40; const nearH = [[-18, -30], [0, -38], [18, -30], [-26, -12], [26, -12]].some(([a, b]) => Math.hypot(X - a, Z - b) < 9); return !nearH && Math.abs(X) > 3 && Math.abs(X) < 55 ? [X, Z] : null; }, { hem: 0.15, birch: 0.1 });
  scatter(s, 120, 61, (x, z) => { const X = x * 220, Z = -60 + z * 160; return Math.abs(X) > 60 || Z < -60 ? [X, Z] : null; }, { hem: 0.5 });
  const update = (t, cam, o = {}) => W.sync(cam, t, o);
  return { scene: s, update, houses };
}
