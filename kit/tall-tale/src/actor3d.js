// Sculpted, rounded 3D characters (replaces the flat cut-out toons). Same small API as Toon: group, mesh (tilt / lay flat),
// at(), set({ mood, armL, armR, legs, phase, blink, talk, lean, bob }), face(cam), tint(col), blob.
import * as THREE from 'three';
import { Human } from './core/human.js';
import { ellipsoid, capsule, smin, smax, noise3, mesh, rbox } from './core/sdf.js';

const D = THREE.MathUtils.degToRad;
const M = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.7, sheen: 0.4, sheenRoughness: 0.8, sheenColor: new THREE.Color('#FFFFFF'), ...o });
let LONG = null;
const longHair = (col) => {
  LONG ||= mesh((p) => {
    let d = ellipsoid(p, [0, 0.12, -0.062], [0.132, 0.17, 0.085]);
    for (const s of [-1, 1]) { d = smin(d, capsule(p, [s * 0.1, 0.2, -0.005], [s * 0.128, 0.03, -0.012], 0.036, 0.042), 0.035); d = smin(d, capsule(p, [s * 0.128, 0.03, -0.012], [s * 0.105, -0.075, 0.012], 0.042, 0.024), 0.035); }
    d = smin(d, capsule(p, [-0.07, -0.04, -0.075], [0.07, -0.04, -0.075], 0.045), 0.05);
    d = smax(d, -ellipsoid(p, [0, 0.08, 0.075], [0.1, 0.15, 0.1]), 0.015);
    return d + 0.004 * noise3(p[0] * 50, p[1] * 14, p[2] * 50);
  }, [[-0.2, -0.13, -0.19], [0.2, 0.32, 0.09]], 0.0048, null);
  return new THREE.Mesh(LONG, M(col, { roughness: 0.5, sheen: 0.6, sheenColor: new THREE.Color('#E8B888') }));
};

export class Actor {
  constructor(o = {}, { height = 1.72 } = {}) {
    const h = new Human({ sleeves: true, ...o }); this.h = h;
    this.group = new THREE.Group(); this.pivot = new THREE.Group(); this.mesh = new THREE.Group(); this.body = new THREE.Group();
    this.group.add(this.pivot); this.pivot.add(this.mesh); this.mesh.add(this.body); this.body.add(h.group);
    this.body.scale.setScalar(height / 1.9); this.body.scale.x *= 1.08; this.body.scale.z *= 1.08;
    const head = h.head; head.scale.setScalar(1.28);                                   // bigger, friendlier cartoon head
    h.eyes.forEach((e) => e.scale.setScalar(1.12)); head.children.filter((m) => m.geometry?.type === 'SphereGeometry' && m.geometry.parameters.radius < 0.0237 && m.geometry.parameters.radius > 0.0233).forEach((m) => m.scale.setScalar(1.14));
    const add = (m, p, parent = head) => { m.position.set(...p); m.castShadow = true; parent.add(m); return m; };
    if (o.long) add(longHair(o.hair), [0, 0, 0]);
    if (o.bun) add(new THREE.Mesh(new THREE.SphereGeometry(0.07, 24, 18), M(o.hair)), [0, 0.27, -0.1]);
    if (o.beanie) { const bm = M(o.beanie, { roughness: 0.9 }); const cap = add(new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24, 0, Math.PI * 2, 0, Math.PI * 0.5), bm), [0, 0.208, -0.016]); cap.scale.set(0.138, 0.135, 0.15); cap.rotation.x = -0.16;
      const rim = add(new THREE.Mesh(new THREE.TorusGeometry(1, 0.13, 16, 56), M(o.beanie, { color: new THREE.Color(o.beanie).multiplyScalar(0.72) })), [0, 0.211, -0.015]); rim.rotation.x = Math.PI / 2 - 0.16; rim.scale.set(0.137, 0.149, 0.15);
      add(new THREE.Mesh(new THREE.SphereGeometry(0.038, 24, 18), M('#FFF6E4', { roughness: 1 })), [0, 0.352, -0.04]); }
    if (o.cap) { const cm = M(o.cap); const c = add(new THREE.Mesh(new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI * 0.5), cm), [0, 0.22, -0.012]); c.scale.set(0.136, 0.11, 0.148); const v = add(new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.014, 32), cm), [0, 0.228, 0.12]); v.scale.set(1.1, 1, 0.8); v.rotation.x = 0.1; }
    if (o.glasses) { const gm = new THREE.MeshStandardMaterial({ color: '#2A2630', roughness: 0.3, metalness: 0.5 }); for (const s of [-1, 1]) add(new THREE.Mesh(new THREE.TorusGeometry(0.031, 0.0035, 12, 40), gm), [s * 0.043, 0.124, 0.122]); add(new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.005, 0.005), gm), [0, 0.128, 0.124]); }
    if (o.mustache) for (const s of [-1, 1]) { const m = add(new THREE.Mesh(new THREE.CapsuleGeometry(0.009, 0.026, 6, 16), M('#6A5A50')), [s * 0.017, 0.058, 0.121]); m.rotation.z = Math.PI / 2 - s * 0.35; }
    if (o.scarf) { const sm = M(o.scarf, { roughness: 0.95 }); const t = add(new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.034, 20, 40), sm), [0, 0.52, 0.004], h.spine); t.rotation.x = Math.PI / 2 + 0.12; const tail = add(new THREE.Mesh(new THREE.CapsuleGeometry(0.03, 0.18, 8, 20), sm), [0.055, 0.39, 0.13], h.spine); tail.scale.z = 0.45; tail.rotation.z = 0.12; }
    if (o.lips !== false) { this.mouth = add(new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.MeshStandardMaterial({ color: '#6A2428', roughness: 0.6 })), [0, 0.039, 0.113]); this.smile = add(new THREE.Mesh(new THREE.TorusGeometry(0.027, 0.0036, 10, 32, Math.PI * 0.72), new THREE.MeshStandardMaterial({ color: '#8A3438', roughness: 0.5 })), [0, 0.063, 0.1215]); this.smile.rotation.z = Math.PI * 1.14; }
    for (const s of [-1, 1]) { const c = add(new THREE.Mesh(new THREE.SphereGeometry(0.017, 20, 14), new THREE.MeshBasicMaterial({ color: '#E8727A', transparent: true, opacity: 0.22, depthWrite: false })), [s * 0.062, 0.078, 0.092]); c.scale.set(1.2, 0.8, 0.25); c.castShadow = false; }
    if (o.gown) { const gm = M(o.shirt, { roughness: 0.9, side: THREE.DoubleSide }); const sk = add(new THREE.Mesh(new THREE.CylinderGeometry(0.172, 0.215, 0.5, 40, 1, true), gm), [0, -0.19, 0], h.hips); sk.scale.z = 0.72; this.skirt = sk; for (let i = 0; i < 18; i++) add(new THREE.Mesh(new THREE.SphereGeometry(0.006, 8, 6), M('#4F7FB8')), [Math.sin(i * 2.4) * 0.12, 0.06 + (i % 6) * 0.065, 0.118 - Math.abs(Math.sin(i * 2.4)) * 0.02], h.spine); }
    this.blob = new THREE.Object3D(); this.mats = [];
    this.group.traverse((m) => { if (m.isMesh) { m.receiveShadow = false; if (m.material.color && !this.mats.some((x) => x[0] === m.material)) this.mats.push([m.material, m.material.color.clone()]); } });
    this.set({});
  }
  set(st = {}) {
    const mood = st.mood || 'neutral', aL = st.armL || [8, 0], aR = st.armR || [8, 0], ph = (st.phase || 0) * Math.PI * 2;
    const walk = st.legs === 'walk' || st.legs === 'run', amt = st.legs === 'run' ? 1.5 : 1, w = walk ? Math.sin(ph) * amt : 0;
    const arm = (a) => { const up = Math.max(0, a[0] - 30); return [up * 0.42 + (walk ? 8 : 0), 0, 7 + Math.min(a[0], 30) * 0.5 + up * 0.36]; }, el = (a) => Math.min(120, 10 + Math.abs(a[1]) * 0.5 + Math.max(0, a[0] - 60) * 0.75);
    const lid = st.blink ? 1 : mood === 'shock' ? -0.35 : mood === 'tired' ? 0.6 : mood === 'laugh' ? 0.3 : mood === 'happy' ? -0.08 : -0.14;
    const L = arm(aL), R = arm(aR);
    this.h.pose({ spine: [(st.lean ? 8 : 0) + (walk ? 4 : 0), w * 5, 0], head: [mood === 'worried' ? 7 : mood === 'laugh' ? -8 : (st.look ? st.look[1] * -10 : 0), st.look ? st.look[0] * 18 : 0, mood === 'happy' ? 5 : 0],
      shL: [L[0] - w * 20, 0, L[2]], shR: [R[0] + w * 20, 0, R[2]], elL: el(aL), elR: el(aR), hipL: [w * 28, 0, 3], hipR: [-w * 28, 0, 3], knL: walk ? Math.max(0, -Math.sin(ph + 0.6)) * 45 + 4 : 2, knR: walk ? Math.max(0, Math.sin(ph + 0.6)) * 45 + 4 : 2, lid });
    this.body.position.y = (st.bob || 0) * 0.0016 + (walk ? -Math.abs(Math.cos(ph)) * 0.02 : 0);
    if (this.mouth) { const open = mood === 'shock' ? 1 : mood === 'laugh' ? 0.8 : st.talk ? st.talk * 0.75 : 0; const smile = (mood === 'happy' || mood === 'neutral') && open < 0.25;
      this.mouth.visible = open > 0.05; this.mouth.scale.set(mood === 'laugh' ? 0.024 : 0.015, 0.003 + 0.016 * open, 0.008); this.smile.visible = smile; }
    return this;
  }
  face(cam) { const p = new THREE.Vector3(); this.group.getWorldPosition(p); this.pivot.rotation.y = (Math.atan2(cam.position.x - p.x, cam.position.z - p.z) - this.group.rotation.y) * 0.85; return this; }
  tint(col) { const c = new THREE.Color(col); this.mats.forEach(([m, base]) => m.color.copy(base).multiply(c)); return this; }
  restyle() { return this; }
  at(x, y, z) { this.group.position.set(x, y, z); return this; }
}

export const CAST = {
  jean: { skin: '#E8B298', shirt: '#C8303C', pants: '#2E3A5C', shoes: '#6A4028', hair: '#7A4522', iris: '#3C5A78', long: true, beanie: '#F2B824', scarf: '#2F6FC0' },
  patient: { gown: true, skin: '#EDBBA2', shirt: '#A9CCEA', pants: '#EDBBA2', shoes: '#E8E4DC', hair: '#7A4522', iris: '#3C5A78', long: true },
  friend: { skin: '#D9A07C', shirt: '#2F6B48', pants: '#3A342E', shoes: '#4A3020', hair: '#3A2618', cap: '#8A3A2A' },
  doctor: { skin: '#D8A282', shirt: '#F0F1F5', pants: '#3A4258', shoes: '#26262C', hair: '#8A8078', glasses: true, mustache: true },
  nurse: { skin: '#B47A5A', shirt: '#4FB0A0', pants: '#3F8F84', shoes: '#F0F0F0', hair: '#241812', bun: true },
};

/** a soft, rounded SDF mound (blanket, pillow) */
export function soft(f, bounds, col, step = 0.022) { const m = new THREE.Mesh(mesh(f, bounds, step, null), M(col, { roughness: 0.9 })); m.castShadow = m.receiveShadow = true; return m; }

/** a rounded vintage sedan facing +z: glossy body, glass cabin, round wheels */
export function roundCar(col) {
  const g = new THREE.Group(), paint = M(col, { roughness: 0.28, clearcoat: 1, sheen: 0 });
  const body = new THREE.Mesh(mesh((p) => smin(rbox(p, [0, 0.72, 0], [0.76, 0.26, 1.62], 0.24), rbox(p, [0, 1.3, -0.22], [0.66, 0.4, 0.78], 0.34), 0.16), [[-0.85, 0.35, -1.75], [0.85, 1.82, 1.75]], 0.035, null), paint); body.castShadow = true; g.add(body);
  const glass = M('#BFE0F4', { roughness: 0.08, clearcoat: 1, sheen: 0 });
  const pane = (w, h, d, x, y, z) => { const m = new THREE.Mesh(mesh((p) => rbox(p, [0, 0, 0], [w, h, d], 0.012), [[-w - 0.03, -h - 0.03, -d - 0.03], [w + 0.03, h + 0.03, d + 0.03]], 0.012, null), glass); m.position.set(x, y, z); g.add(m); return m; };
  for (const s of [-1, 1]) { pane(0.015, 0.15, 0.22, s * 0.665, 1.37, -0.5); pane(0.015, 0.15, 0.2, s * 0.665, 1.37, 0.02); }
  pane(0.46, 0.15, 0.015, 0, 1.37, 0.555);
  for (const [x, z] of [[-0.74, 1.05], [0.74, 1.05], [-0.74, -1.05], [0.74, -1.05]]) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.11, 18, 36), M('#1C1C22', { sheen: 0 })); t.rotation.y = Math.PI / 2; t.position.set(x, 0.38, z); t.castShadow = true; g.add(t); const h = new THREE.Mesh(new THREE.SphereGeometry(0.17, 24, 16), M('#D9DCE2', { metalness: 0.7, roughness: 0.25, sheen: 0 })); h.scale.x = 0.45; h.position.set(x * 1.05, 0.38, z); g.add(h); }
  for (const x of [-0.46, 0.46]) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.12, 24, 16), new THREE.MeshStandardMaterial({ color: '#FFF3C8', emissive: '#FFE7A0', emissiveIntensity: 0.9 })); l.position.set(x, 0.76, 1.6); g.add(l); }
  return g;
}
