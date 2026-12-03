// Molasses-flood pieces (3 Dec 2026, "What Killed 21 People in Boston in 1919?"): a generic 1919 North End waterfront
// street in winter (brick warehouses, cobbles with snow, an elevated railway on steel columns, a firehouse), the 50-ft
// riveted storage tank painted brown with leak streaks (can burst: front panels peel open), a glossy molasses wave that
// rolls down the street + the flood sheet behind it, a harbor for the drone shot, a 1920s engineer's office, and the 2D
// layer: old-film grade (cold sepia + grain), rivet pops, tank-fill gallon counter, steel cross-section card, typeset
// clipping (no real masthead), SIGNED & SEALED stamp. Generic toons only; no gore; no real photos or logos.
import * as THREE from 'three';
import * as WD from './core/world.js';
import { ctx, clamp, lerp, eo, eio, eob, rnd } from './core/lib.js';
import { INK } from './core/toon.js';
import { desk } from './core/props.js';

const M = (o) => WD.mat(o);
const bx = (w, h, d, m, x, y, z, p) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; p.add(o); return o; };
const tex = (key, w, h, fn, rep) => WD.canvasTex(key, w, h, fn, rep);

export const TANK = { x: 0, z: -58, r: 13.7, h: 15.2 };     // 90 ft wide, 50 ft tall
const tankT = () => tex('moltank', 1024, 512, (c) => { c.fillStyle = '#5E4636'; c.fillRect(0, 0, 1024, 512); for (let y = 0; y < 512; y += 64) { const g = c.createLinearGradient(0, y, 0, y + 64); g.addColorStop(0, 'rgba(255,230,200,0.10)'); g.addColorStop(1, 'rgba(0,0,0,0.12)'); c.fillStyle = g; c.fillRect(0, y, 1024, 64); }
  for (let i = 0; i < 22; i++) { const x = rnd(i) * 1024, y0 = rnd(i * 3) * 300, len = 80 + rnd(i * 5) * 300; const g = c.createLinearGradient(0, y0, 0, y0 + len); g.addColorStop(0, 'rgba(40,20,8,0.0)'); g.addColorStop(0.2, 'rgba(40,20,8,0.55)'); g.addColorStop(1, 'rgba(40,20,8,0.0)'); c.fillStyle = g; c.fillRect(x, y0, 4 + rnd(i * 7) * 9, len); }
  c.strokeStyle = 'rgba(30,18,10,0.7)'; c.lineWidth = 4; for (let y = 64; y < 512; y += 64) { c.beginPath(); c.moveTo(0, y); c.lineTo(1024, y); c.stroke(); } for (let x = 0; x < 1024; x += 341) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 512); c.stroke(); }
  c.fillStyle = 'rgba(200,170,130,0.55)'; for (let y = 64; y < 512; y += 64) for (let x = 6; x < 1024; x += 12) { c.beginPath(); c.arc(x, y - 6, 2.2, 0, 7); c.fill(); c.beginPath(); c.arc(x, y + 6, 2.2, 0, 7); c.fill(); } });
const cobT = () => tex('cobsnow', 512, 512, (c) => { c.fillStyle = '#5A5650'; c.fillRect(0, 0, 512, 512); for (let y = 0; y < 512; y += 22) for (let x = (y / 22) % 2 ? 0 : 14; x < 512; x += 28) { c.fillStyle = `rgb(${100 + rnd(x + y * 3) * 40},${96 + rnd(x * 7 + y) * 36},${90 + rnd(x + y) * 30})`; c.beginPath(); c.roundRect(x + 2, y + 2, 24, 18, 6); c.fill(); }
  for (let i = 0; i < 18; i++) { c.fillStyle = 'rgba(236,240,244,0.45)'; c.beginPath(); c.ellipse(rnd(i) * 512, rnd(i * 3) * 512, 8 + rnd(i * 5) * 22, 4 + rnd(i * 7) * 8, rnd(i) * 3, 0, 7); c.fill(); } }, [8, 30]);
export const molM = () => new THREE.MeshStandardMaterial({ color: '#3E1E0A', roughness: 0.08, metalness: 0.1, envMapIntensity: 2.2 });

/** the tank: group with .front (6 panels that can peel open) and .burst(k) */
function tank() {
  const g = new THREE.Group(), m = M({ map: tankT(), roughness: 0.38, metalness: 0.55 }); const { r, h } = TANK;
  const back = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 48, 1, true, 0.6, Math.PI * 2 - 1.2), m); back.position.y = h / 2; back.castShadow = true; g.add(back);
  const panels = []; for (let i = 0; i < 4; i++) { const a0 = -0.6 + i * 0.3, th = i < 2 ? a0 : a0 + 0.3; const p = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 6, 1, true, a0, 0.3), m); p.material = m; const piv = new THREE.Group(); const ax = Math.sin(th) * r, az = Math.cos(th) * r; piv.position.set(ax, 0, az); p.position.set(-ax, h / 2, -az); piv.add(p); g.add(piv); p.castShadow = true; panels.push({ piv, side: i < 2 ? 1 : -1, i }); }
  const roof = new THREE.Mesh(new THREE.ConeGeometry(r + 0.3, 2.2, 48), M({ color: '#4E3624', roughness: 0.6, metalness: 0.3 })); roof.position.y = h + 1.1; g.add(roof);
  const inside = new THREE.Mesh(new THREE.CircleGeometry(r - 0.1, 48), molM()); inside.rotation.x = -Math.PI / 2; inside.position.y = h - 0.6; g.add(inside);
  g.burst = (k) => { panels.forEach((p, i) => { p.piv.rotation.y = p.side * eo(clamp(k)) * (0.9 + i * 0.15); p.piv.rotation.z = p.side * eo(clamp(k)) * 0.2; }); roof.position.y = h + 1.1 - eo(clamp(k)) * 3; roof.rotation.z = eo(clamp(k)) * 0.25; inside.position.y = lerp(h - 0.6, 1.2, eo(clamp(k))); };
  return g;
}
/** wave: side profile extruded across the street (width 30), front at local z = 0 facing +z; height 1 -> scale.y */
function wave() {
  const pth = new THREE.Path(); pth.moveTo(-40, 0.42); pth.bezierCurveTo(-16, 0.46, -7, 0.72, -2.2, 0.97); pth.bezierCurveTo(-0.9, 1.04, 0.3, 0.98, 0.8, 0.78); pth.bezierCurveTo(1.4, 0.55, 1.6, 0.25, 3.2, 0.0);
  const pts = pth.getSpacedPoints(60); const NU = 64, NV = pts.length - 1; const geo = new THREE.PlaneGeometry(1, 1, NU, NV); const P = geo.attributes.position;
  for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) { const idx = j * (NU + 1) + i, u = i / NU, x = -15 + 30 * u; const [pz, py] = [pts[NV - j].x, pts[NV - j].y];
    const hv = 1 + 0.18 * Math.sin(x * 0.42 + 0.7) + 0.07 * Math.sin(x * 1.7 + 1), fw = 1.4 * Math.sin(x * 0.3) + 0.5 * Math.sin(x * 0.9 + 2);
    P.setXYZ(idx, x, py * hv, pz + py * fw); }
  geo.computeVertexNormals(); const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: '#3E1E0A', roughness: 0.16, metalness: 0.1, envMapIntensity: 1.1, side: THREE.DoubleSide })); m.castShadow = true; m.receiveShadow = false; const g = new THREE.Group(); g.add(m); return g;
}

/** street along z (x 0), tank at the harbor end (-z), wave rolls toward +z. Returns setWave(z, height, on), setTank(k) */
export function northEnd(E, { snow = true } = {}) {
  const scene = new THREE.Scene(); const sky = WD.sky(scene, { top: '#8C9AA8', horizon: '#D8D2C4', ground: '#8A8478', r: 460 });
  scene.fog = new THREE.Fog('#C8C2B4', 40, 320); scene.environment = E.envMap; scene.environmentIntensity = 0.55;
  const sun = WD.sunlight(scene, E, { col: '#F2E8D8', i: 2.0, pos: [-30, 40, 25], target: [0, 0, -20], box: 70, sky: '#D0D4DA', ground: '#6A5E50', hemi: 1.35, env: 0.55 }); sun.key.shadow.mapSize.set(2048, 2048); sun.key.shadow.camera.far = 160; sun.key.shadow.camera.updateProjectionMatrix();
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(40, 300), M({ map: cobT(), roughness: 0.95 })); gr.rotation.x = -Math.PI / 2; gr.position.set(0, 0, -20); gr.receiveShadow = true; scene.add(gr);
  const far = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600), M({ color: '#7E7A72' })); far.rotation.x = -Math.PI / 2; far.position.y = -0.03; far.receiveShadow = true; scene.add(far);
  // harbor water beyond the tank
  const water = new THREE.Mesh(new THREE.PlaneGeometry(1600, 700), new THREE.MeshStandardMaterial({ color: '#3E4E5A', roughness: 0.25, metalness: 0.2 })); water.rotation.x = -Math.PI / 2; water.position.set(0, -0.4, -440); scene.add(water);
  const wharf = new THREE.Mesh(new THREE.BoxGeometry(160, 1, 30), M({ map: WD.T.planks('#6B5A48', [20, 4]) })); wharf.position.set(0, -0.45, -90); wharf.receiveShadow = true; scene.add(wharf);
  // buildings both sides
  const names = ['N.E. PROVISIONS', 'MERCANTILE CO.', 'HARBOR SUPPLY', 'BAKERY', 'FIRE HOUSE', 'COOPERAGE', 'SHIP CHANDLER', 'TAILOR', 'COAL & ICE', 'GROCER'];
  const walls = ['#8E4A36', '#7A5A4A', '#9A6A4E', '#6E4E42', '#A0503A'];
  const blds = [];
  for (let side = -1; side <= 1; side += 2) for (let i = 0; i < 9; i++) { const z = 30 - i * 9.5, w = 9, h = 9 + rnd(i * 3 + side) * 6, nm = names[(i + (side > 0 ? 3 : 0)) % names.length];
    const t = WD.facade(nm, { wall: walls[(i + side + 5) % 5], kind: 'brick', trim: '#D8CDB8', sign: '#2E2A28', signText: '#E8D8A8', w, h, seed: i + side * 7 });
    const side_m = M({ map: WD.T.brick(walls[(i + 2) % 5]) }); const fm = M({ map: t });
    const b = new THREE.Mesh(new THREE.BoxGeometry(w - 0.3, h, 10), side > 0 ? [side_m, fm, side_m, side_m, side_m, side_m] : [fm, side_m, side_m, side_m, side_m, side_m]);
    b.position.set(side * 13, h / 2, z); b.castShadow = true; b.receiveShadow = true; b.rotation.y = side > 0 ? -Math.PI / 2 * 0 : 0;
    // box faces: +x (index 0) / -x (index 1); a building on the left (x -13) shows its +x face, on the right its -x face
    scene.add(b); blds.push(b);
    const roofSnow = new THREE.Mesh(new THREE.BoxGeometry(w - 0.2, 0.25, 10.2), M({ color: '#EEF1F4' })); roofSnow.position.set(side * 13, h + 0.12, z); scene.add(roofSnow); }
  // fix the facade texture orientation: BoxGeometry side faces map u across depth; rotate buildings so the facade faces the street
  blds.forEach((b) => { const side = Math.sign(b.position.x); b.rotation.y = side < 0 ? 0 : 0; });
  const fireHouse = blds[4 + 9 * 0];
  // elevated railway (right side, x 5.5, y 6)
  const steel = M({ color: '#3A3E44', metalness: 0.6, roughness: 0.45 });
  bx(3.2, 0.9, 150, steel, 6.5, 6.4, -25, scene); bx(0.3, 1.2, 150, steel, 5.0, 7.3, -25, scene); bx(0.3, 1.2, 150, steel, 8.0, 7.3, -25, scene);
  for (let z = 45; z > -95; z -= 8) { bx(0.45, 6, 0.45, steel, 5.2, 3, z, scene); bx(0.45, 6, 0.45, steel, 7.8, 3, z, scene); }
  // snow banks along the curbs
  if (snow) for (let i = 0; i < 26; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), M({ color: '#E8ECF0', roughness: 1 })); s.scale.set(1.2 + rnd(i) * 1.5, 0.35, 2 + rnd(i * 3) * 2); s.position.set((i % 2 ? 1 : -1) * (7.4 + rnd(i * 5) * 0.6), 0, 36 - i * 5.5); scene.add(s); }
  // street lamps + barrels + a wagon
  for (let i = 0; i < 6; i++) { const l = WD.lamp(); l.position.set(i % 2 ? 7 : -7, 0, 30 - i * 16); scene.add(l); }
  [[-6.6, 12], [-6.2, 13], [6.2, -8]].forEach(([x, z]) => { const b = WD.barrel(); b.position.set(x, 0, z); scene.add(b); });
  // the tank + flood
  const T = tank(); T.position.set(TANK.x, 0, TANK.z); scene.add(T);
  const W = wave(); scene.add(W); W.visible = false;
  const flood = new THREE.Mesh(new THREE.PlaneGeometry(40, 1), molM()); flood.rotation.x = -Math.PI / 2; flood.receiveShadow = true; scene.add(flood); flood.visible = false;
  // aftermath debris (hidden until shown)
  const debris = new THREE.Group(); for (let i = 0; i < 40; i++) { const d = new THREE.Mesh(new THREE.BoxGeometry(0.4 + rnd(i) * 2.4, 0.15, 0.3 + rnd(i * 3) * 0.6), M({ map: WD.T.planks('#6B5038', [1, 1]) })); d.position.set((rnd(i * 5) - 0.5) * 14, 0.9, 30 - rnd(i * 7) * 80); d.rotation.set(rnd(i) * 0.4, rnd(i * 2) * 3, rnd(i * 9) * 0.3); d.castShadow = true; debris.add(d); } scene.add(debris); debris.visible = false;
  const setWave = (z, hgt = 7.6, on = true) => { W.visible = on; flood.visible = on; if (!on) return; W.position.set(0, 0, z); W.scale.set(1, hgt, 1); const len = z - (TANK.z + 8); flood.scale.y = Math.max(0.1, len); flood.position.set(0, Math.min(1.6, hgt * 0.22), z - len / 2 - 0.5); };
  const setFlood = (y, on = true) => { flood.visible = on; W.visible = false; flood.scale.y = 160; flood.position.set(0, y, -10); };
  return { scene, sky, sun, tank: T, wave: W, flood, debris, fireHouse, setWave, setFlood };
}

/** 1920s engineer's office: drafting desk with blueprints */
export function office(E) {
  const R = WD.interior(E, { w: 7, depth: 6, h: 3.4, wall: '#8A9A8A', motif: '#7A8A7A', floor: '#6B4A32', ceiling: '#E8E0CC', signText: null, picture: true, counterOn: false, litter: false, bulbs: true });
  const d = desk(2.0); d.position.set(0, 0, -3.0); R.scene.add(d);
  const bp = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.8), new THREE.MeshStandardMaterial({ map: tex('blueprint', 512, 320, (c) => { c.fillStyle = '#1E4A8A'; c.fillRect(0, 0, 512, 320); c.strokeStyle = 'rgba(220,235,255,0.85)'; c.lineWidth = 3; c.strokeRect(20, 20, 472, 280); c.beginPath(); c.ellipse(200, 170, 90, 26, 0, 0, 7); c.moveTo(110, 170); c.lineTo(110, 270); c.moveTo(290, 170); c.lineTo(290, 270); c.stroke(); c.beginPath(); c.ellipse(200, 270, 90, 26, 0, 0, Math.PI); c.stroke(); c.font = '700 22px Courier New'; c.fillStyle = '#DDE8FF'; c.fillText('STORAGE TANK', 330, 80); c.fillText('SECTION A-A', 330, 112); c.strokeRect(330, 220, 150, 60); c.fillText('ENGINEER:', 338, 246); }), roughness: 0.8 }));
  bp.rotation.x = -Math.PI / 2; bp.position.set(0, 0.885, -3.0); R.scene.add(bp);
  R.window.material.color.set('#D8DCE0'); R.sun.key.intensity = 2.0; R.sun.key.color.set('#E8EEF4');
  return { ...R, desk: d, blueprint: bp };
}

/** harbor for the drone shot: the street set seen from far + open water + a few steamers is handled by northEnd's water */

// ── 2D layer ──
/** cold sepia old-film grade: desat tint + grain + flicker + scratches */
export function oldFilm(t, a = 1) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = 0.12 * a; ctx.fillStyle = '#7A5A38'; ctx.globalCompositeOperation = 'color'; ctx.fillRect(0, 0, 1080, 1920); ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = (0.03 + 0.02 * Math.sin(t * 37)) * a; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, 1080, 1920);
  const f = Math.floor(t * 24); ctx.globalAlpha = 0.09 * a; for (let i = 0; i < 260; i++) { ctx.fillStyle = rnd(f * 31 + i) > 0.5 ? '#FFF' : '#000'; ctx.fillRect(rnd(f * 7 + i * 3) * 1080, rnd(f * 13 + i * 5) * 1920, 2, 2); }
  if (rnd(f * 3) > 0.7) { ctx.globalAlpha = 0.25 * a; ctx.fillStyle = '#EEE'; ctx.fillRect(rnd(f) * 1080, 0, 2, 1920); }
  const v = ctx.createRadialGradient(540, 960, 500, 540, 960, 1200); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(20,10,0,${0.45 * a})`); ctx.globalAlpha = 1; ctx.fillStyle = v; ctx.fillRect(0, 0, 1080, 1920); ctx.restore();
}
/** dark sepia ground for motion graphics */
export function sepiaGround(a = 1, t = 0) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; const g = ctx.createRadialGradient(540, 800, 60, 540, 900, 1300); g.addColorStop(0, '#3A2C20'); g.addColorStop(0.6, '#221912'); g.addColorStop(1, '#100B07'); ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1920);
  ctx.strokeStyle = 'rgba(232,176,74,0.07)'; ctx.lineWidth = 2; for (let y = (t * 20) % 60; y < 1920; y += 60) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1080, y); ctx.stroke(); } ctx.restore();
}
const oText = (txt, x, y, size, fill, lw = 18, font = 'Inter', w = 900, align = 'center') => { ctx.save(); ctx.font = `${w} ${size}px ${font}`; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = lw; ctx.strokeStyle = '#140C06'; ctx.strokeText(txt, x, y); ctx.fillStyle = fill; ctx.fillText(txt, x, y); ctx.restore(); };
/** rivet shooting out toward the camera from (x, y); k 0..1 */
export function rivetShot(x, y, k, dir = [0.4, -0.3]) {
  if (k <= 0 || k > 1) return; const q = eo(k); const px = x + dir[0] * q * 700, py = y + dir[1] * q * 700, r = 16 + q * 120;
  ctx.save(); for (let i = 3; i >= 0; i--) { ctx.globalAlpha = (1 - k) * (i ? 0.18 : 0.9); const kk = clamp(q - i * 0.06); ctx.fillStyle = '#B8A890'; ctx.beginPath(); ctx.arc(x + dir[0] * kk * 700, y + dir[1] * kk * 700, 16 + kk * 120, 0, 7); ctx.fill(); }
  ctx.globalAlpha = 1 - k; ctx.strokeStyle = '#2A1A0E'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(px, py, r, 0, 7); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.arc(px - r * 0.3, py - r * 0.3, r * 0.25, 0, 7); ctx.fill();
  // spark burst at the hole
  ctx.globalAlpha = clamp(1 - k * 3); ctx.strokeStyle = '#FFD890'; ctx.lineWidth = 5; for (let i = 0; i < 10; i++) { const a = i / 10 * 6.28, l = 30 + k * 160; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * 14, y + Math.sin(a) * 14); ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); ctx.stroke(); } ctx.restore();
}
/** tank cutaway filling with molasses + gallon counter */
export function gallonCard(k, fill, { x = 540, y = 720 } = {}) {
  const q = eob(clamp(k)); if (q <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(q, q);
  const W = 560, H = 560; ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(-W / 2 + 14, -H / 2 + 20, W, H);
  ctx.fillStyle = '#2A2420'; ctx.strokeStyle = '#E8DCC0'; ctx.lineWidth = 10; ctx.beginPath(); ctx.roundRect(-W / 2, -H / 2, W, H, 16); ctx.fill(); ctx.stroke();
  const lv = H * 0.92 * clamp(fill); const g = ctx.createLinearGradient(0, H / 2 - lv, 0, H / 2); g.addColorStop(0, '#6A3A14'); g.addColorStop(1, '#2A1406'); ctx.fillStyle = g; ctx.fillRect(-W / 2 + 10, H / 2 - lv - 6, W - 20, lv); ctx.fillStyle = 'rgba(255,220,160,0.35)'; ctx.fillRect(-W / 2 + 10, H / 2 - lv - 6, W - 20, 8);
  ctx.strokeStyle = 'rgba(232,220,192,0.5)'; ctx.lineWidth = 3; for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-W / 2, -H / 2 + i * H / 5); ctx.lineTo(W / 2, -H / 2 + i * H / 5); ctx.stroke(); }
  oText(`${Math.round(2300000 * clamp(fill)).toLocaleString('en-US')}`, 0, -H / 2 - 120, 112, '#E8B04A', 20); oText('GALLONS', 0, -H / 2 - 30, 64, '#F4E9D0', 14);
  oText('50 FT', W / 2 + 0, H / 2 + 70, 50, '#F4E9D0', 12); ctx.restore();
}
/** steel plate cross-section: TOO THIN + crack + UNDER-DESIGNED stamp */
export function steelCard(k, crack, stampK, t, { x = 540, y = 700 } = {}) {
  const q = eob(clamp(k)); if (q <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(q, q); ctx.rotate(-0.02);
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(-400 + 14, -300 + 18, 800, 600); ctx.fillStyle = '#EDE3CF'; ctx.strokeStyle = '#140C06'; ctx.lineWidth = 8; ctx.fillRect(-400, -300, 800, 600); ctx.strokeRect(-400, -300, 800, 600);
  oText('THE TANK WALL', 0, -230, 58, '#2A1A0E', 0); ctx.fillStyle = '#2A1A0E'; ctx.fillRect(-360, -185, 720, 5);
  // pressure arrows pushing on a thin plate
  ctx.fillStyle = '#7A8088'; ctx.fillRect(40, -140, 36, 380); ctx.strokeStyle = '#140C06'; ctx.lineWidth = 5; ctx.strokeRect(40, -140, 36, 380);
  const g = ctx.createLinearGradient(-380, 0, 40, 0); g.addColorStop(0, '#2A1406'); g.addColorStop(1, '#6A3A14'); ctx.fillStyle = g; ctx.fillRect(-360, -140, 400, 380);
  for (let i = 0; i < 4; i++) { const yy = -90 + i * 95, p = (t * 1.4 + i * 0.2) % 1; ctx.fillStyle = '#E8B04A'; ctx.beginPath(); ctx.moveTo(-300 + p * 220, yy - 22); ctx.lineTo(-220 + p * 220, yy - 22); ctx.lineTo(-220 + p * 220, yy - 44); ctx.lineTo(-170 + p * 220, yy); ctx.lineTo(-220 + p * 220, yy + 44); ctx.lineTo(-220 + p * 220, yy + 22); ctx.lineTo(-300 + p * 220, yy + 22); ctx.fill(); }
  oText('MOLASSES', -170, 270, 40, '#F4E9D0', 10); oText('STEEL', 58, 270, 36, '#2A1A0E', 0);
  if (crack > 0) { ctx.strokeStyle = '#140C06'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(58, -140); for (let i = 1; i <= 8; i++) { if (i / 8 > crack) break; ctx.lineTo(58 + (i % 2 ? 14 : -14), -140 + i * 47); } ctx.stroke(); }
  oText('TOO', 235, -70, 76, '#C8283A', 14); oText('THIN', 235, 10, 76, '#C8283A', 14);
  const s = eob(clamp(stampK)); if (s > 0) { ctx.save(); ctx.translate(-20, 180); ctx.rotate(-0.12); ctx.scale(s * 1.0 + (1 - s) * 2, s * 1.0 + (1 - s) * 2); ctx.globalAlpha = clamp(s); ctx.strokeStyle = '#C8283A'; ctx.lineWidth = 8; ctx.strokeRect(-190, -42, 380, 84); ctx.fillStyle = '#C8283A'; ctx.font = '900 46px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('UNDER-DESIGNED', 0, 3); ctx.restore(); }
  ctx.restore();
}
/** typeset clipping card (no masthead) + LIABLE stamp */
export function rulingCard(k, stampK, { x = 540, y = 700 } = {}) {
  const q = eob(clamp(k)); if (q <= 0) return; ctx.save(); ctx.translate(x, y + (1 - q) * 120); ctx.rotate(0.03 - (1 - q) * 0.2); ctx.scale(q, q);
  const w = 760, h = 640; ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(-w / 2 + 16, -h / 2 + 20, w, h); ctx.fillStyle = '#EFE6D2'; ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2); for (let i = 0; i <= 20; i++) ctx.lineTo(-w / 2 + w * i / 20, -h / 2 + (rnd(i) - 0.5) * 14); for (let i = 0; i <= 20; i++) ctx.lineTo(w / 2 - w * i / 20, h / 2 + (rnd(i * 3) - 0.5) * 14); ctx.fill();
  ctx.fillStyle = '#1A140E'; ctx.textAlign = 'center'; ctx.font = '700 38px Caladea, Georgia, serif'; ctx.fillText('— 1925 —', 0, -h / 2 + 70);
  ctx.font = '900 74px Caladea, Georgia, serif'; ctx.fillText('AUDITOR: TANK', 0, -h / 2 + 170); ctx.fillText('WAS UNSAFE', 0, -h / 2 + 250); ctx.fillRect(-w / 2 + 50, -h / 2 + 290, w - 100, 4);
  ctx.font = '700 34px Caladea, Georgia, serif'; ['Bomb theory rejected.', 'Company ordered to pay', 'about $628,000 to victims.'].forEach((l, i) => ctx.fillText(l, 0, -h / 2 + 350 + i * 50));
  const s = eob(clamp(stampK)); if (s > 0) { ctx.save(); ctx.translate(150, 200); ctx.rotate(-0.18); const sc = lerp(2.2, 1, s); ctx.scale(sc, sc); ctx.globalAlpha = clamp(s * 1.5); ctx.strokeStyle = '#C8283A'; ctx.lineWidth = 10; ctx.strokeRect(-150, -55, 300, 110); ctx.fillStyle = '#C8283A'; ctx.font = '900 72px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('LIABLE', 0, 4); ctx.restore(); }
  ctx.fillStyle = 'rgba(232,212,140,0.8)'; [[-w / 2 + 40, -h / 2, -0.5], [w / 2 - 40, -h / 2, 0.5]].forEach(([tx, ty, r]) => { ctx.save(); ctx.translate(tx, ty); ctx.rotate(r); ctx.fillRect(-60, -18, 120, 36); ctx.restore(); });
  ctx.restore();
}
export function seal(x, y, k) { const s = eob(clamp(k)); if (s <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(-0.2); ctx.scale(lerp(2, 1, s), lerp(2, 1, s)); ctx.globalAlpha = clamp(s * 1.5);
  ctx.strokeStyle = '#C8283A'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(0, 0, 120, 0, 7); ctx.stroke(); ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, 100, 0, 7); ctx.stroke(); ctx.fillStyle = '#C8283A'; ctx.font = '900 40px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('SIGNED', 0, -22); ctx.fillText('& SEALED', 0, 26); ctx.restore(); }
export { oText };

/** dark molasses splash blobs thrown up from a crest line (screen space) */
export function splash(x0, x1, y, t, a = 1, n = 12) { if (a <= 0) return; ctx.save(); for (let i = 0; i < n; i++) { const p = ((t * (0.9 + rnd(i) * 0.6) + rnd(i * 3)) % 1); const x = lerp(x0, x1, rnd(i * 7)) + (rnd(i * 9) - 0.5) * 80 * p; const yy = y + 20 - Math.sin(p * Math.PI) * (50 + rnd(i * 5) * 90); const r = (16 + rnd(i * 11) * 26) * (1 - p * 0.5);
  ctx.globalAlpha = a * clamp((1 - p) * 3); ctx.fillStyle = '#2A1406'; ctx.beginPath(); ctx.ellipse(x, yy, r, r * 1.25, 0, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,220,170,0.35)'; ctx.beginPath(); ctx.arc(x - r * 0.3, yy - r * 0.4, r * 0.3, 0, 7); ctx.fill(); } ctx.restore(); }
