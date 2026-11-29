// Mothman Part 1 (Point Pleasant, WV, Nov 1966): a moonlit forest road past the WWII "TNT area" (grassy concrete
// igloos, a fence, a KEEP OUT sign, an old power plant), a 1960s sedan with real headlight beams, a small town at
// night with windows that light up, a winged red-eyed silhouette (2D cut-out + glowing eye sprites), and a dusk river
// with a silver eyebar suspension bridge (Part 1 cliffhanger only: nothing happens to it here).
import * as THREE from 'three';
import * as WD from './core/world.js';
import { roadSign } from './core/town.js';
import { Cut } from './xtra.js';
import { Toon, INK } from './core/toon.js';
import { ctx, clamp, lerp, eo, eob, rnd } from './core/lib.js';

const M = (o) => WD.mat(o);
const add = (p, m, x = 0, y = 0, z = 0) => { m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; p.add(m); return m; };
const B = (w, h, d, m) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
const glow = (col, k = 1.6) => new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), toneMapped: false });
let gTex; const glowTex = () => gTex || (gTex = WD.canvasTex('mmglow', 128, 128, (c) => { const g = c.createRadialGradient(64, 64, 2, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,0.6)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }));
export const glowSprite = (col, s = 1, k = 2) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: new THREE.Color(col).multiplyScalar(k), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); sp.scale.set(s, s, 1); return sp; };

/** night sky dome with stars + moon that can follow the camera: sky.follow(cam) */
function nightSky(scene, { top = '#050A1A', hor = '#1E2A48', moon = true } = {}) {
  const g = new THREE.Group(); scene.add(g);
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false,
    uniforms: { top: { value: new THREE.Color(top) }, hor: { value: new THREE.Color(hor) } },
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform vec3 top, hor; varying vec3 vP; void main(){ float y = max(vP.y, 0.0); gl_FragColor = vec4(mix(hor, top, pow(clamp(y * 2.0, 0.0, 1.0), 0.6)), 1.0); }' });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 16), m); dome.renderOrder = -10; g.add(dome);
  const n = 900, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = rnd(i) * 6.283, y = 0.08 + rnd(i * 3) * 0.9, r = Math.sqrt(1 - y * y); pos.set([Math.cos(a) * r * 380, y * 380, Math.sin(a) * r * 380], i * 3); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: '#DDE6FF', size: 1.4, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.85, depthWrite: false })); g.add(stars);
  if (moon) { const mo = new THREE.Mesh(new THREE.CircleGeometry(9, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color('#F4F0DA').multiplyScalar(1.15), fog: false, toneMapped: false })); mo.position.set(-120, 150, -320); mo.lookAt(0, 0, 0); g.add(mo);
    const halo = glowSprite('#AFC4FF', 70, 0.5); halo.position.copy(mo.position); halo.material.fog = false; g.add(halo); }
  g.follow = (cam) => g.position.copy(cam.position);
  return g;
}
/** instanced dark pines scattered in a band, avoiding rectangles in `skip` [[x0,x1,z0,z1]] */
function pines(scene, n, { xr = [9, 140], zr = [-700, 320], skip = [], col = '#2A5A40', seed = 1 } = {}) {
  const spots = [];
  for (let i = 0; spots.length < n && i < n * 4; i++) { const side = rnd(i * 1.3 + seed) > 0.5 ? 1 : -1, x = side * lerp(xr[0], xr[1], Math.pow(rnd(i * 2.7 + seed), 1.6)), z = lerp(zr[0], zr[1], rnd(i * 5.1 + seed));
    if (skip.some(([a, b, c, d]) => x > a && x < b && z > c && z < d)) continue; spots.push([x, z, 6 + rnd(i * 7.3) * 9]); }
  const coneG = new THREE.ConeGeometry(1, 1, 7), trunkG = new THREE.CylinderGeometry(0.12, 0.18, 1, 6);
  const tiers = [0, 1, 2].map((k) => new THREE.InstancedMesh(coneG, M({ color: new THREE.Color(col).multiplyScalar(1 - k * 0.08), flatShading: true }), spots.length));
  const trunk = new THREE.InstancedMesh(trunkG, M({ color: '#3A2A20' }), spots.length);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3();
  spots.forEach(([x, z, h], i) => { q.setFromEuler(new THREE.Euler(0, rnd(i) * 6, 0));
    tiers.forEach((tm, k) => { const r = (1 - k * 0.25) * h * 0.26; s.set(r, h * 0.42, r); p.set(x, h * (0.32 + k * 0.22), z); m4.compose(p, q, s); tm.setMatrixAt(i, m4); });
    s.set(1, h * 0.3, 1); p.set(x, h * 0.15, z); m4.compose(p, q, s); trunk.setMatrixAt(i, m4); });
  [...tiers, trunk].forEach((m) => { m.castShadow = true; m.receiveShadow = true; scene.add(m); });
}

/** the winged figure: a 2D cut-out (dark silhouette, wings 0 folded .. 1 spread) + 2 glowing eye sprites */
export function creature() {
  const draw = (g, W, H, st) => {
    const s = W / 600; g.save(); g.scale(s, s); const cx = 300, wing = st.wing || 0, flap = Math.sin(st.flap || 0) * (st.flapA || 0), lit = st.lit || 0;
    const body = '#16131E', rim = `rgba(${150 + lit * 80},${140 + lit * 60},${190 + lit * 40},${0.55 + lit * 0.35})`;
    g.lineJoin = 'round';
    // wings (drawn first, behind the body)
    [-1, 1].forEach((sd) => { g.save(); g.translate(cx + sd * 40, 300); g.rotate(sd * (lerp(0.15, -0.35, wing) + flap * 0.35));
      const span = lerp(70, 280, wing), drop = lerp(330, 120, wing);
      g.beginPath(); g.moveTo(0, lerp(20, -30, wing)); g.quadraticCurveTo(sd * span * 0.6, lerp(40, -150, wing), sd * span, lerp(90, -40, wing));
      for (let i = 0; i < 4; i++) { const u = 1 - (i + 1) / 4; g.quadraticCurveTo(sd * span * (u + 0.12), drop * 0.55 + i * 6, sd * span * u, drop * (0.7 + i * 0.1) * (i % 2 ? 0.9 : 1)); }
      g.lineTo(0, drop * 0.9); g.closePath(); g.fillStyle = '#1C1726'; g.fill(); g.strokeStyle = rim; g.lineWidth = 6; g.stroke();
      g.strokeStyle = 'rgba(90,80,120,0.6)'; g.lineWidth = 4; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(0, -20); g.lineTo(sd * span * (0.95 - i * 0.28), drop * (0.4 + i * 0.15)); g.stroke(); }
      g.restore(); });
    // body: tall hunched figure, no neck
    g.beginPath(); g.moveTo(cx - 52, 960); g.lineTo(cx - 40, 700); g.quadraticCurveTo(cx - 95, 560, cx - 88, 360); g.quadraticCurveTo(cx - 80, 250, cx - 40, 215);
    g.quadraticCurveTo(cx, 170, cx + 40, 215); g.quadraticCurveTo(cx + 80, 250, cx + 88, 360); g.quadraticCurveTo(cx + 95, 560, cx + 40, 700); g.lineTo(cx + 52, 960); g.lineTo(cx + 12, 960); g.lineTo(cx, 760); g.lineTo(cx - 12, 960); g.closePath();
    g.fillStyle = body; g.fill(); g.strokeStyle = rim; g.lineWidth = 7; g.stroke();
    g.restore();
  };
  const c = new Cut(draw, { w: 3.0, h: 4.8, px: 600 });
  // the canvas is 600 x 960 px for a 3.0 x 4.8 m card: scale the group so the body (~800 px) = ~2.1 m
  c.group.scale.setScalar(0.55);
  const eyes = [-1, 1].map((sd) => { const e = glowSprite('#FF2A1A', 0.55, 2.4); e.position.set(sd * 0.17, 3.45, 0.3); e.material.depthTest = false; e.renderOrder = 20; c.pivot.add(e); return e; });
  const cores = [-1, 1].map((sd) => { const e = glowSprite('#FFD0A0', 0.16, 2.2); e.position.set(sd * 0.17, 3.45, 0.32); e.material.depthTest = false; e.renderOrder = 21; c.pivot.add(e); return e; });
  const eL = new THREE.PointLight('#FF3020', 0, 6, 1.6); eL.position.set(0, 3.5, 0.4); c.pivot.add(eL);
  c.eyeScale = 1; c.eyes = (k) => { eyes.forEach((e) => { e.material.opacity = clamp(k); e.scale.setScalar((0.4 + 0.5 * clamp(k)) * c.eyeScale); }); cores.forEach((e) => (e.material.opacity = clamp(k))); eL.intensity = 4 * k; };
  c.eyes(1); return c;
}
/** 1960s sedan facing +z with headlight beams (spot lights + soft cones), tail lights, see-through cabin */
export function sedan(col = '#2E4E7A') {
  const g = new THREE.Group(), paint = M({ color: col, roughness: 0.35, metalness: 0.35 }), chrome = M({ color: '#D8DCE2', metalness: 0.85, roughness: 0.2 }), dark = M({ color: '#141418', roughness: 0.7 });
  add(g, B(1.95, 0.62, 5.2, paint), 0, 0.68, 0); add(g, B(1.98, 0.1, 5.24, chrome), 0, 0.42, 0);
  [-0.92, 0.92].forEach((x) => { const fin = add(g, B(0.12, 0.25, 1.4, paint), x, 1.08, -1.9); fin.rotation.x = 0.15; });
  const glass = new THREE.MeshStandardMaterial({ color: '#9CC7E4', transparent: true, opacity: 0.18, roughness: 0.05, metalness: 0.2, depthWrite: false });
  add(g, B(1.7, 0.08, 2.0, paint), 0, 1.62, -0.45);                                  // roof
  [[-0.82, 1.32, -0.45], [0.82, 1.32, -0.45]].forEach(([x, y, z]) => { const s = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.56, 1.9), glass); s.position.set(x, y, z); g.add(s); });
  const ws = new THREE.Mesh(new THREE.PlaneGeometry(1.66, 0.7), glass); ws.position.set(0, 1.31, 0.62); ws.rotation.x = -0.45; g.add(ws);
  const rw = new THREE.Mesh(new THREE.PlaneGeometry(1.66, 0.62), glass); rw.position.set(0, 1.31, -1.5); rw.rotation.x = 0.5; g.add(rw);
  [[-0.8, 0.62], [0.8, 0.62], [-0.8, -1.5], [0.8, -1.5]].forEach(([x, z]) => add(g, B(0.06, 0.6, 0.06, chrome), x, 1.32, z));
  [[-0.92, 1.6], [0.92, 1.6], [-0.92, -1.6], [0.92, -1.6]].forEach(([x, z]) => { const w = add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.26, 18), dark), x, 0.38, z); w.rotation.z = Math.PI / 2; const h = add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.28, 12), chrome), x, 0.38, z); h.rotation.z = Math.PI / 2; });
  add(g, B(1.9, 0.18, 0.1, chrome), 0, 0.55, 2.62); add(g, B(1.9, 0.18, 0.1, chrome), 0, 0.55, -2.62);
  const heads = [-0.62, 0.62].map((x) => { const h = new THREE.Mesh(new THREE.CircleGeometry(0.15, 20), glow('#FFF4D6', 2.2)); h.position.set(x, 0.78, 2.61); g.add(h); const sp = glowSprite('#FFE8B0', 0.8, 1.0); sp.position.set(x, 0.78, 2.75); g.add(sp); return sp; });
  const tails = [-0.8, 0.8].map((x) => { const h = new THREE.Mesh(new THREE.CircleGeometry(0.1, 16), glow('#FF2A2A', 2)); h.position.set(x, 0.85, -2.61); h.rotation.y = Math.PI; g.add(h); const sp = glowSprite('#FF3030', 0.7, 1.2); sp.position.set(x, 0.85, -2.7); g.add(sp); return sp; });
  const beamM = new THREE.MeshBasicMaterial({ color: '#FFF0C8', transparent: true, opacity: 0.07, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false });
  const beams = [-0.62, 0.62].map((x) => { const c = new THREE.Mesh(new THREE.ConeGeometry(3.2, 26, 24, 1, true), beamM); c.rotation.x = -Math.PI / 2 - 0.04; c.position.set(x, 0.75, 2.6 + 13); g.add(c); return c; });
  const spot = new THREE.SpotLight('#FFEFD0', 260, 70, 0.42, 0.5, 1.4); spot.position.set(0, 0.8, 2.7); spot.target.position.set(0, 0, 30); g.add(spot, spot.target);
  const red = new THREE.PointLight('#FF2020', 3, 6, 1.6); red.position.set(0, 0.9, -3.0); g.add(red);
  const fill = new THREE.PointLight('#AFC0FF', 1.2, 3, 1.5); fill.position.set(0, 1.3, -0.2); g.add(fill);
  g.lights = (k = 1, glare = 1) => { beams.forEach((b) => (b.visible = k > 0)); beamM.opacity = 0.07 * k * glare; spot.intensity = 260 * k * (0.35 + 0.65 * glare); heads.forEach((h) => (h.material.opacity = k * glare)); };
  g.seats = { front: [[0.42, 0.35, 0.05], [-0.42, 0.35, 0.05]], back: [[0.42, 0.35, -1.05], [-0.42, 0.35, -1.05]] };
  return g;
}

/** the whole night world. Returns { scene, sky, key, car, creature, town windows lightTown(k), riders } */
export function nightRoad(E) {
  const scene = new THREE.Scene();
  const sky = nightSky(scene);
  scene.fog = new THREE.Fog('#1A2A4E', 40, 320); scene.environment = E.envMap; scene.environmentIntensity = 0.12;
  scene.add(new THREE.HemisphereLight('#7A8EC8', '#141826', 1.35));
  const key = new THREE.DirectionalLight('#B8CCFF', 1.7); key.position.set(-30, 50, -60); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 160 }); key.shadow.bias = -0.0008; key.shadow.camera.updateProjectionMatrix(); scene.add(key, key.target);
  key.aim = (x, z) => { key.target.position.set(x, 0, z); key.position.set(x - 30, 50, z - 60); };
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), M({ map: WD.T.grass('#45603E', [500, 500]), roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const asph = WD.canvasTex('mmroad', 256, 512, (c) => { c.fillStyle = '#2C2F36'; c.fillRect(0, 0, 256, 512); for (let i = 0; i < 1200; i++) { c.fillStyle = `rgba(${70 + rnd(i) * 60},${70 + rnd(i) * 60},${80 + rnd(i) * 60},0.35)`; c.fillRect(rnd(i * 3) * 256, rnd(i * 5) * 512, 2, 2); }
    c.fillStyle = '#E8C85A'; c.fillRect(124, 0, 8, 260); c.fillStyle = '#D8D8D0'; c.fillRect(8, 0, 6, 512); c.fillRect(242, 0, 6, 512); }, [1, 220]);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(7.5, 1400), M({ map: asph, roughness: 0.7 })); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.02, -300); road.receiveShadow = true; scene.add(road);
  [-1, 1].forEach((s) => { const sh = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 1400), M({ color: '#4A4A3E', roughness: 1 })); sh.rotation.x = -Math.PI / 2; sh.position.set(s * 5, 0.015, -300); sh.receiveShadow = true; scene.add(sh); });
  // TNT igloos (right side) + fence + sign
  const conc = M({ color: '#8A8C84', roughness: 0.95 }), grassM = M({ map: WD.T.grass('#3E5236', [6, 6]) }), steel = M({ color: '#3A3E44', metalness: 0.6, roughness: 0.5 });
  for (let i = 0; i < 10; i++) { const x = 18 + (i % 2) * 14, z = -36 - Math.floor(i / 2) * 18; const ig = new THREE.Group(); ig.position.set(x, 0, z); ig.rotation.y = -Math.PI / 2 + (i % 2 ? 0.1 : -0.05); scene.add(ig);
    const dome = add(ig, new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), grassM), 0, 0, 0); dome.scale.set(4.2, 3.0, 6);
    const face = add(ig, B(5.2, 3.2, 0.5, conc), 0, 1.6, 5.6); add(ig, B(2.0, 2.2, 0.12, steel), 0, 1.1, 5.88); add(ig, B(6.2, 0.4, 0.8, conc), 0, 3.2, 5.6); }
  const fence = new THREE.Group(); scene.add(fence); const postM = M({ color: '#6A6A66', metalness: 0.4 });
  for (let z = -16; z > -130; z -= 3) add(fence, B(0.08, 2.0, 0.08, postM), 7.8, 1.0, z);
  [0.6, 1.2, 1.8].forEach((y) => { const w = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.02, 114), M({ color: '#8A8A86', metalness: 0.5 })); w.position.set(7.8, y, -73); fence.add(w); });
  const sign = roadSign(['KEEP OUT', 'TNT AREA'], { bg: '#E8E2D0', fg: '#B5372E', w: 1.8, h: 1.2 }); sign.position.set(7.0, 0, -22); sign.rotation.y = -0.5; scene.add(sign);
  // the old power plant (left)
  const plant = new THREE.Group(); plant.position.set(-24, 0, -58); scene.add(plant);
  const brick = M({ map: WD.T.brick('#6A3A30', [4, 3]) });
  add(plant, B(14, 9, 10, brick), 0, 4.5, 0); add(plant, B(14.4, 0.6, 10.4, M({ color: '#3A3430' })), 0, 9.2, 0);
  const chim = add(plant, new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.2, 20, 16), brick), 4, 10, -2);
  for (let i = 0; i < 5; i++) add(plant, B(1.4, 2.0, 0.1, M({ color: i === 2 ? '#2A2E3A' : '#151820' })), -5 + i * 2.5, 5.5, 5.06);
  // town (houses with windows) along the road at z +120..+230
  const winM = []; const houses = [];
  for (let i = 0; i < 16; i++) { const s = i % 2 ? 1 : -1, z = 130 + Math.floor(i / 2) * 13, x = s * (11 + rnd(i) * 3); const h = new THREE.Group(); h.position.set(x, 0, z); h.rotation.y = s > 0 ? -Math.PI / 2 : Math.PI / 2; scene.add(h); houses.push(h);
    const wall = M({ color: ['#C9B48A', '#9AA8B8', '#D8C8B8', '#A88A7A'][i % 4] }); add(h, B(7, 4.2, 6, wall), 0, 2.1, 0);
    const roof = add(h, new THREE.Mesh(new THREE.ConeGeometry(5.4, 2.6, 4), M({ color: '#3A3030' })), 0, 5.5, 0); roof.rotation.y = Math.PI / 4; roof.scale.set(1, 1, 0.85);
    [[-1.8, 2.4], [1.8, 2.4], [-1.8, 1.0], [1.8, 1.0]].forEach(([wx, wy], j) => { const m = new THREE.MeshBasicMaterial({ color: '#1A1E2A', toneMapped: false }); const w = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.9), m); w.position.set(wx, wy + 0.4, 3.02); h.add(w); winM.push({ m, order: rnd(i * 4 + j) }); }); }
  const lightTown = (k) => winM.forEach((w) => w.m.color.set(w.order < k ? new THREE.Color('#FFD27A').multiplyScalar(1.3) : new THREE.Color('#1A1E2A')));
  lightTown(0);
  [0, 1].forEach(() => {});
  for (let z = 120; z < 240; z += 24) [-1, 1].forEach((s) => { const l = WD.lamp(); l.position.set(s * 6.2, 0, z); scene.add(l); const pl = new THREE.PointLight('#FFC880', 10, 14, 1.6); pl.position.set(s * 6.2, 3.1, z); scene.add(pl); });
  pines(scene, 700, { col: '#2A5A40', skip: [[10, 45, -140, -20], [-35, -8, -75, -40], [-30, 30, 110, 250]] });
  // the car and its riders
  const car = sedan(); scene.add(car); car.rotation.y = Math.PI;
  const riders = [
    new Toon({ body: '#3C6FB6', pattern: 'plain', hat: 'hair', hatCol: '#3A2A20', neck: 'collar', neckCol: '#FFFFFF' }, { height: 1.5 }),
    new Toon({ body: '#E58A9A', pattern: 'plain', hat: 'bun', hatCol: '#6A4A2A', neck: 'none' }, { height: 1.45 }),
    new Toon({ body: '#6A7A5A', pattern: 'check', patCol: '#4A5A3A', hat: 'hair', hatCol: '#2A2630', neck: 'none' }, { height: 1.5 }),
    new Toon({ body: '#F2C230', pattern: 'plain', hat: 'bow', hatCol: '#D8343F', neck: 'collar', neckCol: '#FFFFFF' }, { height: 1.45 }),
  ];
  const seatsAll = [...car.seats.front, ...car.seats.back];
  riders.forEach((r, i) => { r.at(...seatsAll[i]); r.group.scale.setScalar(0.92); r.blob.visible = false; car.add(r.group); r.tint('#C8D0EC'); });
  const cr = creature(); scene.add(cr.group);
  return { scene, sky, key, car, riders, cr, lightTown, sign, plant };
}

/** dusk river + silver eyebar suspension bridge with traffic. Returns { scene, sky, update(t), towerTop, eyes(k) } */
export function bridgeScene(E) {
  const scene = new THREE.Scene();
  const sky = nightSky(scene, { top: '#141A3A', hor: '#D8744A', moon: false });
  scene.fog = new THREE.Fog('#4A3A50', 80, 520); scene.environment = E.envMap; scene.environmentIntensity = 0.15;
  scene.add(new THREE.HemisphereLight('#8A80C0', '#1A1418', 0.9));
  const sun = new THREE.DirectionalLight('#FF9A60', 1.6); sun.position.set(-200, 30, -260); sun.target.position.set(0, 0, 0); scene.add(sun, sun.target);
  const water = new THREE.Mesh(new THREE.PlaneGeometry(3000, 600), new THREE.MeshStandardMaterial({ color: '#1E2A48', roughness: 0.18, metalness: 0.6 })); water.rotation.x = -Math.PI / 2; water.position.y = 0; scene.add(water);
  [-1, 1].forEach((s) => { const bank = new THREE.Mesh(new THREE.PlaneGeometry(3000, 1400), M({ map: WD.T.grass('#2E3A2A', [300, 140]) })); bank.rotation.x = -Math.PI / 2; bank.position.set(0, 1.5, s * 960); scene.add(bank);
    for (let i = 0; i < 40; i++) { const x = (rnd(i * 3 + s) - 0.5) * 900, z = s * (280 + rnd(i * 7) * 200); const hs = B(8, 5, 8, M({ color: '#4A4048' })); hs.position.set(x, 4, z); scene.add(hs);
      const w = new THREE.Mesh(new THREE.PlaneGeometry(2, 1.4), glow('#FFC870', 1.3)); w.position.set(x, 4.5, z - s * 4.05); w.rotation.y = s > 0 ? Math.PI : 0; scene.add(w); }
    for (let i = 0; i < 60; i++) { const t = WD.tree(3 + rnd(i) * 2, '#24382A'); t.position.set((rnd(i * 5 + s) - 0.5) * 1200, 1.5, s * (310 + rnd(i * 9) * 300)); scene.add(t); } });
  // the bridge spans z (bank to bank) at x 0
  const silver = M({ color: '#C8CCD4', metalness: 0.7, roughness: 0.3 });
  const g = new THREE.Group(); scene.add(g);
  const span = 300, deckY = 16;
  add(g, B(10, 1.2, span * 2, M({ color: '#5A5A60' })), 0, deckY, 0);
  [-1, 1].forEach((s) => add(g, B(0.3, 1.2, span * 2, silver), s * 5, deckY + 1.0, 0));
  const towers = [-1, 1].map((s) => { const tw = new THREE.Group(); tw.position.set(0, 0, s * 110); g.add(tw);
    [-1, 1].forEach((x) => add(tw, B(1.4, 48, 1.8, silver), x * 5.5, 24, 0)); [18, 30, 42, 47].forEach((y) => add(tw, B(12.5, 0.9, 1.2, silver), 0, y, 0));
    add(tw, B(2, 16, 2, M({ color: '#6A6460' })), -5.5, 8, 0); add(tw, B(2, 16, 2, M({ color: '#6A6460' })), 5.5, 8, 0); return tw; });
  const cableY = (z) => { const a = Math.abs(z); if (a <= 110) return 22 + 26 * Math.pow(a / 110, 2); return 48 - (a - 110) / 190 * 30; };
  [-1, 1].forEach((x) => { const pts = []; for (let z = -span; z <= span; z += 10) pts.push(new THREE.Vector3(x * 5.5, cableY(z), z));
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, 0.45, 6), silver));
    for (let z = -span + 10; z < span; z += 8) { const h = cableY(z) - deckY; if (h < 1) continue; const hg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, h, 4), silver); hg.position.set(x * 5.5, deckY + h / 2, z); g.add(hg); } });
  // deck lamps + traffic
  for (let z = -span; z < span; z += 30) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.4, 8, 6), glow('#FFD8A0', 1.8)); l.position.set(5.4, deckY + 4, z); g.add(l); }
  const cars = []; for (let i = 0; i < 26; i++) { const c = new THREE.Group(); const lane = i % 2 ? 1 : -1; add(c, B(2, 1.4, 4.6, M({ color: ['#7A2E2E', '#2E4E7A', '#D8D2C2', '#3A5A3A', '#C8A040'][i % 5] })), 0, 0.7, 0);
    const hl = glowSprite(lane > 0 ? '#FFE8B0' : '#FF3030', 1.6, 1.4); hl.position.set(0, 0.7, lane > 0 ? 2.5 : -2.5); c.add(hl); c.userData = { lane, off: rnd(i) * span * 2 }; c.position.set(lane * 2.2, deckY + 0.6, 0); g.add(c); cars.push(c); }
  const update = (t) => cars.forEach((c, i) => { const { lane, off } = c.userData; const z = ((off + t * 4 * lane + span * 4) % (span * 2)) - span; c.position.z = z; c.rotation.y = lane > 0 ? 0 : Math.PI; });
  update(0);
  const perch = creature(); perch.group.scale.setScalar(1.3); perch.at(0, 47.45, 110); g.add(perch.group); perch.set({ wing: 0.1 }); perch.eyeScale = 2.5;
  return { scene, sky, update, perch, cableY, deckY };
}

// ── 2D ──
export function speedo(k, mph, { x = 540, y = 640, s = 1 } = {}) {
  if (k <= 0) return; const a = eob(clamp(k)) * s; ctx.save(); ctx.translate(x, y); ctx.scale(a, a);
  ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.beginPath(); ctx.arc(10, 14, 250, 0, 7); ctx.fill();
  ctx.fillStyle = '#1A1C24'; ctx.strokeStyle = '#D8DCE2'; ctx.lineWidth = 18; ctx.beginPath(); ctx.arc(0, 0, 250, 0, 7); ctx.fill(); ctx.stroke();
  const ang = (v) => Math.PI * 0.75 + (v / 120) * Math.PI * 1.5;
  ctx.strokeStyle = '#C8283A'; ctx.lineWidth = 22; ctx.beginPath(); ctx.arc(0, 0, 205, ang(90), ang(120)); ctx.stroke();
  ctx.fillStyle = '#F4EFE4'; ctx.font = '900 40px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (let v = 0; v <= 120; v += 20) { const b = ang(v); ctx.fillText(String(v), Math.cos(b) * 160, Math.sin(b) * 160); ctx.strokeStyle = '#F4EFE4'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(Math.cos(b) * 200, Math.sin(b) * 200); ctx.lineTo(Math.cos(b) * 228, Math.sin(b) * 228); ctx.stroke(); }
  ctx.font = '900 36px Inter'; ctx.fillStyle = '#9AA0B0'; ctx.fillText('MPH', 0, 120);
  const b = ang(mph); ctx.strokeStyle = '#FF3A2A'; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-Math.cos(b) * 30, -Math.sin(b) * 30); ctx.lineTo(Math.cos(b) * 210, Math.sin(b) * 210); ctx.stroke();
  ctx.fillStyle = '#D8DCE2'; ctx.beginPath(); ctx.arc(0, 0, 26, 0, 7); ctx.fill();
  ctx.restore();
}
export function newspaper(k, { x = 540, y = 640, rot = -0.06 } = {}) {
  if (k <= 0) return; const a = eob(clamp(k)); ctx.save(); ctx.translate(x, y); ctx.rotate(rot + (1 - clamp(k)) * 3); ctx.scale(a, a);
  ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(-320, -390, 680, 820); ctx.fillStyle = '#EDE4CE'; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.rect(-340, -410, 680, 820); ctx.fill(); ctx.stroke();
  ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.font = '900 44px Caladea, serif'; ctx.fillText('THE COUNTY NEWS', 0, -335); ctx.fillRect(-300, -310, 600, 6); ctx.fillRect(-300, -296, 600, 2);
  ctx.font = '700 28px Inter'; ctx.fillText('NOVEMBER 16, 1966', 0, -262);
  ctx.font = '900 78px Inter'; ['WINGED,', 'RED-EYED', '"THING"'].forEach((l, i) => ctx.fillText(l, 0, -170 + i * 84));
  ctx.font = '700 34px Inter'; ctx.fillStyle = '#5A4A3A'; ctx.fillText('Two couples chased near TNT area', 0, 120);
  ctx.fillStyle = '#C9BFA8'; for (let i = 0; i < 7; i++) { ctx.fillRect(-300, 170 + i * 30, 280 - (i % 3) * 40, 14); ctx.fillRect(20, 170 + i * 30, 280 - ((i + 1) % 3) * 40, 14); }
  ctx.restore();
}
/** a huge red-eyes-in-the-dark ECU */
export function eyesECU(k, t, { y = 720 } = {}) {
  if (k <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'lighter';
  [-1, 1].forEach((s) => { const x = 540 + s * 130, r = 70 * clamp(k); const g = ctx.createRadialGradient(x, y, 0, x, y, r * 2.2); g.addColorStop(0, 'rgba(255,230,200,1)'); g.addColorStop(0.18, 'rgba(255,60,30,0.95)'); g.addColorStop(0.5, 'rgba(200,20,10,0.35)'); g.addColorStop(1, 'rgba(120,0,0,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 2.2, 0, 7); ctx.fill(); });
  ctx.restore();
}
