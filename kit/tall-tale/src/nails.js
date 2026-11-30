// What Happens If You Never Cut Your Nails (Lee Redmond, Salt Lake City, nails uncut 1979-2009).
// 3D: a winter-dusk Salt Lake City (lit blocks, wide road, snowy Wasatch-style mountains, lamps) with a sedan.
// 2D: long spiral fingernails as a hand prop for the toon cards, a measuring tape, a record certificate,
// a year ticker and flying nail shards.
import * as THREE from 'three';
import * as WD from './core/world.js';
import { sedan, glowSprite } from './mm.js';
import { ctx, clamp, lerp, eo, eob, rnd } from './core/lib.js';
import { INK } from './core/toon.js';

const M = (o) => WD.mat(o);
const add = (p, m, x = 0, y = 0, z = 0) => { m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; p.add(m); return m; };
const B = (w, h, d, m) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
const winTex = (seed, cols = 8, rows = 12, base = '#2A2E44') => WD.canvasTex('slw' + seed + cols + rows, 256, 384, (c) => { c.fillStyle = base; c.fillRect(0, 0, 256, 384);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { const on = rnd(seed * 31 + x * 7 + y * 13) > 0.5; c.fillStyle = on ? (rnd(x + y + seed) > 0.4 ? '#FFD98A' : '#CFE6FF') : '#3A4258'; c.fillRect(8 + x * (240 / cols), 8 + y * (368 / rows), 240 / cols - 8, 368 / rows - 10); } });
const glowMat = (col, k = 1.6) => new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), toneMapped: false });

/** winter dusk city. Road runs along z at x 0 (lanes x ±2). Returns { scene, key, car, update(t), sky } */
export function slcCity(E) {
  const scene = new THREE.Scene();
  WD.sky(scene, { top: '#2A2E6A', horizon: '#F08A6A', ground: '#3A3550', r: 600 });
  scene.fog = new THREE.Fog('#7A6A8A', 60, 520); scene.environment = E.envMap; scene.environmentIntensity = 0.18;
  scene.add(new THREE.HemisphereLight('#B8A8E0', '#3A2E3A', 1.25));
  const key = new THREE.DirectionalLight('#FFB890', 1.8); key.position.set(-40, 30, -80); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 200 }); key.shadow.bias = -0.0008; key.shadow.camera.updateProjectionMatrix(); scene.add(key, key.target);
  key.aim = (x, z) => { key.target.position.set(x, 0, z); key.position.set(x - 40, 30, z - 80); };
  const asph = WD.canvasTex('slcasph', 256, 512, (c) => { c.fillStyle = '#34363E'; c.fillRect(0, 0, 256, 512); for (let i = 0; i < 1400; i++) { c.fillStyle = `rgba(${80 + rnd(i) * 70},${80 + rnd(i) * 70},${90 + rnd(i) * 70},0.35)`; c.fillRect(rnd(i * 3) * 256, rnd(i * 5) * 512, 2, 2); }
    c.fillStyle = '#E8C85A'; c.fillRect(120, 0, 6, 512); c.fillRect(130, 0, 6, 512); c.fillStyle = '#E8E8E0'; for (let y = 0; y < 512; y += 64) { c.fillRect(60, y, 5, 36); c.fillRect(190, y, 5, 36); } }, [1, 60]);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(14, 900), M({ map: asph, roughness: 0.6 })); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.02, -300); road.receiveShadow = true; scene.add(road);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), M({ color: '#DDE2EC', roughness: 0.95 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  [-1, 1].forEach((s) => { const w = add(scene, B(4, 0.18, 900, M({ color: '#8A8C96' })), s * 9, 0.09, -300); w.castShadow = false; });
  // city blocks both sides
  for (let i = 0; i < 70; i++) { const s = i % 2 ? 1 : -1, z = 40 - Math.floor(i / 2) * 16 - rnd(i) * 4, h = 8 + rnd(i * 7) * (i % 5 === 0 ? 46 : 22), w = 10 + rnd(i * 5) * 4;
    const tex = winTex(i % 11, 6 + (i % 4), 8 + Math.round(h / 4)); const m = new THREE.MeshStandardMaterial({ map: tex, emissive: '#FFFFFF', emissiveMap: tex, emissiveIntensity: 0.55, roughness: 0.7 });
    add(scene, B(12, h, w, m), s * (17 + rnd(i * 3) * 4), h / 2, z); add(scene, B(12.4, 0.5, w + 0.4, M({ color: '#EEF2F8' })), s * (17 + rnd(i * 3) * 4), h + 0.2, z); }
  // far blocks (skyline)
  for (let i = 0; i < 90; i++) { const a = rnd(i * 1.7) * 6.283, r = 90 + rnd(i * 3.3) * 160, h = 10 + rnd(i * 2.9) * 50; const x = Math.cos(a) * r, z = Math.sin(a) * r - 120; if (Math.abs(x) < 30) continue;
    const tex = winTex(i % 13 + 20, 6, 10); add(scene, B(14, h, 14, new THREE.MeshStandardMaterial({ map: tex, emissive: '#FFFFFF', emissiveMap: tex, emissiveIntensity: 0.5, roughness: 0.8 })), x, h / 2, z); }
  // snowy mountains to the east (behind the road end)
  const rock = M({ color: '#6A6488', roughness: 1, flatShading: true }), snow = M({ color: '#F4F6FF', roughness: 0.9, flatShading: true });
  for (let i = 0; i < 9; i++) { const x = -360 + i * 90 + rnd(i) * 40, z = -560 - rnd(i * 3) * 80, h = 110 + rnd(i * 5) * 90, r = 90 + rnd(i * 7) * 50;
    const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7, 1), rock); m.position.set(x, h / 2 - 5, z); m.rotation.y = rnd(i) * 3; scene.add(m);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.36, h * 0.36, 7, 1), snow); cap.position.set(x, h - 5 - h * 0.18 + 0.5, z); cap.rotation.y = m.rotation.y; scene.add(cap); }
  // street lamps
  for (let z = 30; z > -420; z -= 22) [-1, 1].forEach((s) => { const g = new THREE.Group(); g.position.set(s * 7.6, 0, z + (s > 0 ? 11 : 0)); scene.add(g);
    add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 6, 8), M({ color: '#2A2E36' })), 0, 3, 0); add(g, B(1.0, 0.14, 0.35, M({ color: '#2A2E36' })), -s * 0.4, 6, 0);
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.05, 0.25), glowMat('#FFD9A0', 2)); b.position.set(-s * 0.4, 5.92, 0); g.add(b);
    if (z > -120) { const L = new THREE.PointLight('#FFC98A', 26, 16, 1.5); L.position.set(-s * 0.4, 5.6, 0); g.add(L); } });
  // snow banks along the curbs
  for (let z = 30; z > -300; z -= 6) [-1, 1].forEach((s) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 6), M({ color: '#F0F3FA', roughness: 1 })); m.scale.set(0.9 + rnd(z + s) * 0.5, 0.35, 2.4); m.position.set(s * 7.3, 0.1, z); scene.add(m); });
  // traffic: a few parked / passing cars (simple)
  const others = [['#7A2E2E', -2.2, -40], ['#D8D2C2', 2.2, -70], ['#3A5A3A', -2.2, -110]].map(([c, x, z]) => { const v = WD.car(c); v.scale.setScalar(1.35); v.position.set(x, 0, z); if (x < 0) v.rotation.y = Math.PI; scene.add(v); return v; });
  const car = sedan('#3C6FB6'); scene.add(car); car.rotation.y = Math.PI; car.position.set(2.2, 0, 0); car.lights(1, 0.35);
  const update = (t) => others.forEach((v, i) => { v.position.z = [-40, -70, -110][i] + ((t * (i % 2 ? 5 : -5)) % 30); });
  return { scene, key, car, update, others };
}

/** long fingernails as a toon hand prop. len 0..1 (1 ≈ 340 px), curl 0..1 (straight → corkscrew), t (sway), snap 0..1 (broken) */
export function nailsHold(len = 1, curl = 1, t = 0, { snap = 0, sway = 1, polish = '#EBCF8E' } = {}) {
  return (g, x, y, ang, side) => {
    if (len <= 0.01) return; g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    for (let i = 0; i < 5; i++) {
      const L = 340 * len * (0.72 + 0.28 * rnd(i * 3.1 + side)) * (snap > 0 ? lerp(1, 0.08, snap) : 1);
      const a0 = (side > 0 ? 1 : -1) * (-0.18 + i * 0.09) + Math.sin(t * 2.2 + i) * 0.05 * sway;
      const bx = x + (i - 2) * 9 * (side > 0 ? 1 : -1), by = y + 10;
      const dx = Math.sin(a0), dy = Math.cos(a0), px = dy, py = -dx;
      const pts = []; const N = 54, turns = 1.3 + rnd(i) * 0.6, amp = curl * (26 + 20 * rnd(i * 7));
      for (let k = 0; k <= N; k++) { const s = k / N, w = Math.sin(s * turns * 6.283 + i * 1.3 + t * 0.8 * sway) * amp * Math.pow(s, 0.7), d = s * L;
        pts.push([bx + dx * d + px * w, by + dy * d + py * w]); }
      const wid = (s) => lerp(17, 6, s);
      // tapered ribbon: ink pass then colour pass, segment by segment
      for (const pass of [0, 1, 2]) for (let k = 1; k < pts.length; k++) { const s = k / N;
        g.strokeStyle = pass === 0 ? INK : pass === 1 ? (s > 0.9 ? '#D9A85A' : polish) : 'rgba(255,250,230,0.7)';
        g.lineWidth = pass === 0 ? wid(s) + 8 : pass === 1 ? wid(s) : Math.max(1.5, wid(s) * 0.25);
        g.beginPath(); g.moveTo(pts[k - 1][0] + (pass === 2 ? -2 : 0), pts[k - 1][1]); g.lineTo(pts[k][0] + (pass === 2 ? -2 : 0), pts[k][1]); g.stroke(); }
      // nail plate at the fingertip
      g.fillStyle = '#F6E3B4'; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.ellipse(bx, by + 4, 9, 12, a0, 0, 7); g.fill(); g.stroke();
    }
    g.restore();
  };
}
/** a little shirt prop for 'getting dressed' */
export const shirtHold = (t) => (g, x, y) => { g.save(); g.translate(x - 10, y - 20); g.rotate(Math.sin(t * 9) * 0.2); g.strokeStyle = INK; g.lineWidth = 6; g.fillStyle = '#F2C230';
  g.beginPath(); g.moveTo(-60, -60); g.lineTo(-20, -80); g.lineTo(20, -80); g.lineTo(60, -60); g.lineTo(80, -20); g.lineTo(50, -10); g.lineTo(46, 70); g.lineTo(-46, 70); g.lineTo(-50, -10); g.lineTo(-80, -20); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#FFFFFF'; [-30, 0, 30].forEach((yy) => { g.beginPath(); g.arc(0, yy, 6, 0, 7); g.fill(); g.stroke(); }); g.restore(); };

// ── 2D overlays ──
/** a yellow tape measure unrolling from the left; n = shown feet */
export function tape(k, n, { y = 520, label = 'FT' } = {}) {
  if (k <= 0) return; const w = 1000 * eo(clamp(k)); ctx.save(); ctx.translate(40, y); ctx.rotate(-0.04);
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(10, 14, w, 120);
  ctx.fillStyle = '#F2C230'; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.rect(0, 0, w, 120); ctx.fill(); ctx.stroke();
  ctx.fillStyle = INK; for (let x = 20; x < w - 10; x += 34) { const big = Math.round(x / 34) % 3 === 0; ctx.fillRect(x, 0, 5, big ? 44 : 24); }
  ctx.font = '900 54px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (let i = 1; i <= 5; i++) { const x = i * 190; if (x > w - 30) break; ctx.fillText(String(Math.round(n * i / 5)), x, 86); }
  // case at the end
  ctx.save(); ctx.translate(w, 60); ctx.rotate(k * 9); ctx.fillStyle = '#D8343F'; ctx.beginPath(); ctx.arc(0, 0, 95, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#B8BCC6'; ctx.beginPath(); ctx.arc(0, 0, 32, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
  ctx.restore();
}
/** record certificate (no logos) */
export function certificate(k, { y = 520, s = 1 } = {}) {
  if (k <= 0) return; const a = eob(clamp(k)) * s; ctx.save(); ctx.translate(540, y); ctx.rotate(-0.05 + (1 - clamp(k)) * 0.6); ctx.scale(a, a);
  ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(-370, -250, 760, 520);
  ctx.fillStyle = '#FFF8E4'; ctx.strokeStyle = '#B8862F'; ctx.lineWidth = 16; ctx.beginPath(); ctx.rect(-380, -265, 760, 520); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.strokeRect(-350, -235, 700, 460);
  ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '900 40px Caladea, serif'; ctx.fillText('OFFICIALLY AMAZING', 0, -180);
  ctx.font = '900 96px Inter'; ctx.fillText('WORLD', 0, -90); ctx.fillText('RECORD', 0, 10);
  ctx.font = '800 40px Inter'; ctx.fillStyle = '#5A4A3A'; ctx.fillText('LONGEST FINGERNAILS', 0, 95); ctx.fillStyle = '#C8283A'; ctx.font = '900 62px Inter'; ctx.fillText('28 FEET', 0, 165);
  // gold seal
  ctx.save(); ctx.translate(290, 190); ctx.fillStyle = '#E2B33C'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); for (let i = 0; i < 24; i++) { const r = i % 2 ? 62 : 74, b = i / 24 * 6.283; ctx.lineTo(Math.cos(b) * r, Math.sin(b) * r); } ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#C8283A'; ctx.fillRect(-40, 50, 26, 70); ctx.fillRect(14, 50, 26, 70); ctx.restore();
  ctx.restore();
}
/** big year ticker in a dark rounded box */
export function yearBox(year, k, { y = 300, label = '' } = {}) {
  if (k <= 0) return; const a = eob(clamp(k)); ctx.save(); ctx.translate(540, y); ctx.scale(a, a); ctx.fillStyle = 'rgba(16,18,34,0.9)'; ctx.beginPath(); ctx.roundRect(-290, -110, 580, 220, 30); ctx.fill(); ctx.strokeStyle = '#F2C230'; ctx.lineWidth = 7; ctx.stroke();
  ctx.fillStyle = '#FFFFFF'; ctx.font = '900 150px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(year), 0, label ? -14 : 6);
  if (label) { ctx.font = '800 38px Inter'; ctx.fillStyle = '#F2C230'; ctx.fillText(label, 0, 78); } ctx.restore();
}
/** nail shards bursting from (x, y) */
export function shards(t, t0, x = 540, y = 700, n = 26) {
  const k = t - t0; if (k < 0 || k > 2.2) return; ctx.save(); ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) { const a = rnd(i * 2.3) * 6.283, v = 500 + rnd(i * 5.1) * 900, sx = x + Math.cos(a) * v * k, sy = y + Math.sin(a) * v * k + 600 * k * k; if (sy > 1200) continue;
    const r = k * (6 + rnd(i) * 10) + i, len = 40 + rnd(i * 9) * 70; ctx.save(); ctx.translate(sx, sy); ctx.rotate(r); ctx.globalAlpha = clamp(1.6 - k);
    ctx.strokeStyle = INK; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(-len / 2, 0); ctx.quadraticCurveTo(0, -18, len / 2, 0); ctx.stroke();
    ctx.strokeStyle = '#EBCF8E'; ctx.lineWidth = 8; ctx.stroke(); ctx.restore(); }
  ctx.restore();
}
/** a spiral swirl mark (for 'twist') */
export function swirl(k, x, y, s = 1) {
  if (k <= 0) return; const q = clamp(k); ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round';
  const path = () => { ctx.beginPath(); for (let i = 0; i <= 80 * q; i++) { const b = i / 80 * 6.283 * 2.4, r = 10 + i * 1.5; const px = Math.cos(b) * r, py = Math.sin(b) * r; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } };
  ctx.strokeStyle = INK; ctx.lineWidth = 26; path(); ctx.stroke(); ctx.strokeStyle = '#FFD43B'; ctx.lineWidth = 13; path(); ctx.stroke(); ctx.restore();
}
/** heavy down-arrows (weight) */
export function weightArrows(k, x, y) {
  if (k <= 0) return; ctx.save(); for (let i = 0; i < 3; i++) { const q = eob(clamp(k * 2 - i * 0.3)); if (q <= 0) continue; ctx.save(); ctx.translate(x + (i - 1) * 150, y + (1 - clamp(k)) * -60 + i % 2 * 30); ctx.scale(q, q);
    ctx.fillStyle = '#FFD43B'; ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(-26, -70); ctx.lineTo(26, -70); ctx.lineTo(26, 0); ctx.lineTo(55, 0); ctx.lineTo(0, 62); ctx.lineTo(-55, 0); ctx.lineTo(-26, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
  ctx.restore();
}
export { glowSprite };
